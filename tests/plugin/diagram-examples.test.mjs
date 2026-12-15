/**
 * Every diagram in a template or a command must be one Mermaid can draw.
 *
 * A command copies these diagrams into a document and fills in the gaps, so a
 * mistake in one is repeated in every document made from it. Six in the agent
 * architecture and TOGAF templates couldn't be drawn, and nor could three in
 * commands, where a Markdown lint fix had turned the closing fence into
 * "```text". A closing fence can't name a language, so the diagram ran on into
 * the text after it. Nothing drew them until the upgrade to Mermaid 12.
 *
 * An example that holds a fence of its own needs a longer fence around it:
 * four backticks outside, three inside.
 *
 * NOTE the filename: CI runs `tests/plugin/*.test.mjs`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import DOMPurify from 'dompurify';

// Mermaid cleans labels with DOMPurify, which needs a browser. Nothing is
// shown to anyone here, so let them through as they are.
DOMPurify.sanitize = (text) => String(text);
DOMPurify.addHook = () => {};
const { default: mermaid } = await import('mermaid');
mermaid.initialize({ startOnLoad: false });

const REPO_ROOT = resolve(import.meta.dirname, '../..');
const FOLDERS = [
  '.arckit/templates',
  ...readdirSync(join(REPO_ROOT, 'plugins')).flatMap((p) => [`plugins/${p}/templates`, `plugins/${p}/commands`]),
].filter((folder) => existsSync(join(REPO_ROOT, folder)));

function readDiagrams(file) {
  const lines = readFileSync(join(REPO_ROOT, file), 'utf8').split('\n');
  const found = [];
  for (let i = 0; i < lines.length; i++) {
    const fence = lines[i].match(/^\s*(`{3,})mermaid\s*$/)?.[1];
    if (!fence) continue;
    const start = i + 1;
    while (++i < lines.length && !lines[i].trim().startsWith(fence));
    found.push({ where: `${file}:${start}`, text: lines.slice(start, i).join('\n'), close: lines[i]?.trim() });
  }
  return found;
}

const DIAGRAMS = FOLDERS.flatMap((folder) => readdirSync(join(REPO_ROOT, folder), { recursive: true })
  .filter((name) => name.endsWith('.md'))
  .flatMap((name) => readDiagrams(`${folder}/${name}`)));

// The whole diagram is a gap: "{mermaid_code}" or "<converter stdout>".
const isGap = (text) => /^\s*(\{\w+\}|<[\w ]+>)\s*$/.test(text);

// Fill the gaps as a command would.
const fill = (text) => text
  .replace(/^ *\[\.\.\. .*\]$/gm, '')
  .replace('(build|buy|outsource)', '(build)')
  .replace('{Pipeline_Parent}', '{Component_Name}') // it must be one of the map's components
  .replace(/\[visibility, evolution\]/g, '[0.5, 0.5]')
  .replace(/\[evolution_\d\]/g, '[0.5]')
  .replace(/\{target_evolution\}/g, '0.8')
  .replace(/\{N\}/g, '1')
  .replace(/\{(\w+)\}/g, 'My$1')
  .replace(/\[[A-Z_]+\]/g, '7')
  .replace(/\[(Workstream \d Name)\]/g, '$1');

async function fault(text) {
  try {
    await mermaid.parse(text);
    // A Gantt chart reads its dates only when it's drawn.
    const { type, db } = await mermaid.mermaidAPI.getDiagramFromText(text);
    if (type === 'gantt') db.getTasks();
    return null;
  } catch (error) {
    return String(error?.message ?? error).split('\n')[0];
  }
}

test('there are diagrams to check', () => {
  assert.ok(DIAGRAMS.length > 200, `found ${DIAGRAMS.length}`);
});

test('a diagram ends where its author meant it to', () => {
  const wrong = DIAGRAMS.filter((d) => !/^`+$/.test(d.close ?? ''));
  assert.deepEqual(wrong.map((d) => `${d.where} ends with ${d.close}`), []);
});

test('Mermaid can draw every diagram, once its gaps are filled', async () => {
  const broken = [];
  for (const { where, text } of DIAGRAMS) {
    if (isGap(text)) continue;
    // As it stands first: "[Name]" is a gap, but it's also a flowchart's box.
    const reason = (await fault(text)) && (await fault(fill(text)));
    if (reason) broken.push(`${where} ${reason}`);
    // Mermaid reads "x-axis__Low" and writes "__Low" on the chart.
    if (/^\s*[xy]-axis(?!\s)/m.test(text)) broken.push(`${where} needs a space after the axis name`);
  }
  assert.deepEqual(broken, []);
});

// Mermaid numbers the corners of a quadrant chart anticlockwise from the top
// right. These three commands numbered them in their own order, so a valuable
// application with a lot of debt was shown as "Keep & Invest", not "Modernize".
const CORNERS = { 1: ['high', 'high'], 2: ['low', 'high'], 3: ['low', 'low'], 4: ['high', 'low'] };
for (const [command, template] of [
  ['application-inventory', 'application-inventory'],
  ['business-capability-map', 'capability-map'],
  ['gap-analysis', 'gap-analysis'],
]) {
  test(`${command}: the chart puts each label in the corner the command describes`, () => {
    const dir = join(REPO_ROOT, 'plugins/arckit-togaf-adm');
    const text = readFileSync(join(dir, `commands/${command}.md`), 'utf8');
    assert.doesNotMatch(text, /\bquadrant [1-4]\b/i, 'say "Invest capabilities", not "Quadrant 4 capabilities"');
    const described = [...text.matchAll(/^ *- `quadrant-(\d)`: \*\*(.+?)\*\* \((\w+) [\w ]+, (\w+) [\w ]+\)/gm)];
    const level = (word) => ({ large: 'high', small: 'low' })[word.toLowerCase()] ?? word.toLowerCase();
    assert.deepEqual(described.map(([, n]) => n), ['1', '2', '3', '4']);
    for (const [line, n, , x, y] of described) assert.deepEqual([level(x), level(y)], CORNERS[n], line.trim());

    const chart = [...readFileSync(join(dir, `templates/${template}-template.md`), 'utf8').matchAll(/^ *quadrant-(\d) (.+)$/gm)];
    assert.deepEqual(chart.map(([, n, label]) => [n, label]), described.map(([, n, label]) => [n, label]));
  });
}
