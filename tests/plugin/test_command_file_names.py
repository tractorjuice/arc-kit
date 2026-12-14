"""Every command is named in lower-case letters, digits and hyphens.

A dot in a command name broke two things. The provenance hook reads the
command from a document's footer with a pattern that stops at a dot, so the
four Wardley analysis commands, once named `wardley.climate` and so on, never
got a Build Provenance block. And each runtime spelt the name its own way:
Codex and OpenCode kept the dot, Kimi Code and Antigravity made it a hyphen,
and the guides and templates always used hyphens.
"""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
NAME = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")


def command_files():
    return sorted(ROOT.glob("plugins/arckit-*/commands/*.md"))


def test_the_commands_are_found():
    assert len(command_files()) > 200


def test_no_command_name_has_a_dot_or_capital():
    bad = [str(p.relative_to(ROOT)) for p in command_files() if not NAME.fullmatch(p.stem)]
    assert not bad, f"rename these to lower-case letters, digits and hyphens: {bad}"
