"""In-place upgrades refresh managed commands without replacing project files (#1241)."""

from pathlib import Path

import pytest
from typer.testing import CliRunner

from arckit_cli import app

REPO_ROOT = Path(__file__).resolve().parents[2]
PROJECT_FILES = (
    "README.md", "CHANGELOG.md", "VERSION", "docs/README.md",
    "docs/DEPENDENCY-MATRIX.md", "docs/WORKFLOW-DIAGRAMS.md",
    ".arckit/templates-custom/README.md",
)
SETTINGS = {
    "codex": (".codex/config.toml",),
    "copilot": (".github/copilot-instructions.md",),
    "opencode": (".envrc", ".opencode/opencode.json", ".opencode/README.md"),
}
COMMANDS = {
    "codex": ".agents/skills/arckit-requirements/SKILL.md",
    "copilot": ".github/prompts/arckit-requirements.prompt.md",
    "opencode": ".opencode/commands/arckit.requirements.md",
}


@pytest.fixture
def project(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    monkeypatch.setenv("ARCKIT_DATA_DIR", str(REPO_ROOT))
    monkeypatch.chdir(tmp_path)
    return tmp_path


def run_init(entry: str, ai: str, *options: str) -> str:
    result = CliRunner().invoke(app, ["init", entry, "--ai", ai, "--no-git", *options])
    assert result.exit_code == 0, result.output
    return result.output


@pytest.mark.parametrize("entry", ["--here", "."])
@pytest.mark.parametrize("ai", SETTINGS)
def test_upgrade_preserves_edits_and_refreshes_commands(project: Path, entry: str, ai: str) -> None:
    run_init(entry, ai)
    command = project / COMMANDS[ai]
    original = command.read_bytes()
    command.write_text("old command")
    files = PROJECT_FILES + SETTINGS[ai]
    for name in files:
        assert (project / name).is_file()
        (project / name).write_bytes(b"keep my edits\r\n")

    output = run_init(entry, ai)
    assert command.read_bytes() == original
    changed = [name for name in files if (project / name).read_bytes() != b"keep my edits\r\n"]
    assert not changed
    for name in files:
        assert f"Preserved {name}" in output
    assert "--replace" in output


def test_explicit_replacement_is_limited_to_named_files(project: Path) -> None:
    for name in ("README.md", "VERSION", "CHANGELOG.md"):
        (project / name).write_text("existing project")
    run_init(".", "codex", "--minimal", "--replace", "README.md", "--replace", "VERSION")
    assert (project / "README.md").read_text() != "existing project"
    assert (project / "VERSION").read_bytes() == (REPO_ROOT / "VERSION").read_bytes()
    assert (project / "CHANGELOG.md").read_text() == "existing project"
    assert (project / ".codex/config.toml").is_file()
    assert not (project / "docs").exists()


def test_repeat_init_restores_missing_files_without_false_conflicts(project: Path) -> None:
    run_init(".", "copilot")
    instructions = project / ".github/copilot-instructions.md"
    expected = instructions.read_bytes()
    instructions.unlink()
    output = run_init("--here", "copilot")
    assert instructions.read_bytes() == expected
    assert "Preserved " not in output
    assert "--replace" not in output


def test_replace_never_follows_symlinks_or_writes_arbitrary_paths(project: Path) -> None:
    target = project / "notes.md"
    target.write_text("project notes")
    readme = project / "README.md"
    readme.symlink_to(target)
    output = run_init(".", "codex", "--replace", "README.md", "--replace", "notes.md")
    assert readme.is_symlink()
    assert target.read_text() == "project notes"
    assert "Skipped README.md" in output
    assert "Unused --replace path: notes.md" in output


def test_opencode_init_uses_dot_commands_and_omits_opencode_home(project: Path) -> None:
    """OpenCode init prints /arckit.<cmd> and drops unused OPENCODE_HOME (#1289)."""
    output = run_init(".", "opencode")
    assert "/arckit.principles" in output
    assert "/arckit.requirements" in output
    assert "/arckit:principles" not in output
    assert "/arckit:requirements" not in output
    assert "OPENCODE_HOME" not in output
    assert "OPENCODE_HOME" not in (project / ".envrc").read_text(encoding="utf-8")
