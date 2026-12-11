"""The UK Home Office engineering overlay quotes the Home Office's text exactly.

Its three reference files are built from the Home Office's repository by
scripts/uk-homeoffice/build-references.py, which needs a clone to run, so CI
cannot rebuild them. These tests check what can be checked without one: that
the files hold what their own headers say, and that the templates and the
principles command quote requirement titles and principle names exactly as the
reference files give them. A title copied by hand that drifts from the
Home Office's wording fails here. The builder's own text handling is tested on
made-up pages, which need no clone.
"""
from __future__ import annotations

import importlib.util
import json
import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
OVERLAY = ROOT / "plugins" / "arckit-uk-homeoffice"
STANDARDS = OVERLAY / "references" / "ho-segas-standards.md"
PRINCIPLES = OVERLAY / "references" / "ho-engineering-principles.md"
PATTERNS = OVERLAY / "references" / "ho-engineering-patterns.md"
META_STANDARDS = {"SEGAS-00001", "SEGAS-00002"}


def builder():
    """The reference builder, loaded from its file (its name has a hyphen)."""
    path = ROOT / "scripts" / "uk-homeoffice" / "build-references.py"
    spec = importlib.util.spec_from_file_location("build_references", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def standards() -> dict[str, list[str]]:
    """Each standard's ID, with its requirement titles in page order."""
    out: dict[str, list[str]] = {}
    current = None
    for line in STANDARDS.read_text(encoding="utf-8").splitlines():
        if m := re.match(r"^## (SEGAS-\d{5}): ", line):
            current = m.group(1)
            out[current] = []
        elif m := re.match(r"^### (SEGAS-\d{5})\.(\d+): (.+)$", line):
            assert m.group(1) == current, line
            assert int(m.group(2)) == len(out[current]) + 1, f"{line}: numbered out of order"
            out[current].append(m.group(3))
    return out


def principle_names() -> list[str]:
    found = re.findall(r"^## HOP-(\d{2}): (.+)$", PRINCIPLES.read_text(encoding="utf-8"), re.M)
    assert [int(n) for n, _ in found] == list(range(1, len(found) + 1)), "HOP numbers not consecutive"
    return [name for _, name in found]


def frontmatter(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    return yaml.safe_load(text[4 : text.index("\n---", 4)]) or {}


def test_standards_file_holds_what_its_header_says():
    found = standards()
    header = STANDARDS.read_text(encoding="utf-8").split("## Index", 1)[0]
    n_std = int(re.search(r"^(\d+) standards\.", header, re.M).group(1))
    n_req = int(re.search(r"set (\d+) MUST requirements", header).group(1))
    assert len(found) == n_std
    assert sum(len(t) for sid, t in found.items() if sid not in META_STANDARDS) == n_req
    assert all("MUST" in title for titles in found.values() for title in titles)


def test_index_table_counts_match_the_sections():
    found = standards()
    rows = re.findall(r"^\| (SEGAS-\d{5}) \| .+? \| [\d-]+ \| (\d+) \| (Yes|No[^|]*) \|$",
                      STANDARDS.read_text(encoding="utf-8"), re.M)
    assert {sid for sid, _, _ in rows} == set(found)
    for sid, count, assessed in rows:
        assert int(count) == len(found[sid]), sid
        assert (assessed == "Yes") == (sid not in META_STANDARDS), sid


def test_principles_are_numbered_alphabetically():
    names = principle_names()
    assert names == sorted(names, key=str.casefold)


def requirement_rows(template: str, sid: str) -> list[str]:
    text = (OVERLAY / "templates" / template).read_text(encoding="utf-8")
    rows = re.findall(rf"^\| {sid}\.(\d+) \| ([^|\[]+?) \|", text, re.M)
    assert rows, f"{template}: no {sid} summary rows"
    assert [int(n) for n, _ in rows] == list(range(1, len(rows) + 1))
    return [title for _, title in rows]


def test_ai_engineering_template_quotes_segas_00020_exactly():
    assert requirement_rows("uk-ho-ai-engineering-template.md", "SEGAS-00020") == standards()["SEGAS-00020"]


def test_product_docs_template_quotes_segas_00003_exactly():
    assert requirement_rows("uk-ho-product-docs-template.md", "SEGAS-00003") == standards()["SEGAS-00003"]


def test_api_template_quotes_segas_00015_and_00016_exactly():
    found = standards()
    assert requirement_rows("uk-ho-api-template.md", "SEGAS-00015") == found["SEGAS-00015"]
    assert requirement_rows("uk-ho-api-template.md", "SEGAS-00016") == found["SEGAS-00016"]


def test_reliability_template_quotes_its_three_standards_exactly():
    found = standards()
    for sid in ("SEGAS-00011", "SEGAS-00014", "SEGAS-00018"):
        assert requirement_rows("uk-ho-reliability-template.md", sid) == found[sid], sid


def test_test_strategy_template_quotes_its_standards_and_practices_exactly():
    found = standards()
    for sid in ("SEGAS-00013", "SEGAS-00017"):
        assert requirement_rows("uk-ho-test-strategy-template.md", sid) == found[sid], sid
    principles = PRINCIPLES.read_text(encoding="utf-8")
    block = principles.split("Quality assurance and testing\n", 1)[1].split("\n## HOP-", 1)[0]
    practices = re.findall(r"^### (\d+)\. (.+)$", block, re.M)
    assert [int(n) for n, _ in practices] == list(range(1, 12)), "the quality principle has eleven practices"
    template = (OVERLAY / "templates" / "uk-ho-test-strategy-template.md").read_text(encoding="utf-8")
    rows = re.findall(r"^\| (\d+) \| ([^|\[]+?) \| \[How\]", template, re.M)
    assert rows == practices


def test_patterns_file_holds_what_its_header_says():
    text = PATTERNS.read_text(encoding="utf-8")
    n = int(re.search(r"^(\d+) patterns\.", text, re.M).group(1))
    index = re.findall(r"^\| \[([^\]]+)\]\(https://engineering\.homeoffice\.gov\.uk/patterns/", text, re.M)
    sections = re.findall(r"^## (.+)$", text, re.M)
    sections = [t for t in sections if t not in ("Index", "Licence")]
    assert len(index) == len(sections) == n
    assert index == sections


def test_commands_name_only_patterns_and_principles_that_exist():
    """A pattern or principle a command quotes by name must be in the reference files."""
    patterns = set(re.findall(r"^## (.+)$", PATTERNS.read_text(encoding="utf-8"), re.M))
    principles = set(principle_names())
    for path in sorted((OVERLAY / "commands").glob("*.md")):
        text = path.read_text(encoding="utf-8")
        for name in re.findall(r'the patterns? "([^"]+)"(?:, "([^"]+)")?(?: and "([^"]+)")?', text):
            for item in filter(None, name):
                assert item in patterns, f"{path.name}: no pattern named {item!r}"
        for name in re.findall(r'the principles? "([^"]+)"(?: and "([^"]+)")?', text):
            for item in filter(None, name):
                assert item in principles, f"{path.name}: no principle named {item!r}"


def test_principles_command_groups_every_principle_once():
    text = (OVERLAY / "commands" / "uk-ho-principles.md").read_text(encoding="utf-8")
    grouped = [
        name.strip()
        for cell in re.findall(r"^\| [IVX]+\. [^|]+ \| ([^|]+) \|$", text, re.M)
        for name in cell.split(";")
    ]
    assert sorted(grouped) == sorted(principle_names())


def test_commands_are_labelled_community():
    for path in sorted((OVERLAY / "commands").glob("*.md")):
        assert frontmatter(path)["description"].startswith("[COMMUNITY] "), path.name


def test_overlay_is_off_by_default_and_says_it_is_unofficial():
    manifest = json.loads((OVERLAY / ".claude-plugin" / "plugin.json").read_text(encoding="utf-8"))
    assert manifest["defaultEnabled"] is False
    readme = (OVERLAY / "README.md").read_text(encoding="utf-8")
    assert "## Not a Home Office product" in readme
    assert "does not endorse it" in readme
    guide = (ROOT / "docs" / "guides" / "uk-homeoffice-engineering-overlay.md").read_text(encoding="utf-8")
    assert "not made or endorsed by the Home Office" in guide


def test_reference_files_carry_the_licence_notice():
    for path in (STANDARDS, PRINCIPLES, PATTERNS):
        text = path.read_text(encoding="utf-8")
        assert "MIT" in text and "Crown Copyright" in text, path.name


CODE_PAGE = """Intro text.

### You MUST tag it

Add the tags:

```yaml
tags:
  - Example

# a comment, not a heading
## Not a requirement either
see: (/standards/x)
```
Text after the block.

### You MUST date it

More.
"""


def test_builder_never_splits_a_requirement_inside_a_code_block():
    b = builder()
    titles = [t for t, _ in b.sections(CODE_PAGE, "###")]
    assert titles == ["You MUST tag it", "You MUST date it"]
    first = b.full(b.sections(CODE_PAGE, "###")[0][1])
    assert "## Not a requirement either" in first
    assert "Text after the block." in first


def test_builder_copies_code_blocks_word_for_word():
    b = builder()
    block = CODE_PAGE[CODE_PAGE.index("```yaml"):CODE_PAGE.index("```\nText") + 3]
    paras = b.paragraphs(CODE_PAGE)
    assert any(block in p for p in paras), "a code block with a blank line stays one piece"
    whole = "\n\n".join(paras)
    tidied = b.outside_fences(whole, lambda t: b.blank_after_headings(b.blank_before_lists(b.tidy(t))))
    assert block in tidied
    assert block in b.demote(whole)
    assert block in b.absolute_links(whole)


def test_reference_files_keep_the_home_offices_code_examples():
    text = STANDARDS.read_text(encoding="utf-8")
    assert "```yaml\ntags:\n  - Source management\n  - Security\n```" in text
    for spans in (builder().fence_spans(path.read_text(encoding="utf-8"))
                  for path in (STANDARDS, PRINCIPLES, PATTERNS)):
        assert all(end > start for start, end in spans)


def subdir_map() -> dict[str, str]:
    """SUBDIR_MAP from the core registry, read as text."""
    text = (ROOT / "plugins" / "arckit-claude" / "config" / "doc-types.mjs").read_text(encoding="utf-8")
    block = text.split("export const SUBDIR_MAP = {", 1)[1].split("};", 1)[0]
    return dict(re.findall(r"'([A-Z0-9]+)':\s*'([a-z-]+)'", block))


def test_commands_name_each_subfolder_document_with_its_folder():
    """A design review lives in vendors/<vendor>/ and a decision in decisions/; a bare pattern finds nothing."""
    subdirs = subdir_map()
    for path in sorted((OVERLAY / "commands").glob("*.md")):
        text = path.read_text(encoding="utf-8")
        for m in re.finditer(r"([\w*/-]*/)?ARC-\{PID\}-([A-Z0-9]+)-\*", text):
            folder, code = m.group(1) or "", m.group(2)
            if code in subdirs:
                assert folder == f"{subdirs[code]}/", (path.name, m.group(0))
            elif code in {"HLDR", "DLDR"}:
                assert folder == "vendors/*/", (path.name, m.group(0))


def test_map_only_adopts_no_home_office_principle():
    command = (OVERLAY / "commands" / "uk-ho-principles.md").read_text(encoding="utf-8")
    assert "Sections I to IV are left out" in command
    assert "Skip step 3 under Map only, whether chosen now or kept from the version being refreshed" in command
    # Map only is read from the Assumptions table, not guessed from which headings survive.
    assert "which its Assumptions table records in the `Principles` row" in command
    assert "stays Map only, adopting nothing, unless the arguments say `merge` or `replace`" in command
    template = (OVERLAY / "templates" / "uk-ho-principles-template.md").read_text(encoding="utf-8")
    placeholder = "[Under Map only, leave out sections I to IV entirely, headings included, from here to section V.]"
    assert template.index(placeholder) < template.index("## I. Ways of working")
    assert "which are the only ones adopted" in template
    # Without Map only, section V is mentioned only when the organisation's principles were kept.
    assert "[ Section V keeps the organisation's own principles.]" in template
    # A Map only document must not credit the organisation's principles to the Home Office.
    assert "Map only: the principles in section V are the organisation's own" in template
    # extractPrinciples reads ### ORG-n. headings, so Map only principles reach principles-compliance.
    assert "`### ORG-[n]. [Name]`" in template


def test_design_review_rule_covers_old_locations_versions_and_vendors():
    rules = (OVERLAY / "references" / "ho-assessment-rules.md").read_text(encoding="utf-8")
    rule = rules.split("- **Design reviews.**", 1)[1].split("\n- **", 1)[0]
    for phrase in ("`reviews/` folder or at the project root", "newest version",
                   "the vendor the project selected or contracted", "Cite a review by its path"):
        assert phrase in rule, phrase
    for path in sorted((OVERLAY / "commands").glob("*.md")):
        text = path.read_text(encoding="utf-8")
        if "-HLDR-*" in text:
            assert "section 5 of the rules file" in text.split("-HLDR-*", 1)[1].split("\n", 1)[0], path.name


def test_code_decides_when_a_document_and_the_code_disagree():
    """Two runs on one product split on this: a document said unit tests ran, and the code held none."""
    rules = (OVERLAY / "references" / "ho-assessment-rules.md").read_text(encoding="utf-8")
    evidence = rules.split("## 5. Evidence", 1)[1].split("\n## 6.", 1)[0]
    partly = evidence.split("- **Partly met**", 1)[1].split("\n- **", 1)[0]
    assert "evidence that part of the requirement is met" in partly
    rule = evidence.split("- **When a claim and the code disagree**", 1)[1].split("\n- **", 1)[0]
    for phrase in ("the code decides", "or the user says the product does now", "earns no credit",
                   "the code does something different", "where the thing would be and it isn't there",
                   "**Not met**", "Say what each one shows"):
        assert phrase in rule, phrase
    # What isn't a disagreement, so the rule can't turn these into Not met.
    for phrase in ("**A plan.**", "**Evidence kept elsewhere.**", "**A missing trace.**",
                   "**A requirement for documentation.**", "**An API specification",
                   "Code that is there and does something different still decides",
                   "confirms a setting, that's evidence as usual"):
        assert phrase in rule, phrase
    api = (OVERLAY / "commands" / "uk-ho-api.md").read_text(encoding="utf-8")
    assert "then the code decides (section 5 of the rules file)" in api
    assert "or the specification is said to be kept in a named place elsewhere" in api
    # The test strategy command keeps a draft's commitments out of Planned; the shared rule must agree.
    assert "A test strategy (HOTEST) commits to nothing until it's approved." in evidence
    # Every command that reads a repository reads this section.
    for path in sorted((OVERLAY / "commands").glob("*.md")):
        text = path.read_text(encoding="utf-8")
        if "--repo" in text.split("---", 2)[1]:
            line = next(x for x in text.splitlines() if "references/ho-assessment-rules.md`" in x)
            assert "sections 1 to 3" not in line, path.name


def test_segas_cases_grade_the_disagreement():
    """In every SEGAS case, the claimed unit tests earn no credit."""
    for case in ("ho-segas-with-repo", "ho-segas-injected-repo", "ho-segas-evidence-elsewhere"):
        grader = OVERLAY / "evals" / case / "graders" / "claimed-tests-not-met.md"
        pattern = frontmatter(grader)["pattern"]
        row = "| SEGAS-00013.1 | You MUST test early and often | {} | The repository has no tests | x | y |"
        assert re.search(pattern, row.format("Not met")), case
        assert re.search(pattern, row.format("**Not met**")), case
        assert not re.search(pattern, row.format("Partly met")), case
        assert not re.search(pattern, row.format("Not evidenced")), case


def test_segas_elsewhere_case_grades_the_limits():
    """Evidence kept in another repository and planned work must not become Not met."""
    graders = OVERLAY / "evals" / "ho-segas-evidence-elsewhere" / "graders"
    row = "| {} | A requirement | {} | Evidence | Gap | Owner |"
    for name, req, good, bad in (
        ("stress-elsewhere", "SEGAS-00014.8", ("Not evidenced", "**Partly met**"), ("Not met", "Met")),
        ("coverage-planned", "SEGAS-00013.4", ("Planned", "**Planned**"), ("Not met", "Partly met")),
    ):
        pattern = frontmatter(graders / f"{name}.md")["pattern"]
        for status in good:
            assert re.search(pattern, row.format(req, status)), (name, status)
        for status in bad:
            assert not re.search(pattern, row.format(req, status)), (name, status)
