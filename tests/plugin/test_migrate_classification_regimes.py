"""`arckit migrate-classification` leaves foreign-scheme documents alone (#1242).

The helper moves a project from the UK ladder to the UAE Smart Data classes.
It used to rewrite the Classification of every `ARC-*.md` under the root, so
in a mixed project `--apply` turned a Canadian PIA's `TOP SECRET`, an
Australian PSPF document's `OFFICIAL` and a US FIPS 199 document's `SECRET`
into UAE classes. Those types hard-route to a ladder of their own (the Regime
routing table in `templates/_partials/RENDERING.md`), so the helper must skip
them, say so, and change only the Document Control Classification field of
the documents it does migrate.
"""

import importlib.util
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
SCRIPT = REPO_ROOT / "scripts/python/migrate_classification.py"
PARTIALS = REPO_ROOT / "plugins/arckit-claude/templates/_partials"
RENDERING = PARTIALS / "RENDERING.md"

CLASSIFICATION_ROW = re.compile(r"^\|\s*\*\*Classification\*\*\s*\|\s*\[[^\]]+\]\s*\|$", re.M)

# Filename, partial, label written into the Document Control field.
FOREIGN = {
    "ARC-001-PIA-v1.0.md": ("document-control-ca.md", "TOP SECRET"),
    "ARC-001-AUPSPF-v1.0.md": ("document-control-au.md", "OFFICIAL"),
    "ARC-001-FIPS199-v1.0.md": ("document-control-us.md", "SECRET"),
}
UK_CONTROL = "ARC-001-REQ-v1.0.md"

# A second Classification row, outside Document Control, that must survive.
EXAMPLE_TABLE = """
## Classification examples

| Field | Value |
|-------|-------|
| **Classification** | SECRET |

```markdown
| **Classification** | OFFICIAL-SENSITIVE |
```
"""


def load_module():
    spec = importlib.util.spec_from_file_location("migrate_classification", SCRIPT)
    module = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(module)
    return module


def document(partial: str, label: str, title: str, extra: str = "") -> str:
    table = (PARTIALS / partial).read_text(encoding="utf-8")
    table, count = CLASSIFICATION_ROW.subn(f"| **Classification** | {label} |", table)
    assert count == 1, f"{partial} has no single Classification row"
    return f"# {title}\n\n## Document Control\n\n{table}\n## Body\n\nText.\n{extra}"


@pytest.fixture
def mixed_project(tmp_path: Path) -> tuple[Path, dict[str, str]]:
    root = tmp_path / "projects"
    project = root / "001-demo"
    project.mkdir(parents=True)
    originals: dict[str, str] = {}
    for name, (partial, label) in FOREIGN.items():
        originals[name] = document(partial, label, name)
    originals[UK_CONTROL] = document("document-control-uk.md", "OFFICIAL", "Requirements", EXAMPLE_TABLE)
    for name, text in originals.items():
        (project / name).write_text(text, encoding="utf-8")
    return root, originals


def run(root: Path, *extra: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(SCRIPT), "--root", str(root), *extra],
        capture_output=True,
        text=True,
        check=False,
    )


def contents(root: Path) -> dict[str, str]:
    return {p.name: p.read_text(encoding="utf-8") for p in (root / "001-demo").glob("ARC-*.md")}


def test_report_mode_proposes_only_the_uk_document(mixed_project) -> None:
    root, originals = mixed_project
    result = run(root)
    assert result.returncode == 0, result.stderr

    proposed = [line for line in result.stdout.splitlines() if " -> " in line]
    assert proposed == [f"{root / '001-demo' / UK_CONTROL}: OFFICIAL -> Confidential"]

    for name in FOREIGN:
        skip = [line for line in result.stdout.splitlines() if name in line]
        assert len(skip) == 1, f"{name} is not reported as skipped:\n{result.stdout}"
        assert "unchanged" in skip[0] and "own classification scheme" in skip[0], skip[0]

    assert "1 change(s) proposed" in result.stdout
    assert "3 file(s) left unchanged" in result.stdout
    assert contents(root) == originals, "report mode must not write"


def test_apply_mode_converts_uk_to_uae_and_leaves_foreign_documents(mixed_project) -> None:
    root, originals = mixed_project
    result = run(root, "--apply")
    assert result.returncode == 0, result.stderr
    assert "1 change(s) applied" in result.stdout

    after = contents(root)
    for name in FOREIGN:
        assert after[name] == originals[name], f"{name} was rewritten"

    expected = originals[UK_CONTROL].replace(
        "| **Classification** | OFFICIAL |", "| **Classification** | Confidential |", 1
    )
    assert after[UK_CONTROL] == expected
    # The example table and the fenced example keep their UK values.
    assert "| **Classification** | SECRET |" in after[UK_CONTROL]
    assert "| **Classification** | OFFICIAL-SENSITIVE |" in after[UK_CONTROL]

    # A second run finds nothing left to do.
    again = run(root, "--apply")
    assert "0 change(s) applied" in again.stdout
    assert contents(root) == after


def test_uae_regime_documents_are_migrated(tmp_path: Path) -> None:
    """A UAE type's own scheme is the target, so a UK label on one converts."""
    project = tmp_path / "projects" / "001-demo"
    project.mkdir(parents=True)
    path = project / "ARC-001-PDPL-v1.0.md"
    path.write_text(document("document-control-uae.md", "OFFICIAL-SENSITIVE", "PDPL"), encoding="utf-8")
    result = run(tmp_path / "projects", "--apply")
    assert result.returncode == 0, result.stderr
    assert "| **Classification** | Sensitive |" in path.read_text(encoding="utf-8")


@pytest.mark.parametrize(
    ("filename", "code"),
    [
        ("ARC-001-REQ-v1.0.md", "REQ"),
        ("ARC-001-PIA-v2.1.md", "PIA"),
        ("ARC-001-ADR-003-v1.0.md", "ADR"),
        ("ARC-012-SECD-MOD-v1.0.md", "SECD-MOD"),
        ("ARC-001-PRIN-COMP-v1.0.md", "PRIN-COMP"),
    ],
)
def test_doc_type_is_read_from_the_filename(filename: str, code: str) -> None:
    module = load_module()
    registry = module.load_regimes(module.REGISTRY)
    assert module.doc_type(filename, registry) == code


def rendering_hard_routed_codes() -> dict[str, str]:
    """code -> regime for every hard-routing row of RENDERING.md's Regime index."""
    section = RENDERING.read_text(encoding="utf-8").split("## Regime index", 1)[1].split("\n## ", 1)[0]
    found: dict[str, str] = {}
    for row in re.finditer(r"^\|\s*([A-Z]+)\s*\|[^|]*\|\s*hard-routes\s*\|([^|]*)\|", section, re.M):
        for code in re.findall(r"`([A-Z0-9-]+)`", row.group(2)):
            found[code] = row.group(1)
    assert found, "no hard-routing rows parsed from RENDERING.md"
    return found


def test_skipped_types_match_the_regime_routing_table() -> None:
    """The registry the helper reads agrees with the routing table the model reads."""
    module = load_module()
    registry = module.load_regimes(module.REGISTRY)
    skipped = {code: regime for code, regime in registry.items() if module.keeps_own_scheme(regime)}
    expected = {code: r for code, r in rendering_hard_routed_codes().items() if r != module.TARGET_REGIME}
    assert skipped == expected
    assert {"PIA", "AUPSPF", "FIPS199"} <= skipped.keys()
    for code in ("REQ", "TCOP", "SECD-MOD", "RGPD", "PDPL"):
        assert code not in skipped


@pytest.mark.parametrize(
    "name",
    [
        "ARC-001-AUPSPF-v1.0-draft.md",  # no version at the end: no type can be read
        "ARC-001-PIA-v1.0-fr.md",
        "ARC-PIA-v1.0.md",  # no project number
        "ARC-001-NOTATYPE-v1.0.md",  # parsed, but registered nowhere
    ],
)
def test_a_document_of_unknown_type_is_left_unchanged(tmp_path: Path, name: str) -> None:
    """Without a registered type the helper can't tell its scheme, so it fails closed."""
    project = tmp_path / "projects" / "001-demo"
    project.mkdir(parents=True)
    path = project / name
    original = document("document-control-uk.md", "OFFICIAL", name)
    path.write_text(original, encoding="utf-8")

    for extra in ((), ("--apply",)):
        result = run(tmp_path / "projects", *extra)
        assert result.returncode == 0, result.stderr
        lines = [line for line in result.stdout.splitlines() if name in line]
        assert len(lines) == 1, result.stdout
        assert "unchanged" in lines[0] and "document type unknown" in lines[0], lines[0]
        assert " -> " not in result.stdout
        assert "1 file(s) left unchanged" in result.stdout
        assert path.read_text(encoding="utf-8") == original


def test_a_repository_registered_type_is_migrated(tmp_path: Path) -> None:
    """A code /arckit:template-builder recorded in .arckit/doc-types.json has no regime."""
    (tmp_path / ".arckit").mkdir()
    (tmp_path / ".arckit" / "doc-types.json").write_text(
        '{"types": {"SECAS": {"name": "Security Assessment", "category": "Governance"}}}',
        encoding="utf-8",
    )
    project = tmp_path / "projects" / "001-demo"
    project.mkdir(parents=True)
    path = project / "ARC-001-SECAS-v1.0.md"
    path.write_text(document("document-control-uk.md", "OFFICIAL", "SECAS"), encoding="utf-8")
    result = run(tmp_path / "projects", "--apply")
    assert result.returncode == 0, result.stderr
    assert "OFFICIAL -> Confidential" in result.stdout
    assert "| **Classification** | Confidential |" in path.read_text(encoding="utf-8")


def test_repository_file_cannot_give_a_registered_code_a_new_meaning(tmp_path: Path) -> None:
    """Listing PIA in .arckit/doc-types.json doesn't strip its Canadian scheme."""
    (tmp_path / ".arckit").mkdir()
    (tmp_path / ".arckit" / "doc-types.json").write_text('{"types": {"PIA": {"name": "x"}}}', encoding="utf-8")
    project = tmp_path / "projects" / "001-demo"
    project.mkdir(parents=True)
    path = project / "ARC-001-PIA-v1.0.md"
    original = document("document-control-ca.md", "TOP SECRET", "PIA")
    path.write_text(original, encoding="utf-8")
    run(tmp_path / "projects", "--apply")
    assert path.read_text(encoding="utf-8") == original


@pytest.mark.skipif(shutil.which("node") is None, reason="node is not on PATH")
def test_regex_parse_matches_nodes_import_of_the_registry() -> None:
    module = load_module()
    script = (
        f"const m = await import({json.dumps(module.REGISTRY.as_uri())});"
        "const out = {};"
        "for (const [code, info] of Object.entries(m.DOC_TYPES)) {"
        "  const r = info.regime ?? null;"
        "  out[code] = r && !m.UK_FALLBACK_BY_DESIGN.has(r) ? r : null;"
        "}"
        "console.log(JSON.stringify(out));"
    )
    result = subprocess.run(
        ["node", "--input-type=module", "-e", script], capture_output=True, text=True, check=True
    )
    assert module.load_regimes(module.REGISTRY) == json.loads(result.stdout)
