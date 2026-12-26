"""Release process guardrails."""

import json
import os
from pathlib import Path
import re
import sys
import tomllib

import pytest


REPO_ROOT = Path(__file__).resolve().parents[2]


def _load_sync_layout():
    """Import scripts/sync-claude-plugin-layout.py (hyphens block a normal import)."""
    import importlib.util

    path = REPO_ROOT / "scripts/sync-claude-plugin-layout.py"
    spec = importlib.util.spec_from_file_location("sync_claude_plugin_layout", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

PUSH_EXTENSIONS = REPO_ROOT / "scripts" / "push-extensions.sh"
RELEASING_DOC = REPO_ROOT / "docs" / "RELEASING.md"
ROOT_VERSION = REPO_ROOT / "VERSION"
ROOT_CLAUDE_MARKETPLACE = REPO_ROOT / ".claude-plugin" / "marketplace.json"
EXPECTED_STANDALONE_REPOS = {
    "claude": ("plugins/arckit-claude", "arckit-claude"),
    "gemini": ("extensions/arckit-gemini", "arckit-gemini"),
    "codex": ("extensions/arckit-codex", "arckit-codex"),
    "opencode": ("extensions/arckit-opencode", "arckit-opencode"),
    "copilot": ("extensions/arckit-copilot", "arckit-copilot"),
    "paperclip": ("extensions/arckit-paperclip", "arckit-paperclip"),
    "vibe": ("extensions/arckit-vibe", "arckit-vibe"),
}
EXPECTED_CLAUDE_MARKETPLACE_SOURCES = {
    "arckit": (".", "plugins/arckit-claude", "MIT"),
    "arckit-uae": ("./plugins/uae", "plugins/arckit-uae", "MIT"),
    "arckit-fr": ("./plugins/fr", "plugins/arckit-fr", "MIT"),
    "arckit-nl": ("./plugins/nl", "plugins/arckit-nl", "MIT"),
    "arckit-ca": ("./plugins/ca", "plugins/arckit-ca", "MIT"),
    "arckit-eu": ("./plugins/eu", "plugins/arckit-eu", "MIT"),
    "arckit-at": ("./plugins/at", "plugins/arckit-at", "MIT"),
    "arckit-au": ("./plugins/au", "plugins/arckit-au", "MIT"),
    "arckit-au-energy": ("./plugins/au/energy", "plugins/arckit-au-energy", "MIT"),
    "arckit-us": ("./plugins/us", "plugins/arckit-us", "MIT"),
    "arckit-uk-finance": ("./plugins/uk/finance", "plugins/arckit-uk-finance", "MIT"),
    "arckit-uk-nhs": ("./plugins/uk/nhs", "plugins/arckit-uk-nhs", "MIT"),
    "arckit-uk-legacy": ("./plugins/uk/legacy", "plugins/arckit-uk-legacy", "MIT"),
    "arckit-uk-food": ("./plugins/uk/food", "plugins/arckit-uk-food", "MIT"),
    "arckit-uk-homeoffice": ("./plugins/uk/homeoffice", "plugins/arckit-uk-homeoffice", "MIT"),
    "arckit-uk-defra": ("./plugins/uk/defra", "plugins/arckit-uk-defra", "MIT"),
    "arckit-uk-moj": ("./plugins/uk/moj", "plugins/arckit-uk-moj", "MIT"),
    "arckit-fde": ("./plugins/fde", "plugins/arckit-fde", "MIT"),
    "arckit-uk-gcloud": ("./plugins/uk/gcloud", "plugins/arckit-uk-gcloud", "Proprietary"),
    "arckit-togaf-adm": ("./plugins/togaf/adm", "plugins/arckit-togaf-adm", "MIT"),
    "arckit-agent-architecture": (
        "./plugins/agent/architecture",
        "plugins/arckit-agent-architecture",
        "MIT",
    ),
    "arckit-repo": ("./plugins/repo", "plugins/arckit-repo", "MIT"),
    "arckit-oaa": ("./plugins/oaa", "plugins/arckit-oaa", "MIT"),
    "arckit-arc42": ("./plugins/arc42", "plugins/arckit-arc42", "MIT AND CC-BY-SA-4.0"),
}

PINNED_README_VERSION_PATTERNS = [
    re.compile(r"Current Release:\s*v?\d+\.\d+\.\d+"),
    re.compile(r"\*\*ArcKit Version\*\*:\s*v?\d+\.\d+\.\d+"),
    re.compile(r"^\s*>\s*\*\*Version\*\*:\s*v?\d+\.\d+\.\d+", re.MULTILINE),
    re.compile(r"^## Version History\s*$", re.MULTILINE),
]


def standalone_path(distribution_key: str) -> Path:
    local_dir, _repo_name = EXPECTED_STANDALONE_REPOS[distribution_key]
    return REPO_ROOT / local_dir


def test_standalone_readmes_do_not_pin_release_versions():
    failures = []

    for distribution_key in EXPECTED_STANDALONE_REPOS:
        readme = standalone_path(distribution_key) / "README.md"
        text = readme.read_text(encoding="utf-8")
        for pattern in PINNED_README_VERSION_PATTERNS:
            if pattern.search(text):
                failures.append(f"{readme.relative_to(REPO_ROOT)} matches {pattern.pattern}")

    assert not failures, "Pinned standalone README versions found:\n" + "\n".join(failures)


def test_release_process_names_every_standalone_repo():
    script = PUSH_EXTENSIONS.read_text(encoding="utf-8")
    release_doc = RELEASING_DOC.read_text(encoding="utf-8")

    for distribution_key, (local_dir, repo_name) in EXPECTED_STANDALONE_REPOS.items():
        assert f'[{distribution_key}]="{local_dir}:{repo_name}"' in script
        assert f"tractorjuice/{repo_name}" in release_doc
        assert (REPO_ROOT / local_dir / "README.md").is_file()
        assert (REPO_ROOT / local_dir / "VERSION").is_file()


def test_standalone_version_files_match_root_version():
    root_version = ROOT_VERSION.read_text(encoding="utf-8").strip()

    for distribution_key in EXPECTED_STANDALONE_REPOS:
        version_file = standalone_path(distribution_key) / "VERSION"
        assert version_file.read_text(encoding="utf-8").strip() == root_version

    gemini_manifest = json.loads(
        (standalone_path("gemini") / "gemini-extension.json").read_text(encoding="utf-8")
    )
    assert gemini_manifest["version"] == root_version

    paperclip_manifest = json.loads(
        (standalone_path("paperclip") / "package.json").read_text(encoding="utf-8")
    )
    assert paperclip_manifest["version"] == root_version

    with (standalone_path("vibe") / "vibe-config.toml").open("rb") as f:
        vibe_config = tomllib.load(f)
    assert vibe_config["extension"]["version"] == root_version


def test_claude_standalone_marketplace_matches_plugin_version():
    plugin_version = (standalone_path("claude") / "VERSION").read_text(encoding="utf-8").strip()
    marketplace = json.loads(
        (standalone_path("claude") / ".claude-plugin" / "marketplace.json").read_text(
            encoding="utf-8"
        )
    )

    assert marketplace["name"] == "arckit-claude"
    assert marketplace["metadata"]["version"] == "1.0.0"
    # A plugin dropped from the list is uninstalled on users' machines, so a
    # removal needs a `renames` entry or it leaves no trace for the user.
    assert marketplace["forceRemoveDeletedPlugins"] is True
    core_commands = len(list((standalone_path("claude") / "commands").glob("*.md")))
    core_entry = next(p for p in marketplace["plugins"] if p["name"] == "arckit")
    assert core_entry["description"].startswith(f"{core_commands} slash commands")
    assert len(marketplace["plugins"]) == len(EXPECTED_CLAUDE_MARKETPLACE_SOURCES)

    plugins = {plugin["name"]: plugin for plugin in marketplace["plugins"]}
    assert set(plugins) == set(EXPECTED_CLAUDE_MARKETPLACE_SOURCES)

    for name, (source, local_dir, license_name) in EXPECTED_CLAUDE_MARKETPLACE_SOURCES.items():
        plugin = plugins[name]
        manifest = json.loads(
            (REPO_ROOT / local_dir / ".claude-plugin" / "plugin.json").read_text(
                encoding="utf-8"
            )
        )

        assert plugin["source"] == source
        assert plugin["version"] == plugin_version
        assert plugin["repository"] == "https://github.com/tractorjuice/arckit-claude"
        assert plugin["homepage"] == "https://github.com/tractorjuice/arckit-claude"
        assert plugin["license"] == license_name
        assert manifest["name"] == name
        assert manifest["version"] == plugin_version
        assert manifest["repository"] == "https://github.com/tractorjuice/arckit-claude"
        assert manifest["license"] == license_name


def test_root_claude_marketplace_remains_arc_kit_compatibility_marketplace():
    root_marketplace = json.loads(ROOT_CLAUDE_MARKETPLACE.read_text(encoding="utf-8"))
    standalone_marketplace = json.loads(
        (standalone_path("claude") / ".claude-plugin" / "marketplace.json").read_text(
            encoding="utf-8"
        )
    )

    assert root_marketplace["name"] == "arc-kit"
    assert standalone_marketplace["name"] == "arckit-claude"

    root_plugins = {plugin["name"]: plugin for plugin in root_marketplace["plugins"]}
    standalone_plugins = {plugin["name"]: plugin for plugin in standalone_marketplace["plugins"]}

    assert set(root_plugins) == set(standalone_plugins)

    for name, (_source, local_dir, _license_name) in EXPECTED_CLAUDE_MARKETPLACE_SOURCES.items():
        root_plugin = root_plugins[name]
        standalone_plugin = standalone_plugins[name]

        assert root_plugin["source"] == f"./{local_dir}"
        assert (REPO_ROOT / local_dir).exists()
        assert root_plugin["version"] == standalone_plugin["version"]
        assert root_plugin["license"] == standalone_plugin["license"]
        assert root_plugin["repository"] == "https://github.com/tractorjuice/arckit-claude"
        assert root_plugin["homepage"] == "https://github.com/tractorjuice/arckit-claude"


def test_local_claude_standalone_plugin_paths_match_sources():
    standalone_root = standalone_path("claude")
    expected_files: dict[Path, Path] = {}
    sync = _load_sync_layout()

    for name, (source, local_dir, _license_name) in EXPECTED_CLAUDE_MARKETPLACE_SOURCES.items():
        source_path = standalone_root / source.removeprefix("./")

        assert source_path.exists(), f"{name} marketplace source does not exist: {source}"

        if name == "arckit":
            continue

        local_path = REPO_ROOT / local_dir
        for path in local_path.rglob("*"):
            if not path.is_file():
                continue
            relative = path.relative_to(local_path)
            if any(part in sync.IGNORED_NAMES for part in relative.parts):
                continue
            target = source_path / relative
            assert target not in expected_files, f"duplicate standalone target: {target}"
            expected_files[target] = path

    plugin_root = standalone_root / "plugins"
    actual_files = {path for path in plugin_root.rglob("*") if path.is_file()}

    assert actual_files == set(expected_files)

    # Compare against the source as it should look AFTER publish-time rewriting.
    # sync-claude-plugin-layout.py namespaces overlay command invocations for
    # Claude Code (`/arckit:uae-x` -> `/arckit-uae:uae-x`), so a raw byte
    # comparison would flag every namespaced file as drift.
    sync = _load_sync_layout()
    namespaces = sync.command_namespaces()
    pattern = sync._invocation_pattern(namespaces)

    for target, source in expected_files.items():
        assert target.read_bytes() == sync.publish_bytes(source, namespaces, pattern), (
            f"{target.relative_to(REPO_ROOT)} differs from "
            f"{source.relative_to(REPO_ROOT)}"
        )


def test_push_extensions_structures_claude_plugins_in_one_repo():
    script = PUSH_EXTENSIONS.read_text(encoding="utf-8")

    assert 'CLAUDE_PLUGIN_REPO="arckit-claude"' in script
    assert 'CLAUDE_PLUGIN_CORE_DIR="plugins/arckit-claude"' in script

    for name, (source, local_dir, _license_name) in EXPECTED_CLAUDE_MARKETPLACE_SOURCES.items():
        if name == "arckit":
            continue
        repo_subdir = source.removeprefix("./")
        assert f'"{local_dir}:{repo_subdir}"' in script

    assert "plugins/uk/gcloud/" in script
    assert "proprietary and licensed" in script


def test_push_extensions_publishes_tags_and_github_releases():
    script = PUSH_EXTENSIONS.read_text(encoding="utf-8")

    assert 'TAG="v${VERSION}"' in script
    assert "remote_tag_commit" in script
    assert 'git tag -a "$TAG"' in script
    assert 'git push --quiet origin "refs/tags/${TAG}"' in script
    assert 'gh release create "$TAG"' in script
    assert "ARCKIT_SKIP_EXTENSION_RELEASES=1" in script


def test_push_extensions_gives_every_published_repo_the_security_policy():
    """Each publish step empties its clone, so the policy has to come from the script."""
    script = PUSH_EXTENSIONS.read_text(encoding="utf-8")
    call = 'write_security_policy "$clone_path/SECURITY.md"'

    # Once for arckit-claude, once in the loop over every other published repo.
    assert script.count(call) == 2
    claude = re.search(r"^publish_claude_plugins_repo\(\) \{\n.*?^\}\n", script, re.S | re.M)
    assert claude and call in claude.group(0)

    # Each call has to land after its clone is emptied and before the commit
    # stages it, or the policy is wiped, or left out, at every release.
    wipe = "find \"$clone_path\" -mindepth 1 -maxdepth 1 ! -name '.git' -exec rm -rf {} +"
    wipes = [m.start() for m in re.finditer(re.escape(wipe), script)]
    assert len(wipes) == 2
    for start in wipes:
        stage = script.index("git add -A", start)
        assert call in script[start:stage]

    # A failed copy stops that repo's publish rather than shipping without it.
    assert script.count(f"if ! {call}; then") == 2

    # The same file ships to every repo, so it names arc-kit's form rather than
    # pointing at "the Security tab", which in a published repo has no form.
    policy = (REPO_ROOT / "SECURITY.md").read_text(encoding="utf-8")
    assert "https://github.com/tractorjuice/arc-kit/security/advisories/new" in policy
    assert "Security tab" not in policy


def test_push_extensions_requires_generated_distribution_outputs():
    script = PUSH_EXTENSIONS.read_text(encoding="utf-8")

    assert "GENERATED_EXTENSION_REQUIRED_PATHS" in script
    assert "validate_generated_extension_source" in script
    assert "python scripts/converter.py" in script
    assert "[codex]" in script
    assert ".codex-plugin/plugin.json" in script
    assert "prompts" in script
    assert "commands/arckit" in script
    assert "src/data/commands.json" in script


def test_push_extensions_prepares_gemini_for_gallery_discovery():
    script = PUSH_EXTENSIONS.read_text(encoding="utf-8")

    assert "ensure_repo_topic" in script
    assert "gemini-cli-extension" in script


def test_claude_plugin_user_config_entries_have_titles():
    failures = []

    for manifest_path in REPO_ROOT.glob("plugins/**/.claude-plugin/plugin.json"):
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        user_config = manifest.get("userConfig") or {}
        for key, value in user_config.items():
            if not isinstance(value, dict) or not value.get("title"):
                failures.append(f"{manifest_path.relative_to(REPO_ROOT)}:{key}")

    assert not failures, "Claude plugin userConfig entries missing titles:\n" + "\n".join(failures)


# ── Home page architecture picture (#1284) ──────────────────────────────────
#
# The picture's figures are counted from the repository when bump-version.sh
# redraws it, and between releases it may lag by design, so these two checks
# run only at release: docs/RELEASING.md runs this file with
# ARCKIT_RELEASE_CHECKS=1 after the bump. tests/plugin/test_architecture_picture.py
# keeps the checks that hold between releases.

release_only = pytest.mark.skipif(
    not os.environ.get("ARCKIT_RELEASE_CHECKS"),
    reason="release check: set ARCKIT_RELEASE_CHECKS=1 after scripts/bump-version.sh",
)
CORE = REPO_ROOT / "plugins" / "arckit-claude"
ARCH_PAGE = REPO_ROOT / "docs" / "index.html"
ARCH_STILL = REPO_ROOT / "docs" / "arckit-architecture.svg"


def _load_arch_script():
    import importlib.util

    spec = importlib.util.spec_from_file_location(
        "arch_picture_release", REPO_ROOT / "scripts" / "generate-arckit-architecture-hero.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules["arch_picture_release"] = module
    spec.loader.exec_module(module)
    return module


def _arch_svgs() -> list[str]:
    script = _load_arch_script()
    page = ARCH_PAGE.read_text(encoding="utf-8")
    block = page[page.index(script.START):page.index(script.END)]
    still = ARCH_STILL.read_text(encoding="utf-8")
    return re.findall(r"<svg\b.*?</svg>", block, re.S) + re.findall(r"<svg\b.*?</svg>", still, re.S)


def _arch_expected_facts() -> dict[str, str]:
    """Each figure the picture states, counted here rather than by the script."""
    doc_types = (CORE / "config" / "doc-types.mjs").read_text(encoding="utf-8")
    block = doc_types[doc_types.index("export const DOC_TYPES = {"):]
    block = block[:block.index("\n};")]
    overlays = 0
    for entry in json.loads(ROOT_CLAUDE_MARKETPLACE.read_text(encoding="utf-8"))["plugins"]:
        manifest = json.loads((REPO_ROOT / entry["source"] / ".claude-plugin" / "plugin.json").read_text())
        overlays += any(d.get("name") == "arckit" for d in manifest.get("dependencies") or [])
    servers = json.loads((CORE / ".mcp.json").read_text(encoding="utf-8"))["mcpServers"]
    return {
        "version": "v" + (CORE / "VERSION").read_text(encoding="utf-8").strip(),
        "commands": str(len(list((CORE / "commands").glob("*.md")))),
        "agents": str(len(list((CORE / "agents").glob("*.md")))),
        "doc-types": str(len(re.findall(r"^\s*'[A-Z0-9-]+':\s*\{", block, re.M))),
        "overlays": str(overlays),
        "sources": str(sum(1 for s in servers.values() if s.get("alwaysLoad"))),
        "assistants": str(1 + len(list((REPO_ROOT / "extensions").glob("*/VERSION")))),
    }


@release_only
def test_architecture_picture_figures_match_the_repository():
    want = _arch_expected_facts()
    svgs = _arch_svgs()
    assert len(svgs) == 3, "expected the wide and narrow page pictures and the still SVG"
    for svg in svgs:
        stated = dict(re.findall(r'data-fact="([a-z-]+)"[^>]*>([^<]+)<', svg))
        assert stated == want, (
            f"picture states {stated}, repository has {want}: "
            "run scripts/generate-arckit-architecture-hero.py --png")


@release_only
def test_architecture_picture_is_what_the_script_draws_now():
    """Catches a renamed overlay, assistant or source, which the counts alone miss."""
    script = _load_arch_script()
    block, still = script.render(script.read_facts())
    page = ARCH_PAGE.read_text(encoding="utf-8")
    assert script.page_with(block, page) == page, \
        "docs/index.html is stale: run scripts/generate-arckit-architecture-hero.py --png"
    assert ARCH_STILL.read_text(encoding="utf-8") == still, \
        "docs/arckit-architecture.svg is stale: run scripts/generate-arckit-architecture-hero.py --png"
