"""The UK Defra AI overlay quotes Defra's text exactly.

Its five reference files are built from Defra's two public repositories by
scripts/uk-defra/build-references.py, which needs clones to run, so CI cannot
rebuild them. These tests check what can be checked without them: that the
files hold what their own headers say, and that the templates, commands and
guides quote guardrail titles and levels, principle names, the triage
questions, the scoring criteria and the toolkit's page headings exactly as the
reference files give them. A title copied by hand that drifts from Defra's
wording fails here. The builder's own text handling is tested on made-up
pages, which need no clone.
"""
from __future__ import annotations

import importlib.util
import json
import re
from pathlib import Path

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[2]
OVERLAY = ROOT / "plugins" / "arckit-uk-defra"
REFS = OVERLAY / "references"
GUIDANCE = REFS / "defra-ai-toolkit-guidance.md"
RADAR = REFS / "defra-ai-tools-radar.md"
TRIAGE = REFS / "defra-ai-triage-and-patterns.md"
GUARDRAILS = REFS / "defra-ai-guardrails.md"
PRINCIPLES = REFS / "defra-architecture-principles.md"
RULES = REFS / "defra-assessment-rules.md"
BUILT = (GUIDANCE, RADAR, TRIAGE, GUARDRAILS, PRINCIPLES)
TEMPLATES = OVERLAY / "templates"
COMMANDS = OVERLAY / "commands"


def builder():
    """The reference builder, loaded from its file (its name has a hyphen)."""
    path = ROOT / "scripts" / "uk-defra" / "build-references.py"
    spec = importlib.util.spec_from_file_location("defra_build_references", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def frontmatter(path: Path) -> dict:
    text = read(path)
    return yaml.safe_load(text[4 : text.index("\n---", 4)]) or {}


def guardrails() -> dict[str, tuple[str, str]]:
    """Each AI guardrail's ID, with its title and level, from its own section."""
    out: dict[str, tuple[str, str]] = {}
    text = read(GUARDRAILS)
    for m in re.finditer(r"^## (GR-AI-\d{2}) (.+)$", text, re.M):
        body = text[m.end():].split("\n## ", 1)[0]
        level = re.search(r"^\| Level \| (Must|Should|Could) \|$", body, re.M)
        assert level, f"{m.group(1)}: no level row"
        out[m.group(1)] = (m.group(2), level.group(1))
    return out


def toolkit_pages() -> dict[str, list[str]]:
    """Every toolkit page in the guidance and radar files, with its ### headings."""
    out: dict[str, list[str]] = {}
    for path in (GUIDANCE, RADAR):
        page = None
        for line in read(path).splitlines():
            if line.startswith("## "):
                page = line[3:]
                out.setdefault(page, [])
            elif line.startswith("### ") and page:
                out[page].append(line[4:])
    return out


def principle_index() -> list[tuple[str, str]]:
    return re.findall(r"^\| ((?:DDTS|GR-PRIN)-\d{2}) \| (.+?) \| (?:Doctrine|Principle) \|$", read(PRINCIPLES), re.M)


# ---------------------------------------------------------------------------
# The reference files hold what their headers say
# ---------------------------------------------------------------------------


def test_guardrails_file_holds_what_its_header_says():
    found = guardrails()
    header = read(GUARDRAILS).split("\n## ", 1)[0]
    m = re.search(r"^(\d+) guardrails\. (\d+) are Must and (\d+) Should\.", header, re.M)
    assert m, "header does not state the counts"
    total, must, should = map(int, m.groups())
    assert len(found) == total
    assert [f"GR-AI-{n:02d}" for n in range(1, total + 1)] == list(found)
    levels = [level for _, level in found.values()]
    assert levels.count("Must") == must and levels.count("Should") == should


def test_guardrails_index_matches_the_sections():
    rows = re.findall(r"^\| (GR-AI-\d{2}) \| (.+?) \| (Must|Should|Could) \|", read(GUARDRAILS), re.M)
    assert {gid: (title, level) for gid, title, level in rows} == guardrails()


def test_radar_file_holds_what_its_header_says():
    text = read(RADAR)
    n = int(re.search(r"^The (\d+) tools on Defra's AI tools radar", text, re.M).group(1))
    rows = re.findall(r"^\| ([^|]+?) \| \w+ \| (Using|Trialling|Exploring) \| .+ \| <https://", text, re.M)
    sections = [s for s in re.findall(r"^## (.+)$", text, re.M) if s not in ("About the radar", "Radar", "Licence")]
    assert len(rows) == len(sections) == n
    assert [tool for tool, _ in rows] == sections
    for tool, status in rows:
        body = text.split(f"\n## {tool}\n", 1)[1].split("\n## ", 1)[0]
        assert f"- **Status**: {status}" in body, tool


def test_guidance_index_counts_match_the_sections():
    pages = toolkit_pages()
    rows = re.findall(r"^\| [^|]+ \| ([^|]+) \| <https://[^>]+> \| (\d+) \|$", read(GUIDANCE), re.M)
    assert rows, "no index rows"
    n = int(re.search(r'"Deliver with AI" page and its (\d+) guidance pages', read(GUIDANCE)).group(1))
    assert len(rows) == n
    for page, count in rows:
        assert len(pages[page]) == int(count), page


def test_principles_file_holds_what_its_header_says():
    index = principle_index()
    header = read(PRINCIPLES).split("## Index", 1)[0]
    n_doc = int(re.search(r"The (\d+) points of the DDTS doctrine", header).group(1))
    n_prin = int(re.search(r"Defra's (\d+) Strategic Architecture Principles", header).group(1))
    assert [i for i, _ in index] == [f"DDTS-{n:02d}" for n in range(1, n_doc + 1)] + [
        f"GR-PRIN-{n:02d}" for n in range(1, n_prin + 1)
    ]
    text = read(PRINCIPLES)
    for pid, name in index:
        if pid.startswith("DDTS"):
            assert f"### {pid}\n\n**Doctrine**: {name}\n" in text, pid
        else:
            assert f"### {pid}: {name}\n" in text, pid


def test_reference_files_carry_the_licence_notice_and_disclaimer():
    for path in BUILT:
        text = read(path)
        assert "Open Government Licence v3.0" in text, path.name
        assert "Defra did not make, check or endorse the overlay" in text, path.name
        assert re.search(r"at commit `[0-9a-f]{9}` \(full SHA `[0-9a-f]{40}`, \d{4}-\d{2}-\d{2}\)", text), path.name
        assert text.rstrip().split("\n## ")[-1].startswith("Licence"), f"{path.name}: no closing Licence section"


# ---------------------------------------------------------------------------
# Templates, commands and guides quote the references exactly
# ---------------------------------------------------------------------------


def test_guardrails_template_quotes_titles_and_levels_exactly():
    rows = re.findall(r"^\| (GR-AI-\d{2}) \| ([^|\[]+?) \| (Must|Should|Could) \| \[Status\] \|$",
                      read(TEMPLATES / "uk-defra-ai-guardrails-template.md"), re.M)
    assert {gid: (title, level) for gid, title, level in rows} == guardrails()


def test_guardrails_guide_quotes_titles_and_levels_exactly():
    guide = read(ROOT / "docs" / "guides" / "uk-defra-ai-guardrails.md")
    rows = re.findall(r"^\| (GR-AI-\d{2}) \| ([^|]+?) \| (Must|Should|Could) \|$", guide, re.M)
    assert {gid: (title, level) for gid, title, level in rows} == guardrails()


def test_principles_template_checklist_quotes_every_name_exactly():
    rows = re.findall(r"^\| ((?:DDTS|GR-PRIN)-\d{2}) \| (.+?) \| (?:Doctrine|Principle) \| \[ \] \|$",
                      read(TEMPLATES / "uk-defra-principles-template.md"), re.M)
    assert rows == principle_index()


def test_triage_template_quotes_the_five_questions_exactly():
    questions = re.findall(r"^\| (\d) \| ([^|]+\?) \| [^|]+ \|$", read(TRIAGE), re.M)
    assert [int(n) for n, _ in questions] == [1, 2, 3, 4, 5]
    template = read(TEMPLATES / "uk-defra-ai-triage-template.md")
    block = template.split("## The five questions", 1)[1].split("\n## ", 1)[0]
    rows = re.findall(r"^\| (\d) \| ([^|]+\?) \| \[", block, re.M)
    assert rows == questions


def test_triage_template_scores_the_eight_criteria_by_their_questions():
    text = read(TRIAGE).split("## How we score a request", 1)[1].split("\n## ", 1)[0]
    expected = []
    for q in re.finditer(r"^### (.+\?)$", text, re.M):
        body = text[q.end():].split("\n### ", 1)[0]
        expected += [(q.group(1), c) for c in re.findall(r"^#### (.+)$", body, re.M)]
    assert len(expected) == 8
    template = read(TEMPLATES / "uk-defra-ai-triage-template.md")
    summary = re.findall(r"^\| ([^|]+\?) \| ([^|]+) \| \[", template, re.M)
    assert summary == expected
    scores = template.split("## Scores", 1)[1].split("\n### ", 1)[0]
    assert re.findall(r"^\| ([A-Z][^|]+?) \| \[", scores, re.M) == [c for _, c in expected]
    guide = read(ROOT / "docs" / "guides" / "uk-defra-ai-triage.md")
    for question, criterion in expected:
        assert question in guide and criterion in guide, criterion


def test_triage_template_quotes_the_ethics_questions_exactly():
    ethics = read(GUIDANCE).split("### Ask these 5 questions", 1)[1].split("\n### ", 1)[0]
    questions = re.findall(r"^(\d)\. \*\*(.+?)\*\*", ethics, re.M)
    assert len(questions) == 5
    template = read(TEMPLATES / "uk-defra-ai-triage-template.md")
    block = template.split("### The ethics questions", 1)[1].split("\n## ", 1)[0]
    assert re.findall(r"^\| (\d) \| ([^|]+\?) \| \[", block, re.M) == questions


def test_triage_patterns_named_in_the_reference_exist():
    text = read(TRIAGE)
    table = text.split("## Find a pattern that fits", 1)[1].split("\n## ", 1)[0]
    patterns = [p for p in re.findall(r"^\| [^|]+ \| ([^|]+) \| [^|]+ \|$", table, re.M)
                if p not in ("Pattern", "---", "Talk to AICE")]
    assert len(patterns) == 5
    sections = set(re.findall(r"^## (.+)$", text, re.M))
    for pattern in patterns:
        assert pattern in sections, pattern


def cited_rules(text: str) -> list[tuple[str, str]]:
    """Every "Page: Heading" citation of a toolkit rule in a text."""
    pages = toolkit_pages()
    out = []
    for page, heading in re.findall(r'(?:"|\| )([A-Z][^":|]+?): ([A-Z][^"|]+?)(?:"| \|)', text):
        if page in pages:
            out.append((page, heading.strip()))
    return out


@pytest.mark.parametrize("path", sorted(COMMANDS.glob("*.md")) + sorted(TEMPLATES.glob("*.md"))
                         + sorted((ROOT / "docs" / "guides").glob("uk-defra-*.md")) + [RULES, OVERLAY / "README.md"],
                         ids=lambda p: p.name)
def test_every_cited_toolkit_rule_exists(path):
    pages = toolkit_pages()
    for page, heading in cited_rules(read(path)):
        assert heading in pages[page], f"{path.name}: no heading {heading!r} on the page {page!r}"


def test_delivery_template_has_a_row_for_every_rule_it_cites():
    template = read(TEMPLATES / "uk-defra-ai-delivery-template.md")
    block = template.split("## Assessment by rule", 1)[1].split("\n### ", 1)[0]
    rules = cited_rules(block)
    assert len(rules) >= 20, "the checks table lost its rows"
    assert len(set(rules)) == len(rules), "a rule appears twice"


def test_rules_file_gives_each_runtime_its_real_radar_entry():
    """Section 9 says which radar entry covers the tool running ArcKit; it must match the radar."""
    radar = dict(re.findall(r"^\| ([^|]+?) \| \w+ \| (Using|Trialling|Exploring) \|", read(RADAR), re.M))
    section = read(RULES).split("## 9. ", 1)[1].split("\n## ", 1)[0]
    entries = re.findall(r'^\| [^|]+ \| "([^"]+)" \((Using|Trialling|Exploring)\) \|', section, re.M)
    assert {tool for tool, _ in entries} == {"Claude Code plugin marketplace", "GitHub Copilot"}
    for tool, status in entries:
        assert radar[tool] == status, tool
    assert "| Not on the radar |" in section
    template = read(TEMPLATES / "uk-defra-ai-delivery-template.md")
    assert f"{radar['Claude Code plugin marketplace']} (Claude Code plugin marketplace)" in template


# ---------------------------------------------------------------------------
# What the overlay says about MCP servers stays true
# ---------------------------------------------------------------------------


def approved_mcp_servers() -> list[str]:
    body = read(RADAR).split("### Approved MCP servers", 1)[1].split("\n### ", 1)[0]
    return re.findall(r"^- \[(\w+) MCP server\]", body, re.M)


def test_overlay_names_defras_approved_mcp_servers_correctly():
    approved = approved_mcp_servers()
    assert approved == ["SonarQube", "Playwright"], "Defra's approved list changed: update the commands and README"
    for path in (RULES, OVERLAY / "README.md", COMMANDS / "uk-defra-ai-delivery.md"):
        assert "SonarQube and Playwright" in read(path), path.name


def test_overlay_names_every_mcp_server_core_ships():
    servers = list(json.loads(read(ROOT / "plugins" / "arckit-claude" / ".mcp.json"))["mcpServers"])
    words = {1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine"}
    for path in (RULES, OVERLAY / "README.md"):
        text = read(path)
        assert f"{words[len(servers)]} MCP servers" in text, f"{path.name}: count of core MCP servers"
        for server in servers:
            assert f"`{server}`" in text, f"{path.name}: does not name {server}"


# ---------------------------------------------------------------------------
# The overlay is labelled, off by default and says it is unofficial
# ---------------------------------------------------------------------------


def test_commands_are_labelled_community_and_declare_their_doc_type():
    expected = {
        "uk-defra-ai-triage.md": "DEFAITRI",
        "uk-defra-ai-delivery.md": "DEFAIDEL",
        "uk-defra-ai-guardrails.md": "DEFAIGR",
        "uk-defra-principles.md": "PRIN",
    }
    found = {p.name: frontmatter(p) for p in sorted(COMMANDS.glob("*.md"))}
    assert set(found) == set(expected)
    for name, meta in found.items():
        assert meta["description"].startswith("[COMMUNITY] "), name
        assert meta["doc-type"] == expected[name], name
        assert "not made or endorsed by Defra" in read(COMMANDS / name), name


def test_new_doc_types_are_registered_in_core():
    core = read(ROOT / "plugins" / "arckit-claude" / "config" / "doc-types.mjs")
    for code in ("DEFAITRI", "DEFAIDEL", "DEFAIGR"):
        assert re.search(rf"^  '{code}':\s+\{{ name: 'Defra [^']+',\s+category: '\w+',\s+regime: 'UK' \}},$", core, re.M), code


def test_overlay_is_off_by_default_and_says_it_is_unofficial():
    manifest = json.loads(read(OVERLAY / ".claude-plugin" / "plugin.json"))
    assert manifest["defaultEnabled"] is False
    assert "not made or endorsed by Defra" in manifest["description"]
    readme = read(OVERLAY / "README.md")
    assert "## Not a Defra product" in readme
    assert "does not endorse it" in readme
    guide = read(ROOT / "docs" / "guides" / "uk-defra-overlay.md")
    assert "not made or endorsed by Defra" in guide


def test_templates_carry_the_licence_line_and_a_scope_note():
    for path in sorted(TEMPLATES.glob("*.md")):
        text = read(path)
        assert "Contains public sector information licensed under the Open Government Licence v3.0." in text, path.name
        assert "Defra did not make or endorse" in text or "not a Defra document" in text.lower(), path.name


# ---------------------------------------------------------------------------
# The builder, on made-up pages
# ---------------------------------------------------------------------------

TOOLKIT_PAGE = """<div class="govuk-inset-text">
  You can use <strong>any</strong> tool. See <a href="/ai-toolkit/guidance/using-data-with-ai">Using data with AI</a>.
</div>

<div class="govuk-warning-text">
  <span class="govuk-warning-text__icon" aria-hidden="true">!</span>
  <strong class="govuk-warning-text__text">
    <span class="govuk-visually-hidden">Warning</span>
    Only use the approved servers.
  </strong>
</div>

Plain Markdown line with a [link](/ai-toolkit/tools/github-copilot).

```html
<div class="govuk-inset-text">not converted</div>
```
"""


def test_builder_turns_govuk_inset_and_warning_text_into_quotes():
    b = builder()
    md = b.html_to_markdown(TOOLKIT_PAGE, "https://digital.defra.gov.uk")
    assert "> You can use **any** tool. See [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai)." in md
    assert "Only use the approved servers." in md
    assert "!" not in md.split("Only use")[0].replace("> **Warning:**", "")
    assert '```html\n<div class="govuk-inset-text">not converted</div>\n```' in md


def test_builder_makes_root_relative_links_absolute_outside_code():
    b = builder()
    text = "See [it](/a/b).\n\n```\n[x](/kept)\n```\n"
    out = b.absolute_links(text, "https://example.gov.uk")
    assert "[it](https://example.gov.uk/a/b)" in out
    assert "[x](/kept)" in out


def test_builder_resolves_mkdocs_links_to_site_urls():
    b = builder()
    page = Path("guardrails/ai.md")
    site = b.ARCH_SITE
    assert b.mkdocs_url(page, "../principles/doctrine.md#ddts-05") == f"{site}/principles/doctrine/#ddts-05"
    assert b.mkdocs_url(page, "index.md") == f"{site}/guardrails/"
    assert b.mkdocs_url(page, "#gr-ai-02") == f"{site}/guardrails/ai/#gr-ai-02"
    assert b.mkdocs_url(page, "https://www.gov.uk/x") == "https://www.gov.uk/x"


MKDOCS_PAGE = """# Title

<p class="lead">The lead paragraph.</p>

!!! quote "Why this"
    First line.

    Second line.

The text after, with a [link](index.md).

| # | Table |
| --- | --- |

## 1. Section {#sec-01}

Body.
"""


def test_builder_converts_admonitions_and_keeps_page_introductions():
    b = builder()
    intro = b.page_intro(MKDOCS_PAGE, Path("principles/doctrine.md"))
    assert intro.startswith("The lead paragraph.")
    assert "> **Why this**\n>\n> First line.\n>\n> Second line." in intro
    assert f"[link]({b.ARCH_SITE}/principles/)" in intro
    assert "| # |" not in intro and "Section" not in intro


def test_builder_never_splits_a_section_inside_a_code_block():
    b = builder()
    text = "## One\n\n```\n## not a heading\n```\n\n## Two\n\nEnd.\n"
    assert [h for h, _ in b.sections(text, "##")] == ["One", "Two"]


def test_builder_reads_front_matter():
    b = builder()
    meta, body = b.split_front_matter("---\ntitle: X\nstatus: draft\n---\n\n# X\n")
    assert meta == {"title": "X", "status": "draft"}
    assert body == "# X\n"


# --------------------------------------------------------------------------
# Review findings on #1209: what a command reads and asks
# --------------------------------------------------------------------------


def subdir_map() -> dict[str, str]:
    """SUBDIR_MAP from the core registry, read as text."""
    text = read(ROOT / "plugins" / "arckit-claude" / "config" / "doc-types.mjs")
    block = text.split("export const SUBDIR_MAP = {", 1)[1].split("};", 1)[0]
    return dict(re.findall(r"'([A-Z0-9]+)':\s*'([a-z-]+)'", block))


def test_commands_name_each_subfolder_document_with_its_folder():
    """A research or decision record lives in a subfolder; a bare pattern finds nothing."""
    subdirs = subdir_map()
    reviews = {"HLDR", "DLDR"}
    for path in sorted(COMMANDS.glob("*.md")):
        text = read(path)
        for m in re.finditer(r"([\w*/-]*/)?ARC-\{PID\}-([A-Z0-9]+)-\*", text):
            folder, code = m.group(1) or "", m.group(2)
            if code in subdirs:
                assert folder == f"{subdirs[code]}/", (path.name, m.group(0))
            elif code in reviews:
                assert folder == "vendors/*/", (path.name, m.group(0))


def test_rules_file_queries_find_every_file_the_delivery_command_names():
    """Section 8 says to use only its queries, so they must match what step 4 asks for."""
    block = read(RULES).split("Useful read-only git queries:", 1)[1].split("```", 2)[1]
    patterns = [re.compile(p, re.I) for p in re.findall(r"grep -iE '([^']+)'", block)]
    wanted = [
        ".mcp.json", ".vscode/mcp.json", ".cursor/mcp.json", ".gemini/settings.json", ".codex/config.toml",
        ".github/copilot-instructions.md", ".github/instructions/api.instructions.md", "CLAUDE.md", "AGENTS.md",
        ".copilotignore", ".github/copilot-ignore", ".cursorignore", ".aiexclude", "sonar-project.properties",
        ".pre-commit-config.yaml", ".gitleaks.toml", ".secrets.baseline", ".snyk", ".trivyignore",
        ".github/dependabot.yml", "renovate.json", "CODEOWNERS", ".github/pull_request_template.md",
        ".github/workflows/ci.yml",
    ]
    for name in wanted:
        assert any(p.search(name) for p in patterns), name


def test_disclosure_query_counts_commits_not_lines():
    block = read(RULES).split("Useful read-only git queries:", 1)[1].split("```", 2)[1]
    log = next(line for line in block.splitlines() if " log " in line)
    assert "--grep=" in log and "--format='%h %s'" in log and "| grep" not in log
    # -n on a grepped log limits the matches, not the commits searched: take the window first.
    assert "rev-list -n 500 HEAD | git -C <path> log --stdin --no-walk" in log
    assert " log -n 500" not in log


def test_a_guardrail_whose_phases_have_passed_is_never_not_applicable():
    rules = read(RULES)
    assert "A guardrail whose phases all come **after** the current one is Not applicable for this phase" in rules
    assert "A guardrail whose phases all came **before** the current one still applies" in rules
    assert "never Not applicable" in rules
    assert "phases do not include" not in rules, "section 5 must not contradict section 6"
    # The quality checklist runs last, so it must not undo the rule.
    checklist = read(ROOT / "plugins" / "arckit-claude" / "references" / "quality-checklist.md")
    assert "whose phases exclude it is Not applicable" not in checklist
    command = read(COMMANDS / "uk-defra-ai-guardrails.md")
    assert "One whose phases have all passed is assessed against the evidence for the last phase it applied in" in command
    assert "do not include the current one is Not applicable" not in command


def test_rule_out_options_name_the_whole_characteristic():
    """Ticking a narrower option would drop GR-AI-04 for AI that decides public outcomes."""
    command = read(COMMANDS / "uk-defra-ai-guardrails.md")
    options = command.split("header `Rule out`", 1)[1].split("\n", 1)[0]
    assert "AI that the public interacts with, or that significantly influences a decision with a public effect" in options


def test_guardrails_questions_default_to_present():
    """A multi-select defaults to nothing ticked, so it must ask what can be ruled out."""
    text = read(COMMANDS / "uk-defra-ai-guardrails.md")
    assert "header `Applies`" not in text
    assert "header `Rule out`" in text and "header `Decisions`" in text
    assert "can the team rule out" in text


def test_doctrine_blocks_carry_the_labels_principles_compliance_reads():
    template = read(TEMPLATES / "uk-defra-principles-template.md")
    doctrine = template.split("## I. DDTS Doctrine", 1)[1].split("## II.", 1)[0]
    assert "### DDTS-[nn]: " in doctrine
    assert "**Principle Statement**:" in doctrine and "**Rationale**:" in doctrine
    compliance = read(ROOT / "plugins" / "arckit-claude" / "commands" / "principles-compliance.md")
    assert "**Principle Statement**:" in compliance and "**Rationale**:" in compliance


def test_map_only_adopts_nothing():
    text = read(COMMANDS / "uk-defra-principles.md")
    assert "Sections I and II are left out" in text
    assert "Skip steps 3 and 4 under Map only, whether chosen now or kept from the version being refreshed" in text
    # Map only is read from the Assumptions table, and a refresh adopts nothing unless asked to.
    assert "which its Assumptions table records in the `Principles` row" in text
    assert "stays Map only, adopting nothing, unless the arguments say `merge` or `replace`" in text
    template = read(OVERLAY / "templates" / "uk-defra-principles-template.md")
    placeholder = "[Under Map only, leave out sections I and II entirely, headings included, from here to section III.]"
    assert template.index(placeholder) < template.index("## I. DDTS Doctrine")
    assert "[ Section III keeps the organisation's own principles.]" in template
    # A Map only document must not credit the organisation's principles to Defra.
    assert "Map only: the principles in section III are the organisation's own" in template
    # extractPrinciples reads ### ORG-n. headings, so Map only principles reach principles-compliance.
    assert "`### ORG-[n]. [Name]`" in template


def test_design_review_rule_covers_old_locations_versions_and_vendors():
    rule = read(RULES).split("- **Design reviews.**", 1)[1].split("\n- **", 1)[0]
    for phrase in ("`reviews/` folder or at the project root", "newest version",
                   "the vendor the project selected or contracted", "Cite a review by its path"):
        assert phrase in rule, phrase
    for path in sorted(COMMANDS.glob("*.md")):
        text = read(path)
        if "-HLDR-*" in text:
            assert "section 5 of the rules file" in text.split("-HLDR-*", 1)[1].split("\n", 1)[0], path.name
