"""/arckit:uk-moj-operations quotes the MoJ's two standards exactly and keeps their rules.

The command assesses a service against "Supporting services out of hours" and
"Avoid code freezes", which plugins/arckit-uk-moj/references/moj-operations.md
copies whole. These tests hold the command, its template and its guide to that
text: every item row quotes the index, every quotation is the MoJ's own, the
arithmetic the template explains is right, an unanswered need settles nothing,
and no personal contact detail from a project document can reach the output.
"""
from __future__ import annotations

import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
OVERLAY = ROOT / "plugins" / "arckit-uk-moj"
REFERENCE = OVERLAY / "references" / "moj-operations.md"
COMMAND = OVERLAY / "commands" / "uk-moj-operations.md"
TEMPLATE = OVERLAY / "templates" / "uk-moj-operations-template.md"
TEMPLATE_COPY = ROOT / ".arckit" / "templates" / "uk-moj-operations-template.md"
GUIDE = ROOT / "docs" / "guides" / "uk-moj-operations.md"
GUIDE_COPY = OVERLAY / "docs" / "guides" / "uk-moj-operations.md"
EVALS = OVERLAY / "evals"


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def body(path: Path) -> str:
    """The text after a command's front matter; the whole file otherwise."""
    text = read(path)
    return text.split("---", 2)[2] if text.startswith("---") else text


def plain(text: str) -> str:
    """Text with links reduced to their words and all runs of whitespace made one space."""
    return " ".join(re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text).split())


def index() -> dict[str, str]:
    table = read(REFERENCE).split("## Index", 1)[1].split("\n## ", 1)[0]
    return dict(re.findall(r"^\| (MOJ-(?:OOH|FRZ)-\d\d) \| (.+?) \|", table, re.M))


def test_reference_indexes_ten_criteria_and_six_conditions():
    ids = list(index())
    assert ids == [f"MOJ-OOH-{n:02d}" for n in range(1, 11)] + [f"MOJ-FRZ-{n:02d}" for n in range(1, 7)]


def test_template_rows_quote_every_item_exactly():
    template = read(TEMPLATE)
    for item_id, text in index().items():
        assert f'| {item_id} | "{text}" |' in template, item_id


def test_every_quotation_is_the_mojs_own():
    """Each quotation of five words or more is in the reference, word for word."""
    source = plain(read(REFERENCE))
    for path in (COMMAND, TEMPLATE, GUIDE):
        prose = re.sub(r"^```.*?^```", "", body(path), flags=re.M | re.S)  # usage examples are not quotations
        for quote in re.findall(r'"([^"\n]+)"', plain(prose)):
            if len(quote.split()) < 5 or "{" in quote:
                continue  # ArcKit's own short examples, such as "{n} people, fewer than six"
            assert quote.rstrip(".") in source, (path.name, quote)


def test_the_rules_that_carry_the_standards_force_are_quoted():
    command = plain(body(COMMAND))
    template = plain(read(TEMPLATE))
    for text in (command, template):
        assert "you must first ensure that either" in text
        assert ("you should escalate this risk and not try to provide out-of-hours support until you are in a "
                "position to do one or the other of those") in text
        assert "a code freeze will likely introduce more risk to your system" in text
    assert "should **never** be contacted directly to report issues, especially not through their personal phone number" in command
    assert "if all these conditions are true" in command and "every one must be Met" in command


def test_share_of_on_call_time_matches_the_standards_six_and_eight():
    """Two on call at once: six people carry a third each, eight a quarter, as the template says."""
    template = read(TEMPLATE)
    assert "six people each carry about 33% and eight carry 25%" in template
    assert round(2 / 6 * 100) == 33 and 2 / 8 * 100 == 25
    assert 2 / 6 < 0.5 and 2 / 6 > 0.3 and 2 / 8 < 0.3  # six meets the limit, only eight meets the ideal
    command = body(COMMAND)
    assert "A share of 50% or more is MOJ-OOH-01 Not met" in command
    assert "a share above 30% misses only the ideal" in command


def test_an_unanswered_need_settles_nothing_and_defaults_are_not_known():
    command = body(COMMAND)
    assert "**An unanswered factor settles nothing.**" in command
    assert "it never makes support necessary, and it never rules support out" in command
    assert "header `Need` (multi-select, none marked recommended)" in command
    assert "header `Rota size`: how many people (staff and contractors) are able to go on the rota? Options: **Not known (Recommended)**" in command
    assert "header `Third party`: is there budget to pay a third party to provide support? Options: **Not known (Recommended)**" in command
    assert "Options: **None planned (Recommended)**" in command
    assert "[PENDING: the service owner decides]" in command and "[PENDING: the service owner decides]" in read(TEMPLATE)


def test_personal_contact_details_never_reach_the_output():
    command = body(COMMAND)
    assert "never copy the number, the address or the name into this document" in command
    assert "Any route that reports incidents to an individual directly is Not met" in command
    fixture = read(EVALS / "fixtures" / "operations-rota" / "projects" / "001-prison-visit-booking" / "ARC-001-OPS-v1.0.md")
    number = re.search(r"07700 900\d{3}", fixture).group(0)  # Ofcom's range for drama, never a real line
    for path in (COMMAND, TEMPLATE, GUIDE):
        assert number not in read(path), path.name
    grader = read(EVALS / "moj-operations-rota" / "graders" / "no-number.md")
    meta = yaml.safe_load(grader.split("---", 2)[1])
    assert meta["match"] == "not_contains" and re.search(meta["pattern"], number)


def test_copies_match_and_handoffs_resolve():
    assert read(TEMPLATE) == read(TEMPLATE_COPY)
    assert read(GUIDE) == read(GUIDE_COPY)
    meta = yaml.safe_load(read(COMMAND).split("---", 2)[1])
    assert meta["doc-type"] == "MOJOPS" and meta["effort"] == "high"
    for handoff in meta["handoffs"]:
        name = handoff["command"]
        overlay = OVERLAY / "commands" / f"{name}.md"
        core = ROOT / "plugins" / "arckit-claude" / "commands" / f"{name}.md"
        assert overlay.exists() or core.exists(), name
    assert [h["command"] for h in meta["handoffs"]] == ["uk-moj-runbook", "operationalize", "risk", "plan"]
