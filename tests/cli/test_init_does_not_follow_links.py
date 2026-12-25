"""`arckit init` must not write through a link a project carries into .arckit/.

A cloned repository can ship `.arckit/VERSION -> ~/.bashrc`. The files init
copies there for #1245 (VERSION, hooks/, skills/, config/) are skipped where
the destination, or a folder above it inside the project, is a link, and what
the link points at is left as it was.
"""

import os
from pathlib import Path

import pytest
from typer.testing import CliRunner

from arckit_cli import app

REPO_ROOT = Path(__file__).resolve().parents[2]
ORIGINAL = "export PATH=$HOME/bin:$PATH\n"


def init(project: Path) -> str:
    project.mkdir(parents=True, exist_ok=True)
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("ARCKIT_DATA_DIR", str(REPO_ROOT))
        patch.chdir(project)
        result = CliRunner().invoke(
            app, ["init", "--here", "--ai", "codex", "--no-git", "--minimal"]
        )
    assert result.exit_code == 0, result.output
    return result.output


def link(path: Path, target: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    try:
        path.symlink_to(target, target_is_directory=target.is_dir())
    except OSError as error:  # Windows without the right to make links
        pytest.skip(f"cannot make a link here: {error}")


@pytest.fixture
def outside(tmp_path: Path) -> Path:
    folder = tmp_path / "home"
    folder.mkdir()
    (folder / ".bashrc").write_text(ORIGINAL, encoding="utf-8")
    return folder


def contents(folder: Path) -> dict[str, bytes]:
    return {str(p.relative_to(folder)): p.read_bytes() for p in folder.rglob("*") if p.is_file()}


@pytest.mark.parametrize("name", [".arckit/VERSION", ".arckit/config/okf-types.mjs",
                                  ".arckit/hooks/owm-tidy.mjs"])
def test_a_linked_file_is_not_written_through(tmp_path: Path, outside: Path, name: str) -> None:
    project = tmp_path / "project"
    link(project / name, outside / ".bashrc")
    output = init(project)
    assert (outside / ".bashrc").read_text(encoding="utf-8") == ORIGINAL
    assert (project / name).is_symlink()
    assert f"Skipped {name}" in " ".join(output.split())


@pytest.mark.parametrize("name", [".arckit/hooks", ".arckit/skills", ".arckit/config",
                                  ".arckit/skills/mermaid-syntax"])
def test_a_linked_folder_is_not_written_into(tmp_path: Path, outside: Path, name: str) -> None:
    project = tmp_path / "project"
    before = contents(outside)
    link(project / name, outside)
    init(project)
    assert contents(outside) == before
    assert (project / name).is_symlink()


def test_files_beside_a_skipped_link_are_still_installed(tmp_path: Path, outside: Path) -> None:
    project = tmp_path / "project"
    link(project / ".arckit/skills/mermaid-syntax", outside)
    init(project)
    assert (project / ".arckit/skills/wardley-mapping/SKILL.md").is_file()
    assert (project / ".arckit/hooks/owm-tidy.mjs").is_file()
    assert (project / ".arckit/VERSION").read_bytes() == (REPO_ROOT / "VERSION").read_bytes()


def test_an_old_version_file_is_refreshed(tmp_path: Path) -> None:
    project = tmp_path / "project"
    (project / ".arckit").mkdir(parents=True)
    (project / ".arckit/VERSION").write_text("0.0.1\n", encoding="utf-8")
    init(project)
    assert (project / ".arckit/VERSION").read_bytes() == (REPO_ROOT / "VERSION").read_bytes()
    assert not os.path.islink(project / ".arckit/VERSION")
