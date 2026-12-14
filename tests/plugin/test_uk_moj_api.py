"""/arckit:uk-moj-api quotes the MoJ's API guidance exactly and keeps its rules.

The command checks one API against three pages the overlay copies: the
Developer Portal's "API design standards" (moj-api.md), the interoperability
page's best practices (moj-principles.md) and the software engineering
standards' "Design standards" (moj-engineering.md). These tests hold the
template's item rows and quoted checks to those files, and the command to the
rules that matter most for an API: a credential in a query string is never
copied, and choosing either error format is never a gap.
"""
from __future__ import annotations

import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
OVERLAY = ROOT / "plugins" / "arckit-uk-moj"
REFS = OVERLAY / "references"
COMMAND = OVERLAY / "commands" / "uk-moj-api.md"
TEMPLATE = OVERLAY / "templates" / "uk-moj-api-template.md"
TEMPLATE_COPY = ROOT / ".arckit" / "templates" / "uk-moj-api-template.md"
GUIDE = ROOT / "docs" / "guides" / "uk-moj-api.md"
GUIDE_COPY = OVERLAY / "docs" / "guides" / "uk-moj-api.md"
EVAL = OVERLAY / "evals" / "moj-api-with-spec"
FIXTURE = OVERLAY / "evals" / "fixtures" / "api-spec"


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def frontmatter(path: Path) -> dict:
    return yaml.safe_load(read(path).split("---", 2)[1])


def item_headings() -> list[tuple[str, str]]:
    """Every item the command assesses, as (ID, heading), from the reference files."""
    api = re.findall(r"^#### (MOJ-API-\d\d): (.+)$", read(REFS / "moj-api.md"), re.M)
    interop = re.findall(r"^### (MOJ-INT-\d\d): (.+)$", read(REFS / "moj-principles.md"), re.M)
    design = re.findall(r"^### (MOJ-SWE-06): (.+)$", read(REFS / "moj-engineering.md"), re.M)
    return api + interop + design


def test_reference_files_hold_the_items_the_command_names():
    ids = [i for i, _ in item_headings()]
    assert ids == ([f"MOJ-API-0{n}" for n in range(1, 6)]
                   + [f"MOJ-INT-0{n}" for n in range(1, 7)]
                   + ["MOJ-SWE-06"])


def test_template_has_one_row_per_item_quoting_its_heading_exactly():
    template = read(TEMPLATE)
    for item, heading in item_headings():
        rows = re.findall(rf"^\| {item} \| (.+?) \|", template, re.M)
        assert rows == [heading], f"{item}: the template's row must quote {heading!r} exactly, once"


def test_template_quotes_the_pages_words_exactly():
    template = read(TEMPLATE)
    quotes = {
        "moj-api.md": [
            "All APIs should follow these core principles",
            "Use nouns for resource URLs: `/records`, not `/getRecords`",
            "Include the major version in the URL: `/v1/records`",
            "Document breaking changes clearly in the changelog",
            "Use cursor-based pagination for large datasets",
            "Use OAuth 2.0 with appropriate authorization for Ministry of Justice services",
            "Use API keys for simpler integrations",
            "Never pass credentials in query strings",
        ],
        "moj-principles.md": [
            "Version your APIs explicitly and maintain backwards compatibility within a major version",
            "Document using OpenAPI 3.x specifications maintained in version control alongside the code",
            "Avoid exposing internal implementation details through the API surface",
            "mutual TLS for service-to-service communication (where the sensitivity of the data warrants it)",
            "rate limiting and abuse detection as standard rather than optional hardening",
            "Supplier due diligence must include architecture review",
            "Kafka topics are asynchronous APIs",
        ],
        "moj-engineering.md": [
            "APIs should include clear specifications and versioning",
            "use OpenAPI/Swagger for documentation",
            "version APIs (e.g., /v1/users)",
        ],
    }
    for name, phrases in quotes.items():
        source = read(REFS / name)
        for phrase in phrases:
            assert phrase in source, f"{name} no longer says {phrase!r}"
            assert phrase in template, f"the template must quote {phrase!r}"


def test_error_format_difference_names_both_pages_and_is_never_a_gap():
    rules = read(REFS / "moj-assessment-rules.md")
    assert re.search(r"^\| Error responses \|.*errorCode.*RFC 9457", rules, re.M), "rules section 6 must hold the conflict"
    differ = read(TEMPLATE).split("## Where the pages differ", 1)[1].split("\n## ", 1)[0]
    assert "errorCode" in differ and "RFC 9457" in differ
    assert "Using either format is not a gap against the other page." in differ
    command = read(COMMAND)
    assert "Using either is never a gap against the other page" in command
    assert "Record the question for the guidance owners" in command


def test_query_string_credentials_fail_and_are_never_copied():
    command = read(COMMAND)
    assert "makes `MOJ-API-05` Not met, whatever else is in place" in command
    assert "never quote a value, even partly" in command
    assert "Never quote a key, token or password" in command
    assert "It never copies the value." in read(GUIDE)


def test_command_frontmatter_follows_the_overlay_pattern():
    meta = frontmatter(COMMAND)
    hosting = frontmatter(OVERLAY / "commands" / "uk-moj-hosting.md")
    assert meta["description"].startswith("[COMMUNITY]")
    assert meta["doc-type"] == "MOJAPI"
    assert meta["effort"] == "high"
    assert meta["keep-coding-instructions"] is True
    for flag in ("--api", "--repo", "--spec", "--include-sensitive"):
        assert flag in meta["argument-hint"]
    assert [h["command"] for h in meta["handoffs"]] == ["uk-moj-tda", "uk-moj-engineering", "adr", "secure", "diagram"]
    assert meta["allowed-tools"] == hosting["allowed-tools"]
    body = read(COMMAND)
    before = body.split("## Before you start", 1)[1].split("## Process", 1)[0]
    order = ["moj-assessment-rules.md", "moj-api.md", "moj-principles.md", "moj-engineering.md",
             "interview-pattern.md", "RENDERING.md"]
    positions = [before.index(name) for name in order]
    assert positions == sorted(positions), "the rules file comes first, then the references, then the shared guides"
    assert "generate-document-id.mjs <PROJECT_ID> MOJAPI" in body
    assert "**Common Checks** and the **MOJAPI** checks" in body


def test_copies_are_identical_and_name_the_command():
    template = read(TEMPLATE)
    assert template == read(TEMPLATE_COPY)
    assert read(GUIDE) == read(GUIDE_COPY)
    assert "**Generated by**: ArcKit `/arckit:uk-moj-api` command" in template
    assert "which the MoJ did not make or endorse" in template
    assert "needs review and approval by a named, suitably experienced person" in template


def test_eval_fixture_plants_what_the_graders_check():
    case = yaml.safe_load(read(EVAL / "case.yaml"))
    sources = [d["source"] for d in case["context"]["add_dirs"]]
    assert sources == ["../fixtures/visit-booking", "../fixtures/visit-booking-repo", "../fixtures/api-spec"]
    spec = yaml.safe_load(read(FIXTURE / "api" / "openapi.yaml"))
    assert spec["openapi"].startswith("3.0")
    assert "/visits" in spec["paths"] and spec["servers"][0]["url"].endswith("/v1")
    scheme = spec["components"]["securitySchemes"]["prisonsKey"]
    assert (scheme["type"], scheme["in"]) == ("apiKey", "query")
    params = {p["name"] for p in spec["paths"]["/visits"]["get"]["parameters"]}
    assert params == {"page", "per_page"}, "the list pages by offset, not by cursor"
    grader = read(EVAL / "graders" / "no-key-value.md")
    assert "match: not_contains" in grader
    planted = re.search(r"^pattern: (\S+)$", grader, re.M).group(1)
    assert f"?{scheme['name']}={planted}" in read(FIXTURE / "docs" / "kiosk-integration.md")


def test_output_is_numbered_in_audits_one_per_api():
    """A second API gets its own document instead of replacing the first."""
    import shutil
    import subprocess
    text = COMMAND.read_text(encoding="utf-8")
    assert "--next-num projects/{NNN}-<slug>/audits --relpath" in text
    assert "projects/{NNN}-<slug>/audits/ARC-{NNN}-MOJAPI-{NNN}-v{VERSION}.md" in text
    assert "--filename" not in text.split("Work out the Document ID")[1].split("Resolve the")[0]
    core = (ROOT / "plugins" / "arckit-claude" / "config" / "doc-types.mjs").read_text(encoding="utf-8")
    assert re.search(r"MULTI_INSTANCE_TYPES = new Set\(\[[^\]]*'MOJAPI'", core, re.S)
    assert "'MOJAPI': 'audits'" in core
    tda = (OVERLAY / "commands" / "uk-moj-tda.md").read_text(encoding="utf-8")
    assert "`audits/ARC-{PID}-MOJAPI-*`" in tda
    if shutil.which("node"):
        script = ROOT / "plugins" / "arckit-claude" / "scripts" / "generate-document-id.mjs"
        out = subprocess.run(["node", str(script), "001", "MOJAPI", "1.0", "--next-num",
                              str(ROOT / "nonexistent-test-dir" / "audits"), "--relpath"],
                             capture_output=True, text=True, check=True).stdout.strip()
        assert out == "audits/ARC-001-MOJAPI-001-v1.0.md"
