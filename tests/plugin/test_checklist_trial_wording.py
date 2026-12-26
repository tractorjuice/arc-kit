"""Issue #1216: the trial rewrite of the checklist wording in requirements, sobc and the
shared quality-checklist preamble.

The rewrite drops emphasis and repetition. These tests hold the parts that are rules, not
wording: every completion criterion and gate the old text carried must still be there, the
retry after a failed check is bounded, and the checks a hook enforces are named as such.
"""

from __future__ import annotations

import re
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
CORE = REPO_ROOT / "plugins" / "arckit-claude"
REQ = CORE / "commands" / "requirements.md"
SOBC = CORE / "commands" / "sobc.md"
CHECKLIST = CORE / "references" / "quality-checklist.md"


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def preamble() -> str:
    text = read(CHECKLIST)
    return text[: text.index("## Per-Type Checks")]


def test_checklist_bounds_the_retry():
    text = preamble()
    assert "check once more" in text
    assert "name each failing check in your closing summary" in text
    assert "Don't loop" in text


def test_checklist_separates_hook_rules_from_its_own():
    text = preamble()
    assert "The Common Checks are mechanical" in text
    assert "The Per-Type Checks need judgement" in text
    for rule in ("bad filename", "unregistered doc-type code", "protected file", "secret",
                 "Build Provenance"):
        assert rule in text, f"preamble no longer names the hook-enforced rule: {rule}"
    # Non-Claude runtimes without hooks must still be told to check these themselves.
    assert "Where no hook runs" in text


def test_checklist_still_lists_ten_common_checks():
    common = preamble().split("## Common Checks", 1)[1]
    assert re.findall(r"^(\d+)\. \*\*", common, re.M) == [str(n) for n in range(1, 11)]


@pytest.mark.parametrize("path,code", [(REQ, "REQ"), (SOBC, "SOBC")])
def test_command_checks_then_reports_what_still_fails(path, code):
    text = read(path)
    assert f"the **{code}** per-type checks" in text
    assert "**Done when**" in text
    assert "**Checks still failing**" in text
    assert not re.search(r"\*\*CRITICAL\b", text), "emphasis heading came back"


def test_requirements_keeps_its_completion_criteria():
    text = read(REQ)
    for item in ("Unique ID", "Clear requirement statement", "Acceptance criteria (testable)",
                 "Priority (MoSCoW", "Rationale"):
        assert item in text
    assert 'every conflict found in step 8 is in "Requirement Conflicts & Resolutions"' in text
    # The old body asked for sections "even if some are TBD", which the checklist forbids.
    assert "even if some are TBD" not in text


def test_sobc_keeps_its_gates():
    text = read(SOBC)
    stop = "SOBC requires stakeholder analysis to link benefits to stakeholder goals"
    assert text.count(stop) == 1, "the missing-stakeholders stop should be stated once"
    assert "Every benefit in the SOBC must trace to a stakeholder goal" in text
    assert "Awarded value is not actual spend: never use it as the costed figure" in text
    assert "never write an `ARC-{PROJECT_ID}-OBC-*` or `ARC-{PROJECT_ID}-FBC-*` file" in text
    assert "including BAU and any option you recommend rejecting" in text
    # One summary format, not two.
    assert "## Output Format" not in text
