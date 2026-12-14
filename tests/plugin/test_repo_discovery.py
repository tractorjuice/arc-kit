"""Pages and project creation must never walk past a child checkout (#1248)."""

import json
import os
import runpy
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
PLUGIN = ROOT / "plugins/arckit-claude"
CODEX = ROOT / "extensions/arckit-codex"


def add_projects(root: Path) -> None:
    project = root / "projects/001-example"
    project.mkdir(parents=True)
    (project / "ARC-001-REQ-v1.0.md").write_text("# Requirements\n")


@pytest.fixture(params=["git-directory", "git-file", "outside-git"])
def workspace(tmp_path: Path, request: pytest.FixtureRequest) -> Path:
    """An outer ArcKit repo, with the command run from child/src/deep."""
    add_projects(tmp_path)
    (tmp_path / ".arckit").mkdir()
    (tmp_path / "docs").mkdir()
    (tmp_path / "docs/index.html").write_text("parent site")
    child = tmp_path / "child"
    (child / "src/deep").mkdir(parents=True)
    if request.param != "outside-git":
        subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
        # Linked worktrees and submodules have a .git file pointing elsewhere.
        args = ["--separate-git-dir", str(tmp_path / "metadata")] if request.param == "git-file" else []
        subprocess.run(["git", "init", "-q", *args], cwd=child, check=True)
    return child


@pytest.mark.parametrize("plugin", [PLUGIN, CODEX], ids=["claude", "codex"])
def test_pages_stays_in_checkout(workspace: Path, plugin: Path) -> None:
    cwd = workspace / "src/deep"
    outer = workspace.parent
    if plugin == CODEX and not (CODEX / "config/doc-types.mjs").exists():
        pytest.skip("run scripts/converter.py to generate the Codex hook assets")

    def run_pages():
        subprocess.run(
            ["node", plugin / "hooks/sync-guides.mjs"],
            cwd=cwd, input=json.dumps({"cwd": str(cwd), "prompt": "/arckit:pages"}),
            env=dict(os.environ, CLAUDE_PLUGIN_ROOT=str(PLUGIN), CODEX_PLUGIN_ROOT=str(PLUGIN)),
            check=True, text=True, capture_output=True, timeout=30,
        )

    if (workspace / ".git").exists():
        run_pages()
        assert (outer / "docs/index.html").read_text() == "parent site"
        assert not (outer / "docs/manifest.json").exists()
        assert not (workspace / "docs").exists()

    add_projects(workspace)
    run_pages()
    assert (workspace / "docs/index.html").is_file()
    assert (workspace / "docs/manifest.json").is_file()
    assert (outer / "docs/index.html").read_text() == "parent site"


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_create_project_stays_in_checkout(workspace: Path, base: Path, script: str) -> None:
    def create():
        return subprocess.run(
            ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
             "--name", "New", "--json", "--force"],
            cwd=workspace / "src/deep", capture_output=True, text=True, timeout=30,
        )

    if (workspace / ".git").exists():
        result = create()
        assert result.returncode != 0
        assert "Not in an ArcKit project" in result.stderr
        assert not (workspace.parent / "projects/002-new").exists()

    if base == ROOT:
        (workspace / ".arckit").mkdir()
    else:
        (workspace / "projects").mkdir()
    result = create()
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == workspace / "projects/001-new"
    assert (workspace / "projects/001-new").is_dir()


def test_gemini_discovers_only_local_projects(workspace: Path) -> None:
    find_root = runpy.run_path(str(ROOT / "extensions/arckit-gemini/hooks/scripts/hook_utils.py"))["find_repo_root"]
    cwd = workspace / "src/deep"
    if (workspace / ".git").exists():
        assert find_root(cwd) is None
    add_projects(workspace)
    assert find_root(cwd) == str(workspace)
