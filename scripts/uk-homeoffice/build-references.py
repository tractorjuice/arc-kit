#!/usr/bin/env python3
"""Build the arckit-uk-homeoffice reference files from the Home Office repo.

The Home Office publishes its Engineering Guidance and Standards (SEGAS) at
https://engineering.homeoffice.gov.uk/ from the public repository
https://github.com/UKHomeOffice/engineering-guidance-and-standards under the
MIT licence (Crown Copyright). This script reads a local clone of that
repository and writes three reference files into the overlay:

  references/ho-segas-standards.md        every standard and its MUST requirements
  references/ho-engineering-principles.md every principle
  references/ho-engineering-patterns.md   every pattern

The text is copied, not paraphrased: each requirement keeps its title and all
the guidance under it, each principle keeps its description, the first
paragraph of its rationale and its applications, and each pattern keeps its
whole page. A paragraph that ends in a colon keeps the list it introduces. The
full page is one link away. Links relative to the site become absolute.

Usage:
  git clone --depth 1 https://github.com/UKHomeOffice/engineering-guidance-and-standards.git /tmp/ho-egs
  python3 -I scripts/uk-homeoffice/build-references.py --source /tmp/ho-egs

The clone is read as text only; nothing in it is run.
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OVERLAY = ROOT / "plugins" / "arckit-uk-homeoffice"
SITE = "https://engineering.homeoffice.gov.uk"
REPO = "https://github.com/UKHomeOffice/engineering-guidance-and-standards"

# Standards that say how to write a standard or a principle. They govern the
# guidance itself, not a product, so the overlay lists them and never assesses
# a project against them.
META_STANDARDS = {"SEGAS-00001", "SEGAS-00002"}


def split_front_matter(text: str) -> tuple[dict, str]:
    """Return (front matter fields, body) for a page with YAML front matter.

    Only the scalar fields and the `tags` list are needed, so this reads them
    with a line parser rather than adding a YAML dependency.
    """
    if not text.startswith("---"):
        return {}, text
    end = text.index("\n---", 3)
    block, body = text[3:end], text[end + 4 :]
    fields: dict = {"tags": []}
    in_tags = False
    for line in block.splitlines():
        if re.match(r"^tags:\s*$", line):
            in_tags = True
            continue
        if in_tags:
            m = re.match(r"^\s*-\s+(.+?)\s*$", line)
            if m:
                fields["tags"].append(m.group(1).strip("'\""))
                continue
            in_tags = False
        m = re.match(r"^(title|date|id):\s*(.+?)\s*$", line)
        if m:
            fields[m.group(1)] = m.group(2).strip("'\"")
    fields["related"] = related_links(block)
    return fields, body


def front_matter_value(raw: str) -> str:
    """A YAML scalar without its quotes or a trailing `# comment`."""
    raw = re.sub(r"\s+#.*$", "", raw.strip())
    return raw.strip("'\"")


def related_links(block: str) -> list[tuple[str, str]]:
    """The `- text:` / `href:` pairs of the related block, read as pairs.

    Raises ValueError on a text with no href or an href with no text, so a
    page laid out differently stops the build instead of shifting every later
    link onto the wrong title.
    """
    pairs: list[tuple[str, str]] = []
    pending = None
    for line in block.splitlines():
        if m := re.match(r"^\s*-\s+text:\s*(.+?)\s*$", line):
            if pending is not None:
                raise ValueError(f"related link {pending!r} has no href")
            pending = front_matter_value(m.group(1))
        elif m := re.match(r"^\s*href:\s*(.+?)\s*$", line):
            if pending is None:
                raise ValueError(f"href {m.group(1)!r} has no text")
            href = front_matter_value(m.group(1))
            pairs.append((pending, href if href.startswith("http") else SITE + href))
            pending = None
    if pending is not None:
        raise ValueError(f"related link {pending!r} has no href")
    return pairs


def read_page(path: Path) -> tuple[dict, str]:
    try:
        return split_front_matter(path.read_text(encoding="utf-8"))
    except ValueError as err:
        sys.exit(f"{path}: {err}")


def absolute_links(text: str) -> str:
    """Point the site's relative links at the site; links in code are left alone."""
    return outside_fences(text, lambda t: re.sub(
        r"\]\(\s*(/[^)\s]*)\s*\)", lambda m: f"]({SITE}{m.group(1)})", t))


# The Home Office's pages indent some fences inside list items, so any indent counts.
FENCE_OPEN = re.compile(r"^[ \t]*(`{3,}|~{3,})")


def fence_spans(text: str) -> list[tuple[int, int]]:
    """Where each fenced code block starts and ends in text, fences included.

    A block closes on a line holding only the same fence character, at least
    as many times as it opened; one that never closes runs to the end, as
    Markdown renders it.
    """
    spans, start, fence, pos = [], 0, None, 0
    for line in text.splitlines(keepends=True):
        bare = line.rstrip("\n")
        if fence is None:
            m = FENCE_OPEN.match(bare)
            if m:
                fence, start = m.group(1), pos
        elif re.fullmatch(rf"[ \t]*{re.escape(fence[0])}{{{len(fence)},}}[ \t]*", bare):
            spans.append((start, pos + len(bare)))
            fence = None
        pos += len(line)
    if fence is not None:
        spans.append((start, len(text)))
    return spans


def outside_fences(text: str, change) -> str:
    """Apply change to text with every fenced code block held back.

    The copied text must stay word for word, and the passes that even out
    headings, lists and whitespace would otherwise rewrite code: a YAML
    example's list would gain a blank line, a shell comment would become a
    heading. Each block is swapped for a one-line marker while change runs.
    """
    blocks, out, last = [], [], 0
    for start, end in fence_spans(text):
        out.append(text[last:start])
        out.append(f"\x00{len(blocks)}\x00")
        blocks.append(text[start:end])
        last = end
    out.append(text[last:])
    changed = change("".join(out))
    return re.sub(r"\x00(\d+)\x00", lambda m: blocks[int(m.group(1))], changed)


def headings(text: str, pattern: str) -> list[re.Match]:
    """Matches of a heading pattern that are not inside a code block."""
    spans = fence_spans(text)
    return [m for m in re.finditer(pattern, text, re.M)
            if not any(start <= m.start() < end for start, end in spans)]


def before_heading(text: str, pattern: str) -> str:
    """Text up to the first heading matching pattern outside a code block."""
    found = headings(text, pattern)
    return text[: found[0].start()] if found else text


def paragraphs(block: str) -> list[str]:
    """Split a markdown block into paragraphs and lists, dropping rules.

    A `---` rule is dropped wherever it stands outside a code fence, including
    straight after one, where it would otherwise sit against the fence. A code
    block is never split, so its blank lines stay as they are. A paragraph
    keeps its first line's indent, so a list nested under the item before it
    stays nested.
    """
    parts, current, last = [], [], 0
    spans = fence_spans(block)

    def flush() -> None:
        text = "\n".join(current).strip("\n").rstrip()
        if text.strip():
            parts.append(text)
        current.clear()

    def plain(text: str) -> None:
        for line in text.split("\n"):
            if not line.strip() or re.fullmatch(r"\s*---\s*", line):
                flush()
            else:
                current.append(line)

    for start, end in spans:
        # A fence continues the paragraph its opening line belongs to, and the
        # line after it continues the fence's paragraph unless a blank comes first.
        segment = block[last:start]
        plain((segment.removeprefix("\n") if last else segment).removesuffix("\n"))
        current.append(block[start:end])
        last = end
    plain(block[last:].removeprefix("\n") if spans else block[last:])
    flush()
    return parts


def lead(paras: list[str]) -> str:
    """The first paragraph, plus the list it introduces when it ends in a colon.

    The Home Office's pages often put a blank line between "as follows:" and
    the list that carries the content; the first paragraph alone would stop at
    the colon.
    """
    if not paras:
        return ""
    taken = [paras[0]]
    for nxt in paras[1:]:
        if not taken[-1].rstrip().endswith(":"):
            break
        taken.append(nxt)
    return "\n\n".join(taken)


def sections(body: str, level: str) -> list[tuple[str, str]]:
    """Split body on headings of the given level ('##' or '###'), outside code."""
    found = headings(body, rf"^{level}\s+(.+?)\s*$")
    out = []
    for i, m in enumerate(found):
        end = found[i + 1].start() if i + 1 < len(found) else len(body)
        out.append((m.group(1).strip(), body[m.end() : end]))
    return out


def full(block: str) -> str:
    """All the guidance in a requirement's section, up to the next `## ` heading.

    The assessments need the detail below the first paragraph (the 200% stress
    load, the API catalogue for a public API), so a requirement keeps all of it.
    The two writing standards end in a `## Template` section, which is cut.
    """
    return "\n\n".join(paragraphs(before_heading(block, r"^##\s")))


def demote(text: str, levels: int = 1) -> str:
    """Push every heading down, so a page's `## Solution` sits under its title."""
    return outside_fences(text, lambda t: re.sub(
        r"(?m)^(#{1,5})(\s)", lambda m: "#" * (len(m.group(1)) + levels) + m.group(2), t))


def intro(body: str) -> str:
    """First paragraph of the page, before the first heading or rule."""
    head = before_heading(body, r"^(?:##\s|---\s*$)")
    return lead(paragraphs(head))


def tidy(text: str) -> str:
    """Even out the source's whitespace so the generated files pass lint.

    Some pages indent list items with a tab after the dash, which markdownlint
    reports as a hard tab, indent some items of a flat list by one space,
    which renders the same as none, nest lists four spaces deep where the
    lint here expects two, and end some lines in a stray space.
    """
    # A list that only links to headings on the same page is the page's own
    # contents list; its links lead nowhere here, so it goes.
    text = re.sub(r"(?m)^[ ]*[-*+][ ]+\[[^\]]+\]\(#[^)]*\)[ ]*\n?", "", text)
    # One page writes a list as a definition (`Term` then `: - item`); this
    # repository's lint reads that as text, so it becomes a plain list.
    text = re.sub(r"(?m)^: - (.*)\n((?:  - .*\n?)*)",
                  lambda m: f"- {m.group(1)}\n" + re.sub(r"(?m)^  ", "", m.group(2)), text)
    text = re.sub(r"(?m)^([ ]*)\+ ", r"\1- ", text)
    text = re.sub(r"(?m)^([ ]*)([-*])\t+", r"\1\2 ", text)
    text = re.sub(r"(?m)^ ([-*] )", r"\1", text)
    # Nested items indented four spaces a level become two, as this
    # repository's lint expects; the nesting is unchanged.
    text = re.sub(r"(?m)^((?:    )+)([-*] )", lambda m: "  " * (len(m.group(1)) // 4) + m.group(2), text)
    return re.sub(r"(?m)[ \t]+$", "", text)


def blank_after_headings(text: str) -> str:
    """Put a blank line after a heading that runs straight into its text (MD022)."""
    return re.sub(r"(?m)^(#{1,6} [^\n]*)\n(?!\n)", r"\1\n\n", text)


# The Home Office's pages end some headings in a colon, use underscores for
# emphasis and open some code fences with no language. Changing any of those
# would change the copied text, so the generated files switch those three
# rules off instead.
LINT_EXEMPTIONS = "<!-- markdownlint-disable MD026 MD040 MD049 -->"


def blank_before_lists(text: str) -> str:
    """Put a blank line before a list that follows a line of text.

    The Home Office's pages sometimes start a list on the line after a
    sentence. Markdown renders that the same, but markdownlint (MD032) does
    not accept it, so the generated files would fail the repository's lint.
    """
    return re.sub(r"(?m)^(?![ \t]*[-*]\s)(\S[^\n]*)\n(?=[ \t]*[-*]\s)", r"\1\n\n", text)


def bullets(block: str) -> list[str]:
    return [
        re.sub(r"^\s*[-*]\s+", "", line).strip()
        for line in block.splitlines()
        if re.match(r"^\s*[-*]\s+", line)
    ]


def page_url(kind: str, path: Path) -> str:
    return f"{SITE}/{kind}/{path.stem}/"


def git(source: Path, *args: str) -> str:
    return subprocess.run(
        ["git", "-C", str(source), *args], capture_output=True, text=True, check=True,
    ).stdout.strip()


def source_commit(source: Path) -> tuple[str, str]:
    """The clone's commit, after checking the folder is the Home Office repository.

    `git -C` works from any folder inside any repository, so check that the
    folder is the top of a clone whose origin is the Home Office's repository
    and that it holds the standards and principles.
    """
    not_clone = f"{source} is not a clone of {REPO}"
    try:
        top = Path(git(source, "rev-parse", "--show-toplevel")).resolve()
        origin = git(source, "remote", "get-url", "origin")
        out = git(source, "log", "-1", "--format=%H %cs").split()
    except (subprocess.CalledProcessError, FileNotFoundError):
        sys.exit(not_clone)
    if top != source.resolve() or "engineering-guidance-and-standards" not in origin or len(out) != 2:
        sys.exit(not_clone)
    for folder in ("standards", "principles", "patterns"):
        if not (source / "docs" / folder).is_dir():
            sys.exit(f"{not_clone}: it has no docs/{folder} folder")
    return out[0], out[1]


def licence_notice(source: Path) -> str:
    text = (source / "LICENCE").read_text(encoding="utf-8").strip()
    quoted = "\n".join(f"> {line}" if line else ">" for line in text.splitlines())
    return (
        "## Licence\n\n"
        "The text quoted in this file comes from the Home Office Engineering "
        f"Guidance and Standards repository, <{REPO}>, published under the MIT "
        "licence. Its notice is reproduced as that licence requires:\n\n"
        f"{quoted}\n"
    )


def build_standards(source: Path, commit: str, commit_date: str) -> tuple[str, int, int]:
    pages = []
    for path in sorted((source / "docs" / "standards").glob("*.md")):
        if "template" in path.name:
            continue
        fields, body = read_page(path)
        if "id" not in fields:
            continue
        reqs = []
        for title, block in sections(body, "###"):
            if "MUST" not in title:
                continue
            reqs.append((title, full(block)))
        pages.append((fields, path, intro(body), reqs))
    pages.sort(key=lambda p: p[0]["id"])

    n_req = sum(len(p[3]) for p in pages if p[0]["id"] not in META_STANDARDS)
    lines = [
        "# Home Office Engineering Standards (SEGAS)",
        "",
        f"Source: <{SITE}/standards/>, built from <{REPO}> at commit "
        f"`{commit[:9]}` ({commit_date}).",
        "",
        f"{len(pages)} standards. {len(META_STANDARDS)} of them ("
        + ", ".join(sorted(META_STANDARDS))
        + ") say how to write a standard or a principle, so they are listed here "
        f"and never assessed. The other {len(pages) - len(META_STANDARDS)} set "
        f"{n_req} MUST requirements between them.",
        "",
        "Each requirement keeps the Home Office's own title and all the guidance "
        "under it, word for word; only the page's opening list of requirement links "
        "is left out. Requirement numbers "
        "(`SEGAS-00009.2`) are ArcKit's, counted in the page's order, so an "
        "assessment can name a requirement in a table; the Home Office does not "
        "number them.",
        "",
        "Check the live list before relying on this copy: "
        f"<{SITE}/standards.json> gives every standard's ID, last-updated date and "
        "requirement titles. A standard that is missing here, or whose date is later "
        "than the one below, has changed since this file was built.",
        "",
        "## Index",
        "",
        "| ID | Standard | Last updated | Requirements | Assessed |",
        "|---|---|---|---|---|",
    ]
    for fields, path, _intro, reqs in pages:
        assessed = "No (writing guidance)" if fields["id"] in META_STANDARDS else "Yes"
        lines.append(
            f"| {fields['id']} | [{fields['title']}]({page_url('standards', path)}) "
            f"| {fields.get('date', '')} | {len(reqs)} | {assessed} |"
        )
    lines.append("")
    for fields, path, text, reqs in pages:
        lines += [
            f"## {fields['id']}: {fields['title']}",
            "",
            f"- **Page**: <{page_url('standards', path)}>",
            f"- **Last updated**: {fields.get('date', '')}",
            f"- **Tags**: {', '.join(fields['tags']) or 'none'}",
        ]
        if fields["related"]:
            lines.append("- **Related on the Home Office site**: "
                         + "; ".join(f"[{t}]({h})" for t, h in fields["related"]))
        lines.append("")
        if text:
            lines += [absolute_links(text), ""]
        for i, (title, guidance) in enumerate(reqs, 1):
            lines += [f"### {fields['id']}.{i}: {title}", ""]
            if guidance:
                lines += [absolute_links(guidance), ""]
    lines.append(licence_notice(source))
    return "\n".join(lines), len(pages), n_req


def standards_linking_to(source: Path) -> dict[str, list[tuple[str, str]]]:
    """Map a principle's URL to the standards whose related links name it."""
    out: dict[str, list[tuple[str, str]]] = {}
    for path in sorted((source / "docs" / "standards").glob("*.md")):
        fields, _ = read_page(path)
        if "id" not in fields:
            continue
        for _text, href in fields["related"]:
            if "/principles/" in href:
                out.setdefault(href, []).append(
                    (f"{fields['id']} {fields['title']}", page_url("standards", path)))
    return out


def build_principles(source: Path, commit: str, commit_date: str) -> tuple[str, int]:
    linked_from = standards_linking_to(source)
    pages = []
    for path in sorted((source / "docs" / "principles").glob("*.md")):
        if "template" in path.name:
            continue
        fields, body = read_page(path)
        if "title" not in fields:
            continue
        parts = dict((t.lower(), b) for t, b in sections(body, "##"))
        rationale = lead(paragraphs(parts.get("rationale", "")))
        description = lead(paragraphs(parts.get("description", ""))) or intro(body)
        apps_block = parts.get("applications and implications", "")
        subs = sections(apps_block, "###")
        headed: list[tuple[str, str]] = []
        if subs and all(t.lower() in ("applications", "implications") for t, _ in subs):
            # Some pages split the section into Applications and Implications
            # lists; keep both, labelled.
            apps = [f"{t}: {item}" for t, b in subs for item in bullets(b)]
        elif subs:
            # Others put the applications under headings of their own, some of
            # them numbered with prose under each (the quality principle's
            # eleven practices): keep everything under each heading.
            apps = bullets(before_heading(apps_block, r"^###\s"))
            headed = [(t, "\n\n".join(paragraphs(b))) for t, b in subs]
        else:
            apps = bullets(apps_block)
        pages.append((fields, path, description, rationale, apps, headed))
    pages.sort(key=lambda p: p[0]["title"].lower())

    lines = [
        "# Home Office Engineering Principles",
        "",
        f"Source: <{SITE}/principles/>, built from <{REPO}> at commit "
        f"`{commit[:9]}` ({commit_date}).",
        "",
        f"{len(pages)} principles. The Home Office says principles guide the "
        "behaviour and decisions of engineering teams; unlike its standards they "
        "carry no MUST requirements. Each entry keeps the Home Office's own "
        "description, the first paragraph of its rationale (with the list it "
        "introduces when it ends in a colon), and its applications and "
        "implications. The page link has the rest.",
        "",
        "Principle numbers (`HOP-01`) are ArcKit's, in alphabetical order of title; "
        "the Home Office does not number its principles.",
        "",
        "## Index",
        "",
        "| No. | Principle | Last updated |",
        "|---|---|---|",
    ]
    for i, (fields, path, *_rest) in enumerate(pages, 1):
        lines.append(
            f"| HOP-{i:02d} | [{fields['title']}]({page_url('principles', path)}) "
            f"| {fields.get('date', '')} |"
        )
    lines.append("")
    for i, (fields, path, description, rationale, apps, headed) in enumerate(pages, 1):
        lines += [
            f"## HOP-{i:02d}: {fields['title']}",
            "",
            f"- **Page**: <{page_url('principles', path)}>",
            f"- **Last updated**: {fields.get('date', '')}",
            f"- **Tags**: {', '.join(fields['tags']) or 'none'}",
        ]
        related = list(fields["related"]) + linked_from.get(page_url("principles", path), [])
        if related:
            lines.append("- **Related on the Home Office site**: "
                         + "; ".join(f"[{t}]({h})" for t, h in related))
        lines.append("")
        if description:
            lines += ["**Description**: " + absolute_links(description), ""]
        if rationale:
            lines += ["**Rationale**: " + absolute_links(rationale), ""]
        if apps or headed:
            lines += ["**Applications and implications**:", ""]
        if apps:
            lines += [f"- {absolute_links(a)}" for a in apps]
            lines.append("")
        for heading, content in headed:
            lines += [f"### {heading}", ""]
            if content:
                lines += [absolute_links(content), ""]
    lines.append(licence_notice(source))
    return "\n".join(lines), len(pages)


def build_patterns(source: Path, commit: str, commit_date: str) -> tuple[str, int]:
    pages = []
    for path in sorted((source / "docs" / "patterns").glob("*.md")):
        if "template" in path.name:
            continue
        fields, body = read_page(path)
        if "title" not in fields:
            continue
        pages.append((fields, path, body))
    pages.sort(key=lambda p: p[0]["title"].lower())

    lines = [
        "# Home Office Engineering Patterns",
        "",
        f"Source: <{SITE}/patterns/>, built from <{REPO}> at commit "
        f"`{commit[:9]}` ({commit_date}).",
        "",
        f"{len(pages)} patterns. The Home Office describes a pattern as a recommended "
        "way of solving a problem. Unlike its standards, a pattern sets no MUST "
        "requirements, so a team is never assessed against one: an assessment names a "
        "pattern as a route to meeting a requirement. Each entry keeps the page's whole "
        "text, with its headings moved one level down and the page's own contents list "
        "left out.",
        "",
        "## Index",
        "",
        "| Pattern | Last updated | Tags |",
        "|---|---|---|",
    ]
    for fields, path, _body in pages:
        lines.append(
            f"| [{fields['title']}]({page_url('patterns', path)}) "
            f"| {fields.get('date', '')} | {', '.join(fields['tags']) or 'none'} |"
        )
    lines.append("")
    for fields, path, body in pages:
        lines += [
            f"## {fields['title']}",
            "",
            f"- **Page**: <{page_url('patterns', path)}>",
            f"- **Last updated**: {fields.get('date', '')}",
            f"- **Tags**: {', '.join(fields['tags']) or 'none'}",
        ]
        if fields["related"]:
            lines.append("- **Related on the Home Office site**: "
                         + "; ".join(f"[{t}]({h})" for t, h in fields["related"]))
        lines += ["", absolute_links(demote("\n\n".join(paragraphs(body)))), ""]
    lines.append(licence_notice(source))
    return "\n".join(lines), len(pages)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--source", required=True, type=Path,
                        help="local clone of UKHomeOffice/engineering-guidance-and-standards")
    parser.add_argument("--check", action="store_true",
                        help="fail if the reference files differ from what the clone would build")
    args = parser.parse_args()

    commit, commit_date = source_commit(args.source)
    standards, n_std, n_req = build_standards(args.source, commit, commit_date)
    principles, n_prin = build_principles(args.source, commit, commit_date)
    patterns, n_pat = build_patterns(args.source, commit, commit_date)
    if not (n_std and n_req and n_prin and n_pat):
        sys.exit(f"Found {n_std} standards, {n_req} requirements, {n_prin} principles and "
                 f"{n_pat} patterns in {args.source}: the repository's layout has changed. "
                 "Nothing written.")
    outputs = {
        OVERLAY / "references" / "ho-segas-standards.md": standards,
        OVERLAY / "references" / "ho-engineering-principles.md": principles,
        OVERLAY / "references" / "ho-engineering-patterns.md": patterns,
    }
    stale = []
    for path, text in outputs.items():
        title, rest = text.split("\n", 1)
        text = f"{title}\n\n{LINT_EXEMPTIONS}\n{rest}"
        text = outside_fences(text, lambda t: re.sub(
            r"\n{3,}", "\n\n", blank_after_headings(blank_before_lists(tidy(t)))))
        text = text.rstrip("\n") + "\n"
        if args.check:
            if not path.exists() or path.read_text(encoding="utf-8") != text:
                stale.append(path.relative_to(ROOT))
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
    if stale:
        print("Out of date: " + ", ".join(map(str, stale)), file=sys.stderr)
        return 1
    print(f"{n_std} standards ({n_req} assessed MUST requirements), "
          f"{n_prin} principles, {n_pat} patterns, from {commit[:9]} ({commit_date})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
