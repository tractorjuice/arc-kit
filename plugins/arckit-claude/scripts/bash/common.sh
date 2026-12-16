#!/usr/bin/env bash
# Common utilities for ArcKit scripts

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1" >&2
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" >&2
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" >&2
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1" >&2
}

# Find the repository root (looks for projects/ directory)
#
# NOTE: this function differs between the two copies of common.sh ON PURPOSE.
# This one keys on projects/, because a marketplace user never runs `arckit
# init` and so has projects/ but no .arckit/. The root copy (scripts/bash/) keys
# on .arckit/ instead. The two are exactly complementary; each fails in the repo
# shape the other handles. Declared in scripts/check-common-parity.py, which
# enforces parity everywhere else in this file (#766).
find_repo_root() {
    local found
    if found="$(locate_repo_root projects)"; then
        echo "$found"
        return 0
    fi
    if [[ -n "$found" ]]; then
        log_error "Not in an ArcKit project (no projects/ directory found). The search stopped at $found: ArcKit doesn't look above a Git checkout's root."
    else
        log_error "Not in an ArcKit project (no projects/ directory found)"
    fi
    exit 1
}

# ── Finding the repository ──
#
# The same search as in the plugin's hooks/hook-utils.mjs, function by function.
# tests/plugin/test_repo_discovery.py runs every copy over the same layouts.
# This one goes by a folder name ($marker), so it also accepts a repository with
# no project in it yet and create-project.sh can make the first.

# The repository the shell is in: the nearest folder from PWD up holding $1, no
# higher than the Git checkout the session started in. Shared by both copies of
# find_repo_root, which differ only in $1 and in their message. Prints the root
# and succeeds, or prints the folder the search went no higher than, if any, and
# fails.
#
# So in a session started in a checkout nested in an ArcKit repository, the
# scripts leave that repository alone (#1248). Claude Code keeps the shell's cd
# between commands, and ArcKit's session hook passes the folder the session
# started in as ARCKIT_SESSION_DIR: after a cd from the repository into the
# nested checkout, the repository is still found (#1259).
locate_repo_root() {
    local marker="$1" here limit root
    here="$(search_path "$PWD" "$marker")"
    limit="$(search_limit "$here" "$marker")"
    if root="$(search_up "$here" "$marker" "$limit")"; then
        echo "$root"
        return 0
    fi
    echo "$limit"
    return 1
}

# The path that a search from $1 goes by: $1 as given, unless a link on it leads
# into another repository. The folders above the link show nothing of that
# repository, so it is then where $1 really is, as if it had been entered
# directly (#1275). Links in an ArcKit repository's projects/ are how it shares a
# project, so there the path stays as given. $2 is the marker.
search_path() {
    local given="$1" marker="$2" real shown actual
    real="$(cd "$given" 2>/dev/null && pwd -P)" || real="$given"
    shown="$(arckit_around "$given" "$marker")"
    actual="$(arckit_around "$real" "$marker")"
    if [[ -n "$shown" ]] && has_project "$shown" && is_inside "$given" "$shown/projects"; then
        echo "$given"
        return 0
    fi
    # With no ArcKit repository there, the Git checkouts decide.
    if [[ -z "$actual" ]]; then
        shown="$(git_root "$given")"
        actual="$(git_root "$real")"
    fi
    if [[ -z "$actual" || "$shown" -ef "$actual" ]]; then
        echo "$given"
    else
        echo "$real"
    fi
}

# The ArcKit repository that the folders named in $1 show; prints nothing when
# there is none. Not the home folder, which holds most folders. $2 is the marker.
arckit_around() {
    local limit root
    limit="$(checkout_of "$1" "$2")"
    root="$(search_up "$1" "$2" "$limit")" || return 0
    if ! is_home "$root"; then
        echo "$root"
    fi
}

# Whether the projects/ in $1 holds a numbered project.
has_project() {
    local entry
    for entry in "$1"/projects/[0-9][0-9][0-9] "$1"/projects/[0-9][0-9][0-9]-*; do
        if [[ -e "$entry" ]]; then
            return 0
        fi
    done
    return 1
}

# The highest folder to search: the checkout the session started in while $1 is
# inside it, otherwise $1's own. Prints nothing when there is no limit: outside
# Git, and for a session started outside Git while $1 is inside the ArcKit folder
# it started in or, when there was none, inside the start folder. $2 is the
# marker.
search_limit() {
    local here="$1" marker="$2" start checkout base
    start="${CLAUDE_PROJECT_DIR:-${ARCKIT_SESSION_DIR:-}}"
    # The shell's own form of the folder: on Windows the variable holds C:\...
    if [[ -n "$start" ]] && start="$(cd "$start" 2>/dev/null && pwd)"; then
        start="$(search_path "$start" "$marker")"
        checkout="$(checkout_of "$start" "$marker")"
        base="$checkout"
        if [[ -z "$base" ]]; then
            base="$(search_up "$start" "$marker" "")" || base="$start"
        fi
        if is_inside "$here" "$base"; then
            echo "$checkout"
            return 0
        fi
    fi
    checkout_of "$here" "$marker"
}

# The nearest folder holding $2 from $1 up to $3, or all the way up when $3 is
# empty; never / itself. People keep clones in ~/projects, so the home folder is
# never the answer for a folder in a Git checkout. Prints the folder and
# succeeds, or fails.
search_up() {
    local from="$1" marker="$2" limit="$3" dir="$1"
    while [[ "$dir" != "/" ]]; do
        if [[ -d "$dir/$marker" ]]; then
            if is_home "$dir" && [[ -n "$(git_root "$from")" ]]; then
                return 1
            fi
            echo "$dir"
            return 0
        fi
        if [[ "$dir" -ef "$limit" ]]; then
            return 1
        fi
        dir="${dir%/*}"
        dir="${dir:-/}"
    done
    return 1
}

# The Git checkout $1 is in; prints nothing outside Git. One that belongs to an
# ArcKit repository above it counts as part of that repository. $2 is the marker.
checkout_of() {
    local checkout owner=""
    checkout="$(git_root "$1")"
    if [[ -n "$checkout" ]]; then
        owner="$(checkout_owner "$checkout" "$2")"
    fi
    if [[ -n "$owner" ]]; then
        checkout_of "$owner" "$2"
    else
        echo "$checkout"
    fi
}

# The nearest folder from $1 up that is a checkout: it has a .git folder, or the
# .git file of a linked worktree or submodule. A .git in the home folder, kept
# for settings files, doesn't make everything below it one. Prints nothing
# outside Git.
git_root() {
    local dir="$1"
    while [[ ! -e "$dir/.git" ]] || is_home "$dir"; do
        if [[ "$dir" == "/" ]]; then
            return 0
        fi
        dir="${dir%/*}"
        dir="${dir:-/}"
    done
    echo "$dir"
}

# Whether $1 is a checkout made by `git worktree add`: the Git folder that its
# .git file names holds a commondir file, which a submodule's doesn't.
is_linked_worktree() {
    local git_dir=""
    if [[ -f "$1/.git" ]]; then
        IFS= read -r git_dir < "$1/.git" || true
    fi
    git_dir="${git_dir%$'\r'}"
    if [[ "$git_dir" != "gitdir: "* ]]; then
        return 1
    fi
    git_dir="${git_dir#gitdir: }"
    if [[ ! "$git_dir" =~ ^(/|[A-Za-z]:) ]]; then
        git_dir="$1/$git_dir"
    fi
    [[ -e "$git_dir/commondir" ]]
}

# The ArcKit repository above the checkout $1 that the checkout is part of;
# prints nothing when there is none. It is part of one when it is the
# repository's projects/ folder, a numbered project folder in it, or at or below
# a project's external/ folder. A linked worktree below external/ isn't, nor is a
# checkout inside it: it is a place to work on a branch, not a project's document
# (#1274). Names alone can't tell a project kept as a submodule from a client's
# clone in ~/projects/001-acme, so the repository must pass can_own_checkouts
# (#1259). $2 is the marker.
checkout_owner() {
    local dir="$1" marker="$2" root project="" folder="" in_worktree=""
    while [[ "$dir" != "/" ]]; do
        root="${dir%/*}"
        root="${root:-/}"
        if [[ "$dir" -ef "$root/projects" ]]; then
            if [[ -n "$project" && ! "${project##*/}" =~ ^[0-9]{3}(-|$) ]]; then
                return 0
            fi
            if [[ -n "$folder" && ! "$folder" -ef "$project/external" ]] || [[ -n "$in_worktree" ]]; then
                return 0
            fi
            if can_own_checkouts "$root"; then
                echo "$root"
            fi
            return 0
        fi
        # An ArcKit repository comes first, and the checkout isn't in its projects/.
        if [[ -d "$dir/$marker" ]]; then
            return 0
        fi
        if [[ -n "$folder" ]] && is_linked_worktree "$folder"; then
            in_worktree=yes
        fi
        folder="$project"
        project="$dir"
        dir="$root"
    done
}

# Whether a folder with projects/ is an ArcKit repository rather than a folder
# of clones: it is in Git, or it has projects/000-global, which /arckit:init
# creates, or ArcKit settings. ArcKit's session hooks create .arckit/memory in
# any folder, so that is no sign, and the home folder never counts.
can_own_checkouts() {
    local entry
    if is_home "$1"; then
        return 1
    fi
    if [[ -n "$(git_root "$1")" || -d "$1/projects/000-global" ]]; then
        return 0
    fi
    for entry in "$1/.arckit"/*; do
        if [[ -e "$entry" && "${entry##*/}" != "memory" ]]; then
            return 0
        fi
    done
    return 1
}

is_home() {
    [[ "$1" -ef "${HOME:-}" ]]
}

# Whether $1 is $2 or inside it, going by the folders named in $1.
is_inside() {
    local dir="$1"
    until [[ "$dir" -ef "$2" ]]; do
        if [[ "$dir" == "/" ]]; then
            return 1
        fi
        dir="${dir%/*}"
        dir="${dir:-/}"
    done
}

# Get the next project number
get_next_project_number() {
    local repo_root="$1"
    local projects_dir="$repo_root/projects"

    if [[ ! -d "$projects_dir" ]]; then
        echo "001"
        return 0
    fi

    local max_num=0
    for dir in "$projects_dir"/*; do
        if [[ -d "$dir" ]]; then
            local basename="$(basename "$dir")"
            if [[ "$basename" =~ ^([0-9]{3})- ]]; then
                # Force base 10. Directory prefixes are zero-padded, and bash
                # reads a leading 0 in an arithmetic context as octal: 008 and
                # 009 are invalid (the comparison errors and is skipped) while
                # 010 and 011 are silently read as 8 and 9. max_num then never
                # reached the true maximum and this returned a number that
                # already existed (#762).
                local num=$((10#${BASH_REMATCH[1]}))
                if ((num > max_num)); then
                    max_num=$num
                fi
            fi
        fi
    done

    printf "%03d" $((max_num + 1))
}

# Create project directory structure
#
# Refuses an existing target. `create-project.sh` only ever creates: the
# directory name carries a freshly allocated number, so a target that already
# exists means the numbering is wrong, not that the user picked a taken name.
# Bare `mkdir -p` succeeded in that case and the caller wrote a README and a
# full set of ARC-{NNN}-* paths over the top of the existing project, exiting 0
# (#762, #765). Fail here instead, before anything is written.
create_project_dir() {
    local project_dir="$1"

    if [[ -d "$project_dir" ]]; then
        log_error "Project directory already exists: $project_dir"
        log_error "This indicates a project-numbering fault, not a name collision."
        return 1
    fi

    mkdir -p "$project_dir"
    mkdir -p "$project_dir/vendors"
    mkdir -p "$project_dir/external"
    mkdir -p "$project_dir/final"
    mkdir -p "$project_dir/decisions"
    mkdir -p "$project_dir/diagrams"
    mkdir -p "$project_dir/wardley-maps"
    mkdir -p "$project_dir/data-contracts"
    mkdir -p "$project_dir/reviews"

    log_success "Created project directory: $project_dir"
}

# Output JSON for consumption by AI agents
output_json() {
    local project_dir="$1"
    local project_number="$2"
    local project_name="$3"

    cat <<EOF
{
  "project_dir": "$project_dir",
  "project_number": "$project_number",
  "project_name": "$project_name",
  "requirements_file": "$project_dir/requirements.md",
  "sow_file": "$project_dir/sow.md",
  "evaluation_file": "$project_dir/evaluation-criteria.md",
  "vendors_dir": "$project_dir/vendors",
  "traceability_file": "$project_dir/traceability-matrix.md"
}
EOF
}

# Check if git is available
check_git() {
    if ! command -v git &> /dev/null; then
        log_warning "Git not found - some features may not work"
        return 1
    fi
    return 0
}

# Slugify a string (convert to kebab-case, transliterating accents to ASCII)
#
# Accented characters become their ASCII equivalent (café -> cafe) rather than
# being deleted. The four copies of this function disagreed before #766: three
# dropped the character mid-word (caf-modernisation) and the fourth kept it via
# [:alnum:], which follows LC_CTYPE and so produced a different directory name
# under LC_ALL=C than under a UTF-8 locale.
#
# Transliterating keeps the result identical in every locale and in both
# languages, and keeps non-ASCII out of names that end up in filesystem paths,
# git and published URLs. Characters outside the table are dropped.
#
# Keep this table in step with slugify() in scripts/python/common.py. All four
# copies are held equal by tests/plugin/test_slugify.py.
slugify() {
    local s="$1" pair from to

    # Both cases are listed so this runs before ASCII lowercasing: bash can
    # only lowercase A-Z without depending on the locale.
    local -a translit=(
        'À:a' 'Á:a' 'Â:a' 'Ã:a' 'Ä:a' 'Å:a' 'à:a' 'á:a' 'â:a' 'ã:a' 'ä:a' 'å:a'
        'Æ:ae' 'æ:ae' 'Ç:c' 'ç:c'
        'È:e' 'É:e' 'Ê:e' 'Ë:e' 'è:e' 'é:e' 'ê:e' 'ë:e'
        'Ì:i' 'Í:i' 'Î:i' 'Ï:i' 'ì:i' 'í:i' 'î:i' 'ï:i'
        'Ð:d' 'ð:d' 'Ñ:n' 'ñ:n'
        'Ò:o' 'Ó:o' 'Ô:o' 'Õ:o' 'Ö:o' 'Ø:o' 'ò:o' 'ó:o' 'ô:o' 'õ:o' 'ö:o' 'ø:o'
        'Ù:u' 'Ú:u' 'Û:u' 'Ü:u' 'ù:u' 'ú:u' 'û:u' 'ü:u'
        'Ý:y' 'ý:y' 'Ÿ:y' 'ÿ:y' 'Þ:th' 'þ:th' 'ß:ss'
        'Ā:a' 'ā:a' 'Ą:a' 'ą:a'
        'Ć:c' 'ć:c' 'Č:c' 'č:c' 'Ď:d' 'ď:d'
        'Ē:e' 'ē:e' 'Ė:e' 'ė:e' 'Ę:e' 'ę:e' 'Ě:e' 'ě:e'
        'Ğ:g' 'ğ:g'
        'Ī:i' 'ī:i' 'Į:i' 'į:i' 'İ:i' 'ı:i'
        'Ł:l' 'ł:l' 'Ń:n' 'ń:n' 'Ň:n' 'ň:n'
        'Ō:o' 'ō:o' 'Ő:o' 'ő:o' 'Œ:oe' 'œ:oe'
        'Ř:r' 'ř:r'
        'Ś:s' 'ś:s' 'Š:s' 'š:s' 'Ş:s' 'ş:s'
        'Ť:t' 'ť:t' 'Ţ:t' 'ţ:t'
        'Ū:u' 'ū:u' 'Ů:u' 'ů:u' 'Ű:u' 'ű:u'
        'Ź:z' 'ź:z' 'Ż:z' 'ż:z' 'Ž:z' 'ž:z'
    )

    # Both sides are deliberately unquoted. bash 3.2 (stock macOS) mis-splits
    # a *quoted* multibyte pattern or replacement in ${var//pattern/repl},
    # turning "Café" into "caf-e"; the table holds letters only, so there is
    # no glob or metacharacter to protect. tests/plugin/test_slugify.py runs
    # under whatever `bash` is on PATH, so a Mac catches a regression here.
    for pair in "${translit[@]}"; do
        from="${pair%%:*}"
        to="${pair#*:}"
        s="${s//$from/$to}"
    done

    # LC_ALL=C keeps both steps byte-oriented, so the slug never depends on the
    # caller's environment. The character classes are spelled out rather than
    # using \+ or \|, which are GNU extensions and not portable to BSD sed.
    s="$(printf '%s' "$s" | LC_ALL=C tr 'A-Z' 'a-z')"
    printf '%s' "$s" | LC_ALL=C sed -e 's/[^a-z0-9][^a-z0-9]*/-/g' -e 's/^-//' -e 's/-$//'
}

# ============================================================================
# Git Integration Functions
# ============================================================================

# Check if git is available (enhanced version)
has_git() {
    command -v git >/dev/null 2>&1
}

# Get current git branch
get_current_branch() {
    if has_git && git rev-parse --git-dir > /dev/null 2>&1; then
        git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "main"
    else
        echo "main"
    fi
}

# Check if working directory is clean
check_git_clean() {
    if ! has_git; then
        return 0  # If no git, consider it "clean"
    fi

    if ! git diff-index --quiet HEAD -- 2>/dev/null; then
        log_warning "You have uncommitted changes"
        return 1
    fi
    return 0
}

# Get repository root using git (fallback to .arckit search)
get_repo_root() {
    if has_git && git rev-parse --git-dir > /dev/null 2>&1; then
        git rev-parse --show-toplevel 2>/dev/null
    else
        find_repo_root
    fi
}

# ============================================================================
# Project Finding and Management
# ============================================================================

# Find project directory by number or prefix
find_project_dir_by_prefix() {
    local prefix="$1"
    local repo_root="${2:-$(find_repo_root)}"
    local projects_dir="$repo_root/projects"

    if [[ ! -d "$projects_dir" ]]; then
        log_error "No projects directory found"
        return 1
    fi

    # Exact match first (e.g., "001")
    for dir in "$projects_dir"/*; do
        if [[ -d "$dir" ]]; then
            local basename=$(basename "$dir")
            # Check if matches exactly at start (001, 001-payment)
            if [[ "$basename" == "$prefix" ]] || [[ "$basename" == "$prefix-"* ]]; then
                echo "$dir"
                return 0
            fi
        fi
    done

    # Fuzzy match (e.g., "payment" matches "001-payment-gateway")
    for dir in "$projects_dir"/*; do
        if [[ -d "$dir" ]]; then
            local basename=$(basename "$dir")
            if [[ "$basename" == *"$prefix"* ]]; then
                echo "$dir"
                return 0
            fi
        fi
    done

    log_error "No project found matching: $prefix"
    return 1
}

# List all projects
list_projects() {
    local repo_root="${1:-$(find_repo_root)}"
    local projects_dir="$repo_root/projects"

    if [[ ! -d "$projects_dir" ]] || [[ -z $(ls -A "$projects_dir" 2>/dev/null) ]]; then
        echo "No projects found"
        return 0
    fi

    echo "Available projects:"
    for dir in "$projects_dir"/*; do
        if [[ -d "$dir" ]]; then
            local basename=$(basename "$dir")
            echo "  - $basename"
        fi
    done
}

# Get project number from directory name
get_project_number_from_dir() {
    local dir="$1"
    local basename=$(basename "$dir")

    if [[ "$basename" =~ ^([0-9]{3})- ]]; then
        echo "${BASH_REMATCH[1]}"
        return 0
    fi

    return 1
}

# ============================================================================
# Validation Helper Functions
# ============================================================================

# Check if file exists and print status
check_file() {
    local file="$1"
    local description="${2:-$(basename "$file")}"

    if [[ -f "$file" ]]; then
        echo "  ✓ $description"
        return 0
    else
        echo "  ✗ $description"
        return 1
    fi
}

# Check if directory exists and is not empty
check_dir() {
    local dir="$1"
    local description="${2:-$(basename "$dir")}"

    if [[ -d "$dir" && -n $(ls -A "$dir" 2>/dev/null) ]]; then
        echo "  ✓ $description"
        return 0
    else
        echo "  ✗ $description"
        return 1
    fi
}

# Require file to exist (exit with error if not)
require_file() {
    local file="$1"
    local description="${2:-$(basename "$file")}"

    if [[ ! -f "$file" ]]; then
        log_error "Required file not found: $description"
        log_error "  Path: $file"
        return 1
    fi

    log_success "Found: $description"
    return 0
}

# Require directory to exist
require_dir() {
    local dir="$1"
    local description="${2:-$(basename "$dir")}"

    if [[ ! -d "$dir" ]]; then
        log_error "Required directory not found: $description"
        log_error "  Path: $dir"
        return 1
    fi

    log_success "Found: $description"
    return 0
}

# ============================================================================
# JSON Helper Functions
# ============================================================================

# Escape string for JSON: backslashes, quotes, newlines, carriage returns, tabs.
# Parameter expansion rather than sed: `sed ':a;N;$!ba'` is GNU-only, and
# macOS's sed rejected it, so every JSON string came out unescaped there.
json_escape() {
    local string="$1"
    string="${string//\\/\\\\}"
    string="${string//\"/\\\"}"
    string="${string//$'\n'/\\n}"
    string="${string//$'\r'/\\r}"
    string="${string//$'\t'/\\t}"
    printf '%s\n' "$string"
}

# Output JSON array from the arguments. Iterating "$@" rather than a copy of it
# keeps an empty call legal under set -u in bash 3.2, the bash macOS ships.
output_json_array() {
    local json="["
    local first=true
    local item

    for item in "$@"; do
        if [[ "$first" == "true" ]]; then
            first=false
        else
            json="$json,"
        fi
        json="$json\"$(json_escape "$item")\""
    done

    json="$json]"
    echo "$json"
}

# Check if running in JSON mode (common pattern)
is_json_mode() {
    [[ "${JSON_MODE:-false}" == "true" ]]
}

# ============================================================================
# Path Helper Functions
# ============================================================================

# Get .arckit directory path
get_arckit_dir() {
    local repo_root="${1:-$(find_repo_root)}"
    echo "$repo_root/.arckit"
}

# Get templates directory path
get_templates_dir() {
    local repo_root="${1:-$(find_repo_root)}"
    echo "$repo_root/.arckit/templates"
}

# Get projects directory path
get_projects_dir() {
    local repo_root="${1:-$(find_repo_root)}"
    echo "$repo_root/projects"
}

# Get memory directory path
get_memory_dir() {
    local repo_root="${1:-$(find_repo_root)}"
    echo "$repo_root/projects/000-global"
}
