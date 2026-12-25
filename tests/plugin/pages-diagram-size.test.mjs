/**
 * How big the site that /arckit:pages builds draws a diagram, and the coverage
 * bar on its dashboard (arc-kit#1269).
 *
 * initDiagramPanZoom() took a diagram's size from getBBox(), which counts
 * everything drawn, including the line Mermaid draws for today on a Gantt
 * chart, however far outside the chart that is. A plan from 2019 was given a
 * width of 35,044 for a chart 1,229 wide, and was shown 5 pixels tall. A
 * Gantt chart's size now comes from its viewBox, which Mermaid sets to the
 * chart itself. Other diagrams keep getBBox(): some, such as a radar chart's
 * legend, draw past their viewBox.
 *
 * The coverage bar's fill was a <span> with no display, so its width and
 * height did nothing and the bar was always empty.
 *
 * NOTE the filename: CI runs `tests/plugin/*.test.mjs`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const TEMPLATES = [
  'plugins/arckit-claude/templates/pages-template.html',
  '.arckit/templates/pages-template.html',
];

function loadFunction(html, name) {
  const start = html.indexOf(`        function ${name}(`);
  assert.ok(start > 0, `${name} not found`);
  const end = html.indexOf('\n        }\n', start);
  return { source: html.slice(start, end + 10), fn: new Function(`${html.slice(start, end + 10)}\nreturn ${name};`)() };
}

// An svg as the browser has it: a viewBox, if one was set, and the box around
// everything drawn.
function svg(viewBox, bbox, type = 'gantt') {
  return {
    viewBox: { baseVal: viewBox },
    getBBox: () => bbox,
    getAttribute: (name) => (name === 'aria-roledescription' ? type : null),
  };
}

function cssRule(html, selector) {
  const css = html.slice(html.indexOf('<style>') + 7, html.indexOf('</style>')).replace(/\/\*[\s\S]*?\*\//g, '');
  const at = css.search(new RegExp(`(^|[},])\\s*${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{`));
  assert.ok(at >= 0, `no rule for ${selector}`);
  const open = css.indexOf('{', at);
  return css.slice(open + 1, css.indexOf('}', open));
}

for (const template of TEMPLATES) {
  const html = readFileSync(resolve(template), 'utf8');

  test(`${template}: a diagram is sized from its viewBox, not from everything drawn`, () => {
    const { fn: diagramSize } = loadFunction(html, 'diagramSize');
    // A Gantt chart of 2019, drawn in 2026: today's line is 33,000 to the right.
    const gantt = svg({ x: 0, y: 0, width: 1229, height: 139 }, { x: 0, y: 0, width: 35044, height: 139 });
    assert.deepEqual(diagramSize(gantt), { width: 1229, height: 139 });
  });

  test(`${template}: other diagrams are sized from everything drawn`, () => {
    const { fn: diagramSize } = loadFunction(html, 'diagramSize');
    // Some draw past their viewBox: a radar chart's legend starts three quarters of the
    // way out, so a long label runs past the edge, and the viewBox would cut it off.
    const radar = svg({ x: 0, y: 0, width: 700, height: 700 }, { x: 0, y: 0, width: 812, height: 700 }, 'radar');
    assert.deepEqual(diagramSize(radar), { width: 812, height: 700 });
    const sequence = svg({ x: -50, y: -10, width: 450, height: 311 }, { x: -50, y: -10, width: 350, height: 242 }, 'sequence');
    assert.deepEqual(diagramSize(sequence), { width: 350, height: 242 });
  });

  test(`${template}: a diagram with no viewBox is sized from what's drawn`, () => {
    const { fn: diagramSize } = loadFunction(html, 'diagramSize');
    // A browser reports a missing viewBox as one of 0 by 0, or as null.
    const drawn = { x: 3, y: 4, width: 300, height: 200 };
    assert.deepEqual(diagramSize(svg({ x: 0, y: 0, width: 0, height: 0 }, drawn)), { width: 300, height: 200 });
    assert.deepEqual(diagramSize(svg(null, drawn)), { width: 300, height: 200 });
    assert.deepEqual(diagramSize({ getBBox: () => drawn, getAttribute: () => 'gantt' }), { width: 300, height: 200 });
  });

  test(`${template}: initDiagramPanZoom takes its size from diagramSize`, () => {
    const { source } = loadFunction(html, 'initDiagramPanZoom');
    assert.match(source, /diagramSize\(svg\)/);
    assert.doesNotMatch(source, /getBBox/, 'getBBox counts a Gantt chart\'s line for today');
  });

  test(`${template}: the coverage bar shows how much is covered`, () => {
    // A span is inline, and an inline box ignores width and height.
    const fill = cssRule(html, '.app-dashboard-coverage-fill');
    assert.match(fill, /display:\s*(block|inline-block)/);
    assert.match(fill, /height:\s*100%/);
    assert.match(html, /<span class="app-dashboard-coverage-fill" style="width:\$\{p\.coverage\}%;/);
  });
}
