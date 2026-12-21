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
// Which lines of a Markdown document are headings, text, code or comments, and the
// text that its readers see in each. The blocks are those of CommonMark
// (https://spec.commonmark.org) and of GitHub's tables, which the site's viewer has.
// What its HTML hides is a browser's to say (https://html.spec.whatwg.org/#tokenization):
// a comment, a script or a <template> that a paragraph opens can hide the rest of the
// document, and what only looks like the start of one, in an attribute, a link or
// code, starts nothing. So the reader gives a browser, in effect, what a viewer
// writes: the document's own HTML, and a tag for each of its blocks, links and
// pictures. Outside a tag, the words between them can't change what a browser does,
// because a viewer writes their "<", ">" and '"' as "&lt;", "&gt;" and "&quot;". In a
// tag that the document's HTML leaves open, they can: most viewers write an
// apostrophe as it is, which ends a value in apostrophes, and their own tags, for a
// web address or a box to tick, end a value in quotation marks, as the site's viewer
// does with the name it gives each heading and code. So where a viewer can write what
// ends the tag, the reader takes the rest of the document as hidden, from the tag's
// start, as a browser hides a tag that the document ends in.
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
// In a block of HTML, what stands in one of these is code to its writer, whatever a browser makes of it.
const CODE_TAG_RE = /<(\/?)(pre|code)\b/g;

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

// The elements whose text a browser doesn't show, and those whose text runs to their
// end tag with no HTML in it. A <template> holds elements, and shows none of them.
const HIDING_TAGS = new Set(['script', 'style', 'title', 'iframe', 'noembed', 'noframes', 'noscript', 'template']);
const TEXT_TAGS = new Set(['style', 'title', 'iframe', 'noembed', 'noframes', 'noscript', 'textarea', 'xmp']);
const COMMENT_END_RE = /--!?>/g;
// What a viewer writes, and the reader doesn't give a browser, that can end a value in
// apostrophes: an apostrophe, as it is or as an entity; or one in quotation marks: its
// own tags, for a link by reference, a web or email address, a box to tick or a
// footnote, and HTML that the reader takes as text. Outside a value, all but space can
// end a tag.
const ENDS_VALUE = { "'": /'|&(?:apos|#0*39|#[xX]0*27);/, '"': /[[@]|<[A-Za-z]|<!--|:\/\/|www\./i };
// In a script, what a browser looks for: before "<!--", after it, and in a <script> after that.
const SCRIPT_MARKS = [/<!--|<\/script[\t\n\f />]/gi, /-->|<\/script[\t\n\f />]|<script[\t\n\f />]/gi, /-->|<\/script[\t\n\f />]/gi];
const TAG_NAME_RE = /[^\t\n\f />]*/y;
const TAG_SPACE_RE = /[\t\n\f ]*/y;
const ATTRIBUTE_RE = /[^\t\n\f />=]*/y;
const UNQUOTED_RE = /[^\t\n\f >]*/y;
const textEnds = new Map();
const textEnd = (name) => {
  if (!textEnds.has(name)) textEnds.set(name, new RegExp(`</${name}[\\t\\n\\f />]`, 'gi'));
  return textEnds.get(name);
};

// Reads HTML as a browser does, a piece at a time, and keeps each stretch of the
// source that it doesn't show, as [from, to). A piece is HTML from the source, whose
// characters stand where `place` says, or a tag that a viewer writes, which stands at
// one place. A tag shows nothing either, but it stays in the text, as the source's
// own HTML does: graph-utils.mjs and the reviews read what is between them.
function browser() {
  const hidden = [];
  let from = -1; // where the stretch that is hidden now started
  let state = 'data', depth = 0, raw = '', escape = 0, tag = null;
  let place, after;

  const hides = () => depth > 0 || state === 'comment' || state === 'bogus' || state === 'script' || state === 'lost'
    || (state === 'raw' && HIDING_TAGS.has(raw)) || (state === 'tag' && tag.hides);
  const drops = () => state === 'tag' && !tag.hides && !depth;
  const hide = (start, end) => {
    if (end <= start || (from >= 0 && from <= start)) return;
    // What the reader can't follow is hidden from where it starts, which can be before the last stretch
    while (hidden.length && hidden.at(-1)[0] >= start) end = Math.max(end, hidden.pop()[1]);
    const last = hidden.at(-1);
    if (last && last[1] >= start) last[1] = Math.max(last[1], end);
    else hidden.push([start, end]);
  };
  const update = (at) => {
    if (hides()) {
      if (from < 0) from = at;
    } else if (from >= 0) {
      const start = from;
      from = -1;
      hide(start, at);
    }
  };
  const emit = (k) => {
    const { name, end } = tag;
    tag = null;
    state = 'data';
    if (end) {
      if (name === 'template' && depth) depth--;
    } else if (name === 'script') {
      state = 'script';
      escape = 0;
    } else if (TEXT_TAGS.has(name)) {
      state = 'raw';
      raw = name;
    } else if (name === 'plaintext') state = 'plain';
    else if (name === 'template') depth++;
    update(after(k));
    return k + 1;
  };
  const skip = (re, text, i) => {
    re.lastIndex = i;
    re.exec(text);
    return re.lastIndex;
  };
  // A tag, from where it has got to
  const readTag = (text, i) => {
    while (i < text.length) {
      const { phase } = tag;
      if (phase === 'name') {
        const end = skip(TAG_NAME_RE, text, i);
        tag.name += text.slice(i, end).toLowerCase();
        i = end;
        if (i < text.length) {
          tag.phase = 'before';
          if (HIDING_TAGS.has(tag.name)) {
            tag.hides = true;
            update(tag.at);
          }
        }
      } else if (phase === 'before' || phase === 'after') { // before or after an attribute's name
        i = skip(TAG_SPACE_RE, text, i);
        const c = text[i];
        if (c === '>') return emit(i);
        if (c === undefined) break;
        if (c === '/') {
          tag.phase = 'before';
          i++;
        } else if (c === '=' && phase === 'after') {
          tag.phase = 'value';
          i++;
        } else {
          if (c === '=') i++; // a name can start with one
          tag.phase = 'name=';
        }
      } else if (phase === 'name=') { // an attribute's name
        i = skip(ATTRIBUTE_RE, text, i);
        const c = text[i];
        if (c === '>') return emit(i);
        if (c === undefined) break;
        tag.phase = c === '=' ? 'value' : c === '/' ? 'before' : 'after';
        i++;
      } else if (phase === 'value') {
        i = skip(TAG_SPACE_RE, text, i);
        const c = text[i];
        if (c === '>') return emit(i);
        if (c === undefined) break;
        if (c === '"' || c === "'") {
          tag.phase = c;
          i++;
        } else tag.phase = 'unquoted';
      } else if (phase === '"' || phase === "'") {
        const end = text.indexOf(phase, i);
        if (end < 0) return text.length;
        tag.phase = 'quoted';
        i = end + 1;
      } else if (phase === 'unquoted') {
        i = skip(UNQUOTED_RE, text, i);
        if (text[i] === '>') return emit(i);
        if (i < text.length) {
          tag.phase = 'before';
          i++;
        }
      } else if (text[i] === '>') return emit(i); // after a quoted value
      else tag.phase = 'before';
    }
    return i;
  };
  const read = (text) => {
    for (let i = 0; i < text.length;) {
      if (state === 'data') {
        const lt = text.indexOf('<', i);
        if (lt < 0) return;
        const c = text[lt + 1] ?? '';
        if (text.startsWith('<!--', lt)) {
          const shortest = text[lt + 4] === '>' ? 5 : text.startsWith('->', lt + 4) ? 6 : 0; // "<!-->" and "<!--->"
          if (shortest) hide(place(lt), after(lt + shortest - 1));
          else {
            state = 'comment';
            update(place(lt));
          }
          i = lt + (shortest || 4);
        } else if (c === '/' && text[lt + 2] === '>') i = lt + 3;
        else if (c === '!' || c === '?' || (c === '/' && !/[A-Za-z]/.test(text[lt + 2] ?? ''))) {
          state = 'bogus'; // a comment to the first ">"
          update(place(lt));
          i = lt + 2;
        } else if (/[A-Za-z]/.test(text[c === '/' ? lt + 2 : lt + 1] ?? '')) {
          tag = { name: '', end: c === '/', phase: 'name', hides: false, at: place(lt) };
          state = 'tag';
          i = lt + (c === '/' ? 2 : 1);
        } else i = lt + 1;
      } else if (state === 'tag') i = readTag(text, i);
      else if (state === 'comment') {
        COMMENT_END_RE.lastIndex = i;
        if (!COMMENT_END_RE.exec(text)) return;
        i = COMMENT_END_RE.lastIndex;
        state = 'data';
        update(after(i - 1));
      } else if (state === 'bogus') {
        const end = text.indexOf('>', i);
        if (end < 0) return;
        i = end + 1;
        state = 'data';
        update(after(end));
      } else if (state === 'raw') {
        const ends = textEnd(raw);
        ends.lastIndex = i;
        const end = ends.exec(text);
        if (!end) return;
        tag = { name: raw, end: true, phase: 'before', hides: HIDING_TAGS.has(raw), at: place(end.index) };
        state = 'tag';
        update(tag.at);
        i = end.index + 2 + raw.length;
      } else if (state === 'script') {
        const marks = SCRIPT_MARKS[escape];
        marks.lastIndex = i;
        const mark = marks.exec(text);
        if (!mark) return;
        const found = mark[0].toLowerCase();
        if (found === '<!--') {
          escape = 1;
          i = mark.index + 2; // "<!-->" ends where it starts
        } else if (found === '-->') {
          escape = 0;
          i = mark.index + 3;
        } else if (found.startsWith('<script')) {
          escape = 2;
          i = mark.index + 7;
        } else if (escape === 2) {
          escape = 1;
          i = mark.index + 8;
        } else {
          tag = { name: 'script', end: true, phase: 'before', hides: true, at: place(mark.index) };
          state = 'tag';
          i = mark.index + 8;
        }
      } else return; // after <plaintext>, all of it is text, and after the reader loses a tag, all of it is hidden
    }
  };

  return {
    hidden,
    // Where the stretch that is hidden now started, or -1
    open: () => from,
    // Whether a tag that a viewer writes now would be one to a browser
    quiet: () => state === 'data' && depth === 0,
    // Where in a tag it is, if it's in one, where what a viewer writes can end it
    phase: () => (state === 'tag' ? tag.phase : ''),
    // Whether the end of the document would drop the tag that it is in
    drops,
    // What an empty line can change
    state: () => [state, depth, raw, escape, from, tag, tag?.phase],
    // What a viewer writes in a tag, and the reader doesn't give a browser, can end it
    // where the reader can't see: the rest is hidden, from the tag's start. Out of a
    // tag, it is hidden from `at`, where what the reader can't follow starts.
    lose(at) {
      if (from < 0) from = state === 'tag' ? tag.at : at;
      state = 'lost';
      tag = null;
    },
    raw(text, base) {
      place = (k) => base + k;
      after = (k) => base + k + 1;
      read(text);
    },
    spans(text, at) {
      place = at;
      after = (k) => at(k) + 1;
      read(text);
    },
    tag(text, at) {
      place = after = () => at;
      read(text);
    },
    // At the end of the document, a browser drops the tag that it is in
    end(at) {
      if (drops()) hide(tag.at, at);
      else if (from >= 0) {
        const start = from;
        from = -1;
        hide(start, at);
      }
    },
  };
}

// What CommonMark makes HTML of in the text of a paragraph, a heading or a cell, in
// the order that a viewer writes it: [from, to) of the text's own HTML, or a tag of
// its links and pictures, at a place. Code, an escaped "<" and a link's address and
// title are no HTML. Emphasis and code have tags too, which the browser isn't given:
// outside a tag they change nothing, and in one the reader loses it, as browser()
// says. Links by reference are left out.
const PUNCTUATION_RE = /[!-/:-@[-`{-~]/;
const INLINE_RE = /[\\`<[\]!]/g;
const AUTOLINK_RE = /<(?:[A-Za-z][A-Za-z0-9.+-]{1,31}:[^\x00-\x20<>]*|[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)>/y;

// Where a tag that CommonMark takes as HTML ends, if one starts at i
function tagEnd(s, i) {
  let j = i + 1;
  const closing = s[j] === '/';
  if (closing) j++;
  if (!/[A-Za-z]/.test(s[j] ?? '')) return -1;
  while (/[A-Za-z0-9-]/.test(s[j] ?? '')) j++;
  const space = () => { // spaces and tabs, and at most one line end
    const from = j;
    while (s[j] === ' ' || s[j] === '\t') j++;
    if (s[j] === '\n') for (j++; s[j] === ' ' || s[j] === '\t';) j++;
    return j > from;
  };
  while (!closing) {
    const before = j;
    if (!space() || !/[A-Za-z_:]/.test(s[j] ?? '')) {
      j = before;
      break;
    }
    while (/[\w.:-]/.test(s[j] ?? '')) j++;
    const named = j;
    space();
    if (s[j] !== '=') {
      j = named;
      continue;
    }
    j++;
    space();
    if (s[j] === '"' || s[j] === "'") {
      const end = s.indexOf(s[j], j + 1);
      if (end < 0) return -1;
      j = end + 1;
    } else {
      const from = j;
      while (j < s.length && !/[ \t\n\r"'=<>`]/.test(s[j])) j++;
      if (j === from) return -1;
    }
  }
  space();
  if (!closing && s[j] === '/') j++;
  return s[j] === '>' ? j + 1 : -1;
}

// Where an inline link's address and title end, if they start at i, with "("
function linkTail(s, i) {
  let j = i + 1;
  const space = () => {
    const from = j;
    while (s[j] === ' ' || s[j] === '\t') j++;
    if (s[j] === '\n') for (j++; s[j] === ' ' || s[j] === '\t';) j++;
    return j > from;
  };
  space();
  if (s[j] === ')') return { end: j + 1, title: false };
  if (s[j] === '<') {
    for (j++; s[j] !== '>'; j++) {
      if (j >= s.length || s[j] === '<' || s[j] === '\n') return null;
      if (s[j] === '\\' && PUNCTUATION_RE.test(s[j + 1] ?? '')) j++;
    }
    j++;
  } else {
    const from = j;
    let open = 0; // the brackets in it that no ")" has closed yet
    for (; j < s.length && s[j] > ' ' && s[j] !== '\x7f'; j++) {
      if (s[j] === '\\' && PUNCTUATION_RE.test(s[j + 1] ?? '')) j++;
      else if (s[j] === '(' && ++open > 32) return null;
      else if (s[j] === ')') {
        if (!open) break;
        open--;
      }
    }
    if (j === from || open) return null;
  }
  let title = false;
  if (space() && '"\'('.includes(s[j] ?? 'x')) {
    const close = s[j] === '(' ? ')' : s[j];
    for (j++; s[j] !== close; j++) {
      if (j >= s.length || (close === ')' && s[j] === '(')) return null;
      if (s[j] === '\\' && PUNCTUATION_RE.test(s[j + 1] ?? '')) j++;
    }
    j++;
    title = true;
    space();
  }
  return s[j] === ')' ? { end: j + 1, title } : null;
}

function inlineHtml(s) {
  const events = [];
  const openers = []; // the "[" and "![" that a "]" can close
  const runs = new Map(); // where each run of backticks of a length starts, and how far they're read
  for (const { 0: { length }, index } of s.matchAll(/`+/g)) {
    if (!runs.has(length)) runs.set(length, { at: [], next: 0 });
    runs.get(length).at.push(index);
  }
  const ends = new Map(); // where each end mark is next
  const nextOf = (mark, from) => {
    let at = ends.get(mark);
    if (at === undefined || (at >= 0 && at < from)) ends.set(mark, at = s.indexOf(mark, from));
    return at;
  };
  // Where HTML that starts at i ends, or -1
  const htmlEnd = (i) => {
    if (s[i + 1] === '!') {
      if (s.startsWith('<!--', i)) {
        if (s[i + 4] === '>') return i + 5;
        if (s.startsWith('->', i + 4)) return i + 6;
        const end = nextOf('-->', i + 4);
        return end < 0 ? -1 : end + 3;
      }
      if (s.startsWith('<![CDATA[', i)) {
        const end = nextOf(']]>', i + 9);
        return end < 0 ? -1 : end + 3;
      }
      if (!/[A-Za-z]/.test(s[i + 2] ?? '')) return -1;
      const end = nextOf('>', i + 3);
      return end < 0 ? -1 : end + 1;
    }
    if (s[i + 1] === '?') {
      const end = nextOf('?>', i + 2);
      return end < 0 ? -1 : end + 2;
    }
    return tagEnd(s, i);
  };

  for (let i = 0; ;) {
    INLINE_RE.lastIndex = i;
    const mark = INLINE_RE.exec(s);
    if (!mark) break;
    i = mark.index;
    const c = s[i];
    if (c === '\\') i += PUNCTUATION_RE.test(s[i + 1] ?? '') ? 2 : 1;
    else if (c === '`') {
      let j = i;
      while (s[j] === '`') j++;
      const run = runs.get(j - i);
      while (run && run.next < run.at.length && run.at[run.next] < j) run.next++;
      i = run && run.next < run.at.length ? run.at[run.next] + (j - i) : j;
    } else if (c === '<') {
      AUTOLINK_RE.lastIndex = i;
      if (AUTOLINK_RE.exec(s)) {
        events.push({ tag: '<a href="x">', at: i });
        events.push({ tag: '</a>', at: AUTOLINK_RE.lastIndex - 1 });
        i = AUTOLINK_RE.lastIndex;
        continue;
      }
      const end = htmlEnd(i);
      if (end < 0) i++;
      else {
        events.push({ from: i, to: end });
        i = end;
      }
    } else if (c === '!') {
      if (s[i + 1] === '[') openers.push({ at: i, image: true, event: events.length, active: true });
      i += s[i + 1] === '[' ? 2 : 1;
    } else if (c === '[') {
      openers.push({ at: i, image: false, event: events.length, active: true });
      i++;
    } else { // "]"
      const opener = openers.pop();
      const tail = opener?.active && s[i + 1] === '(' ? linkTail(s, i + 1) : null;
      if (!tail) {
        i++;
        continue;
      }
      const title = tail.title ? ' title="x"' : '';
      if (opener.image) { // its words are its alt, which is no HTML
        events.length = opener.event;
        events.push({ tag: `<img src="x" alt="x"${title} />`, at: opener.at });
      } else {
        events.splice(opener.event, 0, { tag: `<a href="x"${title}>`, at: opener.at });
        events.push({ tag: '</a>', at: i });
        for (const each of openers) if (!each.image) each.active = false; // no link in a link
      }
      i = tail.end;
    }
  }
  return events;
}

// For each line of the source: its `kind` ('' if it's empty), the line as it's
// `written`, its `text` as a browser shows it, whether it's the `first` of its
// paragraph, table or block of HTML, and whether it's at the `top`, in no list or
// quotation. A heading has its `level` and `name` in the line with the "#" or under
// its words, and a table has the number of its `columns` in its first line. A line
// with nothing shown is a 'comment', and so is a heading or a row of a table that a
// browser reads as no tag. Code has no text, except the indented kind: a review's
// verdict can be indented that far by mistake. An empty line that changes nothing
// shares its record with the empty lines after it, so in `written`, and in a block
// of HTML in `text`, they have its spaces and not their own.
//
// For a `title`, the lines can stop at the first with one, if nothing after it can
// change that: what a browser shows of the line is known once the line is read, unless
// the browser is in a tag that the end of the document would drop. `stopped` then says
// that there are more.
function readBlocks(source, inCode = false, title = false) {
  const texts = source.split('\n');
  const starts = [];
  for (let i = 0, at = 0; i < texts.length; i++) {
    starts.push(at);
    at += texts[i].length + 1;
  }
  const ends = (i) => starts[i] + texts[i].length;
  const page = browser();
  const lines = [];
  const cut = [];          // the cells past a table's last column, which no viewer shows
  const groups = [];       // the lines of each paragraph or heading over a line, whose text runs on
  const tables = [];
  const coded = new Set(); // the lines that the writer means as code, after a block of HTML
  const around = [];       // the quotations (null) and the list items that the line is in
  const lists = [];        // the kind of list at each depth, while it goes on
  let depth;               // how many of them go on in this line
  let leaf = null;         // the block that the next line can be part of
  let overlay = null;      // code in HTML that goes on after an empty line, to its end tag
  let row = 0;             // the line being read
  let line, at, next;      // the line, how much of it is read, and where its next text is
  const lastEnds = new Map(); // the last line with the end of each tag
  let still = null;        // the record of an empty line that changed nothing, which the empty lines after it share

  const here = () => starts[row] ?? source.length;
  const indent = () => {
    for (next = Math.max(next, at); line[next] === ' ';) next++;
    return next - at;
  };
  // Where a column of the line is in the source: the first character at or after it
  const indexAt = (col) => {
    const text = texts[row];
    if (!text.includes('\t')) return starts[row] + Math.min(col, text.length);
    for (let k = 0, c = 0; k < text.length; k++) {
      if (c >= col) return starts[row] + k;
      c = text[k] === '\t' ? c + 4 - (c % 4) : c + 1;
    }
    return ends(row);
  };
  const add = (kind, first = false) => {
    const added = { kind, written: texts[row], text: '', first, top: !around.length, level: 0, name: '', columns: 0, opens: '', closes: false, start: indexAt(next) };
    lines.push(added);
    return added;
  };
  // Ends the lists and quotations from `keep` on
  const trim = (keep) => {
    while (around.length > keep) page.tag(around.pop() ? '</li>' : '</blockquote>', here());
  };
  const start = (kind) => {
    close();
    trim(depth);
    lists.length = depth;
    return add(kind);
  };
  // Text, code or a link's address, which a viewer writes and the browser isn't given:
  // in a tag, it can end the tag
  const unfed = (text, from = 0, to = text.length) => {
    const phase = page.phase();
    if (phase && (ENDS_VALUE[phase] ?? /\S/).test(text.slice(from, to))) page.lose();
  };
  // A heading, or code with no language: the site's viewer writes its tag with a value in
  // quotation marks, and other viewers with none, so in one they can end
  const named = () => {
    if (page.phase() === '"') page.lose();
  };
  // Text that starts with "[" can be a link's definition, which no viewer writes, or a
  // footnote, which GitHub writes at the end of the page. Its HTML and its tags change
  // nothing where the browser shows text before them and after each piece of HTML.
  // Anywhere else the reader can't tell what the browser is in, so it hides the rest.
  const defines = (from) => (source[lines[from].start] === '[' ? lines[from].start : -1);
  const unsure = (at) => {
    if (at >= 0 && !page.quiet()) page.lose(at);
  };
  // Gives the browser what a viewer writes for text that runs over lines: [start, end) in
  // each, and if it can be a definition, where that starts
  const feedText = (pieces, at = -1) => {
    const s = pieces.map(({ start, end }) => source.slice(start, end)).join('\n');
    const bases = []; // where each piece starts in s
    for (let k = 0, p = 0; k < pieces.length; k++) {
      bases.push(p);
      p += pieces[k].end - pieces[k].start + 1;
    }
    const sourceOf = (p) => {
      let low = 0, high = bases.length - 1;
      while (low < high) {
        const mid = (low + high + 1) >> 1;
        if (bases[mid] <= p) low = mid;
        else high = mid - 1;
      }
      return pieces[low].start + p - bases[low];
    };
    let p = 0; // how much of s is given
    for (const event of inlineHtml(s)) {
      unfed(s, p, event.tag ? event.at : event.from);
      if (event.tag) page.tag(event.tag, sourceOf(event.at));
      else page.spans(s.slice(event.from, event.to), (k) => sourceOf(event.from + k));
      unsure(at);
      p = event.tag ? event.at : event.to;
    }
    unfed(s, p);
  };
  const textOf = (from, to) => lines.slice(from, to).map(({ start }, k) => ({ start, end: ends(from + k) }));
  const closeParagraph = (from, to) => {
    if (from >= to) return;
    const at = defines(from);
    unsure(at);
    const inItem = Boolean(around.at(-1)); // as in a list with no empty line in it
    if (!inItem) page.tag('<p>', lines[from].start);
    feedText(textOf(from, to), at);
    if (!inItem) page.tag('</p>', ends(to - 1));
    groups.push({ from, to });
  };
  // The end of a block, which is where a viewer writes what was in it
  const close = () => {
    const was = leaf;
    leaf = null;
    if (was?.kind === 'text') closeParagraph(was.from, lines.length);
    if (was?.kind === 'table') page.tag(was.rows ? '</tbody></table>' : '</table>', here());
    if (was?.kind === 'code' && !was.raw) page.tag('</code></pre>', here());
    if (was?.kind === 'indented') {
      page.tag('</code></pre>', here());
      if (inCode) return;
      const code = lines.slice(was.from);
      const margin = code.reduce((least, { raw }) => (raw ? Math.min(least, raw.search(/[^ ]|$/)) : least), Infinity);
      const inside = readBlocks(code.map(({ raw = '' }) => raw.slice(margin)).join('\n'), true);
      code.forEach((each, i) => { each.reread = inside[i].text; });
    }
  };
  const closingFence = ([, ticks, tildes], margin = 3) => () => {
    const fence = ticks || tildes;
    let end = next;
    while (line[end] === fence[0]) end++;
    return next - at <= margin && end - next >= fence.length && /^ *$/.test(line.slice(end));
  };

  // A table's cells: [from, to) of each, between the "|" that aren't after a "\"
  const cellsOf = (from, to) => {
    const text = source.slice(from, to);
    let first = text.search(/\S|$/), last = text.length;
    while (last > first && /\s/.test(text[last - 1])) last--;
    const pipes = [...text.slice(0, last).matchAll(/\\?\|/g)].filter((m) => m[0] === '|' && m.index >= first).map((m) => m.index);
    if (pipes[0] === first) {
      first++;
      pipes.shift();
    }
    if (pipes.length && pipes.at(-1) === last - 1) {
      last--;
      pipes.pop();
    }
    const cells = [];
    for (const pipe of [...pipes, last]) {
      cells.push([from + first, from + pipe]);
      first = pipe + 1;
    }
    return cells;
  };
  // Gives the browser a row's cells, and says whether a browser reads each as one
  const feedCells = (from, to, cell) => {
    const { aligns, columns } = leaf;
    const cells = cellsOf(from, to);
    let quiet = true;
    for (let c = 0; c < columns; c++) {
      const [start, end] = cells[c] ?? [to, to];
      quiet &&= page.quiet();
      page.tag(aligns[c] ? `<${cell} align="x">` : `<${cell}>`, start);
      const words = source.slice(start, end);
      const inner = start + words.search(/\S|$/);
      const outer = start + words.trimEnd().length;
      if (inner < outer) feedText([{ start: inner, end: outer }]);
      page.tag(`</${cell}>`, end);
    }
    if (cells.length > columns) cut.push([cells[columns][0] - 1, cells.at(-1)[1]]); // no viewer shows these, nor the "|" before them
    return quiet;
  };
  const openTable = (names, divider) => {
    const header = row - 1;
    Object.assign(names, { first: true, columns: countCells(names.inner), kind: 'table' });
    divider.kind = 'table';
    const end = ends(header);
    const table = { header, last: row, broken: new Set() };
    tables.push(table);
    leaf = { kind: 'table', table, columns: names.columns, rows: 0 };
    leaf.aligns = cellsOf(divider.start, ends(row)).map(([from, to]) => source.slice(from, to).includes(':'));
    let quiet = page.quiet();
    page.tag('<table><thead>', names.start);
    quiet &&= page.quiet();
    page.tag('<tr>', names.start);
    quiet = feedCells(names.start, end, 'th') && quiet;
    page.tag('</tr></thead>', end);
    if (!quiet) table.whole = true;
  };
  const addRow = () => {
    const added = add('table');
    const { table } = leaf;
    if (!leaf.rows++) page.tag('<tbody>', added.start);
    let quiet = page.quiet();
    page.tag('<tr>', added.start);
    quiet = feedCells(added.start, ends(row), 'td') && quiet;
    page.tag('</tr>', ends(row));
    if (!quiet) table.broken.add(row);
    table.last = row;
  };
  const feedLine = () => {
    const from = indexAt(at);
    page.raw(`${source.slice(from, ends(row))}\n`, from);
  };
  // What a browser shows of a line so far, as if what it hides now went on to the end
  const shownNow = (from, to) => {
    const { hidden } = page;
    const cuts = [];
    for (let k = hidden.length - 1; k >= 0 && hidden[k][1] > from; k--) cuts.push(hidden[k]);
    cuts.reverse();
    if (page.open() >= 0) cuts.push([page.open(), Infinity]);
    let shown = '', p = from;
    for (const [start, end] of cuts) {
      if (start > p) shown += source.slice(p, Math.min(start, to));
      p = Math.max(p, end);
      if (p >= to) return shown;
    }
    return shown + source.slice(p, to);
  };

  const addHtml = () => {
    const inside = leaf;
    const added = add('html', inside.from === row);
    added.blank = next >= line.length;
    feedLine();
    if (inside.until && line.slice(at).includes(inside.until)) leaf = null; // its end mark ends it
    if (inside.ends) { // code in Markdown, in HTML, isn't code to a viewer, but it's meant as code
      if (inside.ends()) inside.ends = null;
      added.kind = 'code';
      return;
    }
    const fence = !inside.tag && FENCE_RE.exec(line.slice(next));
    if (fence) {
      inside.ends = closingFence(fence, Infinity);
      added.kind = 'code';
      return;
    }
    const isCode = Boolean(inside.tag);
    const text = isCode ? texts[row] : shownNow(starts[row], ends(row));
    for (const [, end, name] of text.toLowerCase().matchAll(CODE_TAG_RE)) {
      if (!end) inside.tag ||= name;
      else if (name === inside.tag) inside.tag = '';
    }
    if (isCode) added.kind = 'code';
  };

  // An empty line ends a block of HTML, but not the code that its writer has open in it.
  const closesLater = (tag) => {
    if (!lastEnds.has(tag)) lastEnds.set(tag, texts.map((text) => text.toLowerCase().includes(`</${tag}`)).lastIndexOf(true));
    return lastEnds.get(tag) > row;
  };

  const read = (text) => {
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
      trim(depth);
    }
    if (overlay) {
      if (depth < overlay.depth) overlay = null;
      else {
        coded.add(row);
        if (text.toLowerCase().includes(`</${overlay.tag}`)) overlay = null;
      }
    }
    if (leaf?.kind === 'code') {
      const { ends: ended, raw } = leaf;
      const code = add('code');
      code.closes = ended(text);
      if (raw) feedLine();
      else if (!code.closes) unfed(line, at);
      if (code.closes) close();
      return;
    }
    if (leaf?.kind === 'html' && (leaf.until || next < line.length)) return void addHtml();

    // The blocks that start in this line
    while (indent() < 4 && '>#`~<=-_*+0123456789'.includes(line[next] ?? ' ')) {
      const rest = line.slice(next);
      const inText = leaf?.kind === 'text' && depth === around.length;

      if (rest[0] === '>') {
        if (depth === DEEPEST) break;
        close();
        trim(depth);
        lists.length = depth++;
        page.tag('<blockquote>', indexAt(next));
        around.push(null);
        at = next + (rest[1] === ' ' ? 2 : 1);
        continue;
      }
      const hashes = /^#{1,6}(?= |$)/.exec(rest);
      if (hashes) {
        const heading = start('heading');
        let words = next + hashes[0].length;
        while (line[words] === ' ') words++;
        const from = indexAt(words);
        Object.assign(heading, { how: 'atx', swallowed: !page.quiet(), level: hashes[0].length });
        named();
        page.tag(`<h${heading.level}>`, from);
        feedText([{ start: from, end: ends(row) }]);
        page.tag(`</h${heading.level}>`, ends(row));
        return;
      }
      const fence = FENCE_RE.exec(rest);
      if (fence) {
        const code = start('code');
        Object.assign(code, { opens: rest, swallowed: !page.quiet() });
        const info = rest.slice((fence[1] ?? fence[2]).length);
        if (!info.trim()) named();
        page.tag(info.trim() ? '<pre><code class="language-x">' : '<pre><code>', code.start);
        unfed(info);
        leaf = { kind: 'code', ends: closingFence(fence) };
        return;
      }
      if (rest[0] === '<') {
        const [, kind, end] = HTML_BLOCKS.find(([begins]) => begins.test(rest))
          ?? (leaf?.kind !== 'text' && TAG_LINE_RE.test(rest) ? [, 'html'] : []);
        if (kind === 'code') {
          start(kind);
          feedLine();
          if (!end.test(rest)) leaf = { kind, ends: (later) => end.test(later), raw: true };
          return;
        }
        if (kind) {
          close();
          trim(depth);
          lists.length = depth;
          leaf = { kind, from: row, ends: null, tag: '', until: end, depth };
          return void addHtml();
        }
      }
      if (inText && /^(?:=+|-+) *$/.test(rest)) {
        const { from } = leaf;
        leaf = null; // its lines are the heading's words
        const level = rest[0] === '=' ? 1 : 2;
        const at = defines(from);
        unsure(at);
        const swallowed = !page.quiet();
        named();
        page.tag(`<h${level}>`, lines[from].start);
        feedText(textOf(from, row), at);
        page.tag(`</h${level}>`, ends(row - 1));
        groups.push({ from, to: row });
        const heading = start('heading');
        if (swallowed) return void (heading.kind = 'comment');
        for (const each of lines.slice(from, -1)) each.kind = 'heading';
        return void Object.assign(heading, { how: 'setext', level, words: from });
      }
      if (RULE_RE.test(rest)) {
        page.tag('<hr />', start('rule').start);
        return;
      }
      const item = ITEM_RE.exec(rest);
      const empty = item && /^ *$/.test(rest.slice(item[0].length));
      if (!item || depth === DEEPEST || (inText && (empty || Number(item[1] ?? 1) !== 1))) break;
      close();
      trim(depth);
      const mark = item[1] === undefined ? rest[0] : rest[item[0].length - 1];
      if (lists[depth] !== mark && Number(item[1] ?? 1) !== 1) page.tag('<ol start="x">', indexAt(next));
      lists.length = depth;
      lists.push(mark);
      page.tag('<li>', indexAt(next));
      const marked = next - at + item[0].length;
      at = next + item[0].length;
      const gap = indent();
      const width = empty || gap > 4 ? 1 : gap;
      depth++;
      around.push({ width: marked + width, empty });
      at += width;
    }

    if (next >= line.length) { // an empty line
      const tag = leaf?.kind === 'html' ? leaf.tag : '';
      const { depth: inside } = leaf ?? {};
      if (leaf?.kind !== 'indented') close();
      if (tag && closesLater(tag)) overlay = { tag, depth: inside };
      trim(depth);
      return void add('');
    }
    if (next - at > 3 && leaf?.kind !== 'text') {
      if (leaf?.kind === 'table') close();
      if (!leaf) {
        lists.length = depth;
        named();
        page.tag('<pre><code>', indexAt(at));
        leaf = { kind: 'indented', from: row };
      }
      unfed(line, at);
      add('code').raw = line.slice(at);
      return;
    }
    if (leaf?.kind === 'table') return void addRow();
    if (leaf?.kind !== 'text') {
      close();
      lists.length = depth;
      leaf = { kind: 'text', from: row };
    }
    const names = lines.at(-1);
    const added = add('text', leaf.from === row);
    added.inner = line.slice(next); // without the marks of the lists and quotations around it
    added.margin = depth < around.length ? Infinity : next - at;
    if (added.first || !startsTable(names, added)) return;
    closeParagraph(leaf.from, row - 1); // the paragraph above it
    openTable(names, added);
  };

  // What an empty line can change
  const snapshot = () => [around.length, leaf, leaf?.tag, leaf?.ends, overlay, ...page.state()];
  let looking = title; // for the first line with a title
  for (; row < texts.length; row++) {
    const text = texts[row];
    const empty = !/[^ \t]/.test(text);
    if (empty && still && row < texts.length - 1) {
      lines.push(still); // like the empty line before, it changes nothing
      continue;
    }
    const before = empty && snapshot();
    read(text);
    still = empty && snapshot().every((each, i) => each === before[i]) ? lines[row] : null;
    const each = lines[row];
    if (!looking || each.how !== 'atx' || each.level !== 1 || each.written[0] !== '#' || each.swallowed || coded.has(row)) continue;
    if (page.drops()) looking = false; // the end of the document can change its title
    else if (/^#\s+\S/.test(shownNow(starts[row], ends(row)))) {
      row++;
      break;
    }
  }
  const stopped = row < texts.length;
  close();
  trim(0);
  page.end(source.length);

  // What is hidden, with the cells past the last column
  const hidden = [];
  for (let a = 0, b = 0; a < page.hidden.length || b < cut.length;) {
    const next = b >= cut.length || (a < page.hidden.length && page.hidden[a][0] <= cut[b][0]) ? page.hidden[a++] : cut[b++];
    const last = hidden.at(-1);
    if (last && last[1] >= next[0]) last[1] = Math.max(last[1], next[1]);
    else hidden.push([...next]);
  }
  let k = 0; // the first stretch that doesn't end before what is asked for, which is never further back
  const shown = (from, to) => {
    while (k < hidden.length && hidden[k][1] <= from) k++;
    let text = '', p = from;
    for (let j = k; j < hidden.length && hidden[j][0] < to; j++) {
      if (hidden[j][0] > p) text += source.slice(p, hidden[j][0]);
      p = Math.max(p, hidden[j][1]);
    }
    return p < to ? text + source.slice(p, to) : text;
  };
  const isHidden = (p) => {
    while (k < hidden.length && hidden[k][1] <= p) k++;
    return k < hidden.length && hidden[k][0] <= p;
  };
  const hasText = (from, to) => /\S/.test(shown(from, to));

  // A paragraph's text runs on from line to line, as a comment in it does.
  for (const { from, to } of groups) {
    const shownLines = shown(starts[from], ends(to - 1)).split('\n');
    for (let i = from; i < to; i++) lines[i].text = shownLines[i - from] ?? '';
  }
  for (const { header, last, whole, broken } of tables) {
    for (let i = header; i <= last; i++) lines[i].broken = whole || coded.has(header) || broken.has(i);
  }
  k = 0;
  for (const [i, each] of lines.entries()) {
    if (each === lines[i - 1]) continue; // an empty line, as the one before it
    const end = ends(i);
    if (coded.has(i)) {
      Object.assign(each, { kind: 'code', text: '', level: 0, columns: 0 });
      continue;
    }
    const { kind } = each;
    if (kind === 'text') {
      if (!hasText(each.start, end)) each.kind = 'comment';
    } else if (kind === 'code') {
      if (each.raw !== undefined && !isHidden(each.start)) each.text = inCode ? each.raw : each.reread ?? '';
    } else if (kind === 'heading' && each.how === 'atx') {
      each.text = shown(starts[i], end);
      if (!each.swallowed) each.name = each.text.replace(/^[^#]*#+/, '');
      else Object.assign(each, { kind: hasText(each.start, end) ? 'text' : 'comment', first: true, level: 0 });
    } else if (kind === 'heading' && each.how === 'setext') {
      each.text = shown(starts[i], end);
      each.name = lines.slice(each.words, i).map(({ text }) => text).join(' ');
    } else if (kind === 'html') {
      each.text = shown(starts[i], end);
      if (each.blank ? isHidden(end) : !hasText(each.start, end)) each.kind = 'comment';
    } else if (kind === 'table') {
      each.text = shown(starts[i], end);
      if (each.broken) Object.assign(each, { kind: hasText(each.start, end) ? 'text' : 'comment', columns: 0 });
    } else if (kind === 'rule' || kind === 'comment') each.text = shown(starts[i], end);
  }
  if (stopped) lines.stopped = true;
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

// The block of code that the document can be in: its first line that shows anything
// opens one, with no language or Markdown's, where a browser reads code.
function wrapperOf(lines) {
  const first = lines.findIndex(({ kind }) => kind && kind !== 'comment');
  const [opens, fence, isMarkdown] = /^(`+|~+) *(markdown|md)?$/i.exec(lines[first]?.opens.trimEnd()) ?? [];
  return opens && !lines[first].swallowed ? { first, fence, isMarkdown } : null;
}

// A model can write a whole document as one block of code. That block is the
// document if it opens on the first line and ends on the last. Markdown ends it at
// the first mark of its own kind, which can be the end of some code inside it, so
// that one is found by the name of its language. Where this can't tell, the block is
// still the document if nothing after it says which document this is. The section
// that provenance-stamp.mjs adds doesn't count.
function documentInCode(source, lines) {
  const { first, fence, isMarkdown } = wrapperOf(lines) ?? {};
  if (!fence) return null;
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
let lastTitle = {}; // its lines up to its title, where the read for that stopped there

// The lines of a document without its front matter, or, for its `title`, those up to
// the first with one. A document that can be in a block of code is read whole for it.
function linesOf(content, title = false) {
  const source = withoutFrontmatter(content.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'));
  let lines = readBlocks(source, false, title);
  if (lines.stopped && wrapperOf(lines)) lines = readBlocks(source);
  const inCode = documentInCode(source, lines);
  return inCode === null ? lines : readBlocks(withoutFrontmatter(inCode), false, title);
}

/** The lines of a document, as readBlocks() gives them, without its front matter. */
export function documentLines(content) {
  if (lastRead.content !== content) lastRead = { content, lines: linesOf(content) };
  return lastRead.lines;
}

/**
 * The document's title: its first `# ` heading, in its first `maxLines` lines if
 * given. Titles are published, and a comment in HTML, front matter or code can
 * look like one.
 */
export function extractFirstHeading(content, maxLines) {
  if (lastRead.content !== content && lastTitle.content !== content) {
    const lines = linesOf(content, true);
    // A read that went to the end is the whole document's, which its details can use too
    if (lines.stopped) lastTitle = { content, lines };
    else lastRead = { content, lines };
  }
  const lines = lastRead.content === content ? lastRead.lines : lastTitle.lines;
  for (const { level, written, text } of maxLines === undefined ? lines : lines.slice(0, maxLines)) {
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

