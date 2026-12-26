"""A statement that rests only on an unverified source is marked and reported (#1229).

An audit found requirements whose only source was an AI-made meeting transcript that named the wrong datastore and
invented tools. Nothing in the documents told a reader. The citation instructions now define unverified Type values
for the Document Register and a `**Needs confirmation**` line for a statement cited only to such sources;
/arckit:requirements and /arckit:stakeholders apply them, and /arckit:analyze lists what still rests on them.
It is a report, not a gate: no hook reads these marks.
"""

from __future__ import annotations

from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
CORE = REPO / "plugins" / "arckit-claude"
CITATIONS = CORE / "references" / "citation-instructions.md"
COMMANDS = CORE / "commands"
TYPES = ["Transcript (AI-generated, unverified)", "Summary (AI-generated, unverified)",
         "Meeting notes (unconfirmed)", "{Type} (unverified)"]
MARK = "`**Needs confirmation**: cited only to unverified sources. Confirm with: {stakeholder role}.`"
POINTER = "${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md"


def section(text: str) -> str:
    start = text.index("### Unverified Sources")
    return text[start:text.index("\n### ", start + 1)]


def test_the_citation_instructions_define_the_types_and_the_mark():
    text = section(CITATIONS.read_text(encoding="utf-8"))
    for value in TYPES:
        assert f"| `{value}` |" in text, value
    assert "contains `unverified` or `unconfirmed`" in text
    assert MARK in text
    assert "never a person" in text
    assert "no check blocks the write" in text
    # Confirmation is explicit: a plain Type written before #1229 is not read as confirmed.
    assert "`Transcript (confirmed)`, `Meeting notes (confirmed)`" in text
    assert "gives the source a Type ending `(confirmed)`, keep it" in text
    assert "any other Type is suggested again when a cue is there" in text


def test_every_plugin_carries_the_same_citation_instructions():
    """A shared asset: sync-shared-assets.py copies it into every overlay that ships references/."""
    expected = CITATIONS.read_bytes()
    copies = [p for p in REPO.glob("plugins/arckit-*/references/citation-instructions.md") if p != CITATIONS]
    assert copies
    stale = [str(p.relative_to(REPO)) for p in copies if p.read_bytes() != expected]
    assert not stale, "run python3 scripts/sync-shared-assets.py: " + ", ".join(stale)


@pytest.mark.parametrize("name, what", [("requirements", "requirement"), ("stakeholders", "driver, goal or decision"),
                                        ("risk", "risk")])
def test_the_gathering_commands_mark_sources_and_statements(name, what):
    text = (COMMANDS / f"{name}.md").read_text(encoding="utf-8")
    assert 'citation instructions, "Unverified Sources"' in text
    assert f"add the `**Needs confirmation**` line to each {what} cited only to such sources" in text
    # The user confirms a suggested mark in one call; with nobody to answer, the suggestion stands.
    assert "use the AskUserQuestion tool to ask, in one call, one question per such source" in text
    assert '"{suggested Type} (Recommended)" or "Confirmed"' in text and POINTER in text
    assert "Unverified (Recommended)" not in text
    # A confirmation survives a re-run: the cue is still there, so the previous Register must win.
    assert "which you write as the Type with `(confirmed)`" in text
    assert "With no answer, keep the suggestion and list it as an assumption." in text


# Commands that already ask questions confirm the mark with one more question in that same call.
WITH_OWN_CALL = [("adr", "decision or decision driver", "step 2b", "### 2b."),
                 ("sobc", "driver or benefit", "step 5", "5. **Interactive Configuration**"),
                 ("dpia", "privacy risk", "Step 1b", "### Step 1b")]


@pytest.mark.parametrize("name, what, step, heading", WITH_OWN_CALL)
def test_commands_with_a_question_call_confirm_the_mark_in_it(name, what, step, heading):
    text = (COMMANDS / f"{name}.md").read_text(encoding="utf-8")
    assert 'citation instructions, "Unverified Sources"' in text
    assert f"add the `**Needs confirmation**` line to each {what} cited only to such sources" in text
    assert f"Confirm each mark you suggested from a cue with the `Source` question in {step}." in text
    # The question sits in the command's existing one call, which the interview pattern caps at four.
    call = text[text.index(heading):]
    call = call[:call.index("Apply the user's selections")]
    assert "header: `Source`" in call and "(four questions in all)" in call
    assert "- **{suggested Type} (Recommended)**: nobody has checked it" in call
    assert "which you write as the Type with `(confirmed)`" in call
    assert POINTER in text and "Unverified (Recommended)" not in text


@pytest.mark.parametrize("name, line", [
    ("risk", '"[N] risks need confirmation (cited only to unverified sources)", each with the role to confirm it'),
    ("adr", "   ### Needs Confirmation (omit if none)\n   - {Decision or driver}: cited only to unverified sources."),
    ("sobc", "**Needs Confirmation**: [N] drivers and benefits cited only to unverified sources"),
    ("dpia", "**Needs Confirmation**: {N} risks cited only to unverified sources"),
])
def test_the_summary_counts_what_needs_confirmation(name, line):
    text = (COMMANDS / f"{name}.md").read_text(encoding="utf-8")
    assert line in text
    assert "each source mark that stood without an answer" in text


# Match a confirmed source on its file: Doc IDs are per document, and a new version may reuse one.
MATCH = ("where a row's Type ends `(confirmed)`, keep that Type for the same file "
         "(match Filename and Source Location, never Doc ID)")


@pytest.mark.parametrize("name, code", [("requirements", "REQ"), ("stakeholders", "STKE"), ("risk", "RISK"),
                                        ("sobc", "SOBC")])
def test_a_confirmation_is_read_before_the_question(name, code):
    """Version detection runs after the question call, so the bullet must read the last Register itself.

    The project is known by then: requirements and stakeholders identify it in step 1, risk and sobc take it
    from the project context."""
    text = (COMMANDS / f"{name}.md").read_text(encoding="utf-8")
    bullet = text[text.index("**Unverified sources**"):]
    bullet = bullet[:bullet.index("\n")]
    assert (f"Before suggesting marks, read the Document Register of the latest "
            f"`projects/{{project-dir}}/ARC-{{PROJECT_ID}}-{code}-v*.md`, if one exists: {MATCH}") in bullet
    assert "previous version's Document Register" not in text


@pytest.mark.parametrize("name, identify, call, register", [
    ("adr", "### 2. **Identify the target project**", "### 2b. **Interactive Configuration**",
     "every `projects/{project-dir}/decisions/ARC-{PROJECT_ID}-ADR-*.md`"),
    ("dpia", "### Step 1: Identify or Create Project", "### Step 1b: Interactive Configuration",
     "the latest `projects/{project-dir}/ARC-{PROJECT_ID}-DPIA-v*.md`, if one exists"),
])
def test_the_register_is_read_after_the_project_is_known(name, identify, call, register):
    """ADRs are one file per decision, so every ADR's Register counts; and PROJECT_ID must be set first."""
    text = (COMMANDS / f"{name}.md").read_text(encoding="utf-8")
    read = text.index(f"First read the Document Register of {register}: {MATCH}")
    assert text.index(identify) < text.index(call) < read < text.index("AskUserQuestion", read)
    assert "previous version's Document Register" not in text and "Before step 1c" not in text


def test_dpia_skips_questions_one_at_a_time():
    """A scope in the arguments must not skip the whole call, or the Source question is never asked."""
    text = (COMMANDS / "dpia.md").read_text(encoding="utf-8")
    assert "Skip if the user has already specified scope in their arguments" not in text
    assert "**Skip any question the user has already answered in their arguments** (a scope there settles Question 1 only)." in text


def test_analyze_resolves_each_marker_against_its_own_register():
    """Doc IDs are set per document: `MN` can be unconfirmed in an ADR and signed off in the REQ."""
    text = (COMMANDS / "analyze.md").read_text(encoding="utf-8")
    step2 = text[text.index("### 2. Load Artifacts"):text.index("### 3. Build Semantic Models")]
    assert "(if it has one), kept per artefact and read from the newest version of each document only (for ADRs, of each ADR number):" in step2
    assert "Never pool Doc IDs across artefacts." in step2
    passage = text[text.index("#### L. Unverified Sources"):text.index("### 5. Severity Assignment")]
    assert "Take each artefact's unverified Doc IDs from Step 2" in passage
    assert "Grep each artefact for its own Register rows" in passage  # hook mode
    assert "the inline markers of its own unverified Doc IDs only" in passage
    assert "against the same artefact's Register" in passage
    # An older version's unverified rows would be reported next to the current version's confirmed ones.
    assert "In either mode use only the newest version of each document (for ADRs, of each ADR number)." in passage
    row = next(line for line in text.splitlines() if line.startswith("| L. Unverified Sources |"))
    assert "then that same artefact for each of its own Doc IDs' markers" in row


def test_the_reference_counts_benefits():
    """/arckit:sobc marks benefits, so the reference's list of statements has to name them."""
    text = section(CITATIONS.read_text(encoding="utf-8"))
    assert "requirement, decision, driver, goal, benefit or risk" in text


def test_analyze_lists_statements_resting_only_on_unverified_sources():
    text = (COMMANDS / "analyze.md").read_text(encoding="utf-8")
    assert "#### L. Unverified Sources" in text
    # Hook mode forbids whole-file reads, so pass L finds unmarked statements through the Doc IDs' markers.
    # An escaped, anchored pattern: a bare `[TR-C` is a broken regex and would also match `XTR-C1`.
    assert "`\\[{DocID}-C[0-9]+\\]`" in text and "`\\[TR-C[0-9]+\\]`" in text
    assert "`[TR-C`" not in text
    # Hook mode skips Step 2, so pass L says where the Doc IDs come from there.
    passage = text[text.index("#### L. Unverified Sources"):text.index("### 5. Severity Assignment")]
    assert "in hook mode, which skips Step 2, get them with Rule 2's targeted read" in passage
    assert "one citation to a verified source clears it" in text
    step2 = text[text.index("### 2. Load Artifacts"):text.index("### 3. Build Semantic Models")]
    assert "Document Register rows whose **Type** contains `unverified` or `unconfirmed`" in step2
    assert '"Unverified Sources"' in text and "`unverified` or `unconfirmed`" in text
    assert "Order MUST_HAVE requirements first." in text
    assert "## Unverified Sources (omit if none)" in text
    assert "- MUST_HAVE requirement cited only to unverified sources" in text
    # ADRs and DPIAs are marked too, but Step 2 loads neither unless told to.
    assert "and of each `decisions/ARC-*-ADR-*.md` and `ARC-*-DPIA-*.md`" in step2
    assert "requirement, decision, driver, goal, benefit or risk left" in passage


@pytest.mark.parametrize("root", [CORE / "templates", REPO / ".arckit" / "templates"])
@pytest.mark.parametrize("template", ["requirements-template.md", "stakeholder-drivers-template.md",
                                      "risk-register-template.md", "adr-template.md", "sobc-template.md",
                                      "dpia-template.md"])
def test_the_templates_name_the_convention(root, template):
    text = (root / template).read_text(encoding="utf-8")
    refs = text[text.index("## External References"):text.index("### Document Register")]
    assert "**Needs confirmation**" in refs and "unverified Type" in refs


def test_no_hook_enforces_it():
    """Report only, by decision on #1229: a hook that blocked these writes would need its own issue."""
    for hook in (CORE / "hooks").glob("*.mjs"):
        assert "Needs confirmation" not in hook.read_text(encoding="utf-8"), hook.name


@pytest.mark.parametrize("root", [CORE / "templates", REPO / ".arckit" / "templates"])
def test_the_analysis_template_has_the_section(root):
    text = (root / "analysis-report-template.md").read_text(encoding="utf-8")
    assert "## Unverified Sources (omit if none)" in text
    assert "| ID | Priority | Statement | Unverified sources | Confirm with | Marked |" in text
