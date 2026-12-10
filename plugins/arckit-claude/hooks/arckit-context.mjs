#!/usr/bin/env node
/**
 * ArcKit UserPromptSubmit Hook
 *
 * Pre-computes project context when any /arckit: or /arckit-<overlay>: command
 * is run.
 * Injects project inventory, artifact lists, external documents, and the
 * resolved Document Control options (`.arckit/config.json` overriding the
 * user-level plugin option) via additionalContext so commands don't need
 * to discover this themselves.
 *
 * Hook Type: UserPromptSubmit
 * Input (stdin): JSON with prompt, cwd, etc.
 * Output (stdout): JSON with additionalContext containing project context
 *
 * Note: this hook only fires on actual user prompts. When the LLM
 * dispatches an arckit-* subagent via the Agent tool (or invokes a
 * skill), UserPromptSubmit does not fire — see inject-agent-context.mjs
 * (SubagentStart) and skill-options.mjs (PostToolUse on the Skill tool).
 */

import { parseHookInput } from './hook-utils.mjs';
import { buildHookContext } from './project-context-builder.mjs';
import { omittedOptionsFor } from './repo-config.mjs';

const data = parseHookInput();

const userPrompt = data.prompt || '';

// Only run for ArcKit commands: /arckit: and the overlays' /arckit-<name>:
if (!/^\/arckit(-[a-z0-9-]+)?:/.test(userPrompt)) process.exit(0);

// Commands that don't need project context
const cmdMatch = userPrompt.match(/^\/arckit:([a-z_-]*)/);
if (cmdMatch) {
  const command = cmdMatch[1];
  if (['pages', 'customize', 'create', 'init', 'list', 'trello'].includes(command)) {
    process.exit(0);
  }
}

const cwd = data.cwd || process.cwd();
const contextText = buildHookContext(cwd, { omit: omittedOptionsFor(userPrompt) });
if (!contextText) process.exit(0);

const output = {
  hookSpecificOutput: {
    hookEventName: 'UserPromptSubmit',
    additionalContext: contextText,
  },
};
console.log(JSON.stringify(output));
