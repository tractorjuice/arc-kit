#!/usr/bin/env node
/**
 * The project scan reads every folder ArcKit writes documents to.
 *
 * - #1208: the scan read a hand-written list of six subfolders, so documents
 *   in procurement/ (G-Cloud, DOS), agent-security/, exceptions/, audits/,
 *   changes/ and framework/ were missing from navigator, health, impact,
 *   search, graph-report, analyze and traceability. It now takes the list
 *   from SUBDIR_MAP.
 * - The SessionStart hook kept its own five-folder list to decide whether an
 *   external file is newer than the project's latest document, so a project
 *   whose newest document was in research/, procurement/ or a vendor's folder
 *   was told its external files were new. It now uses the scan's folders.
 * - #1207: /arckit:navigator NNN dropped 000-global with the project filter,
 *   so it always said the global principles were missing.
 * - A reference to a hyphenated type (SECD-MOD, PRIN-COMP) became an edge to
 *   its first word (SECD, PRIN), so it pointed at a different document type.
 * - The Codex extension keeps its own copies of graph-utils.mjs (identical)
 *   and hook-utils.mjs (hand-maintained), which need the same fixes.
 *
 * Run with: node --test tests/plugin/project-scan-folders.test.mjs
 */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  scanAllArtifacts, ARTIFACT_SUBDIRS,
} from '../../plugins/arckit-claude/hooks/graph-utils.mjs';
import { runGraphInject } from '../../plugins/arckit-claude/hooks/graph-inject.mjs';
import { SUBDIR_MAP } from '../../plugins/arckit-claude/config/doc-types.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '../..');
const CLAUDE_HOOKS = join(REPO, 'plugins/arckit-claude/hooks');
const CODEX_HOOKS = join(REPO, 'extensions/arckit-codex/hooks');

function doc(id, status = 'DRAFT') {
  return `# ${id}

| Field | Value |
|---|---|
| **Document ID** | ${id} |
| **Status** | ${status} |
| **Version** | ${id.match(/-v([\d.]+)$/)[1]} |
| **Created Date** | 2026-11-01 |
| **Last Modified** | 2026-11-01 |
`;
}

function write(root, rel, content) {
  const fp = join(root, rel);
  mkdirSync(dirname(fp), { recursive: true });
  writeFileSync(fp, content);
  return fp;
}

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'arckit-scan-folders-'));
  write(root, 'projects/000-global/ARC-000-PRIN-v1.0.md', doc('ARC-000-PRIN-v1.0', 'APPROVED'));
  write(root, 'projects/001-portal/ARC-001-REQ-v1.0.md', doc('ARC-001-REQ-v1.0'));
  write(root, 'projects/001-portal/procurement/ARC-001-GCLD-v1.0.md', doc('ARC-001-GCLD-v1.0'));
  write(root, 'projects/001-portal/procurement/ARC-001-GCLD-v1.1.md', doc('ARC-001-GCLD-v1.1'));
  write(root, 'projects/001-portal/agent-security/ARC-001-AASE-001-v1.0.md', doc('ARC-001-AASE-001-v1.0'));
  write(root, 'projects/001-portal/exceptions/ARC-001-DEFEXC-001-v1.0.md', doc('ARC-001-DEFEXC-001-v1.0'));
  write(root, 'projects/002-other/ARC-002-REQ-v1.0.md', doc('ARC-002-REQ-v1.0'));
  return root;
}

test('every SUBDIR_MAP folder is scanned, the original six first and in their old order', () => {
  for (const folder of new Set(Object.values(SUBDIR_MAP))) {
    assert.ok(ARTIFACT_SUBDIRS.includes(folder), `${folder}/ is not scanned`);
  }
  assert.deepEqual(
    ARTIFACT_SUBDIRS.slice(0, 6),
    ['decisions', 'diagrams', 'wardley-maps', 'data-contracts', 'reviews', 'research'],
  );
  assert.equal(new Set(ARTIFACT_SUBDIRS).size, ARTIFACT_SUBDIRS.length);
});

test('documents in procurement/, agent-security/ and exceptions/ are scanned (#1208)', () => {
  const root = fixture();
  try {
    const { nodes } = scanAllArtifacts(join(root, 'projects'), { withNodeMetadata: true });
    const paths = Object.values(nodes).map(n => n.path);
    for (const p of [
      'projects/001-portal/procurement/ARC-001-GCLD-v1.0.md',
      'projects/001-portal/procurement/ARC-001-GCLD-v1.1.md',
      'projects/001-portal/agent-security/ARC-001-AASE-001-v1.0.md',
      'projects/001-portal/exceptions/ARC-001-DEFEXC-001-v1.0.md',
    ]) {
      assert.ok(paths.includes(p), `${p} missing from the scan`);
    }
    assert.equal(nodes['ARC-001-GCLD-v1.0'].subdir, 'procurement');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a project filter keeps 000-global unless the caller excludes it (#1207)', () => {
  const root = fixture();
  try {
    const projectsDir = join(root, 'projects');
    assert.deepEqual(
      scanAllArtifacts(projectsDir, { projectFilter: '001' }).projects.sort(),
      ['000-global', '001-portal'],
    );
    assert.deepEqual(scanAllArtifacts(projectsDir, { projectFilter: '001', excludeGlobal: true }).projects, ['001-portal']);
    assert.deepEqual(scanAllArtifacts(projectsDir, { projectFilter: '000-global' }).projects, ['000-global']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('/arckit:navigator NNN finds the global principles and counts procurement documents', () => {
  const root = fixture();
  try {
    const out = runGraphInject({ prompt: '/arckit:navigator 001', cwd: root });
    assert.ok(out, 'no navigator output');
    const context = out.hookSpecificOutput.additionalContext;
    assert.match(context, /\*\*Global principles\*\*: present \(000-global\)/);
    assert.doesNotMatch(context, /NOT FOUND/);
    assert.match(context, /ARC-001-GCLD-v1\.1/);
    // 000-global is scanned for the principles line only, not reported as a project.
    assert.doesNotMatch(context, /ARC-000-PRIN-v1\.0/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a framework overview is scanned without hiding orphan documents', () => {
  // framework/ is scanned now, and the overview's Document Map names every
  // document by ID. Those are an index, not links: recorded as edges they
  // connected every document and the navigator stopped reporting orphans.
  const root = mkdtempSync(join(tmpdir(), 'arckit-scan-fwrk-'));
  try {
    write(root, 'projects/001-x/ARC-001-REQ-v1.0.md', doc('ARC-001-REQ-v1.0'));
    write(root, 'projects/001-x/decisions/ARC-001-ADR-001-v1.0.md', doc('ARC-001-ADR-001-v1.0'));
    write(root, 'projects/001-x/framework/ARC-001-FWRK-v1.0.md',
      `${doc('ARC-001-FWRK-v1.0')}\n| ARC-001-REQ-v1.0 | Requirements |\n| ARC-001-ADR-001-v1.0 | Decision |\n`);
    const { nodes, edges } = scanAllArtifacts(join(root, 'projects'), {});
    assert.equal(nodes['ARC-001-FWRK-v1.0'].path, 'projects/001-x/framework/ARC-001-FWRK-v1.0.md');
    assert.deepEqual(edges.filter(e => e.from === 'ARC-001-FWRK-v1.0'), []);
    const context = runGraphInject({ prompt: '/arckit:navigator 001', cwd: root }).hookSpecificOutput.additionalContext;
    const orphans = context.slice(context.indexOf('Orphan'));
    assert.match(orphans, /ARC-001-REQ-v1\.0/);
    assert.match(orphans, /ARC-001-ADR-001-v1\.0/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a reference to a hyphenated type code links to that type, not its first word', () => {
  const root = mkdtempSync(join(tmpdir(), 'arckit-scan-compound-'));
  try {
    write(root, 'projects/001-x/ARC-001-REQ-v1.0.md',
      `${doc('ARC-001-REQ-v1.0')}\nSee ARC-001-SECD-v1.0, ARC-001-SECD-MOD-v1.0 and ARC-001-PRIN-COMP-v1.0.\n`);
    write(root, 'projects/001-x/ARC-001-SECD-MOD-v1.0.md', doc('ARC-001-SECD-MOD-v1.0'));
    const { edges } = scanAllArtifacts(join(root, 'projects'), {});
    assert.deepEqual(
      edges.filter(e => e.from === 'ARC-001-REQ-v1.0').map(e => e.to).sort(),
      ['ARC-001-PRIN-COMP', 'ARC-001-SECD', 'ARC-001-SECD-MOD'],
    );
    assert.deepEqual(edges.filter(e => e.from === 'ARC-001-SECD-MOD-v1.0'), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

function runSessionStart(cwd) {
  const result = spawnSync('node', [join(CLAUDE_HOOKS, 'arckit-session.mjs')], {
    input: JSON.stringify({ hook_event_name: 'SessionStart', cwd }),
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout).hookSpecificOutput?.additionalContext || '';
}

for (const rel of [
  'research/ARC-003-RSCH-001-v1.0.md',
  'procurement/ARC-003-GCLD-v1.0.md',
  'vendors/acme/ARC-003-HLDR-v1.0.md',
]) {
  test(`SessionStart counts a newer document in ${rel.split('/').slice(0, -1).join('/')}/ as taking the external file in`, () => {
    const root = mkdtempSync(join(tmpdir(), 'arckit-session-folders-'));
    try {
      const older = new Date('2026-11-01T00:00:00Z');
      const newer = new Date('2026-11-02T00:00:00Z');
      const ext = write(root, 'projects/003-sorted/external/briefing.pdf', '');
      utimesSync(ext, older, older);
      const docPath = write(root, `projects/003-sorted/${rel}`, doc(rel.split('/').pop().replace(/\.md$/, '')));
      utimesSync(docPath, newer, newer);
      assert.doesNotMatch(runSessionStart(root), /briefing\.pdf/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
}

test('the Codex extension carries the same scan and principles parser', () => {
  assert.equal(
    readFileSync(join(CODEX_HOOKS, 'graph-utils.mjs'), 'utf8'),
    readFileSync(join(CLAUDE_HOOKS, 'graph-utils.mjs'), 'utf8'),
    'extensions/arckit-codex/hooks/graph-utils.mjs differs from the plugin copy',
  );
  const extract = src => src.match(/^export function extractPrinciples[\s\S]*?^}/m)?.[0];
  const claude = extract(readFileSync(join(CLAUDE_HOOKS, 'hook-utils.mjs'), 'utf8'));
  assert.ok(claude, 'extractPrinciples not found');
  assert.equal(
    extract(readFileSync(join(CODEX_HOOKS, 'hook-utils.mjs'), 'utf8')),
    claude,
    'the Codex extractPrinciples differs from the plugin copy',
  );
});
