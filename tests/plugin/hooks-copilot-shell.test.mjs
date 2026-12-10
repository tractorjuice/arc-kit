/**
 * Every hook also runs in GitHub Copilot (#1197).
 *
 * Copilot loads a Claude plugin's hooks.json, but it reads `args` only beside
 * its own `exec` key, and only in Copilot CLI. For an entry with `command` and
 * `args` it copies `command` to its `bash` and `powershell` fields and runs
 * that, so it ran bare `node`, which read the hook's JSON input as a script and
 * failed. Copilot treats a failed preToolUse command hook as a deny, so every
 * tool call was refused.
 *
 * Copilot's own `bash` and `powershell` fields take precedence over `command`
 * on their platforms (https://docs.github.com/en/copilot/reference/hooks-reference),
 * and from Copilot CLI 1.0.26 plugin hooks get CLAUDE_PLUGIN_ROOT as an
 * environment variable. So each entry carries both, naming the same script as
 * its `args`, while Claude Code keeps running `command` and `args` as before.
 * No entry carries `exec`: Copilot's docs say not to combine it with `command`.
 *
 * NOTE the filename: CI runs `tests/plugin/*.test.mjs`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, '../..');
const PLUGIN = resolve(REPO, 'plugins/arckit-claude');
const { hooks } = JSON.parse(readFileSync(resolve(PLUGIN, 'hooks/hooks.json'), 'utf8'));
const all = Object.entries(hooks).flatMap(([event, groups]) =>
  groups.flatMap((g) => g.hooks.map((h) => ({ event, matcher: g.matcher, ...h }))));
const ROOT = '${CLAUDE_PLUGIN_ROOT}/';
const relative = (h) => h.args[0].slice(ROOT.length);

test('every hook names its script for Copilot in bash and PowerShell', () => {
  assert.ok(all.length > 0);
  for (const h of all) {
    const where = `${h.event} ${h.matcher || ''} ${h.args?.[0]}`;
    assert.equal(h.command, 'node', where);
    assert.equal(h.args.length, 1, where);
    assert.ok(h.args[0].startsWith(ROOT), where);
    assert.ok(existsSync(resolve(PLUGIN, relative(h))), where);
    assert.equal(h.bash, `node "$CLAUDE_PLUGIN_ROOT/${relative(h)}"`, where);
    assert.equal(h.powershell, `node "$env:CLAUDE_PLUGIN_ROOT/${relative(h)}"`, where);
    assert.equal(h.exec, undefined, where);
  }
});

test('the bash form starts the hook from a plugin folder with a space in its path', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'arckit copilot ')), 'arckit plugin');
  symlinkSync(PLUGIN, dir);
  const h = all.find((x) => x.event === 'PreToolUse' && relative(x) === 'hooks/supplier-isolation.mjs');
  assert.ok(h, 'supplier-isolation runs before Bash');
  const input = JSON.stringify({
    hook_event_name: 'PreToolUse', session_id: 'copilot-test', cwd: tmpdir(),
    tool_name: 'bash', tool_input: { command: 'git status --short' },
  });
  const r = spawnSync('bash', ['-c', h.bash], {
    input, encoding: 'utf8', cwd: tmpdir(),
    env: { ...process.env, CLAUDE_PLUGIN_ROOT: dir },
  });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stderr, /SyntaxError|Cannot find module/);
});
