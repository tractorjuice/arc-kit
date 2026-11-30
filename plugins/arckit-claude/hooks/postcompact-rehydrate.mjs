#!/usr/bin/env node
/**
 * ArcKit PostCompact Hook — Project Context Re-Injection
 *
 * Fires after /compact or auto-compaction. Re-injects the same project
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
 * Reuses `buildProjectContext` from project-context-builder.mjs — same
 * builder as `arckit-context.mjs` and `inject-agent-context.mjs`. No
 * new marker-file convention; the filesystem is the source of truth.
 *
 * The builder keeps the context under Claude Code's 10,000-character
 * limit. Over it, Claude Code would pass Claude only a file path and a
 * 2,000-character preview, so this hook would do nothing in exactly the
 * large repositories it exists for.
 *
 * Hook Type:  PostCompact (Claude Code v2.1.76+; current ArcKit floor v2.1.319)
 * Input:      JSON hook input (no fields used)
 * Output:     JSON with hookSpecificOutput.additionalContext when a
 *             projects/ directory exists; empty object otherwise.
 *
 * No process.exit() after writing: on macOS a pipe takes about 8 KB at
 * once, and exiting straight after console.log drops the rest, leaving
 * Claude Code half a JSON object.
 */

import { findRepoRoot, parseHookInput } from './hook-utils.mjs';
import { buildProjectContext } from './project-context-builder.mjs';

const data = parseHookInput();
const cwd = data.cwd || process.cwd();
const repoRoot = findRepoRoot(cwd);
const contextText = repoRoot ? buildProjectContext(repoRoot) : null;

console.log(JSON.stringify(contextText
  ? { hookSpecificOutput: { hookEventName: 'PostCompact', additionalContext: contextText } }
  : {}));
