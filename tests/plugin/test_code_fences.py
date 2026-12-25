"""Code fences in commands, skills, agents and templates pair up (#1269, item 23).

Two mistakes made example blocks run on into the text after them:

- a closing fence that names a language (```` ```text ```` after a block). A
  closing fence can't carry an info string, so the line is read as content
  and the block carries on;
- an example that holds code blocks of its own, fenced with as many backticks
  as they are. The example ends at the first inner closing fence.

Both show up the same way: inside an open block, a line made of the block's
fence character, at least as long as its opening fence, followed by an info
string. A closing fence is plain; an example that contains code blocks takes a
longer fence (four backticks) than the blocks inside it.

An inner block opened with a bare fence can't be told from a closer, so it
isn't caught here.
"""

import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]

TREES = (
    "plugins/*/commands/*.md",
    "plugins/*/skills/**/*.md",
    "plugins/*/agents/*.md",
    "plugins/*/templates/**/*.md",
    ".arckit/templates/**/*.md",
    ".claude/commands/*.md",
)

FENCE = re.compile(r"^\s*(`{3,}|~{3,})(.*)$")


def fence_mistakes(text):
    """Return (line, opened_at, text) for each fence line that can't do what it means to."""
    found = []
    opened = None  # (fence run, line number)
    for number, line in enumerate(text.split("\n"), 1):
        match = FENCE.match(line.rstrip())
        if not match:
            continue
        run, info = match.group(1), match.group(2).strip()
        if run[0] == "`" and "`" in info:
            continue  # inline code such as ```text``` on one line, not a fence
        if opened is None:
            opened = (run, number)
            continue
        open_run, open_line = opened
        if run[0] == open_run[0] and len(run) >= len(open_run):
            if info:
                found.append((number, open_line, line.strip()))
            else:
                opened = None
    return found


def files():
    return sorted({path for pattern in TREES for path in ROOT.glob(pattern)})


@pytest.mark.parametrize(
    "text",
    [
        "```bash\n/arckit:analyze\n```text\n\nprose\n",
        "```markdown\n# Guide\n\n```text\nexample\n```\n\nmore\n```\n",
    ],
    ids=["closing fence names a language", "inner fence as long as the outer"],
)
def test_each_mistake_is_caught(text):
    assert fence_mistakes(text)


@pytest.mark.parametrize(
    "text",
    [
        "```bash\nls\n```\n",
        "````markdown\n# Guide\n\n```text\nexample\n```\n\nmore\n````\n",
        "   ```markdown\n   x\n   ```\n",
        "~~~markdown\n```bash\nls\n```\n~~~\n",
        "Use ```text``` inline.\n",
    ],
    ids=["plain block", "four backticks round an example", "indented", "tildes round backticks", "inline"],
)
def test_correct_fences_pass(text):
    assert fence_mistakes(text) == []


def test_the_trees_are_scanned():
    names = {path.relative_to(ROOT).as_posix() for path in files()}
    assert "plugins/arckit-claude/commands/analyze.md" in names
    assert ".claude/commands/create-test-repo.md" in names
    assert len(names) > 500


def test_no_fence_mistakes_in_commands_skills_agents_or_templates():
    problems = [
        f"{path.relative_to(ROOT).as_posix()}:{line}: {fence!r} inside the block opened at line {opened}"
        for path in files()
        for line, opened, fence in fence_mistakes(path.read_text(encoding="utf-8"))
    ]
    assert not problems, (
        "A closing fence can't name a language, and an example that contains code blocks "
        "needs a longer fence (````) than the blocks inside it:\n" + "\n".join(problems)
    )
