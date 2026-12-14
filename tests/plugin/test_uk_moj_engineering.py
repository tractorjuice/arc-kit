"""Checks on /arckit:uk-moj-engineering, the MoJ overlay's engineering standards check.

The overlay-wide checks (labels, doc-type registration, scope notes, the
reference files' builder) are in test_uk_moj_overlay.py. These hold the
engineering command, its template, its guide and its eval case to the pages
they quote:

  1. Every passage the three files put in quotation marks is the MoJ's own
     text, found in the references, apart from a short list of ArcKit's words.
  2. The template counts every item the reference indexes, page by page.
  3. An action is unpinned unless it ends in a full 40-character commit SHA,
     and each one is listed with its file and line.
  4. Where the MoJ's pages disagree (branching, CODEOWNERS), the command
     quotes both and never marks the repository down for following either.
  5. The command reads, never runs, and never quotes a secret.
  6. The eval case checks the findings the fixture repository must produce.
"""

from __future__ import annotations

import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
OVERLAY = ROOT / "plugins" / "arckit-uk-moj"
REFS = OVERLAY / "references"
ENGINEERING = REFS / "moj-engineering.md"
COMMAND = OVERLAY / "commands" / "uk-moj-engineering.md"
TEMPLATE = OVERLAY / "templates" / "uk-moj-engineering-template.md"
GUIDE = ROOT / "docs" / "guides" / "uk-moj-engineering.md"
CASE = OVERLAY / "evals" / "moj-engineering-with-repo"
FIXTURE = OVERLAY / "evals" / "fixtures" / "visit-booking-repo"

# Quoted text that is ArcKit's own, not the MoJ's.
ARCKIT_WORDS = {
    "<project ID or service> [--repo <local path>] [--include-sensitive]",
    "<service name>",
    "Other manifests",
    "confirm in the repository's settings on GitHub",
    "documents only",
}

PAGES = {  # prefix -> the page title the template's counts name
    "SWE": "Software engineering standards",
    "FEE": "Front end engineering standards",
    "VOU": "Versioning, ownership, updates",
    "LIC": "Licensing",
    "NAME": "Naming",
    "DEP": "Dependabot",
    "A11Y": "Accessibility",
}


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def plain(text: str) -> str:
    """Text with link markup, bold and runs of white space flattened."""
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = text.replace("**", "").replace("’", "'")
    return re.sub(r"\s+", " ", text)


def index_ids() -> list[str]:
    table = read(ENGINEERING).split("## Index", 1)[1].split("\n## ", 1)[0]
    return re.findall(r"^\| (MOJ-[A-Z0-9]+-\d\d) \|", table, re.M)


def test_every_quotation_is_the_mojs_own_text():
    source = plain("".join(read(REFS / n) for n in
                           ("moj-engineering.md", "moj-principles.md", "moj-assessment-rules.md")))
    missing = []
    for path in (COMMAND, TEMPLATE, GUIDE):
        for quote in re.findall(r'"([^"\n]+)"', read(path)):
            if quote.startswith("[") or len(quote.split()) < 2 or quote in ARCKIT_WORDS:
                continue
            if plain(quote) not in source:
                missing.append(f"{path.name}: {quote}")
    assert not missing, "quoted as the MoJ's but not in the references:\n" + "\n".join(missing)


def test_template_counts_every_indexed_item_page_by_page():
    ids = index_ids()
    assert len(ids) == 57
    template = read(TEMPLATE)
    for prefix, title in PAGES.items():
        mine = [i for i in ids if i.split("-")[1] == prefix]
        span = mine[0] if len(mine) == 1 else f"{mine[0]} to {mine[-1]}"
        assert re.search(rf"^\| {re.escape(title)} \| {span} \|", template, re.M), (prefix, span)
    assert re.search(rf"^\| \*\*Total\*\* \| {len(ids)} \|", template, re.M)
    # The command names the same ranges, so nothing is left out of the check.
    command = read(COMMAND)
    for prefix in PAGES:
        mine = [i for i in ids if i.split("-")[1] == prefix]
        assert f"`{mine[0]}`" in command and f"`{mine[-1]}`" in command, prefix


def test_unpinned_actions_are_listed_with_file_and_line():
    command, template = read(COMMAND), read(TEMPLATE)
    assert "full 40-character commit SHA" in command
    assert "A tag or branch (`@v4`, `@main`) or a short SHA is not" in command
    assert "with its file and line number" in command
    assert re.search(r"^\| File \| Line \| `uses:` \| Pinned to \|$", template, re.M)
    # The fixture still holds the unpinned reference the eval case looks for.
    workflow = read(FIXTURE / ".github" / "workflows" / "deploy.yml").splitlines()
    assert workflow[8].strip() == "- uses: actions/checkout@v4"


def test_disagreeing_pages_are_quoted_not_scored():
    command, rules = read(COMMAND), read(REFS / "moj-assessment-rules.md")
    assert "never mark a branching item Not met for following one of them" in command
    for row in ("| Branching |", "| Branching, again |", "| CODEOWNERS |",
                "| Dependabot cooldown |", "| Dependabot reviewers |"):
        assert row in rules, row
    # GitHub ignores CODEOWNERS.md, so it can never be more than Partly met.
    assert "a `CODEOWNERS.md` alone is at best Partly met" in command
    assert "A `CODEOWNERS.md` alone is at best Partly met" in read(GUIDE)


def test_the_command_reads_never_runs_and_never_quotes_a_secret():
    command = read(COMMAND)
    assert "Follow section 8 of the rules file" in command
    assert "No install, build, test, linter or script from the repository runs." in command
    assert "never by running a linter" in command
    assert "never the value, even partly" in command
    git_lines = re.findall(r"^git -C <path> (.+)$", command, re.M)
    assert git_lines, "the command lists its read-only git queries"
    for line in git_lines:
        assert line.split()[0] in {"ls-files", "rev-parse", "remote", "log", "branch", "tag"}, line
        assert "--output" not in line and "push" not in line, line


def test_settings_a_clone_cannot_show_are_not_evidenced():
    command, template = read(COMMAND), read(TEMPLATE)
    assert "Each is Not evidenced, with \"confirm in the repository's settings on GitHub\"" in command
    assert "## Settings only GitHub shows" in template
    assert "Enable Dependabot security updates in repository settings" in template


def test_eval_case_checks_the_fixtures_findings():
    case = yaml.safe_load(read(CASE / "case.yaml"))
    assert case["prompt"].startswith("/arckit-uk-moj:uk-moj-engineering 001 --repo visit-booking-repo")
    graders = {p.stem for p in (CASE / "graders").glob("*.md")}
    assert {"report", "status-draft", "all-items", "unpinned-checkout", "unpinned-line",
            "licence-not-met", "dependabot-not-met", "front-end-assessed"} <= graders
    # The findings the graders expect rest on what the fixture lacks or holds.
    for absent in ("LICENCE", "LICENCE.md", "LICENSE", "LICENSE.md", ".github/dependabot.yml",
                   "CODEOWNERS", ".github/CODEOWNERS", "docs/CODEOWNERS"):
        assert not (FIXTURE / absent).exists(), absent
    assert "govuk-frontend" in read(FIXTURE / "package.json")


def test_guide_copies_match():
    assert read(GUIDE) == read(OVERLAY / "docs" / "guides" / "uk-moj-engineering.md")
    assert read(TEMPLATE) == read(ROOT / ".arckit" / "templates" / "uk-moj-engineering-template.md")


def test_output_is_numbered_in_audits_one_per_repository():
    """A second repository gets its own document instead of replacing the first."""
    import shutil
    import subprocess
    text = COMMAND.read_text(encoding="utf-8")
    assert "--next-num projects/{NNN}-<slug>/audits --relpath" in text
    assert "projects/{NNN}-<slug>/audits/ARC-{NNN}-MOJENG-{NNN}-v{VERSION}.md" in text
    assert "--filename" not in text.split("Work out the Document ID")[1].split("Resolve the")[0]
    core = (ROOT / "plugins" / "arckit-claude" / "config" / "doc-types.mjs").read_text(encoding="utf-8")
    assert re.search(r"MULTI_INSTANCE_TYPES = new Set\(\[[^\]]*'MOJENG'", core, re.S)
    assert "'MOJENG': 'audits'" in core
    tda = (OVERLAY / "commands" / "uk-moj-tda.md").read_text(encoding="utf-8")
    assert "`audits/ARC-{PID}-MOJENG-*`" in tda
    if shutil.which("node"):
        script = ROOT / "plugins" / "arckit-claude" / "scripts" / "generate-document-id.mjs"
        out = subprocess.run(["node", str(script), "001", "MOJENG", "1.0", "--next-num",
                              str(ROOT / "nonexistent-test-dir" / "audits"), "--relpath"],
                             capture_output=True, text=True, check=True).stdout.strip()
        assert out == "audits/ARC-001-MOJENG-001-v1.0.md"


def test_dependabot_and_action_files_use_every_name_github_reads():
    """GitHub reads dependabot.yaml and action.yaml as well as the .yml names."""
    text = read(COMMAND)
    assert "`.github/dependabot.yml` or `.github/dependabot.yaml` (GitHub reads either)" in text
    assert "(`action.yml` or `action.yaml`, the two names GitHub accepts)" in text
    absent = text[text.index("- **Absent files.**"):].split("\n")[0]
    assert ".github/dependabot.yaml" in absent


def test_dependabot_coverage_follows_githubs_rules():
    """github-actions at "/" covers the workflows, and a gradle or maven manifest counts."""
    text = read(COMMAND)
    assert 'For github-actions, `directory: "/"` is the right value' in text
    assert "plural `directories:` key" in text
    for manifest in ("`pom.xml` for maven", "`build.gradle` or `build.gradle.kts` for gradle", "`Cargo.toml` for cargo"):
        assert manifest in text, manifest
    assert "Helm chart" not in text
