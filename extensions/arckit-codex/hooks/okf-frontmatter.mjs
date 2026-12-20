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
  [/^<(?:!--|\?|![a-z]|!\[CDATA\[)/i, 'comment'],
  [/^<(?:pre|script|style|textarea)(?=[ >]|$)/i, 'code', /<\/(?:pre|script|style|textarea)>/i],
  [/^<\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?=[ >]|\/>|$)/i, 'html'],
];
// Any other tag on a line of its own starts one too, except in a paragraph.
const TAG_LINE_RE = /^<(?:[a-z][a-z\d-]*(?: +[a-z_:][\w.:-]*(?: *= *(?:[^ "'=<>`]+|'[^']*'|"[^"]*"))?)* *\/?|\/[a-z][a-z\d-]* *)> *$/i;
// In a block of HTML, what stands in one of these is no text of the document.
const CODE_TAG_RE = /<(\/?)(pre|script|style|textarea|code|title|template)\b/g;

// The text with each tab as the spaces that take its place.
const untabbed = (text) => text.split('\t').reduce((out, part) => `${out}${' '.repeat(4 - out.length % 4)}${part}`);

// A table starts with a line if the one under it, in the same list or quotation and
// not indented as code is, has dashes in as many cells.
const DIVIDER_RE = /^(?:\| *)?:?-+:? *(?:\| *:?-+:? *)*(?:\| *)?$/;
const countCells = (row) => row.replace(/\\\|/g, '').trim().replace(/^\||\|$/g, '').split('|').length;
const startsTable = (names, divider) => divider?.margin < 4 && DIVIDER_RE.test(divider.inner) && countCells(divider.inner) === countCells(names.inner);

// A paragraph or a heading without the comments that end in it: any other "<!--"
// is only text, and so is one after a backslash or in code. A paragraph ends where
// a table starts. There, each row stands alone, and code ends with its cell.
function dropComments(lines, from) {
  let table = from;
  while (table < lines.length && !startsTable(lines[table], lines[table + 1])) table++;
  for (let to; from < lines.length; from = to) {
    const row = from >= table;
    to = row ? from + 1 : table;
    const text = lines.slice(from, to).map((line) => line.text).join('\n');
    if (!text.includes('<!--')) continue;

    // Where the runs of backticks stand, by length, and the pipes between cells, the last one first
    const runs = new Map();
    for (const { 0: { length }, index } of [...text.matchAll(/`+/g)].reverse()) {
      if (!runs.has(length)) runs.set(length, []);
      runs.get(length).push(index);
    }
    const pipes = row ? [...text.matchAll(/\\.|\|/g)].filter(([mark]) => mark === '|').map(({ index }) => index).reverse() : [];
    const following = (places, index) => {
      while (places?.at(-1) <= index) places.pop();
      return places?.at(-1) ?? Infinity;
    };
    const marks = /\\[\\`<]|`+|<!--/g;
    let kept = '', done = 0;
    for (let mark; (mark = marks.exec(text));) {
      const { 0: found, index } = mark;
      if (found[0] === '`') {
        const end = following(runs.get(found.length), index);
        if (end < following(pipes, index)) marks.lastIndex = end + found.length;
      } else if (found === '<!--') {
        const end = text.indexOf('-->', index + 2); // "<!-->" is a whole comment
        if (end < 0) break;
        kept += text.slice(done, index) + '\r'.repeat(text.slice(index, end).split('\n').length - 1);
        marks.lastIndex = done = end + 3;
      }
    }
    // The text after a comment over lines moves up, and so does what is `written`
    // there: each "\r", which no line has, stands for a line that the comment took.
    const shown = (kept + text.slice(done)).split('\n');
    for (let i = from, source = from; i < to; i++, source++) {
      const marked = shown[i - from] ?? '';
      lines[i].text = marked.replace(/\r/g, '');
      lines[i].written = lines[source]?.written ?? '';
      source += marked.length - lines[i].text.length;
    }
  }
}

// For each line of the source: its `kind` ('' if it's empty), the line as it's
// `written`, its `text` without comments, whether it's the `first` of its paragraph,
// and whether it's at the `top`, in no list or quotation. A heading has its `level`
// and `name` in the line with the "#" or under its words. Code has no text, except
// the indented kind: a review's verdict can be indented that far by mistake.
function readBlocks(source, inCode = false) {
  const lines = [];
  const around = []; // the quotations (null) and the list items that the line is in
  let depth;         // how many of them go on in this line
  let leaf = null;   // the block that the next line can be part of
  let awaited = '';  // the end mark of the comment that the line is in
  let line, at, next; // the line, how much of it is read, and where its next text is
  const texts = source.split('\n');
  const unclosed = new Set();

  const indent = () => {
    for (next = Math.max(next, at); line[next] === ' ';) next++;
    return next - at;
  };
  const add = (kind, text, first = false) => {
    const added = { kind, written: texts[lines.length], text, first, top: !around.length, level: 0, name: '', opens: '', closes: false };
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
    if (leaf?.kind === 'text' && leaf.marked) dropComments(lines, leaf.from);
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
      const end = html.indexOf(awaited, mark.index + 2);
      if (end < 0) {
        if (awaited === '>' && around.length) awaited = '';
        return kept;
      }
      opens.lastIndex = from = end + awaited.length;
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
    add(line.startsWith('<!--', next) ? 'comment' : 'html', text, inside.from === lines.length);
  };

  // An empty line ends a block of HTML, but not what a browser has open in it.
  const closesLater = (tag) => {
    for (let i = lines.length; !unclosed.has(tag) && i < texts.length; i++) {
      if (texts[i].toLowerCase().includes(`</${tag}`)) return true;
    }
    unclosed.add(tag);
    return false;
  };

  const read = (text) => {
    if (awaited === '>' && leaf && !/[^ \t]/.test(text)) awaited = ''; // an empty line ends this HTML, and a tag follows
    if (awaited) {
      if (!/[^ \t]/.test(text)) leaf = null; // the block of HTML around it ends here
      const end = text.indexOf(awaited);
      return void add('comment', end < 0 ? '' : uncommented(text.slice(end + awaited.length)));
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
      const ended = leaf.ends(text);
      add('code', '').closes = ended;
      if (ended) leaf = null;
      return;
    }
    if (leaf?.kind === 'html' && next < line.length) return void addHtml(text);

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
        start('heading', text).level = hashes[0].length;
        dropComments(lines, lines.length - 1);
        lines.at(-1).name = lines.at(-1).text.replace(/^[^#]*#+/, '');
        return;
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
        if (kind === 'comment') {
          const added = start(kind, '');
          added.text = uncommented(text); // which must know what is around it
          return;
        }
        if (end) {
          start(kind, '');
          if (!end.test(rest)) leaf = { kind, ends: (later) => end.test(later) };
          return;
        }
        if (kind) {
          close();
          around.length = depth;
          leaf = { kind, from: lines.length, ends: null, tag: '' };
          return void addHtml(text);
        }
      }
      if (inText && /^(?:=+|-+) *$/.test(rest)) {
        const { from, hasRows } = leaf;
        if (hasRows) return void start('rule', text); // rows are no heading, whatever is under them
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
      if (tag && closesLater(tag)) leaf = { kind: 'code', ends: (later) => later.toLowerCase().includes(`</${tag}`) };
      around.length = depth;
      return void add('', '');
    }
    if (leaf?.kind !== 'text') {
      if (next - at > 3) {
        leaf ??= { kind: 'indented', from: lines.length };
        return void add('code', line.slice(at));
      }
      close();
      leaf = { kind: 'text', from: lines.length };
    }
    leaf.hasRows ||= line[next] === '|';
    leaf.marked ||= text.includes('<!--');
    const added = add('text', text, leaf.from === lines.length);
    added.inner = line.slice(next); // without the marks of the lists and quotations around it
    added.margin = depth < around.length ? Infinity : next - at;
    if (text[0] === '|') added.top = true; // a table straight under a list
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
// text between them. Front matter is a YAML mapping, so its first line, blank
// ones and comments aside, has a key: a colon with a space or nothing after it,
// or one of YAML's own signs. A line that starts a Markdown list, quotation, bold
// text, code, link, picture or note, HTML, or a template's tag, is none of its
// keys. None of its lines starts with a "|", as a table's do.
const YAML_KEY_RE = /^(?!(?:[-+]|\d+[.)])\s|[*>`[]|__.*__|!(?:\[|!!)|<(?!<)|&#?\w+;|\{[{%:])(?:[{?&!]|.*:(?:\s|$))/;

function withoutFrontmatter(text) {
  const block = /^---[ \t]*\n(?:([\s\S]*?)\n)??(?:[ \t]*---|\.\.\.)[ \t]*(?:\n|$)/.exec(text);
  const first = block?.[1]?.split('\n').map((line) => line.trim()).find((line) => line && !line.startsWith('#'));
  return block && (first === undefined || YAML_KEY_RE.test(first)) && !/^\|/m.test(block[1]) ? text.slice(block[0].length) : text;
}

const MENTIONS_CONTROL_RE = /^(?:#{1,6}\s.*\bDocument (?:Control|Information)\b|\|[\s*]*Document ID\b)/i;

// A model can write a whole document as one block of code. That block is the
// document if it opens on the first line and nothing comes after it, or nothing
// that says what document this is. Markdown ends it at the first code inside it, so
// the mark at its own end can then look like the start of more. The section that
// provenance-stamp.mjs adds doesn't count.
function documentInCode(source, lines) {
  const first = lines.findIndex(({ kind }) => kind && kind !== 'comment');
  const [opens, fence, isMarkdown] = /^(`+|~+) *(markdown|md)? *$/i.exec(lines[first]?.opens) ?? [];
  if (!opens) return null;
  const texts = source.split('<!-- arckit-provenance:start -->', 1)[0].trimEnd().split('\n');
  const end = lines.findIndex(({ closes }, i) => closes && i > first);
  const hasControl = texts.slice(first + 1, end < 0 ? undefined : end).some((text) => MENTIONS_CONTROL_RE.test(text));
  const after = end < 0 ? [] : lines.slice(end + 1, texts.length).filter(({ kind }) => kind !== 'code' && kind !== 'comment').map(({ text }) => text);
  const isWhole = end < 0 || end >= texts.length - 1 ? isMarkdown || hasControl
    : hasControl && !after.some((text) => MENTIONS_CONTROL_RE.test(text))
      && (lines[texts.length - 1].opens.trim() === fence || !after.some((text) => /^#\s+\S/.test(text)));
  return isWhole ? texts.slice(first + 1).join('\n') : null;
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
  for (const { kind, written, text } of documentLines(content).slice(0, maxLines)) {
    const title = kind !== 'code' && kind !== 'comment' && /^#\s/.test(written) && /^#\s+(\S.*)/.exec(text);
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

