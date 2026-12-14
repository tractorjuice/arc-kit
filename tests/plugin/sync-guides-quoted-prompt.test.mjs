#!/usr/bin/env node
/**
 * The Pages hook runs only for a real Pages prompt (#1269, item 1).
 *
 * sync-guides.mjs used to treat any prompt containing the command's
 * description line or its heading as a Pages run. A review report quoting both
 * rebuilt the site in that session's repository and copied the guides over
 * its own. Now both hooks accept the raw command, or the expanded command
 * body with its `**User Request**:` line.
 *
 * The Codex hook runs from a temporary plugin root, as in
 * sync-guides-codex-parity.test.mjs. Directory junctions stand in for
 * symlinks, so the suite also runs on Windows without admin rights.
 */

import {
  mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync,
  readdirSync, copyFileSync, symlinkSync, realpathSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import test, { after } from 'node:test';

const REPO = resolve(import.meta.dirname, '../..');
const CLAUDE_ROOT = join(REPO, 'plugins/arckit-claude');
const CODEX_HOOKS = join(REPO, 'extensions/arckit-codex/hooks');
const COMMAND_BODY = readFileSync(join(CLAUDE_ROOT, 'commands/pages.md'), 'utf8').replace('$ARGUMENTS', '');

const codexRoot = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-codex-root-')));
mkdirSync(join(codexRoot, 'hooks'));
for (const f of readdirSync(CODEX_HOOKS)) {
  if (f.endsWith('.mjs')) copyFileSync(join(CODEX_HOOKS, f), join(codexRoot, 'hooks', f));
}
mkdirSync(join(codexRoot, 'docs'));
symlinkSync(join(CLAUDE_ROOT, 'config'), join(codexRoot, 'config'), 'junction');
symlinkSync(join(CLAUDE_ROOT, 'docs/guides'), join(codexRoot, 'docs/guides'), 'junction');
symlinkSync(join(CLAUDE_ROOT, 'templates'), join(codexRoot, 'templates'), 'junction');
after(() => rmSync(codexRoot, { recursive: true, force: true }));

const HOOKS = {
  claude: { script: join(CLAUDE_ROOT, 'hooks/sync-guides.mjs'), env: { CLAUDE_PLUGIN_ROOT: CLAUDE_ROOT }, command: '/arckit:pages' },
  codex: { script: join(codexRoot, 'hooks/sync-guides.mjs'), env: { CODEX_PLUGIN_ROOT: codexRoot }, command: '$arckit-pages' },
};

const QUOTING_REPORT = `Review of the Pages changes.

The command file starts with:

> description: Generate documentation site with governance dashboard, document viewer, and Mermaid diagram support
>
> # ArcKit: Documentation Site Generator

Nothing in this report asks for a rebuild.`;

function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
}

function withRepo(fn) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-pages-prompt-')));
  try {
    git(dir, 'init', '-q');
    git(dir, 'config', 'user.email', 'test@example.invalid');
    git(dir, 'config', 'user.name', 'test');
    mkdirSync(join(dir, 'projects/001-demo'), { recursive: true });
    writeFileSync(join(dir, 'projects/001-demo/ARC-001-REQ-v1.0.md'), '# Requirements\n');
    git(dir, 'add', '-A');
    git(dir, 'commit', '-qm', 'init');
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function runHook(hook, dir, prompt) {
  const env = { ...process.env };
  delete env.CLAUDE_PLUGIN_ROOT;
  delete env.CODEX_PLUGIN_ROOT;
  Object.assign(env, hook.env);
  const r = spawnSync('node', [hook.script], {
    cwd: dir,
    input: JSON.stringify({ prompt, cwd: dir }),
    encoding: 'utf8',
    env,
    timeout: 60000,
  });
  assert.equal(r.status, 0, `hook failed: ${r.stderr}`);
  return r.stdout;
}

for (const [name, hook] of Object.entries(HOOKS)) {
  test(`${name}: a prompt that only quotes the description and heading does nothing`, () => {
    withRepo((dir) => {
      assert.equal(runHook(hook, dir, QUOTING_REPORT), '');
      assert.equal(existsSync(join(dir, 'docs')), false, 'docs/ must not be written');
    });
  });

  test(`${name}: the raw ${hook.command} prompt still builds the site`, () => {
    withRepo((dir) => {
      runHook(hook, dir, hook.command);
      assert.ok(existsSync(join(dir, 'docs/manifest.json')));
    });
  });

  test(`${name}: the expanded command body with its User Request line still builds the site`, () => {
    withRepo((dir) => {
      runHook(hook, dir, COMMAND_BODY);
      assert.ok(existsSync(join(dir, 'docs/manifest.json')));
    });
  });
}
