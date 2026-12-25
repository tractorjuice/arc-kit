"""Every ArcKit file a scaffolded project's commands name must be in the project (#1245).

The converter rewrites `${CLAUDE_PLUGIN_ROOT}/...` to `.arckit/...` for the
Codex, OpenCode and Copilot commands, so whatever a command names under
`.arckit/` has to be installed there by `arckit init`. Up to 6.29.0 the
shared helpers in `hooks/`, most of `config/` and the reference skills were
not: the OKF importer could not start and the Wardley tidy helper and the
diagram references were absent.
"""

import glob
import re
import shutil
import subprocess
from pathlib import Path

import pytest
from typer.testing import CliRunner

from arckit_cli import app

REPO_ROOT = Path(__file__).resolve().parents[2]

# Where each assistant's commands and agents land in the project, and the
# shared reference files they tell the model to read.
COMMAND_FILES = {
    "codex": (".agents/skills", ".codex/agents", ".arckit/references"),
    "opencode": (".opencode/commands", ".opencode/agents", ".arckit/references"),
    "copilot": (".github/prompts", ".github/agents", ".github/copilot-instructions.md",
                ".arckit/references"),
}

# Folders and files under .arckit/ that belong to the project: commands read
# them if the user made them, or write them. ArcKit doesn't install them.
PROJECT_OWNED = {
    "autoresearch-traces", "community", "config.json", "conformance-rules.md",
    "deepbook-checkpoints", "doc-types.json", "guides-custom", "health-config.yaml",
    "jsp-936", "manifest.json", "memory", "recipes", "state.json", "templates-custom",
    "tmp", "v5-migration-acked",
}

# Places /arckit:customize and /arckit:pages search, each a fallback that a
# CLI project doesn't need. `.arckit/../` and `.arckit/plugins/` are where a
# Claude Code plugin cache or the source repository keeps overlay templates.
# `.arckit/docs/guides/` is where /arckit:pages copies guides from when no hook
# has; `arckit init` already puts them in `docs/guides/`, where that step ends.
SEARCH_LOCATIONS = (".arckit/../", ".arckit/plugins/", ".arckit/docs/guides/")

ARCKIT_PATH = re.compile(r"\.arckit/[A-Za-z0-9_.{}*/-]*")


@pytest.fixture(scope="module", params=sorted(COMMAND_FILES))
def project(request: pytest.FixtureRequest, tmp_path_factory: pytest.TempPathFactory):
    folder = tmp_path_factory.mktemp(f"scaffold-{request.param}") / "demo"
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("ARCKIT_DATA_DIR", str(REPO_ROOT))
        result = CliRunner().invoke(
            app, ["init", str(folder), "--ai", request.param, "--no-git", "--minimal"]
        )
    assert result.exit_code == 0, result.output
    return request.param, folder


def named_paths(ai: str, folder: Path) -> set[str]:
    found = set()
    for relative in COMMAND_FILES[ai]:
        root = folder / relative
        files = [root] if root.is_file() else sorted(p for p in root.rglob("*") if p.is_file())
        for file in files:
            found.update(ARCKIT_PATH.findall(file.read_text(encoding="utf-8", errors="replace")))
    return {path.rstrip(".") for path in found}


def unresolved(folder: Path, path: str) -> bool:
    if path.startswith(SEARCH_LOCATIONS):
        return False
    first = path.split("/")[1]
    if not first or first in PROJECT_OWNED:
        return False
    # `{name}` and `*` are placeholders: at least one installed file must fit.
    pattern = re.sub(r"\{[^}/]*\}?", "*", path)
    if "*" in pattern:
        return not glob.glob(str(folder / pattern), recursive=True)
    return not (folder / path).exists()


def test_every_arckit_file_the_commands_name_is_installed(project) -> None:
    ai, folder = project
    paths = named_paths(ai, folder)
    assert any(p.startswith(".arckit/templates/") for p in paths), "found no paths to check"
    missing = sorted(p for p in paths if unresolved(folder, p))
    assert not missing, f"{ai}: commands name files `arckit init` didn't install: {missing}"


@pytest.mark.skipif(shutil.which("node") is None, reason="Node.js runs the helpers")
@pytest.mark.parametrize("script", ["import-okf.mjs", "export-okf.mjs"])
def test_the_okf_scripts_start(project, script: str) -> None:
    _, folder = project
    result = subprocess.run(
        ["node", f".arckit/scripts/{script}", "--help"],
        cwd=folder, capture_output=True, text=True, timeout=30,
    )
    assert result.returncode == 0, result.stderr
    assert "Usage" in result.stdout + result.stderr


@pytest.mark.skipif(shutil.which("node") is None, reason="Node.js runs the helpers")
def test_the_wardley_tidy_helper_runs(project, tmp_path: Path) -> None:
    _, folder = project
    owm = tmp_path / "map.owm"
    owm.write_text(
        "title Tea\nanchor Customer [0.95, 0.63]\n"
        "component Cup of Tea [0.79, 0.61]\nCustomer->Cup of Tea\n",
        encoding="utf-8",
    )
    result = subprocess.run(
        ["node", ".arckit/hooks/owm-tidy.mjs", "--stdout", str(owm)],
        cwd=folder, capture_output=True, text=True, timeout=30,
    )
    assert result.returncode == 0, result.stderr
    assert "component Cup of Tea" in result.stdout
