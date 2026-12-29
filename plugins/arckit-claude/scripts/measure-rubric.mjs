/**
 * Rubric scoring and scratch-file handling for the bundled calculators
 * gov-repo-measure.mjs and cloud-research-measure.mjs, and the one rubric
 * YAML reader every calculator uses (rubric-score.mjs reads its rubrics with
 * parseRubric too).
 *
 * A rubric is one of the YAML files in schemas/scoring-rubrics/. Only the
 * files a calculator names are read, never a path from its input, so the
 * input cannot change a weight or a band. parseRubric() reads the small
 * YAML subset those files use (block maps and lists, one-line flow maps and
 * lists, plain and quoted scalars, comments); anything else throws, and so
 * does a plain word or number PyYAML would read differently (yes, No, 010,
 * 0x1F, 12:30, a date), and
 * tests/plugin/test_measure_rubrics.py checks it against PyYAML for every
 * rubric the calculators read.
 *
 * scoreRubric() turns one record's facts into criterion scores, a weighted
 * total and the list of criteria that fell back to `when_missing`. It does
 * lookups, comparisons and arithmetic only; nothing here reads the clock,
 * the locale, the network or the environment.
 */
import { existsSync, lstatSync, readFileSync, realpathSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN = resolve(__dirname, '..');

// ── YAML subset ────────────────────────────────────────────────────────

function stripComment(line) {
  let quote = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '#' && (i === 0 || line[i - 1] === ' ')) return line.slice(0, i);
  }
  return line;
}

// Plain words PyYAML (YAML 1.1) reads as a boolean or null: refused, in any
// case, unless written exactly as true, false or null.
const YAML_11_WORDS = /^(?:y|n|yes|no|on|off|true|false|null)$/i;

function scalar(text) {
  const t = text.trim();
  if (t === '' || t === 'null' || t === '~') return null;
  if (t === 'true') return true;
  if (t === 'false') return false;
  // No leading zero: PyYAML reads 010 as octal 8.
  if (/^[-+]?(?:0|[1-9]\d*)$/.test(t)) return Number.parseInt(t, 10);
  if (/^[-+]?(?:0|[1-9]\d*)\.\d+$/.test(t)) return Number.parseFloat(t);
  if (t.length >= 2 && t[0] === '"' && t.at(-1) === '"') {
    // JSON's escapes are a subset of YAML's; anything else (a stray quote, a
    // YAML-only escape) fails to parse and is refused.
    try { return JSON.parse(t); } catch { throw new Error('unsupported YAML scalar'); }
  }
  if (t.length >= 2 && t[0] === "'" && t.at(-1) === "'") {
    // Inside single quotes a quote is written twice; a lone one ends the string early.
    if (!/^'(?:[^']|'')*'$/.test(t)) throw new Error('unsupported YAML scalar');
    return t.slice(1, -1).replace(/''/g, "'");
  }
  // A plain word must start with a letter or _, so nothing PyYAML would read
  // as a number, date, time or infinity is taken as a string here. It must not
  // hold ": " or end in ":", which PyYAML reads as a mapping or refuses.
  // Nor may it hold a quote, which would have stopped stripComment() removing
  // a trailing comment ("it's fine # note").
  if (!/^[A-Za-z_]/.test(t) || YAML_11_WORDS.test(t) || /:(?:\s|$)/.test(t) || /['"]/.test(t)) throw new Error('unsupported YAML scalar');
  return t;
}

/** A mapping key: a quoted string, or a plain word; never a number, boolean or null. */
function keyScalar(text) {
  const t = text.trim();
  const quoted = t.length >= 2 && (t[0] === '"' || t[0] === "'") && t.at(-1) === t[0];
  if (!quoted && (!/^[A-Za-z_]/.test(t) || YAML_11_WORDS.test(t))) throw new Error('unsupported YAML key');
  return scalar(t);
}

/** One-line flow collection: [a, b] or { k: v }, scalars inside. */
function flow(text) {
  let i = 0;
  const s = text.trim();
  const skip = () => { while (s[i] === ' ') i++; };
  const atom = (stops) => {
    skip();
    if (s[i] === '[' || s[i] === '{') return collection();
    const start = i;
    let quote = null;
    while (i < s.length) {
      const c = s[i];
      if (quote) { if (c === quote) quote = null; }
      else if (c === '"' || c === "'") quote = c;
      else if (stops.includes(c)) break;
      i++;
    }
    // [1, ], [1,,2] and [ , 1]: PyYAML drops the first and refuses the others.
    if (s.slice(start, i).trim() === '') throw new Error('empty YAML flow item');
    return scalar(s.slice(start, i));
  };
  const collection = () => {
    const open = s[i++];
    const close = open === '[' ? ']' : '}';
    const out = open === '[' ? [] : {};
    skip();
    if (s[i] === close) { i++; return out; }
    for (;;) {
      if (open === '[') out.push(atom(',]'));
      else {
        skip();
        if (s[i] === ',' || s[i] === close) throw new Error('empty YAML flow item');
        // The key ends at the first ": " before the item ends: {k:v} and
        // {a, b: 1} read differently in PyYAML, so they are refused.
        let colon = -1;
        let q = null;
        for (let j = i; j < s.length; j++) {
          const c = s[j];
          if (q) { if (c === q) q = null; continue; }
          if (c === '"' || c === "'") q = c;
          else if (c === ',' || c === '}' || c === '{' || c === '[' || c === ']') break;
          else if (c === ':' && s[j + 1] === ' ') { colon = j; break; }
        }
        if (colon === -1) throw new Error('bad YAML flow map');
        const key = keyScalar(s.slice(i, colon));
        i = colon + 1;
        if (Object.hasOwn(out, key)) throw new Error('duplicate YAML key');
        out[key] = atom(',}');
      }
      skip();
      if (s[i] === ',') { i++; continue; }
      if (s[i] === close) { i++; return out; }
      throw new Error('bad YAML flow collection');
    }
  };
  const value = collection();
  skip();
  if (i !== s.length) throw new Error('trailing text after YAML flow collection');
  return value;
}

const value = (text) => (/^\s*[[{]/.test(text) ? flow(text) : scalar(text));

export function parseRubric(text) {
  const lines = [];
  for (const raw of text.split(/\r?\n/)) {
    if (raw.includes('\t')) throw new Error('tab in YAML');
    const body = stripComment(raw).replace(/\s+$/, '');
    if (body.trim() === '') continue;
    lines.push({ indent: body.length - body.trimStart().length, text: body.trim() });
  }
  let i = 0;
  const isItem = (l) => l.text === '-' || l.text.startsWith('- ');
  const keyOf = (t) => {
    const m = /^("[^"]*"|'[^']*'|[^\s:][^:]*?)\s*:(?:\s+(.*))?$/.exec(t);
    if (!m) throw new Error('bad YAML mapping line');
    return [keyScalar(m[1]), m[2] ?? ''];
  };
  const block = (indent) => (isItem(lines[i]) ? seq(indent) : map(indent));
  // A key's value on the following lines: deeper lines, or a list at the key's own indent.
  const nested = (indent, sameIndentList) => {
    const next = lines[i];
    if (next && next.indent > indent) return block(next.indent);
    if (next && next.indent === indent && isItem(next) && sameIndentList) return seq(indent);
    return null;
  };
  function map(indent) {
    const out = {};
    while (i < lines.length && lines[i].indent === indent && !isItem(lines[i])) {
      const [key, rest] = keyOf(lines[i].text);
      if (Object.hasOwn(out, key)) throw new Error('duplicate YAML key');
      i++;
      out[key] = rest === '' ? nested(indent, true) : value(rest);
    }
    if (i < lines.length && lines[i].indent > indent) throw new Error('bad YAML indentation');
    return out;
  }
  function seq(indent) {
    const out = [];
    while (i < lines.length && lines[i].indent === indent && isItem(lines[i])) {
      const rest = lines[i].text === '-' ? '' : lines[i].text.slice(2).trimStart();
      if (rest === '') {
        i++;
        out.push(nested(indent, false));
      } else if (/^[[{"']/.test(rest) || !/^[^\s:][^:]*?:(\s|$)/.test(rest)) {
        i++;
        out.push(value(rest));
      } else {
        // "- name: x" opens a map whose keys line up with "name".
        const inner = indent + (lines[i].text.length - rest.length);
        lines[i] = { indent: inner, text: rest };
        out.push(map(inner));
      }
    }
    return out;
  }
  const doc = lines.length ? block(lines[0].indent) : null;
  if (i !== lines.length) throw new Error('bad YAML structure');
  return doc;
}

/** A shipped rubric, by name; the name must be one the caller allows. */
export function loadRubric(name, allowed) {
  if (!allowed.includes(name)) throw new Error('rubric not allowed');
  const rubric = parseRubric(readFileSync(resolve(PLUGIN, 'schemas', 'scoring-rubrics', `${name}.yaml`), 'utf8'));
  const total = Object.values(rubric.weights).reduce((a, b) => a + b, 0);
  if (Math.abs(total - 100) > 1e-9) throw new Error('rubric weights must sum to 100');
  for (const criterion of Object.keys(rubric.weights)) {
    if (!rubric.scoring[criterion]) throw new Error('weighted criterion has no scoring rule');
  }
  return rubric;
}

// ── Scoring ────────────────────────────────────────────────────────────

export const round = (n, places) => {
  const f = 10 ** places;
  return Math.round(n * f) / f;
};

/** Walk "evidence.has_tests" or "distinct_buckets_hit" through the record's facts. */
function lookup(facts, path) {
  let node = facts;
  for (const part of path.split('.')) {
    if (node === null || node === undefined || typeof node !== 'object') return undefined;
    node = Object.hasOwn(node, part) ? node[part] : undefined;
  }
  return node === null ? undefined : node;
}

/** The band whose `min` is the highest at or below the value; a value in a gap takes the lower band. */
export function band(bands, value) {
  const sorted = [...bands].sort((a, b) => b.min - a.min);
  const hit = sorted.find((b) => value >= b.min);
  return hit ? hit.score : sorted.at(-1).score;
}

/** Score one criterion (or component): { score, missing: [names], signals: [matched] }. */
function criterion(spec, facts, name) {
  const field = spec.computed_field ?? spec.field;
  const v = field === undefined ? undefined : lookup(facts, field);
  const fallback = () => {
    if (spec.when_missing === undefined) throw new Error('criterion has no when_missing');
    return { score: spec.when_missing, missing: [name], signals: [] };
  };
  switch (spec.method) {
    case 'band': {
      if (spec.archived_score !== undefined && lookup(facts, 'evidence.archived') === true) {
        return { score: spec.archived_score, missing: [], signals: ['archived'] };
      }
      return typeof v === 'number' ? { score: band(spec.bands, v), missing: [], signals: [] } : fallback();
    }
    case 'boolean_flag':
      return typeof v === 'boolean' ? { score: v ? spec.true_score : spec.false_score, missing: [], signals: [] } : fallback();
    case 'map':
      return v !== undefined && Object.hasOwn(spec.map, v) ? { score: spec.map[v], missing: [], signals: [] } : fallback();
    case 'set_non_empty': {
      if (!Array.isArray(v)) return fallback();
      const kept = v.filter((x) => !(spec.excluding ?? []).includes(x));
      return { score: kept.length ? spec.match_score : spec.miss_score, missing: [], signals: [] };
    }
    case 'signal_coverage': {
      if (!Array.isArray(v)) return applyFloor(spec, facts, fallback());
      const matched = spec.expected.filter((x) => v.includes(x));
      return applyFloor(spec, facts, { score: (matched.length / spec.expected.length) * spec.scale, missing: [], signals: matched });
    }
    case 'composite': {
      const weight = spec.components.reduce((a, c) => a + c.weight, 0);
      if (Math.abs(weight - 1) > 1e-9) throw new Error('component weights must sum to 1');
      let score = 0;
      const missing = [];
      const signals = [];
      for (const c of spec.components) {
        const r = criterion(c, facts, `${name}.${c.name}`);
        score += r.score * c.weight;
        missing.push(...r.missing);
        signals.push(...r.signals);
      }
      return { score, missing, signals };
    }
    default:
      throw new Error('unknown rubric method');
  }
}

/**
 * The compliance floor: with no compliance programme on record, the score is
 * capped. `capped` is true only when that lowered the score.
 */
function applyFloor(spec, facts, result) {
  const floor = spec.compliance_floor;
  if (!floor) return result;
  const programmes = lookup(facts, floor.field);
  const none = !Array.isArray(programmes) || programmes.every((p) => p === 'none-found');
  if (none && result.score > floor.none_found_cap) return { ...result, score: floor.none_found_cap, capped: true };
  return result;
}

/**
 * Every weighted criterion's score (0-100), its weighted share, the total
 * (0-100), and which criteria fell back to when_missing. Rounded to two
 * places for output; the total is the sum of the unrounded shares.
 */
export function scoreRubric(rubric, facts) {
  const scores = {};
  const weighted = {};
  const signals = {};
  const missing = [];
  let total = 0;
  let capped = false;
  for (const [name, weight] of Object.entries(rubric.weights)) {
    const r = criterion(rubric.scoring[name], facts, name);
    scores[name] = round(r.score, 2);
    weighted[name] = round((r.score * weight) / 100, 2);
    signals[name] = r.signals;
    missing.push(...r.missing);
    if (r.capped) capped = true;
    total += (r.score * weight) / 100;
  }
  return { scores, weighted, signals, missing, capped, total: round(total, 2) };
}

/** The label of the first band (highest min_score first) the value reaches. */
export function label(bands, value) {
  const hit = [...bands].sort((a, b) => b.min_score - a.min_score).find((b) => value >= b.min_score);
  return hit ? hit.label : null;
}

// ── Shared input checks and output helpers ─────────────────────────────

export const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const isNumber = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
export const fold = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();
export const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** GBP rates: EUR and USD only, as research-measure.mjs accepts. */
export function checkFx(fx, fail) {
  if (fx === undefined) return {};
  if (!isObject(fx)) {
    fail('/fx', 'must be an object');
    return {};
  }
  for (const [cur, rate] of Object.entries(fx)) {
    if (cur !== 'EUR' && cur !== 'USD') fail('/fx', 'only EUR and USD rates are accepted');
    else if (!isNumber(rate, 1e-6, 1000)) fail(`/fx/${cur}`, 'must be a positive number');
  }
  return fx;
}

export function dedupeErrors(errors) {
  const seen = new Set();
  return errors.filter((e) => {
    const k = `${e.path}\u0000${e.msg}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, 50);
}

// ── Scratch file and command line ──────────────────────────────────────

/** Whether a path is in a .arckit/tmp/ folder. */
function inArckitTmp(file) {
  const dir = dirname(resolve(file));
  return basename(dir) === 'tmp' && basename(dirname(dir)) === '.arckit';
}

/** Keep the scratch folder out of version control. */
function ignoreTmp(file) {
  if (!inArckitTmp(file)) return;
  const marker = resolve(dirname(resolve(file)), '.gitignore');
  try {
    if (!existsSync(marker)) writeFileSync(marker, '*\n');
  } catch {
    // Housekeeping only: a read-only folder doesn't stop the measurement.
  }
}

/** Delete the calculator's own input: a regular file named <prefix>-*.json in .arckit/tmp/. */
function clean(file, prefix) {
  let stat;
  try {
    stat = lstatSync(file);
  } catch {
    return { code: 0, output: { ok: true, removed: false } };
  }
  const name = new RegExp(`^${prefix}-[A-Za-z0-9-]{1,64}\\.json$`);
  if (!stat.isFile() || !name.test(basename(file)) || !inArckitTmp(file)) {
    return { code: 2, output: { ok: false, errors: [`--clean removes only .arckit/tmp/${prefix}-*.json`] } };
  }
  unlinkSync(file);
  return { code: 0, output: { ok: true, removed: true } };
}

/** Run a calculator: one input file in, { code, output } out. */
export function runCalculator(argv, prefix, measure) {
  const internal = { code: 3, output: { ok: false, errors: [`internal failure in ${prefix}.mjs`] } };
  const usage = { code: 2, output: { ok: false, errors: [`usage: ${prefix}.mjs [--clean] <input.json>`] } };
  if (argv[0] === '--clean') return argv.length === 2 ? clean(argv[1], prefix) : usage;
  if (argv.length !== 1) return usage;
  ignoreTmp(argv[0]);
  let input;
  try {
    input = JSON.parse(readFileSync(argv[0], 'utf8'));
  } catch {
    return { code: 2, output: { ok: false, errors: ['input file could not be read as JSON'] } };
  }
  try {
    const result = measure(input);
    return { code: result.ok ? 0 : 1, output: result };
  } catch {
    // Fixed text only: an error message could carry text from the evidence.
    return internal;
  }
}

export function isMainModule(url) {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(url));
  } catch {
    return false;
  }
}

/** Print the outcome and set the exit code. */
export function main(url, prefix, measure) {
  if (!isMainModule(url)) return;
  let outcome;
  try {
    outcome = runCalculator(process.argv.slice(2), prefix, measure);
  } catch {
    outcome = { code: 3, output: { ok: false, errors: [`internal failure in ${prefix}.mjs`] } };
  }
  process.stdout.write(`${JSON.stringify(outcome.output)}\n`);
  process.exitCode = outcome.code;
}
