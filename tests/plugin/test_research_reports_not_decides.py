"""/arckit:research reports evidence; other commands decide.

/arckit:wardley decides how to source each capability, from how evolved it is.
/arckit:sobc appraises value for money, /arckit:evaluate and /arckit:score score
suppliers, and /arckit:adr records the decision. These checks stop research
growing a score, ranking or verdict again, and keep the fixes it still needs:
coverage measured per category, and supplier price documents read safely.
"""

import re
from pathlib import Path

PLUGIN = Path(__file__).resolve().parents[2] / "plugins" / "arckit-claude"
COMMAND = (PLUGIN / "commands" / "research.md").read_text(encoding="utf-8")
WRITER = (PLUGIN / "agents" / "arckit-research-writer.md").read_text(encoding="utf-8")
MONOLITH = (PLUGIN / "agents" / "arckit-research.md").read_text(encoding="utf-8")
TEMPLATE = (PLUGIN / "templates" / "research-findings-template.md").read_text(encoding="utf-8")


def step(label):
    match = re.search(rf"^### Step {label}:.*?(?=^### Step |^## )", COMMAND, flags=re.M | re.S)
    assert match, f"Step {label} not found"
    return match.group(0)


def test_no_research_rubric_remains():
    assert not list((PLUGIN / "schemas" / "scoring-rubrics").glob("research-*.yaml"))
    assert "scoring-rubrics" not in COMMAND


def test_command_reports_and_does_not_decide():
    assert "Report, don't decide" in COMMAND
    for owner in ("/arckit:wardley", "/arckit:sobc", "/arckit:evaluate"):
        assert owner in COMMAND
    headings = re.findall(r"^### Step [0-9a-z]+: (.+)$", COMMAND, flags=re.M)
    assert not [h for h in headings if re.search(r"score|decide|verdict|rank", h, re.I)], headings
    assert "recommendation" not in step(11)
    assert "total_score" not in COMMAND


def test_coverage_is_measured_against_each_category():
    assert "required_capabilities" in step(4)
    assert "category's `required_capabilities`" in step(7)


def test_market_evidence_is_for_wardley_and_places_nothing():
    evidence = step(8)
    assert "/arckit:wardley" in evidence
    assert "don't turn them into a stage or a verdict" in evidence


def test_price_step_passes_numeric_ids_and_keeps_documents_from_the_orchestrator():
    frontmatter = COMMAND.split("---", 2)[1]
    assert "scripts/fetch-gcloud-prices.mjs" in frontmatter
    recovery = step("7a")
    assert "numeric service IDs only" in recovery
    assert "Never open those files yourself" in recovery
    assert ".arckit/cache/gcloud-prices/{P}" in recovery
    assert "passes only the failed IDs" in recovery
    assert "price_documents" in (PLUGIN / "agents" / "arckit-research-reader.md").read_text(encoding="utf-8")


def test_writer_template_and_monolith_carry_no_verdict():
    assert '"recommendation"' not in WRITER
    assert "score_breakdown" not in WRITER
    for heading in ("Build vs Buy Recommendation", "Top Recommended Vendors", "Vendor Shortlist", "Preferred Option"):
        assert heading not in TEMPLATE, heading
    assert "Report, don't decide" in MONOLITH
    assert "Build vs Buy Analysis" not in MONOLITH


def test_research_still_spawns_tech_notes_and_vendor_profiles():
    produce = COMMAND.split("## What you produce", 1)[1].split("## Process", 1)[0]
    assert "**Tech-notes**" in produce and "**Vendor profiles**" in produce
    assert "tech-notes/{topic-slug}.md" in step(11)
    assert "### Step C: Spawn one tech-note per significant technology finding" in WRITER
    assert "tech-note-template.md" in WRITER
    assert "**Tech Notes:**" in MONOLITH and "tech-note-template.md" in MONOLITH


def test_measurement_runs_the_bundled_calculator_on_validated_options():
    """#1212: coverage and costs come from research-measure.mjs, not hand arithmetic."""
    import yaml

    front = yaml.safe_load(COMMAND.split("---", 2)[1])
    assert "scripts/research-measure.mjs" in front["runtime-assets"]
    assert "Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/research-measure.mjs *)" in front["allowed-tools"]
    assert "directly in this conversation" not in COMMAND
    measure = step(7)
    assert "research-measure.mjs" in measure
    assert "never under `projects/`" in measure
    assert "never 0" in measure
    assert "price_records" in step("7a")
    assert "research-measure.mjs" in MONOLITH
    assert "[NOT KNOWN]" in WRITER


def test_calculator_input_stays_in_the_working_directory_with_a_hand_fallback():
    """The input is written where a headless run may write, and a run that can't
    use the calculator still finishes, saying the figures weren't machine-checked."""
    measure = step(7)
    assert ".arckit/tmp/research-measure-{P}-" in measure
    assert "OS temp directory" not in COMMAND
    assert "measurement_note" in measure and "not machine-checked" in measure
    assert "Exit 3" in measure and "Don't run it again" in measure
    assert "--clean" in COMMAND
    assert "measurement_note" in step(11)
    assert ".arckit/tmp/" in MONOLITH and "OS temp directory" not in MONOLITH
    assert "`measurement_note`" in WRITER
