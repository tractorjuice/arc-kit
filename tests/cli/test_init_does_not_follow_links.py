"""`arckit init` must not write through a link a project carries.

A cloned repository can ship `.arckit/VERSION -> ~/.bashrc`, or make `.arckit`
or `.codex` a link to a folder outside the project. Every file init copies is
skipped where its destination, or a folder above it inside the project, is a
link, init says so, and what the link points at is left as it was.
"""

import os
import shutil
from pathlib import Path

import pytest
from typer.testing import CliRunner

import arckit_cli
from arckit_cli import app

REPO_ROOT = Path(__file__).resolve().parents[2]
ORIGINAL = "export PATH=$HOME/bin:$PATH\n"


def init(project: Path, ai: str = "codex", *options: str) -> str:
    project.mkdir(parents=True, exist_ok=True)
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("ARCKIT_DATA_DIR", str(REPO_ROOT))
        patch.chdir(project)
        result = CliRunner().invoke(
            app, ["init", "--here", "--ai", ai, "--no-git", *(options or ("--minimal",))]
        )
    assert result.exit_code == 0, result.output
    return " ".join(result.output.split())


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
    return {
        p.relative_to(folder).as_posix(): p.read_bytes()
        for p in sorted(folder.rglob("*")) if p.is_file() and not p.is_symlink()
    }


@pytest.mark.parametrize("name", [
    ".arckit/VERSION", ".arckit/config/okf-types.mjs", ".arckit/hooks/owm-tidy.mjs",
    ".arckit/scripts/generate-document-id.mjs", ".arckit/templates/adr-template.md",
])
def test_a_linked_file_is_not_written_through(tmp_path: Path, outside: Path, name: str) -> None:
    project = tmp_path / "project"
    link(project / name, outside / ".bashrc")
    output = init(project)
    assert (outside / ".bashrc").read_text(encoding="utf-8") == ORIGINAL
    assert (project / name).is_symlink()
    assert f"Skipped {name}" in output


@pytest.mark.parametrize("ai, name", [
    ("codex", ".arckit"), ("codex", ".arckit/hooks"), ("codex", ".arckit/skills"),
    ("codex", ".arckit/config"), ("codex", ".arckit/scripts"), ("codex", ".arckit/templates"),
    ("codex", ".arckit/skills/mermaid-syntax"), ("codex", ".codex"), ("codex", ".agents"),
    ("opencode", ".opencode"), ("opencode", ".arckit"),
    ("copilot", ".github"), ("copilot", ".github/prompts"), ("copilot", ".arckit"),
])
def test_a_linked_folder_is_not_written_into(
    tmp_path: Path, outside: Path, ai: str, name: str
) -> None:
    project = tmp_path / "project"
    before = contents(outside)
    link(project / name, outside)
    output = init(project, ai)
    assert contents(outside) == before
    assert sorted(p.name for p in outside.iterdir()) == [".bashrc"]
    assert (project / name).is_symlink()
    assert f"Skipped {name}" in output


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


def plain_copy(source: Path, project_path: Path, name: str, ignore=None) -> list[str]:
    """What init did before the guard: copytree and copy2, following links."""
    destination = project_path / name
    if source.is_dir():
        shutil.copytree(source, destination, dirs_exist_ok=True, ignore=ignore)
    else:
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)
    return []


@pytest.mark.parametrize("ai", ["codex", "copilot", "opencode"])
@pytest.mark.parametrize("docs", ["--minimal", "--no-git"])
def test_a_project_with_no_links_gets_the_same_files(tmp_path: Path, ai: str, docs: str) -> None:
    # The same folder name, because the README names the project.
    guarded, plain = tmp_path / "guarded" / "demo", tmp_path / "plain" / "demo"
    init(guarded, ai, docs)
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(arckit_cli, "copy_without_links", plain_copy)
        init(plain, ai, docs)
    assert contents(guarded) == contents(plain)
    assert sorted(p.relative_to(guarded).as_posix() for p in guarded.rglob("*")) == sorted(
        p.relative_to(plain).as_posix() for p in plain.rglob("*")
    )
