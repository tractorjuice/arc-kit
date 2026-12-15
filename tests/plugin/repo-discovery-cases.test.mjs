/**
 * The repository search, over the layouts in fixtures/repo-discovery-cases.json:
 * the Claude hooks with and without the folder the session started in, and the
 * Codex hooks, which have no start folder. test_repo_discovery.py runs the same
 * layouts against the Gemini hooks and the Bash and Python scripts.
 *
 * Run with: node --test tests/plugin/repo-discovery-cases.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { findRepoRoot } from '../../plugins/arckit-claude/hooks/hook-utils.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');
const { cases } = JSON.parse(readFileSync(join(HERE, 'fixtures', 'repo-discovery-cases.json'), 'utf8'));

// The Codex copy imports ../config/doc-types.mjs, which only the converter
// writes (it is gitignored), so load it from a temporary folder whose config/
// links to the plugin's, as sync-guides-codex-parity.test.mjs does.
const codexDir = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-codex-cases-')));
mkdirSync(join(codexDir, 'hooks'));
copyFileSync(join(REPO, 'extensions', 'arckit-codex', 'hooks', 'hook-utils.mjs'), join(codexDir, 'hooks', 'hook-utils.mjs'));
symlinkSync(join(REPO, 'plugins', 'arckit-claude', 'config'), join(codexDir, 'config'), 'dir');
const { findRepoRoot: codexFindRepoRoot } = await import(pathToFileURL(join(codexDir, 'hooks', 'hook-utils.mjs')).href);
test.after(() => rmSync(codexDir, { recursive: true, force: true }));

function build(box, layout) {
  const at = (name) => join(box, ...name.split('/'));
  for (const name of [...layout.projects ?? [], ...layout.dirs ?? []]) mkdirSync(at(name), { recursive: true });
  for (const name of layout.git ?? []) mkdirSync(join(at(name), '.git'), { recursive: true });
  for (const kind of ['submodules', 'worktrees']) {
    for (const name of layout[kind] ?? []) {
      const gitDir = join(box, 'git-dirs', name.replaceAll('/', '-'));
      mkdirSync(gitDir, { recursive: true });
      // Only a linked worktree's Git directory holds a commondir file.
      if (kind === 'worktrees') writeFileSync(join(gitDir, 'commondir'), '../..\n');
      mkdirSync(at(name), { recursive: true });
      writeFileSync(join(at(name), '.git'), `gitdir: ${gitDir}\n`);
    }
  }
  for (const name of layout.files ?? []) {
    mkdirSync(dirname(at(name)), { recursive: true });
    writeFileSync(at(name), '{}');
  }
  for (const [link, target] of Object.entries(layout.links ?? {})) symlinkSync(at(target), at(link), 'dir');
  mkdirSync(at(layout.cwd), { recursive: true });
  return at;
}

/** Run fn with environment variables set (undefined removes one), then put them back. */
function withEnv(vars, fn) {
  const saved = Object.fromEntries(Object.keys(vars).map((key) => [key, process.env[key]]));
  const set = (key, value) => { if (value === undefined) delete process.env[key]; else process.env[key] = value; };
  for (const [key, value] of Object.entries(vars)) set(key, value);
  try {
    return fn();
  } finally {
    for (const [key, value] of Object.entries(saved)) set(key, value);
  }
}

for (const layout of cases) {
  test(`search: ${layout.name}`, (t) => {
    const box = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-case-')));
    try {
      if (layout.ignores_case) {
        mkdirSync(join(box, 'Case'));
        if (!existsSync(join(box, 'case'))) return t.skip('this disk minds letter case');
      }
      const at = build(box, layout);
      const path = (name) => (name === null ? null : at(name));
      const home = layout.home ? { HOME: at(layout.home), USERPROFILE: at(layout.home) } : {};
      withEnv({ ...home, CLAUDE_PROJECT_DIR: at(layout.start) }, () => {
        assert.equal(findRepoRoot(at(layout.cwd)), path(layout.with_start), 'Claude, start folder known');
      });
      withEnv({ ...home, CLAUDE_PROJECT_DIR: undefined }, () => {
        assert.equal(findRepoRoot(at(layout.cwd)), path(layout.without_start), 'Claude, start folder not known');
        assert.equal(codexFindRepoRoot(at(layout.cwd)), path(layout.without_start), 'Codex');
      });
    } finally {
      rmSync(box, { recursive: true, force: true });
    }
  });
}

test("the Codex hooks carry the Claude hooks' search word for word", () => {
  const [claude, codex] = ['plugins/arckit-claude', 'extensions/arckit-codex'].map((dir) => {
    const text = readFileSync(join(REPO, dir, 'hooks', 'hook-utils.mjs'), 'utf8');
    const [start, end] = [text.indexOf('// ── The search ──'), text.indexOf('// ── END of the search ──')];
    assert.ok(start > 0 && end > start, dir);
    return text.slice(start, end);
  });
  assert.equal(codex, claude);
});
