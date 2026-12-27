"""The gov-repo and cloud research commands run a bundled calculator, not hand arithmetic.

/arckit:gov-code-search, /arckit:gov-landscape and the three cloud research
commands used to dedupe, score, gate and cost "directly in this conversation",
with helper scripts banned. They now run gov-repo-measure.mjs or
cloud-research-measure.mjs on the validated reader payloads (follow-up to
#1212, as /arckit:research does with research-measure.mjs).
"""

from pathlib import Path

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[2]
CORE = ROOT / "plugins/arckit-claude"

GOV = {
    "gov-code-search": "gov-code-search-generic",
    "gov-landscape": "gov-landscape-generic",
}
CLOUD = ["aws-research", "azure-research", "gcp-research"]
CASES = [(name, "gov-repo-measure", [f"schemas/scoring-rubrics/{rubric}.yaml"], "gov-repo-handoff") for name, rubric in GOV.items()] + [
    (name, "cloud-research-measure",
     ["schemas/scoring-rubrics/cloud-research-generic.yaml", "schemas/scoring-rubrics/cloud-research-uk-gov.yaml"],
     "cloud-research-handoff")
    for name in CLOUD
]


def read(rel: str) -> str:
    return (CORE / rel).read_text(encoding="utf-8")


@pytest.mark.parametrize("name,script,rubrics,schema", CASES, ids=[c[0] for c in CASES])
def test_command_runs_the_bundled_calculator(name, script, rubrics, schema):
    text = read(f"commands/{name}.md")
    front = yaml.safe_load(text.split("---", 2)[1])
    assert set(front["runtime-assets"]) == {
        f"scripts/{script}.mjs", "scripts/measure-rubric.mjs", "scripts/validate-handoff.mjs",
        f"schemas/{schema}.schema.json", *rubrics,
    }
    assert f"Bash(node ${{CLAUDE_PLUGIN_ROOT}}/scripts/{script}.mjs *)" in front["allowed-tools"]
    assert f'Bash(node "${{CLAUDE_PLUGIN_ROOT}}/scripts/{script}.mjs" *)' in front["allowed-tools"]
    for banned in ("directly in this conversation", "no helper script", "No ad-hoc helper scripts"):
        assert banned not in text, f"{name} still says {banned!r}"
    assert "Bundled calculator, no scripts of your own." in text
    assert f".arckit/tmp/{script}-" in text and "never under `projects/`" in text
    assert "measurement_note" in text and "not machine-checked" in text
    assert "Exit 3" in text and "don't run it again" in text
    assert f"{script}.mjs\" --clean" in text
    assert "kind: \"payload\"" in text and "never edit it" in text


@pytest.mark.parametrize("name,script,rubrics,schema", CASES, ids=[c[0] for c in CASES])
def test_monolith_runs_the_same_calculator(name, script, rubrics, schema):
    """Non-Claude targets get the monolith in place of the command body."""
    text = read(f"agents/arckit-{name}.md")
    assert f"scripts/{script}.mjs" in text
    assert f".arckit/tmp/{script}-" in text
    assert "not machine-checked" in text


def test_writers_render_unknowns_and_the_hand_note():
    cloud = read("agents/arckit-cloud-research-writer.md")
    assert "[NOT KNOWN]" in cloud and "[NOT CHECKED]" in cloud and "never 0" in cloud
    for writer in ("cloud-research", "gov-code-search", "gov-landscape"):
        assert "`measurement_note`" in read(f"agents/arckit-{writer}-writer.md"), writer
    assert "exposure_breadth" in read("agents/arckit-gov-landscape-writer.md")


def test_the_no_region_status_is_rendered_as_not_checked():
    """A gate with no required region must never be read as available."""
    status = "no-regions-required"
    assert f"'{status}'" in read("scripts/cloud-research-measure.mjs")
    writer = read("agents/arckit-cloud-research-writer.md")
    assert f'`status: "{status}"`' in writer and "never \"available\"" in writer
    for provider in ("aws", "azure", "gcp"):
        assert f"`{status}`" in read(f"commands/{provider}-research.md"), provider
