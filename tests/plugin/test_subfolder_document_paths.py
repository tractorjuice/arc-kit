"""Commands must look for each document where ArcKit writes it.

A document whose type has a folder in `SUBDIR_MAP` (decisions/, diagrams/,
research/, procurement/ ...) is never in the project root, and a numbered type
(`MULTI_INSTANCE_TYPES`) always carries a number before its version. A pattern
that ignores either finds nothing, and the command carries on as if the
document did not exist: TOGAF's architecture-repository looked for
`ARC-*-ADR-v*.md`, which no ADR ArcKit writes can match, and four Home Office
commands looked for design reviews in the project root (#1211).

Design reviews have no SUBDIR_MAP folder: /arckit:hld-review and
/arckit:dld-review write them to `vendors/<vendor>/`, and an older project may
keep them in `reviews/`.
"""
from __future__ import annotations

import json
import re
import subprocess
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PLUGINS = ROOT / "plugins"
REVIEWS = {"HLDR", "DLDR"}

# A document pattern: optional folder, ARC-, a project part, the type code, and the rest.
PATTERN = re.compile(
    r"(?P<folder>[\w*{}<>.\-]+(?:/[\w*{}<>.\-]+)*/)?"
    r"ARC-(?:\*|\{[A-Za-z_]+\}|\[[A-Za-z_]+\]|\d{3}|NNN|XXX)"
    r"-(?P<code>[A-Z][A-Z0-9]+)-(?P<rest>[*v{\[][^\s`'\")|,;]*)"
)


@lru_cache(maxsize=1)
def registry() -> tuple[dict[str, str], set[str]]:
    script = (
        "import('./plugins/arckit-claude/config/doc-types.mjs').then(m => "
        "console.log(JSON.stringify({sub: m.SUBDIR_MAP, multi: [...m.MULTI_INSTANCE_TYPES]})))"
    )
    out = subprocess.run(["node", "-e", script], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    data = json.loads(out)
    return data["sub"], set(data["multi"])


def source_files() -> list[Path]:
    """Every command, agent and reference file a plugin ships, from the source trees.

    Not the published mirror under plugins/arckit-claude/plugins/, which
    sync-claude-plugin-layout.py copies from these.
    """
    files = []
    for plugin in sorted(PLUGINS.glob("arckit-*")):
        for folder in ("commands", "agents", "references"):
            files += sorted((plugin / folder).glob("*.md"))
    return files


def exempt(path: Path, line: str) -> bool:
    """Lines that name a document without its folder on purpose."""
    # The version-detection reference says to look in the folder the command writes to.
    if "version-detection" in line:
        return True
    # A document from before its type moved into a folder, named where it really is.
    if "project root" in line:
        return True
    # /arckit:pages's type table names files the page build has already found in every folder.
    if path.name == "pages.md" and path.parent.name == "commands" and line.startswith("| |"):
        return True
    return False


def problems(line: str) -> list[str]:
    subdirs, multi = registry()
    found = []
    searches_everywhere = re.search(r"anywhere|recursiv|every folder|all subfolders|\*\*/", line, re.I)
    for m in PATTERN.finditer(line):
        folder, code, rest = m.group("folder") or "", m.group("code"), m.group("rest")
        text = m.group(0)
        if "*" not in text:
            continue  # a Document ID or a file being written, not a search
        if code in REVIEWS:
            if not re.search(r"vendors/|reviews/", folder + line) and not searches_everywhere:
                found.append(f"{text}: design reviews are in vendors/<vendor>/ (or reviews/)")
        elif code in subdirs:
            home = subdirs[code] + "/"
            if not folder.endswith(home) and home not in line and not searches_everywhere:
                found.append(f"{text}: {code} is written to {home}")
        if code in multi and rest.startswith("v"):
            found.append(f"{text}: {code} is numbered (ARC-001-{code}-001-v1.0.md), so this matches nothing")
    return found


def test_every_command_looks_for_documents_where_arckit_writes_them():
    report = []
    for path in source_files():
        for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if exempt(path, line):
                continue
            for problem in problems(line):
                report.append(f"{path.relative_to(ROOT)}:{n}: {problem}")
    assert not report, "\n" + "\n".join(report)


def test_the_check_catches_each_kind_of_miss():
    assert problems("- `ARC-{PID}-HLDR-*.md` if present")
    assert problems("- **ADR** files (`ARC-*-ADR-v*.md`)")
    assert problems("- `projects/{P}-{NAME}/ARC-*-RSCH-*.md` — Existing research")
    assert not problems("- `vendors/*/ARC-{PID}-HLDR-*` (design reviews)")
    assert not problems("- `decisions/ARC-*-ADR-*-v*.md`")
    assert not problems("Look for `ARC-*-ADR-*.md` files in `projects/{project-dir}/decisions/`")
    assert not problems("- `ARC-*-REQ-v*.md`")
    assert not problems("Document ID: `ARC-{PROJECT_ID}-ADR-{NUM}-v{VERSION}`")
