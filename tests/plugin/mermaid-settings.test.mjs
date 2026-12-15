/**
 * The Mermaid settings behind the /arckit:pages site and the ArcKit website.
 *
 * Mermaid 12 changed how it draws diagrams by default: a new layout engine,
 * new colours, a narrower wrapping width and a minimum box width. The pages
 * set the old values, so a document looks the same after the upgrade.
 *
 * The `dagre` layout is set for the five types that used it, never for every
 * diagram. A global layout also replaces the one a type has of its own: it
 * spread a mindmap, the agent security template's threat model, from 1,017
 * pixels wide to 5,218, too small to read once scaled to the page, and it
 * drew a swimlane diagram without its lanes. And at Mermaid 12's wrapping
 * width of 120, a file name such as ARC-000-PRIN-v1.0.md broke across two
 * lines. The first and last were found by drawing every diagram in the
 * repository on 11.15.0 and 12.4.1.
 *
 * NOTE the filename: CI runs `tests/plugin/*.test.mjs`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const REPO_ROOT = resolve(import.meta.dirname, '../..');
const TEMPLATES = [
  'plugins/arckit-claude/templates/pages-template.html',
  '.arckit/templates/pages-template.html',
];

// The types Mermaid 11 laid out with dagre.
const DAGRE_TYPES = ['flowchart', 'state', 'class', 'er', 'requirement'];

function assertOldLook(settings, theme, where) {
  assert.equal(settings.theme, theme, `${where}: theme`);
  assert.equal(settings.look, 'classic', `${where}: look`);
  assert.equal(settings.layout, undefined, `${where}: a global layout overrides a mindmap's and a swimlane's own`);
  for (const type of DAGRE_TYPES) {
    assert.equal(settings[type]?.layout, 'dagre', `${where}: ${type} keeps the dagre layout`);
  }
  for (const type of ['mindmap', 'swimlane']) {
    assert.equal(settings[type]?.layout, undefined, `${where}: ${type} keeps its own layout`);
  }
  for (const type of ['flowchart', 'state']) {
    assert.equal(settings[type]?.wrappingWidth, 200, `${where}: ${type} labels wrap where they did`);
    assert.equal(settings[type]?.minNodeWidth, 0, `${where}: ${type} boxes have no minimum width`);
  }
}

for (const template of TEMPLATES) {
  test(`${template}: every start of Mermaid uses the same settings`, () => {
    const html = readFileSync(join(REPO_ROOT, template), 'utf8');
    const calls = html.match(/mermaid\.initialize\([^\n]*/g) ?? [];
    assert.equal(calls.length, 3, 'on load, on the theme button and on a system theme change');
    for (const call of calls) assert.match(call, /^mermaid\.initialize\(mermaidSettings\(/);
  });

  test(`${template}: the settings keep the look from before Mermaid 12`, () => {
    const html = readFileSync(join(REPO_ROOT, template), 'utf8');
    const start = html.indexOf('        function mermaidSettings(dark) {');
    assert.ok(start > 0, 'mermaidSettings not found');
    const end = html.indexOf('\n        }\n', start);
    const mermaidSettings = new Function(`${html.slice(start, end + 10)}\nreturn mermaidSettings;`)();
    assertOldLook(mermaidSettings(false), 'default', 'light');
    assertOldLook(mermaidSettings(true), 'dark', 'dark');
    // Text in a document can't turn a diagram into a script.
    assert.equal(mermaidSettings(false).securityLevel, 'strict');
  });
}

test('docs/diagrams.js: the website draws with the same settings in both themes', () => {
  const source = readFileSync(join(REPO_ROOT, 'docs/diagrams.js'), 'utf8');
  const seen = [];
  const classes = new Set();
  let themeChanged;
  const block = { textContent: 'mindmap\n  root', removeAttribute() {} };
  const document = {
    documentElement: { classList: { contains: (name) => classes.has(name) } },
    querySelectorAll: () => [block],
  };
  const mermaid = { initialize: (settings) => seen.push(settings), run: () => Promise.resolve() };
  class MutationObserver {
    constructor(callback) { themeChanged = callback; }
    observe() {}
  }
  new Function('window', 'document', 'mermaid', 'MutationObserver', source)(
    { mermaid }, document, mermaid, MutationObserver,
  );
  classes.add('dark-mode');
  themeChanged();
  assert.equal(seen.length, 2, 'drawn once per theme');
  assertOldLook(seen[0], 'default', 'light');
  assertOldLook(seen[1], 'dark', 'dark');
});
