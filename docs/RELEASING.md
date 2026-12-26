# Releasing ArcKit

This document covers version management, the release flow, and the helper scripts that automate it. For day-to-day development guidance, see `CLAUDE.md`.

> **Driving a release with Claude Code?** Run `/release X.Y.Z` — the `.claude/skills/release/` skill turns the flow below into a guided, gotcha-aware checklist. It is manual-invocation only (`disable-model-invocation: true`) so a release is never triggered automatically. This document remains the source of truth; the skill defers to it.

## Version Files

ArcKit ships in multiple formats, each with its own version file. They are all bumped in lockstep by `scripts/bump-version.sh`.

**CLI version** (independent from the plugin):

1. `VERSION` — source of truth
2. `pyproject.toml` — `version` field

**Plugin version** (independent from the CLI):

1. `plugins/arckit-claude/VERSION` — source of truth
2. `plugins/arckit-claude/.claude-plugin/plugin.json` — `version` field
3. Both marketplaces, `.claude-plugin/marketplace.json` and `plugins/arckit-claude/.claude-plugin/marketplace.json` — every plugin entry
4. Every overlay's `VERSION` and `plugin.json`, including its `=X.Y.Z` pin on `arckit` and on any other ArcKit plugin it depends on

**Extension versions** (track the plugin):

- `extensions/arckit-gemini/VERSION` + `extensions/arckit-gemini/gemini-extension.json`
- `extensions/arckit-paperclip/VERSION` + `extensions/arckit-paperclip/package.json`
- `extensions/arckit-opencode/VERSION`, `extensions/arckit-codex/VERSION`, `extensions/arckit-copilot/VERSION`, `extensions/arckit-vibe/VERSION`, `extensions/arckit-kimi/VERSION` and `extensions/arckit-antigravity/VERSION`

`scripts/bump-version.sh <version>` updates all of these in one go, plus the README badges, `docs/README.md` and the `softwareVersion` in `docs/index.html`. It also redraws the home page's architecture picture with `scripts/generate-arckit-architecture-hero.py --png`, and runs `uv run scripts/generate-site-pages.py` to redate the home page in the sitemap (without `uv`, run that by hand). The picture shows the release and counts commands, agents, document types, overlays, live sources and assistants from the repo. Those counts are refreshed only here, so between releases the picture may lag the repo by design. `ARCKIT_RELEASE_CHECKS=1` in step 7 turns on the checks in `tests/plugin/test_release_process.py` that recount them and compare the page with what the script draws. The PNG needs a local Chrome or Chromium: without one, or if Chrome fails, the bump carries on with a warning, and `tests/plugin/test_architecture_picture.py` fails until you regenerate it with `--png` where Chrome is installed. The bump script does not touch the `=X.Y.Z` core pin written as prose in `README.md` and `plugins/arckit-oaa/README.md`; change those by hand (step 4 below).

## Release Helpers

| Script | Purpose |
|--------|---------|
| `scripts/bump-version.sh <version>` | Updates all version files in one pass |
| `scripts/sync-claude-plugin-layout.py [--check]` | Mirrors the Claude overlay plugins into `plugins/arckit-claude/plugins/...`, matching the standalone `tractorjuice/arckit-claude` repository layout used by the local standalone marketplace metadata |
| `scripts/generate-release-notes.sh [prev-tag]` | Parses `git log` between tags into Keep a Changelog markdown (Added / Fixed / Changed / Breaking Changes), filters out `chore: bump version` commits, auto-detects previous tag if omitted |
| `scripts/tag-plugins.sh <version>` | Creates and pushes a native `name--vX.Y.Z` tag for every Claude plugin manifest under `plugins/`, skipping tags that already exist. Needs bash ≥ 4 |
| `scripts/push-extensions.sh [name...]` | Pushes standalone distribution dirs to their separate GitHub repos (`tractorjuice/arckit-claude`, `tractorjuice/arckit-gemini`, `tractorjuice/arckit-codex`, etc.), then creates or preserves each repo's `vX.Y.Z` tag and GitHub Release. The `claude` target publishes the full Claude Code marketplace repo: the core plugin at `plugins/arckit`, overlays under structured `plugins/...` paths, and only the marketplace, README, LICENSE and SECURITY.md at the root. Every published repo gets a copy of this repo's `SECURITY.md`, which sends reports to arc-kit's private advisory form. Uses `GH_TOKEN`. Skips repos that don't yet exist on GitHub. Set `ARCKIT_SKIP_EXTENSION_RELEASES=1` only for a commit-only sync |
| `.github/workflows/release.yml` | Creates the GitHub Release automatically on `v*` tag push (tag-push triggered, does not commit back to main) |

## Releasing from macOS

Releases were cut on GNU/Linux until v6.13.0, and the helper scripts grew Linux assumptions. What to know on a Mac:

- **`bump-version.sh` runs on a stock Mac** (BSD sed, bash 3.2) as of the fix that followed v6.13.0. It avoids `sed -i` entirely — BSD sed parses `sed -i -E` as `-i` with backup suffix `-E`, so the old in-place edits silently no-op'd on macOS and left `*-E` backup files; the v6.13.0 release shipped its `pyproject.toml`, README and `docs/README.md` bumps by hand because of this. The script now also asserts each substitution landed: an `Error: <file> does not contain "…" after edit` failure means the target file drifted from the pattern (the fate of the old `docs/index.html` sed, which matched nothing after the page's visible version line was removed) — fix the pattern or the file; it is not a sed-flavour problem.
- **`tag-plugins.sh` and `push-extensions.sh` need bash ≥ 4** (`mapfile`, `declare -A`); macOS ships bash 3.2. `brew install bash`, then invoke explicitly — `/opt/homebrew/bin/bash scripts/push-extensions.sh` — because Homebrew's bash can be shadowed by `/bin/bash` on `PATH`.
- **`converter.py` and the step-7 test suite need Python ≥ 3.11** (`tomllib`) plus PyYAML / pytest / jsonschema. No project venv is required with uv:

  ```bash
  uv run --no-project --python 3.12 --with pyyaml python scripts/converter.py
  ARCKIT_RELEASE_CHECKS=1 uv run --no-project --python 3.12 --with pytest --with pyyaml --with jsonschema \
    python -m pytest tests/codex/test_codex_extension.py \
    tests/gemini tests/opencode tests/copilot \
    tests/vibe/test_vibe_extension.py \
    tests/paperclip/test_commands_json.py \
    tests/plugin/test_release_process.py
  ```

- **If `git push` fails with `protocol error: bad line length` / `unexpected disconnect while reading sideband packet`**, raise the HTTP post buffer: `git config http.postBuffer 157286400`. `push-extensions.sh` pushes from temporary clones that do not see repo-local config — inject it via the environment instead: `GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=http.postBuffer GIT_CONFIG_VALUE_0=157286400 ./scripts/push-extensions.sh`.
- **`GH_TOKEN` for step 13** can come from an authenticated gh CLI: `GH_TOKEN=$(gh auth token) ./scripts/push-extensions.sh`.
- **If your git identity is set only in this repo** (no global `user.name`/`user.email`), `push-extensions.sh` fails on every repo with `Author identity unknown` before it pushes anything: its temporary clones don't see repo-local config. Pass the identity through the environment along with the post buffer. Nothing is pushed on a failed run, so re-running is safe:

  ```bash
  GH_TOKEN=$(gh auth token) \
  GIT_CONFIG_COUNT=3 \
  GIT_CONFIG_KEY_0=http.postBuffer GIT_CONFIG_VALUE_0=157286400 \
  GIT_CONFIG_KEY_1=user.name GIT_CONFIG_VALUE_1="$(git config user.name)" \
  GIT_CONFIG_KEY_2=user.email GIT_CONFIG_VALUE_2="$(git config user.email)" \
  /opt/homebrew/bin/bash scripts/push-extensions.sh
  ```

## Development Workflow

All changes go through a feature branch and are merged to `main` via PR. **Never push directly to `main`.**

```bash
# 1. Create a feature branch
git checkout -b feat/my-feature

# 2. Make changes, commit
git add <files> && git commit -m "feat: description"

# 3. Push branch and create PR
git push -u origin feat/my-feature
gh pr create --title "feat: description" --body "Summary of changes"

# 4. Merge PR (squash or merge commit)
gh pr merge --squash
```

## Local Release Flow

After your PR is merged to `main`:

```bash
# 1. Ensure you're on main with latest changes
git checkout main && git pull
#    If this checkout has local changes, or main is checked out in another
#    worktree, release from a clean worktree of main instead:
#      git worktree add ../arc-kit-release main
#    That also keeps the session hook's .arckit/memory/sessions.md edits, which
#    land in whichever checkout Claude Code runs in, out of the release tree,
#    until every checkout has pulled past the commit that untracks it (#1243).
#    The file is gitignored and left out of the wheel and sdist from then on.
#    One-time step in each checkout, before the first pull past that commit
#    (a plain pull refuses if the hook changed the file, and deletes it if
#    not; `git rm --cached` first doesn't help, the pull then refuses to
#    remove the untracked file):
#      cp .arckit/memory/sessions.md /tmp/arckit-sessions.md
#      git checkout -- .arckit/memory/sessions.md
#      git pull
#      mkdir -p .arckit/memory && cp /tmp/arckit-sessions.md .arckit/memory/sessions.md

# 2. Edit CHANGELOGs manually (bump-version.sh then moves the oldest
#    plugin releases to docs/changelog/arckit-plugin-archive.md).
#    CHANGELOG.md lists everything; plugins/arckit-claude/CHANGELOG.md lists
#    only what core plugin users notice. PRs often merge without an entry, so
#    check every PR merged since the last tag against [Unreleased], and credit
#    outside contributors by @handle:
#      gh pr list --state merged --limit 200 --search "merged:>=YYYY-MM-DD"

# 3. Preview release notes (optional)
./scripts/generate-release-notes.sh

# 4. Bump all version files, then the core pins written as prose
#    (README.md and plugins/arckit-oaa/README.md), which the script skips
PREV=$(git describe --tags --abbrev=0 --match 'v[0-9]*' | sed 's/^v//')
./scripts/bump-version.sh X.Y.Z
git grep -nF "=$PREV" -- '*.md' ':!**/CHANGELOG.md' ':!docs/changelog/**' ':!plugins/arckit-claude/plugins/**'

# 5. Regenerate Codex/OpenCode/Gemini/Copilot formats
python scripts/converter.py

# 6. Refresh the local Claude standalone marketplace layout (this also
#    copies the O-AA README pin into the nested mirror)
python scripts/sync-claude-plugin-layout.py

# 7. Validate generated extension outputs
ARCKIT_RELEASE_CHECKS=1 pytest tests/codex/test_codex_extension.py \
  tests/gemini tests/opencode tests/copilot \
  tests/vibe/test_vibe_extension.py \
  tests/paperclip/test_commands_json.py \
  tests/plugin/test_release_process.py

# 8. Commit the bump (claude plugin tag below requires a clean tree)
git add -A && git commit -m "chore: bump version to X.Y.Z"

# 9. Validate the manifests and the plugin components. `--strict` fails on
#    unrecognised fields; the components form checks every SKILL.md, agent and
#    command frontmatter (v2.1.233+ reports a SKILL.md whose frontmatter fails
#    to parse — the failure mode that otherwise surfaces as a silently missing skill).
claude plugin validate --strict .claude-plugin/marketplace.json
claude plugin validate --strict plugins/arckit-claude/.claude-plugin/plugin.json
claude plugin validate plugins/arckit-claude/skills
claude plugin validate plugins/arckit-claude/agents
claude plugin validate plugins/arckit-claude/commands

# 10. Validate plugin/marketplace version agreement (Claude Code v2.1.118+)
#     for every plugin: see the loop under "v6.0.0+" below
claude plugin tag plugins/arckit-claude --dry-run

# 11. (optional) Prune orphaned plugin dependencies
claude plugin prune --dry-run

# 12. Tag, push — GitHub Release created automatically.
#     Push the one tag by name. `git push --tags` pushes EVERY local tag,
#     which published a stray `pre-rebase-*` backup tag during v6.8.0.
git tag -a vX.Y.Z -m "vX.Y.Z"
git push && git push origin vX.Y.Z

# 13. Push to standalone repos (Claude, Gemini, Codex, etc.).
#     This also publishes each standalone repo's vX.Y.Z tag and GitHub Release.
#     It needs GH_TOKEN and pushes from temporary clones: on a Mac, or with
#     no global git identity, see "Releasing from macOS" above.
GH_TOKEN=$(gh auth token) ./scripts/push-extensions.sh
```

Use `./scripts/push-extensions.sh claude` when you intentionally need to publish only the
standalone Claude Code marketplace repo. That repo publishes the `arckit` core plugin at
`plugins/arckit` and the overlay plugins beside it in structured paths such as `plugins/uk/finance`
and `plugins/uk/gcloud`. The repo root holds only `.claude-plugin/marketplace.json`, a README and
the LICENSE. Until 6.16.2 the core sat at the root, so its plugin folder was the whole repo: the
Claude plugin directory's validator timed out on it, and every user installed a copy of all the
overlays inside the core. The local marketplace file inside `plugins/arckit-claude` still lists the
core as `.`; `push-extensions.sh` rewrites that entry to `./plugins/arckit` when it publishes, and
`tests/plugin/test_claude_publish_layout.py` runs the staging functions to check the result.

After step 13, verify the umbrella GitHub Release and every standalone GitHub Release exists:

- `tractorjuice/arc-kit`
- `tractorjuice/arckit-claude`
- `tractorjuice/arckit-gemini`
- `tractorjuice/arckit-codex`
- `tractorjuice/arckit-opencode`
- `tractorjuice/arckit-copilot`
- `tractorjuice/arckit-paperclip`
- `tractorjuice/arckit-vibe`
- `tractorjuice/arckit-kimi`
- `tractorjuice/arckit-antigravity`

The Claude plugin directory picks up the new `tractorjuice/arckit-claude` version through its push webhook, usually within minutes, or through its scheduled check about every six hours. Confirm the new version appears in the developer portal at <https://claude.ai/directory/manage>. After 6.18.3 the webhook recorded no delivery at all, so a version that hasn't appeared within the hour is waiting for the scheduled check, or for **Check for new commits** in the portal.

### Release article

Every release with major features gets a write-up in `docs/articles/`
(`YYYY-MM-DD-<slug>.md`), in the maintainer's voice (`docs/social/SOCIAL.md` →
Voice), with a hero generator script in the house style (1200×630, see the
`generate-hero-*.py`
siblings). The directory is gitignored as a drafts folder — force-add the
keepers with `git add -f`, as every published article has been.

**List it.** Add a card to `docs/articles.html` and a teaser to the "Latest
writing" strip on `docs/index.html` (keep eight; drop the oldest). Both are
hand-maintained HTML; `scripts/check-article-listing.py` (run by
`tests/plugin/test_article_listing.py` in CI) fails when a tracked article has
no card or the newest is not on the home page — four articles shipped unlisted
in September 2026 before it existed.

**Generate its page.** Run `uv run scripts/generate-site-pages.py` after adding
the card, and commit `docs/share/<slug>.html` and `docs/sitemap.xml`. The share
page is the article itself, rendered from its Markdown with its own title,
summary, hero, canonical URL and structured data, so search engines and link
previews both see the article. When posting to LinkedIn, Discord, Medium, X
or Slack, link to `https://arckit.org/share/<slug>.html`. The article viewer now
only redirects old `article-viewer.html?a=<slug>` links there.
`tests/plugin/test_site_pages.py` fails when a page is missing or stale; the
same script writes the guide pages under `docs/guide/`, so run it after editing
a guide too.

**Post it once the maintainer says so.** The article goes live on arckit.org
first: merge its pull request and check the share page loads. Only then post it
on the other channels, as `docs/social/SOCIAL.md` → Where ArcKit posts sets
out, and link to the share page every time. That includes a short notice on X
(x.com/arckitorg) the same day: what changed for the reader, then the link,
worded for X and under 280 characters, where X counts a link as 23. A release
with no article still gets its X notice, linking to its GitHub release notes
(`https://github.com/tractorjuice/arc-kit/releases/tag/vX.Y.Z`) instead of a
share page. If the release notes mention a security fix, link the release's
CHANGELOG section instead
(`https://github.com/tractorjuice/arc-kit/blob/main/CHANGELOG.md#XYZ--YYYY-MM-DD`,
the version without its dots, two hyphens, then the release date, as in
`#6290--2026-12-22`). Security fixes and advisories never go in a post, a notice
or an article (`SOCIAL.md` rule 7), and GitHub makes a release page's preview
image from the first lines of its notes, so X would show them: the 6.29.0 notice
had to be reposted for this (Q72). Before posting, open the preview image of the
exact link, not only its title and description. Draft each post in the maintainer's
voice and check it with the marketing plugin's `brand-review` skill before the
maintainer sees it.

**No Markdown tables in articles.** LinkedIn and Medium do not render them —
a comparison lands as a wall of pipes. Write it as prose instead.

**Write for the person who uses ArcKit, not the person who maintains it.**
Lead every section with what changed for them and why it matters, then
explain how. No file names, hook names, schema or regex talk in the body —
say what a mechanism does for the reader ("a poisoned page can no longer
reach the part that writes your document"), not what it is called. Name a
technique by its effect. The hero image labels follow the same rule. The
maintainer-level detail belongs in the CHANGELOG and the PR body, which the
article can link to.

End with the `<!-- arckit:community-block -->` section, and credit
contributors by @handle in the article *and* in the CHANGELOG entry — the
handle appearing in a CHANGELOG is what makes `check-contributor-credits.py`
enforce their card on the contributors page.

### Note on `claude plugin tag`

This command creates `{plugin-name}--vX.Y.Z` style tags (e.g. `arckit--v4.14.0`), which would not trigger `.github/workflows/release.yml` (it matches `v[0-9]+.[0-9]+.[0-9]+`). We use `--dry-run` for its validation behaviour only — it cross-checks `plugins/arckit-claude/.claude-plugin/plugin.json` against the marketplace entry in `.claude-plugin/marketplace.json` and exits non-zero on mismatch, catching version drift before the real `git tag -a vX.Y.Z` runs.

## v6.0.0+ — single Claude marketplace repo

From v6.0.0 the standalone `tractorjuice/arckit-claude` repo is the preferred Claude Code marketplace. It ships 23 plugins in one repo: the `arckit` core plugin at `plugins/arckit` (at the repo root until 6.16.2) plus regional, sector, method, agent-architecture, tooling, and supplier overlays under structured `plugins/...` paths. All Claude plugins share one version, bumped together. The `arckit-uk-gcloud` overlay is public for installation and inspection but remains proprietary, so the standalone repo license carries an explicit exception for `plugins/uk/gcloud/`.

The root `.claude-plugin/marketplace.json` in `tractorjuice/arc-kit` remains a compatibility marketplace for existing users who already added the old repo. Keep its `name` as `arc-kit` and its sources pointed at monorepo paths such as `./plugins/arckit-claude` and `./plugins/arckit-uae`. The standalone marketplace metadata lives at `plugins/arckit-claude/.claude-plugin/marketplace.json` and uses `.` plus `./plugins/...` sources for `tractorjuice/arckit-claude`.

Step 10 changes — validate every plugin manifest:

```bash
mapfile -t manifests < <(find plugins -maxdepth 3 -path '*/.claude-plugin/plugin.json' | sort)

# An empty glob would make the loop below exit 0 having validated nothing.
(( ${#manifests[@]} > 0 )) || { echo "No plugin manifests found — check the find path"; exit 1; }
echo "Validating ${#manifests[@]} plugin manifests..."

for manifest in "${manifests[@]}"; do
  dir=${manifest%/.claude-plugin/plugin.json}          # a PATH, not the plugin name
  claude plugin tag "$dir" --dry-run || { echo "VERSION DRIFT: $dir"; exit 1; }
done
```

> **`claude plugin tag` takes a path, not a plugin name.** Passing the `name` field
> from `plugin.json` (`arckit`) resolves it relative to the repo root and fails with
> `✘ Path not found: /…/arckit`. Post-relayout the path is the plugin directory —
> `plugins/arckit-claude`, not `arckit` and not a bare `arckit-claude`.
>
> **Keep the `-maxdepth 3` and the `plugins` prefix.** Together they select exactly
> the 21 real plugin directories. Searching from `.` instead pushes the manifests to
> depth 4 and matches nothing; raising the depth pulls in the nested publish mirrors
> under `plugins/arckit-claude/plugins/…`, which are not separately taggable.
>
> **Run this before `tag-plugins.sh`, not after.** Once the native `name--vX.Y.Z`
> tags exist the dry-run fails with `Tag "…" already exists locally`, which is not
> version drift.

After the umbrella tag (step 12), and before step 13, also create native per-plugin tags:

```bash
./scripts/tag-plugins.sh X.Y.Z
```

This creates native Claude Code plugin tags such as `arckit--vX.Y.Z`,
`arckit-uae--vX.Y.Z`, and `arckit-uk-finance--vX.Y.Z` for every discovered
Claude plugin manifest. Idempotent — re-running skips tags that already exist.

Extension README files do not carry release numbers. Keep release identity in `VERSION` files,
manifests, tags, and GitHub Releases so README content cannot drift from marketplace-visible
artifacts.

## Adding New Package Data Files

Update `pyproject.toml` `[tool.hatch.build.targets.wheel.shared-data]` so the file ships with the CLI wheel.
