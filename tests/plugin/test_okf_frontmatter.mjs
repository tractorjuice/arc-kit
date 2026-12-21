#!/usr/bin/env node
/**
 * Unit tests for OKF frontmatter helpers.
 *
 * Run with: node tests/plugin/test_okf_frontmatter.mjs
 */

import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildOkfFieldsForArcArtifact,
  documentLines,
  extractArcMetadataFromPath,
  extractDocTypeFromFilename,
  extractFirstHeading,
  mergeOkfFrontmatter,
  parseFrontmatter,
  stripFrontmatter,
} from '../../plugins/arckit-claude/hooks/okf-frontmatter.mjs';

test('mergeOkfFrontmatter adds frontmatter to a plain ARC artifact', () => {
  const body = '# Decision\n\nUse PostgreSQL.\n';
  const merged = mergeOkfFrontmatter(body, {
    type: 'Architecture Decision Record',
    title: 'Decision',
    tags: ['arckit', 'adr'],
    arckit: {
      document_id: 'ARC-001-ADR-001-v1.0',
      doc_type: 'ADR',
    },
  });

  const parsed = parseFrontmatter(merged);
  assert.equal(parsed.error, null);
  assert.equal(parsed.data.type, 'Architecture Decision Record');
  assert.equal(parsed.data.title, 'Decision');
  assert.deepEqual(parsed.data.tags, ['arckit', 'adr']);
  assert.equal(parsed.data.arckit.document_id, 'ARC-001-ADR-001-v1.0');
  assert.equal(parsed.body, body);
});

test('mergeOkfFrontmatter preserves unknown top-level and arckit keys', () => {
  const content = `---
owner: Jane Doe
arckit:
  custom_key: keep-me
  document_id: ARC-001-ADR-001-v1.0
---
# Existing
`;

  const merged = mergeOkfFrontmatter(content, {
    title: 'Updated',
    arckit: {
      document_id: 'ARC-001-ADR-001-v1.1',
      doc_type: 'ADR',
    },
  });
  const parsed = parseFrontmatter(merged);

  assert.equal(parsed.data.owner, 'Jane Doe');
  assert.equal(parsed.data.title, 'Updated');
  assert.equal(parsed.data.arckit.custom_key, 'keep-me');
  assert.equal(parsed.data.arckit.document_id, 'ARC-001-ADR-001-v1.1');
  assert.equal(parsed.data.arckit.doc_type, 'ADR');
});

test('stripFrontmatter and extractFirstHeading ignore frontmatter only at file top', () => {
  const content = `---
title: Frontmatter Title
---

# Body Title

\`\`\`yaml
---
not: frontmatter
---
\`\`\`
`;

  assert.equal(extractFirstHeading(content), 'Body Title');
  assert.ok(stripFrontmatter(content).startsWith('\n# Body Title'));

  const noFrontmatter = '# Body\n\n---\nnot: frontmatter\n---\n';
  assert.equal(extractFirstHeading(noFrontmatter), 'Body');
  assert.equal(stripFrontmatter(noFrontmatter), noFrontmatter);
});

for (const { name, text, title } of JSON.parse(readFileSync(new URL('./fixtures/title-cases.json', import.meta.url), 'utf8')).cases) {
  test(`title: ${name}`, () => assert.equal(extractFirstHeading(text), title));
}

// The save hook reads a document's title in the five seconds it has. The reader stops at
// a title that nothing after it can change, and a run of empty lines shares one record,
// so a long document's title takes little more memory than its text. Each of these runs
// in a heap that a record for every line wouldn't fit in.
const READER = new URL('../../plugins/arckit-claude/hooks/okf-frontmatter.mjs', import.meta.url).href;
const LONG_DOCUMENTS = [
  ['empty lines after the title', "'# Use Postgres\\n' + '\\n'.repeat(2000000)"],
  ['empty lines before the title', "'\\n'.repeat(1000000) + '# Use Postgres\\n'"],
  ['a long paragraph after the title', "'# Use Postgres\\n' + 'x\\n'.repeat(1000000)"],
  ['paragraphs after the title', "'# Use Postgres\\n' + 'x\\n\\n'.repeat(700000)"],
  ['a long list after the title', "'# Use Postgres\\n' + '- x\\n'.repeat(700000)"],
];
for (const [name, document] of LONG_DOCUMENTS) {
  test(`title of a long document, in a small heap: ${name}`, () => {
    const script = `const { extractFirstHeading } = await import(${JSON.stringify(READER)});
process.stdout.write(String(extractFirstHeading(${document})));`;
    const run = spawnSync(process.execPath, ['--max-old-space-size=64', '--input-type=module', '--eval', script], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr.split('\n').find((line) => /heap|Error/.test(line)));
    assert.equal(run.stdout, 'Use Postgres');
  });
}

// Pages reads a document's title more than once, and health its details and then its
// title. Each reads the document once, whether the read for the title stops at it or
// goes to the end. A read is counted by the one call that it makes on the text, which a
// String object can count.
function counted(text) {
  const document = new String(text);
  document.reads = 0;
  document.replace = (...args) => {
    document.reads++;
    return String.prototype.replace.apply(text, args);
  };
  return document;
}

const TABLES = '| a | b |\n|---|---|\n| 1 | 2 |\n'.repeat(3);

test('a document with no title is read once for its title, twice, and then its details', () => {
  const document = counted(TABLES);
  assert.equal(extractFirstHeading(document), null);
  assert.equal(extractFirstHeading(document), null);
  assert.equal(documentLines(document).length, TABLES.split('\n').length);
  assert.equal(document.reads, 1);
});

test('a document whose title stops the read is read once for its title, twice', () => {
  const document = counted(`# Use Postgres\n\n${TABLES}`);
  assert.equal(extractFirstHeading(document), 'Use Postgres');
  assert.equal(extractFirstHeading(document), 'Use Postgres');
  assert.equal(document.reads, 1);
});

test('the details of a document whose title stopped the read are read to its end', () => {
  const text = `# Use Postgres\n\n${TABLES}`;
  const document = counted(text);
  assert.equal(extractFirstHeading(document), 'Use Postgres');
  assert.equal(documentLines(document).length, text.split('\n').length);
  assert.equal(extractFirstHeading(document), 'Use Postgres');
});

test('malformed frontmatter fails closed and merge returns original content', () => {
  const content = `---
title: Missing close
# Body
`;
  const parsed = parseFrontmatter(content);
  assert.equal(parsed.hasFrontmatter, false);
  assert.equal(parsed.error, 'unterminated frontmatter');
  assert.equal(mergeOkfFrontmatter(content, { title: 'Should not write' }), content);
});

test('extractDocTypeFromFilename handles simple, compound and multi-instance names', () => {
  assert.equal(extractDocTypeFromFilename('ARC-001-REQ-v1.0.md'), 'REQ');
  assert.equal(extractDocTypeFromFilename('ARC-001-PRIN-COMP-v1.0.md'), 'PRIN-COMP');
  assert.equal(extractDocTypeFromFilename('ARC-001-ADR-001-v1.0.md'), 'ADR');
  assert.equal(extractDocTypeFromFilename('ARC-001-RSCH-012-v2.0.md'), 'RSCH');
});

test('extractArcMetadataFromPath derives ArcKit metadata from project path', () => {
  const meta = extractArcMetadataFromPath('/repo/projects/001-demo/decisions/ARC-001-ADR-001-v1.0.md');
  assert.equal(meta.documentId, 'ARC-001-ADR-001-v1.0');
  assert.equal(meta.projectNumber, '001');
  assert.equal(meta.project, '001-demo');
  assert.equal(meta.docType, 'ADR');
  assert.equal(meta.category, 'Architecture');
  assert.equal(meta.version, '1.0');
  assert.ok(meta.tags.includes('arckit'));
  assert.ok(meta.tags.includes('adr'));
});

test('buildOkfFieldsForArcArtifact maps ARC artifact to OKF fields', () => {
  const fields = buildOkfFieldsForArcArtifact({
    filePath: '/repo/projects/001-demo/ARC-001-REQ-v1.0.md',
    resource: 'projects/001-demo/ARC-001-REQ-v1.0.md',
    timestamp: '2026-06-18T00:00:00.000Z',
    content: '# Requirements\n\nBody.\n',
  });

  assert.equal(fields.type, 'Requirements');
  assert.equal(fields.title, 'Requirements');
  assert.equal(fields.resource, 'projects/001-demo/ARC-001-REQ-v1.0.md');
  assert.equal(fields.timestamp, '2026-06-18T00:00:00.000Z');
  assert.equal(fields.arckit.document_id, 'ARC-001-REQ-v1.0');
  assert.equal(fields.arckit.doc_type, 'REQ');
  assert.equal(fields.arckit.project, '001-demo');
  assert.equal(fields.arckit.source_path, 'projects/001-demo/ARC-001-REQ-v1.0.md');
});

