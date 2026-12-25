#!/usr/bin/env python3
"""
arckit migrate-classification — one-time helper for the v4.10 UAE overlay.

Walks projects/ for ARC-* artefacts, proposes a UAE Smart Data classification
for each based on the existing UK ladder value, and produces a unified diff
the architect can review before committing. Does NOT modify files unless
--apply is passed.

Mapping, onto the four classes of the UAE Smart Data Framework (Part 1,
Data Classification Standard DC1: Open, Confidential, Sensitive, Secret):
  PUBLIC             -> Open
  OFFICIAL           -> Confidential
  OFFICIAL-SENSITIVE -> Sensitive
  SECRET             -> Secret
  TOP SECRET         -> Secret  (the framework has no class above Secret)

Values from the overlay's earlier five-rung ladder (Shared, Top Secret) are
not UK values, so they are left untouched; re-label them by hand.

Only the Classification row of the Document Control table changes; examples
and other tables keep their values. Documents whose type hard-routes to a
ladder of its own (a Canadian PIA, an Australian PSPF document, a US FIPS 199
document; see the Regime routing table in templates/_partials/RENDERING.md)
keep their classification and are listed as left unchanged (#1242). The
document type comes from the filename and its regime from the doc-type
registry, plugins/arckit-claude/config/doc-types.mjs, which ships beside this
script in both a source checkout and an installed CLI, or from the
repository's own .arckit/doc-types.json for a code /arckit:template-builder
made up. A document whose type can't be read from its name, or whose code is
registered in neither, is left unchanged too: its scheme can't be told.

Use:
  arckit migrate-classification              # report only, propose mappings
  arckit migrate-classification --apply      # write the changes (architect-approved)
"""
import argparse
import json
import re
import sys
from pathlib import Path

REGISTRY = Path(__file__).resolve().parents[2] / "plugins" / "arckit-claude" / "config" / "doc-types.mjs"

# The regime whose ladder this helper writes. Its own types are migrated too.
TARGET_REGIME = "UAE"

MAPPING = {
    "PUBLIC": "Open",
    "OFFICIAL": "Confidential",
    "OFFICIAL-SENSITIVE": "Sensitive",
    "SECRET": "Secret",
    "TOP SECRET": "Secret",
}

CLASSIFICATION_LINE = re.compile(
    r"^(\|\s*\*\*Classification\*\*\s*\|\s*)(PUBLIC|OFFICIAL|OFFICIAL-SENSITIVE|SECRET|TOP SECRET)(\s*\|)$",
    re.MULTILINE,
)


DOCUMENT_ID_ROW = re.compile(r"^\|\s*\*\*Document ID\*\*\s*\|")
FENCE = re.compile(r"^\s*(```|~~~)")


def _block(text: str, name: str, open_char: str, close_char: str) -> str:
    """Balanced-delimiter slice of `export const NAME = ...` from doc-types.mjs."""
    start = text.index(f"export const {name} = ")
    depth = 0
    for i in range(start, len(text)):
        if text[i] == open_char:
            depth += 1
        elif text[i] == close_char:
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
    raise ValueError(f"unterminated {name} block in doc-types.mjs")


def load_regimes(registry: Path) -> dict[str, str | None]:
    """code -> regime (None for a type with no regime) from the doc-type registry.

    A regime that falls through (UK_FALLBACK_BY_DESIGN) is returned as None
    too, because such a document takes the user's own ladder, as a type with
    no regime does.
    """
    text = registry.read_text(encoding="utf-8")
    fallthrough = set(re.findall(r"'([A-Z]+)'", _block(text, "UK_FALLBACK_BY_DESIGN", "(", ")")))
    regimes: dict[str, str | None] = {}
    for m in re.finditer(r"^\s*'([A-Z0-9-]+)':\s*\{(.*)$", _block(text, "DOC_TYPES", "{", "}"), re.M):
        found = re.search(r"regime:\s*'([A-Z]+)'", m.group(2))
        regime = found.group(1) if found else None
        regimes[m.group(1)] = None if regime in fallthrough else regime
    if not regimes or not any(regimes.values()):
        raise ValueError("no doc-types or hard-routing regimes parsed from doc-types.mjs")
    return regimes


# Rules hooks/hook-utils.mjs (loadRepoDocTypes) applies to .arckit/doc-types.json.
REPO_DOC_TYPES = Path(".arckit") / "doc-types.json"
REPO_DOC_TYPE_CODE = re.compile(r"^[A-Z][A-Z0-9]{2,9}$")
REPO_DOC_TYPES_MAX_BYTES = 64 * 1024
REPO_DOC_TYPES_MAX_ENTRIES = 200


def load_repo_doc_types(root: Path, registry: dict[str, str | None]) -> set[str]:
    """Codes the repository adds in .arckit/doc-types.json, found from `root` upwards.

    The file can only add codes, never redefine one ArcKit registers, so a
    repository can't take a Canadian PIA's scheme away. Anything missing,
    too large or malformed adds nothing.
    """
    for folder in (root.resolve(), *root.resolve().parents):
        path = folder / REPO_DOC_TYPES
        if path.is_file():
            try:
                if path.stat().st_size > REPO_DOC_TYPES_MAX_BYTES:
                    return set()
                types = json.loads(path.read_text(encoding="utf-8")).get("types")
            except (OSError, ValueError, AttributeError):
                return set()
            if not isinstance(types, dict):
                return set()
            return {
                code
                for code in list(types)[:REPO_DOC_TYPES_MAX_ENTRIES]
                if REPO_DOC_TYPE_CODE.match(code) and code not in registry
            }
        if (folder / ".git").exists() or (folder / ".arckit").is_dir():
            return set()
    return set()


def keeps_own_scheme(regime: str | None) -> bool:
    """True for a regime that hard-routes to a ladder other than the target's."""
    return regime is not None and regime != TARGET_REGIME


def doc_type(filename: str, registry: dict[str, str | None]) -> str | None:
    """`ARC-001-ADR-003-v1.0.md` -> `ADR`, the way validate-arc-filename reads it."""
    stem = filename[4:-3] if filename.startswith("ARC-") and filename.endswith(".md") else ""
    versioned = re.match(r"^(\d+)-(.+)-v\d+(?:\.\d+)*$", stem)
    if not versioned:
        return None
    code = versioned.group(2)
    numbered = re.match(r"^(.+)-\d{3}$", code)
    if code not in registry and numbered and numbered.group(1) in registry:
        return numbered.group(1)
    return code


def propose(text: str) -> tuple[str, list[tuple[str, str]]]:
    """Map the Document Control Classification row, and nothing else.

    The Document Control table is the first table, outside a code fence, that
    has a Document ID row. A bare row with no such table (as in a fragment)
    counts if it is the first Classification row outside a fence.
    """
    lines = text.splitlines(keepends=True)
    in_fence = False
    tables: list[list[int]] = []
    current: list[int] = []
    for i, line in enumerate(lines):
        if FENCE.match(line):
            in_fence = not in_fence
            current = []
            continue
        if not in_fence and line.lstrip().startswith("|"):
            if not current:
                tables.append(current)
            current.append(i)
        else:
            current = []

    candidates = [t for t in tables if any(DOCUMENT_ID_ROW.match(lines[i]) for i in t)]
    rows = candidates[0] if candidates else [i for t in tables for i in t]
    for i in rows:
        body = lines[i].rstrip("\r\n")
        match = CLASSIFICATION_LINE.match(body)
        if match:
            old = match.group(2)
            new = MAPPING[old]
            lines[i] = f"{match.group(1)}{new}{match.group(3)}" + lines[i][len(body):]
            return "".join(lines), [(old, new)]
        if re.match(r"^\|\s*\*\*Classification\*\*\s*\|", body):
            return text, []
    return text, []


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Migrate ArcKit Document Control Classification values from UK ladder to UAE Smart Data ladder.",
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Apply the proposed mappings (default: report only)",
    )
    parser.add_argument(
        "--root",
        default="projects",
        help="Root directory to walk (default: projects)",
    )
    args = parser.parse_args()

    root = Path(args.root)
    if not root.is_dir():
        print(f"not a directory: {root}", file=sys.stderr)
        return 2

    try:
        registry = load_regimes(REGISTRY)
    except (OSError, ValueError) as exc:
        print(
            f"cannot read the doc-type registry at {REGISTRY}: {exc}\n"
            "Without it, documents with their own classification scheme cannot be "
            "told apart, so nothing was changed.",
            file=sys.stderr,
        )
        return 2

    repo_types = load_repo_doc_types(root, registry)

    total_files = 0
    total_changes = 0
    skipped = 0
    for art in sorted(root.glob("**/ARC-*.md")):
        text = art.read_text(encoding="utf-8")
        new_text, changes = propose(text)
        if not changes:
            continue
        code = doc_type(art.name, registry)
        if code not in registry and code not in repo_types:
            skipped += 1
            print(
                f"{art}: unchanged (document type unknown: "
                f"{f'{code} is not a registered code' if code else 'no type code can be read from the name'}"
                f"; {changes[0][0]} kept)"
            )
            continue
        regime = registry.get(code)
        if keeps_own_scheme(regime):
            skipped += 1
            print(
                f"{art}: unchanged ({code} documents keep their own classification "
                f"scheme, regime {regime}; {changes[0][0]} kept)"
            )
            continue
        total_files += 1
        for old, new in changes:
            total_changes += 1
            print(f"{art}: {old} -> {new}")
        if args.apply:
            art.write_text(new_text, encoding="utf-8")

    action = "applied" if args.apply else "proposed (use --apply to write)"
    print(f"\n{total_changes} change(s) {action} across {total_files} file(s).")
    if skipped:
        print(f"{skipped} file(s) left unchanged: their document type has its own classification scheme or is unknown.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
