/**
 * Version 1 design-review records. Values come from named fields and tables;
 * wording in obligations, evidence and old reviews never proves completion.
 */
export const REVIEW_VERDICTS = Object.freeze([
  'APPROVED', 'APPROVED WITH CONDITIONS', 'REJECTED', 'PENDING', 'NEEDS HLD RE-REVIEW',
]);
const STATUSES = new Set(['OPEN', 'MET', 'NOT MET', 'CONTRADICTED']);
// A heading is hashes, then whitespace, as the legacy reader has it. A line
// such as "##99.9 uptime" or "##... and" is not a heading, so it can't end
// the conditions section and hide the rows after it; a heading written
// with no space ("###1.4") isn't found, so the record needs a manual check.
const HEADING = /^(#+)\s+(.*)$/;
const BREAK = /^(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/;
const ID = /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-\d+$/i;
const HLD_ID = /^ARC-\d+-HLDR(?:-\d+)?-v\d+(?:\.\d+)*$/i;
const text = s => s.replace(/\*\*/g, '').replace(/`/g, '').trim();
const placeholder = s => !s || /^\[[^\]]*\]$/.test(s) || /^[-\u2013\u2014\u2212]+$/.test(s);
// MET needs evidence someone could check. Once emphasis, brackets and trailing
// dots are set aside ("*TBD*", "(none)", "n.a."), these say there is none: a
// whole value such as "None" or "No", or one that starts by saying the work is
// unfinished ("Not yet", "In progress", "Pending sign-off"). Evidence that only
// starts with a negative ("No critical findings in pen test v2") is evidence.
const NO_EVIDENCE = /^(?:no|nil|none|nothing|unknown|n\/?a|n\.a|not applicable)$/i;
const UNFINISHED = /^(?:no evidence|no proof|none yet|nothing yet|not yet|not provided|not available|not started|not done|not complete(?:d)?|not met|not verified|not confirmed|in progress|work in progress|wip|outstanding|ongoing|awaiting|pending|to follow|to be|tbd|tbc|tba)\b/i;
const noEvidence = s => {
  const v = text(s).replace(/^[\s*_(]+|[\s*_).]+$/g, '');
  return placeholder(v) || /^[.\u2026]+$/.test(v) || /^\?+$/.test(v) || NO_EVIDENCE.test(v) || UNFINISHED.test(v);
};
export const normaliseConditionId = id => id.toUpperCase().replace(/-0*(\d+)$/, '-$1');

// Keep positions, but remove examples in fences and HTML comments. In a
// Document Control block, Status is metadata; a review outcome/decision is not.
export function reviewLines(content) {
  let fence = null, control = false, controlLevel = 0, tableEnded = false, table = false;
  return (content || '').replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '')
    .split('\n').map(line => {
      const t = line.trim();
      const f = t.match(/^(`{3,}|~{3,})(.*)$/);
      if (fence) {
        if (f && f[1][0] === fence[0] && f[1].length >= fence.length && !f[2].trim()) fence = null;
        return '';
      }
      if (f) { fence = f[1]; return ''; }
      const h = t.match(HEADING);
      if (h) {
        if (h[1].length <= controlLevel) control = false;
        if (/^(?:[\d.]+\s+)?Document Control\s*#*$/i.test(h[2])) {
          control = true; controlLevel = h[1].length; table = false; tableEnded = false;
        }
      }
      if (control) {
        if (t.startsWith('|')) table = true;
        else if (table) tableEnded = true;
        if (/^(?:[-*+]\s+)?\*\*Status(?::\*\*|\*\*\s*:)/i.test(t)
            && (!tableEnded || /^[-*+]\s/.test(t))) return '';
      }
      return line;
    });
}

function field(lines, name) {
  const re = new RegExp(`^\\s*\\*\\*${name}(?::\\*\\*|\\*\\*\\s*:)\\s*(.*)$`, 'i');
  return lines.flatMap(l => { const m = l.match(re); return m ? [text(m[1])] : []; });
}

function section(lines, title, errors, required = true) {
  const starts = lines.flatMap((line, i) => {
    const h = line.trim().match(HEADING);
    return h && h[2].replace(/^[\d.]+\s+/, '').replace(/\s+#+$/, '').toLowerCase() === title.toLowerCase()
      ? [{ i, level: h[1].length }] : [];
  });
  if (starts.length !== 1) {
    if (required || starts.length) errors.push(`Expected one ${title} section`);
    return [];
  }
  const { i, level } = starts[0];
  let end = i + 1;
  for (; end < lines.length; end++) {
    const t = lines[end].trim(), h = t.match(HEADING);
    if ((h && h[1].length <= level) || BREAK.test(t)) break;
  }
  // A thematic break ends the section, but anything after it before the next
  // heading at this level or higher would be dropped unseen ("---" between two
  // table rows), so that is an error rather than the end of the record.
  if (end < lines.length && BREAK.test(lines[end].trim())) {
    for (let k = end + 1; k < lines.length; k++) {
      const t = lines[k].trim(), h = t.match(HEADING);
      if (h && h[1].length <= level) break;
      if (t && !BREAK.test(t)) { errors.push(`${title}: content after a thematic break inside the section`); break; }
    }
  }
  return lines.slice(i + 1, end).map(l => l.trim()).filter(Boolean);
}

// GFM pipes must be escaped even inside inline code. Preserve escaped pipes
// in wording rather than shifting a status into another column.
function cells(line) {
  const out = []; let cell = '';
  for (let i = 1; i < line.length - 1; i++) {
    if (line[i] === '\\' && i + 1 < line.length - 1 && /[\\|]/.test(line[i + 1])) cell += line[++i];
    else if (line[i] === '|') { out.push(cell.trim()); cell = ''; }
    else cell += line[i];
  }
  out.push(cell.trim());
  return out;
}

function table(lines, columns, errors, label) {
  if (lines.length < 2 || lines.some(l => !/^\|.*\|$/.test(l))) {
    errors.push(`${label}: expected one table with ${columns.join(', ')} columns`); return [];
  }
  const header = cells(lines[0]).map(c => text(c).toLowerCase());
  if (header.length !== columns.length || new Set(header).size !== header.length || columns.some(c => !header.includes(c.toLowerCase()))) {
    errors.push(`${label}: unknown, missing or duplicate columns`); return [];
  }
  if (cells(lines[1]).length !== header.length || !cells(lines[1]).every(c => /^:?-{3,}:?$/.test(c))) {
    errors.push(`${label}: invalid table separator`); return [];
  }
  return lines.slice(2).flatMap(line => {
    const values = cells(line);
    if (values.length !== header.length) { errors.push(`${label}: a row has the wrong number of cells`); return []; }
    return [Object.fromEntries(header.map((h, i) => [h, values[i]]))];
  });
}

function rowsOf(rows, errors, label, verification = false) {
  const seen = new Set();
  return rows.map(row => {
    const id = text(row.id || ''), wording = row.condition?.trim() || '';
    const status = text(row[verification ? 'result' : 'status'] || '');
    const kind = verification ? 'BLOCKING' : text(row.kind || '');
    if (!ID.test(id)) errors.push(`${label}: invalid condition ID`);
    const key = normaliseConditionId(id);
    if (seen.has(key)) errors.push(`${label}: duplicate condition ID ${id}`);
    seen.add(key);
    if (placeholder(wording)) errors.push(`${label}: missing condition wording`);
    if (!STATUSES.has(status)) errors.push(`${label}: unknown or unfilled status for ${id}`);
    if (!['BLOCKING', 'ADVISORY'].includes(kind)) errors.push(`${label}: unknown or unfilled Kind for ${id}`);
    if (status === 'MET' && noEvidence(row.evidence || '')) errors.push(`${label}: MET needs recorded evidence for ${id}`);
    return { id, text: wording, kind, state: status === 'MET' ? 'met' : 'open' };
  });
}

// A repeated verdict is read only where the template repeats it: section 1.1
// (Overall Assessment), the Recommendation and the Final Decision. Elsewhere a
// principle's "**Status**: Compliant", "Outcome: the vendor agreed" or a
// ticked "Approved by CAB" is not a verdict.
const VERDICT_SECTION = /^(?:[\d.]+\s+)?(?:Overall Assessment|Recommendation|Final Decision)\s*#*$/i;
function verdictScope(lines) {
  let level = 0;
  return lines.map(line => {
    const h = line.trim().match(HEADING);
    if (h) {
      if (level && h[1].length <= level) level = 0;
      if (!level && VERDICT_SECTION.test(h[2].trim())) level = h[1].length;
    }
    return level > 0;
  });
}

function repeatedVerdicts(lines, verdict, errors) {
  const selected = [];
  const scope = verdictScope(lines);
  for (let i = 0; i < lines.length; i++) {
    if (!scope[i]) continue;
    const t = lines[i].trim();
    const labelled = t.match(/^(?:>\s*)?(?:[-*+]\s+)?\*\*(?:(?:Overall|Review|Final)\s+)?(?:Status|Verdict|Decision|Outcome)(?::\*\*|\*\*\s*:)\s*(.*)$/i);
    const tableRow = t.match(/^\|\s*\*{0,2}(?:Review\s+(?:Outcome|Verdict|Decision)|Overall\s+(?:Status|Verdict)|Verdict|Decision)\*{0,2}\s*\|\s*([^|]+)\|/i);
    const checked = t.match(/^[-*+]\s+\[[xX]\]\s+\*{0,2}([^:*]+)\*{0,2}(?::.*)?$/);
    const plain = t.match(/^(?:Verdict|Decision|Outcome)\s*:\s*(.*)$/i);
    const final = t.match(HEADING);
    if (final && /^(?:[\d.]+\s+)?Final Decision\s*#*$/i.test(final[2])) {
      const first = lines.slice(i + 1).find(l => l.trim());
      if (first && /^(?:APPROVED|REJECTED|PENDING|NEEDS)\b/i.test(text(first))) selected.push(text(first));
    }
    const option = checked && /^(?:APPROVED|REJECTED|PENDING|NEEDS)\b/i.test(text(checked[1])) ? checked[1] : null;
    const raw = labelled?.[1] ?? tableRow?.[1] ?? plain?.[1] ?? option;
    if (raw == null) continue;
    const value = text(raw);
    // Empty option lists are not decisions. Filled repeats use exact values,
    // or one checked option, rather than free-text approval-word detection.
    if (/^\[[^\]]*\|[^\]]*\]$/.test(value)) continue;
    const boxes = [...value.matchAll(/\[([ xX])\]/g)];
    if (boxes.length) {
      const ticked = boxes.flatMap((m, j) => m[1].toLowerCase() === 'x'
        ? [text(value.slice(m.index + m[0].length, boxes[j + 1]?.index ?? value.length).split('|')[0])] : []);
      if (!ticked.length) continue;
      if (ticked.length !== 1) errors.push('A repeated verdict selects more than one option');
      selected.push(...ticked);
    } else if (!(value.includes('|') && value.split('|').every(v => REVIEW_VERDICTS.includes(v.trim())))) selected.push(value);
  }
  for (const value of selected) {
    if (value !== verdict) errors.push('Repeated verdict is conflicting or is not an exact supported value');
  }
}

// Whether a review written before Review Record 1 lists anything in its
// conditions section ("Conditions for Approval", "Conditions", "Approval
// Conditions", "Blocking Conditions") other than a note that there are none.
// An older APPROVED review that does is checked by hand (#1222).
const LEGACY_CONDITIONS = /^(?:[\d.]+\s+)?(?:(?:Approval|Blocking)\s+)?Conditions\b/i;
// A line says there are no conditions only when the whole line says so
// ("None identified.", "No blocking conditions.", "N/A - no blocking issues"),
// so "None of the services may store PII outside the UK" is still a condition.
const NO_PHRASE = String.raw`(?:there\s+(?:are|were)\s+)?no\s+(?:(?:blocking|outstanding|open)\s+)?(?:conditions?|issues?)(?:\s+(?:were|are|have\s+been))?(?:\s+(?:set|recorded|identified|raised|required|attached))?`;
const NO_CONDITIONS = new RegExp(String.raw`^(?:(?:none|nil|n\/?a|not applicable)(?:\s+(?:identified|set|recorded|required|raised))?(?:\s*[\u2013\u2014:(-]+\s*${NO_PHRASE}\)?)?|${NO_PHRASE})$`, 'i');
// A group label is bold text ending in a colon, with no condition ID in it:
// "**MUST Address Before Detailed Design**:", or, as a bullet, only when it
// starts with a group word ("- **Blocking**:"). "- **BLOCKING-01: Define DR**"
// and "- **Define the DR strategy**" are conditions.
const LABEL = /^\*\*[^*]+(?::\*\*|\*\*\s*:)\s*$/;
const BULLET_LABEL = /^[-*+]\s+\*\*([^*]+)(?::\*\*|\*\*\s*:)\s*$/;
const GROUP_WORD = /^\s*(?:(?:must|should)(?:[\s-]+(?:address|be|have|haves|consider)\b|\s*$)|(?:blocking|advisory|advisories|optional|mandatory|required|recommendations?|non-blocking|conditions?|nice[\s-]to[\s-]have|informational)\b)/i;
const HAS_ID = /\b[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-\d+\b/i;
const isLabel = t => !HAS_ID.test(t) && (LABEL.test(t) || GROUP_WORD.test(t.match(BULLET_LABEL)?.[1] || '!'));
// A group of advice, as the older reader had it: a label or sub-heading that
// starts "SHOULD Address", Advisory, Optional, Nice to have, Recommendation or
// Informational, or says non-blocking. "Should be resolved before detailed
// design" isn't one. Its items, and ADVISORY-nn items anywhere, aren't conditions.
const ADVICE_GROUP = /^(?:#+\s*)?(?:[\d.]+\s+)?(?:[-*+]\s+)?(?:\*\*)?\s*(?:should(?:\s+(?:address|consider|have)\b|-have\b|\s*[:(*]|\s*$)|advisor(?:y|ies)\b|optional\b|nice[\s-]to[\s-]have\b|recommendations?\b|informational\b)|non-blocking/i;
const ADVICE_ID = /^\[?ADV(?:ISORY)?-\d+\b/i;
export function legacyConditionsListed(content) {
  const lines = reviewLines(content);
  const separator = l => /^\|?[\s:|-]+\|?$/.test((l || '').trim()) && (l || '').includes('-');
  for (let i = 0; i < lines.length; i++) {
    const h = lines[i].trim().match(HEADING);
    if (!h || !LEGACY_CONDITIONS.test(h[2].trim())) continue;
    let advice = false;
    for (let k = i + 1; k < lines.length; k++) {
      const t = lines[k].trim(), g = t.match(HEADING);
      if ((g && g[1].length <= h[1].length) || BREAK.test(t)) break;
      // A table's header row and separator list nothing; their rows do. A
      // sub-heading or a bold label ("**MUST Address Before Detailed Design**:")
      // lists nothing either, and starts a new group, which may be advice.
      if (!t || separator(t) || (t.startsWith('|') && separator(lines[k + 1]))) continue;
      if (g || isLabel(t)) { advice = ADVICE_GROUP.test(t); continue; }
      if (advice) continue;
      const item = t.startsWith('|') ? text(cells(t)[0] || '')
        : t.replace(/^(?:[-*+]|\d+[.)])\s+/, '').replace(/[*_`]/g, '').replace(/[\s.!;]+$/, '').trim().replace(/^\((.*)\)$/, '$1');
      if (ADVICE_ID.test(item)) continue;
      if (t.startsWith('|') || !NO_CONDITIONS.test(item)) return true;
    }
  }
  return false;
}

export function readReviewRecord(content, type) {
  const lines = reviewLines(content);
  const format = field(lines, 'Review Record'), verdicts = field(lines, 'Review Verdict');
  const errors = [];
  // A review with no Review Record line was written before this format; the
  // health check reads its verdict with the older reader (#1222).
  const record = { format: format[0] || null, verdict: verdicts[0] || null, legacy: format.length === 0, conditions: [], checked: null, checks: [], errors };
  if (format.length !== 1 || format[0] !== '1') errors.push('Missing, duplicate or unsupported Review Record version (expected 1); legacy reviews need a manual check');
  if (verdicts.length !== 1 || !REVIEW_VERDICTS.includes(verdicts[0])) errors.push('Missing, duplicate or unfilled Review Verdict');
  if (!format.length && !verdicts.length) return record;
  repeatedVerdicts(lines, record.verdict, errors);

  const own = section(lines, 'Conditions for Approval', errors);
  const disposition = field(own, 'Conditions Recorded');
  const data = own.filter(l => !/^\*\*Conditions Recorded(?::\*\*|\*\*\s*:)/i.test(l));
  if (field(lines, 'Conditions Recorded').length !== 1 || disposition.length !== 1 || !['LISTED', 'NONE'].includes(disposition[0])) errors.push('Conditions Recorded must be LISTED or NONE in one conditions section');
  if (disposition[0] === 'NONE') {
    if (data.length) errors.push('Conditions Recorded is NONE but the section contains other content');
  } else if (disposition[0] === 'LISTED') {
    record.conditions = rowsOf(table(data, ['ID', 'Kind', 'Condition', 'Status', 'Evidence'], errors, 'Conditions'), errors, 'Conditions');
    if (!record.conditions.length) errors.push('LISTED needs at least one condition');
  }
  if (record.verdict === 'APPROVED WITH CONDITIONS' && !record.conditions.some(c => c.kind === 'BLOCKING')) {
    errors.push('APPROVED WITH CONDITIONS needs recorded blocking conditions');
  }

  if (type === 'DLDR') {
    const verification = section(lines, 'HLD Condition Verification', errors);
    const checked = field(verification, 'HLD review checked');
    const data = verification.filter(l => !/^\*\*HLD review checked(?::\*\*|\*\*\s*:)/i.test(l));
    if (field(lines, 'HLD review checked').length !== 1 || checked.length !== 1 || (checked[0] !== 'NONE' && !HLD_ID.test(checked[0]))) errors.push('HLD review checked must name one exact HLD review ID or NONE');
    record.checked = checked.length === 1 && HLD_ID.test(checked[0]) ? checked[0].toUpperCase() : null;
    if (checked[0] === 'NONE') {
      if (data.length) errors.push('HLD review checked is NONE but verification rows are present');
    } else if (record.checked) {
      record.checks = data.length ? rowsOf(table(data, ['ID', 'Condition', 'Result', 'Evidence'], errors, 'HLD verification'), errors, 'HLD verification', true) : [];
    }
  }
  record.errors = [...new Set(errors)];
  return record;
}
