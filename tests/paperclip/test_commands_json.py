"""Validate the generated Paperclip commands.json structure."""

import json
import os
import re
from pathlib import Path
import pytest

COMMANDS_JSON_PATH = os.path.join(
    os.path.dirname(__file__), "..", "..", "extensions", "arckit-paperclip", "src", "data", "commands.json"
)
REPO_ROOT = Path(__file__).resolve().parents[2]
CLAUDE_COMMANDS_DIR = REPO_ROOT / "plugins" / "arckit-claude" / "commands"
CLAUDE_ONLY_COMMANDS = {"build.md"}

# v5.0.0+: commands live across plugin source directories. Mirror
# scripts/converter.py's PLUGIN_SOURCES list so this test matches the
# converter's actual output.
PLUGIN_COMMAND_DIRS = [
    REPO_ROOT / "plugins" / "arckit-claude" / "commands",
    REPO_ROOT / "plugins" / "arckit-uae" / "commands",
    REPO_ROOT / "plugins" / "arckit-fr" / "commands",
    REPO_ROOT / "plugins" / "arckit-nl" / "commands",
    REPO_ROOT / "plugins" / "arckit-ca" / "commands",
    REPO_ROOT / "plugins" / "arckit-eu" / "commands",
    REPO_ROOT / "plugins" / "arckit-at" / "commands",
    REPO_ROOT / "plugins" / "arckit-au" / "commands",
    REPO_ROOT / "plugins" / "arckit-au-energy" / "commands",
    REPO_ROOT / "plugins" / "arckit-us" / "commands",
    REPO_ROOT / "plugins" / "arckit-uk-finance" / "commands",
    REPO_ROOT / "plugins" / "arckit-uk-nhs" / "commands",
    REPO_ROOT / "plugins" / "arckit-uk-legacy" / "commands",
    REPO_ROOT / "plugins" / "arckit-uk-food" / "commands",
    REPO_ROOT / "plugins" / "arckit-uk-homeoffice" / "commands",
    REPO_ROOT / "plugins" / "arckit-uk-defra" / "commands",
    REPO_ROOT / "plugins" / "arckit-uk-moj" / "commands",
    REPO_ROOT / "plugins" / "arckit-togaf-adm" / "commands",
    REPO_ROOT / "plugins" / "arckit-agent-architecture" / "commands",
    REPO_ROOT / "plugins" / "arckit-oaa" / "commands",
    REPO_ROOT / "plugins" / "arckit-arc42" / "commands",
]
# arckit-fde, arckit-repo, and arckit-uk-gcloud are absent by design: Claude Code
# only, excluded from converter.py PLUGIN_SOURCES.


def expected_command_count():
    total = 0
    for cmd_dir in PLUGIN_COMMAND_DIRS:
        if not cmd_dir.is_dir():
            continue
        total += sum(
            1
            for path in cmd_dir.glob("*.md")
            if path.name not in CLAUDE_ONLY_COMMANDS
        )
    return total


@pytest.fixture
def commands():
    with open(COMMANDS_JSON_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def test_commands_json_exists():
    assert os.path.isfile(COMMANDS_JSON_PATH), "commands.json not found"


def test_commands_is_list(commands):
    assert isinstance(commands, list)


def test_commands_count(commands):
    expected = expected_command_count()
    assert len(commands) == expected, f"Expected {expected} commands, got {len(commands)}"


def test_every_entry_has_required_fields(commands):
    required = {"name", "description", "prompt", "template", "handoffs"}
    for cmd in commands:
        missing = required - set(cmd.keys())
        assert not missing, f"{cmd.get('name', '?')} missing fields: {missing}"


def test_names_are_prefixed(commands):
    for cmd in commands:
        assert cmd["name"].startswith("arckit-"), f"{cmd['name']} missing arckit- prefix"


def test_names_are_unique(commands):
    names = [cmd["name"] for cmd in commands]
    assert len(names) == len(set(names)), f"Duplicate names: {[n for n in names if names.count(n) > 1]}"


def test_descriptions_are_nonempty(commands):
    for cmd in commands:
        assert cmd["description"].strip(), f"{cmd['name']} has empty description"


def test_prompts_are_nonempty(commands):
    for cmd in commands:
        assert cmd["prompt"].strip(), f"{cmd['name']} has empty prompt"


def test_no_unrewritten_plugin_root_paths(commands):
    for cmd in commands:
        assert "${CLAUDE_PLUGIN_ROOT}" not in cmd["prompt"], (
            f"{cmd['name']} still has ${{CLAUDE_PLUGIN_ROOT}} in prompt"
        )
        if cmd["template"]:
            assert "${CLAUDE_PLUGIN_ROOT}" not in cmd["template"], (
                f"{cmd['name']} still has ${{CLAUDE_PLUGIN_ROOT}} in template"
            )


PAPERCLIP_DIR = REPO_ROOT / "extensions" / "arckit-paperclip"
PACKAGE_ROOT_TOKEN = "{arckit_package_root}"


def test_plugin_assets_resolve_from_the_package_root(commands):
    """Templates, references and data are read from the installed package.

    Paperclip replaces {arckit_package_root} at runtime. These paths used to
    become scripts/bash/references/... and scripts/bash/templates/..., which
    the package does not contain.
    """
    for cmd in commands:
        found = re.findall(r"scripts/bash/(?:references|templates|schemas|data|skills|hooks)/", cmd["prompt"])
        assert not found, f"{cmd['name']} points package assets into scripts/bash: {sorted(set(found))}"


def test_package_root_assets_exist_and_are_published(commands):
    published = {entry.rstrip("/") for entry in json.loads((PAPERCLIP_DIR / "package.json").read_text())["files"]}
    for cmd in commands:
        for path in re.findall(re.escape(PACKAGE_ROOT_TOKEN) + r"/([^\s`'\")\]]+)", cmd["prompt"]):
            path = path.rstrip(".,;:")
            # /arckit-customize lists glob patterns for overlay template folders.
            if re.search(r"[*{]", path) or path.startswith(".."):
                continue
            assert (PAPERCLIP_DIR / path).exists(), f"{cmd['name']}: {path} is missing"
            assert path.split("/", 1)[0] in published or path in published, (
                f"{cmd['name']}: {path} is not in package.json files"
            )


def test_published_modules_import_only_published_files():
    """A published script or hook that imports a file the package does not publish fails at import once
    installed from the npm tarball, which holds only package.json `files`. generate-document-id.mjs and
    okf-frontmatter.mjs imported ../config/doc-types.mjs while config/ was not published."""
    published = {entry.rstrip("/") for entry in json.loads((PAPERCLIP_DIR / "package.json").read_text())["files"]}
    modules = sorted(p for folder in ("scripts", "hooks") for p in (PAPERCLIP_DIR / folder).rglob("*.mjs"))
    if not modules:
        pytest.skip("run scripts/converter.py first")
    root = PAPERCLIP_DIR.resolve()
    problems = []
    for module in modules:
        for spec in re.findall(r"""(?:from|import\()\s*['"](\.{1,2}/[^'"]+)['"]""", module.read_text(encoding="utf-8")):
            target = (module.parent / spec).resolve()
            if not target.is_file() or not target.is_relative_to(root) or target.relative_to(root).parts[0] not in published:
                problems.append(f"{module.relative_to(PAPERCLIP_DIR)} imports {spec}")
    assert not problems, f"not in package.json files: {problems}"


def test_handoffs_structure(commands):
    for cmd in commands:
        assert isinstance(cmd["handoffs"], list), f"{cmd['name']} handoffs is not a list"
        for h in cmd["handoffs"]:
            assert "command" in h, f"{cmd['name']} handoff missing 'command'"
            assert "description" in h, f"{cmd['name']} handoff missing 'description'"
            assert h["command"].startswith("arckit-"), (
                f"{cmd['name']} handoff {h['command']} missing arckit- prefix"
            )


def test_templates_present_for_known_commands(commands):
    """Spot-check that commands known to have templates do have template content."""
    known_with_templates = ["arckit-requirements", "arckit-adr"]
    by_name = {cmd["name"]: cmd for cmd in commands}
    for name in known_with_templates:
        if name in by_name:
            assert by_name[name]["template"] is not None, (
                f"{name} should have a template"
            )
