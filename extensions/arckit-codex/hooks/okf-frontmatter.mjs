import { basename, sep } from 'node:path';
import { DOC_TYPES, MULTI_INSTANCE_TYPES } from '../config/doc-types.mjs';
import {
  okfDescriptionForDocument,
  okfTagsForDocType,
  okfTypeForDocType,
} from '../config/okf-types.mjs';

const FRONTMATTER_RE = /^---\r?\n/;

function parseScalar(raw) {
  const value = String(raw ?? '').trim();
  if (value === '') return '';
  if (value === 'null') return null;
  if (value === 'true') return true;
  if (value === 'false') return false;
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  if (value.startsWith('[') && value.endsWith(']')) {
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map(part => parseScalar(part));
  }
  return value;
}

function parseYamlSubset(raw) {
  const data = {};
  const lines = raw.split(/\r?\n/);
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      i += 1;
      continue;
    }
    if (/^\s/.test(line)) {
      throw new Error(`unexpected indented line: ${line}`);
    }
    const m = line.match(/^([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
    if (!m) throw new Error(`unsupported YAML line: ${line}`);

    const key = m[1];
    const inlineValue = m[2] ?? '';
    if (inlineValue.trim() !== '') {
      data[key] = parseScalar(inlineValue);
      i += 1;
      continue;
    }

    const block = [];
    i += 1;
    while (i < lines.length && (lines[i].startsWith('  ') || !lines[i].trim())) {
      if (lines[i].trim()) block.push(lines[i]);
      i += 1;
    }

    if (block.length === 0) {
      data[key] = {};
      continue;
    }

    if (block.every(item => item.trim().startsWith('- '))) {
      data[key] = block.map(item => parseScalar(item.trim().slice(2)));
      continue;
    }

    const obj = {};
    for (const item of block) {
      const nested = item.match(/^  ([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
      if (!nested) throw new Error(`unsupported nested YAML line: ${item}`);
      obj[nested[1]] = parseScalar(nested[2] ?? '');
    }
    data[key] = obj;
  }

  return data;
}

function quoteYamlString(value) {
  const text = String(value);
  if (text === '') return '""';
  if (/^[A-Za-z0-9_./@+-]+$/.test(text)) return text;
  return JSON.stringify(text);
}

function formatYamlValue(value) {
  if (value === null) return 'null';
  if (value === true) return 'true';
  if (value === false) return 'false';
  if (typeof value === 'number') return String(value);
  return quoteYamlString(value);
}

function orderedKeys(data) {
  const preferred = ['type', 'title', 'description', 'resource', 'tags', 'timestamp', 'arckit'];
  const seen = new Set(preferred);
  return [
    ...preferred.filter(key => Object.prototype.hasOwnProperty.call(data, key)),
    ...Object.keys(data).filter(key => !seen.has(key)).sort(),
  ];
}

export function buildOkfFrontmatter(fields = {}) {
  const lines = [];
  for (const key of orderedKeys(fields)) {
    const value = fields[key];
    if (Array.isArray(value)) {
      lines.push(`${key}:`);
      for (const item of value) lines.push(`  - ${formatYamlValue(item)}`);
    } else if (value && typeof value === 'object') {
      lines.push(`${key}:`);
      for (const nestedKey of Object.keys(value).sort()) {
        lines.push(`  ${nestedKey}: ${formatYamlValue(value[nestedKey])}`);
      }
    } else {
      lines.push(`${key}: ${formatYamlValue(value)}`);
    }
  }
  return `${lines.join('\n')}\n`;
}

export function parseFrontmatter(content) {
  if (!FRONTMATTER_RE.test(content)) {
    return { hasFrontmatter: false, raw: null, data: {}, body: content, error: null };
  }

  const lines = content.split(/\r?\n/);
  let close = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === '---') {
      close = i;
      break;
    }
  }
  if (close === -1) {
    return { hasFrontmatter: false, raw: null, data: {}, body: content, error: 'unterminated frontmatter' };
  }

  const raw = lines.slice(1, close).join('\n');
  const body = lines.slice(close + 1).join('\n');
  try {
    return {
      hasFrontmatter: true,
      raw,
      data: parseYamlSubset(raw),
      body,
      error: null,
    };
  } catch (error) {
    return {
      hasFrontmatter: true,
      raw,
      data: {},
      body: content,
      error: error.message,
    };
  }
}

export function stripFrontmatter(content) {
  const parsed = parseFrontmatter(content);
  if (parsed.hasFrontmatter && !parsed.error) return parsed.body;
  return content;
}

function mergeObjects(base = {}, updates = {}) {
  const merged = { ...base };
  for (const [key, value] of Object.entries(updates)) {
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      base[key] &&
      typeof base[key] === 'object' &&
      !Array.isArray(base[key])
    ) {
      merged[key] = mergeObjects(base[key], value);
    } else {
      merged[key] = value;
    }
  }
  return merged;
}

export function mergeOkfFrontmatter(content, fields = {}) {
  const parsed = parseFrontmatter(content);
  if (parsed.error) return content;

  const data = mergeObjects(parsed.data, fields);
  const body = parsed.hasFrontmatter ? parsed.body : content;
  return `---\n${buildOkfFrontmatter(data)}---\n${body}`;
}

// ── What a document shows ──
//
// Which lines of a Markdown document are headings, text, code or comments, by the
// rules of CommonMark (https://spec.commonmark.org), which the site's viewer has.
// Nothing else may decide where a block or a comment ends: when two places did,
// and disagreed, a commented-out table was read as the document's own.
//
// It goes through the text once, because a supplier's file can hold anything: an
// expression that looked for the end of each "<!--" took minutes on a few megabytes
// of them. The Gemini hooks have a copy in Python, for titles: document_title.py.

const FENCE_RE = /^(?:(`{3,})[^`]*|(~{3,}).*)$/s;
const RULE_RE = /^(?:(?:\* *){3,}|(?:_ *){3,}|(?:- *){3,})$/;
const ITEM_RE = /^(?:[-+*]|(\d{1,9})[.)])(?= |$)/;
const DEEPEST = 100; // quotations and lists in each other: a line of 200,000 ">" is no document

// How each kind of HTML block starts, what it is, and how it ends, if not at an empty line.
const HTML_BLOCKS = [
  [/^<!--/, 'html', '-->'],
  [/^<\?/, 'html', '?>'],
  [/^<!\[CDATA\[/, 'html', ']]>'],
  [/^<![a-z]/i, 'html', '>'],
  [/^<(?:pre|script|style|textarea)(?=[ >]|$)/i, 'code', /<\/(?:pre|script|style|textarea)>/i],
  [/^<\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?=[ >]|\/>|$)/i, 'html'],
];
// Any other tag on a line of its own starts one too, except in a paragraph.
const TAG_LINE_RE = /^<(?:[a-z][a-z\d-]*(?: +[a-z_:][\w.:-]*(?: *= *(?:[^ "'=<>`]+|'[^']*'|"[^"]*"))?)* *\/?|\/[a-z][a-z\d-]* *)> *$/i;
// In a block of HTML, what stands in one of these is no text of the document.
const CODE_TAG_RE = /<(\/?)(pre|script|style|textarea|code|title|template)\b/g;

// The text with each tab as the spaces that take its place.
const untabbed = (text) => text.split('\t').reduce((out, part) => `${out}${' '.repeat(4 - out.length % 4)}${part}`);

// A table starts with a line if the one under it, in the same list or quotation, has
// dashes in as many cells. Neither of them is indented as code is.
const DIVIDER_RE = /^(?:\| *)?:?-+:? *(?:\| *:?-+:? *)*(?:\| *)?$/;
const countCells = (row) => {
  const cells = row.replace(/\\\||[^\S ]/g, '-').trim(); // any space but a plain one is in a cell
  return cells === '|' ? 0 : cells.replace(/^\||\|$/g, '').split('|').length;
};
const startsTable = (names, divider) => names.margin < 4 && divider.margin < 4
  && DIVIDER_RE.test(divider.inner) && countCells(divider.inner) === countCells(names.inner);

// A paragraph, a heading or a row of a table without the comments that end in it:
// any other "<!--" is only text, and so is one after a backslash or in code. In a
// row, neither goes past its cell. To a browser, the rest of the HTML that starts
// with "<?" or "<!" is a comment as well, and the first ">" ends it.
const IN_HTML_RE = /<!--(?:-?>|[^]*?(?:-->|$))|<[!?][^>]*>/g;
function dropComments(lines, isRow = false) {
  const text = lines.map((line) => line.text).join('\n');
  if (!/<[!?]/.test(text)) return;

  // Where the runs of backticks stand, by length, and the pipes between cells, the last one first
  const runs = new Map();
  for (const { 0: { length }, index } of [...text.matchAll(/`+/g)].reverse()) {
    if (!runs.has(length)) runs.set(length, []);
    runs.get(length).push(index);
  }
  const pipes = isRow ? [...text.matchAll(/\\?\|/g)].filter(([mark]) => mark === '|').map(({ index }) => index).reverse() : [];
  const following = (places, index) => {
    while (places?.at(-1) <= index) places.pop();
    return places?.at(-1) ?? Infinity;
  };
  const marks = /\\[\\`<]|`+|<(?:\?|!(?:--|\[CDATA\[|[A-Za-z]))/g;
  const ends = {}; // where each end mark is next
  let kept = '', done = 0;
  for (let mark; (mark = marks.exec(text));) {
    const { 0: found, index } = mark;
    if (found[0] === '`') {
      const closing = following(runs.get(found.length), index);
      if (closing < following(pipes, index)) marks.lastIndex = closing + found.length;
    } else if (found[0] === '<') {
      const [, , until] = HTML_BLOCKS.find(([begins]) => begins.test(found));
      if (!(ends[until] >= index + 2)) { // "<!-->" is a whole comment
        const end = text.indexOf(until, index + 2);
        ends[until] = end < 0 ? Infinity : end;
      }
      if (ends[until] >= following(pipes, index)) continue;
      marks.lastIndex = ends[until] + until.length;
      kept += text.slice(done, index) + text.slice(index, marks.lastIndex).replace(IN_HTML_RE, '');
      done = marks.lastIndex;
    }
  }
  const shown = (kept + text.slice(done)).split('\n');
  lines.forEach((line, i) => { line.text = shown[i] ?? ''; });
}

// For each line of the source: its `kind` ('' if it's empty), the line as it's
// `written`, its `text` without comments, whether it's the `first` of its paragraph
// or table, and whether it's at the `top`, in no list or quotation. A heading has its
// `level` and `name` in the line with the "#" or under its words, and a table has the
// number of its `columns` in its first line. Code has no text, except the indented
// kind: a review's verdict can be indented that far by mistake.
function readBlocks(source, inCode = false) {
  const lines = [];
  const around = []; // the quotations (null) and the list items that the line is in
  let depth;         // how many of them go on in this line
  let leaf = null;   // the block that the next line can be part of
  let awaited = '';  // the end mark of the comment that the line is in
  let line, at, next; // the line, how much of it is read, and where its next text is
  const texts = source.split('\n');
  const lastEnds = new Map(); // the last line with the end of each tag

  const indent = () => {
    for (next = Math.max(next, at); line[next] === ' ';) next++;
    return next - at;
  };
  const add = (kind, text, first = false) => {
    const added = { kind, written: texts[lines.length], text, first, top: !around.length, level: 0, name: '', columns: 0, opens: '', closes: false };
    lines.push(added);
    return added;
  };
  const start = (kind, text) => {
    close();
    around.length = depth;
    return add(kind, text);
  };
  // The end of a block, which is where it's clear what its comments hide
  const close = () => {
    if (leaf?.kind === 'text') dropComments(lines.slice(leaf.from));
    if (leaf?.kind === 'indented' && !inCode) {
      const code = lines.slice(leaf.from);
      const margin = code.reduce((least, { text }) => (text ? Math.min(least, text.search(/[^ ]|$/)) : least), Infinity);
      const inside = readBlocks(code.map(({ text }) => text.slice(margin)).join('\n'), true);
      code.forEach((each, i) => { each.text = inside[i].text; });
    }
    leaf = null;
  };
  const closingFence = ([, ticks, tildes], margin = 3) => () => {
    const fence = ticks || tildes;
    let end = next;
    while (line[end] === fence[0]) end++;
    return next - at <= margin && end - next >= fence.length && /^ *$/.test(line.slice(end));
  };

  // In a block of HTML, a comment goes on to its end mark, wherever that is, or to
  // the end of the document, as in a browser. To a browser, "<?" and "<!" start one
  // as well, and the first ">" ends it, which can be the tag that ends the list or
  // the quotation around it.
  const uncommented = (html) => {
    const opens = /<(?:!--|[!?])/g;
    let kept = '', from = 0;
    awaited = '';
    for (let mark; (mark = opens.exec(html));) {
      kept += html.slice(from, mark.index);
      awaited = mark[0] === '<!--' ? '-->' : '>';
      const at = html.indexOf(awaited, mark.index + 1);
      if (at < 0) {
        if (awaited !== '-->' && around.length) awaited = '';
        return kept;
      }
      opens.lastIndex = from = at + awaited.length;
      awaited = '';
    }
    return kept + html.slice(from);
  };
  const addHtml = (html) => {
    const inside = leaf;
    if (inside.ends) {
      if (inside.ends()) inside.ends = null;
      return void add('code', '');
    }
    const fence = !inside.tag && FENCE_RE.exec(line.slice(next)); // not code in Markdown, but it's meant as code
    if (fence) {
      inside.ends = closingFence(fence, Infinity);
      return void add('code', '');
    }
    const isCode = Boolean(inside.tag);
    const text = isCode ? html : uncommented(html);
    for (const [, end, name] of text.toLowerCase().matchAll(CODE_TAG_RE)) {
      if (!end) inside.tag ||= name;
      else if (name === inside.tag) inside.tag = '';
    }
    if (isCode) return void add('code', '');
    const isComment = /^<[!?]/.test(line.slice(next)) && !/\S/.test(text.slice(html.indexOf('<')));
    add(isComment ? 'comment' : 'html', text, inside.from === lines.length);
  };

  // An empty line ends a block of HTML, but not what a browser has open in it.
  const closesLater = (tag) => {
    if (!lastEnds.has(tag)) lastEnds.set(tag, texts.map((text) => text.toLowerCase().includes(`</${tag}`)).lastIndexOf(true));
    return lastEnds.get(tag) >= lines.length;
  };

  const read = (text) => {
    // A block of HTML ends after its end mark, or else at an empty line. A tag
    // follows it, with the ">" that a browser waits for.
    const ended = leaf?.until ? texts[lines.length - 1].includes(leaf.until) : !/[^ \t]/.test(text);
    if (ended && awaited === '>') awaited = '';
    if (ended && (awaited || leaf?.until)) leaf = null;
    if (awaited) {
      const end = text.indexOf(awaited);
      const shown = end < 0 ? '' : uncommented(text.slice(end + awaited.length));
      return void add(/\S/.test(shown) ? 'html' : 'comment', shown); // what stands beside a comment is shown
    }
    line = text.includes('\t') ? untabbed(text) : text;
    at = next = 0;

    for (depth = 0; depth < around.length; depth++) {
      const item = around[depth];
      const margin = indent();
      if (!item) {
        if (margin > 3 || line[next] !== '>') break;
        at = next + (line[next + 1] === ' ' ? 2 : 1);
      } else if (next < line.length) {
        if (margin < item.width) break;
        item.empty = false;
        at += item.width;
      } else if (item.empty) break;
    }
    indent();
    if (leaf?.kind !== 'text' && depth < around.length) { // only a paragraph can go on outside its list or quotation
      close();
      around.length = depth;
    }
    if (leaf?.kind === 'code') {
      const { ends, tag } = leaf;
      const ended = ends(text);
      if (ended) leaf = null;
      if (ended && tag) { // to Markdown, this line isn't code, so what it starts goes on
        read(text);
        lines.pop();
      }
      add('code', '').closes = ended;
      return;
    }
    if (leaf?.kind === 'html' && (leaf.until || next < line.length)) return void addHtml(text);

    // The blocks that start in this line
    while (indent() < 4 && '>#`~<=-_*+0123456789'.includes(line[next] ?? ' ')) {
      const rest = line.slice(next);
      const inText = leaf?.kind === 'text' && depth === around.length;

      if (rest[0] === '>') {
        if (depth === DEEPEST) break;
        close();
        around.length = depth++;
        around.push(null);
        at = next + (rest[1] === ' ' ? 2 : 1);
        continue;
      }
      const hashes = /^#{1,6}(?= |$)/.exec(rest);
      if (hashes) {
        const heading = start('heading', text);
        dropComments([heading]);
        return void Object.assign(heading, { level: hashes[0].length, name: heading.text.replace(/^[^#]*#+/, '') });
      }
      const fence = FENCE_RE.exec(rest);
      if (fence) {
        start('code', '').opens = rest;
        leaf = { kind: 'code', ends: closingFence(fence) };
        return;
      }
      if (rest[0] === '<') {
        const [, kind, end] = HTML_BLOCKS.find(([begins]) => begins.test(rest))
          ?? (leaf?.kind !== 'text' && TAG_LINE_RE.test(rest) ? [, 'html'] : []);
        if (kind === 'code') {
          start(kind, '');
          if (!end.test(rest)) leaf = { kind, ends: (later) => end.test(later) };
          return;
        }
        if (kind) {
          close();
          around.length = depth;
          leaf = { kind, from: lines.length, ends: null, tag: '', until: end };
          return void addHtml(text);
        }
      }
      if (inText && /^(?:=+|-+) *$/.test(rest)) {
        const { from } = leaf;
        const heading = start('heading', text);
        const above = lines.slice(from, -1);
        for (const each of above) each.kind = 'heading';
        return void Object.assign(heading, { level: rest[0] === '=' ? 1 : 2, name: above.map((each) => each.text).join(' ') });
      }
      if (RULE_RE.test(rest)) return void start('rule', text);
      const item = ITEM_RE.exec(rest);
      const empty = item && /^ *$/.test(rest.slice(item[0].length));
      if (!item || depth === DEEPEST || (inText && (empty || Number(item[1] ?? 1) !== 1))) break;
      close();
      const marked = next - at + item[0].length;
      at = next + item[0].length;
      const gap = indent();
      const width = empty || gap > 4 ? 1 : gap;
      around.length = depth++;
      around.push({ width: marked + width, empty });
      at += width;
    }

    if (next >= line.length) { // an empty line
      const tag = leaf?.tag;
      if (leaf?.kind !== 'indented') close();
      if (tag && closesLater(tag)) leaf = { kind: 'code', tag, ends: (later) => later.toLowerCase().includes(`</${tag}`) };
      around.length = depth;
      return void add('', '');
    }
    if (next - at > 3 && leaf?.kind !== 'text') {
      if (leaf?.kind === 'table') close();
      leaf ??= { kind: 'indented', from: lines.length };
      return void add('code', line.slice(at));
    }
    if (leaf?.kind === 'table') return void dropComments([add('table', text)], true);
    if (leaf?.kind !== 'text') {
      close();
      leaf = { kind: 'text', from: lines.length };
    }
    const names = lines.at(-1);
    const added = add('text', text, leaf.from === lines.length);
    added.inner = line.slice(next); // without the marks of the lists and quotations around it
    added.margin = depth < around.length ? Infinity : next - at;
    if (added.first || !startsTable(names, added)) return;
    dropComments(lines.slice(leaf.from, -2)); // the paragraph above it
    dropComments([names], true);
    Object.assign(names, { first: true, columns: countCells(names.inner) });
    names.kind = added.kind = 'table';
    leaf = { kind: 'table' };
  };

  for (const text of texts) read(text);
  close();
  return lines;
}

/**
 * The text of a document that its readers see, line by line: without comments, and
 * with an empty line for each line of code.
 */
export function visibleText(content) {
  return readBlocks(content.replace(/\r\n?/g, '\n')).map(({ text }) => text).join('\n');
}

// The text without front matter, including any that parseFrontmatter() can't
// read, because its comments look like titles. Two "---" can also be rules with
// text or a title between them. Front matter is a YAML mapping, so its first line,
// blank ones and comments aside, has a key: a colon with a space or nothing after
// it, or one of YAML's own signs. A line that starts a Markdown list, quotation,
// bold text, code, link, picture or note, HTML, or a template's tag, is none of
// its keys. None of its lines starts with a "|", as a table's do.
const YAML_KEY_RE = /^(?!(?:[-+]|\d+[.)])\s|[*>`[]|__.*__|!(?:\[|!!)|<(?!<)|&#?\w+;|\{[{%:])(?:[{?&!]|.*:(?:\s|$))/;

function withoutFrontmatter(text) {
  const block = /^---[ \t]*\n(?:([\s\S]*?)\n)??(?:[ \t]*---|\.\.\.)[ \t]*(?:\n|$)/.exec(text);
  const first = block?.[1]?.split('\n').map((line) => line.trim()).find((line) => line && !line.startsWith('#'));
  return first !== undefined && YAML_KEY_RE.test(first) && !/^\|/m.test(block[1]) ? text.slice(block[0].length) : text;
}

// What says which document this is: the heading of Document Control, or a row with
// its ID. A heading about "Document Control Procedure" doesn't, nor does the name of
// a column.
const CONTROL_RE = /^(?:#{1,6}\s.*\bDocument (?:Control|Information)[^a-z]*$|\|[\s*]*Document ID[\s*]*\|[^|]*\d)/i;

// A model can write a whole document as one block of code. That block is the
// document if it opens on the first line and ends on the last. Markdown ends it at
// the first mark of its own kind, which can be the end of some code inside it, so
// that one is found by the name of its language. Where this can't tell, the block is
// still the document if nothing after it says which document this is. The section
// that provenance-stamp.mjs adds doesn't count.
function documentInCode(source, lines) {
  const first = lines.findIndex(({ kind }) => kind && kind !== 'comment');
  const [opens, fence, isMarkdown] = /^(`+|~+) *(markdown|md)?$/i.exec(lines[first]?.opens.trimEnd()) ?? [];
  if (!opens) return null;
  const texts = source.split('<!-- arckit-provenance:start -->', 1)[0].trimEnd().split('\n').slice(first + 1);

  let inside = ''; // the mark of the code in the block that the line is in
  const itsEnd = texts.findIndex((line) => {
    const text = line.trim();
    const [, ticks, tildes] = FENCE_RE.exec(text) ?? [];
    const mark = ticks ?? tildes ?? '';
    if (mark === text && mark.startsWith(fence) && inside[0] !== fence[0]) return true; // also after a lone mark of the other kind
    if (!inside || (mark === text && mark.startsWith(inside))) inside = inside ? '' : mark;
    return false;
  });
  const last = texts.length - 1;
  const end = lines.findIndex(({ closes }, i) => closes && i > first) - first - 1; // in Markdown
  const saysWhich = (text) => CONTROL_RE.test(text);
  const isDocument = end < 0 || end >= last || itsEnd === last
    ? isMarkdown || texts.some(saysWhich)
    : texts.slice(0, end).some(saysWhich) && !lines.slice(first + end + 2, first + last + 2)
      .some(({ kind, level, written }) => level === 1 || (kind !== 'code' && kind !== 'comment' && saysWhich(written)));
  return isDocument ? texts.join('\n') : null;
}

let lastRead = {}; // its title and its details are read one after the other

/** The lines of a document, as readBlocks() gives them, without its front matter. */
export function documentLines(content) {
  if (lastRead.content !== content) {
    const source = withoutFrontmatter(content.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'));
    const lines = readBlocks(source);
    const inCode = documentInCode(source, lines);
    lastRead = { content, lines: inCode === null ? lines : readBlocks(withoutFrontmatter(inCode)) };
  }
  return lastRead.lines;
}

/**
 * The document's title: its first `# ` heading, in its first `maxLines` lines if
 * given. Titles are published, and a comment in HTML, front matter or code can
 * look like one.
 */
export function extractFirstHeading(content, maxLines) {
  for (const { level, written, text } of documentLines(content).slice(0, maxLines)) {
    const title = level === 1 && written[0] === '#' && /^#\s+(\S.*)/.exec(text);
    if (title) return title[1].trim();
  }
  return null;
}

export function extractDocTypeFromFilename(filename) {
  const match = basename(filename).match(/^ARC-\d{3}-(.+)-v\d+(?:\.\d+)?\.md$/);
  if (!match) return null;
  const rest = match[1];

  const compoundCodes = Object.keys(DOC_TYPES)
    .filter(code => code.includes('-'))
    .sort((a, b) => b.length - a.length);
  for (const code of compoundCodes) {
    if (rest === code || rest.startsWith(`${code}-`)) return code;
  }

  const strippedSequence = rest.replace(/-\d{3}$/, '');
  if (DOC_TYPES[strippedSequence]) return strippedSequence;
  if (DOC_TYPES[rest]) return rest;

  const firstSegment = rest.split('-')[0];
  if (MULTI_INSTANCE_TYPES.has(firstSegment) || DOC_TYPES[firstSegment]) return firstSegment;
  return strippedSequence || firstSegment || null;
}

export function extractArcMetadataFromPath(filePath) {
  const filename = basename(filePath);
  const match = filename.match(/^(ARC-(\d{3})-.+-v(\d+(?:\.\d+)?))\.md$/);
  if (!match) return null;

  const normalized = String(filePath).replaceAll('\\', sep);
  const parts = normalized.split(/[\\/]/);
  const projectsIndex = parts.lastIndexOf('projects');
  const project = projectsIndex >= 0 ? parts[projectsIndex + 1] : null;
  const docType = extractDocTypeFromFilename(filename);
  const meta = DOC_TYPES[docType] || null;

  return {
    documentId: match[1],
    projectNumber: match[2],
    version: match[3],
    docType,
    project,
    category: meta?.category || null,
    type: okfTypeForDocType(docType, meta),
    tags: okfTagsForDocType(docType, meta),
  };
}

export function buildOkfFieldsForArcArtifact({ filePath, content, resource, timestamp } = {}) {
  const arc = extractArcMetadataFromPath(filePath);
  if (!arc) return null;

  const title = extractFirstHeading(content || '') || arc.type;
  const fields = {
    type: arc.type,
    title,
    description: okfDescriptionForDocument({
      title,
      documentId: arc.documentId,
      category: arc.category,
    }),
    resource: resource || filePath,
    tags: arc.tags,
    timestamp: timestamp || new Date().toISOString(),
    arckit: {
      document_id: arc.documentId,
      doc_type: arc.docType,
      project: arc.project,
      category: arc.category,
      version: arc.version,
      source_path: resource || filePath,
    },
  };

  return fields;
}

