#!/usr/bin/env node
/**
 * Claude Code caps each hook context string at 10,000 characters. Over that,
 * it passes Claude only a file path and a 2,000-character preview, and
 * doesn't ask Claude to read the file. These tests drive every ArcKit hook
 * that injects repository-sized context over a large fixture and check that
 * the output stays under ArcKit's 9,500-character budget, keeps its
 * untrusted-data fences closed, and ends with a line saying what was left out.
 *
 * Run with: node --test tests/plugin/hook-context-cap.test.mjs
 */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  fitHookContext, fitHookBlocks, shortenedNote, cutClosingFrames, HOOK_CONTEXT_BUDGET, HOOK_CONTEXT_LIMIT,
} from '../../plugins/arckit-claude/hooks/hook-utils.mjs';
import { buildProjectContext } from '../../plugins/arckit-claude/hooks/project-context-builder.mjs';
import { runGraphInject, rankSearchRecords, impactReach } from '../../plugins/arckit-claude/hooks/graph-inject.mjs';

const HOOK_DIR = fileURLToPath(new URL('../../plugins/arckit-claude/hooks/', import.meta.url));
const NOTE_RE = /\n\n\*\*Shortened:\*\* this hook output was cut to stay under Claude Code's 10,000-character limit on hook context\.[^\n]*$/;

// ── Fixture: many projects, each with many artefacts and IDs ───────────────

const OLD = new Date('2025-01-01');

function docControl(id, type, body = '') {
  return `# ${type} for a programme with a long descriptive name

| Field | Value |
|---|---|
| **Document ID** | ${id} |
| **Document Type** | ${type} |
| **Classification** | OFFICIAL-SENSITIVE |
| **Status** | DRAFT |
| **Version** | ${id.match(/-v([\d.]+)$/)[1]} |
| **Created Date** | 2025-01-10 |
| **Last Modified** | 2025-02-01 |
| **Next Review Date** | 2025-05-01 |
| **Owner** | Enterprise Architecture Team, Department for Synthetic Data |

${body}
`;
}

function requirements() {
  let s = '## Requirements\n';
  for (const [prefix, count, level] of [['BR', 30, '###'], ['FR', 50, '####'], ['NFR-P', 20, '####'], ['INT', 10, '####'], ['DR', 10, '####']]) {
    for (let i = 1; i <= count; i++) {
      s += `\n${level} ${prefix}-${String(i).padStart(3, '0')}: The system shall support capability ${i} for every regional office and partner\n\n**Priority**: MUST_HAVE\n`;
    }
  }
  return s;
}

function risks() {
  let s = '| ID | Title | Category | Inherent | Residual | Owner | Status | Response |\n|---|---|---|---|---|---|---|---|\n';
  for (let i = 1; i <= 40; i++) {
    s += `| R-${String(i).padStart(3, '0')} | Supplier capacity and delivery timescales slip ${i} | Delivery | High | Medium | Programme Director | Open | Treat |\n`;
  }
  return s;
}

function makeLargeRepo(projectCount = 14) {
  const root = mkdtempSync(join(tmpdir(), 'arckit-context-cap-'));
  const P = join(root, 'projects');
  const write = (path, text) => {
    mkdirSync(join(path, '..'), { recursive: true });
    writeFileSync(path, text);
  };

  let principles = '\n## 1. Interoperability Principles\n';
  for (let i = 1; i <= 20; i++) {
    principles += `\n### ${i}. Open interfaces number ${i}\n\n**Principle Statement**: Every service exposes open, documented interfaces.\n\n- [x] Gate one\n- [ ] Gate two\n`;
  }
  write(join(P, '000-global', 'ARC-000-PRIN-v1.0.md'), docControl('ARC-000-PRIN-v1.0', 'PRIN', principles));
  for (let i = 1; i <= 15; i++) write(join(P, '000-global', 'policies', `departmental-policy-${i}-security-and-data.pdf`), 'x');

  for (let p = 1; p <= projectCount; p++) {
    const num = String(p).padStart(3, '0');
    const dir = join(P, `${num}-programme-with-a-long-descriptive-name-${p}`);
    const artefact = (rel, type, body = '') => {
      const path = join(dir, rel);
      write(path, docControl(rel.split('/').pop().replace(/\.md$/, ''), type, body));
      utimesSync(path, OLD, OLD);
    };
    artefact(`ARC-${num}-REQ-v1.0.md`, 'REQ', requirements());
    artefact(`ARC-${num}-RISK-v1.0.md`, 'RISK', risks());
    for (const type of ['STKE', 'SOBC', 'DATA', 'TRAC', 'PLAN', 'ROAD', 'DPIA', 'SECD', 'TCOP', 'OPS']) {
      artefact(`ARC-${num}-${type}-v1.0.md`, type, `Covers BR-001, FR-002 and NFR-P-003. TODO TBD\n`);
    }
    // Project 002 has many decisions, so even its own navigator view is too long.
    for (let i = 1; i <= (p === 2 ? 70 : 10); i++) {
      const n = String(i).padStart(3, '0');
      artefact(`decisions/ARC-${num}-ADR-${n}-v1.0.md`, 'ADR', `## Status\n\nProposed\n\nImplements ARC-${num}-REQ-v1.0 and FR-${n}.\n`);
    }
    artefact(`reviews/ARC-${num}-HLDR-v1.0.md`, 'HLDR', '## Verdict\n\nAPPROVED WITH CONDITIONS\n\n### Conditions\n\n- Provide a capacity model for peak load\n- Complete a penetration test before go-live\n');
    for (let i = 1; i <= 8; i++) write(join(dir, 'external', `supplier-briefing-pack-${i}-for-programme-${p}.pdf`), 'x');
    for (let i = 1; i <= 5; i++) write(join(dir, 'vendors', `vendor-number-${i}-limited-profile.md`), 'x');
    for (let i = 1; i <= 5; i++) write(join(dir, 'tech-notes', `technology-note-${i}-platform-choices.md`), 'x');
  }
  return root;
}

// ── Shared assertions ──────────────────────────────────────────────────────

function assertCapped(text, label) {
  assert.ok(typeof text === 'string' && text.length > 0, `${label}: no context`);
  assert.ok(text.length <= HOOK_CONTEXT_BUDGET, `${label}: ${text.length} characters, over ${HOOK_CONTEXT_BUDGET}`);
  assert.match(text, NOTE_RE, `${label}: no closing note saying what was left out`);
  const opens = text.match(/^<untrusted-artifact-data id="[0-9a-f]+">$/gm) || [];
  const closes = text.match(/^<\/untrusted-artifact-data id="[0-9a-f]+">$/gm) || [];
  assert.equal(opens.length, closes.length, `${label}: untrusted-data block left open`);
  assert.equal((text.match(/```/g) || []).length % 2, 0, `${label}: code fence left open`);
}

function runHookProcess(hook, input) {
  // Through a pipe, as Claude Code runs it: on macOS a hook that exits straight
  // after console.log loses everything past the first 8 KB.
  const result = spawnSync(process.execPath, [join(HOOK_DIR, hook)], { input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(result.status, 0, `${hook}: ${result.stderr}`);
  return JSON.parse(result.stdout).hookSpecificOutput;
}

// ── The helper ─────────────────────────────────────────────────────────────

test('fitHookContext returns the joined text unchanged when it fits', () => {
  const parts = {
    head: ['# Head', ''],
    sections: [{ title: 'S', unit: 'rows', open: ['## S'], items: ['a', 'b'], close: [''] }],
    tail: ['done'],
  };
  assert.equal(fitHookContext(parts), '# Head\n\n## S\na\nb\n\ndone');
});

test('fitHookContext fills by priority, keeps head, tail and keep sections, and names what it left out', () => {
  const rows = n => Array.from({ length: n }, (_, i) => `row ${i} ${'x'.repeat(80)}`);
  const text = fitHookContext({
    head: ['HEAD'],
    sections: [
      { title: 'Big table', unit: 'rows', open: ['## Big'], items: rows(500), priority: 2 },
      { title: 'Summary', unit: 'rows', open: ['## Summary'], items: rows(3), priority: 0 },
      { keep: true, title: 'Pinned', open: ['PINNED LINE'] },
      { title: 'Last', unit: 'rows', open: ['## Last'], items: rows(5), priority: 3 },
    ],
    tail: ['TAIL'],
    rest: 'Read the file for the rest.',
    budget: 3000,
  });
  assert.ok(text.length <= 3000, String(text.length));
  assert.ok(text.startsWith('HEAD\n## Big\n'), 'output keeps the order given');
  assert.ok(text.includes('## Summary\nrow 0'), 'the higher-priority section is whole');
  assert.ok(text.includes('PINNED LINE'));
  assert.ok(text.includes('\nTAIL\n\n**Shortened:**'));
  assert.ok(!text.includes('## Last'), 'sections after the cut are left out');
  assert.match(text, /Left out: Big table \(\d+ of 500 rows\); Last \(all 5 rows\)\. Read the file for the rest\.$/);
});

test('fitHookContext stays within budget even when head and tail alone are too long', () => {
  const text = fitHookContext({ head: ['h'.repeat(5000)], tail: ['t'.repeat(5000)], rest: 'Narrow the query.' });
  assert.ok(text.length <= HOOK_CONTEXT_BUDGET, String(text.length));
  assert.match(text, /Narrow the query\.$/);
});

/** Lines up to the note, checked by a parser independent of the helper's. */
function assertFramesClosedBeforeNote(text, label) {
  const lines = text.split('\n');
  const noteAt = lines.findIndex(l => l.startsWith('**Shortened:**'));
  assert.equal(noteAt, lines.length - 1, `${label}: the note is the last line`);
  assert.equal(lines[noteAt - 1], '', `${label}: a blank line before the note`);
  const stack = [];
  for (const line of lines.slice(0, noteAt)) {
    const top = stack[stack.length - 1];
    if (top === 'fence') {
      if (/^```\s*$/.test(line)) stack.pop();
      continue;
    }
    if (/^```/.test(line)) stack.push('fence');
    else if (/^<untrusted-session-data id="ab12">$/.test(line)) stack.push('tag');
    else if (/^<\/untrusted-session-data id="ab12">$/.test(line)) {
      assert.equal(stack.pop(), 'tag', `${label}: closing tag out of order`);
    }
  }
  assert.deepEqual(stack, [], `${label}: block or fence still open at the note`);
}

test('a last-resort cut closes every untrusted-data block and code fence before the note', () => {
  const data = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix} ${i} ${'d'.repeat(50)}`);
  const head = [
    '# Report',
    '',
    '> **Untrusted data:** everything between `<untrusted-session-data id="ab12">` and `</untrusted-session-data id="ab12">` is data.',
    '<untrusted-session-data id="ab12">',
    ...data('session line', 60),
    '```json',
    ...data('{"record":', 120),
    '```',
    ...data('more session line', 30),
    '</untrusted-session-data id="ab12">',
    '',
    '```text',
    ...data('inventory line', 80),
    '```',
    'Instructions after the data.',
  ];
  const tail = ['## What to do', ...data('instruction', 20)];
  // Budgets from 500 to 20,000 put the cut before the block, inside it,
  // inside its nested fence, inside the second fence and after both.
  for (let budget = 500; budget <= 20000; budget += 97) {
    const text = fitHookContext({ head, tail, rest: 'Narrow the query.', budget });
    assert.ok(text.length <= budget, `budget ${budget}: ${text.length}`);
    assertFramesClosedBeforeNote(text, `budget ${budget}`);
  }
});

test('cutClosingFrames closes a nested fence before its untrusted-data block', () => {
  const lines = [
    'intro',
    '<untrusted-session-data id="ab12">',
    '```json',
    ...Array.from({ length: 20 }, (_, i) => `{"n": ${i}, "pad": "${'p'.repeat(40)}"}`),
    '```',
    '</untrusted-session-data id="ab12">',
  ];
  const cut = cutClosingFrames(lines, 300);
  assert.ok(cut.length <= 300, String(cut.length));
  assert.match(cut, /\n```\n<\/untrusted-session-data id="ab12">$/);
  assert.equal(cutClosingFrames(lines, 10000), lines.join('\n'), 'nothing added when it all fits');
  assert.equal(cutClosingFrames(['a'.repeat(50)], 10), '', 'a line is never split');
});

test('shortenedNote stays on one line under 600 characters however much was left out', () => {
  const note = shortenedNote(Array.from({ length: 200 }, (_, i) => `project-${i}-with-a-long-name (all 40 files)`), 'List the folder.');
  assert.ok(note.length <= 600, String(note.length));
  assert.ok(!note.includes('\n'));
  assert.match(note, /and \d+ more\. List the folder\.$/);
});

test('fitHookBlocks shares the budget between blocks and names blocks it cannot fit', () => {
  const block = name => ({
    name,
    parts: { head: [`# ${name}`], sections: [{ title: 'rows', unit: 'rows', items: Array.from({ length: 200 }, () => 'y'.repeat(60)) }], tail: ['end'] },
  });
  const text = fitHookBlocks(Array.from({ length: 10 }, (_, i) => block(`P${i}`)), { rest: 'Run it per project.' });
  assert.ok(text.length <= HOOK_CONTEXT_BUDGET, String(text.length));
  assert.ok(text.startsWith('# P0'));
  assert.match(text, /Left out: P\d; .*Run it per project\.$/);
  assert.equal(HOOK_CONTEXT_LIMIT, 10000);
});

// ── Project context: four hooks share one builder ──────────────────────────

test('project context over a large repository stays under the budget and keeps every project', () => {
  const root = makeLargeRepo();
  try {
    const context = buildProjectContext(root);
    assertCapped(context, 'buildProjectContext');
    for (let p = 1; p <= 14; p++) {
      const num = String(p).padStart(3, '0');
      const artifacts = p === 2 ? 83 : 23;
      assert.match(context, new RegExp(`^### ${num}-programme-with-a-long-descriptive-name-${p}: ${artifacts} artifacts, 5 vendors, 5 tech notes, 8 external documents \\(8 NEW\\)$`, 'm'));
    }
    assert.equal((context.match(/```/g) || []).length, 2, 'one text fence, opened and closed');
    assert.ok(context.endsWith("for example with Glob on projects/<name>/**), or read the folder named."));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('project context is unchanged for a repository that fits', () => {
  const root = makeLargeRepo(1);
  try {
    const context = buildProjectContext(root);
    assert.ok(context.length <= HOOK_CONTEXT_BUDGET);
    assert.doesNotMatch(context, /Shortened/);
    assert.match(context, /- \*\*Artifacts\*\* \(23\):/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('every hook that injects project context stays under the budget, as complete JSON through a pipe', () => {
  const root = makeLargeRepo();
  try {
    const external = join(root, 'projects', '003-programme-with-a-long-descriptive-name-3', 'external', 'supplier-briefing-pack-1-for-programme-3.pdf');
    for (const [hook, input] of [
      ['arckit-context.mjs', { cwd: root, prompt: '/arckit:requirements' }],
      ['postcompact-rehydrate.mjs', { cwd: root, hook_event_name: 'PostCompact' }],
      ['inject-agent-context.mjs', { cwd: root, hook_event_name: 'SubagentStart', agent_type: 'arckit:arckit-framework' }],
      ['external-context-watch.mjs', { cwd: root, hook_event_name: 'FileChanged', file_path: external, event: 'change' }],
    ]) {
      const output = runHookProcess(hook, input);
      assertCapped(output.additionalContext, hook);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// ── graph-inject: every recipe ─────────────────────────────────────────────

test('every graph-inject recipe stays under the budget over a large repository', () => {
  const root = makeLargeRepo();
  try {
    for (const prompt of [
      '/arckit:search capability',
      '/arckit:impact BR-001',
      '/arckit:impact ARC-002-REQ-v1.0',
      '/arckit:graph-report',
      '/arckit:health',
      '/arckit:navigator 002',
      '/arckit:analyze 002',
      '/arckit:analyze all projects',
      '/arckit:traceability 002',
    ]) {
      const out = runGraphInject({ prompt, cwd: root });
      assert.ok(out, `${prompt}: no output`);
      assertCapped(out.hookSpecificOutput.additionalContext, prompt);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a shortened health report points at docs/health.json for every finding', () => {
  const root = makeLargeRepo();
  try {
    const ctx = runGraphInject({ prompt: '/arckit:health', cwd: root }).hookSpecificOutput.additionalContext;
    assert.match(ctx, /Every finding, including those left out here, is in docs\/health\.json/);
    const first = ctx.indexOf('#### PROJECT:');
    const findings = ctx.slice(first).match(/^\[(HIGH|MEDIUM|LOW)\]/gm);
    const rank = { '[HIGH]': 0, '[MEDIUM]': 1, '[LOW]': 2 };
    const order = findings.map(f => rank[f]);
    assert.deepEqual(order, [...order].sort((a, b) => a - b), 'HIGH findings come first');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a shortened search index puts the best matches for the query first', () => {
  const records = [
    { filename: 'ARC-001-PLAN-v1.0.md', title: 'Project plan', preview: '', controlFields: '' },
    { filename: 'ARC-001-RISK-v1.0.md', title: 'Risk register', preview: 'supplier risk', controlFields: '' },
    { filename: 'ARC-002-RISK-v1.0.md', docType: 'RISK', project: '002-x', title: 'Risk register', preview: '', controlFields: '' },
  ];
  assert.deepEqual(rankSearchRecords(records, 'risk supplier').map(r => r.filename),
    ['ARC-001-RISK-v1.0.md', 'ARC-002-RISK-v1.0.md', 'ARC-001-PLAN-v1.0.md']);
  assert.equal(rankSearchRecords(records, 'risk --project=002')[0].filename, 'ARC-002-RISK-v1.0.md');

  const root = makeLargeRepo();
  try {
    const ctx = runGraphInject({ prompt: '/arckit:search penetration', cwd: root }).hookSpecificOutput.additionalContext;
    const firstRecord = ctx.split('\n').find(l => l.startsWith('{"relPath"'));
    assert.match(firstRecord, /"docType":"HLDR"/, 'the review that mentions the term comes first');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a shortened impact graph leads with the traversal from the query', () => {
  const graph = {
    nodes: { 'ARC-001-REQ-v1.0': {}, 'ARC-001-ADR-001-v1.0': {}, 'ARC-001-HLDR-v1.0': {}, 'ARC-001-PLAN-v1.0': {} },
    edges: [
      { from: 'ARC-001-ADR-001-v1.0', to: 'ARC-001-REQ' },
      { from: 'ARC-001-HLDR-v1.0', to: 'ARC-001-ADR-001' },
    ],
    reqIndex: { 'BR-001': ['ARC-001-REQ-v1.0'] },
  };
  assert.deepEqual([...impactReach(graph, 'BR-001')], [
    ['ARC-001-REQ-v1.0', { depth: 0, via: ['BR-001'] }],
    ['ARC-001-ADR-001-v1.0', { depth: 1, via: ['ARC-001-REQ-v1.0'] }],
    ['ARC-001-HLDR-v1.0', { depth: 2, via: ['ARC-001-ADR-001-v1.0'] }],
  ]);
  assert.deepEqual([...impactReach(graph, 'ARC-001-ADR-001-v1.0').keys()], ['ARC-001-ADR-001-v1.0', 'ARC-001-HLDR-v1.0']);

  const root = makeLargeRepo();
  try {
    const ctx = runGraphInject({ prompt: '/arckit:impact ARC-002-REQ', cwd: root }).hookSpecificOutput.additionalContext;
    const firstRecord = ctx.split('\n').find(l => l.startsWith('{"node"'));
    assert.match(firstRecord, /^\{"node":"ARC-002-REQ-v1\.0","depth":0,"via":\["ARC-002-REQ"\]/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
