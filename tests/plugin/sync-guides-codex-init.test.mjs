#!/usr/bin/env node
/**
 * $arckit-pages in a project set up with `arckit init --ai codex` (#1269, item 13).
 *
 * `arckit init --ai codex` copies the Codex hooks to `.codex/hooks/` and the
 * guides to the repository's `docs/guides/`, and nothing to `.codex/docs/`. The
 * hook looked for its guides only beside itself, in `.codex/docs/guides`, so
 * every such project was told to reinstall a plugin it doesn't have. It now
 * falls back to the repository's `docs/guides/`, and says whether the folder is
 * missing or empty.
 *
 * The layout below is what init writes (src/arckit_cli/__init__.py): every
 * hook file but hooks.json in `.codex/hooks/`, the hook config in
 * `.codex/config/`, the templates in `.arckit/templates/` and, unless
 * `--minimal`, the guides in `docs/guides/`.
 */

import {
  mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync,
  readdirSync, copyFileSync, cpSync, realpathSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';

const REPO = resolve(import.meta.dirname, '../..');
const CLAUDE_ROOT = join(REPO, 'plugins/arckit-claude');
const CODEX_HOOKS = join(REPO, 'extensions/arckit-codex/hooks');

function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
}

/** A project as `arckit init --ai codex` leaves it. `guides` is 'full', 'empty' or 'none'. */
function withScaffold(guides, fn) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-codex-init-')));
  try {
    mkdirSync(join(dir, '.codex/hooks'), { recursive: true });
    for (const f of readdirSync(CODEX_HOOKS)) {
      if (f !== 'hooks.json') copyFileSync(join(CODEX_HOOKS, f), join(dir, '.codex/hooks', f));
    }
    cpSync(join(CLAUDE_ROOT, 'config'), join(dir, '.codex/config'), { recursive: true });
    mkdirSync(join(dir, '.arckit/templates'), { recursive: true });
    copyFileSync(join(CLAUDE_ROOT, 'templates/pages-template.html'), join(dir, '.arckit/templates/pages-template.html'));
    if (guides === 'full') cpSync(join(CLAUDE_ROOT, 'docs/guides'), join(dir, 'docs/guides'), { recursive: true });
    if (guides === 'empty') mkdirSync(join(dir, 'docs/guides'), { recursive: true });
    mkdirSync(join(dir, 'projects/001-demo'), { recursive: true });
    writeFileSync(join(dir, 'projects/001-demo/ARC-001-REQ-v1.0.md'), '# Requirements\n');
    git(dir, 'init', '-q');
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function runPages(dir, script = join(dir, '.codex/hooks/sync-guides.mjs'), env = {}) {
  const childEnv = { ...process.env };
  delete childEnv.CLAUDE_PLUGIN_ROOT;
  delete childEnv.CODEX_PLUGIN_ROOT;
  Object.assign(childEnv, env);
  const r = spawnSync('node', [script], {
    cwd: dir,
    input: JSON.stringify({ prompt: '$arckit-pages', cwd: dir }),
    encoding: 'utf8',
    env: childEnv,
    timeout: 60000,
  });
  assert.equal(r.status, 0, `hook failed: ${r.stderr}`);
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : '';
}

test('a project set up by arckit init builds its site from docs/guides/', () => {
  withScaffold('full', (dir) => {
    const context = runPages(dir);
    assert.doesNotMatch(context, /nothing written/);
    assert.ok(existsSync(join(dir, 'docs/index.html')), 'docs/index.html must be written');
    const manifest = JSON.parse(readFileSync(join(dir, 'docs/manifest.json'), 'utf8'));
    assert.ok(manifest.guides.length > 50, `expected the ArcKit guides, got ${manifest.guides.length}`);
  });
});

test('with no guides folder, Pages says it is missing and how to put it back', () => {
  withScaffold('none', (dir) => {
    const context = runPages(dir);
    assert.match(context, /nothing written/);
    assert.match(context, /no guides folder/i);
    assert.match(context, /docs\/guides/);
    assert.match(context, /arckit init --here --ai codex/);
    assert.doesNotMatch(context, /empty/i);
    assert.equal(existsSync(join(dir, 'docs/index.html')), false);
  });
});

test('with an empty guides folder, Pages says it is empty', () => {
  withScaffold('empty', (dir) => {
    const context = runPages(dir);
    assert.match(context, /nothing written/);
    assert.match(context, /`docs\/guides\/` is empty/);
    assert.match(context, /arckit init --here --ai codex/);
    assert.equal(existsSync(join(dir, 'docs/index.html')), false);
  });
});

test("the plugin's own guides folder, when empty, is reported as empty", () => {
  withScaffold('full', (dir) => {
    const root = join(dir, 'plugin-root');
    mkdirSync(join(root, 'docs/guides'), { recursive: true });
    cpSync(join(dir, '.codex/hooks'), join(root, 'hooks'), { recursive: true });
    cpSync(join(dir, '.codex/config'), join(root, 'config'), { recursive: true });
    const context = runPages(dir, join(root, 'hooks/sync-guides.mjs'), { CODEX_PLUGIN_ROOT: root });
    assert.match(context, /nothing written/);
    assert.match(context, /plugin's guides folder is empty/);
    assert.match(context, /reinstall the ArcKit plugin/);
  });
});
