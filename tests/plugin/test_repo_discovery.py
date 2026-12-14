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
        result = subprocess.run(
            ["node", plugin / "hooks/sync-guides.mjs"],
            cwd=cwd, input=json.dumps({"cwd": str(cwd), "prompt": "/arckit:pages"}),
            env=dict(os.environ, CLAUDE_PLUGIN_ROOT=str(PLUGIN), CODEX_PLUGIN_ROOT=str(PLUGIN)),
            check=True, text=True, capture_output=True, timeout=30,
        )
        return json.loads(result.stdout)["hookSpecificOutput"]["additionalContext"]

    if (workspace / ".git").exists():
        # The command text says the hook has written the site, so a run that
        # writes nothing must say so (#1259).
        context = run_pages()
        assert context.startswith("## ArcKit Pages: nothing written"), context
        assert "No ArcKit project was found" in context
        assert (outer / "docs/index.html").read_text() == "parent site"
        assert not (outer / "docs/manifest.json").exists()
        assert not (workspace / "docs").exists()

    add_projects(workspace)
    assert "nothing written" not in run_pages()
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


# A checkout inside the ArcKit projects/ tree belongs to the repository above it:
# projects/ kept as its own repository or submodule, a project folder that is a
# submodule, or an external/ document checkout. Discovery carries on past it (#1259).
INSIDE = {
    "projects-checkout": "projects",
    "project-submodule": "projects/001-example",
    "external-checkout": "projects/001-example/external",
}


@pytest.fixture(params=sorted(INSIDE))
def owner(tmp_path: Path, request: pytest.FixtureRequest) -> tuple[Path, Path]:
    """An ArcKit repository with a checkout inside its projects tree; returns (owner, cwd)."""
    add_projects(tmp_path)
    (tmp_path / ".arckit").mkdir()
    subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
    checkout = tmp_path / INSIDE[request.param]
    checkout.mkdir(parents=True, exist_ok=True)
    subprocess.run(["git", "init", "-q"], cwd=checkout, check=True)
    cwd = tmp_path / "projects/001-example/external/sub"
    cwd.mkdir(parents=True)
    return tmp_path, cwd


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_create_project_from_a_checkout_inside_projects(owner, base: Path, script: str) -> None:
    root, cwd = owner
    result = subprocess.run(
        ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
         "--name", "New", "--json", "--force"],
        cwd=cwd, capture_output=True, text=True, timeout=30,
    )
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == root / "projects/002-new"


def test_gemini_discovers_past_a_checkout_inside_projects(owner) -> None:
    root, cwd = owner
    find_root = runpy.run_path(str(ROOT / "extensions/arckit-gemini/hooks/scripts/hook_utils.py"))["find_repo_root"]
    assert find_root(cwd) == str(root)


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
def test_a_folder_of_ordinary_repositories_is_not_an_arckit_tree(tmp_path: Path, base: Path) -> None:
    """Many people keep their clones in ~/projects; one of them is not in an ArcKit tree."""
    repo = tmp_path / "projects/myrepo"
    (repo / "src").mkdir(parents=True)
    (tmp_path / ".arckit").mkdir()
    subprocess.run(["git", "init", "-q"], cwd=repo, check=True)
    result = subprocess.run(
        ["bash", base / "scripts/bash/create-project.sh", "--name", "New", "--json", "--force"],
        cwd=repo / "src", capture_output=True, text=True, timeout=30,
    )
    assert result.returncode != 0
    assert "Not in an ArcKit project" in result.stderr
    assert not (tmp_path / "projects/001-new").exists()


def test_gemini_manifest_follows_the_file_from_a_nested_checkout(tmp_path: Path) -> None:
    """A write into the parent's projects from a nested checkout updates the parent's manifest (#1259)."""
    add_projects(tmp_path)
    (tmp_path / "docs").mkdir()
    (tmp_path / "docs/manifest.json").write_text(json.dumps({"projects": []}))
    app = tmp_path / "app"
    app.mkdir()
    subprocess.run(["git", "init", "-q"], cwd=app, check=True)
    artefact = tmp_path / "projects/001-example/ARC-001-REQ-v1.0.md"
    subprocess.run(
        [sys.executable, ROOT / "extensions/arckit-gemini/hooks/scripts/update-manifest.py"],
        input=json.dumps({"cwd": str(app), "tool_name": "write_file",
                          "tool_input": {"file_path": str(artefact), "content": "# Requirements\n"}}),
        check=True, text=True, capture_output=True, timeout=30,
    )
    manifest = json.loads((tmp_path / "docs/manifest.json").read_text())
    ids = [d.get("documentId") for p in manifest.get("projects", []) for d in p.get("documents", [])]
    assert "ARC-001-REQ-v1.0" in ids, manifest
