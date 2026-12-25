"""The global architecture principles prerequisite and the Pages default (#1255).

`create-project.sh` (and its Python twin) asked only for a file matching
`ARC-000-PRIN-*.md`, so a principles compliance assessment,
`ARC-000-PRIN-COMP-v1.0.md`, passed as the principles themselves. Normal
creation now needs a real `ARC-000-PRIN-vX.Y.md`; `--force` still skips the
check.

The Gemini manifest hook picked the first global entry whose ID contained
`PRIN` as the site's default, which could be the assessment. It now picks the
newest `PRIN` version by number, never `PRIN-COMP`. The Claude and Codex hooks
are covered by tests/plugin/principles-default.test.mjs.
"""

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]

ENTRYPOINTS = (
    REPO_ROOT / "scripts/bash/create-project.sh",
    REPO_ROOT / "plugins/arckit-claude/scripts/bash/create-project.sh",
    REPO_ROOT / "scripts/python/create-project.py",
    REPO_ROOT / "plugins/arckit-claude/scripts/python/create-project.py",
)

GEMINI_HOOK = REPO_ROOT / "extensions/arckit-gemini/hooks/scripts/update-manifest.py"

COMP = "ARC-000-PRIN-COMP-v1.0.md"


def _ids(path: Path) -> str:
    return str(path.relative_to(REPO_ROOT))


def _env() -> dict:
    env = {k: v for k, v in os.environ.items() if not k.startswith("ARCKIT_")}
    env["GIT_CONFIG_GLOBAL"] = os.devnull
    env["GIT_CONFIG_NOSYSTEM"] = "1"
    return env


def build_repo(root: Path, global_files) -> Path:
    (root / ".arckit").mkdir(parents=True)
    global_dir = root / "projects/000-global"
    global_dir.mkdir(parents=True)
    for name in global_files:
        (global_dir / name).write_text("# Document\n")
    return root


def run_create(entrypoint: Path, repo: Path, *extra: str) -> subprocess.CompletedProcess:
    runner = ["bash"] if entrypoint.suffix == ".sh" else [sys.executable]
    return subprocess.run(
        runner + [str(entrypoint), "--name", "New", "--json", *extra],
        capture_output=True,
        text=True,
        cwd=repo,
        env=_env(),
        timeout=60,
    )


def created_projects(repo: Path):
    return sorted(p.name for p in (repo / "projects").iterdir() if p.name != "000-global")


@pytest.mark.parametrize("entrypoint", ENTRYPOINTS, ids=_ids)
def test_a_compliance_assessment_alone_is_not_principles(tmp_path: Path, entrypoint: Path):
    repo = build_repo(tmp_path / "repo", [COMP])

    result = run_create(entrypoint, repo)

    assert result.returncode != 0, f"created a project with only {COMP}:\n{result.stdout}"
    assert "principles not found" in result.stderr
    assert created_projects(repo) == []


@pytest.mark.parametrize("entrypoint", ENTRYPOINTS, ids=_ids)
def test_force_still_skips_the_check(tmp_path: Path, entrypoint: Path):
    repo = build_repo(tmp_path / "repo", [COMP])

    result = run_create(entrypoint, repo, "--force")

    assert result.returncode == 0, result.stderr
    assert created_projects(repo) == ["001-new"]


@pytest.mark.parametrize(
    "global_files",
    (
        [COMP, "ARC-000-PRIN-v1.0.md"],
        ["ARC-000-PRIN-v1.9.md", "ARC-000-PRIN-v1.10.md", COMP],
    ),
    ids=("mixed", "versions"),
)
@pytest.mark.parametrize("entrypoint", ENTRYPOINTS, ids=_ids)
def test_real_principles_pass(tmp_path: Path, entrypoint: Path, global_files):
    repo = build_repo(tmp_path / "repo", global_files)

    result = run_create(entrypoint, repo)

    assert result.returncode == 0, result.stderr
    assert json.loads(result.stdout)["success"] is True
    assert created_projects(repo) == ["001-new"]


# ── The Gemini incremental manifest ──


def gemini_write(repo: Path, name: str, manifest: dict) -> dict:
    (repo / "docs").mkdir(exist_ok=True)
    manifest_path = repo / "docs/manifest.json"
    manifest_path.write_text(json.dumps(manifest))
    path = repo / "projects/000-global" / name
    path.write_text("# Document\n")
    subprocess.run(
        [sys.executable, str(GEMINI_HOOK)],
        input=json.dumps({"cwd": str(repo), "tool_name": "write_file",
                          "tool_input": {"file_path": str(path), "content": "# Document\n"}}),
        check=True, text=True, capture_output=True, timeout=30, env=_env(),
    )
    return json.loads(manifest_path.read_text())


def entry(name: str, **extra) -> dict:
    return {"path": f"projects/000-global/{name}", "title": name,
            "documentId": name[:-3], "category": "Architecture", **extra}


def defaults(manifest: dict):
    return [e["path"] for e in manifest["global"] if e.get("isDefault")]


def test_gemini_compliance_only_sets_no_default(tmp_path: Path):
    repo = build_repo(tmp_path / "repo", [])
    manifest = gemini_write(repo, COMP, {"defaultDocument": "", "global": [], "projects": []})
    assert manifest["defaultDocument"] == ""
    assert defaults(manifest) == []


def test_gemini_mixed_prefers_principles_to_the_assessment(tmp_path: Path):
    repo = build_repo(tmp_path / "repo", [COMP])
    manifest = gemini_write(repo, "ARC-000-PRIN-v1.0.md",
                            {"defaultDocument": "", "global": [entry(COMP)], "projects": []})
    assert manifest["defaultDocument"] == "projects/000-global/ARC-000-PRIN-v1.0.md"
    assert defaults(manifest) == ["projects/000-global/ARC-000-PRIN-v1.0.md"]


def test_gemini_versions_pick_the_newest_by_number(tmp_path: Path):
    repo = build_repo(tmp_path / "repo", [COMP, "ARC-000-PRIN-v1.9.md"])
    stale = {"defaultDocument": f"projects/000-global/{COMP}",
             "global": [entry(COMP, isDefault=True), entry("ARC-000-PRIN-v1.9.md")],
             "projects": []}
    manifest = gemini_write(repo, "ARC-000-PRIN-v1.10.md", stale)
    assert manifest["defaultDocument"] == "projects/000-global/ARC-000-PRIN-v1.10.md"
    assert defaults(manifest) == ["projects/000-global/ARC-000-PRIN-v1.10.md"]
