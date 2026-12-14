"""Updating a project removes the command files ArcKit has renamed.

`arckit init --here` copies the current command files over a project's own but
never deleted one. When the four Wardley analysis commands lost the dot in
their names, an OpenCode or Copilot project that updated would have kept
`arckit.wardley.climate.md` beside `arckit.wardley-climate.md`, so the old
command still ran, and still wrote documents with no Build Provenance block.
"""

from pathlib import Path

import pytest
from typer.testing import CliRunner

from arckit_cli import RENAMED_COMMAND_FILES, app, remove_renamed_command_files

REPO_ROOT = Path(__file__).resolve().parents[2]

# Where each assistant's command files come from, and where init puts them.
SHIPPED = {
    "opencode": REPO_ROOT / "extensions/arckit-opencode/commands",
    "copilot": REPO_ROOT / "extensions/arckit-copilot/prompts",
}
INSTALLED = {
    "opencode": Path(".opencode/commands"),
    "copilot": Path(".github/prompts"),
}
NEW_NAMES = {
    "opencode": "arckit.wardley-climate.md",
    "copilot": "arckit-wardley-climate.prompt.md",
}


def _generated(ai: str) -> Path:
    shipped = SHIPPED[ai]
    if not shipped.is_dir():
        pytest.skip("run scripts/converter.py first: the extensions are generated")
    return shipped


@pytest.mark.parametrize("ai", sorted(RENAMED_COMMAND_FILES))
def test_no_removed_name_is_still_shipped(ai: str) -> None:
    """Deleting a file the package still ships would delete a working command."""
    shipped = _generated(ai)
    for name in RENAMED_COMMAND_FILES[ai]:
        assert not (shipped / name).exists(), name


@pytest.mark.parametrize("ai", sorted(RENAMED_COMMAND_FILES))
def test_updating_a_project_removes_the_old_names(
    ai: str, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _generated(ai)
    installed = tmp_path / INSTALLED[ai]
    installed.mkdir(parents=True)
    for name in RENAMED_COMMAND_FILES[ai]:
        (installed / name).write_text("an older ArcKit's command\n")
    kept = installed / "my-own-command.md"
    kept.write_text("not ArcKit's\n")

    monkeypatch.setenv("ARCKIT_DATA_DIR", str(REPO_ROOT))
    monkeypatch.chdir(tmp_path)
    result = CliRunner().invoke(
        app, ["init", "--here", "--ai", ai, "--no-git", "--minimal"]
    )

    assert result.exit_code == 0, result.output
    for name in RENAMED_COMMAND_FILES[ai]:
        assert not (installed / name).exists(), name
    assert (installed / NEW_NAMES[ai]).is_file()
    assert kept.read_text() == "not ArcKit's\n"
    assert "that have new names" in result.output


def test_a_new_project_reports_nothing_removed(tmp_path: Path) -> None:
    installed = tmp_path / "prompts"
    installed.mkdir()
    (installed / "arckit-requirements.prompt.md").write_text("current\n")

    assert remove_renamed_command_files(installed, "copilot") == []
    assert remove_renamed_command_files(installed, "kimi") == []
    assert (installed / "arckit-requirements.prompt.md").is_file()
