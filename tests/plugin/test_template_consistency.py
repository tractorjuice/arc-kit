"""
Template consistency checks for arckit-*/commands/*.md source files.

For every template referenced via ${CLAUDE_PLUGIN_ROOT}/templates/<name> in a
command body, verifies the template file exists in both:
  - <plugin>/templates/<name>     (plugin-bundled copy — the plugin that owns the command)
  - .arckit/templates/<name>      (CLI-scaffolded copy, merged across all plugins)

v5.0.0+: commands live across plugin source directories (core + community
community overlays). Each plugin's commands reference templates in its
own templates/ dir; the CLI-scaffolded copy is the union.
"""

import filecmp
import os
import re
import glob
import pytest

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PLUGIN_SOURCES = [
    "plugins/arckit-claude",
    "plugins/arckit-uae",
    "plugins/arckit-fr",
    "plugins/arckit-nl",
    "plugins/arckit-ca",
    "plugins/arckit-eu",
    "plugins/arckit-at",
    "plugins/arckit-au",
    "plugins/arckit-au-energy",
    "plugins/arckit-us",
    "plugins/arckit-uk-finance",
    "plugins/arckit-uk-nhs",
    "plugins/arckit-uk-legacy",
    "plugins/arckit-uk-food",
    "plugins/arckit-uk-homeoffice",
    "plugins/arckit-uk-defra",
    "plugins/arckit-uk-moj",
    "plugins/arckit-togaf-adm",
    "plugins/arckit-oaa",
    "plugins/arckit-arc42",
    "plugins/arckit-agent-architecture",
    "plugins/arckit-repo",
]
# arckit-fde is absent by design: a tooling plugin with no governance templates
# to mirror into .arckit/templates/. arckit-repo was in that category until
# /arckit:repo-audit added codebase-audit-template.md, which is a governance
# template and must stay in sync with the CLI tree like any other.
CLI_TEMPLATES_DIR = os.path.join(REPO_ROOT, ".arckit", "templates")

_TEMPLATE_RE = re.compile(r"\$\{CLAUDE_PLUGIN_ROOT\}/templates/([\w-]+\.md)")


def _collect_template_refs():
    """Return list of (plugin_dir, command_basename, template_filename) tuples."""
    refs = []
    for plugin in PLUGIN_SOURCES:
        commands_dir = os.path.join(REPO_ROOT, plugin, "commands")
        if not os.path.isdir(commands_dir):
            continue
        for path in sorted(glob.glob(os.path.join(commands_dir, "*.md"))):
            name = os.path.basename(path)
            with open(path, "r", encoding="utf-8") as f:
                body = f.read()
            for tmpl in sorted(set(_TEMPLATE_RE.findall(body))):
                refs.append((plugin, name, tmpl))
    return refs


_ALL_REFS = _collect_template_refs()


@pytest.fixture(
    params=_ALL_REFS,
    ids=lambda p: f"{p[0]}/{p[1]}→{p[2]}",
)
def template_ref(request):
    return request.param


def test_template_exists_in_plugin_dir(template_ref):
    """Template referenced in command must exist in its own plugin's templates/."""
    plugin, cmd_name, tmpl = template_ref
    path = os.path.join(REPO_ROOT, plugin, "templates", tmpl)
    assert os.path.isfile(path), (
        f"{plugin}/commands/{cmd_name} references '{tmpl}' but it is missing from {plugin}/templates/"
    )


def test_template_exists_in_cli_dir(template_ref):
    """Template referenced in command must exist in .arckit/templates/ (CLI copy)."""
    plugin, cmd_name, tmpl = template_ref
    path = os.path.join(CLI_TEMPLATES_DIR, tmpl)
    assert os.path.isfile(path), (
        f"{plugin}/commands/{cmd_name} references '{tmpl}' but it is missing from .arckit/templates/"
    )


def test_plugin_and_cli_templates_are_in_sync():
    """Every template across all plugin templates/ dirs must also exist in .arckit/templates/."""
    plugin_files: set[str] = set()
    for plugin in PLUGIN_SOURCES:
        plugin_files.update(
            os.path.basename(p)
            for p in glob.glob(os.path.join(REPO_ROOT, plugin, "templates", "*.md"))
        )
    cli_files = {
        os.path.basename(p)
        for p in glob.glob(os.path.join(CLI_TEMPLATES_DIR, "*.md"))
    }
    only_in_plugins = plugin_files - cli_files
    only_in_cli = cli_files - plugin_files
    messages = []
    if only_in_plugins:
        messages.append(
            "In a plugin templates/ dir but not .arckit/templates/: "
            f"{sorted(only_in_plugins)}"
        )
    if only_in_cli:
        messages.append(
            "In .arckit/templates/ but not in any plugin templates/ dir: "
            f"{sorted(only_in_cli)}"
        )
    assert not messages, "\n".join(messages)


def test_plugin_and_cli_templates_have_identical_content():
    """Every template present in both trees must be byte-identical.

    Filenames are not enough. The sibling test above compares basenames only,
    and 23 templates had drifted in content while it passed (#784) — the same
    bug test_plugin_and_cli_partials_are_in_sync already documents for
    _partials/, one scope down. Sixteen of the 23 still carried the frozen
    Document Control table that <!-- DOC-CONTROL-HEADER --> replaced, so the
    RENDERING.md regime routing never fired for them at all.

    This matters because commands resolve .arckit/templates/<name> in the
    project root BEFORE falling back to ${CLAUDE_PLUGIN_ROOT}/templates/. In a
    CLI-scaffolded project the mirror is the copy that actually renders, and
    the plugin copy is never read.

    The plugin tree is the source of truth; the CLI tree is its mirror. There
    is no sync script for it (sync-shared-assets.py writes into plugin dirs
    only), so the copy is manual.
    """
    drifted = []
    for plugin in PLUGIN_SOURCES:
        for path in sorted(glob.glob(os.path.join(REPO_ROOT, plugin, "templates", "*.md"))):
            name = os.path.basename(path)
            cli_path = os.path.join(CLI_TEMPLATES_DIR, name)
            if not os.path.exists(cli_path):
                continue  # absence is the sibling test's job, not this one
            if not filecmp.cmp(path, cli_path, shallow=False):
                drifted.append(f"{plugin}/templates/{name}")
    assert not drifted, (
        "Content differs between the plugin tree and .arckit/templates/ for "
        f"{len(drifted)} template(s):\n  " + "\n  ".join(drifted) + "\n"
        "Copy the plugin copy over the CLI copy — the plugin tree is the source of truth."
    )


def test_plugin_and_cli_partials_are_in_sync():
    """Every _partials file in the core plugin must exist in .arckit/templates/_partials/
    with identical content.

    The sibling test globs templates/*.md non-recursively, so _partials/ was
    never covered and document-control-at.md silently failed to mirror.

    Content, not just filenames: the first version of this test compared
    basenames only, and passed while .arckit/templates/_partials/RENDERING.md
    still carried the pre-regime-routing config-only chain. RENDERING.md is the
    normative resolution rule for the <!-- DOC-CONTROL-HEADER --> marker, so a
    stale mirror means CLI-scaffolded projects render from a rule the plugin
    stopped following. scripts/sync-shared-assets.py compares the same way.
    """
    plugin_partials_dir = os.path.join(
        REPO_ROOT, "plugins", "arckit-claude", "templates", "_partials"
    )
    cli_partials_dir = os.path.join(CLI_TEMPLATES_DIR, "_partials")
    plugin_partials = {
        os.path.basename(p) for p in glob.glob(os.path.join(plugin_partials_dir, "*.md"))
    }
    assert plugin_partials, (
        "No partials found in plugins/arckit-claude/templates/_partials/ — "
        "the source directory is missing, empty, or has been renamed. This test "
        "cannot verify the CLI mirror without it."
    )
    cli_partials = {os.path.basename(p) for p in glob.glob(os.path.join(cli_partials_dir, "*.md"))}
    missing = plugin_partials - cli_partials
    assert not missing, (
        "In plugins/arckit-claude/templates/_partials/ but not .arckit/templates/_partials/: "
        f"{sorted(missing)}"
    )
    drifted = sorted(
        name
        for name in plugin_partials
        if not filecmp.cmp(
            os.path.join(plugin_partials_dir, name),
            os.path.join(cli_partials_dir, name),
            shallow=False,
        )
    )
    assert not drifted, (
        "Content differs between plugins/arckit-claude/templates/_partials/ and "
        f".arckit/templates/_partials/: {drifted}\n"
        "Copy the core plugin's copy over the CLI copy — the plugin tree is the source of truth."
    )
