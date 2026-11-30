#!/usr/bin/env node
/**
 * Runs ArcKit's Claude Code hooks inside Google Antigravity.
 *
 * Antigravity calls a hook with its own JSON on stdin and expects its own JSON
 * on stdout. ArcKit's gates are written for Claude Code's shapes. This adapter
 * sits between the two so the gates ship unchanged:
 *
 *     node ./hooks/agy-hook.mjs pre  validate-arc-filename file-protection ...
 *     node ./hooks/agy-hook.mjs post update-manifest
 *
 * Antigravity runs a plugin's hook commands with the plugin root as the
 * working directory, so the hook files are found beside this one.
 *
 * In (Antigravity):   { toolCall: { name, args }, workspacePaths, cwd, conversationId, ... }
 * Out, `pre`:         { decision: "allow" } or { decision: "deny", reason }
 * Out, `post`:        {}
 *
 * The IDE and the CLI name their file tools differently, and both are read:
 *
 *     IDE  write_to_file               { TargetFile, CodeContent }
 *          replace_file_content        { TargetFile, TargetContent, ReplacementContent }
 *          multi_replace_file_content  { TargetFile, ReplacementChunks: [{ TargetContent, ReplacementContent }] }
 *     CLI  write_file                  { Path, Content }
 *          edit_file                   { Path, Target, Replacement }
 *
 * A gate's block is read in both of Claude Code's forms: the PreToolUse one,
 * hookSpecificOutput.permissionDecision "deny", and the older top-level
 * decision "block".
 *
 * A `pre` run stops at the first gate that blocks. Antigravity ignores a hook
 * that exits non-zero, so this script always exits 0 and says what it decided
 * on stdout. A gate that crashes or times out while the file being written is
 * an ARC-* artefact is reported as a deny: on ArcKit's own artefacts a check
 * that could not run must not read as a pass.
 */

import { spawnSync } from 'node:child_process';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = resolve(HERE, '..');
// Antigravity gives the whole hook 30 seconds before a write and 15 after
// (hooks.json). Each gate gets a share, so this script can always answer
// before it is stopped: stopped mid-run it would print nothing, and a write
// with no answer goes ahead.
const BUDGET_MS = { pre: 24000, post: 10000 };

/** The real path of a file or folder, or of its nearest parent that exists. */
export function canonical(p) {
  let head = resolve(p);
  const tail = [];
  for (;;) {
    try {
      return join(realpathSync(head), ...tail.reverse());
    } catch {
      const parent = dirname(head);
      if (parent === head) return resolve(p);
      tail.push(basename(head));
      head = parent;
    }
  }
}

function isDirectory(p) {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Antigravity's file-writing tools, as the Claude Code tool each one stands for.
 * The first three are the IDE's; `write_file` and `edit_file` are the CLI's.
 */
const TOOL_MAP = {
  write_to_file: 'Write',
  replace_file_content: 'Edit',
  multi_replace_file_content: 'Edit',
  write_file: 'Write',
  edit_file: 'Edit',
};
const CLI_TOOLS = new Set(['write_file', 'edit_file']);

const asString = (v) => (typeof v === 'string' ? v : '');

/** The distinct non-empty strings among these values, in order. */
function distinct(...values) {
  return [...new Set(values.map(asString).filter(Boolean))];
}

function out(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
  process.exit(0);
}

/** Build the input a Claude Code hook expects from an Antigravity payload. */
export function toClaudeInput(payload, eventName) {
  const call = (payload && payload.toolCall) || {};
  const args = call.args && typeof call.args === 'object' ? call.args : {};
  const tool = TOOL_MAP[call.name];
  // The IDE names the file TargetFile and the CLI names it Path. A call that
  // gives both, with different values, is stopped: the gates could check one
  // file while the tool writes the other.
  const targets = distinct(args.TargetFile, args.Path);
  if (!tool || targets.length === 0) return null;
  if (targets.length > 1) return { ambiguous: targets };
  const target = targets[0];

  // Real paths throughout: a workspace given as /tmp/x and a file given as
  // /private/tmp/x/... are the same place, and the gates compare paths as text.
  // The agent's working directory comes after the workspaces.
  const listed = Array.isArray(payload.workspacePaths) ? payload.workspacePaths : [];
  const agentCwd = typeof payload.cwd === 'string' && isAbsolute(payload.cwd) ? payload.cwd : '';
  const workspaces = [...new Set([...listed, agentCwd]
    .filter((p) => typeof p === 'string' && p && isDirectory(p))
    .map(canonical))];
  // A relative path must be read from the folder the tool itself reads it
  // from, or the gates check one file while another is written. The CLI reads
  // its Path from the agent's working directory; the IDE's TargetFile is read
  // from the first workspace, as before.
  const base = CLI_TOOLS.has(call.name)
    ? agentCwd || workspaces[0] || process.cwd()
    : workspaces[0] || process.cwd();
  const filePath = canonical(isAbsolute(target) ? target : resolve(base, target));
  // The workspace the file is in, or the first one, or the nearest folder above the file that exists.
  let cwd = workspaces.find((w) => filePath.startsWith(w + '/')) || workspaces[0] || dirname(filePath);
  while (!isDirectory(cwd) && dirname(cwd) !== cwd) cwd = dirname(cwd);

  const toolInput = { file_path: filePath };
  if (tool === 'Write') {
    // CodeContent (IDE) or Content (CLI). Both, if a call gives both, so the
    // secret check reads everything that could be written.
    toolInput.content = distinct(args.CodeContent, args.Content).join('\n');
  } else if (call.name === 'replace_file_content') {
    toolInput.old_string = asString(args.TargetContent);
    toolInput.new_string = asString(args.ReplacementContent);
  } else if (call.name === 'edit_file') {
    toolInput.old_string = asString(args.Target);
    toolInput.new_string = asString(args.Replacement);
  } else {
    const chunks = Array.isArray(args.ReplacementChunks) ? args.ReplacementChunks : [];
    toolInput.old_string = chunks.map((c) => (c && c.TargetContent) || '').join('\n');
    toolInput.new_string = chunks.map((c) => (c && c.ReplacementContent) || '').join('\n');
  }

  return {
    hook_event_name: eventName,
    tool_name: tool,
    tool_input: toolInput,
    cwd,
    session_id: typeof payload.conversationId === 'string' ? payload.conversationId : '',
  };
}

/** Read a Claude Code hook's verdict from what it printed. */
export function readVerdict(stdout) {
  const text = (stdout || '').trim();
  if (!text) return { blocked: false };
  let data;
  try {
    data = JSON.parse(text.split('\n').filter(Boolean).pop());
  } catch {
    return { blocked: false, unparsed: true };
  }
  const specific = (data && data.hookSpecificOutput) || {};
  if (data && (data.decision === 'block' || specific.permissionDecision === 'deny')) {
    return { blocked: true, reason: data.reason || specific.permissionDecisionReason || 'Blocked by an ArcKit check.' };
  }
  return { blocked: false };
}

function runHook(name, input, timeoutMs) {
  if (!/^[a-z0-9-]+$/.test(name)) return { status: 1, stdout: '', error: 'bad hook name' };
  const res = spawnSync(process.execPath, [join(HERE, `${name}.mjs`)], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    timeout: timeoutMs,
    cwd: input.cwd,
    env: { ...process.env, CLAUDE_PLUGIN_ROOT: PLUGIN_ROOT, CLAUDE_PROJECT_DIR: input.cwd },
  });
  return { status: res.status, stdout: res.stdout || '', error: res.error ? String(res.error.message || res.error) : '' };
}

function main() {
  const [mode, ...hooks] = process.argv.slice(2);
  const pass = mode === 'pre' ? { decision: 'allow' } : {};

  let payload;
  try {
    payload = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    out(pass);
  }
  const input = toClaudeInput(payload, mode === 'pre' ? 'PreToolUse' : 'PostToolUse');
  if (!input) out(pass);
  if (input.ambiguous) {
    if (mode !== 'pre') out(pass);
    out({
      decision: 'deny',
      reason: `ArcKit: this call names two files (${input.ambiguous.join(' and ')}), so its checks can't tell which one is written. Name one file and retry.`,
    });
  }

  const isArtefact = basename(input.tool_input.file_path).startsWith('ARC-');

  const perGate = Math.floor((BUDGET_MS[mode] || BUDGET_MS.post) / Math.max(hooks.length, 1));
  for (const name of hooks) {
    const res = runHook(name, input, perGate);
    if (mode !== 'pre') continue;
    if (res.status !== 0) {
      if (isArtefact) {
        out({
          decision: 'deny',
          reason: `ArcKit: the ${name} check could not run (${res.error || 'exit ' + res.status}), so this write to an ARC artefact was stopped. Retry; if it happens again, check that Node.js 18 or later is installed.`,
        });
      }
      continue;
    }
    const verdict = readVerdict(res.stdout);
    // The gates' messages name the assistant they were written for.
    if (verdict.blocked) out({ decision: 'deny', reason: String(verdict.reason).replaceAll('Claude Code', 'Antigravity') });
  }
  out(pass);
}

// Run only when Node was asked to run this file, so tests can import it.
// Real paths on both sides: through a linked plugin folder a plain comparison is false,
// and the script would print nothing, which Antigravity reads as no objection.
if (process.argv[1] && canonical(process.argv[1]) === canonical(fileURLToPath(import.meta.url))) main();
