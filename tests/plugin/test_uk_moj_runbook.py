"""/arckit:uk-moj-runbook drafts a runbook in the MoJ's own format.

The MoJ's standard "Documenting how your service is supported" names sixteen
fields, seven mandatory and nine optional, and two rules a draft can break
without anyone noticing: a contact "must not be the email address or phone
number of an individual on your team", and the Last review date records a
person checking the runbook. These tests hold the command, its template, its
guide and its eval to the reference file the builder made from the MoJ's
page, so a change to the page's field names, or a template that fills in the
date, fails here.
"""
from __future__ import annotations

import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
OVERLAY = ROOT / "plugins" / "arckit-uk-moj"
REFERENCE = OVERLAY / "references" / "moj-runbooks.md"
COMMAND = OVERLAY / "commands" / "uk-moj-runbook.md"
TEMPLATE = OVERLAY / "templates" / "uk-moj-runbook-template.md"
TEMPLATE_COPY = ROOT / ".arckit" / "templates" / "uk-moj-runbook-template.md"
GUIDE = ROOT / "docs" / "guides" / "uk-moj-runbook.md"
GUIDE_COPY = OVERLAY / "docs" / "guides" / "uk-moj-runbook.md"
EVAL = OVERLAY / "evals" / "moj-runbook-from-docs"
FIXTURE = OVERLAY / "evals" / "fixtures" / "runbook-support"
PENDING_DATE = "[PENDING: the date a team member checks it]"


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def fields() -> list[tuple[str, str]]:
    """The sixteen (ID, name) pairs, in the page's order, as the reference labels them."""
    found = re.findall(r"^- \*\*(MOJ-RUN-\d\d) ([^*]+)\*\*:", read(REFERENCE), re.M)
    assert len(found) == 16, found
    return found


def plain(text: str) -> str:
    """The reference's text as a quote of it reads: links as their words, bold marks gone."""
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    return re.sub(r"\s+", " ", text.replace("**", ""))


def runbook_block() -> str:
    text = read(TEMPLATE)
    return text.split("<!-- RUNBOOK START -->", 1)[1].split("<!-- RUNBOOK END -->", 1)[0]


def test_the_runbook_holds_the_sixteen_fields_in_the_pages_order_and_words():
    block = runbook_block()
    mandatory, optional = block.split("#### Optional", 1)
    assert "#### Mandatory" in mandatory
    names = [name for _, name in fields()]
    assert re.findall(r"^##### (.+)$", mandatory, re.M) == names[:7]
    assert re.findall(r"^##### (.+)$", optional, re.M) == names[7:]
    # The numbers are ArcKit's, so the block the team publishes doesn't carry them.
    assert "MOJ-RUN-" not in block


def test_the_check_table_covers_every_field_and_says_which_are_mandatory():
    rows = re.findall(r"^\| (MOJ-RUN-\d\d) \| ([^|]+?) \| (Mandatory|Optional) \|", read(TEMPLATE), re.M)
    assert [(i, n) for i, n, _ in rows] == fields()
    assert [kind for *_, kind in rows] == ["Mandatory"] * 7 + ["Optional"] * 9


def test_every_quotation_of_the_standard_is_exact():
    source = plain(read(REFERENCE))
    for path in (COMMAND, TEMPLATE, GUIDE):
        body = read(path).split("\n---\n", 1)[1] if path == COMMAND else read(path)
        quotes = [plain(q) for q in re.findall(r'"([^"\n]*)"', body) if len(q) >= 20 and not q.startswith("None:")]
        assert quotes, path.name
        for quote in quotes:
            assert quote in source, f"{path.name}: {quote!r} is not the MoJ's text"


def test_the_last_review_date_is_left_for_a_person():
    assert re.search(r"^##### Last review date\n\n" + re.escape(PENDING_DATE) + "$", runbook_block(), re.M)
    command = read(COMMAND)
    assert PENDING_DATE in command
    assert "A draft by an AI tool is not that check" in command


def test_an_individuals_contact_is_never_copied():
    command = read(COMMAND)
    assert "must not be the email address or phone number of an individual on your team" in command
    assert "**never copy it**" in command
    assert "never the person's name" in command
    assert "[PENDING: a shared contact]" in command
    assert "Never invent a URL, hours or a contact." in command
    template = read(TEMPLATE)
    assert "| Field | Contact used | Kind | Individual contacts left out |" in template
    assert "less than 50 word" in command and "Description word count" in template


def test_the_command_hands_off_and_runs_the_overlays_scripts():
    meta = yaml.safe_load(read(COMMAND).split("---", 2)[1])
    hosting = yaml.safe_load(read(OVERLAY / "commands" / "uk-moj-hosting.md").split("---", 2)[1])
    assert meta["doc-type"] == "MOJRUN"
    assert meta["argument-hint"] == "<project ID or service> [--repo <local path>] [--include-sensitive]"
    assert meta["effort"] == "high" and meta["keep-coding-instructions"] is True
    assert [h["command"] for h in meta["handoffs"]] == ["operationalize", "uk-moj-operations", "uk-moj-hosting", "diagram"]
    assert meta["allowed-tools"] == hosting["allowed-tools"]


def test_the_copies_match_their_originals():
    assert read(TEMPLATE_COPY) == read(TEMPLATE)
    assert read(GUIDE_COPY) == read(GUIDE)


def test_the_eval_checks_the_contact_its_fixture_gives():
    pack = read(next(FIXTURE.rglob("ARC-001-OPS-v1.0.md")))
    negatives = []
    for grader in sorted((EVAL / "graders").glob("*.md")):
        meta = yaml.safe_load(read(grader).split("---", 2)[1])
        if meta.get("match") == "not_contains":
            negatives.append(meta["pattern"])
            # A negative check on text the fixture doesn't hold would pass for nothing.
            assert re.search(meta["pattern"], pack), grader.name
    assert len(negatives) == 3
    assert "visit-booking-support@example.org" in pack
