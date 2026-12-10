#!/usr/bin/env python3
"""Build the arckit-uk-defra reference files from Defra's public repositories.

Defra publishes its AI digital toolkit at https://digital.defra.gov.uk/ai-toolkit
from the repository https://github.com/DEFRA/service-manual-ui, and its
architecture principles, doctrine and guardrails at
https://defra.github.io/architecture/ from https://github.com/DEFRA/architecture.
Both are published under the Open Government Licence v3.0. The live toolkit
site refuses automated readers, so the repositories are the source.

This script reads a local clone of each and writes seven reference files into
the overlay:

  references/defra-ai-toolkit-guidance.md    "Deliver with AI" and its eight guidance pages
  references/defra-ai-tools-radar.md         the tools radar and every tool page
  references/defra-ai-triage-and-patterns.md the five triage questions, how AICE scores
                                             a request, and the five patterns
  references/defra-ai-guardrails.md          GR-AI-01 to GR-AI-11 with their metadata,
                                             and the guardrails they cite
  references/defra-architecture-principles.md the DDTS doctrine and the eight
                                             Strategic Architecture Principles
  references/defra-architecture-guardrails.md every other guardrail area, with each
                                             guardrail's metadata, how to read a
                                             guardrail and the self-assurance checklist
  references/defra-architecture-governance.md which route a decision takes, exceptions,
                                             the TDA, SDAs and TGB, the exception request
                                             and TDA submission templates, and the
                                             business and technology capability maps

The text is copied, not paraphrased. HTML in the toolkit's pages becomes
Markdown, links relative to either site become absolute, and code blocks are
copied word for word.

Usage:
  git clone --depth 1 https://github.com/DEFRA/service-manual-ui.git /tmp/defra-smui
  git clone --depth 1 https://github.com/DEFRA/architecture.git /tmp/defra-arch
  uv run --no-project --with pyyaml python3 -I scripts/uk-defra/build-references.py \\
      --toolkit /tmp/defra-smui --architecture /tmp/defra-arch

The clones are read as text only; nothing in them is run.
"""

from __future__ import annotations

import argparse
import html
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
OVERLAY = ROOT / "plugins" / "arckit-uk-defra"
TOOLKIT_SITE = "https://digital.defra.gov.uk"
ARCH_SITE = "https://defra.github.io/architecture"
TOOLKIT_REPO = "https://github.com/DEFRA/service-manual-ui"
ARCH_REPO = "https://github.com/DEFRA/architecture"
TOOLKIT_DIR = Path("src/content/ai-toolkit")
RADAR_YAML = Path("src/server/common/tools-radar/tools.yaml")

LICENCE = (
    "Contains public sector information licensed under the Open Government Licence v3.0 "
    "(<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). "
    "© Crown copyright, Department for Environment, Food and Rural Affairs (Defra)."
)

FENCE = re.compile(r"^(```|~~~)")


# --------------------------------------------------------------------------
# Generic text handling
# --------------------------------------------------------------------------


def split_front_matter(text: str) -> tuple[dict, str]:
    """Return (front matter, body) for a page that starts with YAML front matter."""
    if not text.startswith("---"):
        return {}, text
    end = text.index("\n---", 3)
    meta = yaml.safe_load(text[3:end]) or {}
    return meta, text[end + 4 :].lstrip("\n")


def fence_spans(text: str) -> list[tuple[int, int]]:
    """Character spans of each fenced code block, fences included.

    An opening fence with no closing one runs to the end of the text.
    """
    spans: list[tuple[int, int]] = []
    pos = 0
    start = None
    marker = ""
    for line in text.splitlines(keepends=True):
        stripped = line.strip()
        if start is None:
            m = FENCE.match(stripped)
            if m:
                start, marker = pos, m.group(1)
        elif stripped.startswith(marker) and stripped.strip(marker[0]) == "":
            spans.append((start, pos + len(line)))
            start = None
        pos += len(line)
    if start is not None:
        spans.append((start, len(text)))
    return spans


def outside_fences(text: str, fn) -> str:
    """Apply fn to every stretch of text outside fenced code blocks."""
    out: list[str] = []
    pos = 0
    for start, end in fence_spans(text):
        out.append(fn(text[pos:start]))
        out.append(text[start:end])
        pos = end
    out.append(fn(text[pos:]))
    return "".join(out)


def demote(text: str, by: int) -> str:
    """Push every Markdown heading down `by` levels, leaving code blocks alone."""

    def shift(chunk: str) -> str:
        return re.sub(r"(?m)^(#{1,6}) ", lambda m: "#" * min(6, len(m.group(1)) + by) + " ", chunk)

    return outside_fences(text, shift)


def tidy(text: str) -> str:
    """Collapse runs of blank lines and trailing spaces, outside code blocks."""

    def clean(chunk: str) -> str:
        chunk = re.sub(r"[ \t]+\n", "\n", chunk)
        return re.sub(r"\n{3,}", "\n\n", chunk)

    return outside_fences(text, clean).strip() + "\n"


def sections(text: str, marker: str) -> list[tuple[str, str]]:
    """Split text at headings of exactly `marker` level, ignoring code blocks.

    Returns (heading text, body) pairs; text before the first heading is dropped.
    """
    spans = fence_spans(text)

    def in_fence(i: int) -> bool:
        return any(s <= i < e for s, e in spans)

    pattern = re.compile(rf"(?m)^{re.escape(marker)} (.+)$")
    hits = [m for m in pattern.finditer(text) if not in_fence(m.start())]
    out = []
    for i, m in enumerate(hits):
        end = hits[i + 1].start() if i + 1 < len(hits) else len(text)
        out.append((m.group(1).strip(), text[m.end() : end].strip("\n")))
    return out


# --------------------------------------------------------------------------
# HTML in the toolkit's pages
# --------------------------------------------------------------------------

BLOCK = {"p", "div", "ul", "ol", "h1", "h2", "h3", "h4", "h5", "table", "details",
         "summary", "dl", "dt", "dd", "fieldset", "legend", "form", "noscript", "template",
         "section", "blockquote"}
VOID = {"input", "br", "img", "hr", "meta", "link", "wbr"}
SKIP = {"script", "style", "svg", "input"}


class _ToMarkdown(HTMLParser):
    """A small HTML to Markdown converter for GOV.UK Frontend markup.

    Inset text and warning text become block quotes; visually hidden text and
    decorative icons are dropped; tables become Markdown tables.
    """

    def __init__(self, base: str):
        super().__init__(convert_charrefs=True)
        self.base = base
        self.out: list[str] = []
        self.lists: list[list] = []  # [kind, counter]
        self.links: list[str | None] = []
        self.skipping: list[str] = []  # open tags inside a skipped element
        self.table: list[list[str]] | None = None
        self.row: list[str] | None = None
        self.cell: list[str] | None = None
        self.caption: list[str] | None = None
        self.divs = 0
        self.quotes: list[tuple[int, int, str]] = []  # (div depth, start in out, kind)
        self.after_open = False

    # Writing helpers -----------------------------------------------------
    def target(self) -> list[str]:
        if self.caption is not None:
            return self.caption
        if self.cell is not None:
            return self.cell
        return self.out

    def write(self, s: str) -> None:
        self.target().append(s)

    def open_mark(self, s: str) -> None:
        """Write an opening mark; the next text drops its leading space."""
        self.write(s)
        self.after_open = True

    def close_bold(self) -> None:
        """Close a bold run, moving any trailing space outside it."""
        t = self.target()
        if t and t[-1].endswith(" "):
            t[-1] = t[-1].rstrip(" ")
            t.append("** ")
        else:
            t.append("**")

    def block_break(self) -> None:
        if self.cell is None and self.caption is None:
            self.out.append("\n\n")

    # Parser callbacks ----------------------------------------------------
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get("class") or ""
        if self.skipping:
            if tag not in VOID:
                self.skipping.append(tag)
            return
        if (tag in SKIP or "icon" in cls or a.get("aria-hidden") == "true"
                or "govuk-visually-hidden" in cls.split() and tag != "caption"):
            if tag not in VOID:
                self.skipping.append(tag)
            return
        if tag == "div":
            self.divs += 1
            if "govuk-inset-text" in cls.split() or "govuk-warning-text" in cls.split():
                self.block_break()
                kind = "warning" if "govuk-warning-text" in cls.split() else "inset"
                self.quotes.append((self.divs, len(self.out), kind))
                return
        if tag in ("h1", "h2", "h3", "h4", "h5"):
            self.block_break()
            self.open_mark("#" * int(tag[1]) + " ")
        elif tag in ("ul", "ol"):
            self.block_break()
            self.lists.append([tag, 0])
        elif tag == "li":
            if self.cell is None:
                self.out.append("\n")
            depth = max(0, len(self.lists) - 1)
            if self.lists and self.lists[-1][0] == "ol":
                self.lists[-1][1] += 1
                self.open_mark("   " * depth + f"{self.lists[-1][1]}. ")
            else:
                self.open_mark("  " * depth + "- ")
        elif tag in ("strong", "b"):
            self.open_mark("**")
        elif tag in ("em", "i"):
            self.write("*")
        elif tag == "code":
            self.write("`")
        elif tag == "br":
            self.write("\n")
        elif tag == "a":
            href = a.get("href")
            if href and not href.startswith("#"):
                if href.startswith("/"):
                    href = self.base + href
                self.links.append(href)
                self.write("[")
            else:
                self.links.append(None)
        elif tag == "table":
            self.block_break()
            self.table = []
        elif tag == "caption":
            self.caption = []
        elif tag == "tr":
            self.row = []
        elif tag in ("td", "th"):
            self.cell = []
        elif tag in ("summary", "dt"):
            self.block_break()
            self.open_mark("**")
        elif tag in BLOCK:
            self.block_break()

    def handle_endtag(self, tag):
        if self.skipping:
            if tag in self.skipping:
                while self.skipping and self.skipping.pop() != tag:
                    pass
            return
        if tag == "div":
            if self.quotes and self.quotes[-1][0] == self.divs:
                _, start, kind = self.quotes.pop()
                body = re.sub(r"\n[ \t]*(?:\n[ \t]*)+", "\n\n", "".join(self.out[start:])).strip()
                if kind == "warning":
                    body = "**Warning:** " + re.sub(r"^\*\*(.*)\*\*$", r"\1", body, flags=re.S)
                del self.out[start:]
                self.out.append("\n".join("> " + line if line else ">" for line in body.splitlines()))
                self.block_break()
                self.divs -= 1
                return
            self.divs -= 1
            self.block_break()
            return
        if tag in ("strong", "b"):
            self.close_bold()
        elif tag in ("em", "i"):
            self.write("*")
        elif tag == "code":
            self.write("`")
        elif tag == "a":
            href = self.links.pop() if self.links else None
            if href:
                self.write(f"]({href})")
        elif tag in ("ul", "ol"):
            if self.lists:
                self.lists.pop()
            self.block_break()
        elif tag in ("td", "th"):
            if self.row is not None and self.cell is not None:
                self.row.append(re.sub(r"\s+", " ", "".join(self.cell)).strip().replace("|", "\\|"))
            self.cell = None
        elif tag == "tr":
            if self.table is not None and self.row is not None:
                self.table.append(self.row)
            self.row = None
        elif tag == "caption":
            text = re.sub(r"\s+", " ", "".join(self.caption or [])).strip()
            self.caption = None
            if text:
                self.out.append(f"*{text}*\n\n")
        elif tag == "table":
            rows = self.table or []
            self.table = None
            if rows:
                width = max(len(r) for r in rows)
                rows = [r + [""] * (width - len(r)) for r in rows]
                lines = ["| " + " | ".join(rows[0]) + " |", "|" + "---|" * width]
                lines += ["| " + " | ".join(r) + " |" for r in rows[1:]]
                self.out.append("\n".join(lines))
            self.block_break()
        elif tag in ("summary", "dt"):
            self.close_bold()
            self.block_break()
        elif tag == "li":
            pass
        elif tag in BLOCK:
            self.block_break()

    def handle_data(self, data):
        if self.skipping:
            return
        if self.table is not None and self.cell is None and self.caption is None:
            return
        text = re.sub(r"\s+", " ", data)
        if self.after_open:
            text = text.lstrip()
            if not text:
                return
            self.after_open = False
        self.write(text)


def html_to_markdown(text: str, base: str) -> str:
    """Convert the HTML in a Markdown page to Markdown, leaving code blocks alone.

    Plain Markdown outside HTML passes through unchanged.
    """

    def convert(chunk: str) -> str:
        if "<" not in chunk:
            return chunk
        # Keep plain Markdown lines as they are: only lines inside HTML are
        # converted. Split the chunk into HTML and non-HTML runs by line.
        out: list[str] = []
        run: list[str] = []
        depth = 0
        for line in chunk.splitlines(keepends=True):
            opens = len(re.findall(r"<(?!/)(?!br\b)(?!input\b)(?!img\b)[a-zA-Z][^>]*(?<!/)>", line))
            closes = len(re.findall(r"</[a-zA-Z][^>]*>", line))
            starts_html = line.lstrip().startswith("<")
            if depth or starts_html:
                run.append(line)
                depth = max(0, depth + opens - closes)
                if depth == 0:
                    out.append(_convert_html("".join(run), base))
                    run = []
            else:
                out.append(_inline_html(line, base))
        if run:
            out.append(_convert_html("".join(run), base))
        return "".join(out)

    return outside_fences(text, convert)


def _convert_html(fragment: str, base: str) -> str:
    parser = _ToMarkdown(base)
    parser.feed(fragment)
    parser.close()
    md = "".join(parser.out)
    md = re.sub(r"[ \t]+\n", "\n", md)
    md = re.sub(r"\n[ \t]+(?=[^-\d\s])", "\n", md)
    md = re.sub(r"\*\*\s+\*\*", " ", md)
    md = re.sub(r"\*{4}([^*\n]+)\*{4}", r"**\1**", md)
    md = re.sub(r"\n{3,}", "\n\n", md)
    return "\n" + md.strip("\n") + "\n\n"


def _inline_html(line: str, base: str) -> str:
    """Convert inline tags in a Markdown line (links, strong, code)."""
    if "<" not in line:
        return line
    md = _convert_html(line, base).strip("\n")
    return md + ("\n" if line.endswith("\n") else "")


def absolute_links(text: str, base: str) -> str:
    """Make root-relative Markdown links absolute, outside code blocks."""
    return outside_fences(text, lambda c: re.sub(r"\]\((/[^)\s]*)\)", lambda m: f"]({base}{m.group(1)})", c))


# --------------------------------------------------------------------------
# Architecture site (MkDocs) handling
# --------------------------------------------------------------------------


def mkdocs_url(page: Path, link: str) -> str:
    """Turn a relative MkDocs link from `page` (a path under docs/) into a site URL."""
    if re.match(r"^[a-z]+:", link):
        return link
    target, _, anchor = link.partition("#")
    resolved = (page.parent / target).as_posix() if target else page.as_posix()
    parts: list[str] = []
    for part in resolved.split("/"):
        if part == "..":
            if parts:
                parts.pop()
        elif part not in (".", ""):
            parts.append(part)
    path = "/".join(parts)
    if path.endswith("index.md"):
        path = path[: -len("index.md")]
    elif path.endswith(".md"):
        path = path[:-3] + "/"
    url = f"{ARCH_SITE}/{path}"
    return url + (f"#{anchor}" if anchor else "")


def mkdocs_to_markdown(text: str, page: Path) -> str:
    """Plain Markdown from a page of the Defra architecture site."""

    def convert(chunk: str) -> str:
        chunk = re.sub(r"<!--.*?-->\n?", "", chunk, flags=re.S)
        chunk = re.sub(r'<span class="rfc rfc--(\w+)">([^<]+)</span>\s*', r"**\2** ", chunk)
        chunk = re.sub(r'<p class="lead">(.*?)</p>', r"\1", chunk, flags=re.S)
        # [ \t] rather than \s, so the blank line after a heading survives.
        chunk = re.sub(r"(?m)^(#{1,6} .+?)[ \t]*\{#[^}]+\}[ \t]*$", r"\1", chunk)
        chunk = re.sub(r"\]\(([^)\s]+)\)", lambda m: f"]({mkdocs_url(page, m.group(1))})", chunk)

        def admonition(m: re.Match) -> str:
            title = m.group(2) or m.group(1).capitalize()
            body = re.sub(r"(?m)^    ", "", m.group(3)).strip("\n")
            quoted = "\n".join("> " + line if line else ">" for line in body.splitlines())
            return f"> **{title}**\n>\n{quoted}\n\n"

        # A section's text ends without a newline, so an admonition at its end
        # would not match; add one for the match.
        chunk = re.sub(r'(?m)^!!! (\w+)(?: "([^"]*)")?\n((?:    .*\n|\n)+)', admonition,
                       chunk if chunk.endswith("\n") else chunk + "\n")
        return chunk

    return outside_fences(text, convert)


GR_HEADING = re.compile(r"^(GR-[A-Z]+-\d{2}) (.+)$")


def guardrail_sections(path: Path, docs: Path) -> list[dict]:
    """Every guardrail on a guardrail page, with its level, text and metadata."""
    meta, body = split_front_matter(path.read_text(encoding="utf-8"))
    defaults = meta.get("guardrail_defaults") or {}
    per = meta.get("guardrails") or {}
    out = []
    for heading, text in sections(body, "##"):
        m = GR_HEADING.match(re.sub(r"\s*\{#[^}]+\}\s*$", "", heading))
        if not m:
            continue
        gid, title = m.groups()
        level = re.search(r'<span class="rfc rfc--(\w+)">', text)
        out.append({
            "id": gid,
            "title": title.strip(),
            "level": level.group(1).capitalize() if level else "",
            "text": mkdocs_to_markdown(text, path.relative_to(docs)).strip("\n"),
            "meta": {**defaults, **(per.get(gid) or {})},
            "page": path.relative_to(docs),
        })
    return out


def page_title(body: str) -> str:
    m = re.search(r"(?m)^# (.+)$", body)
    return m.group(1).strip() if m else ""


def git_head(clone: Path) -> tuple[str, str]:
    """(full commit SHA, commit date) of a clone."""
    out = subprocess.run(["git", "-C", str(clone), "log", "-1", "--format=%H %cs"],
                         capture_output=True, text=True, check=True).stdout.split()
    return out[0], out[1]


def header(title: str, what: str, sources: list[tuple[str, str, str, str]]) -> str:
    lines = [f"# {title}", "", what, ""]
    for name, repo, sha, date in sources:
        lines.append(f"- **Source**: {name}, built from <{repo}> at commit `{sha[:9]}` "
                     f"(full SHA `{sha}`, {date}).")
    lines += [
        "- **Built by**: `scripts/uk-defra/build-references.py`. Do not edit by hand; rebuild instead.",
        "- **Licence**: " + LICENCE,
        "- **Not a Defra document**: ArcKit's community Defra overlay copies this text; Defra "
        "did not make, check or endorse the overlay.",
        "",
    ]
    return "\n".join(lines)


def footer() -> str:
    return "\n## Licence\n\n" + LICENCE + "\n"


# --------------------------------------------------------------------------
# The five reference files
# --------------------------------------------------------------------------


def toolkit_page(clone: Path, rel: str) -> tuple[dict, str]:
    meta, body = split_front_matter((clone / TOOLKIT_DIR / f"{rel}.md").read_text(encoding="utf-8"))
    body = html_to_markdown(body, TOOLKIT_SITE)
    return meta, tidy(absolute_links(body, TOOLKIT_SITE))


def build_guidance(clone: Path, src: tuple) -> str:
    meta, intro = toolkit_page(clone, "deliver-with-ai")
    pages: list[tuple[str, str, str]] = []  # (group, title, slug path)
    for group in meta.get("sectionNav", []):
        for item in group.get("items", []):
            href = item["href"]
            if href.startswith("/ai-toolkit/guidance/"):
                pages.append((group["title"], item["text"], href[len("/ai-toolkit/"):]))
    parts = [header(
        "Defra AI Digital Toolkit: Deliver with AI",
        "The rules Defra's AI Capability and Enablement team (AICE) sets for digital delivery "
        "teams building with AI: the \"Deliver with AI\" page and its "
        f"{len(pages)} guidance pages, each copied whole. Page headings are the rules "
        "commands quote; quote them exactly.",
        [src],
    )]
    parts.append("## Index\n\n| Group | Page | Link | Sections |\n|---|---|---|---|")
    bodies = []
    for group, title, rel in pages:
        pmeta, body = toolkit_page(clone, rel)
        heads = [h for h, _ in sections(body, "##")]
        url = f"{TOOLKIT_SITE}/ai-toolkit/{rel}"
        parts.append(f"| {group} | {title} | <{url}> | {len(heads)} |")
        bodies.append(
            f"## {title}\n\n- **Page**: <{url}>\n- **Group**: {group}\n"
            f"- **Summary**: {pmeta.get('description', '').strip()}\n\n{demote(body, 1)}"
        )
    parts.append("")
    parts.append(f"## Deliver with AI\n\n- **Page**: <{TOOLKIT_SITE}/ai-toolkit/deliver-with-ai>\n"
                 f"- **Summary**: {meta.get('description', '').strip()}\n\n{demote(intro, 1)}")
    parts.extend(bodies)
    return tidy("\n".join(parts) + footer())


def build_radar(clone: Path, src: tuple) -> str:
    radar = yaml.safe_load((clone / RADAR_YAML).read_text(encoding="utf-8"))["tools"]
    _, intro = toolkit_page(clone, "tools")
    parts = [header(
        "Defra AI Digital Toolkit: Tools Radar",
        f"The {len(radar)} tools on Defra's AI tools radar, with the status the radar gives "
        "each one, and each tool's page copied whole. The status says how established a tool "
        "is at Defra, not whether it is allowed: what matters is the data put into it.",
        [src],
    )]
    parts.append("## About the radar\n\n" + demote(intro, 1))
    parts.append("## Radar\n\n| Tool | Category | Status | Summary | Page |\n|---|---|---|---|---|")
    bodies = []
    for tool in radar:
        meta, body = toolkit_page(clone, f"tools/{tool['slug']}")
        url = f"{TOOLKIT_SITE}/ai-toolkit/tools/{tool['slug']}"
        status = tool["status"].capitalize()
        parts.append(f"| {tool['title']} | {tool['category']} | {status} | "
                     f"{meta.get('description', '').strip()} | <{url}> |")
        bodies.append(f"## {tool['title']}\n\n- **Status**: {status}\n- **Category**: "
                      f"{tool['category']}\n- **Page**: <{url}>\n\n{demote(body, 1)}")
    parts.append("")
    parts.extend(bodies)
    return tidy("\n".join(parts) + footer())


def finder(clone: Path) -> list[tuple[str, str, str]]:
    """(priority, pattern slug, recommendation text) from the patterns finder."""
    raw = (clone / TOOLKIT_DIR / "patterns.md").read_text(encoding="utf-8")
    labels = re.findall(r'value="([^"]+)">\s*<label[^>]*>([^<]+)</label>', raw)
    recs = dict(re.findall(r'data-pattern-finder-rec="([^"]+)">(.*?)</template>', raw, re.S))
    out = []
    for value, label in labels:
        rec = recs.get(value, "")
        paras = re.findall(r'<p class="govuk-body">(.*?)</p>', rec, re.S)
        text = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", paras[0]))).strip() if paras else ""
        out.append((label.strip(), value, text))
    return out


def build_triage(clone: Path, src: tuple) -> str:
    parts = [header(
        "Defra AI Digital Toolkit: Triage, Scoring and Patterns",
        "How Defra's AI Capability and Enablement team (AICE) decides whether AI suits an "
        "idea: the five questions of \"Check if AI is right for your idea\", how its panel "
        "scores a request against eight criteria, what happens next, and the reusable "
        "patterns it points teams to.",
        [src],
    )]
    parts.append("## Check if AI is right for your idea\n\n"
                 f"- **Page**: <{TOOLKIT_SITE}/ai-toolkit/triage/question-1>\n\n"
                 "| # | Question | Hint |\n|---|---|---|")
    for n in range(1, 6):
        meta, _ = split_front_matter((clone / TOOLKIT_DIR / f"triage/question-{n}.md").read_text(encoding="utf-8"))
        parts.append(f"| {n} | {meta['title']} | {meta.get('questionHint', '').strip()} |")
    _, nxt = toolkit_page(clone, "triage/thank-you")
    parts.append("\n## After the questions\n\n" + demote(nxt, 1))
    meta, score = toolkit_page(clone, "projects/how-we-score")
    parts.append(f"## How we score a request\n\n- **Page**: <{TOOLKIT_SITE}/ai-toolkit/projects/how-we-score>\n"
                 f"- **Summary**: {meta.get('description', '').strip()}\n\n{demote(score, 1)}")
    rows = finder(clone)
    parts.append("## Find a pattern that fits\n\nThe patterns page asks \"Which of these is your "
                 "team's priority right now?\" and recommends a pattern for each answer.\n\n"
                 "| Priority | Pattern | Why |\n|---|---|---|")
    titles = {}
    bodies = []
    for slug in [v for _, v, _ in rows if v != "none"]:
        meta, body = toolkit_page(clone, f"patterns/{slug}")
        titles[slug] = meta["title"]
        url = f"{TOOLKIT_SITE}/ai-toolkit/patterns/{slug}"
        bodies.append(f"## {meta['title']}\n\n- **Page**: <{url}>\n- **Summary**: "
                      f"{meta.get('description', '').strip()}\n\n{demote(body, 1)}")
    for label, value, text in rows:
        parts.append(f"| {label} | {titles.get(value, 'Talk to AICE')} | {text or 'Your work might be a candidate for a new pattern.'} |")
    parts.append("")
    parts.extend(bodies)
    return tidy("\n".join(parts) + footer())


def build_guardrails(arch: Path, src: tuple) -> str:
    docs = arch / "docs"
    page = docs / "guardrails" / "ai.md"
    meta, body = split_front_matter(page.read_text(encoding="utf-8"))
    rails = guardrail_sections(page, docs)
    intro = body.split("\n## GR-", 1)[0]
    intro = mkdocs_to_markdown(re.sub(r"(?m)^# .+\n", "", intro), page.relative_to(docs))
    agentic = dict(sections(body, "##")).get("Agentic AI", "")
    agentic = mkdocs_to_markdown(agentic, page.relative_to(docs))
    musts = sum(1 for r in rails if r["level"] == "Must")
    parts = [header(
        "Defra Architecture Guardrails: Artificial Intelligence",
        f"{len(rails)} guardrails. {musts} are Must and {len(rails) - musts} Should. Each is "
        "copied whole, with the metadata Defra keeps for it: the phases it applies in, the "
        "roles who lead it, the evidence it expects in each phase and the Service Standard, "
        "Technology Code of Practice and Secure by Design points it supports. "
        f"Defra marks these guardrails `{meta.get('guardrail_defaults', {}).get('status', '')}`.",
        [src],
    )]
    parts.append(f"- **Page**: <{ARCH_SITE}/guardrails/ai/>\n- **Applicability**: "
                 f"{meta.get('applicability', '')}\n- **Principles it applies**: "
                 f"{', '.join(meta.get('principles', []))}\n\n{intro.strip()}\n")
    parts.append("## Index\n\n| ID | Guardrail | Level | Phases | Lead roles |\n|---|---|---|---|---|")
    for r in rails:
        parts.append(f"| {r['id']} | {r['title']} | {r['level']} | "
                     f"{', '.join(r['meta'].get('phases', []))} | {', '.join(r['meta'].get('lead_roles', []))} |")
    parts.append("\n## Agentic AI\n\n" + agentic.strip() + "\n")
    for r in rails:
        parts.append(render_guardrail(r))
    index = docs / "guardrails" / "index.md"
    _, ibody = split_front_matter(index.read_text(encoding="utf-8"))
    how = dict(sections(ibody, "##")).get("How to read a guardrail", "")
    parts.append("## How to read a guardrail\n\n- **Page**: <" + ARCH_SITE + "/guardrails/#how-to-read-a-guardrail>\n\n"
                 + mkdocs_to_markdown(html_to_markdown(how, ARCH_SITE), index.relative_to(docs)).strip() + "\n")
    exc = docs / "governance" / "exceptions.md"
    emeta, ebody = split_front_matter(exc.read_text(encoding="utf-8"))
    ebody = mkdocs_to_markdown(re.sub(r"(?m)^# .+\n", "", ebody), exc.relative_to(docs))
    parts.append(f"## Exceptions to guardrails\n\n- **Page**: <{ARCH_SITE}/governance/exceptions/>\n"
                 f"- **Status**: {emeta.get('status', '')}\n\n{demote(ebody, 1).strip()}\n")
    cited = sorted(set(re.findall(r"GR-(?!AI-|PRIN-)[A-Z]+-\d{2}", body)))
    if cited:
        parts.append("## Guardrails these cite\n\nOther Defra guardrails named in the AI "
                     "guardrails, with their statement. The full text is on their pages.\n")
        for path in sorted((docs / "guardrails").glob("*.md")):
            for r in guardrail_sections(path, docs):
                if r["id"] in cited:
                    first = r["text"].split("\n\n", 1)[0]
                    url = mkdocs_url(r["page"], f"#{r['id'].lower()}")
                    parts.append(f"### {r['id']} {r['title']}\n\n{first}\n\n- **Page**: <{url}>\n")
    return tidy("\n".join(parts) + footer())


def render_guardrail(r: dict, level: int = 2) -> str:
    m = r["meta"]
    text = demote(r["text"], level - 2) if level > 2 else r["text"]
    lines = [f"{'#' * level} {r['id']} {r['title']}", "", text, "", "| Field | Value |", "|---|---|"]
    lines.append(f"| Level | {r['level']} |")
    lines.append(f"| Status | {m.get('status', '')} |")
    lines.append(f"| Phases | {', '.join(m.get('phases', []))} |")
    lines.append(f"| Lead roles | {', '.join(m.get('lead_roles', []))} |")
    lines.append(f"| Evidence | {str(m.get('evidence', '')).strip()} |")
    lines.append(f"| Automated check | {str(m.get('automated_check', '')).strip()} |")
    for key, label in (("service_standard_points", "Service Standard points"),
                       ("tcop_points", "Technology Code of Practice points"),
                       ("sbd_principles", "Secure by Design principles")):
        if m.get(key):
            lines.append(f"| {label} | {', '.join(str(v) for v in m[key])} |")
    lines.append(f"| Since version | {m.get('since_version', '')} |")
    lines.append(f"| Last reviewed | {m.get('last_reviewed', '')} |")
    by_phase = m.get("evidence_by_phase") or {}
    if by_phase:
        lines += ["", "**Evidence by phase**:", "", "| Phase | Evidence |", "|---|---|"]
        for phase, ev in by_phase.items():
            lines.append(f"| {phase} | {str(ev).strip()} |")
    lines.append(f"\n- **Page**: <{mkdocs_url(r['page'], '#' + r['id'].lower())}>\n")
    return "\n".join(lines)


def page_intro(body: str, rel: Path) -> str:
    """The prose between a page's title and its first table or section.

    The doctrine and principles pages open with a lead paragraph and, for the
    doctrine, Defra's note on why it is a doctrine rather than principles. The
    index table that follows is rebuilt separately, so it is left out.
    """
    lines = []
    for line in body.splitlines():
        if line.startswith("## ") or line.startswith("|"):
            break
        if line.startswith("# "):
            continue
        lines.append(line)
    return mkdocs_to_markdown("\n".join(lines), rel).strip() + "\n"


def build_principles(arch: Path, src: tuple) -> str:
    docs = arch / "docs"
    dpage = docs / "principles" / "doctrine.md"
    ppage = docs / "principles" / "architecture-principles.md"
    dmeta, dbody = split_front_matter(dpage.read_text(encoding="utf-8"))
    pmeta, pbody = split_front_matter(ppage.read_text(encoding="utf-8"))
    doctrine = [(h, t) for h, t in sections(dbody, "##") if re.match(r"^\d+\. ", h)]
    principles = [(h, t) for h, t in sections(pbody, "##") if h.startswith("GR-PRIN-")]

    # Which guardrail pages put each principle into practice, from their front matter.
    applied: dict[str, list[tuple[str, str]]] = {}
    for path in sorted((docs / "guardrails").glob("*.md")):
        meta, body = split_front_matter(path.read_text(encoding="utf-8"))
        for pid in meta.get("principles") or []:
            applied.setdefault(pid, []).append((page_title(body), mkdocs_url(path.relative_to(docs), "")))

    parts = [header(
        "Defra Architecture: DDTS Doctrine and Strategic Architecture Principles",
        f"The {len(doctrine)} points of the DDTS doctrine (status "
        f"`{dmeta.get('status', '')}`) and Defra's {len(principles)} Strategic Architecture "
        f"Principles (status `{(pmeta.get('guardrail_defaults') or {}).get('status', '')}`), "
        "each copied whole. The doctrine sits above the principles; the guardrails make "
        "both practical.",
        [src],
    )]
    if dmeta.get("status_note"):
        parts.append(f"> **Doctrine status**: {dmeta['status_note']}\n")
    parts.append("## Index\n\n| ID | Name | Kind |\n|---|---|---|")
    for h, _ in doctrine:
        n, name = h.split(". ", 1)
        name = re.sub(r"\s*\{#[^}]+\}\s*$", "", name)
        parts.append(f"| DDTS-{int(n):02d} | {name} | Doctrine |")
    for h, _ in principles:
        h = re.sub(r"\s*\{#[^}]+\}\s*$", "", h)
        pid, name = h.split(" ", 1)
        parts.append(f"| {pid} | {name} | Principle |")
    parts.append("")
    parts.append(f"## DDTS doctrine\n\n- **Page**: <{ARCH_SITE}/principles/doctrine/>\n")
    parts.append(page_intro(dbody, dpage.relative_to(docs)))
    applies = dmeta.get("applies") or {}
    for h, text in doctrine:
        n, name = h.split(". ", 1)
        name = re.sub(r"\s*\{#[^}]+\}\s*$", "", name)
        did = f"DDTS-{int(n):02d}"
        body = mkdocs_to_markdown(text, dpage.relative_to(docs)).strip()
        # Defra's doctrine names end in a full stop, which a heading cannot
        # carry (MD026), so the heading holds the ID and the name follows it.
        parts.append(f"### {did}\n\n**Doctrine**: {name}\n\n{body}\n\n**Applied by**: "
                     f"{', '.join(applies.get(f'ddts-{int(n):02d}', []))}\n")
    parts.append(f"## Strategic Architecture Principles\n\n- **Page**: <{ARCH_SITE}/principles/architecture-principles/>\n")
    parts.append(page_intro(pbody, ppage.relative_to(docs)))
    for h, text in principles:
        h = re.sub(r"\s*\{#[^}]+\}\s*$", "", h)
        pid, name = h.split(" ", 1)
        body = mkdocs_to_markdown(text, ppage.relative_to(docs)).strip()
        guard = "; ".join(f"[{t}]({u})" for t, u in applied.get(pid, [])) or "none listed"
        parts.append(f"### {pid}: {name}\n\n{body}\n\n**Guardrail pages that apply it**: {guard}\n")
    return tidy("\n".join(parts) + footer())


# Guardrail areas in the order Defra's guardrails index lists them. The AI area
# has its own reference file, so it is left out here.
AREA_ORDER = [
    "choosing-technology", "hosting-and-platforms", "software-development",
    "apis-and-integration", "identity-and-access", "data", "security",
    "observability-and-operations", "front-end-and-accessibility", "open-source",
    "sustainability", "products-and-platforms", "digital-first",
    "field-working-and-devices",
]


def build_all_guardrails(arch: Path, src: tuple) -> str:
    docs = arch / "docs"
    gdir = docs / "guardrails"
    found = {p.stem for p in gdir.glob("*.md")} - {"index", "library", "ai"}
    missing = found - set(AREA_ORDER)
    if missing:
        raise SystemExit(f"error: guardrail areas not in AREA_ORDER: {sorted(missing)}")
    areas = []
    for stem in AREA_ORDER:
        page = gdir / f"{stem}.md"
        meta, body = split_front_matter(page.read_text(encoding="utf-8"))
        rails = guardrail_sections(page, docs)
        extra = [(h, t) for h, t in sections(body, "##") if not GR_HEADING.match(re.sub(r"\s*\{#[^}]+\}\s*$", "", h))]
        areas.append((stem, page, meta, body, rails, extra))
    every = [r for a in areas for r in a[4]]
    musts = sum(1 for r in every if r["level"] == "Must")
    statuses = sorted({str(r["meta"].get("status", "")) for r in every})
    parts = [header(
        "Defra Architecture Guardrails",
        f"{len(every)} guardrails in {len(areas)} areas: {musts} Must, "
        f"{sum(1 for r in every if r['level'] == 'Should')} Should and "
        f"{sum(1 for r in every if r['level'] == 'Could')} Could. The eleven artificial "
        "intelligence guardrails, GR-AI-01 to GR-AI-11, are in `defra-ai-guardrails.md`. "
        "Each guardrail is copied whole, with the metadata Defra keeps for it: the phases it "
        "applies in, the roles who lead it, the evidence it expects in each phase, whether a "
        "tool can check it, and the Service Standard, Technology Code of Practice and Secure "
        f"by Design points it supports. Defra marks these guardrails `{', '.join(statuses)}`.",
        [src],
    )]
    index = gdir / "index.md"
    _, ibody = split_front_matter(index.read_text(encoding="utf-8"))
    isec = dict(sections(ibody, "##"))
    irel = index.relative_to(docs)
    parts.append(f"## What guardrails are\n\n- **Page**: <{ARCH_SITE}/guardrails/>\n\n{page_intro(ibody, irel)}")
    for name, anchor in (("Why guardrails", "why-guardrails"),
                         ("How to read a guardrail", "how-to-read-a-guardrail"),
                         ("What the guardrails apply to", "what-the-guardrails-apply-to"),
                         ("Self-assure in 10 minutes", "self-assure-in-10-minutes"),
                         ("How guardrails change", "how-guardrails-change")):
        text = isec.get(name, "")
        # Only the levels table carries HTML (a link to guardrails.json); the
        # HTML pass would drop the blank line an admonition needs elsewhere.
        text = mkdocs_to_markdown(html_to_markdown(text, ARCH_SITE) if "<a " in text else text, irel)
        parts.append(f"## {name}\n\n- **Page**: <{ARCH_SITE}/guardrails/#{anchor}>\n\n"
                     f"{text.strip()}\n")
    check = docs / "deliver" / "guardrail-check.md"
    _, cbody = split_front_matter(check.read_text(encoding="utf-8"))
    what = dict(sections(cbody, "##")).get("What it checks", "")
    parts.append(f"## Guardrails a tool can check\n\n- **Page**: <{ARCH_SITE}/deliver/guardrail-check/>\n\n"
                 + mkdocs_to_markdown(what, check.relative_to(docs)).strip() + "\n")
    parts.append("## Index\n\n| ID | Guardrail | Level | Area | Phases | Lead roles |\n|---|---|---|---|---|---|")
    for stem, page, meta, body, rails, _ in areas:
        for r in rails:
            parts.append(f"| {r['id']} | {r['title']} | {r['level']} | {page_title(body)} | "
                         f"{', '.join(r['meta'].get('phases', []))} | {', '.join(r['meta'].get('lead_roles', []))} |")
    parts.append("")
    for stem, page, meta, body, rails, extra in areas:
        rel = page.relative_to(docs)
        principles = ", ".join(meta.get("principles") or []) or "none listed"
        parts.append(f"## {page_title(body)}\n\n- **Page**: <{mkdocs_url(rel, '')}>\n"
                     f"- **Applicability**: {meta.get('applicability', '')}\n"
                     f"- **Principles it applies**: {principles}\n\n{page_intro(body, rel)}")
        for h, t in extra:
            parts.append(f"### {h}\n\n{demote(mkdocs_to_markdown(t, rel), 1).strip()}\n")
        for r in rails:
            parts.append(render_guardrail(r, level=3))
    return tidy("\n".join(parts) + footer())


def governance_page(docs: Path, rel: str, title: str) -> str:
    """One governance page, under a level 2 heading, with its link and status."""
    page = docs / rel
    meta, body = split_front_matter(page.read_text(encoding="utf-8"))
    body = re.sub(r"(?m)^# .+\n", "", body, count=1)
    body = mkdocs_to_markdown(html_to_markdown(body, ARCH_SITE), page.relative_to(docs))
    status = f"\n- **Status**: {meta['status']}" if meta.get("status") else ""
    return (f"## {title}\n\n- **Page**: <{mkdocs_url(page.relative_to(docs), '')}>{status}\n\n"
            f"{demote(body, 1).strip()}\n")


def build_governance(arch: Path, src: tuple) -> str:
    docs = arch / "docs"
    parts = [header(
        "Defra Architecture Governance",
        "How a design decision reaches the right place in Defra: the five-question route, "
        "the exception process and its register, the Technical Design Authority, solution "
        "design authorities and the Technology Governance Board, and architecture decision "
        "records. Then Defra's exception request and TDA submission templates, copied word "
        "for word, and the business and technology capability maps a TDA submission names. "
        "Defra marks most of these pages `draft`.",
        [src],
    )]
    for rel, title in (
        ("governance/triage.md", "Which route do I take?"),
        ("governance/exceptions.md", "Exceptions to guardrails"),
        ("security/managing-exceptions.md", "Security exceptions"),
        ("governance/exception-register.md", "Exception register"),
        ("governance/tda.md", "Technical Design Authority (TDA)"),
        ("governance/solution-design-authorities.md", "Solution design authorities (SDAs)"),
        ("governance/tgb.md", "Technology Governance Board (TGB)"),
        ("governance/architecture-decision-records.md", "Architecture decision records"),
        ("governance/templates/exception-request.md", "Exception request template"),
        ("governance/templates/tda-submission.md", "TDA submission template"),
    ):
        parts.append(governance_page(docs, rel, title))
    caps = yaml.safe_load((arch / "capabilities" / "business-capabilities.yaml").read_text(encoding="utf-8"))
    bpage = Path("handrail/business-capabilities.md")
    _, bbody = split_front_matter((docs / bpage).read_text(encoding="utf-8"))
    parts.append(f"## Business capabilities\n\n- **Page**: <{mkdocs_url(bpage, '')}>\n"
                 f"- **Data**: <{ARCH_REPO}/blob/main/capabilities/business-capabilities.yaml>\n\n"
                 f"{page_intro(bbody, bpage)}\nLevel 1 capabilities are agreed; level 2 capabilities "
                 "are a draft.\n\n| ID | Capability | Type | Level 2 (draft) |\n|---|---|---|---|")
    for c in caps.get("capabilities") or []:
        parts.append(f"| {c['id']} | {c['name']} | {c.get('type', '')} | {'; '.join(c.get('level2') or [])} |")
    for c in caps.get("capabilities") or []:
        outcomes = "; ".join(c.get("outcomes") or [])
        parts.append(f"\n### {c['id']} {c['name']}\n\n{' '.join(str(c.get('description', '')).split())}"
                     + (f"\n\n**Outcomes**: {outcomes}" if outcomes else "") + "\n")
    tech = yaml.safe_load((arch / "capabilities" / "technology-capabilities.yaml").read_text(encoding="utf-8"))
    tpage = Path("handrail/technology-capabilities.md")
    _, tbody = split_front_matter((docs / tpage).read_text(encoding="utf-8"))
    parts.append(f"## Technology capabilities\n\n- **Page**: <{mkdocs_url(tpage, '')}>\n"
                 f"- **Data**: <{ARCH_REPO}/blob/main/capabilities/technology-capabilities.yaml>\n\n"
                 f"{page_intro(tbody, tpage)}\n| Level 1 | Level 2 |\n|---|---|")
    for d in tech.get("domains") or []:
        parts.append(f"| {d['name']} | {'; '.join(l2['name'] for l2 in d.get('level2') or [])} |")
    parts.append("\nThe full technology capability catalogue, with definitions, ownership and "
                 "lifecycle status, is on Defra's SharePoint and open to Defra staff only.\n")
    return tidy("\n".join(parts) + footer())


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--toolkit", type=Path, required=True, help="clone of DEFRA/service-manual-ui")
    ap.add_argument("--architecture", type=Path, required=True, help="clone of DEFRA/architecture")
    args = ap.parse_args()
    for clone, probe in ((args.toolkit, TOOLKIT_DIR), (args.architecture, Path("docs/guardrails/ai.md"))):
        if not (clone / probe).exists():
            print(f"error: {clone} has no {probe}", file=sys.stderr)
            return 1
    t_sha, t_date = git_head(args.toolkit)
    a_sha, a_date = git_head(args.architecture)
    toolkit = ("Defra Digital Service Manual, AI digital toolkit", TOOLKIT_REPO, t_sha, t_date)
    arch = ("Defra architecture", ARCH_REPO, a_sha, a_date)
    out = OVERLAY / "references"
    out.mkdir(parents=True, exist_ok=True)
    files = {
        "defra-ai-toolkit-guidance.md": build_guidance(args.toolkit, toolkit),
        "defra-ai-tools-radar.md": build_radar(args.toolkit, toolkit),
        "defra-ai-triage-and-patterns.md": build_triage(args.toolkit, toolkit),
        "defra-ai-guardrails.md": build_guardrails(args.architecture, arch),
        "defra-architecture-principles.md": build_principles(args.architecture, arch),
        "defra-architecture-guardrails.md": build_all_guardrails(args.architecture, arch),
        "defra-architecture-governance.md": build_governance(args.architecture, arch),
    }
    for name, text in files.items():
        (out / name).write_text(text, encoding="utf-8")
        print(f"wrote {name} ({len(text.splitlines())} lines)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
