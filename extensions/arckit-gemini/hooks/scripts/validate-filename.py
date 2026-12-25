#!/usr/bin/env python3
"""
ArcKit BeforeTool Hook for Gemini CLI -- ARC Filename Validation.

Intercepts write_file tool calls targeting ARC-* files under projects/
and auto-corrects filenames to match the ArcKit naming convention
(ARC-{PID}-{TYPE}[-{SEQ}]-v{VER}.md).

Python equivalent of arckit-claude/hooks/validate-arc-filename.mjs.

Corrections applied:
  - Zero-pads project ID to 3 digits (1 -> 001)
  - Normalizes version format (v1 -> v1.0)
  - Corrects project ID to match directory number (ARC-999 in 001-foo/ -> ARC-001)
  - Moves multi-instance types to correct subdirectory (ADR -> decisions/)
  - Assigns next sequence number for multi-instance types missing one

It acts only on a file inside <repo>/projects/<project>/, where <repo> is the
repository the file is in when the session is in it too, and otherwise the
session's (find_write_root in hook_utils.py), so a repository kept in a folder
named projects, a supplier's checkout in a project's external/ folder or a test
fixture is left alone. It never creates folders: it runs before the write is
approved, and write_file creates missing parents itself (#1269).

Hook Type: BeforeTool
Input (stdin): JSON with tool_name, tool_input, cwd, etc.
Output (stdout): JSON with updatedInput if path changed, or nothing
Exit codes: 0 = allow, 2 = block (invalid type code)
"""

import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from hook_utils import (
    parse_hook_input, output_json, output_block,
    KNOWN_TYPES, MULTI_INSTANCE_TYPES, SUBDIR_MAP,
    REPO_DOC_TYPES_PATH, load_repo_doc_types, find_write_root, project_rel_path,
)

data = parse_hook_input()
if not data:
    sys.exit(0)

tool_input = data.get("tool_input", {})
file_path = tool_input.get("file_path", "")
if not file_path:
    sys.exit(0)

# Resolve relative paths using cwd
cwd = os.path.abspath(data.get("cwd") or os.getcwd())
file_path = os.path.abspath(os.path.join(cwd, file_path))

filename = os.path.basename(file_path)

# Early exit: only process ARC-*.md files
if not filename.startswith("ARC-"):
    sys.exit(0)
if not filename.endswith(".md"):
    sys.exit(0)

# --- Confine to <repo>/projects/<project>/ ---
# Path format: <repo>/projects/{NNN-name}/[subdir/]ARC-*.md
repo_root = find_write_root(file_path, cwd) or cwd
project_path = project_rel_path(repo_root, file_path)
if not project_path:
    sys.exit(0)
project_dir_name = project_path.split("/")[0]
project_dir = os.path.join(repo_root, "projects", project_dir_name)
# The file as the repository names it, which can differ from file_path in letter case.
current_path = os.path.join(repo_root, "projects", *project_path.split("/"))
dirpath = os.path.dirname(current_path)

# Extract project number from directory name
dir_project_num = ""
dir_match = re.match(r"^(\d+)-", project_dir_name)
if dir_match:
    dir_project_num = dir_match.group(1)

# --- Parse ARC filename ---
# Patterns: ARC-001-REQ-v1.0.md, ARC-001-ADR-001-v1.0.md, ARC-001-SECD-MOD-v1.0.md
core = filename[4:]      # Strip "ARC-"
core = core[:-3]         # Strip ".md"

# Extract version: match last -vN.N or -vN
vm = re.match(r"^(.+)-v(\d+\.?\d*)$", core)
if not vm:
    # Can't parse version - not a standard ARC filename, pass through
    sys.exit(0)
pre_version = vm.group(1)
raw_version = vm.group(2)

# Extract project ID (first numeric segment)
pm = re.match(r"^(\d+)-(.+)$", pre_version)
if not pm:
    sys.exit(0)
raw_project_id = pm.group(1)
type_and_seq = pm.group(2)

# --- Determine doc type code and optional sequence number ---
doc_type = ""
seq_num = ""

tm = re.match(r"^(.+)-(\d{3})$", type_and_seq)
if tm:
    potential_type = tm.group(1)
    potential_seq = tm.group(2)
    if potential_type in MULTI_INSTANCE_TYPES:
        doc_type = potential_type
        seq_num = potential_seq
    else:
        doc_type = type_and_seq
else:
    doc_type = type_and_seq

# --- Validate doc type code ---
# A code the repository registers for a /arckit:template-builder template is
# valid too (#1198); it is single-instance, so it takes the project-root branch.
repo_types = load_repo_doc_types(repo_root)
if doc_type not in KNOWN_TYPES and doc_type not in repo_types:
    valid_list = " ".join(sorted(KNOWN_TYPES))
    repo_list = ""
    if repo_types:
        repo_list = (
            f" Registered in this repository's {REPO_DOC_TYPES_PATH}: "
            + " ".join(sorted(repo_types)) + "."
        )
    output_block(
        f"ArcKit: Unknown document type code '{doc_type}'. Valid codes: {valid_list}.{repo_list}"
        f" A code made by /arckit:template-builder has to be listed under \"types\" in {REPO_DOC_TYPES_PATH}."
    )

# --- Normalize project ID (3-digit zero-padded) ---
if dir_project_num:
    pid_clean = int(dir_project_num.lstrip("0") or "0")
else:
    pid_clean = int(raw_project_id.lstrip("0") or "0")
padded_pid = str(pid_clean).zfill(3)

# --- Normalize version (ensure N.N format) ---
if re.match(r"^\d+$", raw_version):
    norm_version = f"{raw_version}.0"
else:
    norm_version = raw_version

# --- Route to correct directory and filename ---
corrected_path = None
if doc_type in MULTI_INSTANCE_TYPES:
    # Multi-instance types: route to subdirectory with sequence number
    required_subdir = SUBDIR_MAP.get(doc_type, "")
    target_dir = os.path.join(project_dir, required_subdir)

    if not seq_num:
        # Scan directory and assign next available sequence number
        last_num = 0

        try:
            escaped_type = re.escape(doc_type)
            pattern = re.compile(
                rf"ARC-{padded_pid}-{escaped_type}-(\d+)-"
            )
            for fname in os.listdir(target_dir):
                if not fname.endswith(".md"):
                    continue
                nm = pattern.match(fname)
                if nm:
                    num = int(nm.group(1))
                    if num > last_num:
                        last_num = num
        except OSError:
            pass  # the folder may not exist yet

        seq_num = str(last_num + 1).zfill(3)

    corrected_filename = f"ARC-{padded_pid}-{doc_type}-{seq_num}-v{norm_version}.md"
    corrected_path = os.path.join(target_dir, corrected_filename)
elif doc_type in SUBDIR_MAP:
    # Single-instance type with required subdirectory (e.g. RSCH -> research/)
    required_subdir = SUBDIR_MAP[doc_type]
    target_dir = os.path.join(project_dir, required_subdir)
    corrected_filename = f"ARC-{padded_pid}-{doc_type}-v{norm_version}.md"
    corrected_path = os.path.join(target_dir, corrected_filename)
else:
    # Single-instance type in project root
    corrected_filename = f"ARC-{padded_pid}-{doc_type}-v{norm_version}.md"
    corrected_path = os.path.join(dirpath, corrected_filename)

# --- Compare and output ---
if corrected_path == current_path:
    sys.exit(0)

# Return updatedInput with corrected file_path (preserves original content)
updated_input = dict(tool_input)
updated_input["file_path"] = corrected_path
output_json({"updatedInput": updated_input})
sys.exit(0)
