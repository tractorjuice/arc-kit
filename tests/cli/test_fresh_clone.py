"""A clone of a project `arckit init` set up has every file it wrote (#1244).

The ignore rules keep an assistant's folder out of Git, because it can hold
private files, and let through the ones a clone needs. A file that the rules miss
works for the person who ran `arckit init` and for nobody else, so these tests
commit a project, clone it and compare the two.
"""

import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest
from typer.testing import CliRunner

from arckit_cli import app

REPO_ROOT = Path(__file__).resolve().parents[2]
ASSISTANTS = ("codex", "opencode")
# Where people paste the keys for an assistant's servers.
SETTINGS = {"codex": ".codex/config.toml", "opencode": ".opencode/opencode.json"}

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
    git(folder, "commit", "--quiet", "--allow-empty", "--message", "Everything Git offers")
    return clone(folder)


def ignored(folder: Path, *names: str) -> set[str]:
    result = subprocess.run(
        ["git", "check-ignore", "--no-index", *names],
        cwd=folder, capture_output=True, text=True,
    )
    return set(result.stdout.split())


@pytest.mark.parametrize("options", [
    ("codex",), ("opencode",), ("codex", "--all-ai"), ("opencode", "--all-ai"),
])
def test_a_clone_has_every_file_init_wrote(repo: Path, options: tuple[str, ...]) -> None:
    run_init("--here", "--ai", *options)
    assert files(repo) - files(commit_and_clone(repo)) == set()


@pytest.mark.parametrize("where", ["a new folder", "an empty folder"])
@pytest.mark.parametrize("ai", ASSISTANTS)
def test_the_first_commit_of_a_new_project_is_complete(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, ai: str, where: str
) -> None:
    demo = tmp_path / "demo"
    if where == "an empty folder":
        demo.mkdir()
    monkeypatch.chdir(demo if demo.exists() else tmp_path)
    run_init("--here" if demo.exists() else "demo", "--ai", ai)
    assert git(demo, "status", "--short") == ""
    assert files(demo) - files(clone(demo)) == set()


@pytest.mark.parametrize("name", [".codex/auth.json", ".codex/config.toml", ".env", "notes.md"])
def test_files_that_were_there_already_are_for_the_user_to_commit(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, name: str
) -> None:
    """Any of them may be private, and no list of ignore rules covers them all."""
    write(tmp_path, name)
    # An earlier block that shares the settings file, so no rule keeps it out.
    write(tmp_path, ".gitignore", "\n".join(EARLIER_BLOCKS["codex 4.20.0"]) + "\n")
    monkeypatch.chdir(tmp_path)
    output = run_init("--here", "--ai", "codex")
    assert "left the first commit to you. Check for private files before you make it." in output
    assert git(tmp_path, "rev-list", "--all", "--count").strip() == "0"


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
    ("codex", {".codex/auth.json", ".codex/history.jsonl", ".codex/sessions/2026/log.jsonl"}),
    ("opencode", {".opencode/plans/mine.md", ".opencode/node_modules/a/index.js", ".envrc.local"}),
])
def test_an_assistants_private_files_stay_out_of_a_clone(repo: Path, ai: str, private: set[str]) -> None:
    for name in private:
        write(repo, name)
    run_init("--here", "--ai", ai)
    assert files(repo) - files(commit_and_clone(repo)) == private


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

    assert ".gitignore" not in run_init("--here", "--ai", ai)
    assert ignore.read_text() == after


@pytest.mark.parametrize("rules", [
    ".codex/\n",
    ".codex/auth.json\n",
    "# Only the agents are shared\n.codex/*\n!.codex/agents/\n",
    "# Codex CLI: keep all of this out of Git\n.codex/*\n",
    "# Codex CLI\n# .codex/*\n",  # ArcKit's own, switched off.
])
def test_rules_arckit_did_not_write_are_left_alone(repo: Path, rules: str) -> None:
    write(repo, ".gitignore", rules)
    write(repo, SETTINGS["codex"], "a real key")
    output = run_init("--here", "--ai", "codex")
    assert (repo / ".gitignore").read_text() == rules
    assert ".gitignore" not in output  # They chose those rules, so there's nothing to tell them.


@pytest.mark.parametrize("line", [
    "# Notes on .codex are in docs/setup.md", ".codex-cache/", "fixtures/.codex/",
])
def test_a_line_about_something_else_does_not_turn_the_rules_off(repo: Path, line: str) -> None:
    write(repo, ".gitignore", f"{line}\n")
    write(repo, ".codex/auth.json")
    run_init("--here", "--ai", "codex")
    assert ignored(repo, ".codex/auth.json") == {".codex/auth.json"}


def test_a_rule_the_user_put_after_the_block_still_wins(repo: Path) -> None:
    mine = ".opencode/skills/mine/SKILL.md"
    write(repo, ".gitignore", "\n".join([*EARLIER_BLOCKS["opencode 2.7.0"], ".opencode/skills/mine/", ""]))
    run_init("--here", "--ai", "opencode")
    assert ignored(repo, mine, ".opencode/skills/mermaid-syntax/SKILL.md") == {mine}


@pytest.mark.parametrize("rule", [".opencode/skills/", "/.opencode/skills", "**/.opencode/skills/"])
def test_a_rule_the_user_put_before_the_block_still_wins(repo: Path, rule: str) -> None:
    write(repo, ".gitignore", "\n".join([rule, *EARLIER_BLOCKS["opencode 2.7.0"], ""]))
    output = run_init("--here", "--ai", "opencode")
    assert ignored(repo, ".opencode/skills", ".opencode/agents") == {".opencode/skills"}
    assert "no longer ignores .opencode/agents/, .opencode/opencode.json." in output


@pytest.mark.parametrize("all_ai", [False, True], ids=["one assistant", "all-ai"])
@pytest.mark.parametrize("has_git", [True, False], ids=["repository", "no repository yet"])
@pytest.mark.parametrize("rules", ["no rules", "their own rule", "earlier block"])
@pytest.mark.parametrize("ai", ASSISTANTS)
def test_settings_that_are_not_arckits_copy_stay_out_of_git(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, ai: str, rules: str, has_git: bool, all_ai: bool
) -> None:
    """They may hold a key, so none of ArcKit's rules lets them in."""
    folder, name = tmp_path / "theirs", SETTINGS[ai]
    write(folder, name, "a real key")
    write(folder, ".gitignore", {
        "no rules": "*.log\n",
        "their own rule": Path(name).name + "\n",
        "earlier block": "\n".join(EARLIER_BLOCKS["codex 0.9.0" if ai == "codex" else "opencode 2.7.0"]) + "\n",
    }[rules])
    if has_git:
        git(folder, "init")
    monkeypatch.chdir(folder)
    other = ASSISTANTS[1 - ASSISTANTS.index(ai)]
    output = run_init("--here", "--ai", *((other, "--all-ai") if all_ai else (ai,)))
    assert files(folder) - files(commit_and_clone(folder)) == {name}

    advice = f"add !{name} at the end of .gitignore"
    assert advice in output
    with (folder / ".gitignore").open("a") as ignore:
        ignore.write(f"!{name}\n")
    assert ignored(folder, name) == set()


def test_settings_that_do_not_exist_yet_stay_out_of_git(repo: Path) -> None:
    """Whoever writes the file later may put a key in it."""
    write(repo, ".gitignore", "\n".join(EARLIER_BLOCKS["opencode 2.7.0"]) + "\n")
    output = run_init("--here", "--ai", "codex", "--all-ai")
    assert not (repo / SETTINGS["opencode"]).exists() and SETTINGS["opencode"] not in output
    assert ignored(repo, SETTINGS["opencode"]) == {SETTINGS["opencode"]}


def test_init_does_not_say_git_leaves_out_settings_behind_a_link(repo: Path) -> None:
    """Git can't answer for that path, and here it shares the file under its real one."""
    write(repo, "tools/codex/config.toml", "a real key")
    (repo / ".codex").symlink_to("tools/codex")
    assert "Git leaves out" not in run_init("--here", "--ai", "codex")


def test_settings_already_in_git_stay_there_without_advice(repo: Path) -> None:
    name = SETTINGS["opencode"]
    write(repo, name, "no key in here")
    commit_and_clone(repo)
    shutil.rmtree(repo.with_name("repo-clone"))
    assert name not in run_init("--here", "--ai", "opencode").replace(f"Preserved {name}", "")
    assert files(repo) - files(commit_and_clone(repo)) == set()


@pytest.mark.parametrize("options", [(), ("--no-git",)], ids=["creates one", "no-git"])
def test_init_says_what_changes_before_there_is_a_repository(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, options: tuple[str, ...]
) -> None:
    """The rules count as soon as the user commits, so the messages can't wait."""
    write(tmp_path, SETTINGS["opencode"], "a real key")
    write(tmp_path, ".opencode/skills/mine/notes.md")
    write(tmp_path, ".gitignore", "\n".join(EARLIER_BLOCKS["opencode 2.7.0"]) + "\n")
    monkeypatch.chdir(tmp_path)
    output = run_init("--here", "--ai", "opencode", *options)
    assert "Git no longer ignores .opencode/agents/, .opencode/skills/." in output
    assert f"add !{SETTINGS['opencode']} at the end" in output


def test_init_names_a_folder_that_a_rule_for_every_such_folder_hid(repo: Path) -> None:
    """ArcKit's exception comes after that rule, so the folder's other files show too."""
    write(repo, ".gitignore", "agents/\n")
    write(repo, ".opencode/agents/mine.md")
    # A file that Git has already doesn't make the others less private.
    write(repo, ".opencode/agents/ours.md")
    git(repo, "add", "--force", ".opencode/agents/ours.md")
    assert "Git no longer ignores .opencode/agents/." in run_init("--here", "--ai", "opencode")


def test_a_linked_folder_does_not_hide_what_changes_for_the_others(repo: Path, tmp_path: Path) -> None:
    (tmp_path / "shared-skills").mkdir()
    (repo / ".opencode").mkdir()
    (repo / ".opencode/skills").symlink_to(tmp_path / "shared-skills")
    write(repo, ".gitignore", "\n".join(EARLIER_BLOCKS["opencode 2.7.0"]) + "\n")
    assert "Git no longer ignores .opencode/agents/, .opencode/opencode.json." in run_init(
        "--here", "--ai", "opencode"
    )


def test_init_claims_nothing_where_another_rule_still_ignores_the_folder(repo: Path) -> None:
    write(repo, ".git/info/exclude", ".codex/\n")
    write(repo, ".gitignore", "\n".join(EARLIER_BLOCKS["codex 4.20.0"]) + "\n")
    write(repo, SETTINGS["codex"], "a real key")
    output = run_init("--here", "--ai", "codex")
    assert "no longer ignores" not in output
    # No exception for the file works while its folder is ignored.
    assert "at the end of .gitignore" not in output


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


def test_a_new_block_uses_the_files_line_endings(repo: Path) -> None:
    (repo / ".gitignore").write_bytes(b"*.log\r\n")
    run_init("--here", "--ai", "codex")
    lines = (repo / ".gitignore").read_bytes().splitlines(keepends=True)
    assert len(lines) > 2 and all(line.endswith(b"\r\n") for line in lines)


def test_a_linked_ignore_file_is_not_written_through(repo: Path, tmp_path: Path) -> None:
    shared = tmp_path / "shared-ignore"
    shared.write_text("*.log\n")
    (repo / ".gitignore").symlink_to(shared)
    assert "Skipped .gitignore" in run_init("--here", "--ai", "codex")
    assert shared.read_text() == "*.log\n"


@pytest.mark.skipif(
    getattr(os, "geteuid", lambda: 1)() == 0, reason="root can write to a read-only file"
)
def test_files_that_cannot_be_written_are_left_alone(repo: Path) -> None:
    run_init("--here", "--ai", "opencode")
    earlier = {
        ".gitignore": "\n".join(EARLIER_BLOCKS["opencode 2.7.0"]) + "\n",
        SETTINGS["opencode"]: (repo / SETTINGS["opencode"]).read_text().replace(
            "{env:GOOGLE_API_KEY}", "${GOOGLE_API_KEY}"
        ),
    }
    for name, text in earlier.items():
        write(repo, name, text)
        (repo / name).chmod(0o444)
    output = run_init("--here", "--ai", "opencode")
    assert "Skipped .gitignore (Permission denied)" in output
    assert f"Preserved {SETTINGS['opencode']}" in output
    assert {name: (repo / name).read_text() for name in earlier} == earlier
