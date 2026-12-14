#!/usr/bin/env python3
"""
Common utilities for ArcKit scripts (main repo / CLI version).
Looks for .arckit/ directory as repo root indicator.
"""

import os
import re
import sys
import json
import shutil
import subprocess
from pathlib import Path

# ANSI color codes
RED = "\033[0;31m"
GREEN = "\033[0;32m"
YELLOW = "\033[1;33m"
BLUE = "\033[0;34m"
NC = "\033[0m"  # No Color


# ============================================================================
# Logging Functions
# ============================================================================

def log_info(msg):
    print(f"{BLUE}[INFO]{NC} {msg}", file=sys.stderr)


def log_success(msg):
    print(f"{GREEN}[SUCCESS]{NC} {msg}", file=sys.stderr)


def log_warning(msg):
    print(f"{YELLOW}[WARNING]{NC} {msg}", file=sys.stderr)


def log_error(msg):
    print(f"{RED}[ERROR]{NC} {msg}", file=sys.stderr)


# ============================================================================
# Repository Root Detection
# ============================================================================

def find_repo_root(start_dir=None):
    """Find the repository root by looking for .arckit/ directory."""
    current = Path(start_dir or os.getcwd()).resolve()
    while current != current.parent:
        if (current / ".arckit").is_dir():
            return str(current)
        # Stop at the checkout root, including worktrees with a .git file,
        # unless the checkout sits inside the ArcKit projects/ tree.
        if (current / ".git").exists() and not in_arckit_projects_tree(current):
            break
        current = current.parent
    log_error("Not in an ArcKit project (no .arckit directory found)")
    sys.exit(1)


def in_arckit_projects_tree(path):
    """True when path is a checkout that belongs to the ArcKit repository above
    it, so find_repo_root carries on past its .git: a projects/ folder kept as
    its own repository or submodule, a numbered project folder that is a
    submodule, or a checkout at or below a project's external/ folder. In each
    case the folder above projects/ must be a checkout or hold a .arckit
    folder, and must not be the home folder, where ArcKit's session hooks
    create .arckit when ~/projects exists: names alone can't tell a client
    repository such as ~/projects/001-acme from a project submodule. Any other
    checkout stops the search (#1248, #1259)."""
    numbered = re.compile(r"^\d{3}(?:-|$)")
    here = Path(path).resolve()
    owner = None
    if here.name == "projects":
        owner = here.parent
    elif here.parent.name == "projects" and numbered.match(here.name):
        owner = here.parent.parent
    else:
        for current in [here, *here.parents]:
            if (current.name == "external" and current.parent.parent.name == "projects"
                    and numbered.match(current.parent.name)):
                owner = current.parent.parent.parent
                break
    if owner is None or owner.resolve() == Path.home().resolve():
        return False
    return (owner / ".git").exists() or (owner / ".arckit").is_dir()


# ============================================================================
# Project Management
# ============================================================================

def get_next_project_number(repo_root):
    """Get the next available project number (zero-padded to 3 digits)."""
    projects_dir = Path(repo_root) / "projects"
    if not projects_dir.is_dir():
        return "001"

    max_num = 0
    for entry in projects_dir.iterdir():
        if entry.is_dir():
            m = re.match(r"^(\d{3})-", entry.name)
            if m:
                num = int(m.group(1))
                if num > max_num:
                    max_num = num

    return f"{max_num + 1:03d}"


# Accented characters are transliterated to their ASCII equivalent rather than
# deleted. Both cases are listed so the table applies before lowercasing, which
# is restricted to A-Z: str.lower() maps the Turkish dotted capital I to "i"
# plus a combining dot, which would diverge from the bash implementation.
#
# Keep this table in step with slugify() in scripts/bash/common.sh. All four
# copies are held equal by tests/plugin/test_slugify.py (#766).
TRANSLITERATIONS = {
    "À": "a", "Á": "a", "Â": "a", "Ã": "a", "Ä": "a", "Å": "a",
    "à": "a", "á": "a", "â": "a", "ã": "a", "ä": "a", "å": "a",
    "Æ": "ae", "æ": "ae", "Ç": "c", "ç": "c",
    "È": "e", "É": "e", "Ê": "e", "Ë": "e",
    "è": "e", "é": "e", "ê": "e", "ë": "e",
    "Ì": "i", "Í": "i", "Î": "i", "Ï": "i",
    "ì": "i", "í": "i", "î": "i", "ï": "i",
    "Ð": "d", "ð": "d", "Ñ": "n", "ñ": "n",
    "Ò": "o", "Ó": "o", "Ô": "o", "Õ": "o", "Ö": "o", "Ø": "o",
    "ò": "o", "ó": "o", "ô": "o", "õ": "o", "ö": "o", "ø": "o",
    "Ù": "u", "Ú": "u", "Û": "u", "Ü": "u",
    "ù": "u", "ú": "u", "û": "u", "ü": "u",
    "Ý": "y", "ý": "y", "Ÿ": "y", "ÿ": "y",
    "Þ": "th", "þ": "th", "ß": "ss",
    "Ā": "a", "ā": "a", "Ą": "a", "ą": "a",
    "Ć": "c", "ć": "c", "Č": "c", "č": "c", "Ď": "d", "ď": "d",
    "Ē": "e", "ē": "e", "Ė": "e", "ė": "e",
    "Ę": "e", "ę": "e", "Ě": "e", "ě": "e",
    "Ğ": "g", "ğ": "g",
    "Ī": "i", "ī": "i", "Į": "i", "į": "i", "İ": "i", "ı": "i",
    "Ł": "l", "ł": "l", "Ń": "n", "ń": "n", "Ň": "n", "ň": "n",
    "Ō": "o", "ō": "o", "Ő": "o", "ő": "o", "Œ": "oe", "œ": "oe",
    "Ř": "r", "ř": "r",
    "Ś": "s", "ś": "s", "Š": "s", "š": "s", "Ş": "s", "ş": "s",
    "Ť": "t", "ť": "t", "Ţ": "t", "ţ": "t",
    "Ū": "u", "ū": "u", "Ů": "u", "ů": "u", "Ű": "u", "ű": "u",
    "Ź": "z", "ź": "z", "Ż": "z", "ż": "z", "Ž": "z", "ž": "z",
}

ASCII_LOWER = str.maketrans(
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "abcdefghijklmnopqrstuvwxyz",
)


def slugify(text):
    """Convert text to kebab-case slug, transliterating accents to ASCII.

    "Cafe Modernisation" with an accent becomes "cafe-modernisation", not
    "caf-modernisation". Characters outside TRANSLITERATIONS are dropped.
    """
    for src, dst in TRANSLITERATIONS.items():
        text = text.replace(src, dst)
    text = text.translate(ASCII_LOWER)
    text = re.sub(r"[^a-z0-9]+", "-", text)
    text = text.strip("-")
    return text


def create_project_dir(project_dir):
    """Create project directory structure with all required subdirectories.

    Refuses an existing target, returning False. `create-project.py` only ever
    creates: the directory name carries a freshly allocated number, so a target
    that already exists means the numbering is wrong, not that the user picked a
    taken name. `exist_ok=True` succeeded in that case and the caller wrote a
    README and a full set of ARC-{NNN}-* paths over the top of the existing
    project, exiting 0 (#762, #765). Fail here instead, before anything is
    written.
    """
    if Path(project_dir).is_dir():
        log_error(f"Project directory already exists: {project_dir}")
        log_error("This indicates a project-numbering fault, not a name collision.")
        return False

    subdirs = [
        "", "vendors", "external", "final",
        "decisions", "diagrams", "wardley-maps",
        "data-contracts", "reviews",
    ]
    for sub in subdirs:
        (Path(project_dir) / sub).mkdir(parents=True, exist_ok=True)
    log_success(f"Created project directory: {project_dir}")
    return True


# ============================================================================
# Project Finding
# ============================================================================

def find_project_dir_by_prefix(prefix, repo_root=None):
    """Find project directory by number or prefix (exact then fuzzy match)."""
    if repo_root is None:
        repo_root = find_repo_root()
    projects_dir = Path(repo_root) / "projects"
    if not projects_dir.is_dir():
        log_error("No projects directory found")
        return None

    # Exact match first
    for entry in sorted(projects_dir.iterdir()):
        if entry.is_dir():
            name = entry.name
            if name == prefix or name.startswith(f"{prefix}-"):
                return str(entry)

    # Fuzzy match
    for entry in sorted(projects_dir.iterdir()):
        if entry.is_dir() and prefix in entry.name:
            return str(entry)

    log_error(f"No project found matching: {prefix}")
    return None


def get_project_number_from_dir(dir_path):
    """Extract 3-digit project number from directory name."""
    name = Path(dir_path).name
    m = re.match(r"^(\d{3})-", name)
    return m.group(1) if m else None


def list_projects(repo_root=None):
    """List all projects."""
    if repo_root is None:
        repo_root = find_repo_root()
    projects_dir = Path(repo_root) / "projects"
    if not projects_dir.is_dir():
        print("No projects found")
        return

    dirs = sorted(d for d in projects_dir.iterdir() if d.is_dir())
    if not dirs:
        print("No projects found")
        return

    print("Available projects:")
    for d in dirs:
        print(f"  - {d.name}")


# ============================================================================
# Git Integration
# ============================================================================

def has_git():
    """Check if git is available."""
    return shutil.which("git") is not None


def get_repo_root():
    """Get repository root using git (fallback to find_repo_root)."""
    if has_git():
        try:
            result = subprocess.run(
                ["git", "rev-parse", "--show-toplevel"],
                capture_output=True, text=True, timeout=5,
            )
            if result.returncode == 0:
                return result.stdout.strip()
        except (subprocess.TimeoutExpired, FileNotFoundError):
            pass
    return find_repo_root()


def get_current_branch():
    """Get current git branch."""
    if has_git():
        try:
            result = subprocess.run(
                ["git", "rev-parse", "--abbrev-ref", "HEAD"],
                capture_output=True, text=True, timeout=5,
            )
            if result.returncode == 0:
                return result.stdout.strip()
        except (subprocess.TimeoutExpired, FileNotFoundError):
            pass
    return "main"


# ============================================================================
# Validation Helpers
# ============================================================================

def check_file(file_path, description=None):
    """Check if file exists and print status."""
    if description is None:
        description = Path(file_path).name
    if Path(file_path).is_file():
        print(f"  \u2713 {description}")
        return True
    print(f"  \u2717 {description}")
    return False


def check_dir(dir_path, description=None):
    """Check if directory exists and is not empty."""
    if description is None:
        description = Path(dir_path).name
    p = Path(dir_path)
    if p.is_dir() and any(p.iterdir()):
        print(f"  \u2713 {description}")
        return True
    print(f"  \u2717 {description}")
    return False


def require_file(file_path, description=None):
    """Require file to exist."""
    if description is None:
        description = Path(file_path).name
    if not Path(file_path).is_file():
        log_error(f"Required file not found: {description}")
        log_error(f"  Path: {file_path}")
        return False
    log_success(f"Found: {description}")
    return True


def require_dir(dir_path, description=None):
    """Require directory to exist."""
    if description is None:
        description = Path(dir_path).name
    if not Path(dir_path).is_dir():
        log_error(f"Required directory not found: {description}")
        log_error(f"  Path: {dir_path}")
        return False
    log_success(f"Found: {description}")
    return True


# ============================================================================
# JSON Helpers
# ============================================================================

def json_escape(s):
    """Escape string for JSON embedding."""
    return json.dumps(s)[1:-1]  # Strip surrounding quotes


def output_json_array(items):
    """Output a JSON array string from a list."""
    return json.dumps(items)


# ============================================================================
# Path Helpers
# ============================================================================

def get_arckit_dir(repo_root=None):
    """Get .arckit directory path."""
    if repo_root is None:
        repo_root = find_repo_root()
    return os.path.join(repo_root, ".arckit")


def get_templates_dir(repo_root=None):
    """Get templates directory path."""
    if repo_root is None:
        repo_root = find_repo_root()
    return os.path.join(repo_root, ".arckit", "templates")


def get_projects_dir(repo_root=None):
    """Get projects directory path."""
    if repo_root is None:
        repo_root = find_repo_root()
    return os.path.join(repo_root, "projects")


def get_memory_dir(repo_root=None):
    """Get memory directory path (000-global)."""
    if repo_root is None:
        repo_root = find_repo_root()
    return os.path.join(repo_root, "projects", "000-global")
