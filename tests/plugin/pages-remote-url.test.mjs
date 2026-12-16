/**
 * The repository /arckit:pages reads from the origin remote (issue #1256).
 *
 * The remote parser stopped at the first dot, so an origin of
 * `https://github.com/team/team.github.io.git` was reported as `team/team`:
 * the raw document links pointed at the wrong repository and the special case
 * for a user or organisation Pages site never matched. A dot inside the
 * repository name is kept; only a trailing `.git` is dropped, for HTTPS and
 * SSH remotes alike.
 *
 * NOTE the filename: CI runs `tests/plugin/*.test.mjs`.
 */

import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';

const PLUGIN_ROOT = resolve(import.meta.dirname, '../../plugins/arckit-claude');
const HOOK = join(PLUGIN_ROOT, 'hooks/sync-guides.mjs');

function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
}

function runHook(repoRoot) {
  const r = spawnSync('node', [HOOK], {
    cwd: repoRoot,
    input: JSON.stringify({ prompt: '/arckit:pages LLMS=true', cwd: repoRoot }),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PLUGIN_ROOT: PLUGIN_ROOT },
    timeout: 60000,
  });
  assert.equal(r.status, 0, `hook failed: ${r.stderr}`);
}

// Run the hook in a fresh repository whose origin is `remote`, and return what
// the generated site says about the repository. `written` is how Git's settings
// file spells the address, when not as `git remote add` does.
function siteFor(remote, written = remote) {
  const dir = mkdtempSync(join(tmpdir(), 'arckit-pages-remote-'));
  try {
    git(dir, 'init', '-q');
    git(dir, 'remote', 'add', 'origin', remote);
    const settings = join(dir, '.git/config');
    writeFileSync(settings, readFileSync(settings, 'utf8').replace(`url = ${remote}`, () => `url = ${written}`));
    mkdirSync(join(dir, 'projects/001-demo'), { recursive: true });
    writeFileSync(join(dir, 'projects/001-demo/ARC-001-REQ-v1.0.md'), '# Requirements\n');
    runHook(dir);
    const llms = readFileSync(join(dir, 'docs/llms.txt'), 'utf8');
    const html = readFileSync(join(dir, 'docs/index.html'), 'utf8');
    return {
      repoUrl: llms.match(/\[Source repository\]\(([^)]+)\)/)?.[1],
      docLink: llms.match(/\((https:\/\/raw\.githubusercontent\.com\/[^)]*ARC-001-REQ-v1\.0\.md)\)/)?.[1],
      siteUrl: html.match(/<link rel="canonical" href="([^"]*)">/)?.[1],
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('a user or organisation Pages repository keeps its dotted name (issue #1256)', () => {
  for (const remote of ['https://github.com/team/team.github.io.git', 'git@github.com:team/team.github.io.git']) {
    assert.deepEqual(siteFor(remote), {
      repoUrl: 'https://github.com/team/team.github.io',
      docLink: 'https://raw.githubusercontent.com/team/team.github.io/main/projects/001-demo/ARC-001-REQ-v1.0.md',
      siteUrl: 'https://team.github.io/',
    }, remote);
  }
});

test('a dotted project name is kept whole, with or without .git (issue #1256)', () => {
  for (const remote of ['https://github.com/team/service.v2.git', 'https://github.com/team/service.v2', 'git@github.com:team/service.v2.git']) {
    assert.deepEqual(siteFor(remote), {
      repoUrl: 'https://github.com/team/service.v2',
      docLink: 'https://raw.githubusercontent.com/team/service.v2/main/projects/001-demo/ARC-001-REQ-v1.0.md',
      siteUrl: 'https://team.github.io/service.v2/',
    }, remote);
  }
});

test('an address in quotes or with a comment after it names the same repository', () => {
  for (const remote of ['https://github.com/team/service.v2.git', 'git@github.com:team/service.v2.git']) {
    for (const written of [`"${remote}"`, `${remote} # the main copy`, `${remote}; the main copy`]) {
      assert.deepEqual(siteFor(remote, written), {
        repoUrl: 'https://github.com/team/service.v2',
        docLink: 'https://raw.githubusercontent.com/team/service.v2/main/projects/001-demo/ARC-001-REQ-v1.0.md',
        siteUrl: 'https://team.github.io/service.v2/',
      }, written);
    }
  }
});

test('a page of the repository, or a slash at the end, names the same repository', () => {
  for (const remote of ['https://github.com/team/service.v2/', 'https://github.com/team/service.v2/tree/main']) {
    assert.equal(siteFor(remote).repoUrl, 'https://github.com/team/service.v2', remote);
  }
});

test('a conventional repository name is unchanged', () => {
  for (const remote of ['https://github.com/team/arch-docs.git', 'git@github.com:team/arch-docs.git']) {
    assert.deepEqual(siteFor(remote), {
      repoUrl: 'https://github.com/team/arch-docs',
      docLink: 'https://raw.githubusercontent.com/team/arch-docs/main/projects/001-demo/ARC-001-REQ-v1.0.md',
      siteUrl: 'https://team.github.io/arch-docs/',
    }, remote);
  }
});
