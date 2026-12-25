#!/usr/bin/env python3
"""
ArcKit CLI - The Enterprise Architecture Governance Harness

A toolkit for enterprise architects to manage:
- Architecture principles and governance
- Requirements documentation
- Vendor RFP/SOW generation
- Vendor evaluation and selection
- Design review processes (HLD/DLD)
- Requirements traceability
"""

import fnmatch
import os
import re
import subprocess
import sys
import sysconfig
import zipfile
import tempfile
import shutil
from pathlib import Path
from typing import Optional

import typer
import httpx
from rich.console import Console
from rich.panel import Panel
from rich.text import Text
from rich.align import Align

# For cross-platform keyboard input
import readchar
import ssl
import truststore
import platformdirs

ssl_context = truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
client = httpx.Client(verify=ssl_context)

# Agent configuration for ArcKit
# Note: Claude Code support has moved to the ArcKit plugin (plugins/arckit-claude/).
# Gemini CLI support has moved to the ArcKit Gemini extension (extensions/arckit-gemini/).
# The CLI now only supports Codex.
AGENT_CONFIG = {
    "codex": {
        "name": "OpenAI Codex CLI",
        "folder": ".codex/",
        "install_url": "https://developers.openai.com/codex/cli/",
        "requires_cli": True,
    },
    "opencode": {
        "name": "OpenCode CLI",
        "folder": ".opencode/",
        "install_url": "https://opencode.net/cli/",
        "requires_cli": True,
    },
    "copilot": {
        "name": "GitHub Copilot",
        "folder": ".github/",
        "install_url": "https://github.com/features/copilot",
        "requires_cli": False,
    },
    "kimi": {
        "name": "Kimi Code CLI",
        "folder": ".arckit/",
        "install_url": "https://github.com/tractorjuice/arckit-kimi",
        "requires_cli": True,
    },
    "antigravity": {
        "name": "Google Antigravity",
        "folder": ".arckit/",
        "install_url": "https://github.com/tractorjuice/arckit-antigravity",
        "requires_cli": True,
    },
}

BANNER = """
 █████╗ ██████╗  ██████╗██╗  ██╗██╗████████╗
██╔══██╗██╔══██╗██╔════╝██║ ██╔╝██║╚══██╔══╝
███████║██████╔╝██║     █████╔╝ ██║   ██║
██╔══██║██╔══██╗██║     ██╔═██╗ ██║   ██║
██║  ██║██║  ██║╚██████╗██║  ██╗██║   ██║
╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚═╝   ╚═╝
"""

TAGLINE = "The Enterprise Architecture Governance Harness"

console = Console()

app = typer.Typer(
    name="arckit",
    help="The Enterprise Architecture Governance Harness",
    add_completion=False,
)


def show_banner():
    """Display the ASCII art banner."""
    banner_lines = BANNER.strip().split("\n")
    colors = ["bright_blue", "blue", "cyan", "bright_cyan", "white", "bright_white"]

    styled_banner = Text()
    for i, line in enumerate(banner_lines):
        color = colors[i % len(colors)]
        styled_banner.append(line + "\n", style=color)

    console.print(Align.center(styled_banner))
    console.print(Align.center(Text(TAGLINE, style="italic bright_yellow")))
    console.print()


def check_tool(tool: str) -> bool:
    """Check if a tool is installed."""
    return shutil.which(tool) is not None


def is_git_repo(path: Path = None) -> bool:
    """Check if the specified path is inside a git repository."""
    if path is None:
        path = Path.cwd()

    if not path.is_dir():
        return False

    try:
        subprocess.run(
            ["git", "rev-parse", "--is-inside-work-tree"],
            check=True,
            capture_output=True,
            cwd=path,
        )
        return True
    except (subprocess.CalledProcessError, FileNotFoundError):
        return False


def init_git_repo(project_path: Path, commit: bool) -> bool:
    """Initialize a git repository, with a first commit if every file in it is ArcKit's."""
    try:
        original_cwd = Path.cwd()
        os.chdir(project_path)
        console.print("[cyan]Initializing git repository...[/cyan]")
        subprocess.run(["git", "init"], check=True, capture_output=True, text=True)
        if not commit:
            console.print(
                "[green]✓[/green] Git repository initialized. This folder already had files "
                "in it, so ArcKit left the first commit to you. Check for private files before "
                "you make it."
            )
            return True
        subprocess.run(["git", "add", "."], check=True, capture_output=True, text=True)
        subprocess.run(
            ["git", "commit", "-m", "Initial commit from ArcKit"],
            check=True,
            capture_output=True,
            text=True,
        )
        console.print("[green]✓[/green] Git repository initialized")
        return True
    except subprocess.CalledProcessError as e:
        console.print(f"[red]Error initializing git repository:[/red] {e}")
        return False
    finally:
        os.chdir(original_cwd)


def git_ignores(project_path: Path, names: list[str], *options: str) -> set[str] | None:
    """Return which of the paths Git ignores, or None if it can't say.

    In a project with no repository yet, an empty one elsewhere answers for it.
    """
    # Git rejects the whole question over a slash after the name of a linked folder.
    paths = {name.rstrip("/"): name for name in names}
    with tempfile.TemporaryDirectory() as scratch:
        git = ["git"]
        try:
            if not is_git_repo(project_path):
                subprocess.run(["git", "init", "--bare", scratch], check=True, capture_output=True)
                git += [f"--git-dir={scratch}", f"--work-tree={project_path}"]
            result = subprocess.run(
                [*git, "check-ignore", *options, "--", *paths],
                cwd=project_path, capture_output=True, text=True,
            )
        except (FileNotFoundError, subprocess.CalledProcessError):
            return None
    if result.returncode not in (0, 1):
        return None
    return {paths[line] for line in result.stdout.splitlines()}


# Assets without which a scaffolded project cannot be used with the chosen
# assistant. Copies not listed here stay best-effort: a missing Codex hook
# directory degrades the project, a missing skills directory means the
# assistant has no ArcKit commands at all. `kimi` copies nothing of its own —
# its commands arrive via the extension installed from inside the Kimi TUI.
COMMON_REQUIRED_ASSETS = (
    "templates",
    "scripts",
    "docid_generator",
    "doctypes_config",
    "doc_control_rendering",
    "doc_control_uk",
)

REQUIRED_ASSETS_BY_AI = {
    "codex": ("codex_skills", "codex_hook_config"),
    "opencode": ("opencode_commands", "opencode_agents"),
    "copilot": ("copilot_prompts", "copilot_agents", "copilot_instructions"),
    "kimi": (),
    # Like kimi: the commands arrive with the Antigravity plugin, and the project
    # only needs the shared templates and scripts.
    "antigravity": (),
}


# Command files an earlier ArcKit installed under a name it no longer ships.
# `arckit init --here` copies the current files over the project's but never
# deletes one, so without this a project that updates keeps the old command
# beside the new one. Codex was left out on purpose: its skills already had the
# hyphenated names.
_WARDLEY_ANALYSES = ("climate", "doctrine", "gameplay", "value-chain")
RENAMED_COMMAND_FILES = {
    "opencode": tuple(f"arckit.wardley.{name}.md" for name in _WARDLEY_ANALYSES),
    "copilot": tuple(f"arckit-wardley.{name}.prompt.md" for name in _WARDLEY_ANALYSES),
}


def remove_renamed_command_files(directory, ai_assistant):
    """Delete the command files `ai_assistant` once shipped under an old name.

    Returns the names removed. A name that isn't there is skipped.
    """
    removed = []
    for name in RENAMED_COMMAND_FILES.get(ai_assistant, ()):
        old_file = Path(directory) / name
        if old_file.is_file():
            old_file.unlink()
            removed.append(name)
    return removed


# Git rules for an assistant's own folder. Codex keeps its sign-in token and
# history there when CODEX_HOME is the project's, and OpenCode its working files,
# so everything is left out except what a clone needs. Whatever `arckit init`
# installs in the folder has a line here, and tests/cli/test_fresh_clone.py fails
# if one is missing. A folder has no `/**` line, because that would also let
# through a `.env` inside it.
IGNORE_RULES = {
    "codex": (
        "# Codex CLI",
        ".codex/*",
        "!.codex/agents/",
        "!.codex/config/",
        "!.codex/hooks/",
        "!.codex/config.toml",
    ),
    "opencode": (
        "# OpenCode CLI - exclude auth tokens but include commands",
        ".opencode/*",
        "!.opencode/agents/",
        "!.opencode/commands/",
        "!.opencode/skills/",
        "!.opencode/opencode.json",
        "!.opencode/README.md",
        "!.opencode/.gitignore",
        "",
        "# direnv",
        ".envrc.local",
    ),
}


# Where people paste the keys for an assistant's servers. The rules let this file
# through only when `arckit init` has just seen that it is ArcKit's own copy.
SETTINGS_FILES = {"codex": ".codex/config.toml", "opencode": ".opencode/opencode.json"}

# What `arckit init --ai opencode` wrote as .envrc up to 6.28.0.
OLD_OPENCODE_ENVRC = """# Auto-generated by arckit CLI for OpenCode CLI support
# This file sets OPENCODE_HOME so OpenCode can discover project-specific commands

export OPENCODE_HOME="$PWD/.opencode"
"""


def codex_ignored_headers(config: Path) -> bool:
    """Whether a Codex config still passes MCP keys in `headers`, which Codex ignores."""
    try:
        text = config.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return False
    return re.search(r"^[ \t]*headers[ \t]*=", text, re.MULTILINE) is not None


def rule_path(rule: str) -> str:
    """Return the path that a Git ignore rule names."""
    return rule.strip().removeprefix("**/").strip("/")


def write_ignore_rules(path: Path, assistant: str, private: str | None = None) -> bool:
    """Add ArcKit's Git rules for an assistant, or complete the ones it wrote before.

    Only a block under ArcKit's own heading is changed. A rule of the project's that
    names the folder, or one of the paths in it, stays in force. No rule is added for
    the `private` path.

    Returns whether the file has ArcKit's rules for the folder.
    """
    rules = [rule for rule in IGNORE_RULES[assistant] if rule != f"!{private}"]
    everything, folder = rules[1], rules[1].split("/")[0]
    # Some releases wrote more words after the same heading.
    heading = rules[0].partition(" - exclude auth tokens")[0]
    # Bytes, so that the file's line endings and encoding stay as they are.
    text = path.read_bytes().decode("utf-8", "surrogateescape") if path.exists() else ""
    lines = text.split("\n")
    blocks = [
        i for i in range(1, len(lines))
        if lines[i].rstrip() == everything
        and lines[i - 1].rstrip().partition(" - exclude auth tokens")[0] == heading
    ]
    if blocks:
        start = blocks[-1]
        present = {line.rstrip() for line in lines[start:]}
        theirs = {rule_path(line) for line in lines[:start]}
        missing = [
            rule for rule in rules
            if rule.startswith("!") and rule not in present and rule_path(rule[1:]) not in theirs
        ]
        if not missing:
            return True
        ending = "\r" if lines[start].endswith("\r") else ""
        # Straight after the rule they make exceptions to, so later rules still win.
        lines[start + 1:start + 1] = [rule + ending for rule in missing]
        text = "\n".join(lines)
    # A rule that has been commented out is a decision too.
    elif any(rule_path(line.lstrip("#! ")).split("/")[0] == folder for line in lines):
        return False
    else:
        newline = "\r\n" if "\r\n" in text else "\n"
        text += (newline if text else "") + newline.join(rules) + newline
    path.write_bytes(text.encode("utf-8", "surrogateescape"))
    return True


def update_ignore_rules(project_path: Path, assistant: str, arckit_copies: set[str]) -> None:
    """Write an assistant's Git rules and tell the user what they change.

    Git itself says what changed: other rules, in this file or elsewhere, count too.
    """
    settings = SETTINGS_FILES[assistant]
    private = settings not in arckit_copies
    names = [rule[1:] for rule in IGNORE_RULES[assistant] if rule.startswith("!")]

    before = git_ignores(project_path, names, "--no-index") or set()
    try:
        ours = write_ignore_rules(
            project_path / ".gitignore", assistant, settings if private else None
        )
    except OSError as error:
        console.print(f"[yellow]Skipped .gitignore ({error.strerror})[/yellow]")
        return
    after = git_ignores(project_path, names, "--no-index") or set()
    shared = [name for name in names if name in before - after]
    if shared:
        console.print(
            f"[green]✓[/green] Updated .gitignore. Git no longer ignores {', '.join(shared)}. "
            "Check there is nothing private there before you commit."
        )
    # Only where Git confirms it and an exception would work: Git may have the file already,
    # ignore the whole folder, or be unable to say, as for a folder that is a link.
    folder = settings.split("/")[0]
    if (
        ours and private and (project_path / settings).exists()
        and git_ignores(project_path, [settings, folder]) == {settings}
    ):
        console.print(
            f"[yellow]Git leaves out {settings}[/yellow], because it may hold a key. "
            f"If it doesn't, add !{settings} at the end of .gitignore to share it."
        )


def link_on_the_way(project_path: Path, name: str | Path) -> Path | None:
    """Return the first entry on the way to `project_path/name` that is a link.

    The project folder itself may be a link: the user chose it. Below it, a link
    could take a write anywhere, such as a cloned `.arckit -> ~`.
    """
    path = project_path
    for part in Path(name).parts:
        path = path / part
        if path.is_symlink():
            return path.relative_to(project_path)
    return None


def copy_without_links(source: Path, project_path: Path, name: str, ignore=None) -> list[str]:
    """Copy ArcKit's file or folder `source` to `project_path/name`, refreshing it.

    Works as `shutil.copytree(..., dirs_exist_ok=True, ignore=ignore)` or
    `shutil.copy2` would in a project with no links. Nothing is written through
    a link: a destination that is a link, or sits in a linked folder inside the
    project, is left alone, as is one that isn't the same kind of entry, so a
    cloned `.arckit/VERSION -> ~/.bashrc` can't replace the file it names.
    Returns what was skipped, relative to the project: the link itself where
    there is one.
    """
    skipped = []

    def refused(relative: Path, folder: bool) -> bool:
        link = link_on_the_way(project_path, relative)
        destination = project_path / relative
        if link is not None:
            skipped.append(link.as_posix())
        elif destination.exists() and not (destination.is_dir() if folder else destination.is_file()):
            skipped.append(relative.as_posix())
        else:
            return False
        return True

    def copy_file(src: Path, relative: Path) -> None:
        if not refused(relative, folder=False):
            (project_path / relative).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, project_path / relative)

    relative = Path(name)
    if not source.is_dir():
        copy_file(source, relative)
        return skipped
    # copytree copies what a link in the source names, so this follows them too.
    for folder, subfolders, files in os.walk(source, followlinks=True):
        if ignore is not None:
            left_out = ignore(folder, subfolders + files)
            subfolders[:] = [d for d in subfolders if d not in left_out]
            files = [f for f in files if f not in left_out]
        here = relative / Path(folder).relative_to(source)
        if refused(here, folder=True):
            subfolders.clear()
            continue
        (project_path / here).mkdir(parents=True, exist_ok=True)
        for file in sorted(files):
            copy_file(Path(folder) / file, here / file)
    return skipped


def only_files(keep):
    """An `ignore` for copy_without_links: the top folder's files that `keep` names."""
    def ignore(folder, names):
        return {name for name in names if (Path(folder) / name).is_dir() or not keep(name)}
    return ignore


def matching(pattern: str):
    """only_files() for the names a glob such as `*.prompt.md` matches."""
    return only_files(lambda name: fnmatch.fnmatchcase(name, pattern))


def count_kept(source: Path, ignore) -> int:
    names = os.listdir(source)
    return len(set(names) - ignore(str(source), names))


def missing_required_assets(data_paths, ai_assistant, all_ai=False):
    """Return [(key, path)] for each required asset that is not on disk.

    `--all-ai` installs the Codex and OpenCode trees, so both gate the run.
    """
    keys = list(COMMON_REQUIRED_ASSETS)
    if all_ai:
        keys += list(REQUIRED_ASSETS_BY_AI["codex"])
        keys += list(REQUIRED_ASSETS_BY_AI["opencode"])
    else:
        keys += list(REQUIRED_ASSETS_BY_AI.get(ai_assistant, ()))

    missing = []
    for key in keys:
        path = data_paths.get(key)
        available = path is not None and (Path(path).is_file() if key in {"doc_control_rendering", "doc_control_uk"} else Path(path).exists())
        if not available:
            missing.append((key, path))
    return missing


def get_data_paths():
    """Get paths to templates, scripts, and commands from installed package or source."""

    def build_paths(base_path):
        """Build the full paths dictionary from a base path."""
        return {
            "templates": base_path / ".arckit" / "templates",
            "scripts": base_path / "scripts",
            "opencode_root": base_path / "extensions" / "arckit-opencode",
            "opencode_commands": base_path / "extensions" / "arckit-opencode" / "commands",
            "opencode_agents": base_path / "extensions" / "arckit-opencode" / "agents",
            "docs_guides": base_path / "docs" / "guides",
            "docs_readme": base_path / "docs" / "README.md",
            "dependency_matrix": base_path / "docs" / "DEPENDENCY-MATRIX.md",
            "workflow_diagrams": base_path / "docs" / "WORKFLOW-DIAGRAMS.md",
            "version": base_path / "VERSION",
            "changelog": base_path / "CHANGELOG.md",
            "codex_references": base_path / "extensions" / "arckit-codex" / "references",
            "codex_skills": base_path / "extensions" / "arckit-codex" / "skills",
            "codex_agents": base_path / "extensions" / "arckit-codex" / "agents",
            "codex_hooks": base_path / "extensions" / "arckit-codex" / "hooks",
            "codex_hook_config": base_path / "extensions" / "arckit-codex" / "config",
            "codex_scripts": base_path / "extensions" / "arckit-codex" / "scripts",
            "codex_schemas": base_path / "extensions" / "arckit-codex" / "schemas",
            # The helpers in the plugin's hooks/ that commands and scripts run
            # (owm-tidy.mjs, okf-frontmatter.mjs and what they import), and the
            # reference skills whose files commands read. OpenCode's copies are
            # exactly those; Codex's hooks/ also holds its own hook runner.
            "shared_hooks": base_path / "extensions" / "arckit-opencode" / "hooks",
            "shared_skills": base_path / "extensions" / "arckit-opencode" / "skills",
            # Vendored reference data a command declares as its ONLY source of
            # truth (e.g. the EUCSF Annex calculator catalogue). Under the plugin
            # these resolve via ${CLAUDE_PLUGIN_ROOT}/data/; the converter rewrites
            # that to .arckit/data/ for every CLI-scaffolded target, so the
            # scaffold has to create it or the command reads a path that does not
            # exist and invents the values it was told never to invent (#782).
            "codex_data": base_path / "extensions" / "arckit-codex" / "data",
            "codex_validator": base_path / "extensions" / "arckit-codex" / "scripts" / "validate-handoff.mjs",
            # The document-ID generator and the doc-type registry it imports.
            # Sourced from the core plugin (the single copy) rather than from
            # scripts/, and scaffolded to .arckit/scripts/ and .arckit/config/
            # so the generator's ../config/doc-types.mjs import resolves.
            "docid_generator": base_path / "plugins" / "arckit-claude" / "scripts" / "generate-document-id.mjs",
            "doc_control_rendering": base_path / ".arckit" / "templates" / "_partials" / "RENDERING.md",
            "doc_control_uk": base_path / ".arckit" / "templates" / "_partials" / "document-control-uk.md",
            "doctypes_config": base_path / "plugins" / "arckit-claude" / "config" / "doc-types.mjs",
            "codex_config": base_path / "extensions" / "arckit-codex" / "config.toml",
            "copilot_prompts": base_path / "extensions" / "arckit-copilot" / "prompts",
            "copilot_agents": base_path / "extensions" / "arckit-copilot" / "agents",
            "copilot_instructions": base_path / "extensions" / "arckit-copilot" / "copilot-instructions.md",
        }

    root = find_data_root()
    if root is None:
        # Nothing resolved. Report what was searched rather than silently
        # handing back paths under a directory that cannot contain the data
        # (#730: a Homebrew install fell back to /opt/homebrew/lib/python3.11).
        source_root = Path(__file__).resolve().parents[2]
        console.print(
            "[yellow]Warning: could not locate the ArcKit data directory "
            "(share/arckit). Searched:[/yellow]"
        )
        for candidate in data_root_candidates():
            console.print(f"[dim]  {candidate}[/dim]")
        console.print(
            "[yellow]Set ARCKIT_DATA_DIR to the directory containing "
            ".arckit/templates to override.[/yellow]"
        )
        root = source_root

    paths = build_paths(root)
    paths["data_root"] = root
    return paths


def interpreter_data_prefixes():
    """Prefixes the interpreter reports as install roots for shared data.

    `share/arckit` is delivered by hatchling's `shared-data`, which installs
    into the active scheme's `data` path. Every scheme is probed rather than
    just the default one: Homebrew patches `osx_framework_library` so its
    `data` is HOMEBREW_PREFIX while `sys.prefix` still points inside the
    Framework bundle, and that scheme only exists on macOS.
    """
    prefixes = []

    for scheme in sysconfig.get_scheme_names():
        try:
            prefixes.append(Path(sysconfig.get_path("data", scheme)))
        except Exception:
            continue

    prefixes.append(Path(sys.prefix))
    prefixes.append(Path(sys.base_prefix))

    try:
        import site

        site_dirs = list(site.getsitepackages())
        user_site = site.getusersitepackages()
        if user_site:
            site_dirs.append(user_site)
        for site_dir in site_dirs:
            site_path = Path(site_dir)
            # share/ nested inside site-packages, and the enclosing prefix.
            prefixes.append(site_path)
            if len(site_path.parents) >= 3:
                prefixes.append(site_path.parents[2])
    except Exception:
        pass

    try:
        prefixes.append(Path(platformdirs.user_data_dir("arckit")).parent)
    except Exception:
        pass

    return prefixes


def data_root_candidates(module_file=None, prefixes=None):
    """Every location a `share/arckit` data root could plausibly live.

    Ordered most-specific first. Pure — performs no filesystem access, so the
    same list can be probed for existence or printed as a diagnostic.
    """
    module_path = Path(__file__ if module_file is None else module_file).resolve()
    candidates = []

    def add(path):
        if path not in candidates:
            candidates.append(path)

    # uv tool installs: ~/.local/share/uv/tools/{package}/share/{package}/
    try:
        add(Path.home() / ".local" / "share" / "uv" / "tools" / "arckit-cli" / "share" / "arckit")
    except Exception:
        pass

    # The installed module's own location is the one thing that is always
    # true, whatever the interpreter believes its prefix to be. Walk up to
    # the site-packages/dist-packages ancestor and take the prefix above it.
    for ancestor in module_path.parents:
        if ancestor.name in ("site-packages", "dist-packages"):
            add(ancestor / "share" / "arckit")
            if len(ancestor.parents) >= 3:
                add(ancestor.parents[2] / "share" / "arckit")
            break

    for prefix in (
        interpreter_data_prefixes() if prefixes is None else prefixes
    ):
        add(Path(prefix) / "share" / "arckit")

    return candidates


def find_data_root(module_file=None, *, env=None, prefixes=None):
    """Locate the directory holding ArcKit's templates, scripts and extensions.

    Returns the resolved root, or None when no candidate exists — callers must
    not fabricate a path from the module location, because on installs where
    the interpreter prefix and the install tree diverge that path is wrong in a
    way that only surfaces as "not found" warnings much later (#730).
    """
    environ = os.environ if env is None else env
    module_path = Path(__file__ if module_file is None else module_file).resolve()

    override = environ.get("ARCKIT_DATA_DIR")
    if override:
        override_path = Path(override).expanduser()
        if override_path.is_dir():
            return override_path

    # Running from a clone (development mode) — use the working tree so local
    # changes are picked up without re-installing.
    if len(module_path.parents) >= 3:
        source_root = module_path.parents[2]
        if (source_root / ".arckit").is_dir() and (
            source_root / "extensions" / "arckit-codex"
        ).is_dir():
            return source_root

    for candidate in data_root_candidates(module_path, prefixes):
        if (candidate / ".arckit").is_dir():
            return candidate

    return None


def create_project_structure(
    project_path: Path, ai_assistant: str, all_ai: bool = False, skipped: list | None = None
):
    """Create the basic ArcKit project structure.

    A folder reached through a link is left out and its link added to `skipped`.
    """
    skipped = [] if skipped is None else skipped

    def linked(name: str) -> bool:
        link = link_on_the_way(project_path, name)
        if link is not None:
            skipped.append(link.as_posix())
        return link is not None

    console.print("[cyan]Creating project structure...[/cyan]")

    # Create directory structure
    directories = [
        ".arckit/scripts/bash",
        ".arckit/templates",
        ".arckit/templates-custom",
        "projects/000-global",
        "projects/000-global/policies",
        "projects/000-global/external",
    ]

    if all_ai:
        # Create directories for all AI assistants (Codex and OpenCode)
        directories.extend(
            [
                ".codex/agents",
                ".codex/hooks",
                ".agents/skills",
                ".opencode/commands",
                ".opencode/agents",
            ]
        )
    else:
        agent_folder = AGENT_CONFIG[ai_assistant]["folder"]
        if ai_assistant == "codex":
            directories.append(".agents/skills")
            directories.append(f"{agent_folder}agents")
            directories.append(f"{agent_folder}hooks")
        elif ai_assistant == "opencode":
            directories.append(f"{agent_folder}commands")
            directories.append(f"{agent_folder}agents")
        elif ai_assistant == "copilot":
            directories.append(f"{agent_folder}prompts")
            directories.append(f"{agent_folder}agents")

    for directory in directories:
        if not linked(directory):
            (project_path / directory).mkdir(parents=True, exist_ok=True)

    # Add .gitkeep files to empty directories so git tracks them
    gitkeep_dirs = [
        "projects/000-global",
        "projects/000-global/policies",
        "projects/000-global/external",
    ]
    for directory in gitkeep_dirs:
        gitkeep = project_path / directory / ".gitkeep"
        if not linked(f"{directory}/.gitkeep") and not gitkeep.exists():
            gitkeep.touch()

    console.print("[green]✓[/green] Project structure created")

    return project_path


CUSTOM_TEMPLATES_README = """# Custom Templates

This directory is for your customized ArcKit templates.

## How Template Customization Works

1. **Default templates** are in `.arckit/templates/` (refreshed by `arckit init`)
2. **Your customizations** go here in `.arckit/templates-custom/`
3. Commands automatically check here first, falling back to defaults

## Getting Started

Use the `/arckit:customize` command to copy templates for editing:

```
/arckit:customize requirements      # Copy requirements template
/arckit:customize all               # Copy all templates
/arckit:customize list              # See available templates
```

## Why This Pattern?

- Your customizations are preserved when running `arckit init` again
- Default templates can be updated without losing your changes
- Easy to see what you've customized vs defaults

## Common Customizations

- Add organization-specific document control fields
- Include mandatory compliance sections (ISO 27001, PCI-DSS)
- Add department-specific approval workflows
- Customize UK Government classification banners
"""


@app.command()
def init(
    project_name: str = typer.Argument(
        None,
        help="Name for your new project directory (optional, use '.' for current directory)",
    ),
    ai_assistant: str = typer.Option(None, "--ai", help="AI assistant to use: codex, opencode, copilot, kimi, antigravity"),
    no_git: bool = typer.Option(
        False, "--no-git", help="Skip git repository initialization"
    ),
    here: bool = typer.Option(
        False, "--here", help="Initialize project in the current directory"
    ),
    all_ai: bool = typer.Option(
        False,
        "--all-ai",
        help="Install commands for all CLI-supported AI assistants (codex)",
    ),
    minimal: bool = typer.Option(
        False, "--minimal", help="Minimal install: skip docs and guides"
    ),
    replace: list[str] = typer.Option(
        None, "--replace", metavar="PATH",
        help="Replace one existing project file with ArcKit's copy. Repeat for each project-relative path.",
    ),
):
    """
    Initialize a new ArcKit project for enterprise architecture governance.

    This command will:
    1. Create project directory structure
    2. Copy templates for architecture principles, requirements, SOW, etc.
    3. Set up AI assistant commands
    4. Copy documentation and guides (unless --minimal)
    5. Initialize git repository (optional)

    Examples:
        arckit init my-architecture-project
        arckit init my-project --ai codex
        arckit init . --ai codex
        arckit init --here --ai codex --minimal
    """

    show_banner()

    if project_name == ".":
        here = True
        project_name = None

    if here and project_name:
        console.print(
            "[red]Error:[/red] Cannot specify both project name and --here flag"
        )
        raise typer.Exit(1)

    if not here and not project_name:
        console.print(
            "[red]Error:[/red] Must specify either a project name or use '.' / --here flag"
        )
        raise typer.Exit(1)

    if here:
        try:
            project_name = Path.cwd().name
            project_path = Path.cwd()
        except (FileNotFoundError, OSError):
            console.print(
                "[red]Error:[/red] Current directory does not exist. Please cd to a valid directory first."
            )
            raise typer.Exit(1)
    else:
        try:
            project_path = Path(project_name).resolve()
        except (FileNotFoundError, OSError):
            project_path = Path.home() / project_name
        if project_path.exists():
            console.print(
                f"[red]Error:[/red] Directory '{project_name}' already exists"
            )
            raise typer.Exit(1)

    console.print(f"[cyan]Initializing ArcKit project:[/cyan] {project_name}")
    console.print(f"[cyan]Location:[/cyan] {project_path}")

    # Check git
    should_init_git = False
    if not no_git:
        should_init_git = check_tool("git")
        if not should_init_git:
            console.print(
                "[yellow]Git not found - will skip repository initialization[/yellow]"
            )

    # Select AI assistant
    if not ai_assistant:
        console.print("\n[cyan]Select your AI assistant:[/cyan]")
        console.print("1. codex (OpenAI Codex CLI)")
        console.print("2. opencode (OpenCode CLI)")
        console.print("3. copilot (GitHub Copilot in VS Code)")
        console.print("4. kimi (Kimi Code CLI)")
        console.print("5. antigravity (Google Antigravity)")
        console.print()
        console.print("[dim]For Claude Code, use the ArcKit plugin instead:[/dim]")
        console.print("[dim]  /plugin marketplace add tractorjuice/arckit-claude[/dim]")
        console.print("[dim]For Gemini CLI, use the ArcKit extension instead:[/dim]")
        console.print(
            "[dim]  gemini extensions install https://github.com/tractorjuice/arckit-gemini[/dim]"
        )

        choice = typer.prompt("Enter choice", default="1")
        ai_map = {"1": "codex", "2": "opencode", "3": "copilot", "4": "kimi", "5": "antigravity"}
        ai_assistant = ai_map.get(choice, "codex")

    if ai_assistant == "claude":
        console.print(
            "[yellow]Claude Code support has moved to the ArcKit plugin.[/yellow]"
        )
        console.print("Install in Claude Code with:")
        console.print("  [cyan]/plugin marketplace add tractorjuice/arckit-claude[/cyan]")
        console.print("\nThen enable the plugin from the Discover tab.")
        raise typer.Exit(0)

    if ai_assistant == "gemini":
        console.print(
            "[yellow]Gemini CLI support has moved to the ArcKit Gemini extension.[/yellow]"
        )
        console.print("Install in Gemini CLI with:")
        console.print(
            "  [cyan]gemini extensions install https://github.com/tractorjuice/arckit-gemini[/cyan]"
        )
        console.print("\nThe extension provides every ArcKit command with zero config.")
        console.print("Updates via: [cyan]gemini extensions update arckit[/cyan]")
        raise typer.Exit(0)

    if ai_assistant not in AGENT_CONFIG:
        console.print(f"[red]Error:[/red] Invalid AI assistant '{ai_assistant}'")
        console.print(f"Choose from: {', '.join(AGENT_CONFIG.keys())}")
        raise typer.Exit(1)

    if all_ai:
        console.print(f"[cyan]Selected AI assistant:[/cyan] All (Codex)")
    else:
        console.print(
            f"[cyan]Selected AI assistant:[/cyan] {AGENT_CONFIG[ai_assistant]['name']}"
        )

    # Resolve the installed assets *before* anything is written, so a broken
    # install fails with an error instead of leaving behind a project that
    # announces itself as ready but has no commands in it (#730).
    data_paths = get_data_paths()

    console.print(f"[dim]Debug: Resolved data paths:[/dim]")
    console.print(f"[dim]  templates: {data_paths['templates']}[/dim]")
    console.print(f"[dim]  scripts: {data_paths['scripts']}[/dim]")

    missing = missing_required_assets(data_paths, ai_assistant, all_ai)
    if missing:
        console.print(
            f"\n[red]Error:[/red] ArcKit's installed files are incomplete, so a "
            f"project for {AGENT_CONFIG[ai_assistant]['name']} cannot be created."
        )
        console.print(f"[dim]Data directory: {data_paths.get('data_root')}[/dim]")
        console.print("\n[red]Missing:[/red]")
        for key, path in missing:
            console.print(f"  {key}: {path}")
        console.print(
            "\nReinstall ArcKit, or set ARCKIT_DATA_DIR to the directory "
            "containing .arckit/templates. If you installed from a git "
            "checkout, run [cyan]python scripts/converter.py[/cyan] first — the "
            "extension formats are generated, not committed."
        )
        raise typer.Exit(1)

    # Only destinations chosen by init are writable. A --replace value is a
    # permission for one of those destinations, never a path to write directly.
    replacements = set(replace or ())
    preserved = []
    arckit_copies = set()
    # What a link in the project kept init from writing (see copy_without_links).
    skipped_links = []

    def copy_in(source: Path, name: str, ignore=None) -> None:
        skipped_links.extend(copy_without_links(source, project_path, name, ignore))

    def install_project_file(name: str, source: Path | str, earlier: str | None = None) -> None:
        """Install a starter file, leaving project-owned content alone by default.

        `earlier` is what an older ArcKit installed. A file that still says exactly
        that has no edits to lose, so it gets the new copy.
        """
        destination = project_path / name
        content = source.read_bytes() if isinstance(source, Path) else source.encode("utf-8")
        overwrite = name in replacements
        replacements.discard(name)
        link = link_on_the_way(project_path, Path(name).parent)
        if link is not None:
            skipped_links.append(link.as_posix())
            return
        destination.parent.mkdir(parents=True, exist_ok=True)
        if destination.is_symlink() or (destination.exists() and not destination.is_file()):
            console.print(f"[yellow]Skipped {name} (not a regular file)[/yellow]")
            return
        if destination.exists() and not overwrite:
            try:
                current = destination.read_bytes()
            except OSError:
                current = b""  # An unreadable file also belongs to the project.
            if current == content:
                arckit_copies.add(name)
                return
            unedited = earlier and current.replace(b"\r\n", b"\n") == earlier.encode("utf-8")
            if not unedited or not os.access(destination, os.W_OK):
                preserved.append(name)
                return
            overwrite = True
        with destination.open("wb" if overwrite else "xb") as output:
            output.write(content)
        arckit_copies.add(name)
        console.print(f"[green]✓[/green] Installed {name}")

    # Anything in the folder before this is for the user to commit, not for ArcKit.
    new_project = not project_path.exists() or not any(project_path.iterdir())
    create_project_structure(project_path, ai_assistant, all_ai, skipped_links)
    install_project_file(".arckit/templates-custom/README.md", CUSTOM_TEMPLATES_README)

    # Copy templates from installed package or source
    console.print("[cyan]Setting up templates...[/cyan]")

    templates_src = data_paths["templates"]
    scripts_src = data_paths["scripts"]

    agent_folder = AGENT_CONFIG[ai_assistant]["folder"]

    # Determine destination subfolder based on assistant type
    subfolder = "commands" if ai_assistant == "opencode" else "prompts"
    commands_dst = project_path / agent_folder / subfolder

    # Copy templates if they exist
    if templates_src.exists():
        console.print(f"[dim]Copying templates from: {templates_src}[/dim]")
        # Rendering rules and Document Control headers live in _partials/, and
        # /arckit:pages needs pages-template.html; commands need the complete
        # template tree, not only the top-level *.md files.
        copy_in(templates_src, ".arckit/templates")
        template_count = sum(1 for _ in templates_src.rglob("*.md"))
        console.print(f"[green]✓[/green] Copied {template_count} templates")
    else:
        console.print(
            f"[yellow]Warning: Templates not found at {templates_src}[/yellow]"
        )

    # Copy scripts if they exist
    if scripts_src.exists():
        console.print(f"[dim]Copying scripts from: {scripts_src}[/dim]")
        copy_in(scripts_src, ".arckit/scripts", shutil.ignore_patterns("__pycache__", "*.pyc"))
        console.print(f"[green]✓[/green] Scripts copied")
    else:
        console.print(f"[yellow]Warning: Scripts not found at {scripts_src}[/yellow]")

    # Copy the document-ID generator and the registry it imports. These live in
    # the core plugin rather than scripts/, so that MULTI_INSTANCE_TYPES,
    # KNOWN_TYPES and SUBDIR_MAP exist in exactly one place (#723). The relative
    # layout matters: generate-document-id.mjs resolves ../config/doc-types.mjs,
    # so .arckit/scripts/ and .arckit/config/ must sit side by side.
    docid_src = data_paths.get("docid_generator")
    doctypes_src = data_paths.get("doctypes_config")
    if docid_src and docid_src.exists() and doctypes_src and doctypes_src.exists():
        copy_in(docid_src, ".arckit/scripts/generate-document-id.mjs")
        copy_in(doctypes_src, ".arckit/config/doc-types.mjs")
        console.print(
            "[green]✓[/green] Copied document-ID generator to .arckit/scripts/ "
            "and doc-type registry to .arckit/config/"
        )
    else:
        console.print(
            "[yellow]Warning: document-ID generator or doc-type registry not "
            "found; .arckit/scripts/bash/generate-document-id.sh will not "
            "resolve[/yellow]"
        )

    # Runtime helpers and schemas are merged by the converter for all public
    # overlays. Copy them for every CLI target, just like references and data.
    for key, directory in [("codex_scripts", "scripts"), ("codex_schemas", "schemas")]:
        source = data_paths.get(key)
        if source and source.is_dir():
            copy_in(source, f".arckit/{directory}")

    # The converter points ${CLAUDE_PLUGIN_ROOT} at .arckit/, so a command that
    # names a plugin file reads it there (#1245). import-okf.mjs and
    # export-okf.mjs import ../hooks/okf-frontmatter.mjs, which imports
    # ../config/doc-types.mjs and okf-types.mjs, so hooks/, config/ and scripts/
    # sit side by side. /arckit:pages reads config/guide-groups.mjs and VERSION.
    shared = [
        (data_paths.get("shared_hooks"), ".arckit/hooks"),
        (data_paths.get("shared_skills"), ".arckit/skills"),
        (doctypes_src.parent if doctypes_src else None, ".arckit/config"),
        (data_paths.get("version"), ".arckit/VERSION"),
    ]
    for source, name in shared:
        if source and source.exists():
            copy_in(source, name)
    console.print("[green]✓[/green] Copied shared helpers and reference skills to .arckit/")

    # Copy references if they exist
    references_src = data_paths.get("codex_references")
    if references_src and references_src.exists():
        copy_in(references_src, ".arckit/references")
        console.print(f"[green]✓[/green] References copied")

    # Copy vendored reference data if it exists. Unconditional, like references
    # above: the Codex, OpenCode and Copilot command bodies are all rewritten to
    # read `.arckit/data/...`, so gating this on one target would leave the
    # others pointing at a file that was never scaffolded.
    data_src = data_paths.get("codex_data")
    if data_src and data_src.exists():
        copy_in(data_src, ".arckit/data")
        console.print(f"[green]✓[/green] Reference data copied")

    # Copy slash commands
    # Copy Codex prompts (all_ai and single-AI both install codex)
    if ai_assistant == "codex" or all_ai:
        # Copy Codex skills to .agents/skills/ (replaces deprecated .codex/prompts/)
        codex_skills_src = data_paths.get("codex_skills")
        if codex_skills_src and codex_skills_src.exists():
            copy_in(codex_skills_src, ".agents/skills")
            skill_count = sum(
                1 for d in codex_skills_src.iterdir()
                if d.is_dir() and not d.name.startswith(".")
            )
            console.print(f"[green]✓[/green] Copied {skill_count} skills to .agents/skills/")
        else:
            console.print(
                f"[yellow]Warning: Codex skills not found at {codex_skills_src}[/yellow]"
            )

        # Copy Codex agent configs
        codex_agents_src = data_paths.get("codex_agents")
        if codex_agents_src and codex_agents_src.exists():
            keep = only_files(lambda name: Path(name).suffix in (".toml", ".md"))
            copy_in(codex_agents_src, ".codex/agents", keep)
            agent_count = count_kept(codex_agents_src, keep)
            console.print(f"[green]✓[/green] Copied {agent_count} agent configs to .codex/agents/")

        # Copy Codex config.toml (MCP servers + agent roles)
        codex_config_src = data_paths.get("codex_config")
        if codex_config_src and codex_config_src.exists():
            install_project_file(".codex/config.toml", codex_config_src)
            if ".codex/config.toml" in preserved and codex_ignored_headers(project_path / ".codex/config.toml"):
                console.print(
                    "Codex ignores `headers` in .codex/config.toml, so the Google and Data Commons "
                    "servers get no key. Change each one to env_http_headers, which names the "
                    'environment variable: env_http_headers = { "X-Goog-Api-Key" = "GOOGLE_API_KEY" }. '
                    "Or re-run with --replace .codex/config.toml.",
                    markup=False,
                )

        # Copy Codex lifecycle hooks
        codex_hooks_src = data_paths.get("codex_hooks")
        if codex_hooks_src and codex_hooks_src.exists():
            copy_in(codex_hooks_src, ".codex/hooks", only_files(lambda name: name != "hooks.json"))
            console.print(f"[green]✓[/green] Copied Codex lifecycle hooks to .codex/hooks/")

        # The copied hooks import ../config/{doc-types,guide-groups,okf-types}.mjs.
        # Keep the bundle's sibling layout; .arckit/config serves project scripts.
        copy_in(data_paths["codex_hook_config"], ".codex/config")
        console.print(f"[green]✓[/green] Copied Codex hook configuration to .codex/config/")

        # Copy Codex schemas and deterministic validators used by research workflows
        codex_schemas_src = data_paths.get("codex_schemas")
        if codex_schemas_src and codex_schemas_src.exists():
            copy_in(codex_schemas_src, ".arckit/schemas")
            console.print(f"[green]✓[/green] Copied Codex schemas to .arckit/schemas/")

        codex_validator_src = data_paths.get("codex_validator")
        if codex_validator_src and codex_validator_src.exists():
            copy_in(codex_validator_src, ".arckit/scripts/validate-handoff.mjs")
            console.print(f"[green]✓[/green] Copied handoff validator to .arckit/scripts/")

    # Copy OpenCode commands and agents
    if ai_assistant == "opencode" or all_ai:
        # Copy commands
        commands_src = data_paths["opencode_commands"]
        opencode_folder = ".opencode/" if all_ai else agent_folder
        target_cmd = f"{opencode_folder}commands"
        target_agent = f"{opencode_folder}agents"

        if commands_src.exists():
            console.print(f"[dim]Copying OpenCode commands from: {commands_src}[/dim]")
            keep = matching("arckit.*.md")
            copy_in(commands_src, target_cmd, keep)
            command_count = count_kept(commands_src, keep)
            console.print(f"[green]✓[/green] Copied {command_count} OpenCode commands")
            removed = [] if link_on_the_way(project_path, target_cmd) else (
                remove_renamed_command_files(project_path / target_cmd, "opencode"))
            if removed:
                console.print(
                    f"[green]✓[/green] Removed {len(removed)} OpenCode commands "
                    "that have new names"
                )
        else:
            console.print(
                f"[yellow]Warning: OpenCode commands not found at {commands_src}[/yellow]"
            )

        # Copy agents
        agents_src = data_paths["opencode_agents"]
        if agents_src.exists():
            console.print(f"[dim]Copying OpenCode agents from: {agents_src}[/dim]")
            keep = matching("*.md")
            copy_in(agents_src, target_agent, keep)
            agent_count = count_kept(agents_src, keep)
            console.print(f"[green]✓[/green] Copied {agent_count} OpenCode agents")
        else:
            console.print(
                f"[yellow]Warning: OpenCode agents not found at {agents_src}[/yellow]"
            )

    # Copy Copilot prompt files and agents
    if ai_assistant == "copilot":
        console.print("[cyan]Setting up Copilot environment...[/cyan]")

        # Copy prompt files to .github/prompts/
        copilot_prompts_src = data_paths.get("copilot_prompts")
        if copilot_prompts_src and copilot_prompts_src.exists():
            keep = matching("*.prompt.md")
            copy_in(copilot_prompts_src, ".github/prompts", keep)
            prompt_count = count_kept(copilot_prompts_src, keep)
            console.print(f"[green]✓[/green] Copied {prompt_count} prompt files to .github/prompts/")
            removed = [] if link_on_the_way(project_path, ".github/prompts") else (
                remove_renamed_command_files(project_path / ".github/prompts", "copilot"))
            if removed:
                console.print(
                    f"[green]✓[/green] Removed {len(removed)} prompt files "
                    "that have new names"
                )
        else:
            console.print(
                f"[yellow]Warning: Copilot prompts not found at {copilot_prompts_src}[/yellow]"
            )

        # Copy agent files to .github/agents/
        copilot_agents_src = data_paths.get("copilot_agents")
        if copilot_agents_src and copilot_agents_src.exists():
            keep = matching("*.agent.md")
            copy_in(copilot_agents_src, ".github/agents", keep)
            agent_count = count_kept(copilot_agents_src, keep)
            console.print(f"[green]✓[/green] Copied {agent_count} agent files to .github/agents/")

        # Copy copilot-instructions.md
        copilot_instructions_src = data_paths.get("copilot_instructions")
        if copilot_instructions_src and copilot_instructions_src.exists():
            install_project_file(".github/copilot-instructions.md", copilot_instructions_src)

        console.print("[green]✓[/green] Copilot environment configured")

    console.print("[green]✓[/green] Templates configured")

    # Copy documentation (unless --minimal)
    if not minimal:
        console.print("[cyan]Setting up documentation...[/cyan]")

        # Copy docs/guides/
        docs_guides_src = data_paths["docs_guides"]
        if docs_guides_src.exists():
            copy_in(docs_guides_src, "docs/guides")
            guide_count = len(list(docs_guides_src.glob("*.md")))
            console.print(f"[green]✓[/green] Copied {guide_count} command guides")

        for key, name in (
            ("docs_readme", "docs/README.md"),
            ("dependency_matrix", "docs/DEPENDENCY-MATRIX.md"),
            ("workflow_diagrams", "docs/WORKFLOW-DIAGRAMS.md"),
        ):
            if data_paths[key].exists():
                install_project_file(name, data_paths[key])

        console.print("[green]✓[/green] Documentation configured")

    # Copy VERSION and CHANGELOG.md (always, not gated by --minimal)
    for key, name in (("version", "VERSION"), ("changelog", "CHANGELOG.md")):
        if data_paths[key].exists():
            install_project_file(name, data_paths[key])

    # Determine command prefix based on AI assistant
    if ai_assistant == "codex":
        p = "$arckit-"  # skill invocation
    elif ai_assistant == "copilot":
        p = "/arckit-"  # copilot prompt invocation
    elif ai_assistant == "kimi":
        p = "/skill:arckit-"  # kimi agent skill invocation
    elif ai_assistant == "antigravity":
        p = "/arckit-"  # antigravity skill invocation
    else:
        p = "/arckit."  # slash command

    readme_content = f"""# {project_name}

Enterprise Architecture Governance Project

## Getting Started

This project uses ArcKit — The Enterprise Architecture Governance Harness — for strategy, architecture, delivery, and assurance.

### Available Commands

Once you start your AI assistant, you'll have access to these commands:

#### Project Planning
- `{p}plan` - Create project plan with timeline, phases, and gates

#### Core Workflow
- `{p}principles` - Create or update architecture principles
- `{p}stakeholders` - Analyze stakeholder drivers, goals, and outcomes
- `{p}risk` - Create comprehensive risk register (Orange Book)
- `{p}sobc` - Create Strategic Outline Business Case (Green Book 5-case)
- `{p}requirements` - Define comprehensive requirements
- `{p}data-model` - Create data model with ERD, GDPR compliance, data governance
- `{p}research` - Research technology, services, and products, with checked facts and published costs
- `{p}wardley` - Create strategic Wardley Maps for build vs buy and procurement strategy

#### Vendor Procurement
- `{p}sow` - Generate Statement of Work (RFP)
- `{p}dos` - Digital Outcomes and Specialists (DOS7) procurement (Contract Award Service)
- `{p}gcloud-search` - Search G-Cloud services on UK Digital Marketplace
- `{p}gcloud-clarify` - Validate G-Cloud services and generate clarification questions
- `{p}evaluate` - Create vendor evaluation framework and score vendors

#### Design Review
- `{p}hld-review` - Review High-Level Design
- `{p}dld-review` - Review Detailed Design

#### Architecture Diagrams
- `{p}diagram` - Generate visual architecture diagrams using Mermaid

#### Sprint Planning
- `{p}backlog` - Generate prioritised product backlog with GDS user stories

#### Service Management
- `{p}servicenow` - Generate ServiceNow service design (CMDB, SLAs, incident/change management)

#### Traceability & Quality
- `{p}traceability` - Generate requirements traceability matrix
- `{p}analyze` - Comprehensive governance quality analysis

#### Template Customization
- `{p}customize` - Copy templates for customization (preserves across updates)

#### UK Government Compliance
- `{p}service-assessment` - GDS Service Standard assessment preparation
- `{p}tcop` - Technology Code of Practice assessment (all 13 points)
- `{p}ai-playbook` - AI Playbook compliance for responsible AI
- `{p}atrs` - Algorithmic Transparency Recording Standard (ATRS) record

#### Security Assessment
- `{p}secure` - UK Government Secure by Design (NCSC CAF, Cyber Essentials, UK GDPR)
- `{p}mod-secure` - MOD Secure by Design (JSP 440, IAMM, security clearances)
- `{p}jsp-936` - MOD JSP 936 AI assurance documentation

## Project Structure

```
{project_name}/
├── .arckit/
│   ├── scripts/
│   │   └── bash/
│   ├── templates/           # Default templates (refreshed by arckit init)
│   └── templates-custom/    # Your customizations (preserved across updates)
├── .agents/skills/          # Codex skills (auto-discovered)
├── projects/
│   ├── 000-global/
│   │   └── ARC-000-PRIN-v1.0.md (global principles)
│   └── 001-project-name/
│       ├── requirements.md
│       ├── sow.md
│       └── vendors/
```

## Template Customization

ArcKit templates can be customized without modifying the defaults:

1. Run `{p}customize <template-name>` to copy a template for editing
2. Your customizations are stored in `.arckit/templates-custom/`
3. Commands automatically use your custom templates when present
4. Running `arckit init` again preserves your customizations

Example:
```
{p}customize requirements   # Copy requirements template
{p}customize all            # Copy all templates
```

## Next Steps

1. Start your AI assistant ({AGENT_CONFIG[ai_assistant]["name"]})
2. Run `{p}principles` to establish architecture governance
3. Create your first project with `{p}requirements`

## Documentation

- [ArcKit Documentation](https://github.com/github/arc-kit)
- [Architecture Principles Guide](https://github.com/github/arc-kit/docs/principles.md)
- [Vendor Procurement Guide](https://github.com/github/arc-kit/docs/procurement.md)
"""

    install_project_file("README.md", readme_content)

    if ai_assistant == "codex":
        console.print("[green]✓[/green] Codex environment configured")

    # Create .envrc for OpenCode projects
    if ai_assistant == "opencode":
        console.print("[cyan]Setting up OpenCode environment...[/cyan]")

        # Earlier releases wrote a .envrc exporting OPENCODE_HOME, which OpenCode
        # never reads: it finds the project's .opencode/ folder by itself (#1289).
        # A copy nobody has edited holds nothing else, so it goes.
        envrc = project_path / ".envrc"
        if envrc.is_file() and not envrc.is_symlink():
            try:
                unedited = envrc.read_bytes().replace(b"\r\n", b"\n") == OLD_OPENCODE_ENVRC.encode()
            except OSError:
                unedited = False
            if unedited:
                try:
                    envrc.unlink()
                    console.print("[green]✓[/green] Removed .envrc (OpenCode doesn't read the OPENCODE_HOME it set)")
                except OSError as error:
                    console.print(f"Kept .envrc ({error.strerror})", markup=False)

        # Copy .opencode/README.md if it exists
        opencode_src = data_paths.get("opencode_root")
        if opencode_src and opencode_src.exists():
            opencode_readme_src = opencode_src / "README.md"
            opencode_gitignore_src = opencode_src / ".gitignore"

            if opencode_readme_src.exists():
                install_project_file(".opencode/README.md", opencode_readme_src)

            if opencode_gitignore_src.exists():
                install_project_file(".opencode/.gitignore", opencode_gitignore_src)

            # Create opencode.json with MCP configuration (workspace config)
            # Using dictionary format with type="remote" matching SDK McpRemoteConfig
            opencode_json_content = """{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "aws-knowledge": {
      "type": "remote",
      "url": "https://knowledge-mcp.global.api.aws/sse",
      "enabled": true
    },
    "microsoft-learn": {
      "type": "remote",
      "url": "https://learn.microsoft.com/api/mcp/sse",
      "enabled": true
    },
    "google-developer-knowledge": {
      "type": "remote",
      "url": "https://developerknowledge.googleapis.com/mcp/sse",
      "headers": {
        "X-Goog-Api-Key": "{env:GOOGLE_API_KEY}"
      },
      "enabled": false
    }
  }
}
"""
            # The starter used to ask for the key in a form OpenCode doesn't fill in.
            install_project_file(
                ".opencode/opencode.json",
                opencode_json_content,
                earlier=opencode_json_content.replace("{env:GOOGLE_API_KEY}", "${GOOGLE_API_KEY}"),
            )

            # Copy skills if they exist
            opencode_skills_src = opencode_src / "skills"
            if opencode_skills_src.exists():
                copy_in(opencode_skills_src, ".opencode/skills")
                console.print(f"[green]✓[/green] Copied .opencode/skills")

        console.print("[green]✓[/green] OpenCode environment configured")

    gitignore = project_path / ".gitignore"
    if gitignore.is_symlink() or (gitignore.exists() and not gitignore.is_file()):
        console.print("[yellow]Skipped .gitignore (not a regular file)[/yellow]")
    else:
        for assistant in IGNORE_RULES:
            if assistant == ai_assistant or all_ai:
                update_ignore_rules(project_path, assistant, arckit_copies)

    # After the rules, so a new project's first commit has every file above and
    # nothing that they leave out.
    if should_init_git and not is_git_repo(project_path):
        init_git_repo(project_path, commit=new_project)

    for name in dict.fromkeys(skipped_links):
        console.print(
            f"[yellow]Skipped {name}[/yellow]: it is a link, or isn't the kind of entry "
            "ArcKit installs there, so ArcKit wrote nothing through it. Replace it with "
            "a folder or file of your own and run arckit init again."
        )
    if preserved:
        for name in preserved:
            console.print(f"[yellow]Preserved {name}[/yellow]")
        console.print("To replace a file with ArcKit's copy, re-run with --replace PATH for each file.")
    for name in sorted(replacements):
        console.print(f"Unused --replace path: {name}", markup=False)

    # Success message
    console.print(
        "\n[bold green]✓ ArcKit project initialized successfully![/bold green]\n"
    )

    next_steps = [
        f"1. Navigate to project: [cyan]cd {project_name if not here else '.'}[/cyan]",
    ]

    if ai_assistant == "codex":
        next_steps.append("2. Start Codex: [cyan]codex[/cyan]")
        next_steps.append(
            "3. Establish architecture principles: [cyan]$arckit-principles[/cyan]"
        )
        next_steps.append(
            "4. Create your first project: [cyan]$arckit-requirements[/cyan]"
        )
    elif ai_assistant == "opencode":
        # OpenCode names a command after its file, with a dot. Built from
        # a prefix because scripts/standardise-colon.py rewrites the whole name to
        # Claude Code's colon form, which is how these steps went wrong (#1289).
        opencode = "/arckit."
        next_steps.append("2. Start OpenCode: [cyan]opencode[/cyan]")
        next_steps.append(
            f"3. Establish architecture principles: [cyan]{opencode}principles[/cyan]"
        )
        next_steps.append(f"4. Create your first project: [cyan]{opencode}requirements[/cyan]")
    elif ai_assistant == "copilot":
        next_steps.append("2. Open in VS Code: [cyan]code .[/cyan]")
        next_steps.append("3. Open Copilot Chat and type: [cyan]/arckit-principles[/cyan]")
        next_steps.append(
            "4. Create your first project: [cyan]/arckit-requirements[/cyan]"
        )
    elif ai_assistant == "antigravity":
        next_steps.append("2. Install the ArcKit plugin for Antigravity:")
        next_steps.append(
            "   [cyan]agy plugin install https://github.com/tractorjuice/arckit-antigravity[/cyan]"
        )
        next_steps.append(
            "3. Establish architecture principles: [cyan]/arckit-principles[/cyan]"
        )
        next_steps.append(
            "4. Create your first project: [cyan]/arckit-requirements[/cyan]"
        )
    elif ai_assistant == "kimi":
        next_steps.append("2. Start Kimi Code CLI and install the ArcKit plugin:")
        next_steps.append("   [cyan]kimi[/cyan]")
        next_steps.append(
            "   [cyan]/plugins install https://github.com/tractorjuice/arckit-kimi.git[/cyan]"
        )
        next_steps.append(
            "3. Establish architecture principles: [cyan]/skill:arckit-principles[/cyan]"
        )
        next_steps.append(
            "4. Create your first project: [cyan]/skill:arckit-requirements[/cyan]"
        )

    console.print(Panel("\n".join(next_steps), title="Next Steps", border_style="cyan"))


@app.command(name="migrate-classification")
def migrate_classification(
    apply: bool = typer.Option(
        False,
        "--apply",
        help="Apply the proposed mappings (default: report only).",
    ),
    root: str = typer.Option(
        "projects",
        "--root",
        help="Root directory to walk (default: projects).",
    ),
):
    """Migrate Document Control Classification from UK ladder to UAE Smart Data ladder.

    One-time helper for projects switching to the UAE Federal Overlay (v4.10).
    Walks projects/ for ARC-* artefacts and proposes mappings:

      PUBLIC -> Open, OFFICIAL -> Confidential, OFFICIAL-SENSITIVE -> Sensitive,
      SECRET -> Secret, TOP SECRET -> Secret

    The UAE Smart Data Framework has four classes (Open, Confidential,
    Sensitive, Secret) and nothing above Secret.

    Only the Document Control Classification field changes. Documents whose
    type has its own classification scheme (a Canadian PIA, an Australian
    PSPF or a US FIPS 199 document, for example), or whose type can't be read
    from the file name or isn't registered, are listed and left unchanged.

    Default is report-only; pass --apply to write the changes.
    """
    # Locate the migration script (works for source/dev, pip install, uv tool install).
    here = Path(__file__).resolve()
    candidates = [
        here.parents[2] / "scripts" / "python" / "migrate_classification.py",  # source/dev
        Path.cwd() / "scripts" / "python" / "migrate_classification.py",  # cwd-relative
    ]
    # Also try the get_data_paths() fallback (covers pip and uv tool installs).
    try:
        data_paths = get_data_paths()  # type: ignore[name-defined]
        if data_paths and "scripts" in data_paths:
            candidates.append(Path(data_paths["scripts"]) / "python" / "migrate_classification.py")
    except Exception:
        pass

    script = next((c for c in candidates if c.is_file()), None)
    if script is None:
        console.print(
            "[red]Error:[/red] migrate_classification.py not found. "
            "Searched: " + ", ".join(str(c) for c in candidates)
        )
        raise typer.Exit(code=2)

    cmd = [sys.executable, str(script), "--root", root]
    if apply:
        cmd.append("--apply")

    result = subprocess.run(cmd)
    raise typer.Exit(code=result.returncode)


@app.command()
def check():
    """Check that all required tools are installed."""
    show_banner()
    console.print("[bold]Checking for installed tools...[/bold]\n")

    tools = {
        "git": "Version control",
        "code": "Visual Studio Code",
    }

    for tool, description in tools.items():
        if check_tool(tool):
            console.print(f"[green]✓[/green] {description} ({tool})")
        else:
            console.print(f"[red]✗[/red] {description} ({tool}) - not found")

    console.print("\n[bold green]ArcKit CLI is ready to use![/bold green]")


@app.callback()
def callback(ctx: typer.Context):
    """Show banner when no subcommand is provided."""
    if (
        ctx.invoked_subcommand is None
        and "--help" not in sys.argv
        and "-h" not in sys.argv
    ):
        show_banner()
        console.print(
            Align.center("[dim]Run 'arckit --help' for usage information[/dim]")
        )
        console.print()


def main():
    """Main entry point for the ArcKit CLI."""
    app()


if __name__ == "__main__":
    main()
