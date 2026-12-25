/**
 * The colour a drawing written into a document asks for (arc-kit#1269).
 *
 * The page gives a drawing its dark ink, so black lines show on the white
 * backing dark mode puts behind it, but leaves alone one whose color
 * attribute names a colour: a rule beats that attribute. A browser ignores an
 * attribute that names no colour, such as color="none", color="" or
 * color="currentColor " with a space, so a selector that only asked whether
 * the attribute was there left that drawing with dark mode's pale page text,
 * on white. currentColor and inherit ask for the colour around the drawing,
 * which is that pale text too.
 *
 * So the page tidies each drawing's attribute when it shows a document: it
 * keeps a colour, trimmed, and removes anything else. CSS then only ever sees
 * a colour.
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

// What CSS.supports('color', value) says in a browser, for the values tested.
const COLOURS = new Set(['#d4351c', 'rebeccapurple', 'currentcolor', 'inherit', 'initial', 'unset', 'var(--x)',
  'color-mix(in srgb, currentcolor 40%, red)', 'rgb(from currentcolor r g b)', 'light-dark(currentcolor, red)',
  'color-mix(in srgb, var(--x) 40%, red)', 'color-mix(in srgb, #d4351c 40%, white)']);
const CSS = { supports: (property, value) => property === 'color' && COLOURS.has(value.toLowerCase()) };

function load(html, name) {
  const start = html.indexOf(`        function ${name}(`);
  assert.ok(start > 0, `${name} not found`);
  const end = html.indexOf('\n        }\n', start);
  const context = vm.createContext({ CSS });
  vm.runInContext(html.slice(start, end + 10), context);
  return context[name];
}

// A drawing as far as the page looks at it.
function drawing(color) {
  const attributes = new Map([['color', color]]);
  return {
    attributes,
    getAttribute: (name) => attributes.get(name) ?? null,
    setAttribute: (name, value) => attributes.set(name, String(value)),
    removeAttribute: (name) => attributes.delete(name),
  };
}

for (const template of TEMPLATES) {
  const html = readFileSync(resolve(template), 'utf8');

  test(`${template}: a drawing keeps a colour it names, and loses anything else`, () => {
    const tidyDrawingColours = load(html, 'tidyDrawingColours');
    const cases = {
      '': null,
      none: null,
      'currentColor ': null,
      currentColor: null,
      INHERIT: null,
      unset: null,
      // CSS takes these, but an attribute can't use a custom property, and a colour
      // made from currentColor is made from the pale text around the drawing.
      'var(--x)': null,
      'color-mix(in srgb, currentColor 40%, red)': null,
      'rgb(from CURRENTCOLOR r g b)': null,
      'light-dark(currentColor, red)': null,
      'color-mix(in srgb, VAR(--x) 40%, red)': null,
      'color-mix(in srgb, #d4351c 40%, white)': 'color-mix(in srgb, #d4351c 40%, white)',
      '#d4351c': '#d4351c',
      ' #d4351c ': '#d4351c',
      rebeccapurple: 'rebeccapurple',
    };
    const drawings = Object.keys(cases).map(drawing);
    const root = { querySelectorAll: (selector) => (selector === 'svg[color]' ? drawings : []) };
    tidyDrawingColours(root);
    for (const [index, [value, kept]] of Object.entries(cases).entries()) {
      assert.equal(drawings[index].getAttribute('color'), kept, JSON.stringify(value));
    }
  });

  test(`${template}: a document's drawings are tidied when it's shown, before its diagrams are drawn`, () => {
    const shown = html.indexOf('const html = renderMarkdown(markdown);');
    assert.ok(shown > 0, 'renderMarkdown is not called where expected');
    const placed = html.indexOf('<div class="app-markdown">${html}</div>', shown);
    const tidied = html.indexOf("tidyDrawingColours(content.querySelector('.app-markdown'));", shown);
    const drawn = html.indexOf('drawDiagrams(', shown);
    assert.ok(placed > shown && tidied > placed, 'drawings are not tidied once the document is on the page');
    assert.ok(drawn === -1 || tidied < drawn, 'drawings are tidied after the diagrams are drawn');
  });
}
