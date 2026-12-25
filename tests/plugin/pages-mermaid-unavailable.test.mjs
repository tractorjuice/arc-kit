/**
 * The /arckit:pages viewer when Mermaid doesn't load (#1247).
 *
 * The viewer loads Mermaid from a CDN, then its own script called
 * `mermaid.initialize()` before it registered the `DOMContentLoaded` handler.
 * When the CDN was blocked or offline, `ReferenceError: mermaid is not defined`
 * stopped the whole script: no navigation, no theme button, no documents, even
 * ones with no diagrams. A diagram's block holds its source, so with Mermaid
 * missing the reader should see that source and everything else should work.
 *
 * These tests run the template's own script in a Node VM, with stand-ins for
 * the page and for the other libraries.
 *
 * NOTE the filename: CI runs `tests/plugin/*.test.mjs`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

const TEMPLATES = [
  'plugins/arckit-claude/templates/pages-template.html',
  '.arckit/templates/pages-template.html',
];

// The viewer's own script: the last inline <script> in the page.
function viewerScript(html) {
  const start = html.lastIndexOf('<script>');
  const end = html.indexOf('</script>', start);
  assert.ok(start > 0 && end > start, 'viewer script not found');
  return html.slice(start + '<script>'.length, end);
}

// A page element that accepts whatever the script does to it at startup.
function element() {
  return {
    addEventListener() {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {},
    getAttribute: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    style: {},
  };
}

// Runs the script as the browser would once the CDN scripts have loaded or
// failed. Returns the page's globals and the events it registered.
function start(html, { withMermaid }) {
  const listeners = { document: [], window: [] };
  const calls = [];
  const document = {
    ...element(),
    addEventListener: (type, fn) => listeners.document.push({ type, fn }),
    getElementById: () => element(),
    documentElement: element(),
  };
  const window = {
    addEventListener: (type, fn) => listeners.window.push({ type, fn }),
    location: { hash: '' },
  };
  const globals = {
    console: { log() {}, warn() {}, error() {} },
    document,
    window,
    localStorage: { getItem: () => null, setItem() {} },
    marked: { Renderer: class {}, setOptions() {}, parse: (text) => text },
    DOMPurify: { sanitize: (text) => text },
  };
  if (withMermaid) {
    globals.mermaid = {
      initialize: (settings) => calls.push(['initialize', settings]),
      run: async ({ nodes }) => calls.push(['run', nodes]),
    };
  }
  const context = vm.createContext(globals);
  vm.runInContext(viewerScript(html), context, { filename: 'pages-template.html' });
  return { context, listeners, calls };
}

for (const template of TEMPLATES) {
  const html = readFileSync(resolve(template), 'utf8');

  test(`${template}: the viewer starts when Mermaid didn't load`, () => {
    const { listeners } = start(html, { withMermaid: false });
    const ready = listeners.document.filter((l) => l.type === 'DOMContentLoaded');
    assert.equal(ready.length, 1, 'init is never registered, so nothing on the page works');
    assert.equal(ready[0].fn.name, 'init');
    assert.ok(listeners.window.some((l) => l.type === 'hashchange'), 'navigation is never registered');
  });

  test(`${template}: a diagram keeps its source when Mermaid didn't load`, async () => {
    const { context } = start(html, { withMermaid: false });
    const diagram = { textContent: 'flowchart LR\n  A --> B', classList: new Set(), querySelector: () => null };
    await context.drawDiagrams([diagram]);
    assert.equal(diagram.textContent, 'flowchart LR\n  A --> B');
    assert.equal(diagram.classList.size, 0);
  });

  test(`${template}: diagrams are still drawn when Mermaid loads`, async () => {
    const { context, listeners, calls } = start(html, { withMermaid: true });
    assert.equal(listeners.document.filter((l) => l.type === 'DOMContentLoaded').length, 1);
    assert.equal(calls.length, 1);
    assert.equal(calls[0][0], 'initialize');
    assert.equal(calls[0][1].theme, 'default');
    assert.equal(calls[0][1].startOnLoad, false);
    const diagram = { classList: new Set(), querySelector: () => null };
    await context.drawDiagrams([diagram]);
    // The array comes from the VM, so compare its parts, not the whole.
    assert.equal(calls.length, 2);
    assert.equal(calls[1][0], 'run');
    assert.equal(calls[1][1].length, 1);
    assert.equal(calls[1][1][0], diagram);
  });
}
