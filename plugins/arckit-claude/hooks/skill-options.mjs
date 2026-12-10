#!/usr/bin/env node
/**
 * ArcKit PostToolUse Hook (Skill) — resolved Document Control options
 *
 * A command Claude starts through the Skill tool doesn't fire UserPromptSubmit,
 * so it would render with the plugin options even where the repository's
 * `.arckit/config.json` says otherwise. This adds the "Resolved ArcKit options"
 * block when an ArcKit skill is loaded.
 *
 * Hook Type: PostToolUse (matcher: Skill)
 * Input (stdin): { tool_name: "Skill", tool_input: { skill }, cwd }
 * Output (stdout): hookSpecificOutput.additionalContext, or nothing.
 */

import { findRepoRoot, isMainModule, parseHookInput } from './hook-utils.mjs';
import { buildOptionsContext } from './project-context-builder.mjs';
import { findConfigRoot, omittedOptionsFor } from './repo-config.mjs';

/** Decide the hook output for one input. Returns an object to print, or null. */
export function decide(data, env = process.env) {
  if (data.tool_name !== 'Skill') return null;
  const skill = String(data.tool_input?.skill || '');
  if (!/^arckit(-[a-z0-9-]+)?:/.test(skill)) return null;
  const cwd = data.cwd || process.cwd();
  const root = findRepoRoot(cwd) || findConfigRoot(cwd);
  if (!root) return null;
  const additionalContext = buildOptionsContext(root, env, { omit: omittedOptionsFor(skill) });
  if (!additionalContext) return null;
  return { hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext } };
}

if (isMainModule(import.meta.url)) {
  const out = decide(parseHookInput());
  if (out) console.log(JSON.stringify(out));
}
