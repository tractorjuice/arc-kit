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
  readdirSync, copyFileSync, cpSync, realpathSync, symlinkSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';

const REPO = resolve(import.meta.dirname, '../..');
const CLAUDE_ROOT = join(REPO, 'plugins/arckit-claude');
const CODEX_HOOKS = join(REPO, 'extensions/arckit-codex/hooks');

// Git must not read this machine's settings: a global excludes file could
// ignore the test's files, or fail to.
const GIT_ENV = { GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' };

function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, ...GIT_ENV } });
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

function runPages(dir, script = join(dir, '.codex/hooks/sync-guides.mjs'), env = {}, prompt = '$arckit-pages') {
  const childEnv = { ...process.env };
  delete childEnv.CLAUDE_PLUGIN_ROOT;
  delete childEnv.CODEX_PLUGIN_ROOT;
  Object.assign(childEnv, GIT_ENV, env);
  const r = spawnSync('node', [script], {
    cwd: dir,
    input: JSON.stringify({ prompt, cwd: dir }),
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

// A Codex plugin install carries .codex-plugin/plugin.json. One that has lost
// its guides is a broken install, not an `arckit init` project: Pages must not
// build from the repository's docs/guides/, which may be stale, or suggest
// `arckit init`, which would scaffold .codex/, .agents/ and .arckit/ into a
// repository that uses the plugin.
function withPluginInstall(dir, guides) {
  const root = join(dir, 'plugin-root');
  mkdirSync(join(root, '.codex-plugin'), { recursive: true });
  writeFileSync(join(root, '.codex-plugin/plugin.json'), '{"name":"arckit"}\n');
  writeFileSync(join(root, 'config.toml'), '');
  cpSync(join(dir, '.codex/hooks'), join(root, 'hooks'), { recursive: true });
  cpSync(join(dir, '.codex/config'), join(root, 'config'), { recursive: true });
  if (guides === 'empty') mkdirSync(join(root, 'docs/guides'), { recursive: true });
  return join(root, 'hooks/sync-guides.mjs');
}

for (const guides of ['none', 'empty']) {
  for (const [how, env] of [['found from the hook', {}], ['named in CODEX_PLUGIN_ROOT', null]]) {
    test(`a plugin install with its guides folder ${guides === 'none' ? 'missing' : 'empty'} (root ${how}) says to reinstall, not to run arckit init`, () => {
      withScaffold('full', (dir) => {
        const script = withPluginInstall(dir, guides);
        const context = runPages(dir, script, env ?? { CODEX_PLUGIN_ROOT: join(dir, 'plugin-root') });
        assert.match(context, /nothing written/);
        assert.match(context, guides === 'none' ? /plugin's guides folder is missing/ : /plugin's guides folder is empty/);
        assert.match(context, /reinstall the ArcKit plugin/);
        assert.doesNotMatch(context, /arckit init/);
        assert.equal(existsSync(join(dir, 'docs/index.html')), false, 'docs/index.html must not be written');
        assert.equal(existsSync(join(dir, 'docs/manifest.json')), false, 'docs/manifest.json must not be written');
      });
    });
  }
}

// In the fallback the guides are the repository's own files, so what Git
// ignores there must stay out of the site's index, as it does for documents.
// The Claude plugin lists only the guides it ships, from its own folder.
function withIgnoredGuides(dir) {
  writeFileSync(join(dir, '.gitignore'), 'docs/guides/private-notes.md\ndocs/guides/roles/x.md\n');
  writeFileSync(join(dir, 'docs/guides/private-notes.md'), '# Private Notes On The Bid\n');
  mkdirSync(join(dir, 'docs/guides/roles'), { recursive: true });
  writeFileSync(join(dir, 'docs/guides/roles/x.md'), '# Secret Role Guide\n');
}

function assertIgnoredGuidesLeftOut(dir) {
  const text = readFileSync(join(dir, 'docs/manifest.json'), 'utf8');
  for (const leak of ['private-notes', 'Private Notes On The Bid', 'roles/x.md', 'Secret Role Guide']) {
    assert.ok(!text.includes(leak), `docs/manifest.json lists ${leak}`);
  }
  const manifest = JSON.parse(text);
  assert.ok(manifest.guides.length > 50, `expected the ArcKit guides, got ${manifest.guides.length}`);
  assert.ok(manifest.roleGuides.length > 5, `expected the role guides, got ${manifest.roleGuides.length}`);
}

test('guides Git ignores in docs/guides/ stay out of the manifest', () => {
  withScaffold('full', (dir) => {
    withIgnoredGuides(dir);
    const context = runPages(dir);
    assert.doesNotMatch(context, /nothing written/);
    assertIgnoredGuidesLeftOut(dir);
    assert.match(context, /\*\*2\*\* gitignored guide/);
  });
});

test('when Git ignores every guide in docs/guides/, Pages says so', () => {
  withScaffold('empty', (dir) => {
    writeFileSync(join(dir, '.gitignore'), 'docs/guides/\n');
    writeFileSync(join(dir, 'docs/guides/private-notes.md'), '# Private Notes On The Bid\n');
    const context = runPages(dir);
    assert.match(context, /nothing written/);
    assert.match(context, /Git ignores every guide/);
    assert.ok(!context.includes('Private Notes'));
  });
});

test("the Claude plugin's hook lists only its own guides, not ignored repository files", () => {
  withScaffold('full', (dir) => {
    withIgnoredGuides(dir);
    runPages(dir, join(CLAUDE_ROOT, 'hooks/sync-guides.mjs'), { CLAUDE_PLUGIN_ROOT: CLAUDE_ROOT }, '/arckit:pages');
    assertIgnoredGuidesLeftOut(dir);
  });
});

// In the fallback docs/guides/ is the repository's own folder, and a link in it
// can point anywhere: at a document Git ignores, at a file outside the
// repository, or back at the folder itself. Pages skips links there, and a
// docs/guides/ that leads out of the repository isn't read at all.
function siteText(dir) {
  return ['docs/manifest.json', 'docs/llms.txt']
    .filter((rel) => existsSync(join(dir, rel)))
    .map((rel) => readFileSync(join(dir, rel), 'utf8'))
    .join('\n');
}

test('links in docs/guides/ are skipped: an ignored document, a file outside the repository, a loop', () => {
  withScaffold('full', (dir) => {
    const outside = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-outside-')));
    try {
      writeFileSync(join(dir, '.gitignore'), 'projects/*/vendors/\n');
      mkdirSync(join(dir, 'projects/001-demo/vendors'), { recursive: true });
      writeFileSync(join(dir, 'projects/001-demo/vendors/bid.md'), '# Acme Bid Secret Price\n');
      writeFileSync(join(outside, 'plan.md'), '# Private Plan Outside\n');
      symlinkSync('../../projects/001-demo/vendors/bid.md', join(dir, 'docs/guides/notes.md'));
      symlinkSync(join(outside, 'plan.md'), join(dir, 'docs/guides/outside.md'));
      symlinkSync('.', join(dir, 'docs/guides/loop'), 'junction');
      symlinkSync(join(dir, 'docs/guides/roles'), join(dir, 'docs/guides/roles-again'), 'junction');

      const context = runPages(dir, undefined, {}, '$arckit-pages LLMS=true');
      assert.doesNotMatch(context, /nothing written/);
      const text = siteText(dir);
      for (const leak of ['Acme Bid', 'notes.md', 'Private Plan', 'outside.md', 'loop/', 'roles-again']) {
        assert.ok(!text.includes(leak), `the site lists ${leak}`);
      }
      const manifest = JSON.parse(readFileSync(join(dir, 'docs/manifest.json'), 'utf8'));
      const shipped = readdirSync(join(CLAUDE_ROOT, 'docs/guides/roles')).filter((f) => f.endsWith('.md') && f !== 'README.md');
      assert.equal(manifest.roleGuides.length, shipped.length, 'each role guide once');
      assert.equal(new Set(manifest.guides.map((g) => g.path)).size, manifest.guides.length, 'no guide twice');
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });
});

test('a docs/guides/ that links out of the repository is not read', () => {
  withScaffold('none', (dir) => {
    const outside = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-outside-')));
    try {
      writeFileSync(join(outside, 'plan.md'), '# Private Plan Outside\n');
      mkdirSync(join(dir, 'docs'), { recursive: true });
      symlinkSync(outside, join(dir, 'docs/guides'), 'junction');
      const context = runPages(dir);
      assert.match(context, /nothing written/);
      assert.match(context, /outside this repository/);
      assert.ok(!context.includes('Private Plan'));
      assert.equal(existsSync(join(dir, 'docs/manifest.json')), false);
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });
});
