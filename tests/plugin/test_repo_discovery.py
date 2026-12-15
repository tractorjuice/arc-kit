"""Pages and project creation must never walk past a child checkout (#1248)."""

import json
import os
import runpy
import shutil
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


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_first_project_from_a_projects_checkout(tmp_path: Path, base: Path, script: str) -> None:
    """projects/ kept as its own repository, with no project in it yet (#1259 review)."""
    (tmp_path / ".arckit").mkdir()
    subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
    projects = tmp_path / "projects"
    projects.mkdir()
    (projects / "README.md").write_text("# Projects\n")
    subprocess.run(["git", "init", "-q"], cwd=projects, check=True)
    result = subprocess.run(
        ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
         "--name", "First", "--json", "--force"],
        cwd=projects, capture_output=True, text=True, timeout=30,
    )
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == projects / "001-first"


def test_gemini_artefact_root_follows_the_layouts(tmp_path: Path) -> None:
    hook_utils = runpy.run_path(str(ROOT / "extensions/arckit-gemini/hooks/scripts/hook_utils.py"))
    find_artefact_root = hook_utils["find_artefact_root"]
    add_projects(tmp_path)
    project = tmp_path / "projects/001-example"
    assert find_artefact_root(project / "ARC-001-REQ-v1.0.md") == str(tmp_path)
    assert find_artefact_root(project / "vendors/acme/ARC-001-HLDR-v1.0.md") == str(tmp_path)
    assert find_artefact_root(tmp_path / "docs/ARC-001-REQ-v1.0.md") is None
    child = project / "external/childrepo"
    (child / "projects/001-y").mkdir(parents=True)
    (child / ".git").mkdir()
    assert find_artefact_root(child / "docs/ARC-001-ADR-001-v1.0.md") is None
    client = tmp_path / "home/projects/001-acme/myrepo"
    (client / ".git").mkdir(parents=True)
    assert find_artefact_root(client / "docs/ARC-001-ADR-001-v1.0.md") is None
    assert hook_utils["find_repo_root"](client) is None


def test_gemini_manifest_skips_an_arc_file_outside_projects(tmp_path: Path) -> None:
    repo = tmp_path / "projects/myrepo"
    (repo / "projects/001-demo").mkdir(parents=True)
    (repo / "docs").mkdir()
    subprocess.run(["git", "init", "-q"], cwd=repo, check=True)
    manifest_path = repo / "docs/manifest.json"
    manifest_path.write_text(json.dumps({"projects": []}))
    script = ROOT / "extensions/arckit-gemini/hooks/scripts/update-manifest.py"

    def write(path: Path) -> None:
        subprocess.run(
            [sys.executable, script],
            input=json.dumps({"cwd": str(repo), "tool_name": "write_file",
                              "tool_input": {"file_path": str(path), "content": "# Requirements\n"}}),
            check=True, text=True, capture_output=True, timeout=30,
        )

    write(repo / "docs/ARC-001-REQ-v1.0.md")
    assert json.loads(manifest_path.read_text()) == {"projects": []}
    write(repo / "projects/001-demo/ARC-001-REQ-v1.0.md")
    assert [p["id"] for p in json.loads(manifest_path.read_text())["projects"]] == ["001-demo"]


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_a_numbered_client_repository_never_reaches_the_home_folder(tmp_path: Path, base: Path, script: str) -> None:
    """~/projects/001-acme as an ordinary repository, home not a checkout (#1259 third review)."""
    repo = tmp_path / "projects/001-acme"
    (repo / "src").mkdir(parents=True)
    subprocess.run(["git", "init", "-q"], cwd=repo, check=True)
    result = subprocess.run(
        ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
         "--name", "Second", "--json", "--force"],
        cwd=repo / "src", capture_output=True, text=True, timeout=30,
    )
    assert result.returncode != 0, result.stdout
    assert sorted(p.name for p in (tmp_path / "projects").iterdir()) == ["001-acme"]


def test_gemini_write_root_stays_in_the_session_repository(tmp_path: Path) -> None:
    hook_utils = runpy.run_path(str(ROOT / "extensions/arckit-gemini/hooks/scripts/hook_utils.py"))
    add_projects(tmp_path)
    subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
    fixture = tmp_path / "plugins/p/evals/fixtures/f"
    (fixture / "projects/001-benefits").mkdir(parents=True)
    artefact = fixture / "projects/001-benefits/ARC-001-DATA-v1.0.md"
    assert hook_utils["find_write_root"](str(artefact), str(tmp_path)) == str(tmp_path)
    assert hook_utils["find_write_root"](str(artefact), str(fixture)) == str(fixture)

    client = tmp_path / "home/projects/001-acme"
    (client / "src").mkdir(parents=True)
    (client / ".git").mkdir()
    assert hook_utils["in_arckit_projects_tree"](str(client)) is False
    assert hook_utils["find_artefact_root"](str(client / "ARC-001-REQ-v1.0.md")) is None


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_an_external_checkout_belongs_to_an_arckit_repository_outside_git(tmp_path: Path, base: Path, script: str) -> None:
    """The external/ layout is ArcKit's own, so its owner need not be a checkout:
    a .arckit folder set up by arckit init will do, but not ArcKit's own
    memory/ folder alone, which the session hooks create anywhere (#1259)."""
    add_projects(tmp_path)
    (tmp_path / ".arckit/memory").mkdir(parents=True)
    external = tmp_path / "projects/001-example/external"
    (external / "sub").mkdir(parents=True)
    subprocess.run(["git", "init", "-q"], cwd=external, check=True)
    command = ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
               "--name", "Second", "--json", "--force"]
    refused = subprocess.run(command, cwd=external / "sub", capture_output=True, text=True, timeout=30)
    assert refused.returncode != 0, refused.stdout
    assert f"stopped at {external}" in refused.stderr, refused.stderr
    (tmp_path / ".arckit/templates").mkdir()
    result = subprocess.run(
        ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
         "--name", "Second", "--json", "--force"],
        cwd=external / "sub", capture_output=True, text=True, timeout=30,
    )
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == tmp_path / "projects/002-second"


def test_gemini_manifest_records_a_linked_project_folder(tmp_path: Path) -> None:
    repo = tmp_path / "repo"
    (repo / "projects").mkdir(parents=True)
    (repo / "docs").mkdir()
    (tmp_path / "shared/000-global").mkdir(parents=True)
    (repo / "projects/000-global").symlink_to(Path("../../shared/000-global"))
    subprocess.run(["git", "init", "-q"], cwd=repo, check=True)
    manifest_path = repo / "docs/manifest.json"
    manifest_path.write_text(json.dumps({"projects": []}))
    artefact = repo / "projects/000-global/ARC-000-PRIN-v1.0.md"
    artefact.write_text("# Principles\n")
    subprocess.run(
        [sys.executable, ROOT / "extensions/arckit-gemini/hooks/scripts/update-manifest.py"],
        input=json.dumps({"cwd": str(repo), "tool_name": "write_file",
                          "tool_input": {"file_path": str(artefact), "content": "# P\n"}}),
        check=True, text=True, capture_output=True, timeout=30,
    )
    assert "projects/000-global/ARC-000-PRIN-v1.0.md" in manifest_path.read_text()


@pytest.mark.parametrize("inside", ["projects", "projects/001-team"])
@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_a_project_clone_in_a_workspace_outside_git(tmp_path: Path, base: Path, script: str, inside: str) -> None:
    """arch/ has a set-up .arckit and no .git; its projects/ or project folder is its own clone (#1259)."""
    team = tmp_path / "projects/001-team"
    (team / "src").mkdir(parents=True)
    (tmp_path / ".arckit/templates").mkdir(parents=True)
    subprocess.run(["git", "init", "-q"], cwd=tmp_path / inside, check=True)
    result = subprocess.run(
        ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
         "--name", "New", "--json", "--force"],
        cwd=team / "src", capture_output=True, text=True, timeout=30,
    )
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == tmp_path / "projects/002-new"
    hook_utils = runpy.run_path(str(ROOT / "extensions/arckit-gemini/hooks/scripts/hook_utils.py"))
    assert hook_utils["find_repo_root"](str(team / "src")) == str(tmp_path)


# ── Fifth review: a cd out of the session folder, external/ owners and the home folder ──


def test_pages_after_a_cd_into_a_nested_checkout_uses_the_session_folder(tmp_path: Path) -> None:
    add_projects(tmp_path)
    subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
    payments = tmp_path / "services/payments"
    payments.mkdir(parents=True)
    subprocess.run(["git", "init", "-q"], cwd=payments, check=True)

    def run_pages(start: Path) -> str:
        env = dict(os.environ, CLAUDE_PLUGIN_ROOT=str(PLUGIN), CLAUDE_PROJECT_DIR=str(start))
        result = subprocess.run(
            ["node", PLUGIN / "hooks/sync-guides.mjs"],
            cwd=payments, input=json.dumps({"cwd": str(payments), "prompt": "/arckit:pages"}),
            env=env, check=True, text=True, capture_output=True, timeout=60,
        )
        return json.loads(result.stdout)["hookSpecificOutput"]["additionalContext"]

    # A session started in the nested checkout writes nothing (#1248).
    assert run_pages(payments).startswith("## ArcKit Pages: nothing written")
    assert not (tmp_path / "docs").exists()
    # A session started in the repository, after Claude ran cd into the checkout.
    assert "nothing written" not in run_pages(tmp_path)
    assert (tmp_path / "docs/manifest.json").is_file()


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_the_home_folder_never_owns_a_client_repository(tmp_path: Path, base: Path, script: str) -> None:
    home = tmp_path / "home"
    (home / ".arckit/memory").mkdir(parents=True)
    repo = home / "projects/001-acme"
    (repo / "src").mkdir(parents=True)
    subprocess.run(["git", "init", "-q"], cwd=repo, check=True)
    env = {k: v for k, v in os.environ.items() if k != "CLAUDE_PROJECT_DIR"}
    env["HOME"] = str(home)
    result = subprocess.run(
        ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
         "--name", "Second", "--json", "--force"],
        cwd=repo / "src", env=env, capture_output=True, text=True, timeout=30,
    )
    assert result.returncode != 0, result.stdout
    assert sorted(p.name for p in (home / "projects").iterdir()) == ["001-acme"]


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_an_external_checkout_needs_an_owner(tmp_path: Path, base: Path, script: str) -> None:
    lib = tmp_path / "projects/001-acme/external/somelib"
    lib.mkdir(parents=True)
    subprocess.run(["git", "init", "-q"], cwd=lib, check=True)
    result = subprocess.run(
        ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
         "--name", "Second", "--json", "--force"],
        cwd=lib, capture_output=True, text=True, timeout=30,
    )
    assert result.returncode != 0, result.stdout
    assert sorted(p.name for p in (tmp_path / "projects").iterdir()) == ["001-acme"]


def test_gemini_never_takes_the_home_folder_as_owner(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    hook_utils = runpy.run_path(str(ROOT / "extensions/arckit-gemini/hooks/scripts/hook_utils.py"))
    home = tmp_path / "home"
    (home / ".arckit/memory").mkdir(parents=True)
    repo = home / "projects/001-acme"
    (repo / ".git").mkdir(parents=True)
    # ArcKit's own memory/ folder is no sign of an owner; options are.
    assert hook_utils["in_arckit_projects_tree"](str(repo)) is False
    (home / ".arckit/config.json").write_text("{}")
    assert hook_utils["in_arckit_projects_tree"](str(repo)) is True
    monkeypatch.setenv("HOME", str(home))
    assert hook_utils["in_arckit_projects_tree"](str(repo)) is False
    assert hook_utils["find_artefact_root"](str(repo / "ARC-001-REQ-v1.0.md")) is None


# ── Sixth review: shell commands after a cd, client folders, worktrees, Git Bash ──


def _git(cwd: Path, *args: str) -> None:
    subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.com", *args],
                   cwd=cwd, check=True, capture_output=True)


def _repo_with_worktree(repo: Path) -> Path:
    """A repository whose projects aren't committed, with a worktree inside it,
    where Claude Code keeps them."""
    add_projects(repo)
    (repo / ".arckit/templates").mkdir(parents=True)
    _git(repo, "init", "-q")
    (repo / ".gitignore").write_text("projects/\n.arckit/\n.claude/\ndocs/\n")
    _git(repo, "add", ".gitignore")
    _git(repo, "commit", "-q", "-m", "init")
    worktree = repo / ".claude/worktrees/feat"
    _git(repo, "worktree", "add", "-q", "-b", "feat", str(worktree))
    return worktree


def _no_session_env() -> dict:
    return {k: v for k, v in os.environ.items() if k not in ("CLAUDE_PROJECT_DIR", "ARCKIT_SESSION_DIR")}


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_scripts_after_a_cd_use_the_session_folder(tmp_path: Path, base: Path, script: str) -> None:
    repo = tmp_path / "repo"
    worktree = _repo_with_worktree(repo)
    code = repo / "code"
    code.mkdir()
    _git(code, "init", "-q")
    command = ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
               "--name", "Second", "--json", "--force"]
    env = _no_session_env()

    def run(cwd: Path, **extra: str) -> subprocess.CompletedProcess:
        return subprocess.run(command, cwd=cwd, env={**env, **extra}, capture_output=True, text=True, timeout=30)

    # Without the session folder the search stops at the nested checkout and says where.
    refused = run(code)
    assert refused.returncode != 0, refused.stdout
    assert f"stopped at {code}" in refused.stderr, refused.stderr
    # A worktree of the repository is a checkout of its own.
    assert run(worktree, ARCKIT_SESSION_DIR=str(repo)).returncode != 0
    assert sorted(p.name for p in (repo / "projects").iterdir()) == ["001-example"]
    # After Claude runs cd into the nested checkout, the session folder leads back.
    result = run(code, ARCKIT_SESSION_DIR=str(repo))
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == repo / "projects/002-second"


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_a_folder_of_client_repositories_is_not_their_owner(tmp_path: Path, base: Path, script: str) -> None:
    """ArcKit's session hooks create .arckit/memory in a folder whose projects/
    holds numbered client repositories; that doesn't make it their owner, and a
    projects/000-global folder, which /arckit:init creates, does (#1259)."""
    work = tmp_path / "work"
    (work / ".arckit/memory").mkdir(parents=True)
    for name in ("001-acme", "002-beta"):
        (work / "projects" / name / "src").mkdir(parents=True)
        _git(work / "projects" / name, "init", "-q")
    src = work / "projects/001-acme/src"
    command = ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
               "--name", "Third", "--json", "--force"]
    env = _no_session_env()
    refused = subprocess.run(command, cwd=src, env=env, capture_output=True, text=True, timeout=30)
    assert refused.returncode != 0, refused.stdout
    assert sorted(p.name for p in (work / "projects").iterdir()) == ["001-acme", "002-beta"]
    hook_utils = runpy.run_path(str(ROOT / "extensions/arckit-gemini/hooks/scripts/hook_utils.py"))
    assert hook_utils["find_repo_root"](str(src)) is None

    (work / "projects/000-global").mkdir()
    result = subprocess.run(command, cwd=src, env=env, capture_output=True, text=True, timeout=30)
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == work / "projects/003-third"
    assert hook_utils["find_repo_root"](str(src)) == str(work)


def test_pages_in_a_worktree_leaves_the_main_checkout_alone(tmp_path: Path) -> None:
    repo = tmp_path / "repo"
    worktree = _repo_with_worktree(repo)
    (repo / "docs").mkdir()
    (repo / "docs/index.html").write_text("parent site")
    env = dict(_no_session_env(), CLAUDE_PLUGIN_ROOT=str(PLUGIN), CLAUDE_PROJECT_DIR=str(repo))
    result = subprocess.run(
        ["node", PLUGIN / "hooks/sync-guides.mjs"],
        cwd=worktree, input=json.dumps({"cwd": str(worktree), "prompt": "/arckit:pages"}),
        env=env, check=True, text=True, capture_output=True, timeout=60,
    )
    context = json.loads(result.stdout)["hookSpecificOutput"]["additionalContext"]
    assert context.startswith("## ArcKit Pages: nothing written"), context
    assert (repo / "docs/index.html").read_text() == "parent site"
    assert not (repo / "docs/manifest.json").exists()


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
def test_bash_search_ends_at_a_root_that_is_its_own_parent(tmp_path: Path, base: Path) -> None:
    """Git Bash treats // as a root of its own, so dirname // gives //: the
    search must end there rather than loop (#1259)."""
    real = shutil.which("dirname")
    shim = tmp_path / "bin"
    shim.mkdir()
    (shim / "dirname").write_text(
        f'#!/bin/bash\nr="$({real} "$1")"\n[[ "$r" == "/" ]] && r=//\nprintf "%s\\n" "$r"\n')
    (shim / "dirname").chmod(0o755)
    code = tmp_path / "code"
    code.mkdir()
    _git(code, "init", "-q")
    env = dict(_no_session_env(), PATH=f"{shim}{os.pathsep}{os.environ['PATH']}")
    result = subprocess.run(
        ["bash", base / "scripts/bash/create-project.sh", "--name", "x", "--json", "--force"],
        cwd=code, env=env, capture_output=True, text=True, timeout=20,
    )
    assert result.returncode != 0, result.stdout


# ── Seventh review: the start-folder walk, links, Windows forms, Pages ──


def _script(base: Path, script: str, name: str) -> list:
    return ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
            "--name", name, "--json", "--force"]


def _arckit_repo(repo: Path) -> Path:
    """A Git repository with one project, set up for both copies of the scripts."""
    add_projects(repo)
    (repo / ".arckit/templates").mkdir(parents=True)
    _git(repo, "init", "-q")
    return repo


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_scripts_in_a_checkout_inside_a_worktree_never_reach_the_main_checkout(
        tmp_path: Path, base: Path, script: str) -> None:
    repo = tmp_path / "repo"
    worktree = _repo_with_worktree(repo)
    lib = worktree / "lib"
    lib.mkdir()
    _git(lib, "init", "-q")
    env = dict(_no_session_env(), ARCKIT_SESSION_DIR=str(repo))
    refused = subprocess.run(_script(base, script, "Lib"), cwd=lib, env=env, capture_output=True, text=True, timeout=30)
    assert refused.returncode != 0, refused.stdout
    assert sorted(p.name for p in (repo / "projects").iterdir()) == ["001-example"]
    # The worktree's own ArcKit folder is the answer once it has one.
    (worktree / ("projects" if base == PLUGIN else ".arckit")).mkdir()
    result = subprocess.run(_script(base, script, "Lib"), cwd=lib, env=env, capture_output=True, text=True, timeout=30)
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == worktree / "projects/001-lib"


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_scripts_from_a_session_started_in_a_subfolder(tmp_path: Path, base: Path, script: str) -> None:
    repo = _arckit_repo(tmp_path / "repo")
    (repo / "docs").mkdir()
    payments = repo / "services/payments"
    payments.mkdir(parents=True)
    _git(payments, "init", "-q")
    env = dict(_no_session_env(), ARCKIT_SESSION_DIR=str(repo / "docs"))
    result = subprocess.run(_script(base, script, "Pay"), cwd=payments, env=env, capture_output=True, text=True, timeout=30)
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == repo / "projects/002-pay"


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_the_session_folder_does_not_make_a_client_folder_their_owner(tmp_path: Path, base: Path, script: str) -> None:
    work = tmp_path / "work"
    (work / ".arckit/memory").mkdir(parents=True)
    acme = work / "projects/001-acme"
    (acme / "src").mkdir(parents=True)
    _git(acme, "init", "-q")
    env = dict(_no_session_env(), ARCKIT_SESSION_DIR=str(work))
    refused = subprocess.run(_script(base, script, "Four"), cwd=acme / "src", env=env, capture_output=True, text=True, timeout=30)
    assert refused.returncode != 0, refused.stdout
    assert sorted(p.name for p in (work / "projects").iterdir()) == ["001-acme"]


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_scripts_keep_a_projects_folder_linked_from_its_own_checkout(tmp_path: Path, base: Path, script: str) -> None:
    owner = tmp_path / "owner"
    (owner / ".arckit/templates").mkdir(parents=True)
    _git(owner, "init", "-q")
    store = tmp_path / "store/projects"
    (store / "001-x").mkdir(parents=True)
    _git(store, "init", "-q")
    (owner / "projects").symlink_to(store, target_is_directory=True)
    here = owner / "projects/001-x"
    # The shell names the folder by the link, as Claude Code's shell does after a cd.
    env = dict(_no_session_env(), PWD=str(here))
    result = subprocess.run(_script(base, script, "Linked"), cwd=here, env=env, capture_output=True, text=True, timeout=30)
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == owner / "projects/002-linked"


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_scripts_take_a_submodule_kept_in_a_folder_called_worktrees(tmp_path: Path, base: Path, script: str) -> None:
    repo = _arckit_repo(tmp_path / "repo")
    lib = repo / "worktrees/lib"
    lib.mkdir(parents=True)
    (repo / ".git/modules/worktrees/lib").mkdir(parents=True)
    (lib / ".git").write_text("gitdir: ../../.git/modules/worktrees/lib\n")
    env = dict(_no_session_env(), ARCKIT_SESSION_DIR=str(repo))
    result = subprocess.run(_script(base, script, "Sub"), cwd=lib, env=env, capture_output=True, text=True, timeout=30)
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == repo / "projects/002-sub"


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_scripts_print_the_session_folder_in_the_shell_form(tmp_path: Path, base: Path, script: str) -> None:
    """On Windows the session folder arrives as C:\\...; the shell's own form
    goes into the JSON. Stood in for here by a folder named another way."""
    repo = _arckit_repo(tmp_path / "repo")
    code = repo / "code"
    code.mkdir()
    _git(code, "init", "-q")
    env = dict(_no_session_env(), ARCKIT_SESSION_DIR=f"{repo}/code/..")
    result = subprocess.run(_script(base, script, "Form"), cwd=code, env=env, capture_output=True, text=True, timeout=30)
    assert result.returncode == 0, result.stderr
    assert json.loads(result.stdout)["project_dir"] == str(repo / "projects/002-form")


def test_gemini_finds_an_artefact_at_any_depth_from_a_nested_checkout(tmp_path: Path) -> None:
    hook_utils = runpy.run_path(str(ROOT / "extensions/arckit-gemini/hooks/scripts/hook_utils.py"))
    owner = _arckit_repo(tmp_path / "owner")
    app = owner / "app"
    app.mkdir()
    _git(app, "init", "-q")
    deep = owner / "projects/001-example/vendors/acme/round2/ARC-001-HLDR-v1.0.md"
    assert hook_utils["find_artefact_root"](str(deep)) == str(owner)
    assert hook_utils["find_write_root"](str(deep), str(app)) == str(owner)


def test_gemini_path_below_two_windows_drives(monkeypatch: pytest.MonkeyPatch) -> None:
    """Windows' relpath raises ValueError for paths on two drives."""
    hook_utils = runpy.run_path(str(ROOT / "extensions/arckit-gemini/hooks/scripts/hook_utils.py"))

    def relpath(path, start=None):
        raise ValueError("path is on mount 'D:', start on mount 'C:'")

    monkeypatch.setattr(os.path, "relpath", relpath)
    assert hook_utils["path_below"]("/work", "/data/repo/projects/001-x/ARC-001-REQ-v1.0.md") is None


PAGES_BODY = (PLUGIN / "commands/pages.md").read_text()


@pytest.mark.parametrize("plugin", [PLUGIN, CODEX], ids=["claude", "codex"])
@pytest.mark.parametrize("prompt, notice", [
    ("/arckit:pages", True),
    (PAGES_BODY, True),
    ("<command-message>arckit:pages is running</command-message>\n<command-name>/arckit:pages</command-name>\n" + PAGES_BODY, True),
    ("Here is the subagent's report.\n\n> # ArcKit: Documentation Site Generator\n\nPlease fix the bug it found.", False),
    ("Review this diff:\n+description: Generate documentation site with governance dashboard\n", False),
    ("What does this command do?\n\n" + PAGES_BODY, False),
], ids=["raw", "body", "wrapped-body", "quoted-heading", "quoted-description", "pasted-file"])
def test_pages_says_nothing_was_written_only_for_a_pages_run(tmp_path: Path, plugin: Path, prompt: str, notice: bool) -> None:
    if plugin == CODEX and not (CODEX / "config/doc-types.mjs").exists():
        pytest.skip("run scripts/converter.py to generate the Codex hook assets")
    _git(tmp_path, "init", "-q")
    result = subprocess.run(
        ["node", plugin / "hooks/sync-guides.mjs"],
        cwd=tmp_path, input=json.dumps({"cwd": str(tmp_path), "prompt": prompt}),
        env=dict(_no_session_env(), CLAUDE_PLUGIN_ROOT=str(PLUGIN), CODEX_PLUGIN_ROOT=str(PLUGIN)),
        check=True, text=True, capture_output=True, timeout=30,
    )
    if notice:
        context = json.loads(result.stdout)["hookSpecificOutput"]["additionalContext"]
        assert context.startswith("## ArcKit Pages: nothing written"), context
    else:
        assert result.stdout.strip() == "", result.stdout
    assert not (tmp_path / "docs").exists()
