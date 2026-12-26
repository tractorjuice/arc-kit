#!/usr/bin/env python3
"""Draw the home page's "How it fits together" picture from the repository.

The picture follows one command from the bottom up:

  4  the finished document gets its provenance stamp and joins the graph
  3  the core engine drafts it, with an overlay and live sources
  2  checks run before anything is written
  1  someone types a command in their assistant

Every number and name in it is read from the repository, so it can't fall
behind a release the way the old PNG did (drawn for v5.5 and never redrawn):

  release          plugins/arckit-claude/VERSION
  commands         plugins/arckit-claude/commands/*.md
  agents           plugins/arckit-claude/agents/*.md
  document types   DOC_TYPES in plugins/arckit-claude/config/doc-types.mjs
  overlays         .claude-plugin/marketplace.json entries whose plugin.json
                   depends on the arckit core plugin
  live sources     plugins/arckit-claude/.mcp.json: the alwaysLoad servers,
                   with the others listed as "plus ..."
  assistants       Claude Code, plus every extensions/*/VERSION; one whose
                   README has a "> **Experimental.**" line is marked so
  checks           each one is tied to the hook files that do it, and the
                   script stops if hooks.json no longer registers them

A new MCP server or extension stops the script until it has a label in the
tables below, so nothing is drawn unnamed.

It needs only the Python standard library, and writes:

  docs/index.html            two inline SVGs, wide and narrow, with the
                             animation's styles, between the
                             architecture-picture markers
  docs/arckit-architecture.svg
                             the wide picture on its own and still, to share
  docs/arckit-architecture.png
                             with --png: the same, rendered at 2x by a local
                             Chrome or Chromium (set CHROME to its path). Its
                             tEXt chunks record the release and the SHA-256 of
                             the still SVG it came from, so a PNG that falls
                             behind fails --check and the test. Without Chrome
                             it is left as it is, with a warning.

scripts/bump-version.sh runs it at each release, and the counts are refreshed
only then: between releases the picture may lag the repo by design. The
release checks in tests/plugin/test_release_process.py (ARCKIT_RELEASE_CHECKS=1)
recount the figures and compare the page with what this script draws;
tests/plugin/test_architecture_picture.py checks only what holds between
releases, such as the version and the PNG matching the still SVG. After
running it by hand, run `uv run scripts/generate-site-pages.py`, because the
picture's text is part of the home page's sitemap fingerprint. `--check`
reports a stale page, still or PNG without writing.
"""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zlib
from dataclasses import dataclass
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
CORE = REPO / "plugins" / "arckit-claude"
PAGE = REPO / "docs" / "index.html"
STILL_SVG = REPO / "docs" / "arckit-architecture.svg"
STILL_PNG = REPO / "docs" / "arckit-architecture.png"

START = "<!-- architecture-picture:start: scripts/generate-arckit-architecture-hero.py writes this block -->"
END = "<!-- architecture-picture:end -->"
INDENT = " " * 16

# Labels for things the repository names only by a key. A key missing here
# stops the script.
ASSISTANT_LABELS = {
    "arckit-codex": "Codex CLI",
    "arckit-gemini": "Gemini CLI",
    "arckit-opencode": "OpenCode CLI",
    "arckit-copilot": "GitHub Copilot",
    "arckit-vibe": "Mistral Vibe",
    "arckit-kimi": "Kimi Code CLI",
    "arckit-paperclip": "Paperclip",
    "arckit-antigravity": "Antigravity",
}
SOURCE_LABELS = {
    "aws-knowledge": "AWS Knowledge",
    "microsoft-learn": "Microsoft Learn",
    "google-developer-knowledge": "Google Developer Knowledge",
    "datacommons-mcp": "Data Commons",
    "govreposcrape": "UK government code",
    "uk-tenders": "UK public tenders",
    "trello": "Trello",
}
# The overlays named in the picture; the rest are counted.
OVERLAY_SAMPLE = ["arckit-eu", "arckit-ca", "arckit-uk-nhs", "arckit-togaf-adm"]
# What each check does, as drawn and as the description's "These checks ..."
# reads it, and the PreToolUse hook files that do it.
CHECKS = [
    ("Stops a secret being saved", "stop a secret being saved", ["secret-file-scanner.mjs"]),
    ("Protects .env files, keys and lock files", "protect .env files, keys and lock files",
     ["file-protection.mjs"]),
    ("Blocks a document with the wrong name", "block a document with the wrong name",
     ["validate-arc-filename.mjs"]),
    ("Checks scores, maps and backlogs add up", "check that scores, maps and backlogs add up",
     ["score-validator.mjs", "validate-wardley-math.mjs", "validate-backlog-totals.mjs"]),
    ("Keeps supplier bids out of scoring", "keep supplier bids out of scoring", ["supplier-isolation.mjs"]),
]
CHECKS_NOTE = ("In Claude Code these checks watch its file tools, not shell commands. "
               "Other assistants vary: some run them, some run none.")
# What happens once the document is written, and the PostToolUse hooks that do it.
AFTER = [
    ("Stamped with the effort used and the time", ["provenance-stamp.mjs"]),
    ("Listed on the project's documentation site", ["update-manifest.mjs"]),
]
LINKED = "Its requirement IDs link it to the project"
COMMAND = "/arckit:requirements"
DOCUMENT_ID = "ARC-001-REQ-v1.0"

CYCLE = 14  # seconds for one pass, bottom to top
DIM = 0.5   # opacity of a stage the command has not reached yet


# ---------------------------------------------------------------- facts


@dataclass(frozen=True)
class Facts:
    version: str
    commands: int
    agents: int
    doc_types: int
    overlays: list[tuple[str, str]]       # (plugin name, label)
    sources: list[str]                    # alwaysLoad MCP servers
    extra_sources: list[str]              # the other bundled servers
    assistants: list[tuple[str, bool]]    # (label, experimental)


def _json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def doc_type_count(path: Path) -> int:
    src = path.read_text(encoding="utf-8")
    start = src.index("export const DOC_TYPES = {")
    end = src.index("\n};", start)
    return len(re.findall(r"^\s*'([A-Z0-9-]+)':\s*\{", src[start:end], re.M))


def overlay_label(display_name: str) -> str:
    return display_name.removeprefix("ArcKit ").strip().removesuffix(" Overlay").strip()


def registered_hooks(event: str) -> set[str]:
    entries = _json(CORE / "hooks" / "hooks.json")["hooks"].get(event, [])
    return {h.get("args", [h.get("command", "")])[-1].rsplit("/", 1)[-1]
            for entry in entries for h in entry.get("hooks", [])}


def check_hooks() -> None:
    for event, rows in (("PreToolUse", [(c[0], c[-1]) for c in CHECKS]), ("PostToolUse", AFTER)):
        have = registered_hooks(event)
        for label, files in rows:
            if missing := [f for f in files if f not in have]:
                sys.exit(f"hooks.json registers no {event} hook {missing} for {label!r}: "
                         "update CHECKS or AFTER in scripts/generate-arckit-architecture-hero.py")


def read_facts() -> Facts:
    version = (CORE / "VERSION").read_text(encoding="utf-8").strip()
    commands = len(list((CORE / "commands").glob("*.md")))
    agents = len(list((CORE / "agents").glob("*.md")))
    doc_types = doc_type_count(CORE / "config" / "doc-types.mjs")

    overlays = []
    for entry in _json(REPO / ".claude-plugin" / "marketplace.json")["plugins"]:
        manifest = _json(REPO / entry["source"] / ".claude-plugin" / "plugin.json")
        if any(d.get("name") == "arckit" for d in manifest.get("dependencies") or []):
            overlays.append((entry["name"], overlay_label(manifest.get("displayName", entry["name"]))))
    if missing := [k for k in OVERLAY_SAMPLE if k not in dict(overlays)]:
        sys.exit(f"OVERLAY_SAMPLE names {missing}, which the marketplace no longer has")

    servers = _json(CORE / ".mcp.json")["mcpServers"]
    if unknown := sorted(set(servers) - set(SOURCE_LABELS)):
        sys.exit(f"no label for MCP server(s) {unknown}: add them to SOURCE_LABELS")
    sources = [SOURCE_LABELS[k] for k, v in servers.items() if v.get("alwaysLoad")]
    extra = [SOURCE_LABELS[k] for k, v in servers.items() if not v.get("alwaysLoad")]

    dirs = {p.parent.name for p in (REPO / "extensions").glob("*/VERSION")}
    if unknown := sorted(dirs - set(ASSISTANT_LABELS)):
        sys.exit(f"no label for extension(s) {unknown}: add them to ASSISTANT_LABELS")
    assistants = [("Claude Code", False)]
    for key, label in ASSISTANT_LABELS.items():
        if key in dirs:
            readme = REPO / "extensions" / key / "README.md"
            text = readme.read_text(encoding="utf-8") if readme.exists() else ""
            assistants.append((label, bool(re.search(r"^> \*\*Experimental\.\*\*", text, re.M))))

    check_hooks()
    return Facts(version, commands, agents, doc_types, overlays, sources, extra, assistants)


# ---------------------------------------------------------------- drawing

BG, PANEL, PANEL2, BORDER, NAVY, DARK_GREEN = "#0d1117", "#161b22", "#1c222b", "#30363d", "#0b1f33", "#0f2a1a"
TEXT, TEXT2, TEXT3 = "#ecf1f6", "#d6dde5", "#b8c2cc"
STAGE = {  # line colour, text colour
    1: ("#38bdf8", "#7dd3fc"),
    2: ("#ef5350", "#f8a5a3"),
    3: ("#6366f1", "#a5b4fc"),
    4: ("#22c55e", "#86efac"),
}
PURPLE, PURPLE_T = "#a855f7", "#c084fc"
CYAN, CYAN_T = "#38bdf8", "#7dd3fc"
YELLOW = "#ffdd00"
SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace'


def text_width(s: str, size: float, bold: bool = False, mono: bool = False) -> float:
    """A generous estimate of rendered width, so boxes fit any system font."""
    if mono:
        return len(s) * size * 0.62
    w = 0.0
    for ch in s:
        if ch == " ":
            w += 0.28
        elif ch in "iljI.,:;'|!":
            w += 0.27
        elif ch in "ftr()[]-/":
            w += 0.37
        elif ch in "mwMW":
            w += 0.86
        elif ch.isupper():
            w += 0.69
        elif ch.isdigit():
            w += 0.58
        else:
            w += 0.55
    return w * size * (1.07 if bold else 1.0)


def wrap(s: str, size: float, width: float, bold: bool = False) -> list[str]:
    lines, line = [], ""
    for word in s.split():
        trial = f"{line} {word}".strip()
        if line and text_width(trial, size, bold) > width:
            lines.append(line)
            line = word
        else:
            line = trial
    return lines + [line] if line else lines


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def n(v: float) -> str:
    return f"{v:.1f}".rstrip("0").rstrip(".")


def joined(items: list[str]) -> str:
    return items[0] if len(items) == 1 else f"{', '.join(items[:-1])} and {items[-1]}"


class Svg:
    def __init__(self) -> None:
        self.parts: list[str] = []

    def add(self, s: str) -> None:
        self.parts.append(s)

    def rect(self, x, y, w, h, rx=0, fill="none", stroke=None, sw=1, cls=None, extra=""):
        a = f' class="{cls}"' if cls else ""
        s = f' stroke="{stroke}" stroke-width="{n(sw)}"' if stroke else ""
        self.add(f'<rect{a} x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{n(rx)}" fill="{fill}"{s}{extra}/>')

    def text(self, x, y, s, size, fill=TEXT, bold=False, anchor="start", mono=False):
        a = ' font-weight="700"' if bold else ""
        a += f' text-anchor="{anchor}"' if anchor != "start" else ""
        a += ' class="arch-mono"' if mono else ""
        self.add(f'<text x="{n(x)}" y="{n(y)}" font-size="{n(size)}" fill="{fill}"{a}>{esc(s)}</text>')

    def fact(self, x, y, s, size, fill, fact, bold=True, anchor="start", mono=False):
        """Text that states a figure from the repository, marked for the test."""
        a = ' font-weight="700"' if bold else ""
        a += f' text-anchor="{anchor}"' if anchor != "start" else ""
        a += ' class="arch-mono"' if mono else ""
        self.add(f'<text x="{n(x)}" y="{n(y)}" font-size="{n(size)}" fill="{fill}"{a} data-fact="{fact}">{esc(s)}</text>')

    def lines(self, x, y, lines, size, gap, fill=TEXT2, bold=False, anchor="start"):
        for i, line in enumerate(lines):
            self.text(x, y + i * gap, line, size, fill, bold, anchor)

    def line(self, x1, y1, x2, y2, stroke, sw=2, cls=None):
        a = f' class="{cls}"' if cls else ""
        self.add(f'<line{a} x1="{n(x1)}" y1="{n(y1)}" x2="{n(x2)}" y2="{n(y2)}" stroke="{stroke}" stroke-width="{n(sw)}"/>')

    def circle(self, cx, cy, r, fill, stroke=None, sw=1, cls=None):
        a = f' class="{cls}"' if cls else ""
        s = f' stroke="{stroke}" stroke-width="{n(sw)}"' if stroke else ""
        self.add(f'<circle{a} cx="{n(cx)}" cy="{n(cy)}" r="{n(r)}" fill="{fill}"{s}/>')

    def path(self, d, fill="none", stroke=None, sw=2):
        s = f' stroke="{stroke}" stroke-width="{n(sw)}" stroke-linecap="round" stroke-linejoin="round"' if stroke else ""
        self.add(f'<path d="{d}" fill="{fill}"{s}/>')


@dataclass(frozen=True)
class Layout:
    """Sizes for one version of the picture."""
    key: str          # "w" (wide) or "n" (narrow)
    width: int
    spine: float      # x of the line the command climbs
    px0: float        # panel left and right
    px1: float
    pad: float        # content inset inside a panel
    title: float      # font sizes
    body: float
    big: float
    brand: float
    gap: float        # between panels

    @property
    def wide(self) -> bool:
        return self.key == "w"

    @property
    def cx0(self) -> float:
        return self.px0 + self.pad

    @property
    def cw(self) -> float:
        return self.px1 - self.px0 - 2 * self.pad


# The wide picture is drawn at the page's 960px width, so its 14px text stays
# 14px; the narrow one at 360, so at 375px its 13px text is about 12.5px.
WIDE = Layout("w", 960, 44, 80, 936, 20, 17, 14, 26, 28, 20)
NARROW = Layout("n", 360, 20, 40, 350, 12, 16, 13, 24, 24, 22)


def tick(svg: Svg, cx, cy, colour, cls="arch-tick", delay=None):
    extra = f' style="animation-delay:{delay:.1f}s"' if delay else ""
    svg.add(f'<g class="{cls}"{extra}>')
    svg.circle(cx, cy, 9, colour)
    svg.path(f"M{n(cx - 4)} {n(cy)} l3 3 l5 -6", stroke=BG, sw=2.2)
    svg.add("</g>")


def chips(svg: Svg, items, x, y, width, size, h, colour, gap=8) -> float:
    """Flow labelled chips across `width`; returns the height used."""
    cx, cy = x, y
    for label, experimental in items:
        shown = f"{label} (experimental)" if experimental else label
        w = text_width(shown, size) + 26
        if cx > x and cx + w > x + width:
            cx, cy = x, cy + h + gap
        svg.rect(cx, cy, w, h, h / 2, PANEL2, BORDER if experimental else colour, 1,
                 extra=' stroke-dasharray="4 3"' if experimental else "")
        svg.text(cx + w / 2, cy + h / 2 + size * 0.36, shown, size, TEXT, anchor="middle")
        cx += w + gap
    return cy + h - y


def arrow_up(svg: Svg, x, y_from, y_to, colour, sw=2.5):
    svg.line(x, y_from, x, y_to + 7, colour, sw)
    svg.path(f"M{n(x - 6)} {n(y_to + 8)} L{n(x)} {n(y_to)} L{n(x + 6)} {n(y_to + 8)} Z", fill=colour)


def arrow_h(svg: Svg, x_from, x_to, y, colour):
    d = 1 if x_to > x_from else -1
    svg.line(x_from, y, x_to - d * 7, y, colour, 2.5)
    svg.path(f"M{n(x_to - d * 8)} {n(y - 6)} L{n(x_to)} {n(y)} L{n(x_to - d * 8)} {n(y + 6)} Z", fill=colour)


def stage_open(svg: Svg, L: Layout, num: int, y: float, title: str) -> float:
    """Open stage `num` at y with its number and title; returns where its content starts."""
    line, text = STAGE[num]
    svg.add(f'<g class="arch-stage arch-s{num}">')
    svg.add(f"<!-- panel {num} -->")
    svg.circle(L.spine, y + 26, 15, NAVY, line, 2)
    svg.text(L.spine, y + 31, str(num), 15, text, bold=True, anchor="middle")
    lines = wrap(title, L.title, L.cw, bold=True)
    svg.lines(L.cx0, y + 32, lines, L.title, L.title + 5, text, bold=True)
    return y + 32 + (len(lines) - 1) * (L.title + 5) + 20


def stage_close(svg: Svg, L: Layout, num: int, y: float, bottom: float) -> None:
    """Put the panel behind stage `num`, now its height is known, and close the stage."""
    panel = Svg()
    panel.rect(L.px0, y, L.px1 - L.px0, bottom - y, 12, PANEL, BORDER, 1)
    panel.rect(L.px0, y + 12, 3, bottom - y - 24, 1.5, STAGE[num][0])
    at = svg.parts.index(f"<!-- panel {num} -->")
    svg.parts[at:at + 1] = panel.parts
    svg.add("</g>")


def stage_typed(svg: Svg, L: Layout, f: Facts, y: float) -> float:
    top = stage_open(svg, L, 1, y, "You type a command")
    box_w = min(L.cw, 300)
    svg.rect(L.cx0, top, box_w, 40, 8, BG, STAGE[1][0], 1.5)
    svg.text(L.cx0 + 14, top + 26, ">", 16, STAGE[1][1], bold=True, mono=True)
    cmd_x = L.cx0 + 32
    cw = text_width(COMMAND, 16, mono=True)
    svg.text(cmd_x, top + 26, COMMAND, 16, TEXT, mono=True)
    svg.rect(cmd_x + cw + 3, top + 12, 9, 18, 1, STAGE[1][1], cls="arch-cursor")
    # While playing, this cover slides off the command so it looks typed. It is
    # clipped to the box, so it never hides the box's edge or the text beside it.
    clip = f"arch-{L.key}-type"
    svg.add(f'<clipPath id="{clip}"><rect x="{n(cmd_x - 2)}" y="{n(top + 4)}" '
            f'width="{n(box_w - 34)}" height="32"/></clipPath>')
    svg.add(f'<g clip-path="url(#{clip})">')
    svg.rect(cmd_x - 2, top + 4, cw + 18, 32, 0, BG, cls="arch-type")
    svg.add("</g>")
    count = len(f.assistants)
    label_y = top + 26 if L.wide else top + 64
    label_x = L.cx0 + box_w + 20 if L.wide else L.cx0
    svg.add(f'<text x="{n(label_x)}" y="{n(label_y)}" font-size="{n(L.body)}" fill="{TEXT2}">'
            f'in any of <tspan fill="{TEXT}" font-weight="700" data-fact="assistants">{count}</tspan>'
            " AI assistants:</text>")
    chip_top = top + 56 if L.wide else top + 80
    h = chips(svg, f.assistants, L.cx0, chip_top, L.cw, L.body, 30, STAGE[1][0])
    bottom = chip_top + h + 20
    stage_close(svg, L, 1, y, bottom)
    return bottom


def stage_checks(svg: Svg, L: Layout, f: Facts, y: float) -> float:
    top = stage_open(svg, L, 2, y, "Checks run before anything is written")
    cols = 2 if L.wide else 1
    col_w = (L.cw - 16 * (cols - 1)) / cols
    row_y = top
    wrapped = [wrap(label, L.body, col_w - 48) for label, _, _ in CHECKS]
    for i, lines in enumerate(wrapped):
        col = i % cols
        row = wrapped[i - col:i - col + cols]
        h = 14 + max(len(r) for r in row) * (L.body + 5)
        x = L.cx0 + col * (col_w + 16)
        svg.rect(x, row_y, col_w, h, 10, PANEL2, BORDER, 1)
        tick(svg, x + 18, row_y + h / 2, STAGE[2][0], delay=i * 0.4)
        first = row_y + h / 2 + L.body * 0.36 - (len(lines) - 1) * (L.body + 5) / 2
        svg.lines(x + 36, first, lines, L.body, L.body + 5, TEXT)
        if col == cols - 1 or i == len(CHECKS) - 1:
            row_y += h + 10
    lines = wrap(CHECKS_NOTE, L.body, L.cw)
    svg.lines(L.cx0, row_y + 14, lines, L.body, L.body + 6, TEXT3)
    bottom = row_y + 14 + (len(lines) - 1) * (L.body + 6) + 22
    stage_close(svg, L, 2, y, bottom)
    return bottom


def count_box(svg: Svg, L: Layout, x, y, w, count, fact, noun, sub, names, more, colour, colour_t) -> float:
    """A box's contents: a count, a line under it and a list of names. Returns their height."""
    p = 16
    svg.fact(x + p, y + 34, str(count), L.big, colour_t, fact)
    svg.text(x + p + text_width(str(count), L.big, True) + 8, y + 34, noun, L.body + 1, TEXT, bold=True)
    sub_lines = wrap(sub, L.body, w - 2 * p)
    svg.lines(x + p, y + 56, sub_lines, L.body, L.body + 5, TEXT3)
    ry = y + 56 + len(sub_lines) * (L.body + 5) + 8
    for name in names:
        svg.circle(x + p + 3, ry - L.body * 0.33, 3.5, colour)
        svg.text(x + p + 14, ry, name, L.body, TEXT)
        ry += L.body + 7
    for line in wrap(more, L.body, w - 2 * p) if more else []:
        svg.text(x + p, ry + 2, line, L.body, TEXT3)
        ry += L.body + 6
    return ry - y + 8


def core_box(svg: Svg, L: Layout, f: Facts, x, y, w, h=0.0) -> float:
    rows = [(f.commands, "commands", "commands"), (f.agents, "agents", "agents"),
            (f.doc_types, "doc-types", "document types")]
    h = max(h, 44 + len(rows) * 34 + 46)
    svg.rect(x, y, w, h, 12, NAVY, STAGE[3][0], 2)
    svg.text(x + w / 2, y + 30, "ArcKit core", L.title, TEXT, bold=True, anchor="middle")
    num_x = x + w * 0.42
    for i, (value, fact, label) in enumerate(rows):
        ry = y + 72 + i * 34
        svg.fact(num_x, ry, str(value), L.big, STAGE[3][1], fact, anchor="end")
        svg.text(num_x + 10, ry, label, L.body, TEXT2)
    dy = y + 72 + (len(rows) - 1) * 34 + 18
    svg.line(x + 16, dy, x + w - 16, dy, BORDER, 1)
    svg.text(x + w / 2, dy + 26, "Drafts from a template", L.body, TEXT2, anchor="middle")
    return h


def stage_engine(svg: Svg, L: Layout, f: Facts, y: float) -> float:
    top = stage_open(svg, L, 3, y, "The core engine drafts the document")
    labels = dict(f.overlays)
    sample = [labels[k] for k in OVERLAY_SAMPLE]
    more_sources = f"plus {joined(f.extra_sources)} for boards" if f.extra_sources else ""

    def overlays(target: Svg, x, y0, w) -> float:
        return count_box(target, L, x, y0, w, len(f.overlays), "overlays", "overlays",
                         "country, sector, method", sample, f"+{len(f.overlays) - len(sample)} more",
                         PURPLE, PURPLE_T)

    def sources(target: Svg, x, y0, w) -> float:
        return count_box(target, L, x, y0, w, len(f.sources), "sources", "live sources",
                         "looked up while it drafts", f.sources, more_sources, CYAN, CYAN_T)

    if L.wide:
        ow, sw, gap = 216, 272, 36
        core_x = L.cx0 + ow + gap
        core_w = L.cw - ow - sw - 2 * gap
        sx = L.cx0 + L.cw - sw
        h = max(overlays(Svg(), 0, 0, ow), sources(Svg(), 0, 0, sw), core_box(Svg(), L, f, 0, 0, core_w))
        svg.rect(L.cx0, top, ow, h, 10, PANEL2, PURPLE, 1)
        overlays(svg, L.cx0, top, ow)
        svg.rect(sx, top, sw, h, 10, PANEL2, CYAN, 1)
        sources(svg, sx, top, sw)
        core_box(svg, L, f, core_x, top, core_w, h)
        arrow_h(svg, L.cx0 + ow + 4, core_x - 4, top + h / 2, PURPLE)
        arrow_h(svg, sx - 4, core_x + core_w + 4, top + h / 2, CYAN)
        bottom = top + h + 20
    else:
        ch = core_box(svg, L, f, L.cx0, top, L.cw)
        oy = top + ch + 30
        arrow_up(svg, L.cx0 + L.cw * 0.3, oy - 2, top + ch + 4, PURPLE)
        arrow_up(svg, L.cx0 + L.cw * 0.7, oy - 2, top + ch + 4, CYAN)
        oh = overlays(Svg(), 0, 0, L.cw)
        svg.rect(L.cx0, oy, L.cw, oh, 10, PANEL2, PURPLE, 1)
        overlays(svg, L.cx0, oy, L.cw)
        sy = oy + oh + 12
        sh = sources(Svg(), 0, 0, L.cw)
        svg.rect(L.cx0, sy, L.cw, sh, 10, PANEL2, CYAN, 1)
        sources(svg, L.cx0, sy, L.cw)
        bottom = sy + sh + 20
    stage_close(svg, L, 3, y, bottom)
    return bottom


def document_card(svg: Svg, L: Layout, x, y, w) -> float:
    h, fold = 120, 18
    svg.path(f"M{n(x)} {n(y + 6)} q0 -6 6 -6 H{n(x + w - fold)} L{n(x + w)} {n(y + fold)} "
             f"V{n(y + h - 6)} q0 6 -6 6 H{n(x + 6)} q-6 0 -6 -6 Z", fill=PANEL2, stroke=STAGE[4][0], sw=1.5)
    svg.path(f"M{n(x + w - fold)} {n(y)} V{n(y + fold)} H{n(x + w)}", stroke=STAGE[4][0], sw=1.5)
    svg.text(x + 14, y + 28, DOCUMENT_ID, 14, TEXT, mono=True)
    svg.text(x + 14, y + 50, "Requirements", L.body, TEXT2)
    svg.rect(x + 14, y + 60, w * 0.62, 5, 2.5, BORDER)
    svg.rect(x + 14, y + 70, w * 0.45, 5, 2.5, BORDER)
    svg.add('<g class="arch-stamp">')
    svg.rect(x + 14, y + 82, min(w - 28, 176), 26, 13, DARK_GREEN, STAGE[4][0], 1.5)
    tick(svg, x + 30, y + 95, STAGE[4][0], cls="arch-stamp-tick")
    svg.text(x + 46, y + 100, "Provenance stamp", L.body, STAGE[4][1], bold=True)
    svg.add("</g>")
    return h


def graph(svg: Svg, L: Layout, x, y, w) -> float:
    """The new requirements joining the traceability graph."""
    nodes = {
        "Stakeholders": (x + w * 0.2, y + 18),
        "Decisions": (x + w * 0.8, y + 18),
        "Risks": (x + w * 0.2, y + 104),
        "User stories": (x + w * 0.8, y + 104),
    }
    hub = (x + w / 2, y + 61)
    for cx, cy in nodes.values():
        svg.line(hub[0], hub[1], cx, cy, STAGE[3][0], 2, cls="arch-edge")
    for label, (cx, cy) in nodes.items():
        nw = text_width(label, L.body) + 20
        svg.rect(cx - nw / 2, cy - 13, nw, 26, 13, PANEL2, STAGE[3][0], 1)
        svg.text(cx, cy + L.body * 0.36, label, L.body, TEXT, anchor="middle")
    nw = text_width("Requirements", L.body, True) + 22
    svg.rect(hub[0] - nw / 2 - 5, hub[1] - 18, nw + 10, 36, 18, "none", STAGE[4][0], 2, cls="arch-glow")
    svg.rect(hub[0] - nw / 2, hub[1] - 13, nw, 26, 13, DARK_GREEN, STAGE[4][0], 2)
    svg.text(hub[0], hub[1] + L.body * 0.36, "Requirements", L.body, STAGE[4][1], bold=True, anchor="middle")
    return 122


def bullets(svg: Svg, L: Layout, x, y, w, items, after=10) -> float:
    for item in items:
        lines = wrap(item, L.body, w - 18)
        svg.circle(x + 4, y - L.body * 0.33, 4, STAGE[4][0])
        svg.lines(x + 16, y, lines, L.body, L.body + 5, TEXT2)
        y += len(lines) * (L.body + 5) + after
    return y


def stage_finished(svg: Svg, L: Layout, f: Facts, y: float) -> float:
    top = stage_open(svg, L, 4, y, "The document is stamped and joins the traceability graph")
    items = [label for label, _ in AFTER] + [LINKED]
    if L.wide:
        card_w, graph_w = 200, 270
        list_w = L.cw - card_w - graph_w - 40
        ch = document_card(svg, L, L.cx0, top, card_w)
        ly = bullets(svg, L, L.cx0 + card_w + 24, top + 20, list_w, items)
        gh = graph(svg, L, L.cx0 + L.cw - graph_w, top - 2, graph_w)
        bottom = top + max(ch, ly - top, gh) + 20
    else:
        ch = document_card(svg, L, L.cx0, top, L.cw)
        ly = bullets(svg, L, L.cx0, top + ch + 28, L.cw, items, after=8)
        gh = graph(svg, L, L.cx0, ly + 4, L.cw)
        bottom = ly + 4 + gh + 16
    stage_close(svg, L, 4, y, bottom)
    return bottom


def header(svg: Svg, L: Layout, f: Facts) -> float:
    x = 32 if L.wide else 16
    base = 40 if L.wide else 36
    svg.text(x, base, "ArcKit", L.brand, TEXT, bold=True)
    label = f"v{f.version}"
    bx = x + text_width("ArcKit", L.brand, True) + 12
    cw = text_width(label, 14, mono=True) + 20
    svg.rect(bx, base - 20, cw, 26, 13, NAVY, STAGE[3][0], 1)
    svg.fact(bx + cw / 2, base - 2, label, 14, STAGE[3][1], "version", bold=False, anchor="middle", mono=True)
    tagline = "The Enterprise Architecture Governance Harness"
    hint = "Follow one command from the bottom up"
    if L.wide:
        svg.text(x, 68, tagline, 15, TEXT2)
        svg.text(L.width - 32, 68, hint, L.body, TEXT3, anchor="end")
        arrow_up(svg, L.width - 32 - text_width(hint, L.body) - 14, 72, 54, TEXT3, 2)
        return 88
    lines = wrap(tagline, L.body + 1, L.width - 2 * x)
    svg.lines(x, 62, lines, L.body + 1, L.body + 6, TEXT2)
    hy = 62 + len(lines) * (L.body + 6) + 4
    svg.text(x + 18, hy, hint, L.body, TEXT3)
    arrow_up(svg, x + 5, hy + 3, hy - 13, TEXT3, 2)
    return hy + 18


def describe(f: Facts) -> tuple[str, str]:
    """The picture's title and description, for screen readers and the still file."""
    names = [f"{a} (experimental)" if e else a for a, e in f.assistants]
    labels = dict(f.overlays)
    checks = [verb for _, verb, _ in CHECKS]
    extra = f", plus {joined(f.extra_sources)} for boards" if f.extra_sources else ""
    title = f"How ArcKit {f.version} works: one command, from your AI assistant to a stamped, traceable document"
    desc = (
        "Read from the bottom up. "
        f"1. You type a command, such as {COMMAND}, in any of {len(f.assistants)} AI assistants: {joined(names)}. "
        f"2. Checks run before anything is written. These checks {', '.join(checks[:-1])}, and {checks[-1]}. "
        f"{CHECKS_NOTE} "
        f"3. The ArcKit core engine, with {f.commands} commands, {f.agents} agents and {f.doc_types} "
        f"document types, drafts the document from a template. It can add one of {len(f.overlays)} overlays "
        f"for a country, sector or method, such as {joined([labels[k] for k in OVERLAY_SAMPLE])}, and looks "
        f"things up in {len(f.sources)} live sources: {joined(f.sources)}{extra}. "
        f"4. The finished document, {DOCUMENT_ID}, gets a provenance stamp that records the effort used and "
        "the time, is listed on the project's documentation site, and joins the traceability graph, where its "
        "requirement IDs link it to stakeholders, decisions, risks and user stories."
    )
    return title, desc


def draw(L: Layout, f: Facts, style: str = "", standalone: bool = False):
    """One version of the picture. Returns its SVG and how far the dot climbs to each stage."""
    body = Svg()
    y = header(body, L, f)
    tops = {}
    # Drawn from the top, so stage 4 comes first: SVG y grows downward.
    for num, fn in ((4, stage_finished), (3, stage_engine), (2, stage_checks), (1, stage_typed)):
        tops[num] = y
        y = fn(body, L, f, y) + L.gap
    height = int(round(y - L.gap + 16))
    c = {k: v + 26 for k, v in tops.items()}  # centres of the numbered circles

    spine = Svg()
    spine.line(L.spine, c[4], L.spine, c[1], BORDER, 3)
    for upper, lower in ((4, 3), (3, 2), (2, 1)):
        mid = (c[upper] + c[lower]) / 2
        spine.path(f"M{n(L.spine - 6)} {n(mid + 4)} L{n(L.spine)} {n(mid - 3)} L{n(L.spine + 6)} {n(mid + 4)}",
                   stroke=TEXT3, sw=2)
    dot = Svg()
    dot.circle(L.spine, c[1], 7, YELLOW, BG, 2, cls="arch-dot")

    title, desc = describe(f)
    tid, did = f"arch-{L.key}-title", f"arch-{L.key}-desc"
    attrs = (f'viewBox="0 0 {L.width} {height}" width="{L.width}" height="{height}" '
             f'role="img" aria-labelledby="{tid} {did}"')
    if standalone:
        head = f'<svg xmlns="http://www.w3.org/2000/svg" class="arch-svg arch-{L.key}" {attrs}>'
    else:
        head = (f'<svg class="arch-svg arch-{L.key} app-arch__{"wide" if L.wide else "narrow"}" '
                f'{attrs} focusable="false">')
    out = [head, f'<title id="{tid}">{esc(title)}</title>', f'<desc id="{did}">{esc(desc)}</desc>']
    if style:
        out.append(f"<style>{style}</style>")
    out.append(f'<rect width="{L.width}" height="{height}" rx="8" fill="{BG}"/>')
    out += spine.parts + body.parts + dot.parts
    out.append("</svg>")
    return "\n".join(out), {k: c[1] - c[k] for k in c}


def base_style() -> str:
    return (f".arch-svg text{{font-family:{SANS}}}"
            f".arch-svg .arch-mono{{font-family:{MONO}}}"
            ".arch-type,.arch-dot,.arch-glow{opacity:0}")


def animation_style(climbs: dict[str, dict[int, float]]) -> str:
    """Keyframes for one pass, bottom to top. They run only inside .app-arch.is-playing."""
    lit = {1: 2, 2: 24, 3: 49, 4: 74}  # % of the pass at which each stage lights up
    run = f"{CYCLE}s linear infinite"
    s = [base_style()]
    for num, at in lit.items():
        before = f"0%,{at - 1}%{{opacity:{DIM}}}" if at > 2 else f"0%{{opacity:{DIM}}}"
        s.append(f"@keyframes arch-s{num}{{{before}{at + 1}%,94%{{opacity:1}}98%,100%{{opacity:{DIM}}}}}"
                 f".app-arch.is-playing .arch-s{num}{{animation:arch-s{num} {run}}}")
    for key, c in climbs.items():
        y2, y3, y4 = (n(-c[i]) for i in (2, 3, 4))
        s.append(f"@keyframes arch-dot-{key}{{0%{{opacity:0;transform:translateY(0)}}"
                 f"2%,14%{{opacity:1;transform:translateY(0)}}24%,38%{{transform:translateY({y2}px)}}"
                 f"49%,63%{{transform:translateY({y3}px)}}74%,94%{{opacity:1;transform:translateY({y4}px)}}"
                 f"97%,100%{{opacity:0;transform:translateY({y4}px)}}}}"
                 f".app-arch.is-playing .arch-{key} .arch-dot{{animation:arch-dot-{key} {CYCLE}s ease-in-out infinite}}")
    typed = n(text_width(COMMAND, 16, mono=True) + 16)
    s.append(f"@keyframes arch-type{{0%,2%{{opacity:1;transform:translateX(0)}}"
             f"13%{{opacity:1;transform:translateX({typed}px)}}13.1%,100%{{opacity:0}}}}"
             "@keyframes arch-tick{0%,25%{opacity:0}27%,94%{opacity:1}98%,100%{opacity:0}}"
             "@keyframes arch-stamp{0%,75%{opacity:0;transform:scale(1.6)}78%,94%{opacity:1;transform:scale(1)}"
             "98%,100%{opacity:0;transform:scale(1)}}"
             "@keyframes arch-glow{0%,77%{opacity:0}80%{opacity:1}88%,100%{opacity:0}}"
             "@keyframes arch-edge{0%,77%{opacity:.15}81%,100%{opacity:1}}"
             "@keyframes arch-blink{0%,49%{opacity:1}50%,100%{opacity:0}}"
             f".app-arch.is-playing .arch-type{{animation:arch-type {run}}}"
             f".app-arch.is-playing .arch-tick{{animation:arch-tick {run} both}}"
             ".app-arch.is-playing .arch-stamp{transform-box:fill-box;transform-origin:center;"
             f"animation:arch-stamp {run}}}"
             f".app-arch.is-playing .arch-glow{{animation:arch-glow {run}}}"
             f".app-arch.is-playing .arch-edge{{animation:arch-edge {run}}}"
             ".app-arch.is-playing .arch-cursor{animation:arch-blink 1s steps(1) infinite}"
             ".app-arch.is-paused *,.app-arch.is-offscreen *{animation-play-state:paused!important}"
             "@media (prefers-reduced-motion:reduce){.app-arch *{animation:none!important}}")
    return "".join(s)


def render(f: Facts) -> tuple[str, str]:
    """The page block, and the still SVG to share."""
    _, wide_climbs = draw(WIDE, f)
    _, narrow_climbs = draw(NARROW, f)
    # The styles sit inside the first SVG, where a <style> is valid; they apply
    # to the page whichever version is showing.
    wide, _ = draw(WIDE, f, style=animation_style({"w": wide_climbs, "n": narrow_climbs}))
    narrow, _ = draw(NARROW, f)
    block = "\n".join(INDENT + line for line in "\n".join([START, wide, narrow, END]).split("\n"))
    still, _ = draw(WIDE, f, style=base_style(), standalone=True)
    return block, '<?xml version="1.0" encoding="UTF-8"?>\n' + still + "\n"


def page_with(block: str, page: str) -> str:
    pattern = re.compile(r"^[ \t]*" + re.escape(START) + r".*?" + re.escape(END), re.S | re.M)
    if not pattern.search(page):
        sys.exit(f"docs/index.html: missing the {START} ... {END} block")
    return pattern.sub(lambda _m: block, page, count=1)


def find_chrome() -> str | None:
    candidates = [os.environ.get("CHROME", "")]
    candidates += [shutil.which(c) or "" for c in
                   ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome")]
    candidates += ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                   "/Applications/Chromium.app/Contents/MacOS/Chromium",
                   r"C:\Program Files\Google\Chrome\Application\chrome.exe"]
    return next((c for c in candidates if c and Path(c).exists()), None)


# The PNG says which still SVG it was rendered from, in two tEXt chunks, so a
# PNG left behind by a release made without Chrome is caught by --check and
# the test rather than shipped quietly.
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
PNG_VERSION_KEY = "arckit:version"
PNG_SOURCE_KEY = "arckit:svg-sha256"


def svg_digest(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def png_chunks(data: bytes):
    if not data.startswith(PNG_SIGNATURE):
        raise ValueError("not a PNG")
    at = len(PNG_SIGNATURE)
    while at < len(data):
        length = int.from_bytes(data[at:at + 4], "big")
        kind = data[at + 4:at + 8]
        yield at, kind, data[at + 8:at + 8 + length]
        at += 12 + length


def png_text(path: Path) -> dict[str, str]:
    """The tEXt entries of a PNG, or {} if it is missing or unreadable."""
    try:
        data = path.read_bytes()
        return {body.split(b"\0", 1)[0].decode("latin-1"): body.split(b"\0", 1)[1].decode("latin-1")
                for _, kind, body in png_chunks(data) if kind == b"tEXt" and b"\0" in body}
    except (OSError, ValueError, IndexError):
        return {}


def stamp_png(path: Path, entries: dict[str, str]) -> None:
    """Write tEXt chunks just after IHDR, replacing any with the same keys."""
    data = path.read_bytes()
    kept, ihdr_end = [], None
    for at, kind, body in png_chunks(data):
        chunk = data[at:at + 12 + len(body)]
        if kind == b"tEXt" and body.split(b"\0", 1)[0].decode("latin-1") in entries:
            continue
        kept.append(chunk)
        if kind == b"IHDR":
            ihdr_end = len(kept)
    if ihdr_end is None:
        raise ValueError(f"{path}: no IHDR chunk")
    new = []
    for key, value in entries.items():
        body = key.encode("latin-1") + b"\0" + value.encode("latin-1")
        new.append(len(body).to_bytes(4, "big") + b"tEXt" + body
                   + zlib.crc32(b"tEXt" + body).to_bytes(4, "big"))
    path.write_bytes(PNG_SIGNATURE + b"".join(kept[:ihdr_end] + new + kept[ihdr_end:]))


def png_is_current(png_path: Path, still: str) -> bool:
    return png_text(png_path).get(PNG_SOURCE_KEY) == svg_digest(still)


def render_png(svg_path: Path, png_path: Path, version: str) -> bool:
    """Render the still SVG to PNG with Chrome. Never raises: a failure only warns."""
    chrome = find_chrome()
    if not chrome:
        print("no Chrome or Chromium found (set CHROME to its path)", file=sys.stderr)
        return False
    text = svg_path.read_text(encoding="utf-8")
    width, height = re.search(r'viewBox="0 0 (\d+) (\d+)"', text).groups()
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / "picture.png"
        try:
            subprocess.run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
                            f"--user-data-dir={tmp}/profile", "--force-device-scale-factor=2",
                            f"--window-size={width},{height}", f"--screenshot={out}",
                            svg_path.resolve().as_uri()],
                           check=True, capture_output=True, timeout=120)
            stamp_png(out, {PNG_VERSION_KEY: version, PNG_SOURCE_KEY: svg_digest(text)})
        except (OSError, ValueError, subprocess.CalledProcessError, subprocess.TimeoutExpired) as e:
            print(f"Chrome could not render the PNG: {e}", file=sys.stderr)
            return False
        shutil.copyfile(out, png_path)
    return True


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--check", action="store_true", help="report a stale page, still or PNG; write nothing")
    ap.add_argument("--png", action="store_true", help="also render docs/arckit-architecture.png with Chrome")
    args = ap.parse_args()

    facts = read_facts()
    block, still = render(facts)
    page = PAGE.read_text(encoding="utf-8")
    wanted = {PAGE: page_with(block, page), STILL_SVG: still}
    stale = [p for p, text in wanted.items() if not p.exists() or p.read_text(encoding="utf-8") != text]
    png_stale = not png_is_current(STILL_PNG, still)
    if args.check:
        for p in stale:
            print(f"{p.relative_to(REPO)} is out of date: run scripts/generate-arckit-architecture-hero.py")
        if png_stale:
            print(f"{STILL_PNG.relative_to(REPO)} is out of date: run "
                  "scripts/generate-arckit-architecture-hero.py --png where Chrome is installed")
        return 1 if stale or png_stale else 0
    for p in stale:
        p.write_text(wanted[p], encoding="utf-8")
        print(f"wrote {p.relative_to(REPO)}")
    if args.png and png_stale:
        if render_png(STILL_SVG, STILL_PNG, facts.version):
            print(f"wrote {STILL_PNG.relative_to(REPO)}")
            png_stale = False
    if png_stale:
        shown = png_text(STILL_PNG).get(PNG_VERSION_KEY, "an older picture")
        print(f"WARNING: {STILL_PNG.relative_to(REPO)} still shows {shown} and is out of date. "
              "Regenerate it before releasing: scripts/generate-arckit-architecture-hero.py --png "
              "on a machine with Chrome or Chromium (set CHROME to its path). "
              "tests/plugin/test_architecture_picture.py fails until then.", file=sys.stderr)
    print(f"ArcKit {facts.version}: {facts.commands} commands, {facts.agents} agents, "
          f"{facts.doc_types} document types, {len(facts.overlays)} overlays, "
          f"{len(facts.sources)} live sources, {len(facts.assistants)} assistants")
    return 0


if __name__ == "__main__":
    sys.exit(main())
