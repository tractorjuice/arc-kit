"""Every command that interviews the user follows references/interview-pattern.md.

The pattern is one message, prefilled, with (Recommended) defaults standing in
for answers. Ten commands used to carry a contradictory three-line boilerplate
("ask the most important question first", "maximum 2 rounds") beside a
"single call" instruction; this test keeps them on the shared contract.
"""

from __future__ import annotations

import re
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
PLUGIN = REPO_ROOT / "plugins" / "arckit-claude"
REFERENCE = PLUGIN / "references" / "interview-pattern.md"
POINTER = "${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md"
# Plugins outside the pattern, with the reason. Keep this short: an entry exempts a
# whole plugin.
NOT_ON_THE_PATTERN = {
    # Standalone tooling plugin (no core dependency, no shared references/): its
    # /arckit-fde:create site wizard asks one setup concern at a time by design.
    "arckit-fde",
    # The food safety overlay puts a pack's questions to the business: as many calls as there are
    # questions, and no default, because a default would be a statement about the business that
    # nobody made. Its three gathering commands name the tool for closed questions (#1135) and must
    # not point their reader at a reference that says to take the (Recommended) option when a
    # question goes unanswered. tests/plugin/test_uk_food_commands.py holds them to their own rules.
    "arckit-uk-food",
}
# Core and every community overlay that asks the user anything.
INTERVIEWING = sorted(
    p for p in REPO_ROOT.glob("plugins/arckit-*/commands/*.md")
    if p.parent.parent.name not in NOT_ON_THE_PATTERN and "AskUserQuestion" in p.read_text(encoding="utf-8")
)


def test_reference_exists_and_states_the_five_rules():
    text = REFERENCE.read_text(encoding="utf-8")
    for heading in ["## 1. Prefill before asking", "## 2. Ask everything in one call",
                    "## 3. A skipped question takes its default", "## 4. Non-interactive runs never block"]:
        assert heading in text, f"interview-pattern.md lost section {heading!r}"


def test_at_least_the_known_interviewing_commands_are_covered():
    names = {p.stem for p in INTERVIEWING}
    assert {"adr", "backlog", "diagram", "plan", "dfd", "roadmap", "dpia", "sow",
            "presentation", "sobc", "template-builder"} <= names


@pytest.mark.parametrize("path", INTERVIEWING, ids=lambda p: f"{p.parent.parent.name}/{p.stem}")
def test_interviewing_command_points_at_the_pattern(path):
    text = path.read_text(encoding="utf-8")
    assert POINTER in text, f"{path.name} asks questions but does not reference {POINTER}"


@pytest.mark.parametrize("path", INTERVIEWING, ids=lambda p: f"{p.parent.parent.name}/{p.stem}")
def test_no_multi_round_boilerplate(path):
    text = path.read_text(encoding="utf-8")
    assert not re.search(r"Maximum \d+ rounds", text), f"{path.name} still allows a second round"
    assert "Ask the most important question first" not in text, f"{path.name} still sequences questions"


@pytest.mark.parametrize("path", INTERVIEWING, ids=lambda p: f"{p.parent.parent.name}/{p.stem}")
def test_every_question_marks_its_default(path):
    """A single-select `**Question N**` block offers exactly one (Recommended) option, the default the
    pattern falls back to; a multi-select block marks at most one (none means an empty default)."""
    text = path.read_text(encoding="utf-8")
    blocks = re.split(r"\n\s*\*\*Question \d+\*\*", text)[1:]
    for i, block in enumerate(blocks, 1):
        block = block.split("\n\n**Question", 1)[0]
        block = re.split(r"\n\s*(?:Apply the user|##|\d+\. \*\*)", block)[0]
        multi = "multiSelect: true" in block.splitlines()[0]
        n = len(re.findall(r"\(Recommended\)", block))
        if multi:
            assert n <= 1, f"{path.name} Question {i}: a multi-select question marks at most one (Recommended), found {n}"
        else:
            assert n == 1, f"{path.name} Question {i}: expected exactly one (Recommended) option, found {n}"


def test_build_harness_defers_to_the_pattern():
    text = (PLUGIN / "skills" / "arckit-build" / "SKILL.md").read_text(encoding="utf-8")
    assert POINTER in text


ONBOARDING = PLUGIN / "skills" / "architecture-workflow" / "SKILL.md"


def test_onboarding_skill_asks_only_for_gaps():
    """/arckit:start's skill used to run a fixed interview: four questions one at a time, eight for
    complex projects, even when the request or the project already answered them (#1213). It now
    infers each planning fact and asks only about gaps and conflicts, in one call."""
    text = ONBOARDING.read_text(encoding="utf-8")
    # The converter expands ${CLAUDE_PLUGIN_ROOT} in copied skills per target (rewrite_skill_plugin_root),
    # so the pointer is the same one every command uses.
    assert POINTER in text, "architecture-workflow must follow the interview pattern"
    assert "a **single AskUserQuestion call**" in text
    assert "(Recommended)" in text and "takes its default" in text
    for fixed in [r"one at a time", r"\b(?:\d|three|four|eight)(?:-\d)? questions", r"Adaptive depth",
                  r"\*\*Q(?:uestion )?\d+\b", r"Deep Questions"]:
        assert not re.search(fixed, text, re.I), f"architecture-workflow brought back a fixed interview: {fixed!r}"
    # The facts it plans from, each with a default, and the rules that keep it a planning skill.
    for fact in ["Jurisdiction and sector", "Project type", "Stage", "Goal or decision at hand", "Timeline"]:
        assert f"| **{fact}** |" in text, f"planning fact {fact!r} missing from the table"
    assert "<HARD-GATE>" in text and "Do NOT run any `/arckit:*` commands" in text
    assert "Skip finished work" in text and "prerequisite" in text
    # Stage is settled by the artefacts or the request, never asked.
    assert "Never asked" in next(line for line in text.splitlines() if line.startswith("| **Stage**"))
    assert "`Stage`" not in text
    # Only single-instance artefacts mark a command as done; numbered documents and gate reviews recur.
    assert "single-instance" in text and "MULTI_INSTANCE_TYPES" in text
    for review in ["/arckit:hld-review", "/arckit:dld-review", "/arckit:service-assessment"]:
        assert review in text, f"{review} must stay in the plan while its gate is ahead"
    # The governance framework is a user option for every repository: a fallback behind the artefacts,
    # as computeComplianceReadiness treats it, never a source that outranks them.
    row = next(line for line in text.splitlines() if line.startswith("| **Jurisdiction and sector**"))
    assert row.index("existing artefacts") < row.index("governance framework")
    assert "only when no artefact engages a regime" in row
    for path in ["standard-path.md", "uk-gov-path.md", "defence-path.md", "ai-ml-path.md", "data-path.md"]:
        assert f"(references/{path})" in text and (ONBOARDING.parent / "references" / path).is_file()
    description = re.search(r'^description: "(.*)"$', text, re.M).group(1)
    assert len(description) <= 1536 and "Not needed when" in description


def test_start_does_not_promise_skipped_questions_only():
    text = (PLUGIN / "commands" / "start.md").read_text(encoding="utf-8")
    assert "may let you skip some questions" not in text
    assert POINTER in text
