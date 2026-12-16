/**
 * A document type's file extension comes from the registry (issue #1254).
 *
 * DOC_TYPES declares `.html` for DECK, but generate-document-id.mjs always
 * appended `.md`, and the incremental manifest hook accepted only `.md`. So a
 * generated `ARC-001-DECK-v1.0.md` was indexed as an Executive Deck, and the
 * next full /arckit:pages rebuild dropped it again for the wrong extension,
 * while a correct `ARC-001-DECK-v1.0.html` was never indexed incrementally.
 *
 * Now the generator takes the extension from the registry (default `.md`,
 * bare IDs stay extension-free), and the incremental hook accepts exactly the
 * filenames the full rebuild accepts.
 *
 * NOTE the filename: CI runs `tests/plugin/*.test.mjs`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const PLUGIN_ROOT = resolve(import.meta.dirname, '../../plugins/arckit-claude');
const GENERATOR = join(PLUGIN_ROOT, 'scripts/generate-document-id.mjs');
const UPDATE_MANIFEST = join(PLUGIN_ROOT, 'hooks/update-manifest.mjs');
const SYNC_GUIDES = join(PLUGIN_ROOT, 'hooks/sync-guides.mjs');

function generate(...args) {
  const r = spawnSync('node', [GENERATOR, ...args], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
}

test('the generator takes the extension from the registry', () => {
  assert.equal(generate('001', 'DECK', '--filename'), 'ARC-001-DECK-v1.0.html');
  assert.equal(generate('001', 'DECK', '--relpath'), 'ARC-001-DECK-v1.0.html');
  assert.equal(generate('001', 'REQ', '--filename'), 'ARC-001-REQ-v1.0.md');
  assert.equal(generate('001', 'REQ', '--relpath'), 'ARC-001-REQ-v1.0.md');
  // A bare ID has no extension.
  assert.equal(generate('001', 'DECK'), 'ARC-001-DECK-v1.0');
  assert.equal(generate('001', 'REQ'), 'ARC-001-REQ-v1.0');
});

function withRepo(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'arckit-deck-'));
  try {
    spawnSync('git', ['init', '-q'], { cwd: dir });
    mkdirSync(join(dir, 'docs'), { recursive: true });
    mkdirSync(join(dir, 'projects/001-demo'), { recursive: true });
    writeFileSync(join(dir, 'docs/manifest.json'), '{"generated":"x","repository":{},"global":[],"projects":[]}');
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Write `name` under projects/001-demo/ and run the post-write manifest hook on it.
function writeAndIndex(dir, name, content) {
  writeFileSync(join(dir, 'projects/001-demo', name), content);
  // The hook looks for "/projects/" in the path, so pass it with forward slashes.
  const filePath = `${dir.replace(/\\/g, '/')}/projects/001-demo/${name}`;
  const r = spawnSync('node', [UPDATE_MANIFEST], {
    input: JSON.stringify({ tool_name: 'Write', cwd: dir, tool_input: { file_path: filePath, content } }),
    encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stderr);
}

const indexedPaths = (dir) => {
  const manifest = JSON.parse(readFileSync(join(dir, 'docs/manifest.json'), 'utf8'));
  return manifest.projects.flatMap((p) => (p.documents || []).map((d) => d.path)).sort();
};

test('the incremental hook accepts a deck as .html and a document as .md, and rejects mismatches', () => {
  withRepo((dir) => {
    writeAndIndex(dir, 'ARC-001-DECK-v1.0.html', '<html><body>Deck</body></html>');
    writeAndIndex(dir, 'ARC-001-REQ-v1.0.md', '# Requirements\n');
    writeAndIndex(dir, 'ARC-001-DECK-v2.0.md', '# A deck with the wrong extension\n');
    writeAndIndex(dir, 'ARC-001-REQ-v2.0.html', '<html></html>');
    // The full rebuild matches the prefix and the extension case-sensitively, so these are skipped too.
    writeAndIndex(dir, 'arc-001-req-v3.0.md', '# A lowercase prefix\n');
    writeAndIndex(dir, 'ARC-001-DECK-v3.0.HTML', '<html><body>An uppercase extension</body></html>');
    assert.deepEqual(indexedPaths(dir), [
      'projects/001-demo/ARC-001-DECK-v1.0.html',
      'projects/001-demo/ARC-001-REQ-v1.0.md',
    ]);
    const manifest = JSON.parse(readFileSync(join(dir, 'docs/manifest.json'), 'utf8'));
    const deck = manifest.projects[0].documents.find((d) => d.path.endsWith('.html'));
    assert.equal(deck.documentId, 'ARC-001-DECK-v1.0');
    assert.equal(deck.title, 'Executive Deck');
    assert.equal(deck.extension, '.html');
    assert.equal(manifest.projects[0].documents.find((d) => d.path.endsWith('.md')).extension, '.md');
  });
});

test('a generated deck and document survive a full rebuild unchanged', () => {
  withRepo((dir) => {
    for (const type of ['DECK', 'REQ']) {
      const name = generate('001', type, '--filename');
      writeAndIndex(dir, name, type === 'DECK' ? '<html><body>Deck</body></html>' : '# Requirements\n');
    }
    const incremental = indexedPaths(dir);
    const r = spawnSync('node', [SYNC_GUIDES], {
      cwd: dir,
      input: JSON.stringify({ prompt: '/arckit:pages', cwd: dir }),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PLUGIN_ROOT: PLUGIN_ROOT },
      timeout: 60000,
    });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(indexedPaths(dir), incremental);
    assert.deepEqual(incremental, [
      'projects/001-demo/ARC-001-DECK-v1.0.html',
      'projects/001-demo/ARC-001-REQ-v1.0.md',
    ]);
  });
});
