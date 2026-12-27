"""The calculators' YAML reader must read every scoring rubric as PyYAML does.

gov-repo-measure.mjs and cloud-research-measure.mjs read their weights and
bands from schemas/scoring-rubrics/*.yaml with the small parser in
measure-rubric.mjs, because the plugin ships no npm dependencies. A rubric
edit that uses YAML the parser doesn't support must fail here, not change a
score silently.
"""

import json
import subprocess
from pathlib import Path

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[2]
RUBRICS = sorted((ROOT / "plugins/arckit-claude/schemas/scoring-rubrics").glob("*.yaml"))
READ = (
    "import('./plugins/arckit-claude/scripts/measure-rubric.mjs').then(m => "
    "process.stdout.write(JSON.stringify(m.parseRubric(require('fs').readFileSync(process.argv[1], 'utf8')))))"
)


@pytest.mark.parametrize("rubric", RUBRICS, ids=lambda p: p.name)
def test_rubric_parser_matches_pyyaml(rubric):
    r = subprocess.run(["node", "-e", READ, str(rubric)], cwd=ROOT, text=True, capture_output=True, check=True)
    assert json.loads(r.stdout) == yaml.safe_load(rubric.read_text(encoding="utf-8"))


def test_the_calculators_rubrics_exist():
    names = {p.stem for p in RUBRICS}
    assert {"gov-code-search-generic", "gov-landscape-generic", "cloud-research-generic", "cloud-research-uk-gov"} <= names
