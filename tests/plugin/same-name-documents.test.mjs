#!/usr/bin/env node
/**
 * #1174: two documents with the same file name are both scanned.
 *
 * /arckit:hld-review saves each vendor's review as ARC-001-HLDR-v1.0.md in
 * vendors/<vendor>/, so two vendors reviewed at v1.0 share a file name. The
 * scan keyed documents by file name, kept one and dropped the other from
 * health, search, impact, navigator and the pages manifest. The first now
 * keeps the bare ID, so a repository without a clash scans as before, and a
 * later one is keyed by its path under projects/. Readers take the document
 * ID from a key's last segment.
 *
 * Run with: node --test tests/plugin/same-name-documents.test.mjs
 */

import {
  mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, readdirSync, copyFileSync, symlinkSync, realpathSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import { scanAllArtifacts } from '../../plugins/arckit-claude/hooks/graph-utils.mjs';
import { runGraphInject, impactReach } from '../../plugins/arckit-claude/hooks/graph-inject.mjs';
import { tagNodeHealth, computeProjectRollup } from '../../plugins/arckit-claude/hooks/graph-rollups.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '../..');

const review = (id, cond) => `# Review ${id}

| Field | Value |
|---|---|
| **Document ID** | ${id} |
| **Status** | DRAFT |
| **Created Date** | 2026-11-01 |
| **Last Modified** | 2026-11-01 |

## 1. Executive Summary

### 1.1 Overall Assessment

**Review Record**: 1

**Review Verdict**: APPROVED WITH CONDITIONS

Reviewed against ARC-001-REQ-v1.0 (FR-001).

### 1.4 Conditions for Approval

**Conditions Recorded**: LISTED

| ID | Kind | Condition | Status | Evidence |
|----|------|-----------|--------|----------|
| COND-1 | BLOCKING | ${cond} | OPEN | - |
`;

const req = `# Requirements

| Field | Value |
|---|---|
| **Document ID** | ARC-001-REQ-v1.0 |
| **Status** | DRAFT |
| **Created Date** | 2026-11-01 |
| **Last Modified** | 2026-11-01 |

### FR-001: Book an appointment

The design is reviewed in ARC-001-HLDR-v1.0.
`;

function write(root, rel, text) {
  const fp = join(root, rel);
  mkdirSync(dirname(fp), { recursive: true });
  writeFileSync(fp, text);
}

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'arckit-same-name-'));
  write(root, 'projects/001-portal/ARC-001-REQ-v1.0.md', req);
  write(root, 'projects/001-portal/vendors/acme/ARC-001-HLDR-v1.0.md', review('ARC-001-HLDR-v1.0', 'Acme: define the DR strategy.'));
  write(root, 'projects/001-portal/vendors/beta/ARC-001-HLDR-v1.0.md', review('ARC-001-HLDR-v1.0', 'Beta: name the data owner.'));
  return root;
}

const ACME = 'projects/001-portal/vendors/acme/ARC-001-HLDR-v1.0.md';
const BETA = 'projects/001-portal/vendors/beta/ARC-001-HLDR-v1.0.md';

test('both vendors\' reviews are scanned; the first keeps the bare ID, the second is keyed by path', () => {
  const root = fixture();
  try {
    const { nodes, reqIndex, edges } = scanAllArtifacts(join(root, 'projects'), { withNodeMetadata: true });
    assert.equal(nodes['ARC-001-HLDR-v1.0'].path, ACME);
    assert.equal(nodes['001-portal/vendors/beta/ARC-001-HLDR-v1.0'].path, BETA);
    assert.equal(Object.keys(nodes).length, 3);
    assert.deepEqual(reqIndex['FR-001'].sort(), ['001-portal/vendors/beta/ARC-001-HLDR-v1.0', 'ARC-001-HLDR-v1.0', 'ARC-001-REQ-v1.0']);
    assert.ok(edges.some(e => e.from === '001-portal/vendors/beta/ARC-001-HLDR-v1.0' && e.to === 'ARC-001-REQ'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('without a clash every key is still the file name', () => {
  const root = fixture();
  rmSync(join(root, BETA));
  try {
    const { nodes } = scanAllArtifacts(join(root, 'projects'), { withNodeMetadata: true });
    for (const [key, n] of Object.entries(nodes)) assert.equal(`${key}.md`, n.path.split('/').pop());
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('/arckit:health checks both reviews\' conditions', () => {
  const root = fixture();
  try {
    runGraphInject({ prompt: '/arckit:health', cwd: root });
    const health = JSON.parse(readFileSync(join(root, '.arckit', 'memory', 'health', 'report.json'), 'utf8'));
    const found = health.projects[0].findings.filter(f => f.rule === 'UNRESOLVED-COND');
    assert.deepEqual(found.map(f => f.file).sort(), ['vendors/acme/ARC-001-HLDR-v1.0.md', 'vendors/beta/ARC-001-HLDR-v1.0.md']);
    assert.match(found.find(f => f.file.includes('beta')).message, /name the data owner/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('/arckit:search lists the second review under its own folder', () => {
  const root = fixture();
  try {
    const out = runGraphInject({ prompt: '/arckit:search HLDR', cwd: root });
    const context = out.hookSpecificOutput.additionalContext;
    assert.match(context, /vendors\/acme\/ARC-001-HLDR-v1\.0\.md/);
    assert.match(context, /vendors\/beta\/ARC-001-HLDR-v1\.0\.md/);
    assert.doesNotMatch(context, /vendors\/beta\/(?:001-portal\/)?vendors\/beta/);
    assert.doesNotMatch(context, /001-portal\/vendors\/beta\/ARC-001-HLDR-v1\.0\.md/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('impact reaches both reviews, and the rollups count the second review\'s edges', () => {
  const root = fixture();
  try {
    const graph = scanAllArtifacts(join(root, 'projects'), { withNodeMetadata: true });
    const reached = impactReach(graph, 'ARC-001-HLDR');
    assert.equal(reached.get('ARC-001-HLDR-v1.0')?.depth, 0);
    assert.equal(reached.get('001-portal/vendors/beta/ARC-001-HLDR-v1.0')?.depth, 0);
    // The requirements cite ARC-001-HLDR, so they are reached from either review.
    assert.equal(reached.get('ARC-001-REQ-v1.0')?.depth, 1);

    tagNodeHealth(graph);
    assert.equal(graph.nodes['001-portal/vendors/beta/ARC-001-HLDR-v1.0'].health.orphan, false);
    assert.equal(computeProjectRollup('001-portal', graph).edgeCount, 3);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('two projects that share a number keep their own edges', () => {
  // Merged branches can leave 002-alpha and 002-beta, both with ARC-002-REQ-v1.0.
  // Edges are counted for a project by their source node's project, not its ID.
  const root = mkdtempSync(join(tmpdir(), 'arckit-same-number-'));
  try {
    write(root, 'projects/002-alpha/ARC-002-REQ-v1.0.md', req.replaceAll('001', '002').replace('ARC-002-HLDR-v1.0', 'ARC-002-ADR-001-v1.0'));
    write(root, 'projects/002-beta/ARC-002-REQ-v1.0.md', req.replaceAll('001', '002').replace(/The design is reviewed in .*\n/, ''));
    const graph = scanAllArtifacts(join(root, 'projects'), { withNodeMetadata: true });
    assert.equal(computeProjectRollup('002-alpha', graph).edgeCount, 1);
    assert.equal(computeProjectRollup('002-beta', graph).edgeCount, 0);
    const context = runGraphInject({ prompt: '/arckit:navigator 002-beta', cwd: root }).hookSpecificOutput.additionalContext;
    assert.match(context.slice(context.indexOf('### Orphan Artifacts')), /ARC-002-REQ-v1\.0/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// Exercise the viewer's SVG output, including path-qualified keys (#1174)
// and document codes that share a prefix (#1252).
function renderMap(html, layout, dependencyGraph) {
  const elements = [];
  function element() {
    const el = {
      style: {}, dataset: {}, appendChild() {}, addEventListener() {}, scrollTo() {},
      setAttribute(name, value) { this[name] = value; },
    };
    elements.push(el);
    return el;
  }
  const document = {
    body: element(), createElement: element, createElementNS: element,
    createTextNode: element, getElementById: element, querySelectorAll: () => [],
  };
  const functions = ['categoryColor', 'baseDocId', 'showDependencyMap'].map(name => {
    const start = html.indexOf('        function ' + name + '(');
    assert.ok(start >= 0, name);
    return html.slice(start, html.indexOf('\n        }', start) + 10);
  });
  const show = new Function('manifest', 'document', 'localStorage', 'TYPE_CATEGORIES', 'CATEGORY_COLORS',
    functions.join('\n') + '\nshowDependencyMap();');
  show({ dependencyGraph }, document, { getItem: () => layout }, {}, { Other: '#555' });
  return {
    targets: elements.filter(el => el.class === 'app-depmap-edge').map(el => el.dataset.to),
    orphans: elements.filter(el => el.class?.includes('orphan')).map(el => el.dataset.id),
  };
}

for (const rel of ['plugins/arckit-claude/templates/pages-template.html', '.arckit/templates/pages-template.html']) {
  const html = readFileSync(join(REPO, rel), 'utf8');
  for (const layout of ['category', 'timeline']) {
    test(`${rel}: ${layout} links only the exact target, even under a directory`, () => {
      for (const [short, longer] of [['SECD', 'SECD-MOD'], ['PRIN', 'PRIN-COMP'], ['ADR-001', 'ADR-002']]) {
        const from = 'ARC-001-REQ-v1.0';
        const to = 'ARC-001-' + short;
        const other = 'ARC-001-' + longer + '-v1.0';
        const target = (short === 'SECD' ? '001-demo/reviews/' : '') + to + '-v1.10';
        const node = type => ({ type, project: '001-demo', createdDate: '2026-01-05' });
        const nodes = { [from]: node('REQ'), [other]: node(longer), [target]: node(short) };
        const edges = [{ from, to }];
        const map = renderMap(html, layout, { nodes, edges });
        assert.deepEqual(map.targets, [target]);
        assert.deepEqual(map.orphans, [other]);

        delete nodes[target];
        const missing = renderMap(html, layout, { nodes, edges });
        assert.deepEqual(missing.targets, []);
        assert.ok(missing.orphans.includes(other));
      }
    });
  }
}

test('the Codex hooks read the second review too', async () => {
  // The Codex extension keeps hand-maintained copies of graph-inject and
  // graph-rollups. Load them from a temporary plugin root that pairs the
  // tracked hooks with the plugin's config, as the sync-guides parity test does.
  const codexRoot = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-codex-same-name-')));
  const root = fixture();
  try {
    mkdirSync(join(codexRoot, 'hooks'));
    const hooks = join(REPO, 'extensions/arckit-codex/hooks');
    for (const f of readdirSync(hooks)) if (f.endsWith('.mjs')) copyFileSync(join(hooks, f), join(codexRoot, 'hooks', f));
    symlinkSync(join(REPO, 'plugins/arckit-claude/config'), join(codexRoot, 'config'));
    const inject = await import(pathToFileURL(join(codexRoot, 'hooks/graph-inject.mjs')).href);
    const rollups = await import(pathToFileURL(join(codexRoot, 'hooks/graph-rollups.mjs')).href);
    const utils = await import(pathToFileURL(join(codexRoot, 'hooks/graph-utils.mjs')).href);

    const search = inject.runGraphInjectHook({ prompt: '$arckit-search HLDR', cwd: root }).hookSpecificOutput.additionalContext;
    assert.match(search, /vendors\/beta\/ARC-001-HLDR-v1\.0\.md/);
    assert.doesNotMatch(search, /001-portal\/vendors\/beta\/ARC-001-HLDR-v1\.0\.md/);

    const graph = utils.scanAllArtifacts(join(root, 'projects'), { withNodeMetadata: true });
    rollups.tagNodeHealth(graph);
    assert.equal(graph.nodes['001-portal/vendors/beta/ARC-001-HLDR-v1.0'].health.orphan, false);
    assert.equal(rollups.computeProjectRollup('001-portal', graph).edgeCount, 3);

    write(root, 'projects/002-alpha/ARC-002-REQ-v1.0.md', req.replaceAll('001', '002'));
    write(root, 'projects/002-beta/ARC-002-REQ-v1.0.md', req.replaceAll('001', '002').replace(/The design is reviewed in .*\n/, ''));
    const both = utils.scanAllArtifacts(join(root, 'projects'), { withNodeMetadata: true });
    assert.equal(rollups.computeProjectRollup('002-beta', both).edgeCount, 0);
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(codexRoot, { recursive: true, force: true });
  }
});
