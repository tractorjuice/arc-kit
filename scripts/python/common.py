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
    root, stop = _locate_repo_root(start_dir, ".arckit")
    if root:
        return root
    if stop:
        log_error("Not in an ArcKit project (no .arckit directory found). "
                  f"The search stopped at {stop}: ArcKit doesn't look above a Git checkout's root.")
    else:
        log_error("Not in an ArcKit project (no .arckit directory found)")
    sys.exit(1)


# The same search as in common.sh and in the plugin's hooks/hook-utils.mjs,
# function by function. tests/plugin/test_repo_discovery.py runs every copy over
# the same layouts. This one goes by a folder name (marker), so it also accepts a
# repository with no project in it yet and create-project.py can make the first.

def _locate_repo_root(start_dir, marker):
    """The repository a command works in: the nearest folder from the working
    folder up holding marker, no higher than the Git checkout the session
    started in. Shared by both copies of find_repo_root, which differ only in
    marker and in their message. Returns (root, None), or (None, the folder the
    search went no higher than, if any).

    So in a session started in a checkout nested in an ArcKit repository, the
    scripts leave that repository alone (#1248). Claude Code keeps the shell's
    cd between commands, and ArcKit's session hook passes the folder the session
    started in as ARCKIT_SESSION_DIR: after a cd from the repository into the
    nested checkout, the repository is still found (#1259)."""
    here = _search_path(os.path.abspath(start_dir) if start_dir else _shell_dir(), marker)
    limit = _search_limit(here, marker)
    root = _search_up(here, marker, limit)
    return (None, limit) if root is None else (root, None)


def _shell_dir():
    """The working folder as the shell shows it, links kept, when PWD still
    names it."""
    cwd, pwd = os.getcwd(), os.environ.get("PWD", "")
    return os.path.normpath(pwd) if os.path.isabs(pwd) and _same_dir(pwd, cwd) else cwd


def _search_path(path, marker):
    """The path that a search from path goes by: path as given, unless a link on
    it leads into the middle of another repository. The folders above the link
    show nothing of that repository, so it is then where path really is, as if
    it had been entered directly (#1275). Links in an ArcKit repository's
    projects/ are how it shares a project, so there the path stays as given."""
    real = os.path.realpath(path)
    shown, actual = _repository_of(path, marker), _repository_of(real, marker)
    if actual is None or (shown and _same_dir(shown, actual)) or _is_in_projects(path):
        return path
    return real


def _repository_of(path, marker):
    """The nearest repository from path up, or None: a Git checkout or, outside
    Git, an ArcKit repository. Not the home folder, which holds most folders."""
    root = _git_root(path) or _search_up(path, marker, None)
    return None if root is None or _is_home(root) else root


def _is_in_projects(path):
    """Whether path is in the projects/ of an ArcKit repository, going by the
    folders named in path. A folder of clones doesn't count (see
    _can_own_checkouts)."""
    current = path
    while os.path.dirname(current) != current:
        root = os.path.dirname(current)
        if _same_dir(current, os.path.join(root, "projects")) and _can_own_checkouts(root):
            return True
        current = root
    return False


def _search_limit(here, marker):
    """The highest folder to search: the checkout the session started in while
    here is inside it, otherwise here's own. None when there is no limit:
    outside Git, and for a session started outside Git while here is inside the
    ArcKit folder it started in or, when there was none, inside the start
    folder."""
    start = os.environ.get("CLAUDE_PROJECT_DIR") or os.environ.get("ARCKIT_SESSION_DIR")
    if start and os.path.isdir(start):
        start = _search_path(os.path.abspath(start), marker)
        checkout = _checkout_of(start, marker)
        if _is_inside(here, checkout or _search_up(start, marker, None) or start):
            return checkout
    return _checkout_of(here, marker)


def _search_up(start, marker, limit):
    """The nearest folder holding marker from start up to limit, or all the way
    up when limit is None; never the root of the disk itself. People keep clones
    in ~/projects, so the home folder is never the answer for a folder in a Git
    checkout. None when there is no such folder."""
    current = start
    while os.path.dirname(current) != current:
        if os.path.isdir(os.path.join(current, marker)):
            return None if _is_home(current) and _git_root(start) else current
        if limit is not None and _same_dir(current, limit):
            return None
        current = os.path.dirname(current)
    return None


def _checkout_of(path, marker):
    """The Git checkout path is in, or None outside Git. One that belongs to an
    ArcKit repository above it counts as part of that repository."""
    checkout = _git_root(path)
    owner = _checkout_owner(checkout, marker) if checkout else None
    return _checkout_of(owner, marker) if owner else checkout


def _git_root(path):
    """The nearest folder from path up that is a checkout: it has a .git folder,
    or the .git file of a linked worktree or submodule. A .git in the home
    folder, kept for settings files, doesn't make everything below it one."""
    current = path
    while not os.path.exists(os.path.join(current, ".git")) or _is_home(current):
        if os.path.dirname(current) == current:
            return None
        current = os.path.dirname(current)
    return current


def _is_linked_worktree(checkout):
    """A checkout made by `git worktree add`: the Git folder that its .git file
    names holds a commondir file, which a submodule's doesn't."""
    try:
        with open(os.path.join(checkout, ".git"), encoding="utf-8") as f:
            match = re.match(r"gitdir: (.+)", f.read())
    except (OSError, UnicodeDecodeError):
        return False
    return bool(match) and os.path.exists(os.path.join(checkout, match.group(1).strip(), "commondir"))


def _checkout_owner(checkout, marker):
    """The ArcKit repository above a checkout that the checkout is part of, or
    None. It is part of one when it is the repository's projects/ folder, a
    numbered project folder in it, or at or below a project's external/ folder.
    A linked worktree below external/ isn't, nor is a checkout inside it: it is
    a place to work on a branch, not a project's document (#1274). Names alone
    can't tell a project kept as a submodule from a client's clone in
    ~/projects/001-acme, so the repository must pass _can_own_checkouts
    (#1259)."""
    inside = []  # the folders between projects/ and the checkout, highest first
    current = checkout
    while os.path.dirname(current) != current:
        root = os.path.dirname(current)
        if _same_dir(current, os.path.join(root, "projects")):
            is_part = not inside or (
                re.match(r"\d{3}(?:-|$)", os.path.basename(inside[0]))
                and (len(inside) == 1 or _same_dir(inside[1], os.path.join(inside[0], "external")))
                and not any(_is_linked_worktree(folder) for folder in inside[2:]))
            return root if is_part and _can_own_checkouts(root) else None
        # An ArcKit repository comes first, and the checkout isn't in its projects/.
        if os.path.isdir(os.path.join(current, marker)):
            return None
        inside.insert(0, current)
        current = root
    return None


def _can_own_checkouts(path):
    """Whether a folder with projects/ is an ArcKit repository rather than a
    folder of clones: it is in Git, or it has projects/000-global, which
    /arckit:init creates, or ArcKit settings. ArcKit's session hooks create
    .arckit/memory in any folder, so that is no sign, and the home folder never
    counts."""
    if _is_home(path):
        return False
    if _git_root(path) or os.path.isdir(os.path.join(path, "projects", "000-global")):
        return True
    try:
        names = os.listdir(os.path.join(path, ".arckit"))
    except OSError:
        return False
    return any(name != "memory" and not name.startswith(".") for name in names)


def _same_dir(a, b):
    """Whether two paths name one folder, links and letter case aside."""
    try:
        return os.path.samefile(a, b)
    except OSError:
        return False


def _is_home(path):
    return _same_dir(path, os.path.expanduser("~"))


def _is_inside(path, folder):
    """Whether path is folder or inside it, going by the folders named in path."""
    current = path
    while not _same_dir(current, folder):
        if os.path.dirname(current) == current:
            return False
        current = os.path.dirname(current)
    return True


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
