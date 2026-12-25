"""The overlay that owns each doc-type, as the compliance readiness score reads it (#1251).

`plugins/arckit-claude/config/doc-type-owners.mjs` is generated from the
`doc-type:` frontmatter of every command in `plugins/*/commands/*.md` by
`scripts/generate-doc-type-owners.py`. The hooks read the file at run time, when
the overlays may not be installed beside core, so the file must stay in step
with the commands: a new overlay command that writes a HIGH-severity type would
otherwise be scored for every project.
"""

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts/generate-doc-type-owners.py"


def owners():
    script = "import('./plugins/arckit-claude/config/doc-type-owners.mjs').then(m => console.log(JSON.stringify(m.OVERLAY_DOC_TYPES)))"
    r = subprocess.run(["node", "-e", script], cwd=ROOT, text=True, capture_output=True, check=True)
    return json.loads(r.stdout)


def test_generated_map_matches_the_commands():
    r = subprocess.run([sys.executable, str(SCRIPT), "--check"], cwd=ROOT, text=True, capture_output=True)
    assert r.returncode == 0, r.stdout + r.stderr


def test_overlay_types_are_mapped_and_core_types_are_not():
    m = owners()
    assert m["AASE"] == ["arckit-agent-architecture"]
    assert m["OASEC"] == ["arckit-oaa"]
    assert m["SDD"] == ["arckit-uk-gcloud"]
    assert m["NHSDTAC"] == ["arckit-uk-nhs"]
    assert m["PDPL"] == ["arckit-uae"]
    # Core commands write these, so they are scored whatever overlays are in use.
    for code in ("MMOD", "TCOP", "RISK", "SECD-MOD", "TNDR"):
        assert code not in m
    # A code that core and overlays all write (PRIN) belongs to core.
    assert "PRIN" not in m
