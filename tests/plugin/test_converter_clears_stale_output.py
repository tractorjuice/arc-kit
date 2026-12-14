"""The converter leaves no stale command file behind in a generated extension.

The extension folders are gitignored and `push-extensions.sh` publishes the working tree, so a
file the converter wrote on an earlier run and no longer writes would be pushed to the standalone
repos. That nearly happened in 6.28.0: the four Wardley analysis commands had been renamed from
`wardley.climate` and so on to `wardley-climate`, and the old files were still in the Codex,
OpenCode, Gemini and Copilot folders from the 6.27.1 build. Only the extension tests caught them.
"""

from __future__ import annotations

import copy
import importlib.util
import shutil
import subprocess
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]


def _load_converter():
    spec = importlib.util.spec_from_file_location("arckit_converter_stale", REPO_ROOT / "scripts" / "converter.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


converter = _load_converter()

# Formats the converter clears in its own way: `skill` removes every `arckit-*` folder it made,
# and `json` is one file (Paperclip's commands.json) that each run rewrites whole.
SELF_CLEARING_FORMATS = {"skill", "json"}


@pytest.mark.parametrize("target", sorted(converter.AGENT_CONFIG))
def test_every_command_output_folder_is_cleared_before_a_run(target):
    config = converter.AGENT_CONFIG[target]
    if config["format"] in SELF_CLEARING_FORMATS:
        return
    assert config.get("clean_output_dir"), (
        f"{target} writes one file per command into {config['output_dir']} but doesn't clear it first, "
        "so a renamed or removed command leaves its old file there to be published"
    )


@pytest.mark.parametrize(
    "target", sorted(t for t, c in converter.AGENT_CONFIG.items() if c.get("clean_output_dir"))
)
def test_a_cleared_folder_holds_no_tracked_file(target):
    """Clearing a folder deletes everything in it, so nothing in it may be hand-maintained."""
    if shutil.which("git") is None:
        pytest.skip("git not available")
    output_dir = converter.AGENT_CONFIG[target]["output_dir"]
    tracked = subprocess.run(
        ["git", "ls-files", "--", output_dir], cwd=REPO_ROOT, capture_output=True, text=True, check=True
    ).stdout.split()
    assert tracked == [], f"{output_dir} is cleared on every run but holds tracked files: {tracked}"


def test_extension_commands_copy_drops_a_removed_command(tmp_path):
    src = tmp_path / "prompts"
    dest = tmp_path / "commands"
    src.mkdir()
    dest.mkdir()
    (src / "arckit.wardley-climate.md").write_text("new\n", encoding="utf-8")
    (dest / "arckit.wardley.climate.md").write_text("old\n", encoding="utf-8")

    converter.replace_generated_commands(str(src), str(dest))

    assert sorted(p.name for p in dest.iterdir()) == ["arckit.wardley-climate.md"]


def test_a_run_removes_a_command_file_it_no_longer_writes(tmp_path, monkeypatch):
    commands = tmp_path / "plugin" / "commands"
    commands.mkdir(parents=True)
    (commands / "wardley-climate.md").write_text(
        "---\ndescription: Assess climatic patterns\n---\n\nAssess the climate.\n", encoding="utf-8"
    )
    agents = tmp_path / "plugin" / "agents"
    agents.mkdir()

    config = copy.deepcopy(converter.AGENT_CONFIG["opencode"])
    config["output_dir"] = str(tmp_path / "out")
    config["extension_dir"] = str(tmp_path / "ext")
    (tmp_path / "out").mkdir()
    stale = tmp_path / "out" / "arckit.wardley.climate.md"
    stale.write_text("old\n", encoding="utf-8")
    monkeypatch.setattr(converter, "AGENT_CONFIG", {"opencode": config})

    converter.convert([str(commands)], str(agents))

    assert not stale.exists(), "the pre-rename file survived the run"
    assert (tmp_path / "out" / "arckit.wardley-climate.md").exists()
