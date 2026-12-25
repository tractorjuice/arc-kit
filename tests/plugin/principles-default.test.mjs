#!/usr/bin/env node
/**
 * The document the Pages site opens first (#1255).
 *
 * Both manifest writers picked the first global entry whose ID contained
 * `PRIN`, so a principles compliance assessment (PRIN-COMP) could become the
 * default, and with PRIN v1.0 and v2.0 the full scan opened v1.0. The default
 * is now the newest PRIN version by number (v1.10 is newer than v1.9), never
 * PRIN-COMP, chosen by one helper, markDefaultPrinciples() in hook-utils.mjs,
 * which the Codex copy of hook-utils.mjs repeats.
 *
 * Covered: the helper in both copies, the full scan (sync-guides.mjs, Claude
 * and Codex) and the incremental update on a write (update-manifest.mjs, and
 * the Codex hook's PostToolUse). The Gemini hook and create-project's
 * prerequisite are in test_principles_prerequisite.py.
 */

import {
  mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, readdirSync,
  copyFileSync, symlinkSync, realpathSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { devNull, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import * as claudeUtils from '../../plugins/arckit-claude/hooks/hook-utils.mjs';

const REPO = resolve(import.meta.dirname, '../..');
const CLAUDE_ROOT = join(REPO, 'plugins/arckit-claude');
const CODEX_HOOKS = join(REPO, 'extensions/arckit-codex/hooks');

// As in sync-guides-codex-parity.test.mjs: the Codex hooks with the canonical
// config/, guides and templates, so converter.py needn't have run.
const codexRoot = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-codex-root-')));
mkdirSync(join(codexRoot, 'hooks'));
for (const f of readdirSync(CODEX_HOOKS)) {
  if (f.endsWith('.mjs')) copyFileSync(join(CODEX_HOOKS, f), join(codexRoot, 'hooks', f));
}
mkdirSync(join(codexRoot, 'docs'));
symlinkSync(join(CLAUDE_ROOT, 'config'), join(codexRoot, 'config'));
symlinkSync(join(CLAUDE_ROOT, 'docs/guides'), join(codexRoot, 'docs/guides'));
symlinkSync(join(CLAUDE_ROOT, 'templates'), join(codexRoot, 'templates'));
after(() => rmSync(codexRoot, { recursive: true, force: true }));
// The Codex hook-utils.mjs imports ../config/, which only the temporary root has.
const codexUtils = await import(pathToFileURL(join(codexRoot, 'hooks/hook-utils.mjs')).href);

const HOOKS = {
  claude: {
    scan: [join(CLAUDE_ROOT, 'hooks/sync-guides.mjs')],
    env: { CLAUDE_PLUGIN_ROOT: CLAUDE_ROOT },
    command: '/arckit:pages',
    write: [join(CLAUDE_ROOT, 'hooks/update-manifest.mjs')],
  },
  codex: {
    scan: [join(codexRoot, 'hooks/sync-guides.mjs')],
    env: { CODEX_PLUGIN_ROOT: codexRoot },
    command: '$arckit-pages',
    write: [join(codexRoot, 'hooks/arckit-codex-hook.mjs'), 'PostToolUse'],
  },
};

// Nothing from this machine's Git configuration or an ArcKit session.
function env(hook) {
  const e = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('ARCKIT_')));
  delete e.CLAUDE_PLUGIN_ROOT;
  delete e.CODEX_PLUGIN_ROOT;
  return { ...e, ...hook.env, GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: '1' };
}

const COMP = 'ARC-000-PRIN-COMP-v1.0.md';
const rel = (name) => `projects/000-global/${name}`;

function withRepo(globalFiles, fn) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-prin-default-')));
  try {
    const r = spawnSync('git', ['init', '-q'], { cwd: dir, env: env({ env: {} }) });
    assert.equal(r.status, 0, String(r.stderr));
    mkdirSync(join(dir, 'projects/000-global'), { recursive: true });
    for (const name of globalFiles) writeFileSync(join(dir, 'projects/000-global', name), `# ${name}\n`);
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function fullScan(hook, dir) {
  const r = spawnSync(process.execPath, hook.scan, {
    cwd: dir,
    input: JSON.stringify({ prompt: hook.command, cwd: dir }),
    encoding: 'utf8',
    env: env(hook),
    timeout: 60000,
  });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(readFileSync(join(dir, 'docs/manifest.json'), 'utf8'));
}

function writeOne(hook, dir, name, manifest) {
  mkdirSync(join(dir, 'docs'), { recursive: true });
  writeFileSync(join(dir, 'docs/manifest.json'), JSON.stringify(manifest));
  const file = join(dir, 'projects/000-global', name);
  writeFileSync(file, `# ${name}\n`);
  const r = spawnSync(process.execPath, hook.write, {
    cwd: dir,
    input: JSON.stringify({ hook_event_name: 'PostToolUse', tool_name: 'Write', cwd: dir, tool_input: { file_path: file, content: `# ${name}\n` } }),
    encoding: 'utf8',
    env: env(hook),
    timeout: 60000,
  });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(readFileSync(join(dir, 'docs/manifest.json'), 'utf8'));
}

const entry = (name, extra = {}) => ({ path: rel(name), title: name, documentId: name.replace(/\.md$/, ''), category: 'Architecture', ...extra });
const defaults = (manifest) => manifest.global.filter((e) => e.isDefault).map((e) => e.path);

// ── The helper ──

for (const [label, utils] of [['claude', claudeUtils], ['codex', codexUtils]]) {
  const mark = (entries) => utils.markDefaultPrinciples(entries);
  test(`${label} helper: a compliance assessment is never the default`, () => {
    const entries = [entry(COMP)];
    assert.equal(mark(entries), null);
    assert.deepEqual(entries.filter((e) => e.isDefault), []);
  });

  test(`${label} helper: the newest version by number wins and only it is marked`, () => {
    const entries = [
      entry(COMP, { isDefault: true }),
      entry('ARC-000-PRIN-v1.9.md'),
      entry('ARC-000-PRIN-v1.10.md'),
      entry('ARC-000-PRIN-v1.2.md'),
      { path: rel('ARC-000-PRIN-v1.0.md'), title: 'Legacy entry with no documentId' },
    ];
    assert.equal(mark(entries).path, rel('ARC-000-PRIN-v1.10.md'));
    assert.deepEqual(entries.filter((e) => e.isDefault).map((e) => e.path), [rel('ARC-000-PRIN-v1.10.md')]);
    assert.equal(mark([entry('ARC-000-PRIN-v2.0.md'), entry('ARC-000-PRIN-v10.0.md'), entry('ARC-000-PRIN-v9.9.md')]).path,
      rel('ARC-000-PRIN-v10.0.md'));
  });
}

// ── The full scan and the update on a write ──

for (const [label, hook] of Object.entries(HOOKS)) {
  test(`${label} full scan: a compliance-only global folder has no default`, () => withRepo([COMP], (dir) => {
    const manifest = fullScan(hook, dir);
    assert.equal(manifest.defaultDocument, '');
    assert.deepEqual(defaults(manifest), []);
  }));

  test(`${label} full scan: principles beat the assessment that sorts first`, () => withRepo([COMP, 'ARC-000-PRIN-v1.0.md'], (dir) => {
    const manifest = fullScan(hook, dir);
    assert.equal(manifest.defaultDocument, rel('ARC-000-PRIN-v1.0.md'));
    assert.deepEqual(defaults(manifest), [rel('ARC-000-PRIN-v1.0.md')]);
  }));

  test(`${label} full scan: v1.10 beats v1.9 and v2.0 beats both`, () => {
    withRepo(['ARC-000-PRIN-v1.9.md', 'ARC-000-PRIN-v1.10.md', COMP], (dir) => {
      const manifest = fullScan(hook, dir);
      assert.equal(manifest.defaultDocument, rel('ARC-000-PRIN-v1.10.md'));
      assert.deepEqual(defaults(manifest), [rel('ARC-000-PRIN-v1.10.md')]);
    });
    withRepo(['ARC-000-PRIN-v1.0.md', 'ARC-000-PRIN-v2.0.md'], (dir) => {
      assert.equal(fullScan(hook, dir).defaultDocument, rel('ARC-000-PRIN-v2.0.md'));
    });
  });

  test(`${label} write: an assessment written alone sets no default`, () => withRepo([], (dir) => {
    const manifest = writeOne(hook, dir, COMP, { defaultDocument: '', global: [], projects: [] });
    assert.equal(manifest.defaultDocument, '');
    assert.deepEqual(defaults(manifest), []);
  }));

  test(`${label} write: principles written beside an assessment become the default`, () => withRepo([COMP], (dir) => {
    const manifest = writeOne(hook, dir, 'ARC-000-PRIN-v1.0.md', { defaultDocument: '', global: [entry(COMP)], projects: [] });
    assert.equal(manifest.defaultDocument, rel('ARC-000-PRIN-v1.0.md'));
    assert.deepEqual(defaults(manifest), [rel('ARC-000-PRIN-v1.0.md')]);
  }));

  test(`${label} write: v1.10 replaces v1.9 and an older index's assessment default`, () => withRepo([COMP, 'ARC-000-PRIN-v1.9.md'], (dir) => {
    const stale = {
      defaultDocument: rel(COMP),
      global: [entry(COMP, { isDefault: true }), entry('ARC-000-PRIN-v1.9.md')],
      projects: [],
    };
    const manifest = writeOne(hook, dir, 'ARC-000-PRIN-v1.10.md', stale);
    assert.equal(manifest.defaultDocument, rel('ARC-000-PRIN-v1.10.md'));
    assert.deepEqual(defaults(manifest), [rel('ARC-000-PRIN-v1.10.md')]);
  }));
}
