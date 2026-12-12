#!/usr/bin/env python3
"""Build the arckit-uk-moj reference files from the Ministry of Justice's public repositories.

The Ministry of Justice (MoJ) publishes its technical guidance on its Developer
Portal, https://developer-portal.service.justice.gov.uk/, from two public
repositories, both under the MIT licence (Crown Copyright, Ministry of Justice):

  https://github.com/ministryofjustice/technical-guidance
      governance, principles and standards: the pages under
      /docs/ministry-of-justice-technical-guidance/
  https://github.com/ministryofjustice/ministry-of-justice-developer-portal
      the portal's own guidelines (content/guidelines/*.mdx, with their
      metadata in guidelines.json) and its products catalogue
      (content/products/products.json)

This script reads a local clone of each and writes five reference files into
the overlay:

  references/moj-tda-guidance.md      the three "TDA Submission Template" pages:
                                      architectural, data and security alignment
  references/moj-principles.md        development, frontend and interoperability
                                      principles, the software engineering
                                      standards' guiding principles, and the
                                      principles of responsible AI
  references/moj-ai-governance.md     the Engineering AI Governance Framework
  references/moj-hosting.md           "How to host services" and "Choosing a
                                      hosting platform", with the hosting
                                      platforms from the products catalogue
  references/moj-products.md          the portal's products catalogue

The text is copied, not paraphrased. Page titles replace the ERB title tag,
links split across lines are joined, links relative to the guidance site
become absolute portal links, and each page keeps its review metadata (when
it was last reviewed, how often it should be, and its owner's channel).

The MoJ does not number its guidance. The identifiers this script gives the
items (MOJ-ARCH-01, MOJ-AI-15) are ArcKit's, assigned in page order, and every
file says so.

One sentence is left out. The security alignment page names the current point
of contact for the Justice Digital Security Operations Centre. A person's name
has no place in a document a team writes about its service, and the contact
changes, so the script drops the sentence and says so in its place. If the page
words it differently, the script stops rather than copy a name.

Usage:
  git clone --depth 1 https://github.com/ministryofjustice/technical-guidance.git /tmp/moj-tg
  git clone --depth 1 https://github.com/ministryofjustice/ministry-of-justice-developer-portal.git /tmp/moj-portal
  uv run --no-project --with pyyaml python3 -I scripts/uk-moj/build-references.py \\
      --guidance /tmp/moj-tg --portal /tmp/moj-portal

The clones are read as text only; nothing in them is run.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
OVERLAY = ROOT / "plugins" / "arckit-uk-moj"
PORTAL = "https://developer-portal.service.justice.gov.uk"
GUIDANCE_BASE = PORTAL + "/docs/ministry-of-justice-technical-guidance"
GUIDANCE_REPO = "https://github.com/ministryofjustice/technical-guidance"
PORTAL_REPO = "https://github.com/ministryofjustice/ministry-of-justice-developer-portal"
DOCS = Path("source/documentation")

FENCE = re.compile(r"^(```|~~~)")

# The security alignment page's sentence naming the SOC's current contact.
# The sentence runs to the end of its line: a name can hold a full stop
# ("Dr. A Person"), so stopping at the first one could leave part of it behind.
SOC_CONTACT = re.compile(r"[ \t]*The point of contact/service owner is currently[^\n]*")
SOC_NOTE = ("> **ArcKit note**: the published page names the current point of contact for the "
            "Justice Digital Security Operations Centre. ArcKit leaves the name out: confirm the "
            "contact with the Security Operations Centre itself.")

# Headings in the AI framework that group other headings or describe the MoJ's
# own duties, rather than asking anything of a project.
AI_NOT_ASSESSED = {"Project-level accountability", "Framework Review"}


# --------------------------------------------------------------------------
# Text handling
# --------------------------------------------------------------------------


def split_front_matter(text: str) -> tuple[dict, str]:
    if not text.startswith("---"):
        return {}, text
    end = text.index("\n---", 3)
    return (yaml.safe_load(text[3:end]) or {}), text[end + 4:].lstrip("\n")


def fence_spans(text: str) -> list[tuple[int, int]]:
    """Character spans of fenced code blocks, fences included."""
    spans, start, pos = [], None, 0
    for line in text.splitlines(keepends=True):
        if FENCE.match(line.lstrip()):
            if start is None:
                start = pos
            else:
                spans.append((start, pos + len(line)))
                start = None
        pos += len(line)
    if start is not None:
        spans.append((start, len(text)))
    return spans


def outside_fences(text: str, fn) -> str:
    """Apply fn to the text outside fenced code blocks only."""
    out, last = [], 0
    for a, b in fence_spans(text):
        out.append(fn(text[last:a]))
        out.append(text[a:b])
        last = b
    out.append(fn(text[last:]))
    return "".join(out)


def demote(text: str, by: int) -> str:
    return outside_fences(text, lambda t: re.sub(r"(?m)^(#{1,5}) ", lambda m: "#" * (len(m.group(1)) + by) + " ", t))


LIST_ITEM = re.compile(r"^ {0,3}(?:[-*+]|\d+[.)])\s")
HEADING = re.compile(r"^#{1,6}\s")


def blank_lines(chunk: str) -> str:
    """Put a blank line around each heading and before each list, as Markdown lint asks.

    The published pages often run a heading or a list straight on from the line
    above. A line that follows a list item without a blank line is part of that
    item, so only the first item of a list gets a blank line before it.
    """
    out: list[str] = []
    in_list = False
    for line in chunk.split("\n"):
        if not line.strip():
            in_list = False
        elif HEADING.match(line):
            if out and out[-1].strip():
                out.append("")
            out.append(line)
            out.append("")
            in_list = False
            continue
        elif LIST_ITEM.match(line):
            if not in_list and out and out[-1].strip():
                out.append("")
            in_list = True
        out.append(line)
    return "\n".join(out)


def tidy(text: str) -> str:
    def clean(chunk: str) -> str:
        chunk = re.sub(r"[ \t]+\n", "\n", chunk)
        chunk = blank_lines(chunk)
        return re.sub(r"\n{3,}", "\n\n", chunk)
    return outside_fences(text, clean).strip() + "\n"


def guidance_url(section: str, slug: str, anchor: str = "") -> str:
    return f"{GUIDANCE_BASE}/{section}/{slug}" + (f"#{anchor}" if anchor else "")


def absolute_links(text: str, section: str, slug: str) -> str:
    """Join links split across lines and make guidance-relative links absolute."""
    def fix(chunk: str) -> str:
        chunk = re.sub(r"\]\s*\n\s*\(", "](", chunk)

        def target(m: re.Match) -> str:
            link = m.group(2).strip()
            if re.match(r"^[a-z]+:", link):
                return f"{m.group(1)}({link})"
            if link.startswith("#"):
                return f"{m.group(1)}({guidance_url(section, slug, link[1:])})"
            if link.startswith("/"):
                return f"{m.group(1)}({PORTAL}{link})"
            path, _, anchor = link.partition("#")
            parts = path.split("/")
            page = parts[-1].removesuffix(".html")
            sec = parts[-2] if len(parts) > 1 and parts[-2] != ".." else section
            return f"{m.group(1)}({guidance_url(sec, page, anchor)})"

        chunk = re.sub(r"(\[[^\]]+\])\(([^)]+)\)", target, chunk)
        # Inline HTML links the source uses to silence its link checker.
        chunk = re.sub(r'<a href="([^"]+)"[^>]*>([^<]+)</a>', r"[\2](\1)", chunk)
        return chunk
    return outside_fences(text, fix)


def sections(text: str, marker: str) -> list[tuple[str, str]]:
    """Split text on headings of one level (marker is '##' or '###'), outside code."""
    spans = fence_spans(text)

    def in_fence(i: int) -> bool:
        return any(a <= i < b for a, b in spans)

    pattern = re.compile(rf"(?m)^{marker} (.+)$")
    hits = [m for m in pattern.finditer(text) if not in_fence(m.start())]
    out = []
    for i, m in enumerate(hits):
        end = hits[i + 1].start() if i + 1 < len(hits) else len(text)
        out.append((m.group(1).strip(), text[m.end():end].strip()))
    return out


def git_head(clone: Path) -> tuple[str, str]:
    out = subprocess.run(["git", "-C", str(clone), "log", "-1", "--format=%H %cs"],
                         capture_output=True, text=True, check=True).stdout.split()
    return out[0], out[1]


def licence_notice(clone: Path) -> str:
    return (clone / "LICENSE").read_text(encoding="utf-8").strip()


def quote(text: str) -> str:
    return "\n".join("> " + line if line else ">" for line in text.splitlines())


# --------------------------------------------------------------------------
# Pages
# --------------------------------------------------------------------------


class Page:
    """One technical guidance page, its text made ready to copy."""

    def __init__(self, clone: Path, section: str, slug: str):
        self.section, self.slug = section, slug
        self.path = DOCS / section / f"{slug}.html.md.erb"
        meta, body = split_front_matter((clone / self.path).read_text(encoding="utf-8"))
        self.meta = meta
        self.title = meta["title"]
        body = body.replace("<%= current_page.data.title %>", self.title)
        self.body = absolute_links(body, section, slug)

    @property
    def url(self) -> str:
        return guidance_url(self.section, self.slug)

    @property
    def source(self) -> str:
        return f"{GUIDANCE_REPO}/blob/main/{self.path.as_posix()}"

    def metadata(self) -> str:
        bits = [f"**Page**: <{self.url}>", f"**Source file**: <{self.source}>"]
        if self.meta.get("last_reviewed_on"):
            bits.append(f"**Last reviewed**: {self.meta['last_reviewed_on']}")
        if self.meta.get("review_in"):
            bits.append(f"**Review every**: {self.meta['review_in']}")
        if self.meta.get("owner_slack"):
            bits.append(f"**Owner channel**: {self.meta['owner_slack']}")
        return "\n".join(f"- {b}" for b in bits)

    def without_title(self) -> str:
        return re.sub(r"(?m)\A\s*# .+\n", "", self.body).strip()

    def copied(self, level: int = 2) -> str:
        """The page under a heading of the given level, its own headings demoted to fit."""
        return "\n".join([
            "#" * level + " " + self.title, "", self.metadata(), "",
            demote(self.without_title(), level - 1), "",
        ])


def bold_items(text: str) -> list[tuple[str, str]]:
    """Paragraphs that open with a bold label: **Label**: text, or **Label** - text."""
    out = []
    for m in re.finditer(r"(?m)^\*\*([^*]+)\*\*\s*(?::|-|–)\s*(.+)$", text):
        out.append((m.group(1).strip(), m.group(2).strip()))
    return out


def header(title: str, what: str, sources: list[tuple[str, str, str, str]], ids: str) -> str:
    lines = [f"# {title}", "", "<!-- markdownlint-disable MD024 MD026 MD036 -->", "", what, ""]
    for name, repo, sha, date in sources:
        lines.append(f"- **Source**: {name}, built from <{repo}> at commit `{sha[:9]}` "
                     f"(full SHA `{sha}`, {date}).")
    lines += [
        "- **Built by**: `scripts/uk-moj/build-references.py`. Do not edit by hand; rebuild instead.",
        "- **Licence**: MIT, Crown Copyright (Ministry of Justice). The notice is at the end of this file.",
        "- **Not an MoJ document**: ArcKit's community Ministry of Justice overlay copies this text; "
        "the Ministry of Justice did not make, check or endorse the overlay.",
    ]
    if ids:
        lines.append("- **Identifiers**: " + ids)
    lines.append("")
    return "\n".join(lines)


def footer(notices: list[tuple[str, str]]) -> str:
    parts = ["## Licence", ""]
    for repo, notice in notices:
        parts += [f"The text quoted in this file comes from <{repo}>, published under the MIT "
                  "licence. Its notice is reproduced as that licence requires:", "", quote(notice), ""]
    return "\n".join(parts)


# --------------------------------------------------------------------------
# The five reference files
# --------------------------------------------------------------------------


TDA_PAGES = [
    ("tda-architectural-alignment", "MOJ-ARCH", "Architectural Alignment"),
    ("tda-data-alignment", "MOJ-DATA", "Data Alignment"),
    ("tda-security-alignment", "MOJ-SEC", "Security Alignment"),
]


def tcop_points(text: str) -> list[int]:
    """TCoP points an item's text cites, in order of first mention."""
    found = []
    for m in re.finditer(r"(?:TCoP point|point) (\d+)(?: of the Technology Code of Practice)?", text):
        n = int(m.group(1))
        if n not in found:
            found.append(n)
    return found


def remove_soc_contact(body: str) -> tuple[str, int]:
    """Remove the sentence naming the Security Operations Centre's contact, and the rest of its line.

    The build stops if what was removed doesn't end with a full stop, because then the
    sentence runs on to the next line and part of the name would be left behind.
    """
    for removed in SOC_CONTACT.findall(body):
        if not removed.rstrip().endswith("."):
            raise SystemExit("The SOC contact sentence runs past the end of its line: check its wording on the page.")
    return SOC_CONTACT.subn("", body)


def tda_items(page: Page, prefix: str) -> list[dict]:
    items = []
    for title, body in sections(page.without_title(), "##"):
        if title == "Introduction":
            continue
        items.append({"id": f"{prefix}-{len(items) + 1:02d}", "title": title, "body": body,
                      "tcop": tcop_points(body)})
    return items


def build_tda(clone: Path, src: tuple) -> str:
    pages = [(Page(clone, "governance", slug), prefix, area) for slug, prefix, area in TDA_PAGES]
    found = [(p, prefix, area, tda_items(p, prefix)) for p, prefix, area in pages]
    count = sum(len(i) for *_, i in found)
    out = [header(
        "Ministry of Justice: TDA Submission Template Guidance",
        f"The MoJ's guidance for the three alignment sections of its Technical Design Authority (TDA) "
        f"Submission Template: architecture, data and security, {count} items in all. For each item the "
        "guidance says what it means, why it needs addressing and how a team would meet it. The template "
        "itself is a presentation on the MoJ's SharePoint, which is not public.",
        [src],
        "the item numbers (`MOJ-ARCH-01`, `MOJ-DATA-01`, `MOJ-SEC-01`) are ArcKit's, in page order. "
        "The MoJ does not number the items. The TCoP points listed for each item are those its "
        "text cites.")]
    out += ["## Index", "", "| ID | Item | Section | TCoP points cited |", "|---|---|---|---|"]
    for _, _, area, items in found:
        for it in items:
            out.append(f"| {it['id']} | {it['title']} | {area} | {', '.join(map(str, it['tcop']))} |")
    out.append("")
    for page, prefix, area, items in found:
        intro = sections(page.without_title(), "##")[0]
        out += [f"## {page.title}", "", page.metadata(), "", demote(intro[1], 1), ""]
        for it in items:
            body = it["body"]
            if prefix == "MOJ-SEC":
                body, n = remove_soc_contact(body)
                if n:
                    body = body.replace("\n\n**Why?**", "\n\n" + SOC_NOTE + "\n\n**Why?**", 1)
            out += [f"### {it['id']}: {it['title']}", "", demote(body, 1), ""]
    text = "\n".join(out)
    if re.search(r"(?i)service owner is\s+currently", text):
        raise SystemExit("The SOC contact sentence was not removed: check its wording on the page.")
    return text


def principle_block(pid: str, title: str, body: str) -> str:
    return "\n".join([f"### {pid}: {title}", "", body.strip(), ""])


def build_principles(clone: Path, src: tuple) -> str:
    dev = Page(clone, "principles", "development-principles")
    fe = Page(clone, "principles", "frontend-development-principles")
    interop = Page(clone, "principles", "interoperability")
    eng = Page(clone, "standards", "justice-digital-software-engineering-standards")
    ai = Page(clone, "governance", "ai-governance-framework")

    dev_sections = dict(sections(dev.without_title(), "##"))
    dev_intro = dev.without_title().split("\n## ", 1)[0].strip()
    dev_items = sections(dev_sections["General Principles"], "###")
    dev_lang = [(t, b) for t, b in sections(dev.without_title(), "##") if t != "General Principles"]

    fe_intro = fe.without_title().split("\n## ", 1)[0].strip()
    fe_items = sections(fe.without_title(), "##")

    interop_best = dict(sections(interop.without_title(), "##"))["Interoperability best practice in 2026"]
    interop_items = sections(interop_best, "###")

    eng_items = bold_items(dict(sections(eng.without_title(), "##"))["Guiding principles"])
    ai_items = bold_items(dict(sections(ai.without_title(), "##"))["Principles of responsible AI"])

    sets = [
        ("MOJ-DEV", "Development Principles", dev, dev_items),
        ("MOJ-FE", "Frontend Development Principles", fe, fe_items),
        ("MOJ-INT", "Interoperability best practice", interop, interop_items),
        ("MOJ-ENG", "Software engineering guiding principles", eng, eng_items),
        ("MOJ-AI", "Principles of responsible AI", ai, ai_items),
    ]
    counts = ", ".join(f"{len(items)} {name.lower()}" for _, name, _, items in sets)
    out = [header(
        "Ministry of Justice: Principles",
        f"The principles in the MoJ's technical guidance: {counts}. The architecture principles the "
        "TDA checks a proposal against are the Architectural Alignment items in `moj-tda-guidance.md` "
        "(`MOJ-ARCH-01` to `MOJ-ARCH-07`).",
        [src],
        "the principle numbers (`MOJ-DEV-01`, `MOJ-FE-01`, `MOJ-INT-01`, `MOJ-ENG-01`, `MOJ-AI-01`) are "
        "ArcKit's, in page order. The MoJ does not number its principles. `MOJ-AI-01` to `MOJ-AI-07` are "
        "also the first seven items of `moj-ai-governance.md`.")]
    out += ["## Index", "", "| ID | Principle | Set |", "|---|---|---|"]
    for prefix, name, _, items in sets:
        for i, (title, _) in enumerate(items, 1):
            out.append(f"| {prefix}-{i:02d} | {title} | {name} |")
    out.append("")

    # Development principles
    out += [f"## {dev.title}", "", dev.metadata(), "", dev_intro, ""]
    for i, (title, body) in enumerate(dev_items, 1):
        out.append(principle_block(f"MOJ-DEV-{i:02d}", title, demote(body, 1)))
    out += ["### Language-specific principles", "",
            "The page's principles for one language, unnumbered: they apply only where a service uses "
            "that language.", ""]
    for title, body in dev_lang:
        out += [f"#### {title}", "", demote(body, 2), ""]

    # Frontend principles
    out += [f"## {fe.title}", "", fe.metadata(), "", fe_intro, ""]
    for i, (title, body) in enumerate(fe_items, 1):
        out.append(principle_block(f"MOJ-FE-{i:02d}", title, demote(body, 1)))

    # Interoperability
    out += [f"## {interop.title}", "", interop.metadata(), "",
            "The page is an essay on interoperability; its section \"Interoperability best practice in "
            "2026\" holds the practices, numbered here. The rest of the page follows them.", ""]
    for i, (title, body) in enumerate(interop_items, 1):
        out.append(principle_block(f"MOJ-INT-{i:02d}", title, demote(body, 1)))
    rest = interop.without_title().replace(
        interop_best, "The six practices in this section are `MOJ-INT-01` to `MOJ-INT-06` above.\n")
    out += ["### The rest of the page", "", demote(rest, 2), ""]

    # Software engineering guiding principles
    out += [f"## {eng.title}: Guiding principles", "", eng.metadata(), ""]
    for i, (title, body) in enumerate(eng_items, 1):
        out.append(principle_block(f"MOJ-ENG-{i:02d}", title, body))

    # Responsible AI
    ai_intro = dict(sections(ai.without_title(), "##"))["Introduction"]
    out += [f"## {ai.title}: Principles of responsible AI", "", ai.metadata(), "",
            demote(ai_intro, 2), ""]
    for i, (title, body) in enumerate(ai_items, 1):
        out.append(principle_block(f"MOJ-AI-{i:02d}", title, body))
    return "\n".join(out)


def ai_framework_items(page: Page) -> list[dict]:
    """Every item a project can be assessed against, in page order."""
    top = sections(page.without_title(), "##")
    items: list[dict] = []

    def add(section: str, title: str, body: str) -> None:
        items.append({"id": f"MOJ-AI-{len(items) + 1:02d}", "section": section, "title": title, "body": body})

    for section, body in top:
        if section == "Principles of responsible AI":
            for title, text in bold_items(body):
                add(section, title, text)
        elif section in ("Governance and accountability mechanisms",
                         "Development, testing deployment and monitoring practices"):
            for title, text in sections(body, "###"):
                if title not in AI_NOT_ASSESSED:
                    add(section, title, text)
        elif section == "Use of AI tooling in engineering":
            for title, text in sections(body, "###"):
                head, _, rest = text.partition("\n**")
                add(section, title, head.strip())
                for label, para in bold_items("**" + rest if rest else ""):
                    add(section, label, para)
    return items


def build_ai_governance(clone: Path, src: tuple) -> str:
    page = Page(clone, "governance", "ai-governance-framework")
    items = ai_framework_items(page)
    out = [header(
        "Ministry of Justice: Engineering AI Governance Framework",
        f"The MoJ's Engineering AI Governance Framework, copied whole, with an index of the {len(items)} "
        "items a project can be assessed against: the seven principles of responsible AI, the governance "
        "roles, the rules for AI tooling in engineering and the practices for developing, testing, "
        "deploying and monitoring AI.",
        [src],
        "the item numbers (`MOJ-AI-01` to `MOJ-AI-" + f"{len(items):02d}" + "`) are ArcKit's, in page "
        "order. The MoJ does not number the framework. \"Project-level accountability\" introduces the "
        "three roles that follow it, and \"Framework Review\" is the MoJ's own duty, so neither is "
        "numbered.")]
    out += ["## Index", "", "| ID | Item | Section |", "|---|---|---|"]
    for it in items:
        out.append(f"| {it['id']} | {it['title']} | {it['section']} |")
    out += ["", page.copied(2)]
    return "\n".join(out)


def guideline(portal: Path, slug: str) -> tuple[dict, str]:
    meta = next(i for i in json.loads((portal / "content/guidelines/guidelines.json").read_text())["items"]
                if i["slug"] == slug)
    body = (portal / f"content/guidelines/{slug}.mdx").read_text(encoding="utf-8")
    body = re.sub(r"\]\s*\n\s*\(", "](", body)
    body = outside_fences(body, lambda t: re.sub(r"\]\((/[^)]*)\)", rf"]({PORTAL}\1)", t))
    # The guideline lists some portal pages as bare paths: make them links.
    body = outside_fences(body, lambda t: re.sub(r"(?m)^- (/[\w/-]+)\s*$", rf"- [\1]({PORTAL}\1)", t))
    return meta, body


def products(portal: Path) -> list[dict]:
    return json.loads((portal / "content/products/products.json").read_text(encoding="utf-8"))


def product_row(p: dict) -> str:
    return (f"| [{p['name']}]({PORTAL}/products/{p['slug']}) | {p['category']} | {p['status']} | "
            f"{p.get('owner', '')} | {p.get('slackChannel', '')} | {p['description']} |")


def build_hosting(clone: Path, portal: Path, src_g: tuple, src_p: tuple) -> str:
    page = Page(clone, "standards", "hosting")
    meta, body = guideline(portal, "choosing-hosting")
    hosting_products = [p for p in products(portal) if "hosting" in p.get("tags", [])]
    title = re.search(r"(?m)^# (.+)$", body).group(1)
    out = [header(
        "Ministry of Justice: Hosting",
        "The MoJ's hosting standard, \"How to host services\", from its technical guidance; the "
        "Developer Portal's guideline \"Choosing a hosting platform\"; and the hosting platforms in the "
        "portal's products catalogue. The two pages were written at different times and do not say "
        "quite the same thing about legacy services: both are copied whole.",
        [src_g, src_p], "")]
    out += [page.copied(2)]
    out += [f"## {title}", "",
            f"- **Page**: <{PORTAL}/guidelines/{meta['slug']}>",
            f"- **Source file**: <{PORTAL_REPO}/blob/main/content/guidelines/{meta['slug']}.mdx>",
            f"- **Last reviewed**: {meta['lastReviewedOn']}",
            f"- **Review every**: {meta['reviewIn']}",
            f"- **Owner**: {meta['owner']}", "",
            demote(re.sub(r"(?m)\A\s*# .+\n", "", body).strip(), 1), ""]
    out += ["## Hosting platforms in the products catalogue", "",
            "| Product | Category | Status | Owner | Channel | Description |", "|---|---|---|---|---|---|"]
    out += [product_row(p) for p in hosting_products]
    out.append("")
    return "\n".join(out)


def build_products(portal: Path, src: tuple) -> str:
    items = products(portal)
    out = [header(
        "Ministry of Justice: Developer Portal Products",
        f"The {len(items)} platforms, APIs, tools and services in the Developer Portal's products "
        "catalogue, as the portal lists them. The TDA's first architectural item asks a team to "
        "re-use before it buys and buy before it builds; these are what the MoJ offers its teams.",
        [src], "")]
    out += ["## Catalogue", "", f"- **Page**: <{PORTAL}/products>",
            f"- **Source file**: <{PORTAL_REPO}/blob/main/content/products/products.json>", "",
            "| Product | Category | Status | Owner | Channel | Description |", "|---|---|---|---|---|---|"]
    out += [product_row(p) for p in items]
    out += ["", "## Tags", "", "| Product | Tags | External site |", "|---|---|---|"]
    for p in items:
        link = f"<{p['externalUrl']}>" if p.get("externalUrl") else "—"
        out.append(f"| {p['name']} | {', '.join(p.get('tags', []))} | {link} |")
    out.append("")
    return "\n".join(out)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--guidance", type=Path, required=True,
                    help="local clone of ministryofjustice/technical-guidance")
    ap.add_argument("--portal", type=Path, required=True,
                    help="local clone of ministryofjustice/ministry-of-justice-developer-portal")
    args = ap.parse_args()
    for clone in (args.guidance, args.portal):
        if not (clone / ".git").exists():
            ap.error(f"{clone} is not a git clone")

    g_sha, g_date = git_head(args.guidance)
    p_sha, p_date = git_head(args.portal)
    src_g = ("MoJ technical guidance", GUIDANCE_REPO, g_sha, g_date)
    src_p = ("MoJ Developer Portal", PORTAL_REPO, p_sha, p_date)
    g_notice = (GUIDANCE_REPO, licence_notice(args.guidance))
    p_notice = (PORTAL_REPO, licence_notice(args.portal))

    files = {
        "moj-tda-guidance.md": (build_tda(args.guidance, src_g), [g_notice]),
        "moj-principles.md": (build_principles(args.guidance, src_g), [g_notice]),
        "moj-ai-governance.md": (build_ai_governance(args.guidance, src_g), [g_notice]),
        "moj-hosting.md": (build_hosting(args.guidance, args.portal, src_g, src_p), [g_notice, p_notice]),
        "moj-products.md": (build_products(args.portal, src_p), [p_notice]),
    }
    refs = OVERLAY / "references"
    refs.mkdir(parents=True, exist_ok=True)
    for name, (text, notices) in files.items():
        (refs / name).write_text(tidy(text + "\n" + footer(notices)), encoding="utf-8")
        print(f"wrote {name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
