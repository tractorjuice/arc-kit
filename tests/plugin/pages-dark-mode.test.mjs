/**
 * Dark mode on the site that /arckit:pages builds.
 *
 * From the day dark mode was added, the page behind a document stayed white
 * while its text turned pale grey: 1,024 of the 1,273 pieces of text on a
 * principles page were too faint to read. GOV.UK Frontend gives
 * `.govuk-template__body` a white background, and a class beats the plain
 * `body` rule the template used. Four smaller faults hid behind that one:
 * white text on the palette's pale link colour, colour names that were never
 * defined, colours fixed in the script, and diagrams drawn with pale text on
 * the pale boxes their authors had chosen.
 *
 * These tests read the template's own styles, so they need no browser. 4.5:1
 * is the WCAG AA contrast for text.
 *
 * NOTE the filename: CI runs `tests/plugin/*.test.mjs`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import mermaid from 'mermaid';

const REPO_ROOT = resolve(import.meta.dirname, '../..');
const TEMPLATES = [
  'plugins/arckit-claude/templates/pages-template.html',
  '.arckit/templates/pages-template.html',
];
const AA_TEXT = 4.5;
// Read from Mermaid, so a theme added by an upgrade is tested too.
const MERMAID_THEMES = readFileSync(new URL('config.type.d.ts', import.meta.resolve('mermaid')), 'utf8')
  .match(/\btheme\?: ([^;]+);/)[1].match(/[\w-]+/g).filter((theme) => theme !== 'null');

// What govuk-frontend 5.13.0 sets on the two classes the template puts on
// <html> and <body>. Its stylesheet loads before the template's own styles.
const GOVUK_BACKGROUNDS = { 'govuk-template': 'html', 'govuk-template__body': 'body' };

// ── Reading the styles ──

function declarations(body) {
  const found = new Map();
  for (const line of body.split(';')) {
    const colon = line.indexOf(':');
    if (colon > 0) found.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }
  return found;
}

function readRules(css, media = []) {
  const rules = [];
  let at = 0;
  for (let open = css.indexOf('{', at); open !== -1; open = css.indexOf('{', at)) {
    const head = css.slice(at, open).trim();
    let end = open + 1;
    for (let depth = 1; depth > 0; end++) depth += { '{': 1, '}': -1 }[css[end]] ?? 0;
    const body = css.slice(open + 1, end - 1);
    if (head.startsWith('@media')) rules.push(...readRules(body, [...media, head]));
    else if (!head.startsWith('@')) {
      rules.push({ selectors: head.split(',').map((s) => s.trim()), media, set: declarations(body) });
    }
    at = end;
  }
  return rules;
}

function load(template) {
  const html = readFileSync(join(REPO_ROOT, template), 'utf8');
  const css = html.slice(html.indexOf('<style>') + 7, html.indexOf('</style>'))
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = readRules(css);
  const palette = (selector) => {
    const rule = rules.find((r) => r.selectors.includes(selector) && r.set.has('--bg-page'));
    assert.ok(rule, `no palette for ${selector}`);
    return rule;
  };
  const light = palette(':root');
  const chosen = palette('[data-theme="dark"]');
  const system = palette(':root:not([data-theme="light"])');
  return {
    html,
    rules,
    chosen,
    system,
    themes: { light: light.set, dark: new Map([...light.set, ...chosen.set]) },
  };
}

// ── Colours ──

function resolveValue(value, palette) {
  let text = value;
  for (let i = 0; i < 9 && text.includes('var('); i++) {
    text = text.replace(/var\((--[\w-]+)(?:,\s*([^()]*))?\)/g, (_, name, fallback) => palette.get(name) ?? fallback ?? '');
  }
  return text.replace('!important', '').trim();
}

function toRgb(value, palette) {
  const hex = resolveValue(value, palette).match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (!hex) return null;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

const background = (set) => set.get('background') ?? set.get('background-color');

for (const template of TEMPLATES) {
  const { html, rules, chosen, system, themes } = load(template);

  test(`${template}: GOV.UK Frontend can't leave the page white in dark mode`, () => {
    for (const [name, tag] of Object.entries(GOVUK_BACKGROUNDS)) {
      assert.match(html, new RegExp(`<${tag}\\b[^>]*class="${name}"`), `${tag} no longer has the class this test is about`);
      // Same class, later in the page, so the template's colour wins.
      const rule = rules.findLast((r) => r.media.length === 0 && r.selectors.includes(`.${name}`) && background(r.set));
      assert.ok(rule, `.${name} needs a background of its own: a plain \`${tag}\` rule loses to GOV.UK's class`);
      const colour = toRgb(background(rule.set), themes.dark);
      assert.ok(colour && luminance(colour) < 0.05, `.${name} is ${background(rule.set)} in dark mode, which isn't dark`);
    }
  });

  test(`${template}: both ways into dark mode use the same colours`, () => {
    assert.deepEqual([...chosen.set], [...system.set], 'the button and the system setting differ');
  });

  test(`${template}: text is readable on every background, in both themes`, () => {
    const text = ['--text-primary', '--text-secondary', '--text-link', '--text-link-hover'];
    const surfaces = ['--bg-page', '--bg-surface', '--bg-surface-alt', '--bg-sidebar', '--bg-hover', '--bg-code'];
    const faint = [];
    for (const [theme, palette] of Object.entries(themes)) {
      // The light theme's green, orange and red are GOV.UK's own.
      const names = theme === 'dark' ? [...text, '--color-success', '--color-warning', '--color-error'] : text;
      for (const name of names) {
        for (const surface of surfaces) {
          const ratio = contrast(toRgb(`var(${name})`, palette), toRgb(`var(${surface})`, palette));
          if (ratio < AA_TEXT) faint.push(`${theme}: ${name} on ${surface} is ${ratio.toFixed(2)}:1`);
        }
      }
    }
    // GOV.UK blue on the light hover grey, at 4.22:1. Not a dark mode fault.
    assert.deepEqual(faint.filter((f) => f !== 'light: --text-link on --bg-hover is 4.22:1'), []);
  });

  test(`${template}: a rule that sets text and background keeps them readable, in both themes`, () => {
    const faint = [];
    for (const rule of rules) {
      for (const selector of rule.selectors) {
        // A hover rule often changes one colour and keeps the other.
        const base = rules.find((r) => r.selectors.includes(selector.replace(/:hover$/, '')))?.set ?? new Map();
        const colour = rule.set.get('color') ?? base.get('color');
        const behind = background(rule.set) ?? background(base);
        if (!colour || !behind) continue;
        for (const [theme, palette] of Object.entries(themes)) {
          const [fg, bg] = [toRgb(colour, palette), toRgb(behind, palette)];
          if (!fg || !bg) continue;
          const ratio = contrast(fg, bg);
          if (ratio < AA_TEXT) faint.push(`${theme}: ${selector} is ${ratio.toFixed(2)}:1`);
        }
      }
    }
    // These keep the same light colours in both themes, so neither is a dark
    // mode fault: the "alpha" guide label, and the red "stale" label.
    const known = /^(light|dark): (\.guide-status\.alpha|\.app-depmap-health-badge--stale|\.app-guides-list a:hover) is /;
    assert.deepEqual(faint.filter((f) => !(known.test(f) && !f.startsWith('dark: .app-guides'))), []);
  });

  test(`${template}: every colour name it uses is defined`, () => {
    const used = new Set([...html.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]));
    const defined = new Set([...html.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    // An undefined name falls back to its light value, whatever the theme.
    assert.deepEqual([...used].filter((name) => !defined.has(name)), []);
  });

  test(`${template}: the script takes its colours from the palette`, () => {
    const script = html.slice(html.lastIndexOf('<script>'));
    const table = script.slice(script.indexOf('const CATEGORY_COLORS = {'), script.indexOf('function categoryColor('));
    assert.ok(table.length > 0, 'categoryColor() should follow the table it lightens');
    const rest = script.replace(table, '');
    // A fixed colour is right for one theme at most.
    const fixed = rest.match(/[^\n]{0,40}([^-\w]color:\s*['"]?#[0-9a-f]{3,6}|#(00703c|f47738|d4351c|1d70b8))[^\n]{0,40}/gi) ?? [];
    assert.deepEqual(fixed.filter((f) => !f.includes("label: 'LOW'")), []);
    // The document map writes each category's name in that category's colour.
    const reads = script.match(/[^!]CATEGORY_COLORS\[/g) ?? [];
    assert.equal(reads.length, 1, 'only categoryColor() should read a colour from the table');
  });

  test(`${template}: dark colours stay on the screen when a page is printed`, () => {
    for (const rule of [chosen, system]) {
      assert.ok(rule.media.some((m) => /\bscreen\b/.test(m)), `${rule.selectors[0]} also applies to paper, which is white`);
    }
  });

  test(`${template}: diagrams keep their authors' colours, and dark mode flips them`, () => {
    const start = html.indexOf('        function mermaidSettings(');
    const end = html.indexOf('\n        }\n', start);
    const settings = new Function(`${html.slice(start, end + 10)}\nreturn mermaidSettings();`)();
    // Mermaid's dark theme writes pale text on whatever box colour an author
    // chose, and draws C4 relationships in dark grey.
    assert.equal(settings.theme, 'default');
    assert.equal(themes.light.get('--diagram-filter'), 'none');
    assert.match(themes.dark.get('--diagram-filter'), /^invert\(1\) hue-rotate\(180deg\)$/);
    // The outer svg only: an icon in a diagram is an svg of its own, and
    // flipping that as well would turn it back. Not `.mermaid > svg`, though:
    // Mermaid leaves the picture of a failed diagram inside a div.
    const whole = '.app-markdown .mermaid:not(.app-diagram-dark) svg:not(svg svg)';
    const flipped = rules.filter((r) => r.set.get('filter') === 'var(--diagram-filter)').flatMap((r) => r.selectors);
    assert.deepEqual(flipped, [whole, '.app-markdown .plantuml-diagram img']);
    // A photo in a diagram would show as a negative, so that diagram stays as
    // it was drawn, on white. Safari misplaces a photo that is flipped back.
    const kept = rules.filter((r) => r.set.get('filter') === 'none');
    assert.deepEqual(kept.flatMap((r) => r.selectors), [`${whole}:has(img)`, `${whole}:has(image)`]);
    assert.deepEqual(toRgb(background(kept[0].set), themes.dark), [255, 255, 255]);
  });

  test(`${template}: a diagram drawn for a dark page isn't flipped`, async () => {
    // Its text is pale already, and so are the lines that join things up. Flipped,
    // they'd vanish into the dark page. The page goes by the picture, not by the
    // diagram's settings: those can name a theme in many places, and a later one wins.
    const start = html.indexOf('        function isDrawnForDark(');
    const last = html.indexOf('        async function drawDiagrams(', start);
    assert.ok(start > 0 && last > start, 'isDrawnForDark and drawDiagrams not found');
    const code = html.slice(start, html.indexOf('\n        }\n', last) + 10);

    // A drawn picture, as far as the page looks at it. Each type draws its lines in a
    // colour of its own, a chart has none, and a map has no styles at all.
    const rgb = (value) => `rgb(${toRgb({ lightgrey: '#d3d3d3' }[value] ?? value, new Map()).join(', ')})`;
    const picture = ({ textColor, lineColor, signalColor, primaryTextColor, wardley }, type, byHand = []) => {
      const lines = { flowchart: [lineColor, lineColor, lineColor], sequence: [signalColor], c4: ['#444444', '#444444'] }[type] ?? [];
      // A numbered message has an arrowhead on a line that isn't drawn.
      const strokes = [...[...lines, ...byHand].map(rgb), ...(type === 'sequence' ? ['none', 'none'] : [])];
      return {
        fill: type === 'map' ? 'rgb(0, 0, 0)' : rgb(textColor),
        querySelector: (selector) => (type === 'map' && selector === '.wardley-axis-label'
          ? { fill: rgb(wardley?.axisTextColor ?? primaryTextColor) } : null),
        querySelectorAll: (selector) => (selector === '[marker-end], [marker-start]' ? strokes.map((stroke) => ({ stroke })) : []),
      };
    };

    const isLeftAlone = async (config, { type = 'flowchart', byHand, fails = false } = {}) => {
      mermaid.initialize(config);
      const { themeVariables } = mermaid.mermaidAPI.getConfig();
      const diagram = { classList: new Set(), querySelector: (selector) => (selector === 'svg' ? diagram.svg : null) };
      const plain = { classList: new Set(), querySelector: () => null };
      const drawn = [];
      const run = async ({ nodes: [node] }) => {
        drawn.push(node);
        // Mermaid draws its error in the diagram's theme, then reports it.
        if (node === diagram) diagram.svg = picture(themeVariables, type, byHand);
        if (fails) throw new Error('Parse error');
      };
      const draw = new Function('mermaid', 'getComputedStyle', 'console', `${code}\nreturn drawDiagrams;`);
      await draw({ run }, (element) => element, { warn() {} })([diagram, plain]);
      assert.deepEqual(drawn, [diagram, plain], 'every diagram is drawn, whatever happens to the one before');
      return diagram.classList.has('app-diagram-dark');
    };

    assert.ok(MERMAID_THEMES.includes('dark') && MERMAID_THEMES.length > 10, MERMAID_THEMES.join());
    for (const theme of MERMAID_THEMES) {
      for (const way of [{}, { type: 'sequence' }, { type: 'chart' }, { type: 'map' }, { type: 'chart', fails: true }]) {
        assert.equal(await isLeftAlone({ theme }, way), theme.includes('dark'), `${theme} ${JSON.stringify(way)}`);
      }
    }

    // A palette of the author's own, with or without Mermaid's darkMode switch.
    const own = (themeVariables, way) => isLeftAlone({ theme: 'base', themeVariables }, way);
    const slate = { primaryColor: '#1e293b', primaryTextColor: '#f8fafc', lineColor: '#94a3b8' };
    const blue = { primaryColor: '#1d70b8', primaryTextColor: '#ffffff' };
    for (const type of ['flowchart', 'sequence', 'chart', 'map']) assert.equal(await own(slate, { type }), true, type);
    // White text on blue boxes. A flowchart's lines stay near-black, so it's flipped.
    // Messages, titles and axis labels are white too, so the rest are dark already.
    assert.equal(await own(blue), false);
    assert.equal(await own(blue, { type: 'sequence' }), true);
    assert.equal(await own(blue, { type: 'chart' }), true);
    // C4 draws its lines and their labels in dark grey, whatever the theme, so it's
    // flipped even in a dark one. Otherwise they'd be dark grey on a dark page.
    assert.equal(await isLeftAlone({ theme: 'dark' }, { type: 'c4' }), false);
    // One line an author made red doesn't change what the rest are drawn for.
    assert.equal(await isLeftAlone({ theme: 'dark' }, { byHand: ['#d4351c'] }), true);
    assert.equal(await own(blue, { byHand: ['#ffffff'] }), false);
    // Grey lines, with Mermaid's usual near-black text: not dark either.
    assert.equal(await own({ lineColor: '#999999' }), false);
    // A map with no background of its own shows the page through, so its text decides.
    assert.equal(await isLeftAlone({ theme: 'default', themeVariables: { background: 'transparent' } }, { type: 'map' }), false);
  });

  test(`${template}: dark mode's own colours stay out of a drawing`, () => {
    // The page styles links, code, quotes and tables anywhere in a document, and
    // that includes a diagram's labels. They have to be the light ones there,
    // because the whole picture is flipped: a quote was white on pale grey.
    const inside = '.app-markdown svg:not(.app-diagram-dark svg) > *';
    const palettes = rules.filter((r) => r.set.has('--bg-page')).map((r) => r.selectors);
    assert.deepEqual(palettes, [[':root', inside], ['[data-theme="dark"]'], [':root:not([data-theme="light"])']]);
  });

  test(`${template}: a picture in a document keeps a white backing in dark mode`, () => {
    // Line drawings often have no background, and black lines need a pale one.
    // That goes for a drawing written into the document as well.
    for (const selector of ['.app-markdown img', '.app-markdown svg:not(.mermaid svg):not(.mermaid-controls svg)']) {
      const picture = rules.find((r) => r.selectors.includes(selector) && background(r.set))?.set;
      assert.ok(picture, `nothing goes behind ${selector}`);
      assert.equal(resolveValue(background(picture), themes.light), 'transparent');
      assert.deepEqual(toRgb(background(picture), themes.dark), [255, 255, 255]);
      // A missing picture shows its description there instead.
      assert.ok(contrast(toRgb(picture.get('color'), themes.dark), [255, 255, 255]) >= AA_TEXT);
      // One that adapts to the theme would draw white lines for a dark page.
      assert.equal(picture.get('color-scheme'), 'light');
    }
  });

  test(`${template}: an HTML page shown in a frame is drawn for a light page`, () => {
    // A page that adapts would write pale text on the frame's white background.
    const frame = rules.find((r) => r.selectors.includes('.app-deck-frame')).set;
    assert.equal(background(frame), '#fff');
    assert.equal(frame.get('color-scheme'), 'light');
  });

  test(`${template}: only the palettes and the theme button name the theme`, () => {
    // A rule for [data-theme="dark"] alone misses a reader whose system is dark
    // but whose browser blocks storage: their page never gets the attribute.
    const named = rules.flatMap((r) => r.selectors).filter((s) => s.includes('data-theme'));
    const expected = /^(\[data-theme="dark"\]|:root:not\(\[data-theme="light"\]\))( \.theme-(sun|moon))?$/;
    assert.deepEqual(named.filter((s) => !expected.test(s)), []);
  });
}

test('the two copies of the template are the same', () => {
  const [plugin, cli] = TEMPLATES.map((t) => readFileSync(join(REPO_ROOT, t), 'utf8'));
  assert.equal(plugin, cli);
});

test('Mermaid still colours its pictures the way isDrawnForDark() reads them', () => {
  // The page reads the text colour from the svg, the line colour from lines that
  // end in an arrowhead, and a Wardley Map's from an axis label. If an upgrade
  // changes these, look at diagrams with a dark theme in dark mode, then update both.
  const folder = new URL('chunks/mermaid.core/', import.meta.resolve('mermaid'));
  const code = readdirSync(folder).filter((name) => name.endsWith('.mjs'))
    .map((name) => readFileSync(new URL(name, folder), 'utf8')).join('\n');
  assert.match(code, /`& \{[^}]*\}[^}]*\}[^}]*fill: \$\{options\.textColor\}\s*\}/, 'text');
  assert.match(code, /svgPath\.attr\(`marker-\$\{position\}`/, 'lines in a flowchart and the types that share its code');
  assert.match(code, /line\.attr\("marker-end"/, 'lines in a sequence diagram');
  assert.match(code, /"class", "wardley-axis-label[^;]*\.attr\("fill", theme\.axisTextColor\)/, 'maps');
});
