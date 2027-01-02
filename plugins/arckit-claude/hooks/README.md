# ArcKit Plugin Hooks

Hook handlers live in this directory and are registered in `hooks.json`. Supported hook events include `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop`, `StopFailure`, plus the newer `PostCompact` (v2.1.76), `FileChanged`/`CwdChanged`/`TaskCreated` (v2.1.83-84), `PermissionDenied` (v2.1.89), and `PreCompact` blocking (v2.1.105).

For which rules the hooks enforce in code, which rules are only asked of the model, and what the deploying organisation must supply, see [`docs/ENFORCEMENT.md`](../docs/ENFORCEMENT.md). A change to a gate described there updates that page in the same pull request.

## Project Context and External Document Watches

`project-context-builder.mjs` supplies the project inventory to the UserPromptSubmit and SubagentStart hooks and to the SessionStart hook that runs after compaction. The inventory marks discovered paths and names as data, strips control characters and backticks, and encloses the inventory in a text block. It also lists the Document Control options the repository sets in `.arckit/config.json`, read by `repo-config.mjs`: `organisation_name`, `default_classification`, `governance_framework`, and `classification_scheme`. A repository can override those four keys and nothing else: `governance_framework` must be `UK Gov`, `UAE Federal`, `AT Gov` or `Generic`; `classification_scheme` must be `UK`, `UAE Smart Data` or `AT InfoSiG`; `default_classification` must be a level of the scheme in use; and `organisation_name` is limited to 100 name-like characters. The plugin options are never listed; they stay with `${user_config.*}`. A rejected value is listed as `[PENDING]` or blank so it doesn't fall back to the user's, and the framework and scheme are taken from one place. The file is looked for from the working folder up to the repository root (the first `.git`), separately from the projects; outside a git repository, no higher than the folder that holds `projects/`. `/arckit-uk-food:*` gets no options block. `ARCKIT_DISABLE_REPO_OPTIONS=1` (for example in the `env` block of managed settings) turns repository overrides off. API keys and `desktop_notifications` are not read from the file. Where there is no project yet, the options are supplied on their own, and `skill-options.mjs` (PostToolUse on `Skill`) supplies them when Claude starts an ArcKit command itself. `external-context-watch.mjs` does the same for changed document paths, and `arckit-session.mjs` strips the same characters from the project and file names in its SessionStart notice.

The shared external directory walker follows a project's `external/` folder when that folder is itself a symbolic link, but no links inside it. It visits directories at most 16 levels deep and scans at most 2,000 entries per external root. These limits also apply to the FileChanged hook's watched directories. Deeper or later entries are omitted from the inventory and watch list.

## Hook Context Size Limit

Claude Code caps a hook's `additionalContext`, `systemMessage` and `initialUserMessage` strings, and its plain stdout, at 10,000 characters each ([hooks reference](https://code.claude.com/docs/en/hooks), read 30 November 2026). Over the cap, Claude Code saves the text to a file in the session directory. Claude gets only the file path and the first 2,000 characters. No setting or environment variable raises the cap, and Claude Code doesn't ask Claude to read the file. So a hook that goes over loses most of what it says, and nothing tells Claude.

ArcKit's hooks that inject repository-sized context stay under 9,500 characters, which leaves headroom. `fitHookContext` in `hook-utils.mjs` does the work. When everything fits, the output is unchanged. When it doesn't, the hook keeps the most useful parts first, closes any untrusted-data block and code fence, and ends with one line starting **Shortened:**. That line names what was left out and says how to get it. If a hook's fixed text alone is too long, `cutClosingFrames` cuts at a whole line and closes every block and fence the cut left open, so the note never reads as part of untrusted data.

- **Project context** (`project-context-builder.mjs`, used by `arckit-context.mjs` on UserPromptSubmit, `inject-agent-context.mjs` on SubagentStart, `postcompact-rehydrate.mjs` on SessionStart after compaction and `external-context-watch.mjs` on FileChanged). Each project gets one line with its counts, most recently changed project first, until those lines fill 60% of the room. Then the most recently changed projects get their full lists: artefacts first, then new external documents and global policies, then vendors, tech notes and older external documents. A list only ever appears under its own project's line. The page stays in name order, and a header line explains the Path and Project ID lines it leaves out. The note says to list the project's folder. `external-context-watch.mjs` gives the builder only what its own header leaves. Without this, the rehydration after compaction did nothing in exactly the large repositories it exists for.
- **`/arckit:search`** (`graph-inject.mjs`). The index becomes one shorter record per line, best matches for the query first, scored the way the command scores. The shorter records leave out control fields, so the instructions say to keep that order rather than score again. The note says to Grep `projects/` for the rest.
- **`/arckit:impact`**. The hook does the reverse traversal from the query itself and lists the documents it reaches in order, each with its `depth` and the `via` documents it was reached through. The rest of the graph follows if there is room.
- **`/arckit:analyze` and `/arckit:traceability`**. Summaries and coverage come first, then the artefact and requirement tables, then the detail tables. The note tells the command that its rules against re-reading files don't cover what was left out. `/arckit:analyze all projects` shares the budget between projects and names any it couldn't fit.
- **`/arckit:health`**. HIGH findings in every project are kept before any MEDIUM finding, and MEDIUM before LOW. `.arckit/memory/health/report.json` still holds every finding, and the note points there. `docs/health.json` is part of the site, so it holds counts only.
- **`/arckit:navigator` and `/arckit:graph-report`**. Long lists and per-project rows are cut, and the note names the command that shows the rest.

Measured on 30 November 2026 on the five largest public test repositories, `graph-inject.mjs` produced up to 316,902 characters for `/arckit:search` and 159,696 for `/arckit:impact`, and the project context reached 13,784. All of these now stay under 9,500. `tests/plugin/hook-context-cap.test.mjs` runs each hook over a large generated repository and checks the budget, the closed fences and the closing note.

Three hooks can't go over and are unchanged. `arckit-session.mjs` caps each of its two lists at 4,000 characters, so it peaks at about 9,100. `notify-stale-artifacts.mjs` and the `session-learner.mjs` nudge print one line each. The Codex extension keeps its own copies of these hooks in `extensions/arckit-codex/hooks/`, and they are unchanged.

A hook that prints more than about 8 KB must not call `process.exit()` straight after `console.log`. On macOS a pipe takes about 8 KB at once, and exiting drops the rest, so Claude Code gets half a JSON object. `postcompact-rehydrate.mjs`, `inject-agent-context.mjs` and `kimi-hook-adapter.mjs` did this. They now let Node exit on its own.

## `args:` Exec Form (v2.1.139+)

All entries use the **exec form** of the command field — `command` is the executable name and `args: string[]` is the argument list, no shell involved:

```json
{
  "type": "command",
  "command": "node",
  "args": ["${CLAUDE_PLUGIN_ROOT}/hooks/provenance-stamp.mjs"],
  "timeout": 5
}
```

This avoids shell-parsing of the command string and the quoting / metacharacter pitfalls that come with it. `${CLAUDE_PLUGIN_ROOT}` and other Claude Code variables are substituted by the harness before exec. When adding a new hook, use this form rather than the legacy single-string `command: "node /path/to/x.mjs"`.

## GitHub Copilot: `bash` and `powershell` Fields (#1197)

GitHub Copilot loads a Claude plugin's `hooks.json` too, when a repository's `.claude/settings.json` enables the plugin, but it doesn't read the exec form. Its [hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference) passes `args` only to its own `exec` key, and only in Copilot CLI. For an entry with `command` and `args`, it copies `command` to its `bash` and `powershell` fields and runs that. So it ran bare `node`, which read the hook's JSON input as a script and failed. Copilot treats a failed preToolUse command hook as a deny, so every tool call was refused.

Copilot's explicit `bash` and `powershell` fields take precedence over `command` on their platforms. From Copilot CLI 1.0.26, plugin hooks get `CLAUDE_PLUGIN_ROOT` as an environment variable. So every entry also names its script for Copilot:

```json
{
  "type": "command",
  "command": "node",
  "args": ["${CLAUDE_PLUGIN_ROOT}/hooks/provenance-stamp.mjs"],
  "bash": "node \"$CLAUDE_PLUGIN_ROOT/hooks/provenance-stamp.mjs\"",
  "powershell": "node \"$env:CLAUDE_PLUGIN_ROOT/hooks/provenance-stamp.mjs\"",
  "timeout": 5
}
```

Claude Code doesn't read the two fields and keeps running `command` and `args`. Don't add `exec`: Copilot's docs say not to combine it with `command`. Copilot's docs don't list `if`, `onFailure` or `continueOnBlock`, so under Copilot a gate runs on every tool call its matcher catches, and must exit 0 when the call isn't for it. A new hook needs both fields; `tests/plugin/hooks-copilot-shell.test.mjs` fails on an entry without them, or one whose fields name a different script from its `args`.

## `continueOnBlock: true` on PostToolUse (v2.1.139+)

All PostToolUse entries (`update-manifest`, `provenance-stamp`, `telemetry`) set `continueOnBlock: true`. These hooks are observational — they stamp artefacts, refresh `docs/manifest.json`, and record telemetry. If one of them ever emits `decision: "block"` (whether by a bug, schema rejection, or unexpected crash propagating as a block decision), the user's turn must continue: a manifest refresh or provenance stamp failing should never derail the conversation. The block decision is still logged by the harness, so regressions remain visible. PreToolUse and UserPromptSubmit hooks (e.g. `file-protection`, `secret-detection`, `validate-arc-filename`) intentionally retain default block semantics — they exist to gate dangerous tool calls.

From Claude Code v2.1.319, ArcKit's floor, a PostToolUse hook also runs on a tool call that finishes after a new message interrupts the turn. Before that an artefact written at that moment landed with no provenance block and no manifest entry. On an interrupted turn each hook gets 10 seconds whatever its `timeout`. Every ArcKit PostToolUse entry is set at or under 10 seconds, so none is cut short; the ones set at exactly 10 (`sync-guides.mjs` on `Skill` calls, `tidy-wardley-labels.mjs`, `validate-reader-handoff.mjs`) have no margin there.

## `if:` Field for Narrow Triggering

Individual hook entries support an `if:` field (Claude Code v2.1.85+) using **permission rule syntax** to narrow triggering and avoid unnecessary Node process spawns. Examples:

- `"if": "Write(**/ARC-*)"` — only fires for Write calls on a file named `ARC-*`, wherever it is
- `"if": "Edit(**/ARC-*)"` — same for Edit
- `"if": "Bash(git *)"` — only fires for `git` subcommands

Path patterns follow gitignore semantics (`/path` is relative to project root, `//path` is filesystem-absolute). A `/projects/**` rule is anchored to the folder the session started in, so it misses a write into `projects/` from a session started in a subfolder or a nested checkout; `**/ARC-*` fires for those too. Checked on Claude Code 2.1.346 with a probe plugin in December 2026 (#1259). When adding a new hook, prefer narrow `matcher` + `if:` over broad `.*` unless the hook needs to react to every invocation (e.g., `secret-detection` on UserPromptSubmit).

## Provenance Stamping (`provenance-stamp.mjs`)

PostToolUse hook on `Write|Edit` of an `ARC-*` file that injects a `## Build Provenance` block at the end of every ArcKit artefact (`ARC-NNN-*-vN.N.md`). Block is delimited by `<!-- arckit-provenance:start -->` / `<!-- arckit-provenance:end -->` markers and rewritten in place on subsequent runs (idempotent).

The block **complements** the human-authored footer that the generating command writes (`Generated by:`, `AI Model:`, `Generation Context:`, etc.) — it carries only fields the model can't authoritatively self-report. It does not duplicate Skill / Model / Generated-on / Project / ArcKit Version / Inputs (those live in the existing footer).

Stamped fields:

- **Build context** (Recipe / Wave / Target / Topic) — only present when run via `/arckit:build`, sourced from `projects/{P}/.arckit/state.json`
- **Requested Effort** — `effort:` field from the invoking command's YAML frontmatter
- **Effective Effort** — computed by parsing the `AI Model:` line from the existing footer and applying the silent-downgrade matrix in `provenance-model.mjs` (`MODEL_EFFORTS`, per the official model-config docs). When the model doesn't support the requested level, the value reads e.g. `high (downgraded from xhigh — model does not support that level)` — the auditable signal that issue #407 was filed for. One runtime downgrade is invisible to the stamp: from Claude Code v2.1.251 an Opus 5 request at `xhigh`/`max` with **thinking disabled** is sent as `high` instead of failing. Hook input doesn't show it: on v2.1.319 a thinking-off Opus 5 run still reported `effort.level` and `$CLAUDE_EFFORT` as `max`, with 0 thinking tokens against 1,668 in a matching thinking-on run. So the stamp records the model-matrix answer (`max`) for an artefact that actually ran at `high`. Keep thinking on for `effort: max` commands wherever Effective Effort is audit evidence. The stamp deliberately doesn't read `effort.level`, although `telemetry.mjs` does. That field is the level in force when the hook fires, not the level the command ran at: all ten writer subagents run at `medium` under `high` or `max` commands, and the block is rewritten on every later `Write` or `Edit`. Reading it would mark those artefacts as downgraded when nothing was. Opus 5.5 and later (Opus 5.6 is the default on most plans from Claude Code v2.1.354), Sonnet 5.5 and later, Haiku 5.5 and the Fable models always think, so this gap does not arise on them and their Effective Effort row is accurate.
- **Stamped at** — ISO 8601 timestamp (per write)

If neither effort nor build context is available (e.g. a non-ArcKit command edited the file), the hook skips stamping entirely — no empty block. Existing artefacts pre-dating the hook are stamped on the next Write/Edit.

**The block's exact form is relied on.** The UK food safety overlay's helper, in `plugins/arckit-uk-food/scripts/uk-food-document.mjs` (`PROVENANCE_OPENS` and `PROVENANCE_ROWS`), recognises this block by its form: its markers, heading, note and table heading line for line, then each row at most once, in the hook's order, with its value in the form the hook writes (a build's recipe and target held to a shape). That is how a stamp leaves a signed food document's sign-off standing, while anything else added to the signed file ends it. A change to what `buildProvenanceBlock` writes must change that helper in the same pull request. The overlay's test "G1: the real provenance hook, run on a document before and after it is signed off and marked, leaves the sign-off standing each time it stamps", in `tests/plugin/uk-food-status.test.mjs`, runs this hook and fails first.

Core and each overlay are installed and updated separately, but the overlay pins core exactly: `plugins/arckit-uk-food/.claude-plugin/plugin.json` declares `arckit` at `=` its own release, and `scripts/bump-version.sh` moves that pin with every release. Claude Code's documentation says what such a pin does (quoted as the pages read on 18 November 2026):

- [Plugin dependencies](https://code.claude.com/docs/en/plugins/dependencies.md), "Combine constraints from several plugins": for an exact constraint, "The dependency stays at `2.1.0`. Auto-update skips newer versions while plugin A is installed." And: "Auto-update fetches a constrained dependency at the highest git tag that satisfies every installed plugin's range, rather than at the marketplace's latest version."
- [Troubleshoot plugins](https://code.claude.com/docs/en/plugins/troubleshooting.md#dependency-errors), "Dependency errors": a dependency installed outside the declared range is reported as `Requires "<dep>" <range>, installed <version>`, and "Claude Code keeps the affected plugin disabled until you resolve it."

So, on that evidence, a food overlay is not run against a core other than the one it pins: auto-update holds core at the pinned release, and an overlay whose pin core no longer satisfies is kept disabled until the two match. What the documentation does not say is whether a manual `claude plugin update arckit` refuses to move core past the pin; the `plugin update` entry in the [plugin commands reference](https://code.claude.com/docs/en/plugins/cli-reference.md) says only that it updates a plugin "to the latest version its marketplace offers". If core does move alone, the overlay stays disabled, while core's hook goes on stamping an ArcKit document that the Write or Edit tool writes or edits whenever it knows the `effort:` of the ArcKit command the document's footer names, or the context of the build that wrote it; any other write it leaves unstamped. That is why a change to the block's form changes the overlay's helper in the same pull request, and why the changed helper should still accept the block as earlier releases wrote it: otherwise a document signed under the old form ends its sign-off once both are updated. A document whose sign-off a stamp has ended is signed off again with `/arckit-uk-food:uk-food-sign-off`.

When a stamp is actually written, the hook emits `hookSpecificOutput.updatedToolOutput` (Claude Code v2.1.121+) so the model sees a one-line summary — effort requested vs. effective, downgrade reason if any, and (on Write) a confirmation that `docs/manifest.json` was auto-updated by `update-manifest.mjs` upstream. On no-op runs (no harness fields, file unchanged) the hook stays silent and the original tool output is preserved.

### Optional OKF frontmatter

`provenance-stamp.mjs` can also merge Open Knowledge Format-compatible frontmatter into native ArcKit artefacts. This is disabled by default; use `/arckit:export-okf` when you only need copied OKF output.

Enable source stamping with either:

- `ARCKIT_OKF_FRONTMATTER=1`
- `.arckit/config.json` containing `{ "okfFrontmatter": true }` (read by `repo-config.mjs`, the same reader the project context uses for Document Control options)

When enabled, the hook merges `type`, `title`, `description`, `resource`, `tags`, `timestamp`, and `arckit` metadata into `ARC-NNN-*-vN.N.md` files after writes. Existing frontmatter keys are preserved, malformed frontmatter fails closed, and repeated hook runs do not rewrite an unchanged file.

## Manifest Auto-Update (`update-manifest.mjs`)

Companion PostToolUse hook on `Write` of an `ARC-*` file that incrementally updates `docs/manifest.json` so the documentation site stays current without a full `/arckit:pages` re-run. It writes the file through `writeManifest()` in `hook-utils.mjs`, as every hook that writes the index must: a site can be public while its repository is private, and that function leaves out the table rows the scan keeps for `/arckit:search`. An index from ArcKit 6.28.0 or earlier still has them and loses them at the next write, but any title, owner, status, classification or date it took from the wrong place in a document stays until `/arckit:pages` runs again, because only that reads every document. An artefact that Git ignores isn't added, and nor is one in another repository or worktree. When Git gives no answer within two seconds, the artefact waits for the next `/arckit:pages`. On a successful update it emits `hookSpecificOutput.updatedToolOutput` with the document ID and target slot (e.g. `ARC-001-REQ-v1.0 → 001-test/documents`). Because `provenance-stamp.mjs` runs after this hook and overwrites its `updatedToolOutput`, the manifest signal is re-surfaced from `provenance-stamp.mjs` whenever a `docs/manifest.json` exists.

## Session Telemetry (`telemetry.mjs` + `session-learner.mjs`)

Lightweight telemetry recorder registered for three events:

- **PostToolUse** (matcher `.*`) — records `{ tool, duration_ms }` for every tool call (Claude Code v2.1.119+ `duration_ms` field). Pure-latency records exclude `TaskCreate` and `mcp__govreposcrape__*` calls so the duration histogram isn't polluted by long-running async tools.
- **PostToolUse** (same registration, branched by tool name) — records `{ server, tool, args }` for govreposcrape calls: `mcp__plugin_arckit_govreposcrape__*` (the plugin's own server, which is what a plugin install produces; before 6.16.3 only the next form was matched, so nothing was recorded) or `mcp__govreposcrape__*` (a server added by hand). Args are sanitised (long strings replaced with length markers, nested objects flattened to `<object>`) so the JSONL stays small.
- **TaskCreated** (matcher `.*`, Claude Code v2.1.84+) — records `{ agent }` for every agent spawn via the Task tool.

Every record also carries an **`effort`** field (Claude Code v2.1.133+) when the harness supplies one — read from hookInput `effort.level` or the `$CLAUDE_EFFORT` env var. Omitted on older clients or when no explicit effort was set. The effort tag enables comparing e.g. p95 latency at `xhigh` vs `max` for the same tool, and supports the Phase 5 audit of which `effort: max` commands could be downgraded.

Latency (`hook_duration`) and MCP (`mcp_call`) records additionally carry **`agent_type`** and **`agent_id`** (Claude Code v2.1.145+) when the call ran *inside a subagent* — e.g. a `WebFetch` made by `arckit-research`. Main-thread calls omit them. This lets `session-learner.mjs` attribute tool activity **by agent** (see below). Note: hook input exposes `agent_id`/`agent_type` but **not** `parent_agent_id`, so we can attribute work to an agent but cannot reconstruct the orchestrator→reader/writer dispatch tree.

The session-level effort is also surfaced in `.arckit/memory/sessions.md` (one extra line per entry) and in the `docs/telemetry.json` per-session record (top-level `effort` field), so the dashboard "Recent Sessions" panel can colour-code sessions by effort tier.

Events are appended to `.arckit/memory/.telemetry.jsonl` during the session. `session-learner.mjs` reads, summarises, and truncates the file at Stop / StopFailure, adding a single line to each session entry, e.g.:

```text
- **Effort:** high
- **Telemetry:** 47 tool calls (p50=12ms, p95=4200ms) | 3 agents (arckit-research×2, arckit-datascout) | MCP: govreposcrape×8 | by agent: arckit-research(12 calls, p95=4200ms), main(35 calls, p95=300ms)
```

The summarisation/rollup logic lives in the pure, unit-tested `telemetry-rollup.mjs` (`summariseTelemetry` / `rollupTelemetry`), imported by `session-learner.mjs`. The "by agent" segment appears only when a subagent did tool work.

Telemetry is best-effort — any failure (write error, malformed line, missing field) is swallowed silently so it never breaks a session.

When `docs/` exists (i.e. the project has run `/arckit:pages`), `session-learner.mjs` also writes a structured rollup to `docs/telemetry.json` (newer-first, capped at 50 sessions) so the dashboard can render a "Session Telemetry" + "Recent Sessions" panel. Each record contains `{ ts, type, isFailure, effort?, commits, filesChanged, artifacts, telemetry: { toolCalls, p50, p95, agents, mcp, byAgent? } }`, where `byAgent` (present only when a subagent did tool work) is `[{ agent, toolCalls, p50?, p95?, mcpCalls }]` sorted by activity. The dashboard fetches `telemetry.json` with the same graceful-fallback pattern as `health.json` — projects without a `docs/` directory render the dashboard exactly as before, and older `telemetry.json` files without `byAgent` render unchanged (the "Recent Sessions" panel surfaces the busiest subagent when present).

> **Note on `type: "mcp_tool"` (v2.1.118)**: This Claude Code feature lets a hook *invoke* an MCP tool as its action (alternative to `type: "command"` / `type: "prompt"`). It does **not** filter hooks to fire only on MCP tool calls. ArcKit logs `govreposcrape` calls via the existing tool-name matcher pattern (`mcp__govreposcrape__.*`); no `type: "mcp_tool"` registration is needed for telemetry.

## End-of-Turn Nudge (`session-learner.mjs` + `session-nudge.mjs`, v2.1.163+)

On a normal `Stop`, after writing the session summary, `session-learner.mjs` emits at most one gentle next-step nudge via `hookSpecificOutput.additionalContext` when this session's commits left a curated traceability-chain gap. It reacts to what the just-finished turn did — distinct from the SessionStart `stale-artifact-scan` monitor (standing gaps) and `/arckit:navigator` / `/arckit:health` (full scans).

The rule set (priority order; first match across touched projects wins, lowest project number as tiebreaker):

| Touched this session | …but project has no | Nudge |
|----------------------|---------------------|-------|
| `REQ` Requirements | `TRAC` Traceability Matrix | `/arckit:traceability` |
| `STKE` Stakeholders | `REQ` Requirements | `/arckit:requirements` |
| `REQ` Requirements | `DATA` Data Model | `/arckit:data-model` |
| `ADR` Decision Record | `DIAG` Diagram | `/arckit:diagram` |

Trigger codes come from this session's git-changed files; the complement is checked by recursively scanning the project's `projects/NNN-*` directory. The decision logic lives in the pure, side-effect-free `session-nudge.mjs` (`selectNudge`), unit-tested in `tests/plugin/session-nudge.test.mjs`.

**Version gate.** `hookSpecificOutput.additionalContext` from a `Stop` hook is only safe on Claude Code **v2.1.163+** (older clients treat it as a hook error). ArcKit's floor is v2.1.234 (above the 2.1.163 nudge gate), but that floor is a *soft* warning a user can run below, so `version-check.mjs` still writes the detected client version to `.arckit/memory/.cc-version` at SessionStart and `session-learner.mjs` reads it; below 2.1.163 (or if absent/unparseable) the nudge stays silent — today's behaviour. The nudge is also suppressed on `StopFailure` and when the `ARCKIT_NO_NUDGE` environment variable is set. All nudge logic runs after the session-summary writes and is wrapped so it can never break them.

## Project Context Re-Injection (`postcompact-rehydrate.mjs`)

SessionStart hook, on the `compact` matcher, that re-injects the same project context the `UserPromptSubmit` hook produces — project inventory, ARC-* artifact listings (top-level + subdirectories), vendor profiles, external documents, global policies. Fires once per `/compact` or auto-compaction.

Companion to `keep-coding-instructions: true` (v2.1.94): that flag preserves the static command body across compaction, but dynamic project state is filesystem-derived and would otherwise be lost in the summary until the user types the next `/arckit:` prompt. This hook closes that gap.

It runs on SessionStart, not PostCompact, because Claude Code runs SessionStart again after every compaction, with `source: "compact"`, and a SessionStart hook can add context. A PostCompact hook can't: it has no decision control, its stdout doesn't reach Claude, and Claude Code rejects a `hookSpecificOutput` that names PostCompact. Up to 6.26.3 the hook was registered on PostCompact, so it never re-injected anything, and Claude Code 2.1.339 showed a validation error after each compaction (#1201). The hook does nothing on a SessionStart whose `source` isn't `compact`, in case a host ignores the matcher. Kimi Code CLI still wires it to its own PostCompact event; its adapter passes `additionalContext` on whatever the event is called.

Reuses `buildProjectContext` from `project-context-builder.mjs` (same builder as `arckit-context.mjs` and `inject-agent-context.mjs`). No new marker-file convention — the filesystem (`projects/`, ARC artefact files, `external/`, `policies/`) is the source of truth, so the post-compact view is always consistent with the live repo state. Exits silently with `{}` when no `projects/` directory exists.

## Reactive External Context (`external-context-watch.mjs`)

SessionStart and FileChanged now cooperate to keep external document context
live during a session:

- `arckit-session.mjs` returns `hookSpecificOutput.watchPaths` for every
  existing `projects/*/external/` directory, including nested subdirectories,
  so Claude Code starts watching external evidence as soon as the plugin loads.
  It also writes `export ARCKIT_SESSION_DIR='<folder the session started in>'`
  to the file Claude Code names in `CLAUDE_ENV_FILE`, which Claude Code sources
  before each shell command. ArcKit's scripts look for the repository no
  higher than the Git checkout the session started in, as the hooks do with
  `CLAUDE_PROJECT_DIR`, so they still find it after Claude runs `cd` into a
  checkout nested in it (#1259). Checked on Claude Code 2.1.347: a plugin's
  SessionStart hook gets the variable, and the hook input carries no
  `env_file` field.
- `external-context-watch.mjs` runs on `FileChanged`. When the changed path is
  under a project `external/` directory and is not that directory's README, it
  injects a compact "ArcKit External Document Update" notice plus refreshed
  `buildProjectContext()` output via `hookSpecificOutput.additionalContext`.
  It also returns the current `watchPaths` list so newly created nested
  external directories can be watched after the next file-change event.

This closes the gap where a user could drop a briefing, transcript, vendor
pack, regulation, or architecture note into `external/` mid-session and the
model would not see it until the next `/arckit:` command, `/compact`, or
session restart. The hook is observational: it cannot block file changes, and
it has no marker-file state. The filesystem remains the source of truth.

## All Registered Hooks

See `hooks.json` for the full registration. No hook in this directory grants a permission: commands and skills pre-approve their own needs with `allowed-tools` (`Read(/${CLAUDE_PLUGIN_ROOT}/**)` for plugin files, Bash rules for plugin scripts). `allow-plugin-internals.mjs`, which approved Reads inside the plugin, was removed in 6.17.2 because the plugin directory does not accept a plugin approving its own actions. Current handler files in this directory:

Some `PreToolUse` entries set `onFailure: "block"`, so a gate that hangs, crashes or can't start stops the call. Each one has an `if:` rule built on an ArcKit-shaped name (`**/ARC-*`, `**/vendors/scores.json`, `**/wardley-maps/**`, `**/projects/*/vendors/**`), because native Claude Code runs without Node and a plugin enabled for a user loads in every repo, so an unscoped entry would stop all writes everywhere on such a machine. `**/projects/**` isn't narrow enough: rules match the absolute path, so it catches any repo under `~/projects`. A path anchored as `/projects/**` is too narrow in a different way, because it resolves against where the session started and silently misses a session started in a subfolder. The unconditional `file-protection`, `secret-file-scanner` and `supplier-isolation` entries stay beside the scoped ones, so these checks still run on every path when Node is present. A blocking gate must exit 0 or 2 and print valid JSON, and `tests/plugin/hooks-fail-closed.test.mjs` fuzzes them. See `docs/ENFORCEMENT.md`.

A `PreToolUse` gate blocks by printing `hookSpecificOutput.permissionDecision: "deny"` with a `permissionDecisionReason`, and exits 0. `preToolUseDeny()` in `hook-utils.mjs` builds it. Claude Code's hooks reference marks the older top-level `{"decision": "block", "reason": ...}` deprecated for `PreToolUse`. It is still the current form on `UserPromptSubmit`, `PostToolUse` and `Stop`, so `secret-detection.mjs` and the `UserPromptSubmit` path of `supplier-isolation.mjs` keep it. The gates exit 0 rather than 2 because the Antigravity adapter reads a non-zero exit as a gate that could not run, not as a block. The Kimi and Antigravity adapters read both forms. `tests/plugin/hooks-fail-closed.test.mjs` fails if a gate registered only on `PreToolUse` prints the top-level form.

`PreToolUse` doesn't fire for a skill's injected shell commands: the `!` commands that run while a skill loads. They run through the Bash tool, but no `PreToolUse` hook sees them, so the `Bash` matcher on `supplier-isolation.mjs` doesn't cover every shell command. ArcKit's own commands and skills have no injected commands, so the gap comes from third-party skills. Claude Code's `PreSkillShellCommand` event would close it. It needs Claude Code v2.1.332, above ArcKit's floor of v2.1.319, so it isn't registered yet.

- `validate-reader-handoff.mjs` — validate and sanitise research reader output without Bash (PostToolUse on `Agent|Task`, PreToolUse on `SubagentHandback`). On an `Agent` return it replaces a valid reply with the normalised payload (`updatedToolOutput`) and adds a one-line verdict; anything else (invalid, no JSON, or a reader that did not complete) is replaced with a neutral "withheld" line and the errors are added for the orchestrator's single re-dispatch. The errors quote nothing the reader wrote, and only Claude Code's own fields of the result keep their text, so when the hook runs, raw reader text does not reach the orchestrator. It cannot hold a reply back if it does not run (no Node, a timeout), and it does not see the notification from a reader that was not run in the foreground; on such a launch it adds a note saying so, and the commands run the validator themselves on any report that neither carries the hook's `valid` line nor came through `SubagentHandback`. On an auto-mode hand-back it passes a message that is already the bare sanitised JSON and refuses anything else, with the schema errors or the instruction to drop prose, fences and invisible characters, so the reader fixes its own output. It never rewrites a tool's input: until 6.17.3 a third registration, PreToolUse on `Agent|Task`, rewrote reader and writer dispatches into the foreground with plugin-qualified names, and the plugin directory declined the core plugin for that. The commands now ask for `run_in_background: false` themselves, and `READER-PATTERN.md` has the orchestrator wait for a background report. Uses `checkHandoff` from `scripts/validate-handoff.mjs`; the reader-to-schema map is `READER_SCHEMAS`. `tests/plugin/validate-reader-handoff.test.mjs` runs every handoff fixture through both paths
- `inject-agent-context.mjs` — SubagentStart (matcher `^arckit`; a plain string such as `arckit-` is read as an exact agent name and never fires, so keep a regex character in it): gives ArcKit subagents other than readers and writers the same project context the UserPromptSubmit hook builds (`project-context-builder.mjs`), as `additionalContext` in the subagent's own conversation. Until 6.17.3 it was a PreToolUse hook that prepended the context to the Agent call's prompt, which the plugin directory counts as the plugin acting on its own behalf. It also matched only bare `arckit-` names, so plugin-scoped dispatches (`arckit:arckit-framework`) got no context; both forms now match. `tests/plugin/inject-agent-context.test.mjs`
- `arckit-context.mjs` / `arckit-session.mjs` — session context + summary
- `external-context-watch.mjs` / `external-context-utils.mjs` — reactive
  external-document watch paths and FileChanged context injection
- `supplier-isolation.mjs` — while `/arckit:evaluate` or `/arckit:score` runs, denies `Read`, `Grep`, `Bash` and `PowerShell` on supplier documents under `vendors/` everywhere except `arckit-evaluate-reader` (#873). UserPromptSubmit and PreToolUse `Skill` set a session marker in the temp folder; another `/command` or ArcKit command skill clears it, but a plain reply, a file path or a reference skill doesn't, because the command may have asked a question in chat
- `file-protection.mjs` — guards critical files
- `graph-inject.mjs` / `graph-rollups.mjs` / `graph-utils.mjs` — requirement-graph injection
- `hook-utils.mjs` — shared helpers
- `postcompact-rehydrate.mjs` — see above
- `provenance-stamp.mjs` — see above
- `score-validator.mjs` — vendor-score validation
- `secret-detection.mjs` / `secret-file-scanner.mjs` — secret-leak prevention
- `session-learner.mjs` / `telemetry.mjs` — see above
- `sync-guides.mjs` — keep `docs/guides/` in sync with core's `docs/guides/` and those of the installed overlays (each overlay ships the guides for its own commands; `overlayGuideDirs()` in `hook-utils.mjs` finds them through `installed_plugins.json`, or beside core in a source checkout). Runs on `UserPromptSubmit` for `/arckit:pages` and on `PostToolUse` (`Skill`) when Claude starts `arckit:pages` itself. `LLMS=true` and `VENDOR_SCORES=true` count only in a typed command, because Claude writes a `Skill` call's `args`
- `tidy-wardley-labels.mjs` — Wardley Map label tidying (PostToolUse:Write|Edit, scoped to `(**/wardley-maps/**)`, `continueOnBlock: true`). The rule isn't anchored to the start folder, so a map written from a subfolder or a nested checkout is tidied too; the hook then leaves alone any file outside an ArcKit repository's project folders, found with `findWriteRoot` and `projectRelPath` as the other write hooks do (#1269). After a Wardley artefact is written, rewrites the `label [x, y]` offsets inside its ` ```mermaid ` `wardley-beta` block so component labels don't overlap on render. Block-scoped: only the ` ```mermaid ` fence is touched — the canonical ` ```wardley ` (OWM) block, prose and tables are left byte-for-byte unchanged. The tidy engine is vendored alongside the hook as `wardley-tidy.mjs` + `wardley-label-placement.mjs` (see "Vendored Wardley tidy engine" below), so tidying runs offline with no `npx`/install step. Fails soft — any tidy error leaves the file exactly as written.
- `update-manifest.mjs` — see above
- `validate-arc-filename.mjs` — enforce `ARC-NNN-*-vN.N.md` naming: a wrong path is blocked and the reason names the corrected one (the write is never rewritten). Type codes come from `config/doc-types.mjs` plus any the repository lists in `.arckit/doc-types.json` for its `/arckit:template-builder` templates (`loadRepoDocTypes` in `hook-utils.mjs`, #1198); a registered code can't redefine a built-in one and is always single-instance
- `validate-backlog-totals.mjs` — product backlog JSON validation (PreToolUse:Write, scoped to `Write(/projects/**/ARC-*-BKLG-*.json)`). `/arckit:backlog` used to state its totals rather than compute them, so a story count, an epic subtotal or a coverage count could disagree with the items it summarised, and a revision could update one section and not another (#855, #856). The rules live in the pure `backlog-totals.mjs`; `tests/plugin/backlog-totals.test.mjs` covers both. Blocks with a `PreToolUse` deny (`permissionDecision: "deny"`) whose reason gives each declared value next to the recomputed one. Checks: summary totals against the items, epic points and membership, sprints numbered from 1 and agreeing with each item's own `sprint`, and priority drift against the project's latest REQ document (a MoSCoW requirement needs a backlog item at its priority or higher, or a `priority_change` reason on its `traceability` row). Only the JSON is checked, because the Markdown's labels are translated when a backlog is written in another language; the command copies the Markdown's totals from the JSON. Fails soft: an unreadable REQ skips the priority check, and a fault in the rules never blocks a write.
- `validate-wardley-math.mjs` — Wardley Map artefact validation (PreToolUse:Write, scoped to `Write(/projects/**/wardley-maps/**)`). Recognises both ` ```wardley ` and ` ```owm ` fence aliases. Blocks with a `PreToolUse` deny (`permissionDecision: "deny"`) so the model self-corrects. Checks:
  - **Stage / evolution alignment** of Component Inventory table rows
  - **Coordinate range `[0.00, 1.00]`** for both Component Inventory rows and OWM declarations
  - **OWM ↔ Component Inventory cross-reference** — coords must agree
  - **Dangling OWM references** — `evolve` / `pipeline` / edges must target a `component` / `anchor` / `note` / `submap` / `market` declared earlier in the same block
  - **Annotation index reuse** — each `annotation N [...]` ID must be unique
  - **Pipeline range** — `pipeline NAME [v1, v2]` endpoints in `[0.00, 1.00]` and `v1 < v2`
  - **OWM style whitelist** — `style` must be one of `wardley`, `colour`, `plain`, `handwritten`, `dark`
  - **Mermaid `wardley-beta` bare-digit tokens** — Wardley-template-specific check; general Mermaid validation belongs to issue #435 (sibling validator)
  - **Component provenance** — for every Component Inventory table that carries a `Source` column, the cell must resolve to something that exists: a citation ID the map declares in its own Citations table, an artefact document ID (with or without its version) or doc-type code held anywhere under `projects/` — hyphenated types such as `SECD-MOD` included — an external Doc ID from the map's Document Register, or the literal `Assumption`. A Source naming a document that is not there is a fabricated provenance, and a Citations or Register row naming an ARC document is held to the same test
  - **Value-chain visibility join** — a row sourced to a WVCH artefact must name a component that value chain contains, and carry its visibility (2dp, tolerance 0.005). The join is against the value chain the row cites (a project may hold several); a bare `WVCH` source means the project's own current one, highest sequence then highest version. The value chain owns visibility; the map owns evolution
- `version-check.mjs` — warn on Claude Code / plugin version drift; also persists the detected client version to `.arckit/memory/.cc-version` so the Stop-hook nudge can version-gate (see "End-of-Turn Nudge" above)
- `session-nudge.mjs` — pure rule engine (`selectNudge`) for the end-of-turn nudge; no side effects, imported by `session-learner.mjs`
- `notify-stale-artifacts.mjs` — opt-in SessionStart desktop notification when `detect-stale-artifacts.sh` reports overdue artefacts. Gated on the `desktop_notifications` userConfig field equalling `"true"`, read from the `CLAUDE_PLUGIN_OPTION_DESKTOP_NOTIFICATIONS` env var that Claude Code exports to plugin subprocesses. The env-var path degrades cleanly to `undefined` when the field is unset; the earlier `${user_config.desktop_notifications}` argv substitution raised `plugin option "desktop_notifications" isnt set` on fresh installs and aborted the hook before it could run. Emits a `terminalSequence` (Claude Code v2.1.141+) stacking OSC 9 (iTerm2 / Windows Terminal / WezTerm / ConEmu) and OSC 777 (urxvt / Ghostty / Warp) notification escapes — terminals silently ignore unsupported codes per the documented allowlist. Complements the existing `stale-artifact-scan` background monitor; the monitor still streams per-line in-session notifications.

### Wardley provenance rules

`wardley-provenance.mjs` holds the last two checks as pure functions —
`parseInventoryRows`, `parseValueChainInventory`, `parseCitations`,
`parseRegisterDocIds`, `resolveSource`, `checkProvenance` — with no `fs` and no
`process`. `validate-wardley-math.mjs` walks the project directory, reads the
value chain, and calls in; `tests/plugin/wardley-provenance.test.mjs` calls the
same functions directly and then exercises the whole hook over a temporary
project. Same split as `session-nudge.mjs` / `session-learner.mjs`, for the same
reason: the rules are testable without a Claude Code session.

Both rules are **claim-scoped**, which is what keeps them free of false
positives and is worth preserving in any change:

- A Component Inventory table with **no `Source` column** is not
  provenance-checked. Maps written before the column existed keep working, and
  the column's presence is a Tier 2 rule (see `../docs/ENFORCEMENT.md`).
- Visibility is joined **only for rows that name the value chain**. A map
  deliberately anchored on a different user need than the WVCH artefact is
  never blocked for placing a shared component differently.

The filesystem work is scoped and fail-soft, in that order of importance:

- It runs only when the map has at least one Source-bearing inventory row, so
  a WVCH/WGAM/WCLM write and a pre-column map do no I/O at all.
- It indexes every artefact under the repository's `projects/` root (the
  nearest ancestor directory of that name), three levels deep, skipping
  `external/`, `vendors/` and `policies/`, which hold reference material rather
  than artefacts and can be large. The walk uses an accumulator, never a
  recursive spread, so a big tree cannot overflow the stack.
- Every read sits inside one `try/catch`, so a fault here can never take the
  five math checks down with it.
- A `projects/` root that cannot be read is treated as *unknown*, not empty:
  the provenance checks are skipped. An empty index would report every real
  artefact as fabricated and steer the model to relabel it `Assumption`, which
  is the failure the rule exists to prevent.

The pattern is borrowed from Anthropic's `commerce-agents` example, where a cart
write accepts only product ids a tool returned in the session
(`shopping-agent/core/shopping_agent/gates.py`) and the model picks the product
card while the server fills in the price
(`commerce-common/commerce_common/presentation.py`). Here the model picks the
components and the value chain fills in the visibility.

## Vendored Wardley tidy engine

`tidy-wardley-labels.mjs` imports two vendored modules that sit next to it in
this directory — they are not registered hooks, just supporting code:

- `wardley-tidy.mjs` — the wardley-beta label tidier (`tidyMap` /
  `tidyToFixpoint`). Vendored verbatim from
  [`tractorjuice/wardley-maps-mermaid`](https://github.com/tractorjuice/wardley-maps-mermaid)
  `tools/tidy.mjs`.
- `wardley-label-placement.mjs` — the pure placement engine, itself compiled
  from mermaid's `wardleyLabelPlacement.ts`
  ([`mermaid-js/mermaid`](https://github.com/mermaid-js/mermaid), MIT). Vendored
  from the same repo's `tools/vendor/`.

Both are pinned to upstream commit `9abfec6adb842266bb13c12105ab8f260397084a`.
Local modifications: the `.js` placement module is renamed `.mjs` (arc-kit's
root `package.json` has no `"type": "module"`), and `wardley-tidy.mjs`'s import
is rewritten to match. No other changes — do not hand-edit; re-sync instead.

**Re-sync:** copy `tools/tidy.mjs` + `tools/vendor/wardleyLabelPlacement.js`
from upstream, apply the two rename/import edits above, update the pinned
commit here, and run `node --test tests/plugin/wardley-tidy.test.mjs`.

## OWM label tidier (`owm-tidy.mjs`)

`owm-tidy.mjs` is the sibling of `wardley-tidy.mjs` for the canonical
` ```wardley ` (OnlineWardleyMaps) block. It reuses the same
`wardley-label-placement.mjs` engine but swaps the projection layer for the
OnlineWardleyMaps renderer geometry — recovered from
[`tractorjuice/onlinewardleymaps`](https://github.com/tractorjuice/onlinewardleymaps)
(`PositionCalculator.js`, `constants/defaults.js`, `constants/mapstyles.js`,
`ComponentText.js`). It exports `tidyOwm`, `tidyOwmToFixpoint` and
`tidyMarkdown`, and runs as a CLI.

Unlike the mermaid block, the OWM block is **not** tidied by a hook: it is the
author-edited source of truth and OWM is an interactive drag editor, so tidying
it is opt-in via `/arckit:wardley --tidy-owm`. The OWM canvas is also
window-responsive (no fixed size), so the tidier projects against the
documented `500x600` default — the conservative, smallest-realistic canvas.

Tests: `node --test tests/plugin/owm-tidy.test.mjs`.
