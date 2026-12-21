#!/usr/bin/env node
/**
 * What each line of a Markdown document is (GHSA-f8vj-r9wv-68p7).
 *
 * readBlocks() in okf-frontmatter.mjs decides what is text and what is a comment
 * or code. Titles, owners and review verdicts come from that, and some of them are
 * published. fixtures/markdown-cases.json says what it must give, and
 * test_repo_discovery.py holds the Gemini hook's copy in Python to the same.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { documentLines, visibleText } from '../../plugins/arckit-claude/hooks/okf-frontmatter.mjs';

const CASES = JSON.parse(readFileSync(new URL('fixtures/markdown-cases.json', import.meta.url), 'utf8'));

function kindOf({ kind, first, top, level, name }) {
  if (!kind) return '-';
  const word = {
    text: first ? 'p' : '+',
    heading: level ? `h${level} ${name.trim()}`.trim() : 'h',
    table: first ? 'table' : 'table+',
    html: first ? 'html' : 'html+',
  }[kind] ?? kind;
  return top ? word : `>${word}`;
}

for (const { name, text, kinds } of [...CASES.kinds, ...CASES.unlike]) {
  test(`what each line is: ${name}`, () => assert.equal(documentLines(text).map(kindOf).join(', '), kinds));
}

for (const { name, text, shown } of CASES.shown) {
  test(`what the document shows: ${name}`, () => assert.equal(visibleText(text), shown));
}

// /arckit:pages reads every document whole. An empty line that changes nothing shares its
// record with the empty lines after it, so a long run of them fits in a heap that a record
// for each line wouldn't.
test('a long run of empty lines is read in a small heap', () => {
  const reader = new URL('../../plugins/arckit-claude/hooks/okf-frontmatter.mjs', import.meta.url).href;
  const script = `const { documentLines } = await import(${JSON.stringify(reader)});
const lines = documentLines('# Use Postgres\\n' + '\\n'.repeat(1000000) + 'Text\\n');
process.stdout.write(JSON.stringify([lines.length, lines.at(-2).kind, lines.at(-2).text]));`;
  const run = spawnSync(process.execPath, ['--max-old-space-size=64', '--input-type=module', '--eval', script], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr.split('\n').find((line) => /heap|Error/.test(line)));
  assert.equal(run.stdout, JSON.stringify([1000003, 'text', 'Text']));
});
