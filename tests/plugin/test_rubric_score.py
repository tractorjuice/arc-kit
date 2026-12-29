"""rubric-score.mjs, the calculator /arckit:datascout, /arckit:grants and
/arckit:gov-reuse score with.

It reads the scoring rubrics with its own small YAML reader, because the plugin
ships with no npm dependencies, so that reader is held to PyYAML on every rubric
it scores with: a rubric edit it would misread fails here instead of changing a
score. The commands and the prompts other runtimes inline must run it, ship it,
and no longer tell the model to do the arithmetic in the conversation.
"""

import json
import subprocess
from pathlib import Path

import pytest
import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
SCRIPT = REPO_ROOT / "plugins/arckit-claude/scripts/rubric-score.mjs"
RUBRICS = REPO_ROOT / "plugins/arckit-claude/schemas/scoring-rubrics"
SCORED = ["generic", "uk-gov", "grants-generic", "grants-uk-gov", "gov-reuse-generic", "gov-reuse-uk-gov"]


def node_parse(path: Path):
    code = (
        f"import {{ parseRubricYaml }} from {json.dumps(SCRIPT.as_uri())};"
        "import { readFileSync } from 'node:fs';"
        f"process.stdout.write(JSON.stringify(parseRubricYaml(readFileSync({json.dumps(str(path))}, 'utf8'))));"
    )
    out = subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


@pytest.mark.parametrize("name", SCORED)
def test_reader_matches_pyyaml(name):
    path = RUBRICS / f"{name}.yaml"
    assert node_parse(path) == yaml.safe_load(path.read_text(encoding="utf-8"))


COMMANDS = {
    "datascout": ("datascout-handoff.schema.json", ["generic", "uk-gov"]),
    "grants": ("grants-handoff.schema.json", ["grants-generic", "grants-uk-gov"]),
    "gov-reuse": ("gov-reuse-handoff.schema.json", ["gov-reuse-generic", "gov-reuse-uk-gov"]),
}
PLUGIN = REPO_ROOT / "plugins/arckit-claude"


def frontmatter(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    return yaml.safe_load(text[4 : text.index("\n---", 4)])


@pytest.mark.parametrize("command", sorted(COMMANDS))
def test_command_runs_and_ships_the_calculator(command):
    schema, rubrics = COMMANDS[command]
    path = PLUGIN / f"commands/{command}.md"
    front = frontmatter(path)
    assert set(rubrics) <= set(SCORED)
    assert 'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/rubric-score.mjs" *)' in front["allowed-tools"]
    assert set(front["runtime-assets"]) == {
        "scripts/rubric-score.mjs",
        "scripts/validate-handoff.mjs",
        f"schemas/{schema}",
        *(f"schemas/scoring-rubrics/{r}.yaml" for r in rubrics),
    }
    body = path.read_text(encoding="utf-8")
    assert "directly in this conversation" not in body
    assert "No ad-hoc helper scripts" not in body
    assert "--clean" in body and "measurement_note" in body


@pytest.mark.parametrize("command", sorted(COMMANDS))
def test_other_runtimes_run_the_same_calculator(command):
    body = (PLUGIN / f"agents/arckit-{command}.md").read_text(encoding="utf-8")
    assert "scripts/rubric-score.mjs" in body
    assert "--clean" in body
    assert "not machine-checked" in body


def test_datascout_reader_is_sent_the_bucket_data_categories():
    """requirements_fit compares the bucket's slugs with the reader's, so the reader must be given them."""
    command = (PLUGIN / "commands/datascout.md").read_text(encoding="utf-8")
    step5 = command[command.index("### Step 5") : command.index("### Step 6")]
    dispatch = json.loads(step5[step5.index("```json") + 7 : step5.index("```", step5.index("```json") + 7)])
    assert "data_categories" in dispatch
    assert "the list Step 5 sent its reader" in command
    reader = (PLUGIN / "agents/arckit-datascout-reader.md").read_text(encoding="utf-8")
    inputs = reader[reader.index("## Input") : reader.index("## Process")]
    assert "`data_categories`" in inputs
    assert "use the input's `data_categories` slugs, exactly as given" in reader
    monolith = (PLUGIN / "agents/arckit-datascout.md").read_text(encoding="utf-8")
    assert "use those same slugs in each source's `data_categories_supported`" in monolith


@pytest.mark.parametrize(
    ("command", "flag", "slug"),
    [("datascout", "spawn_profile", "profile_slug"), ("gov-reuse", "spawn_tech_note", "tech_note_slug")],
)
def test_writers_make_one_file_per_provider_or_repository(command, flag, slug):
    """A source or repository listed in several buckets is still one profile or tech-note."""
    writer = (PLUGIN / f"agents/arckit-{command}-writer.md").read_text(encoding="utf-8")
    step_b = writer[writer.index("### Step B") : writer.index("### Step C")]
    assert f"whose `{flag}` is `true`" in step_b
    assert f"`{slug}`" in step_b
    assert "never creates a file and then updates it" in step_b
    orchestrator = (PLUGIN / f"commands/{command}.md").read_text(encoding="utf-8")
    assert flag in orchestrator and slug in orchestrator


def test_gov_reuse_effort_saved_counts_each_capability():
    # The maintainer's decision, 29 Dec 2026: a repository that covers two
    # capabilities saves the build of both, so it counts for each.
    command = (PLUGIN / "commands/gov-reuse.md").read_text(encoding="utf-8")
    line = next(l for l in command.splitlines() if l.startswith("- Estimated effort saved"))
    assert "`capability_summary`" in line and "counts for each" in line and "strategy_summary" not in line
    monolith = (PLUGIN / "agents/arckit-gov-reuse.md").read_text(encoding="utf-8")
    assert "counting each repository once" not in monolith
    assert "a repository that covers two capabilities counts for each" in monolith
