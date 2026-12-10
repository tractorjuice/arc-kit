// extractPrinciples reads the principles document that graph-inject puts in
// front of /arckit:principles-compliance and the design reviews. An overlay's
// principles carry prefixed IDs; a heading it can't read drops the whole table.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractPrinciples } from '../../plugins/arckit-claude/hooks/hook-utils.mjs';

const doc = (heading) => `${heading}\n\n**Principle Statement**: Do the thing.\n\n- [x] Checked\n- [ ] Not yet\n`;

test('a numbered principle is read as before', () => {
  const [p] = extractPrinciples(doc('### 3. Keep it simple (HOP-12)'));
  assert.deepEqual(
    { id: p.id, title: p.title, statement: p.statement, gateCount: p.gateCount, gatesPassed: p.gatesPassed },
    { id: '3', title: 'Keep it simple (HOP-12)', statement: 'Do the thing.', gateCount: 2, gatesPassed: 1 },
  );
});

test("an organisation's own principle, kept under Map only, is read", () => {
  const [p] = extractPrinciples(doc('### ORG-1. Data is an asset'));
  assert.equal(p.id, 'ORG-1');
  assert.equal(p.title, 'Data is an asset');
});

test("Defra's doctrine and principle headings are read", () => {
  const found = extractPrinciples(doc('### DDTS-03: Reuse before buy') + doc('### GR-PRIN-01: Delivery-focused architecture'));
  assert.deepEqual(found.map((p) => [p.id, p.title]), [['DDTS-03', 'Reuse before buy'], ['GR-PRIN-01', 'Delivery-focused architecture']]);
});

test('other level-three headings are not principles', () => {
  assert.deepEqual(extractPrinciples('### Document Register\n\n### Citations\n\n### SEGAS standards\n'), []);
});
