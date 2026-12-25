#!/usr/bin/env python3
"""
ArcKit AfterTool Hook for Gemini CLI -- Auto-update docs/manifest.json.

Fires after any write_file tool call. If the written file is an ARC-*.md
under projects/, the hook incrementally updates docs/manifest.json so it
stays current without requiring a full /arckit:pages re-run.

Python equivalent of arckit-claude/hooks/update-manifest.mjs.

Hook Type: AfterTool
Input (stdin): JSON with tool_name, tool_input (file_path, content), cwd
Output (stdout): none (AfterTool hooks are silent)
Exit codes: 0 always
"""

import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from document_title import extract_first_heading
from hook_utils import (
    parse_hook_input, is_file, find_write_root, project_rel_path, git_ignores,
    DOC_TYPES, SUBDIR_MAP, SUBDIR_TO_KEY, COMPOUND_TYPES, ARC_PATTERN,
)


def extract_doc_type(filename):
    """Extract document type code from ARC filename."""
    m = re.match(r"^ARC-\d{3}-(.+)-v\d+(\.\d+)?\.md$", filename)
    if not m:
        return None
    rest = m.group(1)

    # Try compound types first (longest match)
    for code in COMPOUND_TYPES:
        if rest.startswith(code):
            return code

    # Strip trailing -NNN for multi-instance types
    rest = re.sub(r"-\d{3}$", "", rest)
    return rest


def extract_doc_id(filename):
    """Extract document ID (filename without .md)."""
    return filename.rsplit(".md", 1)[0] if filename.endswith(".md") else filename


def base_id(document_id):
    """Strip version to get base ID for dedup: ARC-001-REQ-v1.0 -> ARC-001-REQ."""
    return re.sub(r"-v\d+(\.\d+)?$", "", document_id)


PRINCIPLES_ID_RE = re.compile(r"ARC-000-PRIN-v(\d+)(?:\.(\d+))?")


def mark_default_principles(entries):
    """Mark the newest global principles entry isDefault and return it, or None.

    Only a PRIN document counts, never a PRIN-COMP assessment, and versions
    compare by number, so v1.10 is newer than v1.9 (#1255). The same choice as
    markDefaultPrinciples() in arckit-claude/hooks/hook-utils.mjs.
    """
    best, best_version = None, None
    for entry in entries:
        if not isinstance(entry, dict):
            continue
        entry.pop("isDefault", None)
        doc_id = entry.get("documentId") or re.sub(r"\.md$", "", os.path.basename(entry.get("path") or ""))
        m = PRINCIPLES_ID_RE.fullmatch(doc_id) if isinstance(doc_id, str) else None
        if not m:
            continue
        version = (int(m.group(1)), int(m.group(2) or 0))
        if best_version is None or version > best_version:
            best, best_version = entry, version
    if best is not None:
        best["isDefault"] = True
    return best


# --- Main ---
data = parse_hook_input()
if not data:
    sys.exit(0)

file_path = data.get("tool_input", {}).get("file_path", "")
file_content = data.get("tool_input", {}).get("content", "")
cwd = data.get("cwd", os.getcwd())

# Guard: must be an ARC file under projects/
if "/projects/" not in file_path:
    sys.exit(0)

filename = os.path.basename(file_path)
if not ARC_PATTERN.match(filename):
    sys.exit(0)

# Guard: repo must have docs/manifest.json
# Found from the file first, so a write into the parent repository's projects
# from a session in a nested checkout updates the parent's manifest (#1259).
repo_root = find_write_root(file_path, cwd)
if not repo_root:
    sys.exit(0)

# Guard: the file sits in one of the repository's project folders. The project
# is read from the path below the root, never from the first /projects/ (#1259).
after_projects = project_rel_path(repo_root, os.path.join(cwd, file_path))
if not after_projects:
    sys.exit(0)

manifest_path = os.path.join(repo_root, "docs", "manifest.json")
if not is_file(manifest_path):
    sys.exit(0)

# Guard: the index can be public, so a document that Git ignores stays out of it.
if git_ignores(repo_root, f"projects/{after_projects}"):
    sys.exit(0)

# Parse manifest
try:
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)
except (OSError, json.JSONDecodeError):
    sys.exit(0)
if not isinstance(manifest, dict):
    sys.exit(0)

# An index from an older /arckit:pages repeats table rows from the documents,
# and a site can be public while its repository is private
# (GHSA-f8vj-r9wv-68p7). writeManifest() in hook-utils.mjs drops them too.
graph = manifest.get("dependencyGraph")
nodes = graph.get("nodes") if isinstance(graph, dict) else None
for node in nodes.values() if isinstance(nodes, dict) else nodes if isinstance(nodes, list) else []:
    if isinstance(node, dict):
        node.pop("controlFields", None)

# Extract file metadata
doc_type = extract_doc_type(filename)
meta = DOC_TYPES.get(doc_type, {"category": "Other", "name": doc_type or "Unknown"})
document_id = extract_doc_id(filename)
new_base_id = base_id(document_id)

# Determine project dir and subdirectory from path
# Path: .../projects/{NNN-name}/[subdir/]ARC-*.md
parts = after_projects.split("/")
project_dir_name = parts[0]  # "001-foo" or "000-global"

# Determine if file is in a subdirectory
subdir_name = None
if len(parts) == 3:
    # projects/001-foo/decisions/ARC-*.md
    subdir_name = parts[1]

# Build the relative path for manifest
rel_path = f"projects/{after_projects}"

# Determine title: for multi-instance types in subdirs, use first heading
title = meta["name"]
if subdir_name and file_content:
    heading = extract_first_heading(file_content)
    if heading:
        title = heading

# Build the new entry
new_entry = {"path": rel_path, "title": title, "documentId": document_id}

# Handle 000-global
if project_dir_name == "000-global":
    new_entry["category"] = meta["category"]

    if not isinstance(manifest.get("global"), list):
        manifest["global"] = []

    # Dedup: remove any existing entry with same base ID
    manifest["global"] = [
        e for e in manifest["global"]
        if base_id(e.get("documentId", "")) != new_base_id
    ]
    manifest["global"].append(new_entry)

    # Update defaultDocument if this is a PRIN doc: the newest global
    # principles, never a PRIN-COMP assessment (#1255)
    if doc_type == "PRIN":
        principles = mark_default_principles(manifest["global"])
        if principles is not None:
            manifest["defaultDocument"] = principles["path"]

    # Update timestamp and write
    from datetime import datetime, timezone
    manifest["generated"] = datetime.now(timezone.utc).isoformat()
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    sys.exit(0)

# Handle numbered project
if not isinstance(manifest.get("projects"), list):
    manifest["projects"] = []

# Find existing project or create new one
project = None
for p in manifest["projects"]:
    if p.get("id") == project_dir_name:
        project = p
        break

if project is None:
    # Derive display name: "001-fuel-prices" -> "Fuel Prices"
    display_name = re.sub(r"^\d{3}-", "", project_dir_name)
    display_name = " ".join(
        word.capitalize() for word in display_name.split("-")
    )
    project = {
        "id": project_dir_name,
        "name": display_name,
        "documents": [],
    }
    manifest["projects"].append(project)

# Determine target array key
target_key = "documents"
if subdir_name and subdir_name in SUBDIR_TO_KEY:
    target_key = SUBDIR_TO_KEY[subdir_name]

# Ensure target array exists
if not isinstance(project.get(target_key), list):
    project[target_key] = []

# For root documents, include category
if target_key == "documents":
    new_entry["category"] = meta["category"]

# Dedup: remove any existing entry with same base ID
project[target_key] = [
    e for e in project[target_key]
    if base_id(e.get("documentId", "")) != new_base_id
]
project[target_key].append(new_entry)

# Update timestamp and write
from datetime import datetime, timezone
manifest["generated"] = datetime.now(timezone.utc).isoformat()
with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2)
sys.exit(0)
