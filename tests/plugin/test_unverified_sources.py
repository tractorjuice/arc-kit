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


@pytest.mark.parametrize("name, what", [("requirements", "requirement"), ("stakeholders", "driver, goal or decision")])
def test_the_gathering_commands_mark_sources_and_statements(name, what):
    text = (COMMANDS / f"{name}.md").read_text(encoding="utf-8")
    assert 'citation instructions, "Unverified Sources"' in text
    assert f"add the `**Needs confirmation**` line to each {what} cited only to such sources" in text
    # The user confirms a suggested mark in one call; with nobody to answer, the suggestion stands.
    assert "use the AskUserQuestion tool to ask, in one call, one question per such source" in text
    assert '"{suggested Type} (Recommended)" or "Confirmed"' in text and POINTER in text
    assert "Unverified (Recommended)" not in text
    # A confirmation survives a re-run: the cue is still there, so the previous Register must win.
    assert "Keep a Type ending `(confirmed)` in the previous version's Document Register" in text
    assert "which you write as the Type with `(confirmed)`" in text
    assert "With no answer, keep the suggestion and list it as an assumption." in text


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


@pytest.mark.parametrize("root", [CORE / "templates", REPO / ".arckit" / "templates"])
@pytest.mark.parametrize("template", ["requirements-template.md", "stakeholder-drivers-template.md"])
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
