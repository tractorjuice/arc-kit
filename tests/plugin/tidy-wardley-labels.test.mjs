import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

const { tidyMarkdown, tidyFileContent, tidyBlock } = await import(
  resolve('plugins/arckit-claude/hooks/tidy-wardley-labels.mjs')
);

// A stub tidy function — wraps the body so we can see exactly what was tidied
// without shelling out to the real placement engine.
const stub = (text) => `TIDIED(${text})`;

test('tidies a fenced mermaid wardley-beta block in markdown', () => {
  const md = [
    '# Wardley Map',
    '',
    'Some prose.',
    '',
    '```mermaid',
    'wardley-beta',
    'component A [0.5, 0.5]',
    '```',
    '',
    'More prose.',
    '',
  ].join('\n');
  const out = tidyMarkdown(md, stub);
  assert.match(out, /```mermaid\nTIDIED\(wardley-beta\ncomponent A \[0\.5, 0\.5\]\)\n```/);
  assert.match(out, /^# Wardley Map$/m);
  assert.match(out, /^Some prose\.$/m);
  assert.match(out, /^More prose\.$/m);
});

test('leaves the canonical ```wardley (OWM) block untouched', () => {
  // ArcKit artefacts carry both a ```wardley OWM block and a ```mermaid block.
  // validate-wardley-math.mjs owns the OWM block; this hook must not touch it.
  const md = [
    '## Map Visualization',
    '',
    '```wardley',
    'title Canonical',
    'component A [0.5, 0.5]',
    '```',
    '',
    '```mermaid',
    'wardley-beta',
    'component A [0.5, 0.5]',
    '```',
    '',
  ].join('\n');
  const out = tidyMarkdown(md, stub);
  assert.match(out, /```wardley\ntitle Canonical\ncomponent A \[0\.5, 0\.5\]\n```/);
  assert.match(out, /```mermaid\nTIDIED\(/);
});

test('leaves a non-wardley mermaid block untouched', () => {
  const md = ['```mermaid', 'flowchart TD', 'A --> B', '```', ''].join('\n');
  assert.equal(tidyMarkdown(md, stub), md);
});

test('tidyFileContent tidies a whole standalone .mmd', () => {
  const mmd = 'wardley-beta\ncomponent A [0.5, 0.5]\n';
  assert.equal(tidyFileContent('map.mmd', mmd, stub), `TIDIED(${mmd})`);
});

test('tidyFileContent ignores a .mmd that is not wardley-beta', () => {
  assert.equal(tidyFileContent('chart.mmd', 'flowchart TD\nA --> B\n', stub), null);
});

test('tidyFileContent ignores unrelated extensions', () => {
  assert.equal(tidyFileContent('notes.txt', 'wardley-beta\n', stub), null);
});

// Integration: exercise the real vendored placement engine (no stub), so a
// broken vendor/ re-sync is caught here rather than at hook runtime.
test('tidyBlock adds real label offsets via the vendored engine', () => {
  const body = [
    'wardley-beta',
    'size [900, 600]',
    'component Alpha Component [0.55, 0.50]',
    'component Beta Component [0.55, 0.50]',
  ].join('\n');
  const out = tidyBlock(body);
  assert.match(out, /component Alpha Component \[0\.55, 0\.50\] label \[-?\d+, -?\d+\]/);
  assert.match(out, /component Beta Component \[0\.55, 0\.50\] label \[-?\d+, -?\d+\]/);
  assert.doesNotMatch(out, /\n$/, 'no trailing newline');
});

test('tidyBlock is idempotent', () => {
  const body = 'wardley-beta\nsize [900, 600]\ncomponent A [0.5, 0.5]\ncomponent B [0.4, 0.7]';
  const once = tidyBlock(body);
  assert.equal(tidyBlock(once), once);
});

test('tidyMarkdown with the real engine leaves prose and OWM block intact', () => {
  const md = [
    '## Map',
    '',
    '```wardley',
    'component A [0.5, 0.5]',
    '```',
    '',
    '```mermaid',
    'wardley-beta',
    'size [900, 600]',
    'component A [0.5, 0.5]',
    'component B [0.5, 0.5]',
    '```',
    '',
  ].join('\n');
  const out = tidyMarkdown(md, tidyBlock);
  assert.match(out, /```wardley\ncomponent A \[0\.5, 0\.5\]\n```/);
  assert.match(out, /^## Map$/m);
  assert.match(out, /component A \[0\.5, 0\.5\] label \[-?\d+, -?\d+\]/);
});

// ── Where the hook runs (#1269) ──
//
// Registered on **/wardley-maps/**, so it runs for a map written from a
// subfolder or a nested checkout too; the hook itself then leaves alone any
// file that isn't in one of an ArcKit repository's project folders.

const { spawnSync } = await import('node:child_process');
const { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } = await import('node:fs');
const { tmpdir } = await import('node:os');
const { dirname, join } = await import('node:path');

const HOOK = resolve('plugins/arckit-claude/hooks/tidy-wardley-labels.mjs');
const UNTIDY = ['# Map', '', '```mermaid', 'wardley-beta', 'size [900, 600]',
  'component A [0.5, 0.5]', 'component B [0.5, 0.5]', '```', ''].join('\n');

/** Write an untidy map at `file`, run the hook from `cwd`, and say whether it was tidied. */
function tidiedFrom(cwd, file, tool = 'Write') {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, UNTIDY);
  const env = { ...process.env };
  delete env.CLAUDE_PROJECT_DIR;
  const r = spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify({ tool_name: tool, cwd, tool_input: { file_path: file } }), encoding: 'utf8', env,
  });
  assert.equal(r.status, 0, r.stderr);
  return readFileSync(file, 'utf8') !== UNTIDY;
}

test('hooks.json runs the tidy for a map anywhere, not only under the start folder', () => {
  const hooks = JSON.parse(readFileSync('plugins/arckit-claude/hooks/hooks.json', 'utf8')).hooks.PostToolUse;
  const rules = hooks.flatMap((entry) => entry.hooks)
    .filter((hook) => hook.args?.some((arg) => arg.endsWith('/tidy-wardley-labels.mjs')))
    .map((hook) => hook.if).sort();
  assert.deepEqual(rules, ['Edit(**/wardley-maps/**)', 'Write(**/wardley-maps/**)']);
});

test('a map in a project is tidied from a subfolder or a nested checkout', () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-tidy-')));
  try {
    mkdirSync(join(root, '.git'));
    mkdirSync(join(root, 'docs'));
    mkdirSync(join(root, 'app', '.git'), { recursive: true });
    const map = join(root, 'projects', '001-demo', 'wardley-maps', 'ARC-001-WARD-001-v1.0.md');
    assert.ok(tidiedFrom(join(root, 'docs'), map));
    assert.ok(tidiedFrom(join(root, 'app'), map, 'Edit'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a wardley-maps folder outside an ArcKit project is left alone', () => {
  const box = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-tidy-')));
  try {
    // A repository kept under a folder named projects, with no ArcKit projects of its own.
    const repo = join(box, 'projects', 'acme');
    mkdirSync(join(repo, '.git'), { recursive: true });
    assert.equal(tidiedFrom(repo, join(repo, 'docs', 'wardley-maps', 'map.md')), false);
    // A supplier's checkout in a project's external/ folder has its own documents.
    const root = join(box, 'arch');
    mkdirSync(join(root, '.git'), { recursive: true });
    mkdirSync(join(root, 'projects', '001-demo'), { recursive: true });
    const supplier = join(root, 'projects', '001-demo', 'external', 'supplier');
    mkdirSync(join(supplier, '.git'), { recursive: true });
    assert.equal(tidiedFrom(root, join(supplier, 'wardley-maps', 'map.md')), false);
  } finally {
    rmSync(box, { recursive: true, force: true });
  }
});
