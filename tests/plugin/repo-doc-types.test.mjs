/**
 * #1198: two ways a document could not be written under its ARC- name.
 *
 * 1. /arckit:template-builder makes up a type code for each template (SECAS)
 *    and names documents with it, but validate-arc-filename.mjs denied every
 *    code missing from config/doc-types.mjs. The command now records its code
 *    in .arckit/doc-types.json, which loadRepoDocTypes() in hook-utils.mjs
 *    reads for the filename check, the manifest, Pages and the project context.
 *    The file can only add codes: it can't redefine a built-in one.
 *
 * 2. AASE (Agent Security Architecture) was single-instance, so a project could
 *    not hold one per agent, toolset or AI coding tool. It is now numbered in
 *    agent-security/.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

import { loadRepoDocTypes, REPO_DOC_TYPES_PATH } from '../../plugins/arckit-claude/hooks/hook-utils.mjs';
import { buildProjectContext } from '../../plugins/arckit-claude/hooks/project-context-builder.mjs';
import { MULTI_INSTANCE_TYPES, SUBDIR_MAP } from '../../plugins/arckit-claude/config/doc-types.mjs';

const REPO_ROOT = resolve(import.meta.dirname, '../..');
const PLUGIN_ROOT = join(REPO_ROOT, 'plugins/arckit-claude');
const FILENAME_HOOK = join(PLUGIN_ROOT, 'hooks/validate-arc-filename.mjs');
const MANIFEST_HOOK = join(PLUGIN_ROOT, 'hooks/update-manifest.mjs');
const PAGES_HOOK = join(PLUGIN_ROOT, 'hooks/sync-guides.mjs');
const GEMINI_HOOK = join(REPO_ROOT, 'extensions/arckit-gemini/hooks/scripts/validate-filename.py');

const SECAS = { SECAS: { name: 'Security Assessment', category: 'Governance' } };

function repo(registry) {
  const root = mkdtempSync(join(tmpdir(), 'arckit-repo-doc-types-'));
  mkdirSync(join(root, 'projects', '001-demo'), { recursive: true });
  if (registry !== undefined) {
    mkdirSync(join(root, '.arckit'), { recursive: true });
    writeFileSync(
      join(root, REPO_DOC_TYPES_PATH),
      typeof registry === 'string' ? registry : JSON.stringify(registry),
    );
  }
  return root;
}

function withRepo(registry, fn) {
  const root = repo(registry);
  try {
    return fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/** The deny reason, or null when the write is allowed. */
function filenameCheck(root, relPath) {
  const r = spawnSync(process.execPath, [FILENAME_HOOK], {
    input: JSON.stringify({ tool_name: 'Write', cwd: root, tool_input: { file_path: join(root, relPath), content: '# x' } }),
    encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stderr);
  const out = r.stdout.trim();
  return out ? JSON.parse(out).hookSpecificOutput.permissionDecisionReason : null;
}

// ── loadRepoDocTypes ─────────────────────────────────────────────────────────

test('a registered code is loaded with its name and category', () => {
  withRepo({ types: SECAS }, (root) => {
    assert.deepEqual(loadRepoDocTypes(root), SECAS);
  });
});

test('a missing, malformed, oversized or wrongly shaped file adds no codes', () => {
  for (const registry of [
    undefined,
    '{ not json',
    JSON.stringify({ types: SECAS }).padEnd(70 * 1024, ' '),
    [],
    { types: [] },
    { types: 'SECAS' },
    { SECAS: SECAS.SECAS },
    'null',
  ]) {
    withRepo(registry, (root) => {
      assert.deepEqual(loadRepoDocTypes(root), {}, `registry: ${String(registry).slice(0, 40)}`);
    });
  }
  assert.deepEqual(loadRepoDocTypes(null), {});
});

test('a repository cannot redefine a built-in code or register an unsafe one', () => {
  const registry = {
    types: {
      ADR: { name: 'Not an ADR', category: 'Governance' },
      REQ: { name: 'Mine now' },
      'SECD-MOD': {},
      'X-Y': {},
      AB: {},
      ab12: {},
      '1ABC': {},
      ABCDEFGHIJK: {},
      ['__proto__']: {},
      VSCR: { name: 'Vendor Scorecard', category: 'Nonsense' },
      NONAME: 'just a string',
    },
  };
  withRepo(registry, (root) => {
    assert.deepEqual(loadRepoDocTypes(root), {
      VSCR: { name: 'Vendor Scorecard', category: 'Other' },
      NONAME: { name: 'NONAME', category: 'Other' },
    });
  });
});

test('a registered name keeps only plain text', () => {
  withRepo({ types: { SECAS: { name: '  <img src=x onerror=alert(1)>Security\n\nAssessment  ' } } }, (root) => {
    const { name } = loadRepoDocTypes(root).SECAS;
    assert.doesNotMatch(name, /[<>=\n]/);
    assert.match(name, /Security Assessment$/);
  });
});

// ── The filename check ───────────────────────────────────────────────────────

test('an unregistered made-up code is still denied, and the reason says where to register it', () => {
  withRepo(undefined, (root) => {
    const reason = filenameCheck(root, 'projects/001-demo/ARC-001-SECAS-v1.0.md');
    assert.match(reason, /Unknown document type code 'SECAS'/);
    assert.ok(reason.includes(REPO_DOC_TYPES_PATH), reason);
  });
});

test('a code registered by template-builder is allowed in the project directory', () => {
  withRepo({ types: SECAS }, (root) => {
    assert.equal(filenameCheck(root, 'projects/001-demo/ARC-001-SECAS-v1.0.md'), null);
    assert.equal(filenameCheck(root, 'projects/001-demo/ARC-001-SECAS-v1.1.md'), null);
  });
});

test('a registered code is single-instance and still gets its name corrected', () => {
  withRepo({ types: SECAS }, (root) => {
    assert.match(filenameCheck(root, 'projects/001-demo/ARC-001-SECAS-001-v1.0.md'), /Unknown document type code 'SECAS-001'/);
    assert.match(filenameCheck(root, 'projects/001-demo/ARC-1-SECAS-v1.md'), /ARC-001-SECAS-v1\.0\.md instead/);
  });
});

test('the deny reason lists the codes the repository registered', () => {
  withRepo({ types: SECAS }, (root) => {
    const reason = filenameCheck(root, 'projects/001-demo/ARC-001-VSCR-v1.0.md');
    assert.match(reason, /Registered in this repository's \.arckit\/doc-types\.json: SECAS\./);
  });
});

test('registering a built-in code does not change how it is checked', () => {
  withRepo({ types: { ADR: { name: 'Single ADR' } } }, (root) => {
    assert.match(filenameCheck(root, 'projects/001-demo/ARC-001-ADR-v1.0.md'), /decisions\/ARC-001-ADR-001-v1\.0\.md instead/);
  });
});

test('a malformed registry leaves built-in codes working', () => {
  withRepo('{ broken', (root) => {
    assert.equal(filenameCheck(root, 'projects/001-demo/ARC-001-REQ-v1.0.md'), null);
    assert.match(filenameCheck(root, 'projects/001-demo/ARC-001-SECAS-v1.0.md'), /Unknown document type code/);
  });
});

// ── AASE is multi-instance ───────────────────────────────────────────────────

test('AASE is numbered in agent-security/', () => {
  assert.ok(MULTI_INSTANCE_TYPES.has('AASE'));
  assert.equal(SUBDIR_MAP.AASE, 'agent-security');
});

test('a second AASE is allowed, and an unnumbered one is sent to the next number', () => {
  withRepo(undefined, (root) => {
    assert.equal(filenameCheck(root, 'projects/001-demo/agent-security/ARC-001-AASE-001-v1.0.md'), null);
    assert.equal(filenameCheck(root, 'projects/001-demo/agent-security/ARC-001-AASE-002-v1.0.md'), null);

    mkdirSync(join(root, 'projects/001-demo/agent-security'), { recursive: true });
    writeFileSync(join(root, 'projects/001-demo/agent-security/ARC-001-AASE-001-v1.0.md'), '# Copilot\n');
    assert.match(
      filenameCheck(root, 'projects/001-demo/ARC-001-AASE-v1.0.md'),
      /agent-security\/ARC-001-AASE-002-v1\.0\.md instead/,
    );
  });
});

// ── DEFEXC is multi-instance ─────────────────────────────────────────────────

test('DEFEXC is numbered in exceptions/', () => {
  assert.ok(MULTI_INSTANCE_TYPES.has('DEFEXC'));
  assert.equal(SUBDIR_MAP.DEFEXC, 'exceptions');
});

test('a second DEFEXC is allowed, and an unnumbered one is sent to the next number', () => {
  withRepo(undefined, (root) => {
    assert.equal(filenameCheck(root, 'projects/001-demo/exceptions/ARC-001-DEFEXC-001-v1.0.md'), null);
    assert.equal(filenameCheck(root, 'projects/001-demo/exceptions/ARC-001-DEFEXC-002-v1.0.md'), null);

    mkdirSync(join(root, 'projects/001-demo/exceptions'), { recursive: true });
    writeFileSync(join(root, 'projects/001-demo/exceptions/ARC-001-DEFEXC-001-v1.0.md'), '# GR-HOST-01\n');
    assert.match(
      filenameCheck(root, 'projects/001-demo/ARC-001-DEFEXC-v1.0.md'),
      /exceptions\/ARC-001-DEFEXC-002-v1\.0\.md instead/,
    );
  });
});

// ── Gemini's filename check mirrors it ──────────────────────────────────────

function geminiCheck(root, relPath) {
  return spawnSync('python3', [GEMINI_HOOK], {
    input: JSON.stringify({ tool_name: 'write_file', cwd: root, tool_input: { file_path: join(root, relPath), content: '# x' } }),
    encoding: 'utf8',
  });
}

test('Gemini allows a registered code and still denies an unregistered one', () => {
  withRepo({ types: SECAS }, (root) => {
    assert.equal(geminiCheck(root, 'projects/001-demo/ARC-001-SECAS-v1.0.md').status, 0);
    const denied = geminiCheck(root, 'projects/001-demo/ARC-001-VSCR-v1.0.md');
    assert.equal(denied.status, 2);
    assert.match(denied.stderr, /Registered in this repository's \.arckit\/doc-types\.json: SECAS\./);
  });
});

test('a malformed category or a deeply nested file never breaks either filename check', () => {
  // Gemini's loader once raised TypeError on a list category and
  // RecursionError on deep nesting, so its hook exited 1 and Gemini let every
  // ARC write through unchecked.
  for (const registry of [
    { types: { SECAS: { name: 'X', category: ['Governance'] } } },
    { types: { SECAS: { name: 'X', category: { Governance: true } } } },
    '['.repeat(5000),
  ]) {
    withRepo(registry, (root) => {
      if (typeof registry === 'object') {
        assert.deepEqual(loadRepoDocTypes(root), { SECAS: { name: 'X', category: 'Other' } });
      }
      assert.match(filenameCheck(root, 'projects/001-demo/ARC-1-REQ-v1.md'), /ARC-001-REQ-v1\.0\.md instead/);
      const g = geminiCheck(root, 'projects/001-demo/ARC-1-REQ-v1.md');
      assert.equal(g.status, 0, g.stderr);
      assert.match(g.stdout, /ARC-001-REQ-v1\.0\.md/);
    });
  }
});

test('Gemini sends an unnumbered AASE to agent-security/', () => {
  withRepo(undefined, (root) => {
    const r = geminiCheck(root, 'projects/001-demo/ARC-001-AASE-v1.0.md');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /agent-security\/ARC-001-AASE-001-v1\.0\.md/);
  });
});

test('Gemini sends an unnumbered DEFEXC to exceptions/', () => {
  withRepo(undefined, (root) => {
    const r = geminiCheck(root, 'projects/001-demo/ARC-001-DEFEXC-v1.0.md');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /exceptions\/ARC-001-DEFEXC-001-v1\.0\.md/);
  });
});

// ── Manifest, Pages and the project context use the registered name ─────────

test('the manifest hook lists a registered document under its name and category', () => {
  withRepo({ types: SECAS }, (root) => {
    mkdirSync(join(root, 'docs'));
    writeFileSync(join(root, 'docs/manifest.json'), JSON.stringify({ projects: [] }));
    const doc = join(root, 'projects/001-demo/ARC-001-SECAS-v1.0.md');
    writeFileSync(doc, '# Security Assessment\n');
    const r = spawnSync(process.execPath, [MANIFEST_HOOK], {
      input: JSON.stringify({ cwd: root, tool_name: 'Write', tool_input: { file_path: doc, content: '# x' } }),
      encoding: 'utf8',
    });
    assert.equal(r.status, 0, r.stderr);
    const manifest = JSON.parse(readFileSync(join(root, 'docs/manifest.json'), 'utf8'));
    const entry = manifest.projects.find((p) => p.id === '001-demo').documents
      .find((d) => d.path.endsWith('ARC-001-SECAS-v1.0.md'));
    assert.equal(entry.title, 'Security Assessment');
    assert.equal(entry.category, 'Governance');
  });
});

test('a /arckit:pages run gives a registered document its name and category', () => {
  withRepo({ types: SECAS }, (root) => {
    spawnSync('git', ['init', '-q'], { cwd: root });
    writeFileSync(join(root, 'projects/001-demo/ARC-001-SECAS-v1.0.md'), '# Security Assessment\n');
    const r = spawnSync(process.execPath, [PAGES_HOOK], {
      cwd: root,
      input: JSON.stringify({ prompt: '/arckit:pages', cwd: root }),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PLUGIN_ROOT: PLUGIN_ROOT },
      timeout: 60000,
    });
    assert.equal(r.status, 0, r.stderr);
    const manifest = JSON.parse(readFileSync(join(root, 'docs/manifest.json'), 'utf8'));
    const entry = manifest.projects.find((p) => p.id === '001-demo').documents
      .find((d) => d.path.endsWith('ARC-001-SECAS-v1.0.md'));
    assert.equal(entry.title, 'Security Assessment');
    assert.equal(entry.category, 'Governance');
    assert.equal(manifest.typeCategories.SECAS, 'Governance');
  });
});

test('the project context names a registered document by its registered name', () => {
  withRepo({ types: SECAS }, (root) => {
    writeFileSync(join(root, 'projects/001-demo/ARC-001-SECAS-v1.0.md'), '# Security Assessment\n');
    const context = buildProjectContext(root);
    assert.match(context, /ARC-001-SECAS-v1\.0\.md` \(Security Assessment\)/);
  });
});
