/**
 * The condition reader for design reviews written before Review Record 1.
 *
 * Moved unchanged from graph-inject.mjs on main (0bb0fee89), where #1172 and
 * #1221 hardened it over many review rounds. /arckit:health uses it for one
 * question only: whether an older review whose verdict reads APPROVED still
 * lists blocking conditions, in which case it needs a manual check (#1222).
 * A review with a Review Record line is read by review-record.mjs instead.
 */

// A heading over a DLD review's check of the HLD review's conditions:
// "2.4 HLD Condition Verification" or "2.4 HLD Review Verification".
const HLD_CHECK_HEADING_RE = /^(?=.*\bHLD\b)(?=.*\b(?:conditions?|verification)\b)/i;
// The "**HLD review checked**:" line that starts that check.
const HLD_CHECKED_RE = /^[ \t]*\*\*HLD review checked(?::\*\*|\*\*[ \t]*:)[ \t]*(.+)$/im;

// A review's conditions are the items under its "Conditions for Approval"
// heading ("Conditions", "Approval Conditions" and "Blocking Conditions" too),
// down to the next heading of the same or a higher level ("### 1.5" or
// "###1.5") or a thematic break ("---", "***", "___", "* * *"),
// outside code blocks: a table's rows, or a list's top-level items (a
// sub-bullet is part of the item above it). A bullet holding only a bold label,
// or a label ending in ":" over indented items, is a sub-heading. Items under a
// sub-heading that starts "SHOULD", "Advisory", "Optional", "Recommendation"
// or "Informational", or says "non-blocking", and ADVISORY-nn items, are advice
// rather than conditions. Each condition is { id, text, state }. id is its
// COND-1 or BLOCKING-01: a bracketed ID or a known prefix (COND, CONDITION,
// CON, BLOCKING, BLK, C) in any case, any upper-case ID followed by ":" or a
// dash (SEC-01:, DR-01:, NFR-P-001:), or a cell in an ID column, so "AES-256
// encryption" or "TLS-1.3" isn't one. A requirement ID that leads a condition
// is its ID; one in another cell of a row isn't the row's ID. An item that
// starts by speaking of the conditions as a whole ("All conditions are checked
// at the DLD review") is a note. state is what the condition's own row or item records:
// 'met', 'open' or 'empty'.
const CONDITIONS_HEADING_RE = /^(#{2,4})[ \t]*(?:[\d.]+[ \t]+)?(?:(?:Approval|Blocking)[ \t]+)?Conditions\b/i;
// A heading: hashes, then whitespace. A heading with no space after the
// hashes ("###1.5 Recommendation") is #1183's item 15, tracked in #1222.
const HEADING_RE = /^(#+)\s/;
// A thematic break: three or more "-", "*" or "_", spaces between allowed, so
// "***", "___" and "* * *" end the section as "---" does (#1183). It is tested
// on the trimmed line, so an indented "---" ends it too, as it always has.
const THEMATIC_BREAK_RE = /^ {0,3}(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/;
// A review's lines, with Windows line endings read as "\n" (#1183).
const linesOf = content => (content || '').replace(/\r\n?/g, '\n').split('\n');
const ANY_ID = '[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-\\d+';
const KNOWN_ID = '(?:COND(?:ITION)?|CON|BLOCKING|BLK|ADVISORY|ADV|C)-\\d+';
const ID_SEP = '\\s*[:.\\u2013\\u2014-]?\\s*';
const ITEM_ID_RES = [
  new RegExp(`^\\*\\*\\s*\\[(${ANY_ID})\\]${ID_SEP}([^*]*?)\\s*\\*\\*\\s*:?\\s*`, 'i'),
  new RegExp(`^\\*\\*\\s*(${KNOWN_ID})(?![\\w.])${ID_SEP}([^*]*?)\\s*\\*\\*\\s*:?\\s*`, 'i'),
  new RegExp(`^\\[(${ANY_ID})\\]${ID_SEP}`, 'i'),
  new RegExp(`^(${KNOWN_ID})(?![\\w.])${ID_SEP}`, 'i'),
  new RegExp(`^\\*\\*\\s*(${ANY_ID})(?!\\.\\d|\\w)\\s*(?::\\s*\\*\\*|\\*\\*\\s*(?::|\\u2013|\\u2014|\\s-\\s))\\s*`),
  new RegExp(`^(${ANY_ID})(?!\\.\\d|\\w)(?:\\s*[:\\u2013\\u2014]|\\s+-\\s)\\s*`),
];
// An item that says there are no conditions isn't one: "None", "None
// identified.", "Nil", "N/A — no blocking issues", "No blocking conditions.".
// "None of the services may store PII outside the UK" is a condition.
const NO_CONDITION_RE = /^(?:(?:none|nil)\b(?!\s+of\b)|n\/a\b|not\s+applicable\b|no\s+(?:blocking\s+|outstanding\s+|open\s+|further\s+|other\s+|additional\s+)?(?:conditions?|issues?|items?|actions?|concerns?)\b)/i;
const NOTE_RE = /^(?:note|n\.b\.)\b|^(?:all|these|the\s+above|each\s+of\s+the|the\s+(?:following|listed))\s+conditions?\b/i;
// A bullet ending in ":" over indented items is a label only when it is three
// words or fewer, or up to six that start with a group word: "Blocking:",
// "Must address before DLD:", "Should be resolved before detailed design:".
// "Define the DR strategy, including:" and "Must provide a DR runbook
// covering:" are conditions with detail beneath them.
const LABEL_WORD_RE = /^(?:(?:must|should)(?:[\s-]+(?:address|be|have|haves)\b|$)|(?:blocking|advisory|advisories|optional|mandatory|required|recommendations?|non-blocking|conditions?)\b)/i;
const isShortLabel = t => {
  const words = stripMarkup(t).replace(/:$/, '').trim();
  const count = words.split(/\s+/).length;
  return count <= 3 || (count <= 6 && LABEL_WORD_RE.test(words));
};
const ID_HEADER_RE = /^(?:condition\s+)?(?:id|ref(?:erence)?|no\.?|#)$/i;
const ID_CELL_RE = new RegExp(`^\\[?(${ANY_ID})\\]?(?:\\s*\\([^)]*\\))?$`, 'i');
const STRONG_ID_CELL_RE = new RegExp(`^(?:\\[(${ANY_ID})\\]|(${KNOWN_ID}))(?:\\s*\\([^)]*\\))?$`, 'i');
const REQUIREMENT_ID_RE = /^(?:BR|FR|NFR|INT|DR)-/i;
// An advice group's label: the template's "SHOULD Address ...", or one that
// starts Advisory, Optional, Nice to have, Recommendation or Informational, or
// says non-blocking. "Should be resolved before detailed design" isn't one.
const ADVICE_SUBHEAD_RE = /^(?:#+\s*)?(?:[\d.]+\s+)?(?:[-*+]\s+)?(?:\*\*)?\s*(?:should(?:\s+(?:address|consider|have)\b|-have\b|\s*[:(*]|\s*$)|advisor(?:y|ies)\b|optional\b|nice[\s-]to[\s-]have\b|recommendations?\b|informational\b)|non-blocking/i;
const LEAD_MARK_RE = /^(?:✅|☑️?|✔️?|✓|❌|✗|✘|⚠️?)\s*/;
const TICK_CHAR_RE = /✅|☑|✔|✓/;
const CROSS_CHAR_RE = /❌|✗|✘|⚠/;
// A status column's whole header is one of these: "Required Resolution",
// "Expected Outcome" and "Resolved By" say what has to happen, not what has.
// A Resolution column is a status column only in a table with no Status,
// Result, Outcome or State column; beside one, it is evidence.
const STATUS_HEADER_RE = /^(?:(?:condition|resolution|verification|review|current|hld|dld)\s+)?(?:status|result|outcome|resolved\??|state)$/i;
const RESOLUTION_HEADER_RE = /^(?:condition\s+)?resolution$/i;

// A status cell says a condition is met when it starts with a tick or one of
// these words and says nothing open anywhere: "Resolved in v1.1; no
// outstanding actions" and "✅ MET" are met. It is open when it starts with a
// cross or an open word, gives a deadline ("Resolved by 2026-12-15", "Resolved
// by end of Q1"), answers no ("Resolved: No", "Addressed? No"), or says
// anything open later on ("Verified: not met", "Resolved – pending sign-off",
// "Met in part"). Any other wording, such as "Complete a DR runbook", isn't
// met. "by" is a deadline only before a date, a whole month name or a
// placeholder such as "[DATE]": "Fixed by release 2.1", "Addressed by 3
// controls", "Resolved by separating read and write paths", "Addressed by
// Martin Smith" and "Resolved by [ARC-001-ADR-005](...)" are met. A cell that
// says only that nothing is open ("No outstanding actions", "✅ No further
// action needed") is met. A cell that is empty, "-" or starts "N/A" says
// nothing.
const STATUS_TICK_RE = /^(?:✅|☑️?|✔️?|✓|\[[xX]\])[\s:\u2013\u2014-]*/;
// Accepted, approved and confirmed on their own usually mean the condition was
// agreed ("Accepted by vendor"), not met: they count only after a tick
// ("✅ Accepted") or beside a word that says it was met ("Confirmed met").
const STATUS_AGREED_RE = /^(?:accepted|approved|confirmed)\b/i;
const STATUS_DONE_WORD_RE = /\b(?:met|resolved|addressed|closed|complete|completed|satisfied|implemented|mitigated|fixed|done|cleared|discharged|verified|passed)\b/i;
const STATUS_MET_RE = /^(?:met|resolved|addressed|closed|complete(?!\s+(?:a|an|the|all|any|this|these|each)\b)|completed|satisfied|implemented|mitigated|fixed|done|cleared|discharged|verified|accepted|passed|approved|confirmed|yes)\b/i;
const STATUS_OPEN_RE = /^(?:❌|✗|✘|⚠)|^(?:not|no|never|\w+n['\u2019]t|un\w*|partial|partially|open|outstanding|pending|in\s+progress|overdue|blocked|contradicted|to\s+be|tbc|tbd|awaiting|deferred)\b|^yes\s*\/\s*no\b/i;
const MONTH = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b';
const STATUS_DEADLINE_RE = new RegExp(`^\\w+\\s+by\\s+(?:\\d{4}-\\d{1,2}(?:-\\d{1,2})?\\b|\\d{1,2}[/.]\\d{1,2}[/.]\\d{2,4}\\b|\\d{1,2}(?:st|nd|rd|th)?\\s+${MONTH}|\\[[a-z][a-z _/-]*\\](?!\\()|(?:the\\s+)?(?:end|start|beginning|close|middle)\\s+of\\b|q[1-4]\\b|${MONTH}|(?:mon|tues|wednes|thurs|fri|satur|sun)day\\b|tomorrow\\b|next\\s+(?:week|month|quarter|sprint|release|year)\\b|tbc\\b|tbd\\b)`, 'i');
const STATUS_NOTHING_OPEN_RE = /\b(?:no|nothing|none)\s+(?:further\s+|more\s+|other\s+)?(?:outstanding|open|remaining|pending)\b(?:\s+(?:actions?|issues?|items?|points?|work|conditions?))?|\b(?:no|nothing)\s+(?:further|more)\s+(?:actions?|work)\b(?:\s+(?:is\s+)?(?:needed|required))?/gi;
const STATUS_OPEN_LATER_RE = /❌|✗|✘|⚠|\bopen\b(?!-)|\bto\s+be\b|\bincomplete\b|\breopen\w*|\b(?:not|never|unresolved|unmet|unaddressed|outstanding|pending|partial|partially|partly|in\s+part|in\s+progress|overdue|blocked|contradicted|awaiting|deferred|tbc|tbd)\b|\b\w+n['\u2019]t\b|[:?]\s*no\b|\bno\.?$/i;

const stripMarkup = t => t.replace(/\*\*/g, '').replace(/`/g, '').trim();

function statusState(cell) {
  let t = stripMarkup(cell || '').replace(/^[\s:\u2013\u2014-]+/, '');
  if (!t || /^(?:n\/a|not\s+applicable)\b|^(?:-+|\u2014)$/i.test(t)) return 'empty';
  let ticked = false;
  while (STATUS_TICK_RE.test(t)) { ticked = true; t = t.replace(STATUS_TICK_RE, ''); }
  const said = t.replace(STATUS_NOTHING_OPEN_RE, ' ');
  const lead = said.replace(/^[\s,;.:\u2013\u2014-]+/, '');
  if (said !== t && !lead.replace(/[\s.]+/g, '')) return 'met';
  if (STATUS_OPEN_RE.test(lead) || STATUS_DEADLINE_RE.test(lead)) return 'open';
  if (STATUS_OPEN_LATER_RE.test(said)) return 'open';
  if (!ticked && STATUS_AGREED_RE.test(lead) && !STATUS_DONE_WORD_RE.test(lead)) return 'open';
  return ticked || STATUS_MET_RE.test(lead) ? 'met' : 'open';
}

// A row is met when every status cell that holds something says met, open when
// any of them doesn't, and empty when none holds anything.
function rowState(cells, statusCols) {
  const states = statusCols.map(i => statusState(cells[i])).filter(s => s !== 'empty');
  if (states.length === 0) return 'empty';
  return states.every(s => s === 'met') ? 'met' : 'open';
}

function statusColumns(names, idCol) {
  const pick = re => names.map((h, i) => (i !== idCol && re.test(h) ? i : -1)).filter(i => i >= 0);
  const status = pick(STATUS_HEADER_RE);
  return status.length > 0 ? status : pick(RESOLUTION_HEADER_RE);
}

// IDs compare without case or leading zeros: COND-01 is COND-1.
const normaliseId = id => id.toUpperCase().replace(/-0*(\d+)$/, '-$1');

// The condition ID a table row is about: the cell in its ID column, or else
// the first cell holding only a bracketed or known-prefix ID that isn't a
// requirement's, with or without a note such as "(HLD)" after it.
function rowConditionId(cells, names) {
  const col = names.findIndex(h => ID_HEADER_RE.test(h));
  if (col >= 0) {
    const id = stripMarkup(cells[col] || '').match(ID_CELL_RE)?.[1];
    if (id) return { id, col };
  }
  for (let i = 0; i < cells.length; i++) {
    const m = stripMarkup(cells[i]).match(STRONG_ID_CELL_RE);
    const id = m?.[1] || m?.[2];
    if (id && !REQUIREMENT_ID_RE.test(id)) return { id, col: i };
  }
  return null;
}

// A list item's ID and wording, and the ticks or crosses before or right
// after its ID. A bold label before the ID ("**Blocking** [BLOCKING-01]") is
// skipped; a bold ID ("**BLOCKING-01:**", "**COND-3 – DR test**:") is read.
function parseItem(raw) {
  let rest = raw.trim();
  let marks = '';
  const takeMarks = () => {
    for (let m = rest.match(LEAD_MARK_RE); m; m = rest.match(LEAD_MARK_RE)) {
      marks += m[0];
      rest = rest.slice(m[0].length);
    }
  };
  const takeId = () => {
    for (const re of ITEM_ID_RES) {
      const m = rest.match(re);
      if (m) {
        rest = [m[2], rest.slice(m[0].length)].map(x => (x || '').trim()).filter(Boolean).join(': ');
        return m[1];
      }
    }
    return null;
  };
  takeMarks();
  let id = takeId();
  if (!id) {
    const label = rest.match(/^\*\*[^*]+\*\*\s*:?\s*/);
    if (label) {
      const saved = [rest, marks];
      rest = rest.slice(label[0].length);
      takeMarks();
      id = takeId();
      if (!id) [rest, marks] = saved;
    }
  }
  if (id) takeMarks();
  return { id, text: rest, marks };
}

// Which lines sit inside a ``` or ~~~ code block, whose "#" comments aren't headings.
function fencedLines(lines) {
  let open = null;
  return lines.map(l => {
    const f = l.trim().match(/^(`{3,}|~{3,})/)?.[1];
    if (f && !open) { open = f; return true; }
    if (f && f[0] === open[0] && f.length >= open.length) { open = null; return true; }
    return open != null;
  });
}

// The [start, end) line range of the conditions section, or null.
function conditionsSection(lines) {
  const fenced = fencedLines(lines);
  const start = lines.findIndex((l, i) => !fenced[i] && CONDITIONS_HEADING_RE.test(l));
  if (start < 0) return null;
  const level = lines[start].match(/^#+/)[0].length;
  let end = start + 1;
  for (; end < lines.length; end++) {
    if (fenced[end]) continue;
    const h = lines[end].trim().match(HEADING_RE);
    if ((h && h[1].length <= level) || THEMATIC_BREAK_RE.test(lines[end].trim())) break;
  }
  return [start, end];
}

// The table rows and list items of lines[from, to), outside code blocks, each
// with heading (the last heading above it) and subhead (the last heading or
// sub-heading label): a table row as { cells, header, hldCheck }, header being
// its table's first row (a blank line ends a table); a list item as { text,
// ticked, nested }. An item is nested when it is indented further than the
// first item of its list. A paragraph line at the margin starts a sub-heading
// when it ends in ":" ("Also required before DLD:"), and otherwise ends the one
// above it, unless it comes between a label and the label's first item
// ("These items are advisory and do not block the DLD."). hldCheck marks a DLD
// review's check of the HLD review's conditions: rows under the "HLD review
// checked" line, down to a heading at or above the level of the "###" (or
// deeper) heading the line sits under, so a "#### Results" sub-heading inside
// 2.4 doesn't end it (under a "#" or "##" heading, or none, the next heading
// ends it), or under a heading naming the HLD and its conditions or their
// verification.
const LIST_ITEM_RE = /^(?:[-*+]|\d+[.)])\s+(.*)$/;
const indentOf = l => l.match(/^\s*/)[0].replace(/\t/g, '    ').length;

function markdownItems(lines, from, to) {
  const fenced = fencedLines(lines);
  const items = [];
  let header = null;
  let heading = '';
  let subhead = '';
  let listIndent = null;
  let inCheck = false;
  let level = 0;
  let checkLevel = 0;
  let labelled = false;
  for (let i = from; i < to; i++) {
    if (fenced[i]) continue;
    const raw = lines[i];
    const t = raw.trim();
    if (!t) { header = null; continue; }
    const indent = indentOf(raw);
    if (t.startsWith('|')) {
      listIndent = null;
      labelled = false;
      const cells = t.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      if (!header) { header = cells; continue; }
      if (cells.every(c => /^:?-*:?$/.test(c))) continue;
      items.push({ cells, header, heading, subhead, line: i, hldCheck: inCheck || HLD_CHECK_HEADING_RE.test(heading) });
      continue;
    }
    header = null;
    const h = t.match(HEADING_RE);
    if (h) {
      heading = subhead = t;
      level = h[1].length;
      listIndent = null;
      labelled = false;
      if (level <= checkLevel) inCheck = false;
      continue;
    }
    if (HLD_CHECKED_RE.test(raw)) { inCheck = true; checkLevel = level >= 3 ? level : 6; continue; }
    if (/^\*\*[^*]+\*\*\s*:?$/.test(t)) { subhead = t; listIndent = null; labelled = true; continue; }
    const m = t.match(LIST_ITEM_RE);
    if (!m) {
      if (indent === 0) {
        listIndent = null;
        if (/:(?:\*\*)?$/.test(t)) { subhead = t; labelled = true; } else if (!labelled) subhead = heading;
      }
      continue;
    }
    labelled = false;
    const body = m[1].trim();
    let next = i + 1;
    while (next < to && (fenced[next] || !lines[next].trim())) next++;
    const label = (/^\*\*[^*]+\*\*\s*:?$/.test(body) && !parseItem(body).id)
      || (/:(?:\*\*)?$/.test(body) && !parseItem(body).id && isShortLabel(body) && next < to
        && LIST_ITEM_RE.test(lines[next].trim()) && indentOf(lines[next]) > indent);
    if (label) { subhead = body; listIndent = null; labelled = true; continue; }
    const nested = listIndent != null && indent > listIndent;
    if (!nested) listIndent = indent;
    const box = body.match(/^\[([ xX])\]\s+/);
    items.push({
      text: box ? body.slice(box[0].length) : body,
      ticked: box?.[1].toLowerCase() === 'x',
      nested, heading, subhead,
    });
  }
  return items;
}

function extractConditions(content) {
  const lines = linesOf(content);
  const range = conditionsSection(lines);
  if (!range) return [];
  const out = [];
  for (const item of markdownItems(lines, range[0] + 1, range[1])) {
    if (ADVICE_SUBHEAD_RE.test(item.subhead)) continue;
    let id = null, text, state;
    if (item.cells) {
      const names = item.header.map(stripMarkup);
      const found = rowConditionId(item.cells, names);
      const statusCols = statusColumns(names, found?.col);
      let textCol = names.findIndex((h, i) => i !== found?.col && !statusCols.includes(i)
        && /condition|issue|item|requirement|description/i.test(h));
      if (textCol < 0) textCol = item.cells.findIndex((_, i) => i !== found?.col && !statusCols.includes(i));
      id = found?.id || null;
      text = stripMarkup(item.cells[textCol] || '');
      if (!id) {
        const parsed = parseItem(item.cells[textCol] || '');
        if (parsed.id) { id = parsed.id; text = stripMarkup(parsed.text); }
      }
      state = rowState(item.cells, statusCols);
    } else {
      if (item.nested) continue;
      const parsed = parseItem(item.text);
      id = parsed.id;
      text = stripMarkup(parsed.text);
      const ticked = item.ticked || /^~~.*~~$/.test(parsed.text)
        || (TICK_CHAR_RE.test(parsed.marks) && !CROSS_CHAR_RE.test(parsed.marks));
      state = ticked ? 'met' : CROSS_CHAR_RE.test(parsed.marks) ? 'open' : 'empty';
    }
    if (/^ADV(?:ISORY)?-/i.test(id || '')) continue;
    if (!text || NO_CONDITION_RE.test(text) || /^\[.*\]$/.test(text)) continue;
    if (!id && NOTE_RE.test(text)) continue;
    out.push({ id, text, state });
  }
  return out;
}

/** The blocking conditions an older review lists, as main's reader finds them. */
export function legacyBlockingConditions(content) {
  return extractConditions(content);
}
