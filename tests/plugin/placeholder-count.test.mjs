// Issue #1216: the quality checklist accepts `[PENDING: what is needed]` as well as a bare
// `[PENDING]`, so /arckit:analyze's placeholder count must count both forms, in the core hook
// and the Codex copy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLACEHOLDER_RE as core } from '../../plugins/arckit-claude/hooks/graph-inject.mjs';
import { existsSync } from 'node:fs';

// The Codex copy imports converter output (extensions/arckit-codex/config/), which is
// gitignored and absent until `scripts/converter.py` runs, as in CI's lint job.
const codexReady = existsSync(new URL('../../extensions/arckit-codex/config/doc-types.mjs', import.meta.url));
const codex = codexReady
  ? (await import('../../extensions/arckit-codex/hooks/graph-inject.mjs')).PLACEHOLDER_RE
  : null;

const count = (re, text) => (text.match(re) || []).length;

for (const [name, re] of [['core', core], ...(codex ? [['codex', codex]] : [])]) {
  test(`${name}: counts both [PENDING] forms and the older tokens`, () => {
    const text = [
      '| Reviewed By | [PENDING] |',
      'Volumes: [PENDING: transaction figures from the finance team]',
      'TODO, TBD, TBC and ??? still count',
    ].join('\n');
    assert.equal(count(re, text), 6);
  });

  test(`${name}: a [PENDING: ...] marker does not run past its line`, () => {
    assert.equal(count(re, '[PENDING: no close\nnext line]'), 0);
  });

  test(`${name}: ordinary words are not counted`, () => {
    assert.equal(count(re, 'Pending review; the PENDING verdict; todos'), 0);
  });
}
