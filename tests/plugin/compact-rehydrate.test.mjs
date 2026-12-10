#!/usr/bin/env node
/**
 * The project context comes back after compaction (#1201).
 *
 * A PostCompact hook can't add context in Claude Code: it has no decision
 * control, its stdout doesn't reach Claude, and Claude Code rejects a
 * hookSpecificOutput that names PostCompact. Claude Code runs SessionStart
 * again after compaction with source "compact", so postcompact-rehydrate.mjs
 * runs there, on the `compact` matcher.
 *
 * Run with: node --test tests/plugin/compact-rehydrate.test.mjs
 */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const PLUGIN = fileURLToPath(new URL('../../plugins/arckit-claude/', import.meta.url));
const HOOK = join(PLUGIN, 'hooks', 'postcompact-rehydrate.mjs');
const hooks = JSON.parse(readFileSync(join(PLUGIN, 'hooks', 'hooks.json'), 'utf8')).hooks;

function run(input) {
  const result = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

function withRepo(fn) {
  const root = mkdtempSync(join(tmpdir(), 'arckit-compact-'));
  try {
    const project = join(root, 'projects', '001-payments');
    mkdirSync(project, { recursive: true });
    writeFileSync(join(project, 'ARC-001-REQ-v1.0.md'), '# Requirements\n');
    fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test('hooks.json registers no PostCompact hook', () => {
  assert.equal(hooks.PostCompact, undefined);
});

test('hooks.json runs the rehydrate hook on SessionStart after compaction only', () => {
  const entries = hooks.SessionStart.filter((entry) =>
    entry.hooks.some((hook) => (hook.args || []).some((arg) => arg.endsWith('/hooks/postcompact-rehydrate.mjs'))));
  assert.equal(entries.length, 1);
  assert.equal(entries[0].matcher, 'compact');
});

test('after compaction the hook adds the project context as a SessionStart hook', () => {
  withRepo((root) => {
    const out = run({ cwd: root, hook_event_name: 'SessionStart', source: 'compact' });
    assert.equal(out.hookSpecificOutput.hookEventName, 'SessionStart');
    assert.match(out.hookSpecificOutput.additionalContext, /001-payments/);
    assert.match(out.hookSpecificOutput.additionalContext, /ARC-001-REQ-v1\.0\.md/);
  });
});

test('on any other SessionStart the hook adds nothing, even if the matcher is ignored', () => {
  withRepo((root) => {
    for (const source of ['startup', 'resume', 'clear', 'fork', undefined]) {
      assert.deepEqual(run({ cwd: root, hook_event_name: 'SessionStart', source }), {}, String(source));
    }
    assert.deepEqual(run({ cwd: root, source: 'startup' }), {});
  });
});

test("Kimi's PostCompact event is answered under its own name", () => {
  withRepo((root) => {
    const out = run({ cwd: root, hook_event_name: 'PostCompact' });
    assert.equal(out.hookSpecificOutput.hookEventName, 'PostCompact');
    assert.match(out.hookSpecificOutput.additionalContext, /001-payments/);
  });
});

test('an input with no event name and no source is taken as a compaction event', () => {
  withRepo((root) => {
    const out = run({ cwd: root });
    assert.equal(out.hookSpecificOutput.hookEventName, 'PostCompact');
    assert.match(out.hookSpecificOutput.additionalContext, /001-payments/);
  });
});

test('a repository with no projects folder gets nothing', () => {
  const root = mkdtempSync(join(tmpdir(), 'arckit-compact-empty-'));
  try {
    assert.deepEqual(run({ cwd: root, hook_event_name: 'SessionStart', source: 'compact' }), {});
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
