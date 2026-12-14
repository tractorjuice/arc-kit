"""The UK Ministry of Justice overlay quotes the MoJ's text exactly.

Its ten reference files are built from the MoJ's two public repositories by
scripts/uk-moj/build-references.py, which needs clones to run, so CI cannot
rebuild them. These tests check what can be checked without them: that the
files hold what their own headers say, that the templates and commands quote
item headings, principle names and the approved tools list exactly as the
reference files give them, and that the one named individual on the MoJ's
pages never reaches the overlay. The builder's own text handling is tested on
made-up pages, which need no clone.
"""
from __future__ import annotations

import importlib.util
import json
import re
from pathlib import Path

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[2]
OVERLAY = ROOT / "plugins" / "arckit-uk-moj"
REFS = OVERLAY / "references"
TDA = REFS / "moj-tda-guidance.md"
PRINCIPLES = REFS / "moj-principles.md"
AI = REFS / "moj-ai-governance.md"
HOSTING = REFS / "moj-hosting.md"
PRODUCTS = REFS / "moj-products.md"
RULES = REFS / "moj-assessment-rules.md"
ENGINEERING = REFS / "moj-engineering.md"
API = REFS / "moj-api.md"
OPEN_SOURCE = REFS / "moj-open-source.md"
RUNBOOKS = REFS / "moj-runbooks.md"
OPERATIONS = REFS / "moj-operations.md"
BUILT = (TDA, PRINCIPLES, AI, HOSTING, PRODUCTS, ENGINEERING, API, OPEN_SOURCE, RUNBOOKS, OPERATIONS)
TEMPLATES = OVERLAY / "templates"
COMMANDS = OVERLAY / "commands"
GUIDES = [ROOT / "docs" / "guides" / f"uk-moj-{n}.md"
          for n in ("overlay", "tda", "ai-governance", "hosting", "principles",
                    "engineering", "api", "oss-product", "runbook", "operations")]


def builder():
    """The reference builder, loaded from its file (its name has a hyphen)."""
    path = ROOT / "scripts" / "uk-moj" / "build-references.py"
    spec = importlib.util.spec_from_file_location("moj_build_references", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def frontmatter(path: Path) -> dict:
    text = read(path)
    return yaml.safe_load(text.split("---", 2)[1])


def index(path: Path) -> list[tuple[str, str]]:
    """The (ID, heading) rows of a reference file's Index table."""
    table = read(path).split("## Index", 1)[1].split("\n## ", 1)[0]
    return re.findall(r"^\| (MOJ-[A-Z][A-Z0-9]*-\d\d) \| (.+?) \|", table, re.M)


def sections(path: Path) -> list[tuple[str, str]]:
    return re.findall(r"^### (MOJ-[A-Z][A-Z0-9]*-\d\d): (.+)$", read(path), re.M)


# ---------------------------------------------------------------------------
# The reference files hold what their headers say
# ---------------------------------------------------------------------------


def test_tda_file_holds_seventeen_items_in_three_sections():
    rows = index(TDA)
    assert len(rows) == 17
    assert "17 items in all" in read(TDA)
    assert [r[0] for r in rows] == (
        [f"MOJ-ARCH-{i:02d}" for i in range(1, 8)]
        + [f"MOJ-DATA-{i:02d}" for i in range(1, 5)]
        + [f"MOJ-SEC-{i:02d}" for i in range(1, 7)]
    )
    assert rows == sections(TDA)


def test_every_tda_item_cites_a_tcop_point():
    table = read(TDA).split("## Index", 1)[1].split("\n## ", 1)[0]
    for line in table.splitlines()[2:]:
        if line.startswith("| MOJ-"):
            assert re.search(r"\| [\d, ]+ \|$", line), line


def test_ai_file_indexes_twenty_seven_items():
    rows = index(AI)
    assert [r[0] for r in rows] == [f"MOJ-AI-{i:02d}" for i in range(1, 28)]
    titles = [r[1] for r in rows]
    assert "Project-level accountability" not in titles and "Framework Review" not in titles
    assert "`MOJ-AI-01` to `MOJ-AI-27`" in read(AI)


def test_principles_file_index_matches_its_sections():
    rows = index(PRINCIPLES)
    assert rows == sections(PRINCIPLES)
    counts = {}
    for pid, _ in rows:
        prefix = pid.rsplit("-", 1)[0]
        counts[prefix] = counts.get(prefix, 0) + 1
    assert counts == {"MOJ-DEV": 10, "MOJ-FE": 15, "MOJ-INT": 6, "MOJ-ENG": 5, "MOJ-AI": 7}


def test_responsible_ai_principles_are_the_frameworks_first_seven_items():
    ai_rows = dict(index(AI))
    for pid, title in index(PRINCIPLES):
        if pid.startswith("MOJ-AI-"):
            assert ai_rows[pid] == title, pid


def test_reference_files_carry_the_licence_notice_and_disclaimer():
    for path in BUILT:
        text = read(path)
        assert "## Licence" in text, path.name
        assert "Crown Copyright (Ministry of Justice)" in text, path.name
        assert "Permission is hereby granted, free of charge" in text, path.name
        assert "the Ministry of Justice did not make, check or endorse the overlay" in text, path.name
        assert re.search(r"at commit `[0-9a-f]{9}` \(full SHA `[0-9a-f]{40}`, \d{4}-\d\d-\d\d\)", text), path.name
    # The hosting file quotes both repositories, so it carries both notices.
    assert read(HOSTING).count("Permission is hereby granted, free of charge") == 2


def test_numbering_is_said_to_be_arckits():
    for path in (TDA, PRINCIPLES, AI):
        assert "are ArcKit's, in page order" in read(path), path.name
        assert "does not number" in read(path), path.name


def prefixes(path: Path) -> dict[str, int]:
    counts: dict[str, int] = {}
    for pid, _ in index(path):
        prefix = pid.rsplit("-", 1)[0]
        counts[prefix] = counts.get(prefix, 0) + 1
    return counts


def test_engineering_file_indexes_every_page_it_quotes():
    assert prefixes(ENGINEERING) == {"MOJ-SWE": 11, "MOJ-FEE": 22, "MOJ-VOU": 4, "MOJ-LIC": 3,
                                     "MOJ-NAME": 1, "MOJ-DEP": 12, "MOJ-A11Y": 4}
    for prefix, count in prefixes(ENGINEERING).items():
        ids = [pid for pid, _ in index(ENGINEERING) if pid.startswith(prefix + "-")]
        assert ids == [f"{prefix}-{i:02d}" for i in range(1, count + 1)], prefix
    titles = dict(index(ENGINEERING))
    assert titles["MOJ-VOU-04"] == "GitHub Actions"
    assert titles["MOJ-LIC-01"] == "Each repository should include a licence file"


def test_new_files_index_what_their_pages_number():
    assert prefixes(API) == {"MOJ-API": 5}
    assert prefixes(OPEN_SOURCE) == {"MOJ-OSS": 5}
    assert prefixes(RUNBOOKS) == {"MOJ-RUN": 16}
    assert prefixes(OPERATIONS) == {"MOJ-OOH": 10, "MOJ-FRZ": 6}
    runbook = read(RUNBOOKS)
    # Seven mandatory fields, then nine optional ones, labelled where the page gives them.
    for i in range(1, 17):
        assert f"**MOJ-RUN-{i:02d} " in runbook, i


def test_labelled_headings_match_the_index():
    for path in (ENGINEERING, API, OPEN_SOURCE):
        labelled = set(re.findall(r"^#{2,5} (MOJ-[A-Z0-9]+-\d\d): ", read(path), re.M))
        indexed = {pid for pid, _ in index(path)}
        headed = {pid for pid in indexed if pid.split("-")[1] in
                  {"SWE", "FEE", "VOU", "LIC", "NAME", "API", "OSS"}}
        assert headed and headed <= labelled, path.name


def test_new_files_keep_the_mojs_own_formatting_and_say_so():
    # The MoJ's pages use asterisk bullets, tabs and bare fences; the files
    # quote them as they are and switch those lint rules off, nothing else.
    for path in (ENGINEERING, API, OPEN_SOURCE):
        assert re.search(r"<!-- markdownlint-disable [A-Z0-9 ]*MD004[A-Z0-9 ]*MD049", read(path)), path.name
    for path in (RUNBOOKS, OPERATIONS):
        assert "MD004" not in read(path).split("\n", 4)[2], path.name


# ---------------------------------------------------------------------------
# The named contact never reaches the overlay
# ---------------------------------------------------------------------------


SOC_SENTENCE = re.compile(r"point of contact/service owner is currently", re.I)


def overlay_text_files() -> list[Path]:
    files = [p for p in OVERLAY.rglob("*") if p.is_file() and p.suffix in (".md", ".json", ".yaml")]
    return files + GUIDES + [ROOT / "scripts" / "uk-moj" / "build-references.py"]


def test_no_file_carries_the_soc_contact_sentence():
    for path in overlay_text_files():
        text = read(path)
        if path.name == "build-references.py":
            # The builder holds the pattern it removes, and nothing after it.
            assert "currently[^\\n]*" in text
            continue
        assert not SOC_SENTENCE.search(text), path


def test_tda_reference_says_why_the_contact_is_missing():
    item = read(TDA).split("### MOJ-SEC-04:", 1)[1].split("\n### ", 1)[0]
    assert "> **ArcKit note**: the published page names the current point of contact" in item
    assert "ArcKit leaves the name out" in item


def test_commands_never_name_the_soc_contact():
    command = read(COMMANDS / "uk-moj-tda.md")
    assert "[PENDING: confirm the contact with the Justice Digital Security Operations Centre]" in command
    assert "Never name a person, even though the public page does" in command
    template = read(TEMPLATES / "uk-moj-tda-template.md")
    assert "never a person's name" in template


def test_builder_removes_the_contact_sentence():
    b = builder()
    text = "**What?** – The SOC monitors threats. The point of contact/service owner is currently Pat Example.\n\n**Why?** – Integrate."
    body, n = b.remove_soc_contact(text)
    assert n == 1
    assert "Pat Example" not in body
    assert "The SOC monitors threats." in body
    assert "**Why?** – Integrate." in body


def test_builder_removes_a_name_with_a_full_stop_in_it():
    b = builder()
    text = "The SOC monitors threats. The point of contact/service owner is currently Dr. Pat Example.\n\nNext."
    body, n = b.remove_soc_contact(text)
    assert n == 1
    assert "Pat" not in body and "Example" not in body
    assert body.startswith("The SOC monitors threats.")


def test_builder_stops_when_the_contact_sentence_runs_onto_the_next_line():
    b = builder()
    text = "The point of contact/service owner is currently Pat\nExample.\n"
    with pytest.raises(SystemExit):
        b.remove_soc_contact(text)


# ---------------------------------------------------------------------------
# Templates and commands quote the reference files exactly
# ---------------------------------------------------------------------------


def test_tda_template_quotes_every_item_and_its_tcop_points():
    template = read(TEMPLATES / "uk-moj-tda-template.md")
    table = read(TDA).split("## Index", 1)[1].split("\n## ", 1)[0]
    for pid, title, _area, points in re.findall(r"^\| (MOJ-[A-Z]+-\d\d) \| (.+?) \| (.+?) \| (.+?) \|$", table, re.M):
        row = re.search(rf"^\| {pid} \| (.+?) \| .+? \| (.+?) \| .+? \|$", template, re.M)
        assert row, pid
        assert row.group(1) == title, pid
        assert row.group(2) == points, pid


def test_tcop_coverage_lists_every_item_under_each_point_it_cites():
    template = read(TEMPLATES / "uk-moj-tda-template.md")
    coverage = template.split("## Technology Code of Practice coverage", 1)[1].split("\n---", 1)[0]
    table = read(TDA).split("## Index", 1)[1].split("\n## ", 1)[0]
    for pid, points in re.findall(r"^\| (MOJ-[A-Z]+-\d\d) \| .+? \| .+? \| (.+?) \|$", table, re.M):
        for point in points.split(", "):
            row = re.search(rf"^\| {point}\. [^|]+\| ([^|]+) \|", coverage, re.M)
            assert row, (pid, point)
            cell = row.group(1)
            prefix, num = pid.rsplit("-", 1)
            ranged = re.search(rf"{prefix}-(\d\d) to {prefix}-(\d\d)", cell)
            assert pid in cell or (ranged and int(ranged.group(1)) <= int(num) <= int(ranged.group(2))), (pid, point)


def test_principles_template_checklist_quotes_architecture_items_exactly():
    template = read(TEMPLATES / "uk-moj-principles-template.md")
    checklist = template.split("## X. Principle Summary Checklist", 1)[1]
    for pid, title in index(TDA)[:7]:
        assert f"| {pid} | {title} | Architecture |" in checklist, pid


def test_approved_tools_match_the_framework():
    tools = read(AI).split("#### Approved tools", 1)[1].split("**Procurement**", 1)[0]
    names = re.findall(r"^- (.+?):", tools, re.M)
    assert names == ["Copilot Chat (secure version)", "Microsoft Copilot 365", "ChatGPT Enterprise", "GitHub Copilot"]
    assert "As of December 2025" in tools
    for path in (RULES, OVERLAY / "README.md", COMMANDS / "uk-moj-ai-governance.md", GUIDES[0], GUIDES[2]):
        text = read(path)
        for name in names:
            assert name in text, (path.name, name)


def test_claude_code_is_reported_as_not_on_the_list():
    rule = read(RULES).split("## 9.", 1)[1].split("\n## 10.", 1)[0]
    assert "| Claude Code, as a plugin | No |" in rule
    for path in (OVERLAY / "README.md", GUIDES[0], GUIDES[2]):
        assert "isn't on" in read(path) or "is not on that list" in read(path), path.name


def test_ai_template_names_the_five_tests_as_the_framework_does():
    framework = read(AI).split("#### Testing and validation", 1)[1].split("\n#### ", 1)[0]
    template = read(TEMPLATES / "uk-moj-ai-governance-template.md")
    for test in ("Performance", "Fairness", "Stress and scenario", "Adversarial tests", "Human review of results"):
        assert f"{test}:" in framework, test
        assert f"| {test} |" in template, test


def test_ai_template_quotes_the_launch_rule_exactly():
    quote = ("All new AI-enabled systems, models or tooling must be presented in the Solution Surgery, followed by "
             "a formal presentation at the Technical Design Authority (TDA). The TDA *must* sign off the project "
             "before it can be launched.")
    assert quote in read(AI)
    assert quote in read(TEMPLATES / "uk-moj-ai-governance-template.md")


def test_hosting_conflict_quotes_both_pages_exactly():
    hosting = read(HOSTING)
    standard = ("If your team needs to host legacy services, you must use the Modernisation Platform. If you have an "
                "existing legacy service, you should plan to migrate it to the Modernisation Platform")
    guideline = "Consider Modernisation Platform for initial hosting, with a plan to migrate to Cloud Platform."
    flat = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", re.sub(r"\s+", " ", hosting))
    assert standard in flat and guideline in flat
    for path in (RULES, TEMPLATES / "uk-moj-hosting-template.md"):
        text = read(path)
        assert standard in text and guideline in text, path.name


def test_hosting_default_is_quoted_and_kept():
    default = ("At MOJ you must use the Cloud Platform to host your service by default, unless you're advised "
               "otherwise by a member of the hosting team")
    flat = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", re.sub(r"\s+", " ", read(HOSTING)))
    assert default in flat
    command = read(COMMANDS / "uk-moj-hosting.md")
    assert default in command
    assert "**An unknown characteristic does not move the service.**" in command


# ---------------------------------------------------------------------------
# The overlay is labelled, off by default and says it is unofficial
# ---------------------------------------------------------------------------


def test_commands_are_labelled_community_and_declare_their_doc_type():
    expected = {
        "uk-moj-tda.md": "MOJTDA",
        "uk-moj-ai-governance.md": "MOJAIGOV",
        "uk-moj-hosting.md": "MOJHOST",
        "uk-moj-principles.md": "PRIN",
        "uk-moj-engineering.md": "MOJENG",
        "uk-moj-api.md": "MOJAPI",
        "uk-moj-oss-product.md": "MOJOSS",
        "uk-moj-runbook.md": "MOJRUN",
        "uk-moj-operations.md": "MOJOPS",
    }
    found = {p.name: frontmatter(p) for p in sorted(COMMANDS.glob("*.md"))}
    assert set(found) == set(expected)
    for name, meta in found.items():
        assert meta["description"].startswith("[COMMUNITY] "), name
        assert meta["doc-type"] == expected[name], name
        assert "not made or endorsed by the Ministry of Justice" in read(COMMANDS / name), name


NEW_CODES = ("MOJTDA", "MOJAIGOV", "MOJHOST", "MOJENG", "MOJAPI", "MOJOSS", "MOJRUN", "MOJOPS")


def test_new_doc_types_are_registered_in_core():
    core = read(ROOT / "plugins" / "arckit-claude" / "config" / "doc-types.mjs")
    for code in NEW_CODES:
        assert re.search(rf"^  '{code}':\s+\{{ name: 'MoJ [^']+',\s+category: '\w+',\s+regime: 'UK' \}},$", core, re.M), code
    checklist = read(ROOT / "plugins" / "arckit-claude" / "references" / "quality-checklist.md")
    for code in NEW_CODES:
        assert re.search(rf"^### {code} -- ", checklist, re.M), code
    # One open source assessment per product, kept with the other research.
    assert re.search(r"MULTI_INSTANCE_TYPES = new Set\(\[[^\]]*'MOJOSS'", core, re.S)
    assert "'MOJOSS': 'research'" in core
    # One engineering assessment per repository and one API assessment per API.
    for code in ("MOJENG", "MOJAPI"):
        assert re.search(rf"MULTI_INSTANCE_TYPES = new Set\(\[[^\]]*'{code}'", core, re.S), code
        assert f"'{code}': 'audits'" in core, code


def test_overlay_is_off_by_default_and_says_it_is_unofficial():
    manifest = json.loads(read(OVERLAY / ".claude-plugin" / "plugin.json"))
    assert manifest["defaultEnabled"] is False
    assert "not made or endorsed by the Ministry of Justice" in manifest["description"]
    readme = read(OVERLAY / "README.md")
    assert "## Not a Ministry of Justice product" in readme
    assert "does not endorse it" in readme
    assert "not made or endorsed by the Ministry of Justice" in read(GUIDES[0])


def test_templates_carry_a_scope_note():
    for path in sorted(TEMPLATES.glob("*.md")):
        text = read(path)
        assert ("which the MoJ did not make or endorse" in text
                or "Not an MoJ document" in text), path.name
        assert "AI-assisted" in text, path.name


def test_principles_document_carries_the_mit_notice():
    template = read(TEMPLATES / "uk-moj-principles-template.md")
    assert "## Licence" in template
    command = read(COMMANDS / "uk-moj-principles.md")
    assert "Fill the Licence section with the technical guidance repository's MIT notice" in command


# ---------------------------------------------------------------------------
# Questions and rules
# ---------------------------------------------------------------------------


def test_rule_out_questions_default_to_present():
    for name in ("uk-moj-tda.md", "uk-moj-ai-governance.md"):
        text = read(COMMANDS / name)
        assert "header `Rule out` (multi-select, none marked recommended)" in text, name
        assert "leaves every characteristic present" in text, name


def test_principle_blocks_carry_what_principles_compliance_reads():
    template = read(TEMPLATES / "uk-moj-principles-template.md")
    hook = read(ROOT / "plugins" / "arckit-claude" / "hooks" / "hook-utils.mjs")
    pattern = re.search(r"const prinMatch = lines\[i\]\.match\(/(.+?)/\);", hook).group(1)
    for heading in re.findall(r"^### MOJ-.+$", template, re.M):
        sample = heading.replace("[nn]", "01")
        assert re.match(pattern, sample), heading
    for pid, title in index(PRINCIPLES) + index(TDA)[:7]:
        assert re.match(pattern, f"### {pid}: {title}"), pid
    assert template.count("**Principle Statement**:\n") >= 2
    assert template.count("**Rationale**:\n") >= 2


def test_map_only_adopts_nothing():
    text = read(COMMANDS / "uk-moj-principles.md")
    assert "Sections I to VI are left out" in text
    assert "Skip this step under Map only, whether chosen now or kept from the version being refreshed" in text
    assert "stays Map only, adopting nothing, unless the arguments say `merge` or `replace`" in text
    template = read(TEMPLATES / "uk-moj-principles-template.md")
    placeholder = "[Under Map only, leave out sections I to VI entirely, headings included, from here to section VII."
    assert template.index(placeholder) < template.index("## I. Architecture")
    assert "`### ORG-[n]. [Name]`" in template


def test_tda_never_fills_in_an_outcome():
    command = read(COMMANDS / "uk-moj-tda.md")
    assert "**Never write an outcome.**" in command
    template = read(TEMPLATES / "uk-moj-tda-template.md")
    after = template.split("## After the meeting", 1)[1].split("\n## ", 1)[0]
    for row in re.findall(r"^\| (?!Item|---).+$", after, re.M):
        assert "PENDING" in row, row


def test_code_decides_when_a_document_and_the_code_disagree():
    evidence = read(RULES).split("## 5. Evidence", 1)[1].split("\n## 6.", 1)[0]
    rule = evidence.split("- **When a claim and the code disagree**", 1)[1].split("\n- **", 1)[0]
    for phrase in ("the code decides", "an earlier assessment", "or the user says the service does now",
                   "earns no credit", "the code does something different",
                   "where the thing would be and it isn't there", "**Not met**", "Say what each one shows"):
        assert phrase in rule, phrase


def test_design_review_rule_covers_old_locations_versions_and_vendors():
    rule = read(RULES).split("- **Design reviews.**", 1)[1].split("\n- **", 1)[0]
    for phrase in ("`reviews/` folder or at the project root", "newest version",
                   "the vendor the project selected or contracted", "Cite a review by its path"):
        assert phrase in rule, phrase
    for path in sorted(COMMANDS.glob("*.md")):
        text = read(path)
        if "-HLDR-*" in text:
            assert "section 5 of the rules file" in text.split("-HLDR-*", 1)[1].split("\n", 1)[0], path.name


def test_currency_checks_cover_every_page_the_references_copy():
    rules = read(RULES).split("## 3.", 1)[1].split("\n## 4.", 1)[0]
    queried = re.findall(r"repos/ministryofjustice/([\w-]+)/commits\?path=([^&]+)&", rules)
    for path in BUILT:
        for repo, file in re.findall(r"\*\*Source file\*\*: <https://github\.com/ministryofjustice/([\w-]+)/blob/main/([^>]+)>",
                                     read(path)):
            assert any(r == repo and (file == q or file.startswith(q + "/")) for r, q in queried), (path.name, file)


def test_internal_links_are_never_fetched():
    rule = read(RULES).split("## 4.", 1)[1].split("\n## 5.", 1)[0]
    assert "never fetch them" in rule
    assert "`justiceuk.sharepoint.com`" in rule and "`peoplefinder.service.gov.uk`" in rule


# ---------------------------------------------------------------------------
# The builder, on made-up pages
# ---------------------------------------------------------------------------


def test_builder_joins_links_split_across_lines_and_makes_them_absolute():
    b = builder()
    text = ("Use the [Cloud Platform]\n(https://example.org/cp) or read the "
            "[principles](development-principles.html) and [naming](../standards/naming-things.html#rules).\n"
            "See [above](#cloud-platform).\n\n```\n[keep](relative.html)\n```\n")
    out = b.absolute_links(text, "principles", "hosting")
    assert "[Cloud Platform](https://example.org/cp)" in out
    assert f"[principles]({b.GUIDANCE_BASE}/principles/development-principles)" in out
    assert f"[naming]({b.GUIDANCE_BASE}/standards/naming-things#rules)" in out
    assert f"[above]({b.GUIDANCE_BASE}/principles/hosting#cloud-platform)" in out
    assert "[keep](relative.html)" in out


def test_builder_reads_bold_labels_and_tcop_points():
    b = builder()
    items = b.bold_items("**Consistency** - uniform practices\n\n**Human in the loop**: A named person must be identified.\n")
    assert items == [("Consistency", "uniform practices"), ("Human in the loop", "A named person must be identified.")]
    text = ("comply with [point 8 of the Technology Code of Practice](x) and [TCoP point 11](y), "
            "then [TCoP point 8](x) again")
    assert b.tcop_points(text) == [8, 11]


def test_builder_never_splits_a_section_inside_a_code_block():
    b = builder()
    text = "## One\n\ntext\n\n```\n## not a heading\n```\n\n## Two\n\nmore\n"
    assert [t for t, _ in b.sections(text, "##")] == ["One", "Two"]


def test_builder_reads_front_matter():
    b = builder()
    meta, body = b.split_front_matter("---\ntitle: How to host services\nlast_reviewed_on: 2024-12-30\nreview_in: 3 months\n---\n# <%= current_page.data.title %>\n")
    assert meta["title"] == "How to host services"
    assert str(meta["last_reviewed_on"]) == "2024-12-30"
    assert body.startswith("# <%= current_page.data.title %>")


def test_builder_puts_blank_lines_around_headings_and_lists():
    b = builder()
    text = "Intro:\n- one\n- two\n  more\n#### Heading\nBody\n\n```\n#### not a heading\n- not a list\n```\n"
    assert b.tidy(text) == (
        "Intro:\n\n- one\n- two\n  more\n\n#### Heading\n\nBody\n\n"
        "```\n#### not a heading\n- not a list\n```\n"
    )


def test_label_headings_prefixes_assessed_headings_and_skips_the_rest():
    b = builder()
    page = "## Introduction\n\nWords.\n\n## Versioning\n\nUse semver.\n\n```\n## not a heading\n```\n\n## Ownership\n\nOwn it.\n"
    text, rows = b.label_headings(page, "MOJ-X", ("Versioning", "Ownership"), ("Introduction",), "test page")
    assert "## MOJ-X-01: Versioning" in text and "## MOJ-X-02: Ownership" in text
    assert "## Introduction" in text and "## not a heading" in text
    assert [r[0] for r in rows] == ["MOJ-X-01", "MOJ-X-02"]


def test_label_headings_stops_on_a_new_or_missing_heading():
    b = builder()
    with pytest.raises(SystemExit):
        b.label_headings("## Versioning\n\n## Something new\n", "MOJ-X", ("Versioning",), (), "test page")
    with pytest.raises(SystemExit):
        b.label_headings("## Versioning\n", "MOJ-X", ("Versioning", "Ownership"), (), "test page")


def test_bullets_joins_continuation_lines():
    b = builder()
    assert b.bullets("- one\n  carries on\n- two\n\nAfter.\n") == ["one carries on", "two"]
