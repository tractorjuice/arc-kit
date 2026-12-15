/**
 * Discovery stops at the nearest Git checkout (#1248), but not when that
 * checkout belongs to the ArcKit repository above it, and the hooks that act
 * on a written file find the repository from the file (#1259).
 *
 * Run with: node --test tests/plugin/repo-discovery-nested.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  copyFileSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { findArtefactRoot, findRepoRoot, findWriteRoot, isInArcKitProjects, projectRelPath } from '../../plugins/arckit-claude/hooks/hook-utils.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const HOOKS = join(REPO, 'plugins', 'arckit-claude', 'hooks');

// The Codex copy imports ../config/doc-types.mjs, which only the converter
// writes (it is gitignored), so load it from a temporary folder whose config/
// links to the plugin's, as sync-guides-codex-parity.test.mjs does.
const codexDir = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-codex-utils-')));
mkdirSync(join(codexDir, 'hooks'));
copyFileSync(join(REPO, 'extensions', 'arckit-codex', 'hooks', 'hook-utils.mjs'), join(codexDir, 'hooks', 'hook-utils.mjs'));
symlinkSync(join(REPO, 'plugins', 'arckit-claude', 'config'), join(codexDir, 'config'), 'dir');
const { findRepoRoot: codexFindRepoRoot } = await import(pathToFileURL(join(codexDir, 'hooks', 'hook-utils.mjs')).href);
test.after(() => rmSync(codexDir, { recursive: true, force: true }));

/** An ArcKit repository `owner` (its own checkout) with one project. */
function makeOwner() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-nested-')));
  const owner = join(base, 'owner');
  const project = join(owner, 'projects', '001-demo');
  mkdirSync(join(project, 'external', 'sub'), { recursive: true });
  mkdirSync(join(owner, '.git'));
  writeFileSync(join(project, 'ARC-001-REQ-v1.0.md'), '# Requirements\n');
  return { base, owner, project };
}

function withOwner(fn) {
  const box = makeOwner();
  try {
    fn(box);
  } finally {
    rmSync(box.base, { recursive: true, force: true });
  }
}

function runHook(name, payload, env = {}) {
  const result = spawnSync(process.execPath, [join(HOOKS, name)], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
    // No session start folder unless a test gives one.
    env: { ...process.env, ARCKIT_OKF_FRONTMATTER: '', CLAUDE_PROJECT_DIR: '', ...env },
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim() ? JSON.parse(result.stdout) : null;
}

// ── Finding 2: a checkout inside projects/ belongs to the repository above ──

for (const [label, checkout] of [
  ['projects/ is its own checkout or submodule', ['projects']],
  ['a project folder is a submodule', ['projects', '001-demo']],
  ['an external/ folder is its own checkout', ['projects', '001-demo', 'external']],
]) {
  test(`discovery carries on past a checkout inside the projects tree: ${label}`, () => {
    withOwner(({ owner, project }) => {
      mkdirSync(join(owner, ...checkout, '.git'), { recursive: true });
      for (const cwd of [project, join(project, 'external', 'sub')]) {
        assert.equal(findRepoRoot(cwd), owner, cwd);
        assert.equal(codexFindRepoRoot(cwd), owner, cwd);
      }
    });
  });
}

test('an unrelated nested checkout still stops discovery', () => {
  withOwner(({ owner }) => {
    const app = join(owner, 'app');
    mkdirSync(join(app, '.git'), { recursive: true });
    mkdirSync(join(app, 'src'));
    assert.equal(findRepoRoot(join(app, 'src')), null);
    assert.equal(codexFindRepoRoot(join(app, 'src')), null);
    assert.equal(isInArcKitProjects(app), false);
  });
});

test('a folder of ordinary repositories called projects is not an ArcKit tree', () => {
  // Many people keep their clones in ~/projects. A repository there is not
  // part of an ArcKit projects/ tree, so its .git still stops the search.
  const home = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-home-')));
  try {
    const repo = join(home, 'projects', 'myrepo');
    mkdirSync(join(repo, '.git'), { recursive: true });
    mkdirSync(join(repo, 'src'));
    assert.equal(isInArcKitProjects(repo), false);
    assert.equal(findRepoRoot(join(repo, 'src')), null);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

// ── Finding 1: hooks that act on a written file find its repository ──

test('findArtefactRoot finds the repository from the file, wherever cwd is', () => {
  withOwner(({ owner, project }) => {
    assert.equal(findArtefactRoot(join(project, 'ARC-001-REQ-v1.0.md')), owner);
    assert.equal(findArtefactRoot(join(project, 'decisions', 'ARC-001-ADR-001-v1.0.md')), owner);
    // A file directly in projects/, or outside it, belongs to no project.
    assert.equal(findArtefactRoot(join(owner, 'projects', 'ARC-001-REQ-v1.0.md')), null);
    assert.equal(findArtefactRoot(join(owner, 'docs', 'ARC-001-REQ-v1.0.md')), null);
  });
});

test('the filename gate checks a write into the parent repository from a nested checkout', () => {
  withOwner(({ owner, project }) => {
    const app = join(owner, 'app');
    mkdirSync(join(app, '.git'), { recursive: true });
    const deny = runHook('validate-arc-filename.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: join(project, 'ARC-001-BOGUSXYZ-v1.0.md'), content: '# x' },
      cwd: app,
    });
    assert.equal(deny?.hookSpecificOutput?.permissionDecision, 'deny');
    assert.match(deny.hookSpecificOutput.permissionDecisionReason, /Unknown document type code/);

    const allow = runHook('validate-arc-filename.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: join(project, 'ARC-001-STKE-v1.0.md'), content: '# x' },
      cwd: app,
    });
    assert.notEqual(allow?.hookSpecificOutput?.permissionDecision, 'deny');
  });
});

test('the manifest hook updates the parent repository from a nested checkout', () => {
  withOwner(({ owner, project }) => {
    const app = join(owner, 'app');
    mkdirSync(join(app, '.git'), { recursive: true });
    mkdirSync(join(owner, 'docs'));
    writeFileSync(join(owner, 'docs', 'manifest.json'), JSON.stringify({ projects: [] }));
    runHook('update-manifest.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: join(project, 'ARC-001-REQ-v1.0.md'), content: '# Requirements\n' },
      cwd: app,
    });
    const manifest = JSON.parse(readFileSync(join(owner, 'docs', 'manifest.json'), 'utf8'));
    const docs = manifest.projects.flatMap((p) => p.documents || []);
    assert.ok(docs.some((d) => d.documentId === 'ARC-001-REQ-v1.0'), JSON.stringify(manifest));
  });
});

test('the provenance hook reads the parent repository settings from a nested checkout', () => {
  withOwner(({ owner, project }) => {
    const app = join(owner, 'app');
    mkdirSync(join(app, '.git'), { recursive: true });
    mkdirSync(join(owner, '.arckit'));
    writeFileSync(join(owner, '.arckit', 'config.json'), JSON.stringify({ okfFrontmatter: true }));
    const artefact = join(project, 'ARC-001-REQ-v1.0.md');
    runHook('provenance-stamp.mjs', { tool_name: 'Write', tool_input: { file_path: artefact }, cwd: app });
    assert.match(readFileSync(artefact, 'utf8'), /^---\n[\s\S]*resource: projects\/001-demo\/ARC-001-REQ-v1\.0\.md/);
  });
});

// ── Finding 3: a session started in an external/ checkout watches its project ──

test('SessionStart in an external/ checkout registers the project watch paths', () => {
  withOwner(({ owner, project }) => {
    const external = join(project, 'external');
    mkdirSync(join(external, '.git'));
    const output = runHook('arckit-session.mjs', { hook_event_name: 'SessionStart', cwd: external });
    assert.ok(output.hookSpecificOutput.watchPaths.includes(external), JSON.stringify(output.hookSpecificOutput.watchPaths));
    assert.equal(findRepoRoot(external), owner);
  });
});

// ── Review of the fixes: limits on what counts as part of an ArcKit tree ──

test('a repository in a numbered client folder is not part of an ArcKit tree', () => {
  // ~/projects/001-acme/myrepo looks like a project folder above a checkout,
  // but only projects/, a project folder itself and external/ checkouts count.
  const home = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-client-')));
  try {
    const repo = join(home, 'projects', '001-acme', 'myrepo');
    mkdirSync(join(repo, '.git'), { recursive: true });
    mkdirSync(join(repo, 'docs'));
    assert.equal(isInArcKitProjects(repo), false);
    assert.equal(findRepoRoot(join(repo, 'docs')), null);
    assert.equal(codexFindRepoRoot(join(repo, 'docs')), null);
    assert.equal(findArtefactRoot(join(repo, 'docs', 'ARC-001-ADR-001-v1.0.md')), null);
    assert.equal(findArtefactRoot(join(repo, 'ARC-001-REQ-v1.0.md')), null);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('findArtefactRoot takes the nearest numbered project folder, at any depth', () => {
  withOwner(({ owner, project }) => {
    assert.equal(findArtefactRoot(join(project, 'vendors', 'acme', 'ARC-001-HLDR-v1.0.md')), owner);
    assert.equal(findArtefactRoot(join(project, 'a', 'b', 'c', 'ARC-001-REQ-v1.0.md')), owner);
    // Not under a project folder that is not numbered.
    mkdirSync(join(owner, 'projects', 'shared'));
    assert.equal(findArtefactRoot(join(owner, 'projects', 'shared', 'ARC-001-REQ-v1.0.md')), null);
  });
});

test('the filename gate leaves alone a nested ArcKit repository inside a project', () => {
  withOwner(({ project }) => {
    const child = join(project, 'external', 'childrepo');
    mkdirSync(join(child, '.git'), { recursive: true });
    mkdirSync(join(child, 'projects', '001-y'), { recursive: true });
    mkdirSync(join(child, 'docs'));
    assert.equal(findArtefactRoot(join(child, 'docs', 'ARC-001-ADR-001-v1.0.md')), null);
    const out = runHook('validate-arc-filename.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: join(child, 'docs', 'ARC-001-ADR-001-v1.0.md'), content: '# x' },
      cwd: child,
    });
    assert.notEqual(out?.hookSpecificOutput?.permissionDecision, 'deny', JSON.stringify(out));
  });
});

test('the manifest and provenance hooks leave alone an ARC file outside projects/ in a clone under ~/projects', () => {
  const home = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-clone-')));
  try {
    const repo = join(home, 'projects', 'myrepo');
    mkdirSync(join(repo, '.git'), { recursive: true });
    mkdirSync(join(repo, 'projects', '001-demo'), { recursive: true });
    mkdirSync(join(repo, 'docs'));
    const manifestPath = join(repo, 'docs', 'manifest.json');
    writeFileSync(manifestPath, JSON.stringify({ projects: [] }));

    const stray = join(repo, 'docs', 'ARC-001-REQ-v1.0.md');
    writeFileSync(stray, '# Requirements\n');
    runHook('update-manifest.mjs', { tool_name: 'Write', tool_input: { file_path: stray, content: '# R\n' }, cwd: repo });
    runHook('provenance-stamp.mjs', { tool_name: 'Write', tool_input: { file_path: stray }, cwd: repo });
    assert.deepEqual(JSON.parse(readFileSync(manifestPath, 'utf8')), { projects: [] });
    assert.equal(readFileSync(stray, 'utf8'), '# Requirements\n');

    // A real artefact is indexed under its own project, not under "myrepo".
    const artefact = join(repo, 'projects', '001-demo', 'ARC-001-REQ-v1.0.md');
    writeFileSync(artefact, '# Requirements\n');
    runHook('update-manifest.mjs', { tool_name: 'Write', tool_input: { file_path: artefact, content: '# R\n' }, cwd: repo });
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    assert.deepEqual(manifest.projects.map((p) => p.id), ['001-demo']);
    assert.equal(manifest.projects[0].documents[0].path, 'projects/001-demo/ARC-001-REQ-v1.0.md');
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

// ── Third review: ownership needs a checkout, and hooks stay in the session's repository ──

test('a numbered client repository directly under ~/projects stops at its own checkout', () => {
  const home = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-home-')));
  try {
    const repo = join(home, 'projects', '001-acme');
    mkdirSync(join(repo, '.git'), { recursive: true });
    mkdirSync(join(repo, 'src'));
    writeFileSync(join(repo, 'ARC-001-REQ-v1.0.md'), '# Requirements\n');
    assert.equal(isInArcKitProjects(repo), false);
    assert.equal(findRepoRoot(join(repo, 'src')), null);
    assert.equal(codexFindRepoRoot(join(repo, 'src')), null);
    assert.equal(findArtefactRoot(join(repo, 'ARC-001-REQ-v1.0.md')), null);

    // A checkout named projects in a folder that is not a checkout stops too.
    const code = join(home, 'code', 'projects');
    mkdirSync(join(code, '.git'), { recursive: true });
    mkdirSync(join(code, '001-tool', 'src'), { recursive: true });
    assert.equal(isInArcKitProjects(code), false);
    assert.equal(findRepoRoot(join(code, '001-tool', 'src')), null);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('the write hooks leave alone an ArcKit-shaped fixture elsewhere in the repository', () => {
  withOwner(({ owner }) => {
    const fixture = join(owner, 'plugins', 'p', 'evals', 'fixtures', 'f');
    const fixtureProject = join(fixture, 'projects', '001-benefits');
    mkdirSync(fixtureProject, { recursive: true });
    mkdirSync(join(owner, 'docs'));
    const manifestPath = join(owner, 'docs', 'manifest.json');
    writeFileSync(manifestPath, JSON.stringify({ projects: [] }));
    const artefact = join(fixtureProject, 'ARC-001-DATA-v1.0.md');
    // A footer naming the command, so the provenance hook has a block to stamp.
    const body = '# Data model\n\n---\n\n**Generated by**: ArcKit `/arckit.data-model` command\n';
    writeFileSync(artefact, body);

    assert.equal(findWriteRoot(artefact, owner), owner);
    runHook('provenance-stamp.mjs', { tool_name: 'Edit', tool_input: { file_path: artefact }, cwd: owner });
    runHook('update-manifest.mjs', { tool_name: 'Write', tool_input: { file_path: artefact, content: '# D\n' }, cwd: owner });
    assert.equal(readFileSync(artefact, 'utf8'), body);
    assert.deepEqual(JSON.parse(readFileSync(manifestPath, 'utf8')), { projects: [] });
    const misnamed = runHook('validate-arc-filename.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: join(fixtureProject, 'ARC-001-ADR-v1.0.md'), content: '# x' },
      cwd: owner,
    });
    assert.notEqual(misnamed?.hookSpecificOutput?.permissionDecision, 'deny', JSON.stringify(misnamed));

    // A session started inside the fixture works on the fixture, as before.
    assert.equal(findWriteRoot(artefact, join(fixture, 'projects')), fixture);
    runHook('provenance-stamp.mjs', { tool_name: 'Edit', tool_input: { file_path: artefact }, cwd: fixture });
    assert.match(readFileSync(artefact, 'utf8'), /## Build Provenance/);
  });
});

// ── Fourth review: a project folder linked in from elsewhere is still recorded ──

test('the manifest and provenance hooks record an artefact in a linked project folder', () => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-linked-')));
  try {
    const repo = join(base, 'repo');
    mkdirSync(join(repo, '.git'), { recursive: true });
    mkdirSync(join(repo, 'projects'));
    mkdirSync(join(repo, 'docs'));
    mkdirSync(join(base, 'shared', '000-global'), { recursive: true });
    symlinkSync(join('..', '..', 'shared', '000-global'), join(repo, 'projects', '000-global'));
    const manifestPath = join(repo, 'docs', 'manifest.json');
    writeFileSync(manifestPath, JSON.stringify({ projects: [] }));
    const artefact = join(repo, 'projects', '000-global', 'ARC-000-PRIN-v1.0.md');
    writeFileSync(artefact, '# Principles\n\n---\n\n**Generated by**: ArcKit `/arckit.principles` command\n');

    assert.equal(projectRelPath(repo, artefact), '000-global/ARC-000-PRIN-v1.0.md');
    runHook('update-manifest.mjs', { tool_name: 'Write', tool_input: { file_path: artefact, content: '# P\n' }, cwd: repo });
    runHook('provenance-stamp.mjs', { tool_name: 'Write', tool_input: { file_path: artefact }, cwd: repo });
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    assert.ok(JSON.stringify(manifest).includes('projects/000-global/ARC-000-PRIN-v1.0.md'), JSON.stringify(manifest));
    assert.equal(readFileSync(artefact, 'utf8').match(/## Build Provenance/g)?.length, 1);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

// ── Fourth review: a workspace outside Git with a .arckit folder owns its project clones ──

/** Set a folder up for ArcKit in one of the three ways an owner is recognised. */
function markOwner(dir, how) {
  if (how === 'options') writeFileSync(join(dir, '.arckit', 'config.json'), '{}');
  else if (how === 'templates') mkdirSync(join(dir, '.arckit', 'templates-custom'), { recursive: true });
  else mkdirSync(join(dir, 'projects', '000-global'), { recursive: true });
}

test('a project clone in a workspace outside Git belongs to the workspace once it is set up for ArcKit', () => {
  for (const inside of ['projects', join('projects', '001-team')]) {
    for (const how of ['options', 'templates', '000-global']) {
      const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-arch-')));
      try {
        const arch = join(base, 'arch');
        const team = join(arch, 'projects', '001-team');
        mkdirSync(join(team, 'src'), { recursive: true });
        mkdirSync(join(arch, inside, '.git'));
        // ArcKit's session hooks create .arckit/memory in any folder they
        // treat as a repository, so it is no sign on its own (#1259).
        mkdirSync(join(arch, '.arckit', 'memory'), { recursive: true });
        assert.equal(findRepoRoot(join(team, 'src')), null, `${inside}, memory/ only`);
        assert.equal(codexFindRepoRoot(join(team, 'src')), null, `${inside}, memory/ only`);
        markOwner(arch, how);
        const label = `${inside}, ${how}`;
        assert.equal(findRepoRoot(join(team, 'src')), arch, label);
        assert.equal(codexFindRepoRoot(join(team, 'src')), arch, label);
        const bogus = join(team, 'ARC-001-BOGUSXYZ-v1.0.md');
        assert.equal(findArtefactRoot(bogus), arch, label);
        const out = runHook('validate-arc-filename.mjs', {
          tool_name: 'Write', tool_input: { file_path: bogus, content: '# x' }, cwd: team,
        });
        assert.equal(out?.hookSpecificOutput?.permissionDecision, 'deny', `${label}: ${JSON.stringify(out)}`);
      } finally {
        rmSync(base, { recursive: true, force: true });
      }
    }
  }
});

// ── Fifth review: a cd out of the session folder, external/ owners and the home folder ──

/** Run fn with environment variables set (undefined removes one), then put them back. */
function withEnv(vars, fn) {
  const saved = {};
  for (const [key, value] of Object.entries(vars)) {
    saved[key] = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    return fn();
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test('after a cd into a nested checkout the search goes on from the folder the session started in', () => {
  withOwner(({ owner }) => {
    const payments = join(owner, 'services', 'payments');
    mkdirSync(join(payments, '.git'), { recursive: true });
    withEnv({ CLAUDE_PROJECT_DIR: undefined }, () => assert.equal(findRepoRoot(payments), null));
    withEnv({ CLAUDE_PROJECT_DIR: owner }, () => assert.equal(findRepoRoot(payments), owner));
    // A session started in the nested checkout still stops there (#1248).
    withEnv({ CLAUDE_PROJECT_DIR: payments }, () => assert.equal(findRepoRoot(payments), null));
  });
});

test('provenance is stamped after a cd into a folder outside the repository', () => {
  withOwner(({ base, owner, project }) => {
    const app = join(base, 'app');
    mkdirSync(join(app, '.git'), { recursive: true });
    const artefact = join(project, 'ARC-001-REQ-v1.0.md');
    const body = '# Requirements\n\n---\n\n**Generated by**: ArcKit `/arckit.requirements` command\n';
    writeFileSync(artefact, body);
    runHook('provenance-stamp.mjs', { tool_name: 'Edit', tool_input: { file_path: artefact }, cwd: app });
    assert.equal(readFileSync(artefact, 'utf8'), body);
    runHook('provenance-stamp.mjs', { tool_name: 'Edit', tool_input: { file_path: artefact }, cwd: app }, { CLAUDE_PROJECT_DIR: owner });
    assert.match(readFileSync(artefact, 'utf8'), /## Build Provenance/);
  });
});

test('an external/ checkout belongs to the folder above projects/ only when that folder can own it', () => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-external-owner-')));
  try {
    const work = join(base, 'work');
    const lib = join(work, 'projects', '001-acme', 'external', 'somelib');
    mkdirSync(join(lib, '.git'), { recursive: true });
    withEnv({ CLAUDE_PROJECT_DIR: undefined }, () => {
      assert.equal(findRepoRoot(lib), null);
      assert.equal(codexFindRepoRoot(lib), null);
      mkdirSync(join(work, '.arckit', 'memory'), { recursive: true });
      assert.equal(findRepoRoot(lib), null);
      markOwner(work, 'options');
      assert.equal(findRepoRoot(lib), work);
      assert.equal(codexFindRepoRoot(lib), work);
    });
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('the home folder never owns the checkouts under ~/projects, even with a .arckit folder', () => {
  const home = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-homedir-')));
  try {
    mkdirSync(join(home, '.arckit', 'memory'), { recursive: true });
    const repo = join(home, 'projects', '001-acme');
    mkdirSync(join(repo, '.git'), { recursive: true });
    mkdirSync(join(repo, 'src'));
    mkdirSync(join(repo, 'external', 'somelib', '.git'), { recursive: true });
    const artefact = join(repo, 'ARC-001-REQ-v1.0.md');
    withEnv({ HOME: home, CLAUDE_PROJECT_DIR: undefined }, () => {
      assert.equal(isInArcKitProjects(repo), false);
      assert.equal(findRepoRoot(join(repo, 'src')), null);
      assert.equal(codexFindRepoRoot(join(repo, 'src')), null);
      assert.equal(findRepoRoot(join(repo, 'external', 'somelib')), null);
      assert.equal(findArtefactRoot(artefact), null);
    });
    // Anywhere else, a .arckit folder holding only ArcKit's memory/ is no sign
    // either, and one with options makes the folder an owner.
    withEnv({ CLAUDE_PROJECT_DIR: undefined }, () => {
      assert.equal(findRepoRoot(join(repo, 'src')), null);
      markOwner(home, 'options');
      assert.equal(findRepoRoot(join(repo, 'src')), home);
    });
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

// ── Sixth review: worktrees, the owner as the end of the search, deep documents, shell commands ──

function git(cwd, ...args) {
  const result = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
}

test('the start-folder fallback skips a worktree kept inside the repository', () => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-worktree-')));
  try {
    const repo = join(base, 'repo');
    mkdirSync(join(repo, 'projects', '001-foo'), { recursive: true });
    git(repo, 'init', '-q');
    // The projects aren't committed, so the worktree's checkout has none.
    writeFileSync(join(repo, '.gitignore'), 'projects/\n.claude/\n');
    git(repo, 'add', '.gitignore');
    git(repo, 'commit', '-q', '-m', 'init');
    const worktree = join(repo, '.claude', 'worktrees', 'feat');
    git(repo, 'worktree', 'add', '-q', '-b', 'feat', worktree);
    const code = join(repo, 'code');
    mkdirSync(join(code, '.git'), { recursive: true });
    withEnv({ CLAUDE_PROJECT_DIR: repo }, () => {
      assert.equal(findRepoRoot(worktree), null);
      // A nested checkout that isn't a worktree still gets the session's repository.
      assert.equal(findRepoRoot(code), repo);
    });
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('the start-folder fallback never returns the home folder', () => {
  const home = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-homestart-')));
  try {
    const client = join(home, 'projects', '001-acme');
    mkdirSync(join(client, '.git'), { recursive: true });
    withEnv({ HOME: home, CLAUDE_PROJECT_DIR: home }, () => {
      // A session in the home folder itself is as before.
      assert.equal(findRepoRoot(home), home);
      assert.equal(findRepoRoot(client), null);
    });
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('the search goes no higher than the repository that owns a checkout', () => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-ownerstop-')));
  try {
    mkdirSync(join(base, 'projects', '001-x'), { recursive: true });
    const arch = join(base, 'work', 'arch');
    mkdirSync(join(arch, 'projects', '.git'), { recursive: true });
    writeFileSync(join(arch, 'projects', 'README.md'), '# Projects\n');
    mkdirSync(join(arch, '.arckit'));
    markOwner(arch, 'options');
    withEnv({ CLAUDE_PROJECT_DIR: undefined }, () => {
      // arch owns its projects/ clone, which holds no project yet: nothing,
      // rather than the ArcKit tree further up.
      assert.equal(findRepoRoot(join(arch, 'projects')), null);
      assert.equal(codexFindRepoRoot(join(arch, 'projects')), null);
      mkdirSync(join(arch, 'projects', '001-first'));
      assert.equal(findRepoRoot(join(arch, 'projects')), arch);
      assert.equal(codexFindRepoRoot(join(arch, 'projects')), arch);
    });
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('a document deeper in a project folder is still recorded and stamped', () => {
  withOwner(({ owner, project }) => {
    const deep = join(project, 'vendors', 'acme', 'round2', 'ARC-001-HLDR-v1.0.md');
    assert.equal(projectRelPath(owner, deep), '001-demo/vendors/acme/round2/ARC-001-HLDR-v1.0.md');
    mkdirSync(dirname(deep), { recursive: true });
    const body = '# Review\n\n---\n\n**Generated by**: ArcKit `/arckit.hld-review` command\n';
    writeFileSync(deep, body);
    runHook('provenance-stamp.mjs', { tool_name: 'Write', tool_input: { file_path: deep }, cwd: owner });
    assert.match(readFileSync(deep, 'utf8'), /## Build Provenance/);
  });
});

test('the session hook hands the start folder to shell commands', () => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-envfile-')));
  try {
    const start = join(base, "it's here");
    mkdirSync(start);
    const envFile = join(base, 'env.sh');
    const env = { CLAUDE_PROJECT_DIR: start, CLAUDE_ENV_FILE: envFile };
    const payload = { hook_event_name: 'SessionStart', source: 'startup', cwd: start };
    runHook('arckit-session.mjs', payload, env);
    runHook('arckit-session.mjs', payload, env);
    const lines = readFileSync(envFile, 'utf8').split('\n').filter(Boolean);
    assert.equal(lines.length, 1, 'written once');
    const shell = spawnSync('bash', ['-c', '. "$1" && printf %s "$ARCKIT_SESSION_DIR"', 'probe', envFile], { encoding: 'utf8' });
    assert.equal(shell.stdout, start);
    // A folder name with a line break is left out rather than quoted.
    const odd = join(base, 'two\nlines');
    mkdirSync(odd);
    const oddFile = join(base, 'odd.sh');
    runHook('arckit-session.mjs', { ...payload, cwd: odd }, { CLAUDE_PROJECT_DIR: odd, CLAUDE_ENV_FILE: oddFile });
    assert.equal(readFileSync(oddFile, { encoding: 'utf8', flag: 'a+' }), '');
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

// ── Seventh review of #1259 ──

test('after a cd into a checkout inside a worktree, the search takes the worktree, never the main checkout', () => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-wtsub-')));
  try {
    const repo = join(base, 'repo');
    mkdirSync(join(repo, 'projects', '001-foo'), { recursive: true });
    writeFileSync(join(repo, 'projects', '001-foo', 'ARC-001-REQ-v1.0.md'), '# Requirements\n');
    git(repo, 'init', '-q');
    writeFileSync(join(repo, '.gitignore'), '.claude/\n');
    git(repo, 'add', '.');
    git(repo, 'commit', '-q', '-m', 'init');
    const worktree = join(repo, '.claude', 'worktrees', 'feat');
    git(repo, 'worktree', 'add', '-q', '-b', 'feat', worktree);
    // A submodule checked out in the worktree: its Git directory has no
    // commondir file, the worktree's has.
    const lib = join(worktree, 'lib');
    const libGitDir = join(repo, '.git', 'worktrees', 'feat', 'modules', 'lib');
    mkdirSync(libGitDir, { recursive: true });
    writeFileSync(join(libGitDir, 'HEAD'), 'ref: refs/heads/main\n');
    mkdirSync(lib);
    writeFileSync(join(lib, '.git'), `gitdir: ${libGitDir}\n`);
    withEnv({ CLAUDE_PROJECT_DIR: repo }, () => {
      assert.equal(findRepoRoot(lib), worktree, 'the worktree holds the projects');
      rmSync(join(worktree, 'projects'), { recursive: true, force: true });
      assert.equal(findRepoRoot(lib), null, 'the worktree holds none');
    });
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('after a cd the search takes the first ArcKit folder between cwd and the session repository', () => {
  withOwner(({ owner }) => {
    const billing = join(owner, 'subsystems', 'billing');
    mkdirSync(join(billing, 'projects', '001-bill'), { recursive: true });
    mkdirSync(join(billing, '.git'));
    const nested = join(billing, 'libs', 'x');
    mkdirSync(join(nested, '.git'), { recursive: true });
    withEnv({ CLAUDE_PROJECT_DIR: owner }, () => assert.equal(findRepoRoot(nested), billing));
  });
});

test('a session started in a subfolder keeps its repository after a cd into a nested checkout', () => {
  withOwner(({ owner }) => {
    mkdirSync(join(owner, 'docs'));
    const payments = join(owner, 'services', 'payments');
    mkdirSync(join(payments, '.git'), { recursive: true });
    for (const start of [join(owner, 'docs'), join(owner, 'projects', '001-demo')]) {
      withEnv({ CLAUDE_PROJECT_DIR: start }, () => assert.equal(findRepoRoot(payments), owner, start));
    }
  });
});

test('the start-folder fallback leaves alone a client repository in a folder that does not own it', () => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-clients-')));
  try {
    const work = join(base, 'work');
    mkdirSync(join(work, '.arckit', 'memory'), { recursive: true });
    const acme = join(work, 'projects', '001-acme');
    mkdirSync(join(acme, 'src'), { recursive: true });
    mkdirSync(join(acme, '.git'));
    mkdirSync(join(work, 'projects', '002-beta', '.git'), { recursive: true });
    withEnv({ CLAUDE_PROJECT_DIR: work }, () => {
      assert.equal(findRepoRoot(work), work);
      assert.equal(findRepoRoot(join(acme, 'src')), null);
      // Once the folder is set up for ArcKit, it owns them.
      markOwner(work, 'options');
      assert.equal(findRepoRoot(join(acme, 'src')), work);
    });
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('the start-folder fallback goes no higher than the repository that owns a checkout', () => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-ownerstart-')));
  try {
    mkdirSync(join(base, 'projects', '001-x'), { recursive: true });
    const arch = join(base, 'work', 'arch');
    mkdirSync(join(arch, 'projects', '.git'), { recursive: true });
    mkdirSync(join(arch, '.arckit'));
    markOwner(arch, 'options');
    withEnv({ CLAUDE_PROJECT_DIR: base }, () => assert.equal(findRepoRoot(join(arch, 'projects')), null));
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('the start folder reached through a link counts as inside it', () => {
  withOwner(({ base, owner }) => {
    const docs = join(owner, 'docs');
    mkdirSync(docs);
    const link = join(base, 'docs-link');
    symlinkSync(docs, link, 'dir');
    withEnv({ CLAUDE_PROJECT_DIR: docs }, () => assert.equal(findRepoRoot(link), owner));
  });
});

test('a submodule kept in a folder called worktrees is not taken for a worktree', () => {
  withOwner(({ owner }) => {
    const lib = join(owner, 'worktrees', 'lib');
    mkdirSync(lib, { recursive: true });
    mkdirSync(join(owner, '.git', 'modules', 'worktrees', 'lib'), { recursive: true });
    writeFileSync(join(lib, '.git'), 'gitdir: ../../.git/modules/worktrees/lib\n');
    withEnv({ CLAUDE_PROJECT_DIR: owner }, () => assert.equal(findRepoRoot(lib), owner));
  });
});

test('a deep document is checked, recorded and stamped from a session started in a nested checkout', () => {
  withOwner(({ owner, project }) => {
    const app = join(owner, 'app');
    mkdirSync(join(app, '.git'), { recursive: true });
    const round2 = join(project, 'vendors', 'acme', 'round2');
    mkdirSync(round2, { recursive: true });
    const env = { CLAUDE_PROJECT_DIR: app };
    const deny = runHook('validate-arc-filename.mjs', {
      tool_name: 'Write',
      tool_input: { file_path: join(round2, 'ARC-001-BOGUSXYZ-v1.0.md'), content: '# x' },
      cwd: app,
    }, env);
    assert.equal(deny?.hookSpecificOutput?.permissionDecision, 'deny');
    assert.match(deny.hookSpecificOutput.permissionDecisionReason, /Unknown document type code/);

    const review = join(round2, 'ARC-001-HLDR-v1.0.md');
    const body = '# Review\n\n---\n\n**Generated by**: ArcKit `/arckit.hld-review` command\n';
    writeFileSync(review, body);
    mkdirSync(join(owner, 'docs'));
    writeFileSync(join(owner, 'docs', 'manifest.json'), JSON.stringify({ projects: [] }));
    const write = { tool_name: 'Write', tool_input: { file_path: review, content: body }, cwd: app };
    runHook('update-manifest.mjs', write, env);
    runHook('provenance-stamp.mjs', write, env);
    const manifest = JSON.parse(readFileSync(join(owner, 'docs', 'manifest.json'), 'utf8'));
    const docs = manifest.projects.flatMap((p) => p.documents || []);
    assert.ok(docs.some((d) => d.documentId === 'ARC-001-HLDR-v1.0'), JSON.stringify(manifest));
    assert.match(readFileSync(review, 'utf8'), /## Build Provenance/);
  });
});
