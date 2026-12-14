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

test('findArtefactRoot only accepts the artefact layouts', () => {
  withOwner(({ owner, project }) => {
    assert.equal(findArtefactRoot(join(project, 'vendors', 'acme', 'ARC-001-HLDR-v1.0.md')), owner);
    // Deeper than any artefact sits, or under a project folder that is not numbered.
    assert.equal(findArtefactRoot(join(project, 'a', 'b', 'c', 'ARC-001-REQ-v1.0.md')), null);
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

test('a project clone in a workspace outside Git with a .arckit folder belongs to the workspace', () => {
  for (const inside of ['projects', join('projects', '001-team')]) {
    const base = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-arch-')));
    try {
      const arch = join(base, 'arch');
      const team = join(arch, 'projects', '001-team');
      mkdirSync(join(team, 'src'), { recursive: true });
      mkdirSync(join(arch, '.arckit'));
      mkdirSync(join(arch, inside, '.git'));
      assert.equal(findRepoRoot(join(team, 'src')), arch, inside);
      assert.equal(codexFindRepoRoot(join(team, 'src')), arch, inside);
      const bogus = join(team, 'ARC-001-BOGUSXYZ-v1.0.md');
      assert.equal(findArtefactRoot(bogus), arch, inside);
      const out = runHook('validate-arc-filename.mjs', {
        tool_name: 'Write', tool_input: { file_path: bogus, content: '# x' }, cwd: team,
      });
      assert.equal(out?.hookSpecificOutput?.permissionDecision, 'deny', `${inside}: ${JSON.stringify(out)}`);
    } finally {
      rmSync(base, { recursive: true, force: true });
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
      mkdirSync(join(work, '.arckit'));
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
    // The same folder anywhere else is an ArcKit workspace with a .arckit folder.
    withEnv({ CLAUDE_PROJECT_DIR: undefined }, () => assert.equal(findRepoRoot(join(repo, 'src')), home));
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
