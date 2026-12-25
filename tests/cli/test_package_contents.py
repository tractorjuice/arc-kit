"""What the wheel and sdist carry when built from a lived-in working tree.

Two faults, one copied tree:

- The session hooks write `.arckit/memory/` (session history with commit
  subjects, telemetry), and pyproject maps the whole `.arckit` tree into
  `share/arckit`, so both distributions shipped it (#1243). The tree here holds
  local session files, as a maintainer's checkout does, and neither archive may
  carry them, while the templates, partials and licence notices must stay.
- The build hook regenerated the extension formats only when some were
  missing, so a second build after editing a plugin command packaged the
  previous conversion (#1246). The tree here is converted first, then a command
  is edited, then built: the wheel must carry the edit.

The build runs in a copy of the repository, so editing a command and planting
session files never touches the checkout under test.
"""

import importlib.util
import os
import shutil
import subprocess
import sys
import tarfile
import zipfile
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
MARKER = "Distinctive sentence for the #1246 stale-build check."
SESSION_FILES = [
    ".arckit/memory/sessions.md",
    ".arckit/memory/.telemetry.jsonl",
    ".arckit/memory/.last-session",
    # The hooks write to <cwd>/.arckit/memory, so a session started in a
    # subfolder leaves one there. These two folders are mapped into the wheel.
    "scripts/.arckit/memory/sessions.md",
    "docs/guides/.arckit/memory/sessions.md",
]
# Shipped from .arckit/ beside the session files, so excluding memory must not
# take them with it.
KEPT = [
    ".arckit/templates/requirements-template.md",
    ".arckit/templates/_partials/document-control-uk.md",
    ".arckit/templates/arc42-LICENSE.md",
    ".arckit/templates/arc42-template.md",
]
# The requirements command as each packaged target renders it.
CONVERTED_REQUIREMENTS = [
    "extensions/arckit-codex/skills/arckit-requirements/SKILL.md",
    "extensions/arckit-copilot/prompts/arckit-requirements.prompt.md",
    "extensions/arckit-opencode/commands/arckit.requirements.md",
]
# Everything pyproject's build and shared-data read, plus .gitignore, whose
# rules Hatch applies. docs/ is mostly the website, so only the mapped parts.
COPY = [
    "pyproject.toml", "hatch_build.py", "README.md", "LICENSE", "VERSION",
    "CHANGELOG.md", ".gitignore", "src", "scripts", "plugins", ".arckit",
    "extensions", "docs/guides", "docs/README.md", "docs/DEPENDENCY-MATRIX.md",
    "docs/WORKFLOW-DIAGRAMS.md", "docs/assets/ArcKit_Plugin_Icon.svg",
]
IGNORE = shutil.ignore_patterns("node_modules", "__pycache__", ".venv", "dist")


def copy_tree(dest: Path) -> None:
    for entry in COPY:
        source, target = REPO_ROOT / entry, dest / entry
        target.parent.mkdir(parents=True, exist_ok=True)
        if source.is_dir():
            shutil.copytree(source, target, ignore=IGNORE, symlinks=True)
        else:
            shutil.copy2(source, target)


@pytest.fixture(scope="module")
def built(tmp_path_factory) -> dict:
    pytest.importorskip("build")
    pytest.importorskip("hatchling")
    pytest.importorskip("yaml")
    tree = tmp_path_factory.mktemp("tree")
    copy_tree(tree)

    # A previous conversion, leaving every generated directory populated.
    subprocess.run([sys.executable, "scripts/converter.py"], cwd=tree, check=True,
                   capture_output=True)
    for relative in CONVERTED_REQUIREMENTS:
        assert MARKER not in (tree / relative).read_text()

    # Then a canonical edit, and the session files a working tree accumulates.
    command = tree / "plugins/arckit-claude/commands/requirements.md"
    command.write_text(command.read_text().rstrip("\n") + f"\n\n{MARKER}\n")
    for relative in SESSION_FILES:
        path = tree / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text("local session history: commit subjects, never shipped\n")

    out = tmp_path_factory.mktemp("dist")
    env = {key: value for key, value in os.environ.items()
           if key != "ARCKIT_SKIP_CONVERTER"}
    result = subprocess.run(
        [sys.executable, "-m", "build", "--sdist", "--wheel", "--no-isolation",
         "--outdir", str(out), str(tree)],
        capture_output=True, text=True, env=env,
    )
    assert result.returncode == 0, result.stdout[-4000:] + result.stderr[-4000:]
    (wheel,) = out.glob("*.whl")
    (sdist,) = out.glob("*.tar.gz")
    with zipfile.ZipFile(wheel) as whl:
        names = whl.namelist()
        data = next(n.split("/")[0] for n in names if ".data/" in n)
        prefix = f"{data}/data/share/arckit/"
        wheel_files = {n[len(prefix):]: n for n in names if n.startswith(prefix)}
        wheel_text = {rel: whl.read(wheel_files[rel]).decode()
                      for rel in CONVERTED_REQUIREMENTS if rel in wheel_files}
        dist_info = {n for n in names if ".dist-info/" in n}
    with tarfile.open(sdist) as tar:
        members = tar.getnames()
        root = members[0].split("/")[0]
        sdist_files = {m[len(root) + 1:] for m in members if m.startswith(root + "/")}
    return {"wheel": set(wheel_files), "wheel_text": wheel_text,
            "dist_info": dist_info, "sdist": sdist_files}


# --- #1243 -------------------------------------------------------------------


@pytest.mark.parametrize("fmt", ["wheel", "sdist"])
def test_no_session_memory_in_either_distribution(built, fmt) -> None:
    leaked = sorted(p for p in built[fmt] if "/.arckit/memory/" in "/" + p)

    assert leaked == []


@pytest.mark.parametrize("fmt", ["wheel", "sdist"])
def test_templates_partials_and_notices_still_ship(built, fmt) -> None:
    for relative in KEPT:
        assert relative in built[fmt], relative


def test_wheel_still_carries_both_licence_texts(built) -> None:
    for licence in ["LICENSE", ".arckit/templates/arc42-LICENSE.md"]:
        assert any(name.endswith(f".dist-info/licenses/{licence}")
                   for name in built["dist_info"]), licence


def test_sdist_still_carries_licence(built) -> None:
    assert "LICENSE" in built["sdist"]


def test_session_history_is_not_tracked_and_is_ignored() -> None:
    """The repository stops versioning its own session log."""
    if shutil.which("git") is None or not (REPO_ROOT / ".git").exists():
        pytest.skip("needs a Git checkout")
    env = {"GIT_CONFIG_GLOBAL": "/dev/null", "GIT_CONFIG_NOSYSTEM": "1"}
    tracked = subprocess.run(
        ["git", "ls-files", ".arckit/memory"], cwd=REPO_ROOT,
        capture_output=True, text=True, check=True, env=env,
    ).stdout.split()
    assert tracked == []
    for path in [".arckit/memory/sessions.md", "scripts/.arckit/memory/sessions.md"]:
        ignored = subprocess.run(
            ["git", "check-ignore", "--no-index", "-q", path], cwd=REPO_ROOT, env=env,
        )
        assert ignored.returncode == 0, path


# --- #1246 -------------------------------------------------------------------


@pytest.mark.parametrize("relative", CONVERTED_REQUIREMENTS)
def test_second_build_ships_the_edited_command(built, relative) -> None:
    assert relative in built["wheel_text"], relative
    assert MARKER in built["wheel_text"][relative], relative


def load_build_hook():
    spec = importlib.util.spec_from_file_location(
        "arckit_hatch_build", REPO_ROOT / "hatch_build.py"
    )
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class FakeApp:
    def display_info(self, *_args, **_kwargs) -> None:
        pass

    display_warning = display_info


def populate(hook, root: Path) -> None:
    for extension, entries in hook.REQUIRED_ASSETS.items():
        for entry in entries:
            target = root / extension / entry
            if target.suffix:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text("x")
            else:
                target.mkdir(parents=True, exist_ok=True)
                (target / "generated.md").write_text("x")


def run_hook(tmp_path, monkeypatch, *, skip: bool, version: str = "standard",
             complete: bool = True) -> list:
    """Run initialize() on a fake tree; return the converter calls."""
    pytest.importorskip("hatchling")
    hook = load_build_hook()
    if complete:
        populate(hook, tmp_path)
    calls = []

    def fake_converter(root):
        calls.append(root)
        populate(hook, Path(root))
        return True

    monkeypatch.setattr(hook, "run_converter", fake_converter)
    monkeypatch.setattr(hook.subprocess, "run",
                        lambda *a, **k: subprocess.CompletedProcess(a, 0, "", ""))
    if skip:
        monkeypatch.setenv("ARCKIT_SKIP_CONVERTER", "1")
    else:
        monkeypatch.delenv("ARCKIT_SKIP_CONVERTER", raising=False)
    instance = hook.ArcKitBuildHook(str(tmp_path), {}, None, None, str(tmp_path),
                                    "wheel", app=FakeApp())
    instance.initialize(version, {})
    return calls


def test_hook_regenerates_even_when_output_is_complete(tmp_path, monkeypatch) -> None:
    """Complete is not current: populated output can predate a command edit."""
    assert run_hook(tmp_path, monkeypatch, skip=False) == [tmp_path]


def test_skip_flag_still_skips_regeneration(tmp_path, monkeypatch) -> None:
    assert run_hook(tmp_path, monkeypatch, skip=True) == []


def test_editable_install_leaves_complete_output_alone(tmp_path, monkeypatch) -> None:
    """An editable install reads the working tree, so rebuilding it is a surprise.

    `uv run --extra test` reinstalls the project whenever it changes; a
    regeneration there would rewrite extensions/ under any other process
    reading it.
    """
    assert run_hook(tmp_path, monkeypatch, skip=False, version="editable") == []


def test_editable_install_still_fills_a_hollow_tree(tmp_path, monkeypatch) -> None:
    """A fresh clone's `pip install -e .` must still get converted output (#730)."""
    calls = run_hook(tmp_path, monkeypatch, skip=False, version="editable", complete=False)

    assert calls == [tmp_path]
