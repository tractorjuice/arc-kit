#!/usr/bin/env node
/**
 * #1279: a requirement cited with a project prefix, such as `001:FR-029`,
 * belongs to project 001, not to the project whose document cites it.
 *
 * The scanner dropped the prefix, so /arckit:health's ORPHAN-REQ counted IDs a
 * REQ document only cited as its own, an ADR citing `002:FR-002` covered its
 * own project's FR-002, and project 002 got no credit for it. ORPHAN-REQ now
 * counts only the IDs a REQ document defines, and builds coverage across every
 * project, keyed by project.
 *
 * Run with: node --test tests/plugin/orphan-req-prefixes.test.mjs
 */

import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  extractRequirementIds, extractRequirementRefs, extractDefinedRequirementIds, extractRequirementDetails,
} from '../../plugins/arckit-claude/hooks/hook-utils.mjs';
import { scanAllArtifacts } from '../../plugins/arckit-claude/hooks/graph-utils.mjs';
import { runGraphInject, impactReach, rankSearchRecords, scanSpecKitFeatures } from '../../plugins/arckit-claude/hooks/graph-inject.mjs';

const doc = (id, body) => `# ${id}

| Field | Value |
|---|---|
| **Document ID** | ${id} |
| **Status** | APPROVED |
| **Created Date** | 2099-01-01 |
| **Last Modified** | 2099-01-01 |

${body}
`;

// The fixture from the issue.
const FILES = {
  '001-portal/ARC-001-REQ-v1.0.md': doc('ARC-001-REQ-v1.0',
    '#### FR-001: Sign in\n\n**Priority**: MUST_HAVE\n\n#### FR-002: Sign out\n\n**Priority**: MUST_HAVE'),
  '001-portal/decisions/ARC-001-ADR-001-v1.0.md': doc('ARC-001-ADR-001-v1.0',
    '## Decision\n\nAddresses FR-001 and 002:FR-002.'),
  '002-gateway/ARC-002-REQ-v1.0.md': doc('ARC-002-REQ-v1.0',
    '#### FR-001: Route requests\n\n**Derived From**: 001:FR-029\n\n#### FR-002: Rate limit\n\n**Derived From**: 001:FR-030'),
};

function makeRepo(files = FILES) {
  const root = mkdtempSync(join(tmpdir(), 'arckit-orphan-req-'));
  for (const [rel, text] of Object.entries(files)) {
    const path = join(root, 'projects', rel);
    mkdirSync(join(path, '..'), { recursive: true });
    writeFileSync(path, text);
  }
  return root;
}

const report = root => JSON.parse(readFileSync(join(root, '.arckit', 'memory', 'health', 'report.json'), 'utf8'));
const orphanFinding = (root, project) =>
  report(root).projects.find(p => p.id === project).findings.find(f => f.rule === 'ORPHAN-REQ');

test('extractRequirementIds leaves out another project\'s prefixed ID', () => {
  const text = 'Derived From 001:FR-029; also FR-001, 002:BR-3 and NFR-SEC-001.';
  assert.deepEqual([...extractRequirementIds(text)].sort(), ['FR-001', 'NFR-SEC-001']);
  // A document's own prefix names its own requirement.
  assert.deepEqual([...extractRequirementIds(text, '001')].sort(), ['FR-001', 'FR-029', 'NFR-SEC-001']);
  assert.deepEqual([...extractRequirementIds(text, '001-portal')].sort(), ['FR-001', 'FR-029', 'NFR-SEC-001']);
});

test('extractRequirementRefs keeps the prefix and gives an unprefixed ID its own project', () => {
  const text = 'Derived From 001:FR-029; also FR-001 and 002:BR-3.';
  assert.deepEqual([...extractRequirementRefs(text, '002')].sort(), ['001:FR-029', '002:BR-3', '002:FR-001']);
});

test('extractDefinedRequirementIds counts headings and table rows, not citations', () => {
  const text = [
    '### BR-001: Book',
    '#### FR-001: Route requests',
    '**Derived From**: 001:FR-029',
    '**Relates To**: BR-001, FR-009',
    '| DR-001 | Customer record | MUST_HAVE |',
    '| Derived From | FR-010 |',
    '#### 001:FR-030: not ours',
  ].join('\n');
  assert.deepEqual([...extractDefinedRequirementIds(text)].sort(), ['BR-001', 'DR-001', 'FR-001']);
});

test('extractRequirementDetails no longer lists another project\'s cited ID as a requirement', () => {
  const ids = extractRequirementDetails(FILES['002-gateway/ARC-002-REQ-v1.0.md']).map(r => r.id).sort();
  assert.deepEqual(ids, ['FR-001', 'FR-002']);
});

test('ORPHAN-REQ keeps project prefixes apart and checks coverage across projects (#1279)', () => {
  const root = makeRepo();
  try {
    runGraphInject({ prompt: '/arckit:health', cwd: root });
    const p1 = orphanFinding(root, '001-portal');
    assert.ok(p1, '001: FR-002 has no ADR in 001; the ADR\'s 002:FR-002 is project 002\'s');
    assert.match(p1.message, /^Total requirements: 2\n/);
    assert.match(p1.message, /Requirements not referenced by any ADR, design review or traceability matrix: 1\n/);
    assert.match(p1.message, /Examples: FR-002$/);
    const p2 = orphanFinding(root, '002-gateway');
    assert.ok(p2);
    assert.match(p2.message, /^Total requirements: 2\n/, 'FR-029 and FR-030 are 001\'s, only cited here');
    assert.match(p2.message, /: 1\n/);
    assert.match(p2.message, /Examples: FR-001$/, '001\'s ADR covers 002:FR-002');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('ORPHAN-REQ with PROJECT= still reads the other projects\' coverage (#1279)', () => {
  const root = makeRepo();
  try {
    runGraphInject({ prompt: '/arckit:health PROJECT=002', cwd: root });
    const p2 = orphanFinding(root, '002-gateway');
    assert.ok(p2);
    assert.match(p2.message, /^Total requirements: 2\n/);
    assert.match(p2.message, /Examples: FR-001$/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('ORPHAN-REQ leaves out an unprefixed ID the REQ document cites but doesn\'t define (#1279)', () => {
  const root = makeRepo({
    '003-billing/ARC-003-REQ-v1.0.md': doc('ARC-003-REQ-v1.0',
      '#### FR-001: Invoice\n\n**Relates To**: BR-007\n\n#### FR-002: Refund\n\n**Derived From**: FR-009 (removed in v0.9)'),
    '003-billing/decisions/ARC-003-ADR-001-v1.0.md': doc('ARC-003-ADR-001-v1.0', 'Addresses FR-001.'),
  });
  try {
    runGraphInject({ prompt: '/arckit:health', cwd: root });
    const finding = orphanFinding(root, '003-billing');
    assert.ok(finding);
    assert.match(finding.message, /^Total requirements: 2\n/);
    assert.match(finding.message, /Examples: FR-002$/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('ORPHAN-REQ: a retired ADR in another project covers nothing (#1279)', () => {
  const files = { ...FILES };
  files['001-portal/decisions/ARC-001-ADR-001-v1.0.md'] = files['001-portal/decisions/ARC-001-ADR-001-v1.0.md']
    .replace('| APPROVED |', '| Rejected |');
  const root = makeRepo(files);
  try {
    runGraphInject({ prompt: '/arckit:health', cwd: root });
    assert.match(orphanFinding(root, '002-gateway').message, /: 2\n {2}Examples: FR-001, FR-002$/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('traceability: another project\'s prefixed citation neither adds nor covers a requirement (#1279)', () => {
  const root = makeRepo({
    ...FILES,
    '002-gateway/decisions/ARC-002-ADR-001-v1.0.md': doc('ARC-002-ADR-001-v1.0', 'Builds on 001:FR-001 and FR-002.'),
  });
  try {
    const out = runGraphInject({ prompt: '/arckit:traceability 002', cwd: root });
    const ctx = out.hookSpecificOutput.additionalContext;
    assert.ok(!/\| FR-029 \|/.test(ctx) && !/\| FR-030 \|/.test(ctx), '001\'s IDs are not 002\'s requirements');
    assert.match(ctx, /\| FR-001 \|[^\n]*\| No \| — \|/, '001:FR-001 does not cover 002\'s FR-001');
    assert.match(ctx, /\| FR-002 \|[^\n]*\| Yes \|/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('impact still reaches a document that cites a requirement with a prefix (#1279)', () => {
  const root = makeRepo();
  try {
    const graph = scanAllArtifacts(join(root, 'projects'));
    const reached = id => [...impactReach(graph, id).keys()].sort();
    assert.deepEqual(reached('001:FR-029'), ['ARC-002-REQ-v1.0']);
    // An unprefixed query reaches every document citing that ID, prefixed or not, as before.
    assert.deepEqual(reached('FR-029'), ['ARC-002-REQ-v1.0']);
    assert.deepEqual(reached('002:FR-002'), ['ARC-001-ADR-001-v1.0', 'ARC-002-REQ-v1.0']);
    assert.deepEqual(reached('001:FR-002'), ['ARC-001-REQ-v1.0']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('MISSING-TRACE: an ADR that cites only another project\'s requirement has a trace (#1279)', () => {
  const root = makeRepo({
    ...FILES,
    '001-portal/decisions/ARC-001-ADR-002-v1.0.md': doc('ARC-001-ADR-002-v1.0', 'Addresses 002:FR-001 only.'),
  });
  try {
    runGraphInject({ prompt: '/arckit:health', cwd: root });
    const traces = report(root).projects.find(p => p.id === '001-portal').findings.filter(f => f.rule === 'MISSING-TRACE');
    assert.deepEqual(traces, []);
    assert.equal(orphanFinding(root, '002-gateway'), undefined, '001\'s ADRs cover both of 002\'s requirements');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('search --id still finds a document that cites the ID with a prefix (#1279)', () => {
  const root = makeRepo();
  try {
    const graph = scanAllArtifacts(join(root, 'projects'), { withNodeMetadata: true, withPreview: true });
    const records = Object.entries(graph.nodes).map(([key, n]) => ({
      filename: `${key}.md`, project: n.project, docType: n.type, title: n.title,
      reqIds: n.reqIds, reqRefs: n.reqRefs, preview: '', controlFields: '',
    }));
    // A record that passes the filters is ranked above one that fails them.
    const passes = (r, text) => rankSearchRecords([{ filename: 'none' }, r], text)[0] === r;
    const passing = text => records.filter(r => passes(r, text)).map(r => r.filename).sort();
    assert.deepEqual(passing('--id=FR-029'), ['ARC-002-REQ-v1.0.md']);
    assert.deepEqual(passing('--id=001:FR-029'), ['ARC-002-REQ-v1.0.md']);
    assert.equal(graph.nodes['ARC-001-REQ-v1.0'].reqRefs, undefined, 'no field when nothing is cited with a prefix');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// ── Review of PR #1300 ──

test('extractDefinedRequirementIds reads bullet, bold and no-colon heading definitions', () => {
  const text = [
    '#### FR-001: Sign in',
    '#### FR-002 — Sign out',
    '### FR-003 - Reset password',
    '## NFR-SEC-001 Authentication',
    '- **DR-001**: Retain customer data 7 years',
    '* **DR-002:** Delete on request',
    '**DR-003**: Export on request',
    '1. DR-004: Archive monthly',
    '- **Relates To**: BR-007, FR-009',
    '| Depends On | FR-010 |',
    '- **Derived From**: 001:FR-029, FR-011',
  ].join('\n');
  assert.deepEqual([...extractDefinedRequirementIds(text)].sort(),
    ['DR-001', 'DR-002', 'DR-003', 'DR-004', 'FR-001', 'FR-002', 'FR-003', 'NFR-SEC-001']);
});

test('ORPHAN-REQ reports a DR written as a bullet beside headed requirements (PR #1300)', () => {
  const root = makeRepo({
    '004-records/ARC-004-REQ-v1.0.md': doc('ARC-004-REQ-v1.0',
      '#### FR-001: Sign in\n\n#### FR-002 — Sign out\n\n## Data Requirements\n\n- **DR-001**: Retain customer data 7 years'),
    '004-records/decisions/ARC-004-ADR-001-v1.0.md': doc('ARC-004-ADR-001-v1.0', 'Addresses FR-001.'),
  });
  try {
    runGraphInject({ prompt: '/arckit:health', cwd: root });
    const finding = orphanFinding(root, '004-records');
    assert.ok(finding);
    assert.match(finding.message, /^Total requirements: 3\n/);
    assert.match(finding.message, /: 2\n {2}Examples: FR-002, DR-001$/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the template notes on prefixes cite no requirement (PR #1300)', () => {
  const ROOT = join(import.meta.dirname, '..', '..');
  for (const rel of [
    'plugins/arckit-claude/templates/adr-template.md', '.arckit/templates/adr-template.md',
    'plugins/arckit-claude/templates/requirements-template.md', '.arckit/templates/requirements-template.md',
  ]) {
    const notes = readFileSync(join(ROOT, rel), 'utf8').split('\n')
      .filter(line => line.includes("another project's requirement"));
    assert.equal(notes.length, 1, rel);
    assert.deepEqual([...extractRequirementRefs(notes[0], '001')], [], `${rel}: ${notes[0]}`);
  }
});

test('search --id=001:FR-001 matches project 001\'s own documents citing FR-001 (PR #1300)', () => {
  const passes = (r, text) => rankSearchRecords([{ filename: 'none' }, r], text)[0] === r;
  const own = { filename: 'a.md', project: '001-portal', reqIds: ['FR-001'] };
  const other = { filename: 'b.md', project: '002-gateway', reqIds: ['FR-001'] };
  assert.ok(passes(own, '--id=001:FR-001'));
  assert.ok(!passes(other, '--id=001:FR-001'));
  assert.ok(passes(other, '--id=FR-001'));
});

test('a Spec Kit tag with its owning project\'s prefix counts for that project (PR #1300)', () => {
  const root = mkdtempSync(join(tmpdir(), 'arckit-speckit-prefix-'));
  try {
    const feature = join(root, 'specs', '001-booking');
    mkdirSync(feature, { recursive: true });
    writeFileSync(join(feature, 'spec.md'), '[ArcKit Project 001] Book [ArcKit 001:FR-012] [ArcKit FR-001] [ArcKit 002:FR-003]\n');
    writeFileSync(join(feature, 'tasks.md'), '- [x] T001 Slot [ArcKit 001:FR-012]\n');
    const [f] = scanSpecKitFeatures(join(root, 'specs'));
    assert.ok(f.ids.has('FR-012') && f.ids.has('FR-001'), [...f.ids].join(', '));
    assert.ok(!f.ids.has('FR-003'), 'another project\'s requirement is not this feature\'s');
    assert.deepEqual(f.taskIds['FR-012'], { total: 1, done: 1 });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// ── Second review of PR #1300 ──

const MIXED_REQ = [
  '### BR-001: Goal',
  'FR-001: The system shall sign in.',
  '**FR-002** The system shall sign out.',
  '| FR-003: Reset password | MUST_HAVE |',
  '| 1 | FR-004 | Export records |',
  '**Relates To**: BR-007',
  '**Derived From**: FR-009',
  '| Depends On | FR-010 |',
  '- **Traces To**: 002:FR-001',
].join('\n\n');

test('extractDefinedRequirementIds counts every ID mentioned other than as a citation (PR #1300)', () => {
  assert.deepEqual([...extractDefinedRequirementIds(MIXED_REQ)].sort(), ['BR-001', 'FR-001', 'FR-002', 'FR-003', 'FR-004']);
  // An ID cited on one line and stated on another is the document's.
  assert.deepEqual([...extractDefinedRequirementIds('**Relates To**: BR-001\n\nBR-001 Book a slot')], ['BR-001']);
  // A citation later in a line leaves what comes before it alone.
  assert.deepEqual([...extractDefinedRequirementIds('- FR-005: Refund (Relates To: BR-002)')], ['FR-005']);
  // The document's own prefix names its own requirement.
  assert.deepEqual([...extractDefinedRequirementIds('#### 005:FR-001: Pay', '005-pay')], ['FR-001']);
});

test('ORPHAN-REQ counts mixed-format requirements a REQ document states (PR #1300)', () => {
  const root = makeRepo({
    '005-mixed/ARC-005-REQ-v1.0.md': doc('ARC-005-REQ-v1.0', MIXED_REQ),
    '005-mixed/decisions/ARC-005-ADR-001-v1.0.md': doc('ARC-005-ADR-001-v1.0', 'Addresses BR-001.'),
  });
  try {
    runGraphInject({ prompt: '/arckit:health', cwd: root });
    const finding = orphanFinding(root, '005-mixed');
    assert.match(finding.message, /^Total requirements: 5\n/);
    assert.match(finding.message, /: 4\n {2}Examples: FR-001, FR-002, FR-003, FR-004$/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a Spec Kit task line naming one requirement in both forms counts once (PR #1300)', () => {
  const root = mkdtempSync(join(tmpdir(), 'arckit-speckit-dup-'));
  try {
    const feature = join(root, 'specs', '001-booking');
    mkdirSync(feature, { recursive: true });
    writeFileSync(join(feature, 'spec.md'), '[ArcKit Project 001] Book [ArcKit FR-012]\n');
    writeFileSync(join(feature, 'tasks.md'), '- [x] T001 Slot [ArcKit FR-012] [ArcKit 001:FR-012]\n- [ ] T002 API [ArcKit 001:FR-012]\n');
    const [f] = scanSpecKitFeatures(join(root, 'specs'));
    assert.deepEqual(f.taskIds['FR-012'], { total: 2, done: 1 });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('impact and search tell the model what a prefixed requirement key means (PR #1300)', () => {
  const root = makeRepo();
  try {
    for (const prompt of ['/arckit:impact 001:FR-029', '/arckit:search --id=001:FR-029']) {
      const ctx = runGraphInject({ prompt, cwd: root }).hookSpecificOutput.additionalContext;
      assert.match(ctx, /`NNN:ID`/, prompt);
      assert.match(ctx, /bare/, prompt);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the commands that read requirement IDs state the project-prefix rule (PR #1300)', () => {
  const ROOT = join(import.meta.dirname, '..', '..');
  for (const name of ['impact', 'search', 'traceability', 'analyze', 'health']) {
    const text = readFileSync(join(ROOT, 'plugins/arckit-claude/commands', `${name}.md`), 'utf8');
    assert.match(text, /\*\*Project prefixes\*\*:[^\n]*`001:FR-029`[^\n]*project 001's/, name);
  }
});

function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
}

test('docs/health.json counts no coverage from a project Git ignores (PR #1300)', () => {
  const root = makeRepo({
    ...FILES,
    '003-private/decisions/ARC-003-ADR-001-v1.0.md': doc('ARC-003-ADR-001-v1.0', 'Addresses 001:FR-002.'),
  });
  try {
    git(root, 'init', '-q');
    writeFileSync(join(root, '.gitignore'), 'projects/003-private/\n');
    for (const prompt of ['/arckit:health', '/arckit:health PROJECT=001']) {
      runGraphInject({ prompt, cwd: root });
      // The full report, which stays on this machine, counts the ignored project's ADR.
      assert.equal(orphanFinding(root, '001-portal'), undefined, prompt);
      const site = JSON.parse(readFileSync(join(root, 'docs', 'health.json'), 'utf8'));
      const rules = site.projects.find(p => p.id === '001-portal').findings.map(f => f.rule);
      assert.deepEqual(rules, ['ORPHAN-REQ'], prompt);
      assert.equal(site.byType['ORPHAN-REQ'], prompt.includes('PROJECT') ? 1 : 2, prompt);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// ── Third review of PR #1300 ──

test('traceability and analyze keep a requirement a REQ document names with its own prefix (PR #1300)', () => {
  const root = makeRepo({
    '002-gateway/ARC-002-REQ-v1.0.md': doc('ARC-002-REQ-v1.0',
      '#### FR-001: Route\n\n#### FR-002: Limit\n\nAlso 002:FR-003 must log every request.'),
  });
  try {
    const trac = runGraphInject({ prompt: '/arckit:traceability 002', cwd: root }).hookSpecificOutput.additionalContext;
    assert.match(trac, /\| FR-003 \|/);
    const analyze = runGraphInject({ prompt: '/arckit:analyze 002', cwd: root }).hookSpecificOutput.additionalContext;
    assert.match(analyze, /- \*\*FR-003\*\*/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('traceability and analyze credit another project\'s document that cites the requirement with its prefix (PR #1300)', () => {
  const root = makeRepo({
    ...FILES,
    // A rejected ADR covers nothing.
    '001-portal/decisions/ARC-001-ADR-002-v1.0.md': doc('ARC-001-ADR-002-v1.0', 'Addresses 002:FR-001.')
      .replace('| APPROVED |', '| Rejected |'),
  });
  try {
    const trac = runGraphInject({ prompt: '/arckit:traceability 002', cwd: root }).hookSpecificOutput.additionalContext;
    assert.match(trac, /\| FR-002 \|[^\n]*\| Yes \|[^\n]*ARC-001-ADR-001-v1\.0\.md/);
    assert.match(trac, /\| FR-001 \|[^\n]*\| No \| — \|/);
    const orphans = trac.slice(trac.indexOf('Orphan Requirements'));
    assert.ok(!/FR-002/.test(orphans.split('\n###')[0]), 'FR-002 is not an orphan');
    const analyze = runGraphInject({ prompt: '/arckit:analyze 002', cwd: root }).hookSpecificOutput.additionalContext;
    const analyzeOrphans = analyze.slice(analyze.indexOf('### Orphan Requirements')).split('\n###')[0];
    assert.match(analyzeOrphans, /\*\*FR-001\*\*/);
    assert.ok(!/FR-002/.test(analyzeOrphans), 'FR-002 is not an orphan');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
