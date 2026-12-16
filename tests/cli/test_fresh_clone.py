"""A clone of a project `arckit init` set up has every file it wrote (#1244).

The ignore rules keep an assistant's folder out of Git, because it can hold
private files, and let through the ones a clone needs. A file that the rules miss
works for the person who ran `arckit init` and for nobody else, so these tests
commit a project, clone it and compare the two.
"""

import json
import shutil
import subprocess
from pathlib import Path

import pytest
from typer.testing import CliRunner

from arckit_cli import app

REPO_ROOT = Path(__file__).resolve().parents[2]
ASSISTANTS = ("codex", "opencode")

# Every block an earlier `arckit init` wrote, with the first release that did.
EARLIER_BLOCKS = {
    "codex 0.3.5": (
        "# Codex CLI - exclude auth tokens but include prompts",
        ".codex/*",
        "!.codex/prompts/",
        "",
        "# direnv",
        ".envrc.local",
    ),
    "codex 0.9.0": (
        "# Codex CLI - exclude auth tokens but include prompts",
        ".codex/*",
        "!.codex/prompts/",
        "!.codex/README.md",
        "!.codex/.gitignore",
        "",
        "# direnv",
        ".envrc.local",
    ),
    "codex 4.0.0": (
        "# Codex CLI",
        ".codex/*",
        "!.codex/agents/",
        "!.codex/config.toml",
    ),
    "codex 4.20.0": (
        "# Codex CLI",
        ".codex/*",
        "!.codex/agents/",
        "!.codex/agents/**",
        "!.codex/hooks/",
        "!.codex/hooks/**",
        "!.codex/config.toml",
    ),
    "opencode 2.7.0": (
        "# OpenCode CLI - exclude auth tokens but include commands",
        ".opencode/*",
        "!.opencode/commands/",
        "!.opencode/README.md",
        "!.opencode/.gitignore",
        "",
        "# direnv",
        ".envrc.local",
    ),
}

pytestmark = pytest.mark.skipif(shutil.which("git") is None, reason="Git is required")


@pytest.fixture(autouse=True)
def this_checkout_and_no_git_settings(
    tmp_path_factory: pytest.TempPathFactory, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Install from this checkout, and without the machine's own ignore rules."""
    settings = tmp_path_factory.mktemp("git-settings")
    (settings / "config").write_text("[user]\n\tname = Test\n\temail = test@example.invalid\n")
    monkeypatch.setenv("GIT_CONFIG_GLOBAL", str(settings / "config"))
    monkeypatch.setenv("GIT_CONFIG_NOSYSTEM", "1")
    monkeypatch.setenv("XDG_CONFIG_HOME", str(settings))
    monkeypatch.setenv("ARCKIT_DATA_DIR", str(REPO_ROOT))


@pytest.fixture
def repo(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    """A repository that was there before ArcKit."""
    folder = tmp_path / "repo"
    folder.mkdir()
    git(folder, "init")
    monkeypatch.chdir(folder)
    return folder


def git(folder: Path, *args: str) -> str:
    return subprocess.run(
        ["git", *args], cwd=folder, check=True, capture_output=True, text=True
    ).stdout


def run_init(*args: str) -> str:
    result = CliRunner().invoke(app, ["init", *args, "--minimal"])
    assert result.exit_code == 0, result.output
    return " ".join(result.output.split())


def write(folder: Path, name: str, text: str = "private") -> None:
    (folder / name).parent.mkdir(parents=True, exist_ok=True)
    (folder / name).write_text(text)


def files(folder: Path) -> set[str]:
    paths = (path.relative_to(folder) for path in folder.rglob("*") if path.is_file())
    return {path.as_posix() for path in paths if path.parts[0] != ".git"}


def clone(folder: Path) -> Path:
    copy = folder.with_name(f"{folder.name}-clone")
    git(folder, "clone", "--quiet", str(folder), str(copy))
    return copy


def commit_and_clone(folder: Path) -> Path:
    git(folder, "add", "--all")
    git(folder, "commit", "--quiet", "--message", "Everything Git offers")
    return clone(folder)


def ignored(folder: Path, *names: str) -> set[str]:
    result = subprocess.run(
        ["git", "check-ignore", "--no-index", *names],
        cwd=folder, capture_output=True, text=True,
    )
    return set(result.stdout.split())


@pytest.mark.parametrize("options", [("codex",), ("opencode",), ("codex", "--all-ai")])
def test_a_clone_has_every_file_init_wrote(repo: Path, options: tuple[str, ...]) -> None:
    run_init("--here", "--ai", *options)
    assert files(repo) - files(commit_and_clone(repo)) == set()


@pytest.mark.parametrize("ai", ASSISTANTS)
def test_the_first_commit_of_a_new_project_is_complete(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, ai: str
) -> None:
    monkeypatch.chdir(tmp_path)
    run_init("demo", "--ai", ai)
    demo = tmp_path / "demo"
    assert git(demo, "status", "--short") == ""
    assert files(demo) - files(clone(demo)) == set()


@pytest.mark.skipif(shutil.which("node") is None, reason="Node.js is required for Codex hooks")
def test_the_codex_hook_runs_in_a_clone(repo: Path) -> None:
    run_init("--here", "--ai", "codex")
    hook = subprocess.run(
        ["node", ".codex/hooks/arckit-codex-hook.mjs", "SessionStart"],
        input="{}", cwd=commit_and_clone(repo), capture_output=True, text=True, timeout=30,
    )
    assert hook.returncode == 0, hook.stderr
    assert "ArcKit" in json.loads(hook.stdout)["hookSpecificOutput"]["additionalContext"]


@pytest.mark.parametrize(("ai", "private"), [
    ("codex", (".codex/auth.json", ".codex/history.jsonl", ".codex/sessions/2026/log.jsonl")),
    ("opencode", (".opencode/plans/mine.md", ".opencode/node_modules/a/index.js", ".envrc.local")),
])
def test_private_files_stay_out_of_the_first_commit(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, ai: str, private: tuple[str, ...]
) -> None:
    """They can be there already, and here `arckit init` makes the commit itself."""
    folder = tmp_path / "existing"
    for name in private:
        write(folder, name)
    monkeypatch.chdir(folder)
    run_init("--here", "--ai", ai)
    assert files(clone(folder)) & set(private) == set()


@pytest.mark.parametrize(("ai", "name"), [
    ("codex", ".codex/hooks/.env"), ("opencode", ".opencode/skills/mine/.env"),
])
def test_a_rule_for_the_whole_repository_holds_in_the_shared_folders(
    repo: Path, ai: str, name: str
) -> None:
    write(repo, ".gitignore", ".env\n")
    run_init("--here", "--ai", ai)
    assert ignored(repo, name) == {name}


@pytest.mark.parametrize("release", EARLIER_BLOCKS)
def test_an_upgrade_completes_the_block_an_earlier_arckit_wrote(repo: Path, release: str) -> None:
    ignore = repo / ".gitignore"
    before = ["node_modules/", "", *EARLIER_BLOCKS[release], "", "# Ours", "*.log"]
    ignore.write_text("\n".join(before) + "\n")
    ai = release.split()[0]

    output = run_init("--here", "--ai", ai)
    after = ignore.read_text()
    added = [line for line in after.splitlines() if line not in before]
    assert all(line[1:] in output for line in added)
    assert added and all(line.startswith(f"!.{ai}/") for line in added)
    assert [line for line in after.splitlines() if line not in added] == before
    assert files(repo) - files(commit_and_clone(repo)) == set()

    ignore.chmod(0o444)  # Nothing is left to add, so nothing is written.
    run_init("--here", "--ai", ai)
    assert ignore.read_text() == after


@pytest.mark.parametrize("rules", [
    ".codex/\n",
    ".codex/auth.json\n",
    "# Only the settings are shared\n.codex/*\n!.codex/config.toml\n",
])
def test_rules_arckit_did_not_write_are_left_alone(repo: Path, rules: str) -> None:
    write(repo, ".gitignore", rules)
    run_init("--here", "--ai", "codex")
    assert (repo / ".gitignore").read_text() == rules


def test_a_rule_the_user_put_after_the_block_still_wins(repo: Path) -> None:
    mine = ".opencode/skills/mine/SKILL.md"
    write(repo, ".gitignore", "\n".join([*EARLIER_BLOCKS["opencode 2.7.0"], ".opencode/skills/mine/", ""]))
    run_init("--here", "--ai", "opencode")
    assert ignored(repo, mine, ".opencode/skills/mermaid-syntax/SKILL.md") == {mine}


@pytest.mark.parametrize(("release", "name"), [
    ("opencode 2.7.0", ".opencode/opencode.json"),
    # This folder was the user's own Codex home until 4.0.0.
    ("codex 0.9.0", ".codex/config.toml"),
])
def test_settings_the_user_edited_while_git_ignored_them_stay_ignored(
    repo: Path, release: str, name: str
) -> None:
    """A key could be pasted there safely, so ArcKit must not be what commits it."""
    write(repo, ".gitignore", "\n".join(EARLIER_BLOCKS[release]) + "\n")
    write(repo, name, "a real key")
    output = run_init("--here", "--ai", release.split()[0])
    assert files(repo) - files(commit_and_clone(repo)) == {name}
    assert f"add !{name} to .gitignore" in output


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
def test_settings_nobody_edited_are_refreshed_and_shared(repo: Path, ending: str) -> None:
    """OpenCode fills in {env:NAME}; the starter file used to say ${NAME}."""
    settings = repo / ".opencode/opencode.json"
    run_init("--here", "--ai", "opencode")
    current = settings.read_text()
    key = json.loads(current)["mcp"]["google-developer-knowledge"]["headers"]["X-Goog-Api-Key"]
    assert key == "{env:GOOGLE_API_KEY}"

    write(repo, ".gitignore", "\n".join(EARLIER_BLOCKS["opencode 2.7.0"]) + "\n")
    earlier = current.replace(key, "${GOOGLE_API_KEY}").replace("\n", ending)
    settings.write_bytes(earlier.encode())
    run_init("--here", "--ai", "opencode")
    assert settings.read_text() == current
    assert ignored(repo, ".opencode/opencode.json") == set()


def test_an_upgrade_keeps_the_files_line_endings_and_encoding(repo: Path) -> None:
    ignore = repo / ".gitignore"
    before = b"# priv\xe9\r\n" + "\r\n".join(EARLIER_BLOCKS["codex 4.20.0"]).encode()
    ignore.write_bytes(before)
    run_init("--here", "--ai", "codex")
    assert ignore.read_bytes() == before.replace(b".codex/*\r\n", b".codex/*\r\n!.codex/config/\r\n")


def test_a_linked_ignore_file_is_not_written_through(repo: Path, tmp_path: Path) -> None:
    shared = tmp_path / "shared-ignore"
    shared.write_text("*.log\n")
    (repo / ".gitignore").symlink_to(shared)
    assert "Skipped .gitignore" in run_init("--here", "--ai", "codex")
    assert shared.read_text() == "*.log\n"
