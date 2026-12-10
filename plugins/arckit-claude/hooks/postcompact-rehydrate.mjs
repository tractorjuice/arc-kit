#!/usr/bin/env node
/**
 * ArcKit Compaction Hook — Project Context Re-Injection
 *
 * Runs after /compact or auto-compaction. Re-injects the same project
 * context the UserPromptSubmit hook produces, so the summary doesn't
 * drop the active project, artifact inventory, external policies, or
 * governance state.
 *
 * Why: `keep-coding-instructions: true` (v2.1.94) preserves the static
 * command body across compaction, but dynamic project state (which
 * projects/ exist, which ARC-* artifacts each contains, which external
 * documents are cited, which global policies apply) is filesystem-derived
 * and would otherwise be lost in the summary until the user types the
 * next /arckit: prompt.
 *
 * In Claude Code this runs on SessionStart with the `compact` matcher,
 * not on PostCompact. Claude Code runs SessionStart again after every
 * compaction, with `source: "compact"`, and a SessionStart hook can add
 * context. A PostCompact hook can't: it has no decision control, its
 * stdout doesn't reach Claude, and Claude Code rejects a
 * `hookSpecificOutput` naming PostCompact (#1201). So on SessionStart the
 * hook acts only when `source` is `compact`, in case a host ignores the
 * matcher. Kimi Code CLI still wires it to its own PostCompact event,
 * and its adapter passes `additionalContext` on whatever the event is
 * called, so any other event is answered under its own name.
 *
 * Reuses `buildProjectContext` from project-context-builder.mjs — same
 * builder as `arckit-context.mjs` and `inject-agent-context.mjs`. No
 * new marker-file convention; the filesystem is the source of truth.
 *
 * The builder keeps the context under Claude Code's 10,000-character
 * limit. Over it, Claude Code would pass Claude only a file path and a
 * 2,000-character preview, so this hook would do nothing in exactly the
 * large repositories it exists for.
 *
 * Hook Type:  SessionStart, matcher `compact` (Kimi: PostCompact)
 * Input:      JSON hook input: cwd, hook_event_name, source. With
 *             neither event name nor source, it is taken as Kimi's
 *             PostCompact.
 * Output:     JSON with hookSpecificOutput.additionalContext when a
 *             projects/ directory exists; empty object otherwise, and on
 *             a SessionStart whose source isn't `compact`.
 *
 * No process.exit() after writing: on macOS a pipe takes about 8 KB at
 * once, and exiting straight after console.log drops the rest, leaving
 * Claude Code half a JSON object.
 */

import { findRepoRoot, parseHookInput } from './hook-utils.mjs';
import { buildProjectContext } from './project-context-builder.mjs';
import { findConfigRoot } from './repo-config.mjs';

const data = parseHookInput();
// Claude Code's SessionStart always carries a source. An input with neither
// an event name nor a source can only be a host's own compaction event.
const event = data.hook_event_name || (data.source ? 'SessionStart' : 'PostCompact');
const afterCompaction = event !== 'SessionStart' || data.source === 'compact';
const cwd = data.cwd || process.cwd();
const repoRoot = afterCompaction ? findRepoRoot(cwd) || findConfigRoot(cwd) : null;
const contextText = repoRoot ? buildProjectContext(repoRoot) : null;

console.log(JSON.stringify(contextText
  ? { hookSpecificOutput: { hookEventName: event, additionalContext: contextText } }
  : {}));
