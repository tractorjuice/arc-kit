"""Pages and project creation must never walk past a child checkout (#1248),
and every copy of the search gives the same answer (#1259)."""

import json
import os
import re
import runpy
import shutil
import subprocess
import sys
import time
import unicodedata
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
PLUGIN = ROOT / "plugins/arckit-claude"
CODEX = ROOT / "extensions/arckit-codex"
GEMINI = ROOT / "extensions/arckit-gemini/hooks/scripts"
# Built by `npm run build` in extensions/arckit-paperclip, as CI does before pytest.
PAPERCLIP_LIB = ROOT / "extensions/arckit-paperclip/dist/lib/arckit.js"
CASES = json.loads((ROOT / "tests/plugin/fixtures/repo-discovery-cases.json").read_text())["cases"]
TITLE_CASES = json.loads((ROOT / "tests/plugin/fixtures/title-cases.json").read_text())["cases"]
MARKDOWN_CASES = json.loads((ROOT / "tests/plugin/fixtures/markdown-cases.json").read_text())


def add_projects(root: Path) -> None:
    project = root / "projects/001-example"
    project.mkdir(parents=True)
    (project / "ARC-001-REQ-v1.0.md").write_text("# Requirements\n")


def _git(cwd: Path, *args: str) -> None:
    subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.com", *args],
                   cwd=cwd, check=True, capture_output=True)


def _no_session_env() -> dict:
    return {k: v for k, v in os.environ.items() if k not in ("CLAUDE_PROJECT_DIR", "ARCKIT_SESSION_DIR")}


def _script(base: Path, script: str, name: str) -> list:
    return ["bash" if script.endswith(".sh") else sys.executable, base / "scripts" / script,
            "--name", name, "--json", "--force"]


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
            env=dict(_no_session_env(), CLAUDE_PLUGIN_ROOT=str(PLUGIN), CODEX_PLUGIN_ROOT=str(PLUGIN)),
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
        return subprocess.run(_script(base, script, "New"), cwd=workspace / "src/deep",
                              env=_no_session_env(), capture_output=True, text=True, timeout=30)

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


# ── Every copy of the search, over one table of layouts ──


def _build(box: Path, layout: dict) -> None:
    """Make a layout's folders. A folder holding projects/ also gets the
    .arckit/ folder that the CLI's copies of the scripts look for."""
    for name in layout.get("projects", []):
        (box / name).mkdir(parents=True, exist_ok=True)
        (box / name).parent.parent.joinpath(".arckit").mkdir(exist_ok=True)
    for name in layout.get("dirs", []):
        (box / name).mkdir(parents=True, exist_ok=True)
        if Path(name).name == "projects":
            (box / name).parent.joinpath(".arckit").mkdir(exist_ok=True)
    for name in layout.get("git", []):
        (box / name / ".git").mkdir(parents=True, exist_ok=True)
    for kind in ("submodules", "worktrees"):
        for name in layout.get(kind, []):
            git_dir = box / "git-dirs" / name.replace("/", "-")
            git_dir.mkdir(parents=True)
            # Only a linked worktree's Git directory holds a commondir file.
            if kind == "worktrees":
                (git_dir / "commondir").write_text("../..\n")
            (box / name).mkdir(parents=True, exist_ok=True)
            (box / name / ".git").write_text(f"gitdir: {git_dir}\n")
    for name in layout.get("files", []):
        (box / name).parent.mkdir(parents=True, exist_ok=True)
        (box / name).write_text("{}")
    for link, target in layout.get("links", {}).items():
        (box / link).symlink_to(box / target, target_is_directory=True)
        if Path(link).name == "projects":
            (box / link).parent.joinpath(".arckit").mkdir(exist_ok=True)
    (box / layout["cwd"]).mkdir(parents=True, exist_ok=True)


def _search(copy: str, cwd: Path, env: dict):
    """What one copy of the search finds from cwd, or None."""
    if copy == "gemini":
        code = "import sys; sys.path.insert(0, sys.argv[1]); import hook_utils; print(hook_utils.find_repo_root(sys.argv[2]) or '')"
        command = [sys.executable, "-c", code, str(GEMINI), str(cwd)]
    elif copy == "paperclip":
        code = ("const [lib, cwd] = process.argv.slice(1); const { findRepoRoot } = await import(lib);"
                " try { console.log(findRepoRoot(cwd)); } catch (e) { console.error(e.message); }")
        command = ["node", "--input-type=module", "-e", code, PAPERCLIP_LIB.as_uri(), str(cwd)]
    else:
        base = ROOT if copy.startswith("cli") else PLUGIN
        if copy.endswith("bash"):
            command = ["bash", "-c", '. "$1" && find_repo_root', "probe", str(base / "scripts/bash/common.sh")]
        else:
            code = "import sys; sys.path.insert(0, sys.argv[1]); import common; print(common.find_repo_root())"
            command = [sys.executable, "-c", code, str(base / "scripts/python")]
    # PWD names the folder as Claude Code's shell does after a cd, links kept.
    result = subprocess.run(command, cwd=cwd, env={**env, "PWD": str(cwd)}, capture_output=True, text=True, timeout=30)
    assert result.returncode == 0 or "Not in an ArcKit project" in result.stderr, result.stderr
    return result.stdout.strip() or None


@pytest.mark.parametrize("copy", ["gemini", "cli-bash", "cli-python", "plugin-bash", "plugin-python", "paperclip"])
@pytest.mark.parametrize("layout", CASES, ids=[case["name"] for case in CASES])
def test_search(tmp_path: Path, layout: dict, copy: str) -> None:
    if copy == "paperclip" and not PAPERCLIP_LIB.exists():
        pytest.skip("run `npm ci && npm run build` in extensions/arckit-paperclip")
    if layout.get("ignores_case"):
        (tmp_path / "Case").mkdir()
        if not (tmp_path / "case").exists():
            pytest.skip("this disk minds letter case")
    _build(tmp_path, layout)

    def expected(key: str):
        name = layout.get("any_projects_folder", layout[key])
        return None if name is None else str(tmp_path / name)

    env = _no_session_env()
    if "home" in layout:
        env["HOME"] = str(tmp_path / layout["home"])
    cwd = tmp_path / layout["cwd"]
    assert _search(copy, cwd, env) == expected("without_start"), "start folder not known"
    # Paperclip's worker is told no start folder, like the Gemini hooks.
    if copy not in ("gemini", "paperclip"):
        # Shell commands get the start folder from ArcKit's session hook.
        env["ARCKIT_SESSION_DIR"] = str(tmp_path / layout["start"])
        assert _search(copy, cwd, env) == expected("with_start"), "start folder known"


# ── The scripts ──


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_first_project_from_a_projects_checkout(tmp_path: Path, base: Path, script: str) -> None:
    """projects/ kept as its own repository, with no project in it yet (#1259)."""
    (tmp_path / ".arckit").mkdir()
    _git(tmp_path, "init", "-q")
    projects = tmp_path / "projects"
    projects.mkdir()
    (projects / "README.md").write_text("# Projects\n")
    _git(projects, "init", "-q")
    result = subprocess.run(_script(base, script, "First"), cwd=projects, env=_no_session_env(),
                            capture_output=True, text=True, timeout=30)
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == projects / "001-first"


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("script", ["bash/create-project.sh", "python/create-project.py"])
def test_scripts_after_a_cd_use_the_session_folder(tmp_path: Path, base: Path, script: str) -> None:
    repo = tmp_path / "repo"
    add_projects(repo)
    (repo / ".arckit").mkdir()
    _git(repo, "init", "-q")
    code = repo / "code"
    code.mkdir()
    _git(code, "init", "-q")

    def run(**session: str) -> subprocess.CompletedProcess:
        return subprocess.run(_script(base, script, "Second"), cwd=code, env={**_no_session_env(), **session},
                              capture_output=True, text=True, timeout=30)

    # Without the session folder the search stops at the nested checkout and says where.
    refused = run()
    assert refused.returncode != 0, refused.stdout
    assert f"stopped at {code}" in refused.stderr, refused.stderr
    assert sorted(p.name for p in (repo / "projects").iterdir()) == ["001-example"]
    # After Claude runs cd into the nested checkout, the session folder leads back.
    result = run(ARCKIT_SESSION_DIR=str(repo))
    assert result.returncode == 0, result.stderr
    assert json.loads(result.stdout)["project_dir"] == str(repo / "projects/002-second")


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
@pytest.mark.parametrize("command", [
    ["bash", "bash/create-project.sh", "--name", "x", "--json", "--force"],
    [sys.executable, "python/create-project.py", "--name", "x", "--json", "--force"],
], ids=["bash", "python"])
def test_scripts_end_at_a_root_spelled_with_two_slashes(tmp_path: Path, base: Path, command: list) -> None:
    """Git Bash names a root of its own //, and any shell keeps //folder as
    given: the search must end there rather than loop (#1259)."""
    _git(tmp_path, "init", "-q")
    program, script, *args = command
    result = subprocess.run(
        ["bash", "-c", 'cd "/$1" && shift && "$@"', "probe", str(tmp_path), program, str(base / "scripts" / script), *args],
        env=_no_session_env(), capture_output=True, text=True, timeout=20,
    )
    assert result.returncode != 0, result.stdout
    assert "Not in an ArcKit project" in result.stderr, result.stderr


@pytest.mark.parametrize("base", [ROOT, PLUGIN], ids=["cli", "plugin"])
def test_python_scripts_go_by_where_a_linked_folder_really_is(tmp_path: Path, base: Path) -> None:
    """The folder that holds the link has a projects/ folder of other clones,
    which must stay as it is (#1259)."""
    (tmp_path / "projects/clone").mkdir(parents=True)
    (tmp_path / ".arckit").mkdir()

    def create_from_link(repo: Path) -> subprocess.CompletedProcess:
        service = repo / "services/svc"
        service.mkdir(parents=True)
        _git(repo, "init", "-q")
        link = tmp_path / f"link-to-{repo.name}"
        link.symlink_to(service, target_is_directory=True)
        return subprocess.run(_script(base, "python/create-project.py", "New"), cwd=link,
                              env={**_no_session_env(), "PWD": str(link)}, capture_output=True, text=True, timeout=30)

    arckit_repo = tmp_path / "work/arckit-repo"
    add_projects(arckit_repo)
    (arckit_repo / ".arckit").mkdir()
    result = create_from_link(arckit_repo)
    assert result.returncode == 0, result.stderr
    assert Path(json.loads(result.stdout)["project_dir"]) == arckit_repo / "projects/002-new"

    plain_repo = tmp_path / "work/plain-repo"
    result = create_from_link(plain_repo)
    assert result.returncode != 0, result.stdout
    assert f"stopped at {plain_repo}" in result.stderr, result.stderr
    assert sorted(p.name for p in (tmp_path / "projects").iterdir()) == ["clone"]


# ── Pages ──


def _run_pages(cwd: Path, start: Path) -> str:
    result = subprocess.run(
        ["node", PLUGIN / "hooks/sync-guides.mjs"],
        cwd=cwd, input=json.dumps({"cwd": str(cwd), "prompt": "/arckit:pages"}),
        env=dict(_no_session_env(), CLAUDE_PLUGIN_ROOT=str(PLUGIN), CLAUDE_PROJECT_DIR=str(start)),
        check=True, text=True, capture_output=True, timeout=60,
    )
    return json.loads(result.stdout)["hookSpecificOutput"]["additionalContext"]


def test_pages_after_a_cd_into_a_nested_checkout_uses_the_session_folder(tmp_path: Path) -> None:
    add_projects(tmp_path)
    _git(tmp_path, "init", "-q")
    payments = tmp_path / "services/payments"
    payments.mkdir(parents=True)
    _git(payments, "init", "-q")
    # A session started in the nested checkout writes nothing (#1248).
    assert _run_pages(payments, start=payments).startswith("## ArcKit Pages: nothing written")
    assert not (tmp_path / "docs").exists()
    # A session started in the repository, after Claude ran cd into the checkout.
    assert "nothing written" not in _run_pages(payments, start=tmp_path)
    assert (tmp_path / "docs/manifest.json").is_file()


def _files(root: Path) -> dict:
    """Every file and folder below root but Git's own, with the files' contents."""
    return {str(p.relative_to(root)): p.read_bytes() if p.is_file() else None
            for p in root.rglob("*") if ".git" not in p.parts}


@pytest.mark.parametrize("start_known", [True, False], ids=["start-known", "start-unknown"])
@pytest.mark.parametrize("entry", [
    "child/src", "shortcut", ".claude/worktrees/feat",
    "projects/001-example/external/feat", "projects/001-example/external/feat-relative",
])
def test_the_repository_around_a_checkout_stays_as_it_was(tmp_path: Path, entry: str, start_known: bool) -> None:
    """Pages and project creation from a nested checkout, from a link into the
    middle of it (#1275), and from a linked worktree, also one under external/
    (#1274). The projects aren't committed, so a worktree holds none."""
    repo = tmp_path / "repo"
    add_projects(repo)
    (repo / ".arckit").mkdir()
    (repo / "docs").mkdir()
    (repo / "docs/index.html").write_text("parent site")
    _git(repo, "init", "-q")
    _git(repo, "commit", "-q", "--allow-empty", "-m", "init")
    (repo / "child/src").mkdir(parents=True)
    _git(repo / "child", "init", "-q")
    (repo / "shortcut").symlink_to(Path("child/src"), target_is_directory=True)
    cwd = repo / entry
    if "feat" in entry:
        _git(repo, "worktree", "add", "-q", "--detach", str(cwd))
    if entry.endswith("-relative"):  # as Git writes it with worktree.useRelativePaths
        git_dir = (cwd / ".git").read_text().removeprefix("gitdir: ").strip()
        (cwd / ".git").write_text(f"gitdir: {os.path.relpath(git_dir, cwd)}\n")
        _git(cwd, "status")
    before = _files(repo)

    # PWD names the folder as the shell does after a cd, links kept.
    env = {**_no_session_env(), "PWD": str(cwd), **({"CLAUDE_PROJECT_DIR": str(cwd)} if start_known else {})}
    for plugin in (PLUGIN, CODEX) if (CODEX / "config/doc-types.mjs").exists() else (PLUGIN,):
        result = subprocess.run(
            ["node", plugin / "hooks/sync-guides.mjs"], cwd=cwd, env={**env, "CLAUDE_PLUGIN_ROOT": str(PLUGIN), "CODEX_PLUGIN_ROOT": str(PLUGIN)},
            input=json.dumps({"cwd": str(cwd), "prompt": "/arckit:pages"}), check=True, text=True, capture_output=True, timeout=60,
        )
        assert "## ArcKit Pages: nothing written" in result.stdout, plugin.name
        assert _files(repo) == before, plugin.name
    for base in (ROOT, PLUGIN):
        for script in ("bash/create-project.sh", "python/create-project.py"):
            result = subprocess.run(_script(base, script, "New"), cwd=cwd, env=env, capture_output=True, text=True, timeout=30)
            assert "Not in an ArcKit project" in result.stderr, (base.name, script, result.stdout)
            assert _files(repo) == before, (base.name, script)


# The text the command expands to. A hook is given the line as it was typed, so
# a prompt with this in it was pasted.
PAGES_BODY = (PLUGIN / "commands/pages.md").read_text().replace("$ARGUMENTS", "")


@pytest.mark.parametrize("plugin", [PLUGIN, CODEX], ids=["claude", "codex"])
@pytest.mark.parametrize("prompt, notice", [
    ("/arckit:pages", True),
    (PAGES_BODY, False),
    ("<command-message>arckit:pages is running</command-message>\n<command-name>/arckit:pages</command-name>\n" + PAGES_BODY, False),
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


def test_commands_fed_by_a_prompt_hook_say_what_to_do_without_it() -> None:
    """A prompt hook adds nothing when no ArcKit project is found, and doesn't run
    at all when Claude starts the command itself through the Skill tool (#1281). So
    a command that relies on one must not report an answer it was never given."""
    hooks = json.loads((PLUGIN / "hooks/hooks.json").read_text())["hooks"]["UserPromptSubmit"]
    commands = [group["matcher"].removeprefix("/arckit:") for group in hooks
                if group["matcher"].startswith("/arckit:")]
    assert {"search", "impact", "health", "pages"} <= set(commands)
    without_it = (r"If (?:no hook (?:data|context) is present"
                  r"|the hook (?:data|block) is (?:not present|missing))")
    for command in commands:
        text = (PLUGIN / f"commands/{command}.md").read_text()
        assert re.search(without_it, text), command
    for command in ("search", "impact"):
        assert "no ArcKit project" in (PLUGIN / f"commands/{command}.md").read_text(), command


def test_pages_is_not_reported_as_built_without_its_hook() -> None:
    """The hook builds the site, so without its output there is no site to report (#1281)."""
    text = (PLUGIN / "commands/pages.md").read_text()
    paragraphs = text.split("\n\n")
    fallback = [p for p in paragraphs if p.startswith("**If no hook context is present**")]
    assert len(fallback) == 1, "Pages says once what to do without the hook's output"
    # An earlier run's output can still be in the conversation, so the text asks for this run's.
    for words in ("the site was not built", "type `/arckit:pages`", "Skip everything below", "an earlier run"):
        assert words in fallback[0], words
    # It knows the hook's output by its headings, so a renamed one would turn every good run into "not built".
    headings = re.findall(r'"([^"]+)"', fallback[0])
    assert len(headings) == 2
    for hook in (PLUGIN / "hooks/sync-guides.mjs", CODEX / "hooks/sync-guides.mjs"):
        for heading in headings:
            assert f"`## {heading}" in hook.read_text(), f"{heading}: {hook}"
    # Everything that tells Claude to report the site comes after the exception or repeats it.
    report = [p for p in paragraphs if p.startswith("**CRITICAL: Otherwise")]
    assert len(report) == 1
    assert paragraphs.index(fallback[0]) < paragraphs.index(report[0])
    assert "no hook context for this run" in paragraphs[-1], "the closing reminder leaves the exception out"
    assert "hook runs before this command" not in text, "not when Claude starts it"


# ── The Gemini hooks ──


def _gemini_write(cwd: Path, path: Path, content: str = "# Requirements\n") -> None:
    subprocess.run(
        [sys.executable, GEMINI / "update-manifest.py"],
        input=json.dumps({"cwd": str(cwd), "tool_name": "write_file",
                          "tool_input": {"file_path": str(path), "content": content}}),
        check=True, text=True, capture_output=True, timeout=30,
    )


def _manifest(repo: Path) -> Path:
    (repo / "docs").mkdir(exist_ok=True)
    path = repo / "docs/manifest.json"
    path.write_text(json.dumps({"projects": []}))
    return path


def test_gemini_manifest_follows_the_file_from_a_nested_checkout(tmp_path: Path) -> None:
    """A write into the parent's projects from a nested checkout updates the parent's manifest (#1259)."""
    add_projects(tmp_path)
    manifest = _manifest(tmp_path)
    app = tmp_path / "app"
    app.mkdir()
    _git(app, "init", "-q")
    deep = tmp_path / "projects/001-example/vendors/acme/round2/ARC-001-HLDR-v1.0.md"
    for path in (tmp_path / "projects/001-example/ARC-001-REQ-v1.0.md", tmp_path / "projects/shared/ARC-001-STKE-v1.0.md", deep):
        _gemini_write(app, path)
    paths = [d["path"] for p in json.loads(manifest.read_text())["projects"] for d in p["documents"]]
    assert paths == ["projects/001-example/ARC-001-REQ-v1.0.md",
                     "projects/001-example/vendors/acme/round2/ARC-001-HLDR-v1.0.md",
                     "projects/shared/ARC-001-STKE-v1.0.md"]


def test_gemini_takes_table_rows_out_of_an_older_index(tmp_path: Path) -> None:
    """An index from an older /arckit:pages repeats text from the documents; a published one must not."""
    add_projects(tmp_path)
    manifest = _manifest(tmp_path)
    node = {"title": "Risk Register", "owner": "Jane Architect"}
    for path in ("projects/001-example/ARC-001-REQ-v1.0.md", "projects/000-global/ARC-000-PRIN-v1.0.md"):
        (tmp_path / path).parent.mkdir(parents=True, exist_ok=True)
        manifest.write_text(json.dumps({"dependencyGraph": {"nodes": {
            "ARC-001-RISK-v1.0": {**node, "controlFields": {"Description": "marmalade"}}}, "edges": []}}))
        _gemini_write(tmp_path, tmp_path / path)
        index = json.loads(manifest.read_text())
        assert path in json.dumps(index), "the new document is in the index"
        assert index["dependencyGraph"] == {"nodes": {"ARC-001-RISK-v1.0": node}, "edges": []}


@pytest.mark.parametrize("graph, cleaned", [
    ({"nodes": [{"title": "Plan", "controlFields": {"Description": "marmalade"}}]}, {"nodes": [{"title": "Plan"}]}),
    ({"nodes": {"ARC-001-RISK-v1.0": "marmalade jar", "ARC-001-REQ-v1.0": None}}, None),
    ({"nodes": "none"}, None), ([], None), ("none", None), (None, None),
], ids=["list-of-nodes", "nodes-without-details", "nodes-as-text", "list", "text", "null"])
def test_gemini_records_a_document_whatever_the_shape_of_the_graph(tmp_path: Path, graph: object, cleaned: object) -> None:
    add_projects(tmp_path)
    manifest = _manifest(tmp_path)
    manifest.write_text(json.dumps({"dependencyGraph": graph, "projects": []}))
    _gemini_write(tmp_path, tmp_path / "projects/001-example/ARC-001-REQ-v1.0.md")
    index = json.loads(manifest.read_text())
    assert [p["id"] for p in index["projects"]] == ["001-example"]
    assert index["dependencyGraph"] == (cleaned or graph)


@pytest.mark.parametrize("index", ["[]", "{"])
def test_gemini_leaves_an_index_that_is_not_an_object_alone(tmp_path: Path, index: str) -> None:
    add_projects(tmp_path)
    manifest = _manifest(tmp_path)
    manifest.write_text(index)
    _gemini_write(tmp_path, tmp_path / "projects/001-example/ARC-001-REQ-v1.0.md")
    assert manifest.read_text() == index


@pytest.mark.parametrize("case", TITLE_CASES, ids=[case["name"] for case in TITLE_CASES])
def test_gemini_gives_a_document_the_title_its_readers_see(tmp_path: Path, case: dict) -> None:
    add_projects(tmp_path)
    document = tmp_path / "projects/001-example/decisions/ARC-001-ADR-001-v1.0.md"
    document.parent.mkdir(parents=True)

    def title(content: str) -> str:
        manifest = _manifest(tmp_path)
        _gemini_write(tmp_path, document, content)
        return json.loads(manifest.read_text())["projects"][0]["decisions"][0]["title"]

    assert title(case["text"]) == (case["title"] or title("No heading.\n"))


@pytest.mark.parametrize("case", MARKDOWN_CASES["kinds"] + MARKDOWN_CASES["unlike"], ids=lambda case: case["name"])
def test_gemini_knows_what_each_line_is(case: dict) -> None:
    """To its copy, the names of a table's columns are text, because no title is in either."""
    blocks = runpy.run_path(str(GEMINI / "document_title.py"))["Blocks"](re.sub("\r\n?", "\n", case["text"]))
    for line in blocks.texts:
        blocks.read(line)
    blocks.finish()
    names = {"p": "text", "+": "text", "h": "text", "html+": "html", "-": "", "table": "text", "table+": "table"}
    kinds = [re.sub(r"^h\d.*", "heading", kind.lstrip(">")) for kind in case["kinds"].split(", ")]
    assert [line.kind for line in blocks.lines] == [names.get(kind, kind) for kind in kinds]


EMPTY_LINES_IN = [
    ("", ""), ("- " * 99 + "x\n", ""), ("> - x\n", ""), ("    x\n", ""), ("| a | b |\n|---|---|\n", ""), ("<div>\n", ""),
    ("```\n", "```\n"), ("<pre>\n", "</pre>\n"), ("<div><pre>\n\n", "</pre>\n"), ("<?x\n", "?>\n"), ("<!X\n", ">\n"),
    ("<![CDATA[\n", "]]>\n"), ("<!--\n", "-->\n"), ("a <!--\n", "-->\n"), ("<div>\n```\n", "```\n</div>\n"),
]


@pytest.mark.parametrize(("opens", "closes"), EMPTY_LINES_IN)
def test_gemini_reads_empty_lines_after_one_that_changes_nothing_quickly(opens: str, closes: str) -> None:
    """Once an empty line has changed nothing, the ones after it can't either, so they aren't read through."""
    blocks = runpy.run_path(str(GEMINI / "document_title.py"))["Blocks"](opens + "\n \t" * 1000 + "\n" + closes + "# Use Postgres\n")
    read_through = 0
    def indent(measure=blocks.indent):
        nonlocal read_through
        read_through += 1
        return measure()
    blocks.indent = indent
    on_empty_lines = 0
    for line in blocks.texts:
        before = read_through
        blocks.read(line)
        on_empty_lines += 0 if line.strip(" \t") else read_through - before
    assert on_empty_lines < 50


@pytest.mark.parametrize(("opens", "closes"), EMPTY_LINES_IN)
@pytest.mark.parametrize("ending", [True, False], ids=["then-a-title", "to-the-end"])
def test_gemini_takes_the_empty_lines_after_one_that_changes_nothing_in_one_go(opens: str, closes: str, ending: bool) -> None:
    """A step or a record for each of millions of empty lines takes the hook past its five seconds on a slower computer."""
    text = opens + "\n \t" * 1000 + "\n" + (closes + "# Use Postgres\n" if ending else "")
    blocks = runpy.run_path(str(GEMINI / "document_title.py"))["Blocks"](text)
    steps = 0
    def counted(step):
        def counting(*args):
            nonlocal steps
            steps += 1
            return step(*args)
        return counting
    blocks.read, blocks.take_empty_lines = counted(blocks.read), counted(blocks.take_empty_lines)
    blocks.title()
    assert steps < 50
    assert len(set(map(id, blocks.lines))) < 50


def test_gemini_keeps_one_record_for_the_lines_of_a_kind_that_have_nothing_else_to_them() -> None:
    """Making a record for each of millions of short lines takes time and memory, so they share one."""
    blocks = runpy.run_path(str(GEMINI / "document_title.py"))["Blocks"]("a\n" * 500 + ">\n" * 500 + "- a\n" * 500 + "```\n" + "x\n" * 500 + "```\n# Use Postgres\n")
    assert blocks.title() == "Use Postgres"
    assert len(set(map(id, blocks.lines))) < 50


def test_gemini_gives_each_empty_line_it_takes_in_one_go_the_record_that_reading_it_would() -> None:
    """Taking a run of empty lines at once mustn't change what any line is, or which line comes next."""
    blocks_of = runpy.run_path(str(GEMINI / "document_title.py"))["Blocks"]
    texts = [case["text"] for case in MARKDOWN_CASES["kinds"] + MARKDOWN_CASES["unlike"] + MARKDOWN_CASES["shown"] + TITLE_CASES]
    texts += [opens + "\n \t" * 3 + "\n" + closes + more for opens, closes in EMPTY_LINES_IN
              for more in ("# Use Postgres\n", "x\n\n \n\t\ny\n\n# Use Postgres\n", "\n\n", "", "```markdown\n# Use Postgres\n\n\n\n```\n")]
    # To Markdown, a line of other space isn't empty
    texts += [opens + ("\n \t" * 3 + "\n" + odd) * 2 + "\n" + closes + "# Use Postgres\n" for opens, closes in EMPTY_LINES_IN
              for odd in ("\u00a0", "\f", "\v", "\u3000", "\u2028", "\x85")]
    for text in map(lambda text: re.sub("\r\n?", "\n", text), texts):
        one_by_one, at_once = blocks_of(text), blocks_of(text)
        for line in one_by_one.texts:
            one_by_one.read(line)
        one_by_one.finish()
        at_once.title()
        records = [[(line.kind, line.level, line.title, line.opens, line.closes) for line in blocks.lines] for blocks in (one_by_one, at_once)]
        assert records[1] == records[0][:len(records[1])], text


@pytest.mark.parametrize("content", [
    "# Use Postgres\n" + "x <!--\n" * 100000,
    "```" + "\t" * 50000 + "x\n```\n# Use Postgres\n",
    "- <code>\n\n" * 40000 + "</code>\n\n# Use Postgres\n",
    "- " * 99 + "x\n" + "\n" * 500000 + "# Use Postgres\n",
    "> " + "- " * 98 + "x\n" + ">\n" * 500000 + "\n# Use Postgres\n",
    "# Use Postgres " + "<?x <!X " * 60000 + "\n",
    "- " * 99 + "x\n" + "\n" * 4000000 + "# Use Postgres\n",
    "- " * 99 + "x\n" + " \n\t\n" * 2000000 + "# Use Postgres\n",
    "x\n\n\n\n" * 40000 + "# Use Postgres\n",
], ids=["open-comments", "tabs-after-a-fence", "open-code-in-lists", "empty-lines-in-deep-lists", "the-same-in-a-quotation", "open-instructions",
        "four-megabytes-of-empty-lines", "the-same-with-spaces-and-tabs", "many-short-runs-of-empty-lines"])
def test_gemini_indexes_a_hostile_document_in_time(tmp_path: Path, content: str) -> None:
    """Gemini stops the hook after five seconds, and each of these took longer."""
    add_projects(tmp_path)
    manifest = _manifest(tmp_path)
    document = tmp_path / "projects/001-example/decisions/ARC-001-ADR-001-v1.0.md"
    document.parent.mkdir(parents=True)
    started = time.monotonic()
    _gemini_write(tmp_path, document, content)
    assert time.monotonic() - started < 4
    assert "Use Postgres" in manifest.read_text()


@pytest.mark.parametrize("kind", ["folder", "link", "clone", "submodule"])
def test_gemini_leaves_a_document_that_git_ignores_out_of_the_index(tmp_path: Path, kind: str) -> None:
    """Git gives no answer for a file past a link or in a submodule, so the hook asks about the link, or in the submodule."""
    repo = tmp_path / "repo"
    add_projects(repo)
    secret = repo / "projects/002-secret"
    if kind == "link":
        (tmp_path / "shared").mkdir()
        secret.symlink_to(tmp_path / "shared", target_is_directory=True)
    else:
        secret.mkdir()
    _git(repo, "init", "-q")
    if kind == "clone":
        _git(secret, "init", "-q")
    if kind == "submodule":
        _git(secret, "init", "-q")
        (secret / ".gitignore").write_text("*-REQ-*\n*-RISK-*\n")
        (secret / "ARC-002-RISK-v1.0.md").write_text("# Risks\n")
        _git(secret, "add", "-f", "ARC-002-RISK-v1.0.md")  # in Git, whatever the rules say
        for checkout, path in ((secret, "."), (repo, "projects/002-secret")):
            _git(checkout, "add", path)
            _git(checkout, "commit", "-qm", "init")
    else:
        (repo / ".gitignore").write_text("projects/002-secret\n")
    manifest = _manifest(repo)
    for path in ("002-secret/ARC-002-REQ-v1.0.md", "001-example/ARC-001-REQ-v1.0.md"):
        _gemini_write(repo, repo / "projects" / path)
    if kind == "submodule":
        for name in ("ARC-002-STKE-v1.0.md", "ARC-002-RISK-v1.0.md"):
            _gemini_write(repo, secret / name)
    listed = sorted(d["documentId"] for p in json.loads(manifest.read_text())["projects"] for d in p["documents"])
    assert listed == ["ARC-001-REQ-v1.0"] + (["ARC-002-RISK-v1.0", "ARC-002-STKE-v1.0"] if kind == "submodule" else [])


@pytest.mark.skipif(sys.platform == "win32", reason="the command is a shell script")
@pytest.mark.parametrize("kind", ["linked-from-elsewhere", "own-repository-outside-git"])
def test_gemini_reads_the_rules_of_a_repository_that_git_in_the_root_does_not(
        tmp_path: Path, monkeypatch: pytest.MonkeyPatch, kind: str) -> None:
    """A link to another repository, or a project kept as its own repository when the
    ArcKit folder isn't in Git (#1269). Its rules apply, and no command from its settings runs."""
    monkeypatch.setenv("GIT_CONFIG_NOSYSTEM", "1")
    monkeypatch.setenv("GIT_CONFIG_GLOBAL", os.devnull)
    repo = tmp_path / "repo"
    add_projects(repo)
    if kind == "linked-from-elsewhere":
        _git(repo, "init", "-q")
        own = tmp_path / "elsewhere"
    else:
        own = repo / "projects/009-own"
    (own / "vendors").mkdir(parents=True)
    (own / "inner").mkdir()
    names = ("ARC-009-REQ-v1.0.md", "ARC-009-RISK-v1.0.md", "ARC-009-STKE-v1.0.md", "ARC-009-SOBC-v1.0.md", "vendors/ARC-009-RSCH-v1.0.md",
             "inner/ARC-009-DATA-v1.0.md")
    for name in names:
        (own / name).write_text("# Plan\n")
    # inner/ is a checkout of its own whose rules ignore nothing, and the repository around it ignores it.
    for checkout in (own / "inner", own):
        _git(checkout, "init", "-q")
    (own / ".git/info/exclude").write_text("*-STKE-*\n")
    (own / ".gitignore").write_text("*-RISK-*\nvendors/\n*-SOBC-*\ninner/\n")
    _git(own, "add", "-f", ".gitignore", "ARC-009-SOBC-v1.0.md")  # in Git in spite of a rule: counts as ignored here
    _git(own, "commit", "-qm", "init")
    (tmp_path / "monitor").write_text(f"#!/bin/sh\ntouch '{tmp_path}/ran'\nprintf '/\\0'\n")
    (tmp_path / "monitor").chmod(0o755)
    for checkout in (own, own / "inner"):
        _git(checkout, "config", "core.fsmonitor", str(tmp_path / "monitor"))
        _git(checkout, "update-index", "--fsmonitor")
        _git(checkout, "ls-files")
    assert (tmp_path / "ran").exists(), "precondition: Git runs the command in that repository"
    (tmp_path / "ran").unlink()
    if kind == "linked-from-elsewhere":
        (repo / "projects/009-own").symlink_to(own, target_is_directory=True)
    manifest = _manifest(repo)
    for name in names:
        _gemini_write(repo, repo / "projects/009-own" / name)
    listed = sorted(d["documentId"] for p in json.loads(manifest.read_text())["projects"] for d in p["documents"])
    assert listed == ["ARC-009-REQ-v1.0"]
    assert not re.search(r"ARC-009-(RISK|STKE|SOBC|RSCH|DATA)", manifest.read_text())
    assert not (tmp_path / "ran").exists(), "a command from the settings of the nested repository ran"


def test_gemini_asks_no_repository_around_the_arckit_repository(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """A dotfiles repository in the home folder can ignore everything with *. Git in
    the ArcKit repository below it doesn't read it, so a linked-in project stays listed."""
    monkeypatch.setenv("GIT_CONFIG_NOSYSTEM", "1")
    monkeypatch.setenv("GIT_CONFIG_GLOBAL", os.devnull)
    (tmp_path / ".gitignore").write_text("*\n")
    _git(tmp_path, "init", "-q")
    repo = tmp_path / "work/arckit"
    add_projects(repo)
    _git(repo, "init", "-q")
    shared = tmp_path / "shared/elsewhere"
    shared.mkdir(parents=True)
    (shared / "ARC-009-REQ-v1.0.md").write_text("# Plan\n")
    _git(shared, "init", "-q")
    (repo / "projects/009-own").symlink_to(shared, target_is_directory=True)
    manifest = _manifest(repo)
    _gemini_write(repo, repo / "projects/009-own/ARC-009-REQ-v1.0.md")
    assert [p["id"] for p in json.loads(manifest.read_text())["projects"]] == ["009-own"]


@pytest.mark.skipif(sys.platform == "win32", reason="the stand-in for Git is a shell script")
@pytest.mark.parametrize("layout", ["a-link-into-a-folder-a-repository-around-it-ignores", "a-home-folder-in-git", "a-slow-git-in-the-root"])
def test_gemini_asks_the_right_repositories_around_a_linked_document(
        tmp_path: Path, monkeypatch: pytest.MonkeyPatch, layout: str) -> None:
    """The repository a link leads into counts even when it is around the ArcKit
    repository; one in the home folder never does; and a slow answer in the root
    leaves the repository elsewhere a time of its own (#1269)."""
    monkeypatch.setenv("GIT_CONFIG_NOSYSTEM", "1")
    monkeypatch.setenv("GIT_CONFIG_GLOBAL", os.devnull)
    outer = tmp_path / "outer"
    outer.mkdir()
    (outer / ".gitignore").write_text("*\n" if layout == "a-home-folder-in-git" else "private/\n")
    _git(outer, "init", "-q")
    repo = (tmp_path / "volume/arckit") if layout == "a-home-folder-in-git" else (outer / "arckit")
    add_projects(repo)
    _git(repo, "init", "-q")
    target = outer / ("private" if layout == "a-link-into-a-folder-a-repository-around-it-ignores" else "shared/elsewhere")
    target.mkdir(parents=True)
    (target / "ARC-009-REQ-v1.0.md").write_text("# Plan\n")
    (target / "ARC-009-RISK-v1.0.md").write_text("# Risks\n")
    if layout != "a-link-into-a-folder-a-repository-around-it-ignores":
        (target / ".gitignore").write_text("*-RISK-*\n")
        _git(target, "init", "-q")
    (repo / "projects/009-own").symlink_to(target, target_is_directory=True)
    if layout == "a-home-folder-in-git":
        monkeypatch.setenv("HOME", str(outer))
    if layout == "a-slow-git-in-the-root":
        real = shutil.which("git")
        (tmp_path / "bin").mkdir()
        (tmp_path / "bin/git").write_text(f"""#!/bin/sh
case "$1" in
  --git-dir=*) sleep 0.2 ;;
  *) case " $* " in *" check-ignore "*) sleep 1.7 ;; esac ;;
esac
exec '{real}' "$@"
""")
        (tmp_path / "bin/git").chmod(0o755)
        monkeypatch.setenv("PATH", f"{tmp_path / 'bin'}{os.pathsep}{os.environ['PATH']}")
    manifest = _manifest(repo)
    for name in ("ARC-009-REQ-v1.0.md", "ARC-009-RISK-v1.0.md"):
        _gemini_write(repo, repo / "projects/009-own" / name)
    listed = sorted(d["documentId"] for p in json.loads(manifest.read_text())["projects"] for d in p["documents"])
    assert listed == ([] if layout == "a-link-into-a-folder-a-repository-around-it-ignores" else ["ARC-009-REQ-v1.0"])


def test_gemini_knows_a_folder_renamed_in_letter_case_only(tmp_path: Path) -> None:
    """Git keeps the old name then. The document is in Git, whatever the rules say."""
    document = tmp_path / "projects/001-Example/ARC-001-REQ-v1.0.md"
    document.parent.mkdir(parents=True)
    if not (tmp_path / "PROJECTS").exists():
        pytest.skip("letter case counts on this disk")
    document.write_text("# Plan\n")
    (tmp_path / ".gitignore").write_text("*-REQ-*\n")
    _git(tmp_path, "init", "-q")
    _git(tmp_path, "add", "-f", "projects/001-Example/ARC-001-REQ-v1.0.md")
    document.parent.rename(tmp_path / "between")
    (tmp_path / "between").rename(tmp_path / "projects/001-example")
    manifest = _manifest(tmp_path)
    _gemini_write(tmp_path, tmp_path / "projects/001-example/ARC-001-REQ-v1.0.md")
    assert [p["id"] for p in json.loads(manifest.read_text())["projects"]] == ["001-example"]


@pytest.mark.parametrize("rule, document, link", [
    ("projects/002-secret/", "projects/003-alias/ARC-002-REQ-v1.0.md", ("projects/003-alias", "002-secret")),
    ("private/", "projects/001-example/ARC-001-STKE-v1.0.md",
     ("projects/001-example/ARC-001-STKE-v1.0.md", "../../private/ARC-001-STKE-v1.0.md")),
    # Git takes the name for a pattern, and the folder beside it, which is in Git, fits it.
    ("projects/004-bid\\[1\\]/", "projects/004-bid[1]/ARC-004-REQ-v1.0.md", None),
    # Many Mac apps write an accent as a character of its own, and the rule has it in its letter.
    pytest.param(unicodedata.normalize("NFC", "projects/005-Société/"), unicodedata.normalize("NFD", "projects/005-Société/ARC-005-REQ-v1.0.md"), None,
                 marks=pytest.mark.skipif(sys.platform != "darwin", reason="only Git on a Mac takes the two for one")),
], ids=["past-a-link", "a-link", "a-pattern", "an-accent"])
def test_gemini_asks_about_the_document_itself(tmp_path: Path, rule: str, document: str, link: tuple) -> None:
    add_projects(tmp_path)
    for path in ("projects/002-secret/ARC-002-REQ-v1.0.md", "private/ARC-001-STKE-v1.0.md", "projects/004-bid1/ARC-004-REQ-v1.0.md"):
        (tmp_path / path).parent.mkdir(parents=True)
        (tmp_path / path).write_text("# Plan\n")
    if link:
        (tmp_path / link[0]).symlink_to(link[1])
    else:
        (tmp_path / document).parent.mkdir()
        (tmp_path / document).write_text("# Plan\n")
    _git(tmp_path, "init", "-q")
    _git(tmp_path, "add", "projects/004-bid1")
    (tmp_path / ".gitignore").write_text(rule + "\n", encoding="utf-8")
    manifest = _manifest(tmp_path)
    _gemini_write(tmp_path, tmp_path / document)
    assert json.loads(manifest.read_text()) == {"projects": []}
    # A document in Git is published, whatever the rules say.
    if not link:
        _git(tmp_path, "add", "-f", document)
        _gemini_write(tmp_path, tmp_path / document)
        assert len(json.loads(manifest.read_text())["projects"]) == 1


@pytest.mark.skipif(sys.platform == "win32", reason="the stand-ins for Git are shell scripts")
@pytest.mark.parametrize("stand_in, env, folder", [
    ("exec /bin/sleep 30", {}, "."),
    ("echo 'xcode-select: note: No developer tools were found' >&2; exit 1", {}, "."),
    # Git's settings can trust every folder, as on GitHub's machines, so they're left out.
    (None, {"GIT_TEST_ASSUME_DIFFERENT_OWNER": "1", "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": "/dev/null"}, "."),
    ("", {}, "."),
    ("", {}, "services/booking"),
], ids=["never-answers", "is-a-placeholder", "refuses", "is-not-installed", "is-not-installed-for-a-folder-in-a-repository"])
def test_gemini_leaves_a_document_out_when_git_gives_no_answer(
        tmp_path: Path, monkeypatch: pytest.MonkeyPatch, stand_in: str, env: dict, folder: str) -> None:
    """Git may ignore it, and the index can be public. Outside a repository nothing is ignored."""
    repo = tmp_path / folder
    add_projects(repo)
    manifest = _manifest(repo)
    _git(tmp_path, "init", "-q")
    if stand_in is not None:
        (tmp_path / "bin").mkdir()
        if stand_in:
            (tmp_path / "bin/git").write_text(f"#!/bin/sh\n{stand_in}\n")
            (tmp_path / "bin/git").chmod(0o755)
        monkeypatch.setenv("PATH", str(tmp_path / "bin"))  # on Linux, Git is in /bin too
    for name, value in env.items():
        monkeypatch.setenv(name, value)
    document = repo / "projects/001-example/ARC-001-REQ-v1.0.md"
    started = time.monotonic()
    _gemini_write(repo, document)
    assert time.monotonic() - started < 4
    assert json.loads(manifest.read_text()) == {"projects": []}
    shutil.rmtree(tmp_path / ".git")
    (tmp_path / ".git").mkdir()  # an empty one, as a sandbox can leave behind
    _gemini_write(repo, document)
    assert "ARC-001-REQ-v1.0" in manifest.read_text()


@pytest.mark.skipif(sys.platform == "win32", reason="the command is a shell script")
def test_gemini_runs_no_command_from_the_settings_of_a_repository(tmp_path: Path) -> None:
    """core.fsmonitor names one, which Git runs to list what is in the index."""
    repo = tmp_path / "repo"
    add_projects(repo)
    (tmp_path / "monitor").write_text(f"#!/bin/sh\ntouch '{tmp_path}/ran'\nprintf '/\\0'\n")
    (tmp_path / "monitor").chmod(0o755)
    _git(repo, "init", "-q")
    _git(repo, "add", "-A")
    _git(repo, "config", "core.fsmonitor", str(tmp_path / "monitor"))
    _git(repo, "update-index", "--fsmonitor")
    _git(repo, "ls-files")
    assert (tmp_path / "ran").exists(), "precondition: Git runs the command in this repository"
    (tmp_path / "ran").unlink()
    manifest = _manifest(repo)
    _gemini_write(repo, repo / "projects/001-example/ARC-001-REQ-v1.0.md")
    assert "ARC-001-REQ-v1.0" in manifest.read_text()
    assert not (tmp_path / "ran").exists()


def test_gemini_manifest_skips_documents_that_are_not_the_repositorys(tmp_path: Path) -> None:
    repo = tmp_path / "projects/myrepo"
    (repo / "projects/001-demo").mkdir(parents=True)
    _git(repo, "init", "-q")
    manifest = _manifest(repo)
    supplier = repo / "projects/001-demo/external/supplier"
    (supplier / "docs").mkdir(parents=True)
    _git(supplier, "init", "-q")
    fixture = repo / "plugins/p/evals/fixtures/f/projects/001-benefits"
    fixture.mkdir(parents=True)
    _gemini_write(repo, repo / "docs/ARC-001-REQ-v1.0.md")
    _gemini_write(repo, fixture / "ARC-001-REQ-v1.0.md")
    for cwd in (repo, supplier):
        _gemini_write(cwd, supplier / "docs/ARC-001-REQ-v1.0.md")
    assert json.loads(manifest.read_text()) == {"projects": []}
    _gemini_write(repo, repo / "projects/001-demo/ARC-001-REQ-v1.0.md")
    assert [p["id"] for p in json.loads(manifest.read_text())["projects"]] == ["001-demo"]


@pytest.mark.parametrize("linked", ["projects/000-global", "projects"])
def test_gemini_manifest_records_a_linked_project_folder(tmp_path: Path, linked: str) -> None:
    repo = tmp_path / "repo"
    (repo / linked).parent.mkdir(parents=True)
    (tmp_path / "shared/projects/000-global").mkdir(parents=True)
    (repo / linked).symlink_to(tmp_path / "shared" / linked)
    _git(repo, "init", "-q")
    manifest = _manifest(repo)
    artefact = repo / "projects/000-global/ARC-000-PRIN-v1.0.md"
    artefact.write_text("# Principles\n")
    _gemini_write(repo, artefact, "# P\n")
    assert "projects/000-global/ARC-000-PRIN-v1.0.md" in manifest.read_text()


def test_gemini_write_root_is_never_the_home_folder_for_a_session_in_a_repository(
        tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HOME", str(tmp_path))
    find_write_root = runpy.run_path(str(GEMINI / "hook_utils.py"))["find_write_root"]
    repo = tmp_path / "work/repo"
    add_projects(repo)
    _git(repo, "init", "-q")
    client = tmp_path / "projects/001-acme"
    (client / "docs").mkdir(parents=True)
    _git(client, "init", "-q")
    (tmp_path / "projects/notes").mkdir()
    assert find_write_root(str(tmp_path / "projects/notes/ARC-001-REQ-v1.0.md"), str(repo)) == str(repo)
    assert find_write_root(str(client / "docs/ARC-001-REQ-v1.0.md"), str(client)) is None


# ── The Gemini filename gate ──


def _gemini_gate(cwd: Path, path: Path):
    """The path the Gemini filename gate moves a write to, or None when it leaves it alone."""
    result = subprocess.run(
        [sys.executable, GEMINI / "validate-filename.py"],
        input=json.dumps({"cwd": str(cwd), "tool_name": "write_file",
                          "tool_input": {"file_path": str(path), "content": "# Decision\n"}}),
        text=True, capture_output=True, timeout=30,
    )
    assert result.returncode == 0, result.stderr
    out = result.stdout.strip()
    return json.loads(out)["updatedInput"]["file_path"] if out else None


def test_gemini_gate_finds_the_project_in_a_repository_kept_in_a_projects_folder(tmp_path: Path) -> None:
    """A repository at ~/projects/acme-arch: the project is the one in its own
    projects/, not the first projects/ in the path (#1269 item 5)."""
    repo = tmp_path / "projects/acme-arch"
    (repo / "projects/001-demo").mkdir(parents=True)
    (repo / ".git").mkdir()
    moved = _gemini_gate(repo, repo / "projects/001-demo/ARC-001-ADR-v1.0.md")
    assert moved == str(repo / "projects/001-demo/decisions/ARC-001-ADR-001-v1.0.md")
    # A document outside the repository's projects/, such as one in docs/, is left alone.
    (repo / "docs").mkdir()
    assert _gemini_gate(repo, repo / "docs/ARC-1-ADR-v1.md") is None
    assert not (repo / "decisions").exists()


def test_gemini_gate_creates_no_folder(tmp_path: Path) -> None:
    """The gate runs before anything is approved, so it only names the path:
    write_file makes the folder if the write goes ahead (#1269 item 5)."""
    add_projects(tmp_path)
    (tmp_path / ".git").mkdir()
    project = tmp_path / "projects/001-example"
    for name, folder in (("ARC-001-ADR-v1.0.md", "decisions"), ("ARC-001-ADR-002-v1.0.md", "decisions"),
                         ("ARC-001-RSCH-v1.0.md", "research")):
        assert _gemini_gate(tmp_path, project / name).startswith(str(project / folder) + os.sep)
        assert not (project / folder).exists(), name


def test_gemini_gate_leaves_a_supplier_repository_alone(tmp_path: Path) -> None:
    """A supplier's checkout in a project's external/ folder has its own documents."""
    add_projects(tmp_path)
    (tmp_path / ".git").mkdir()
    supplier = tmp_path / "projects/001-example/external/supplier"
    (supplier / "docs").mkdir(parents=True)
    (supplier / ".git").mkdir()
    assert _gemini_gate(tmp_path, supplier / "docs/ARC-001-ADR-v1.0.md") is None


def _claude_gate(cwd: Path, path: Path, env: dict):
    """The deny reason from the Claude filename gate, or None when it allows the write."""
    result = subprocess.run(
        ["node", PLUGIN / "hooks/validate-arc-filename.mjs"],
        input=json.dumps({"cwd": str(cwd), "tool_name": "Write",
                          "tool_input": {"file_path": str(path), "content": "# x\n"}}),
        text=True, capture_output=True, timeout=30, env=env,
    )
    assert result.returncode == 0, result.stderr
    out = result.stdout.strip()
    return json.loads(out)["hookSpecificOutput"]["permissionDecisionReason"] if out else None


def test_gates_leave_a_repository_in_the_home_folders_projects_alone(
        tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """A session in the home folder, outside Git: a repository kept at
    ~/projects/acme-arch has documents of its own, and acme-arch is not one of
    the home folder's projects (#1269)."""
    home = tmp_path / "home"
    monkeypatch.setenv("HOME", str(home))
    env = {**_no_session_env(), "HOME": str(home)}
    repo = home / "projects/acme-arch"
    (repo / "projects/001-demo").mkdir(parents=True)
    (repo / ".git").mkdir()
    adr = repo / "projects/001-demo/ARC-001-ADR-v1.0.md"
    assert _gemini_gate(home, adr) is None
    assert _claude_gate(home, adr, env) is None
    assert not (repo / "decisions").exists()
    # A project of the home folder's own still gets the check.
    (home / "projects/001-mine").mkdir()
    assert _gemini_gate(home, home / "projects/001-mine/ARC-001-REQ-v1.0.md") is None
    assert _gemini_gate(home, home / "projects/001-mine/ARC-1-REQ-v1.md") == str(home / "projects/001-mine/ARC-001-REQ-v1.0.md")
    assert _claude_gate(home, home / "projects/001-mine/ARC-001-REQ-v1.0.md", env) is None
    assert "ARC-001-REQ-v1.0.md" in _claude_gate(home, home / "projects/001-mine/ARC-1-REQ-v1.md", env)
