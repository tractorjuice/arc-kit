#!/usr/bin/env node
/**
 * Score data sources, funding programmes or reusable repositories against
 * their command's scoring rubric, the same way every time.
 *
 * Usage: node rubric-score.mjs <input.json>
 *        node rubric-score.mjs --clean <input.json>
 *
 * Used by /arckit:datascout, /arckit:grants and /arckit:gov-reuse. Each one's
 * reader payloads are validated against its handoff schema; this script takes
 * the validated records, the orchestrator's project profile and the rubric's
 * name, reads the rubric YAML from schemas/scoring-rubrics/, and works out
 * every criterion score, bonus, weighted total, band, rank, duplicate and
 * matrix the command describes. The same input file gives the same output,
 * byte for byte: nothing here reads the clock, the locale, the network or the
 * environment. Days are counted from the input's as_of_date.
 *
 * The input file lives in the project's .arckit/tmp/, never under projects/.
 * A run there makes sure .arckit/tmp/.gitignore ignores the folder; --clean
 * deletes the input when the run is done. Those are the only files the script
 * touches, and --clean refuses anything but a regular file named
 * rubric-score-*.json in a .arckit/tmp/ folder.
 *
 * Every record is validated again here with validate-handoff.mjs's checker,
 * plus the schema's `format: date` fields, which that checker doesn't test,
 * so the scores only ever come from schema-valid, sanitised records however
 * the input file was put together. The script parses JSON, reads the rubric
 * and does arithmetic. It never runs, evaluates or follows anything in the
 * evidence, and its errors name input positions only, never input text.
 *
 * Input (unknown top-level and bucket keys are refused; the project profile's
 * other keys are ignored):
 *
 *   datascout:
 *   { "command": "datascout", "rubric": "uk-gov" | "generic",
 *     "buckets": [{ "category": "company", "source_type": "uk-gov",
 *                   "data_categories": ["company-registry"],  requirement.data_categories
 *                   "requirements": ["DR-001"],               IDs that map to the category
 *                   "sources": [ SourceRecord, ... ] }],
 *     "unmapped_requirements": ["DR-009"] }                   optional
 *
 *   grants:
 *   { "command": "grants", "rubric": "grants-uk-gov" | "grants-generic",
 *     "as_of_date": "2026-12-26",
 *     "project_profile": { "organisation_type", "sectors", "trl",
 *                          "budget_gbp_min", "budget_gbp_max" },
 *     "buckets": [{ "funder_category": "government-rd",
 *                   "programmes": [ ProgrammeRecord, ... ] }] }
 *
 *   gov-reuse:
 *   { "command": "gov-reuse", "rubric": "gov-reuse-uk-gov" | "gov-reuse-generic",
 *     "as_of_date": "2026-12-26",
 *     "project_profile": { "preferred_languages", "framework_hints",
 *                          "requires_permissive_licence" },
 *     "buckets": [{ "capability": "appointment booking",
 *                   "requirements": ["FR-001"],
 *                   "candidates": [ CandidateRecord, ... ],
 *                   "dependency_comparisons": [ DependencyComparison, ... ] }],
 *     "unmapped_requirements": ["NFR-009"] }                  optional
 *
 * Scoring rules. Each criterion's score is 0-100, from the rubric method named
 * for it; a rubric bonus adds to the criterion it names before weighting, all
 * of a criterion's bonuses together, then the score is clamped to the cap.
 * points = score x weight / 100; total_score = the sum, rounded half up.
 * Evidence a criterion needs but the record lacks is scored at the rubric's
 * when_missing (50 where none is given) and listed in that criterion's
 * `defaulted`, so a default is never mistaken for evidence. A component with
 * its own when_missing is defaulted alone; so is each part of
 * eligibility_composite and tech_alignment_composite, as the commands say.
 * Otherwise one missing field defaults the whole criterion.
 *
 * A profile list that is null (unstated) is treated as absent.
 *
 * Writers make one file per provider or repository, so the output says which
 * entry makes it: datascout gives each source `profile_slug` and sets
 * `spawn_profile` on the first entry with that slug; gov-reuse gives each
 * candidate `tech_note_slug` and sets `spawn_tech_note` on one listing of
 * each repository whose best strategy, across its capabilities, is Fork or
 * Library (the first listing with that strategy). Two providers or
 * repositories whose names give the same slug get distinct ones ("-2" on the
 * second). `strategy_summary` counts each repository once, at that best
 * strategy. `capability_summary` counts each capability once, at its best
 * strategy, so a repository that covers two capabilities counts for each:
 * the effort-saved estimate is built from it.
 *
 * Exit 0: the scores as JSON on stdout.
 * Exit 1: {ok:false, errors:[{path, msg, kind}]} for input that fails a check.
 *         kind "record": a reader record was refused; drop it, never edit it.
 *         kind "input": a field the orchestrator wrote.
 * Exit 2: {ok:false, errors:[...]} for bad usage or an unreadable file.
 * Exit 3: {ok:false, errors:[...]} for an internal failure, a broken rubric included.
 */
import { existsSync, lstatSync, readFileSync, realpathSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkHandoff } from './validate-handoff.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SCHEMAS = resolve(__dirname, '..', 'schemas');

// ── Rubric YAML ────────────────────────────────────────────────────────
//
// The rubrics are plugin data, not evidence, and use a small part of YAML:
// block maps and lists, one-line { key: value } maps, comments, plain words,
// integers (signed), decimals, null, true and false. Anything else is refused,
// so a rubric edit that needs more YAML fails loudly instead of being misread.
// tests/plugin/test_rubric_score_yaml.py checks this reader against PyYAML.

class RubricError extends Error {}

const PLAIN = /^[A-Za-z0-9_.+-]+$/;
const YAML_11_BOOLS = /^(?:y|n|yes|no|on|off)$/i;

function scalar(text, line) {
  if (text === 'null' || text === '~') return null;
  if (text === 'true') return true;
  if (text === 'false') return false;
  if (/^[+-]?(?:0|[1-9][0-9]*)$/.test(text)) return Number(text);
  if (/^[+-]?[0-9]+\.[0-9]+$/.test(text)) return Number(text);
  if (!PLAIN.test(text) || YAML_11_BOOLS.test(text)) throw new RubricError(`unsupported value on line ${line}`);
  return text;
}

function key(text, line) {
  if (!PLAIN.test(text) || YAML_11_BOOLS.test(text) || /^[+-]?[0-9]/.test(text)) throw new RubricError(`unsupported key on line ${line}`);
  return text;
}

function flowMap(text, line) {
  if (!text.endsWith('}')) throw new RubricError(`unclosed map on line ${line}`);
  const out = {};
  for (const part of text.slice(1, -1).split(',')) {
    const m = /^\s*([^:\s]+):\s+(\S+)\s*$/.exec(part);
    if (!m) throw new RubricError(`unsupported map on line ${line}`);
    const k = key(m[1], line);
    if (Object.hasOwn(out, k)) throw new RubricError(`duplicate key on line ${line}`);
    out[k] = scalar(m[2], line);
  }
  return out;
}

export function parseRubricYaml(text) {
  const lines = [];
  text.split('\n').forEach((raw, n) => {
    const line = raw.replace(/\r$/, '');
    if (/^\s*(?:#.*)?$/.test(line)) return;
    const lead = /^ */.exec(line)[0].length;
    if (line[lead] === '\t') throw new RubricError(`tab indent on line ${n + 1}`);
    if (/\s#/.test(line)) throw new RubricError(`trailing comment on line ${n + 1}`);
    lines.push({ indent: lead, text: line.slice(lead), n: n + 1 });
  });
  let i = 0;
  const block = (indent) => (lines[i].text.startsWith('- ') ? list(indent) : map(indent));
  function map(indent) {
    const out = {};
    while (i < lines.length && lines[i].indent === indent && !lines[i].text.startsWith('- ')) {
      const { text: t, n } = lines[i];
      const m = /^([^:\s]+):(?:\s+(.+))?$/.exec(t);
      if (!m) throw new RubricError(`unsupported line ${n}`);
      const k = key(m[1], n);
      if (Object.hasOwn(out, k)) throw new RubricError(`duplicate key on line ${n}`);
      i += 1;
      if (m[2] !== undefined) out[k] = m[2].startsWith('{') ? flowMap(m[2], n) : scalar(m[2], n);
      else if (i < lines.length && lines[i].indent > indent) out[k] = block(lines[i].indent);
      else out[k] = null;
    }
    if (i < lines.length && lines[i].indent > indent) throw new RubricError(`unexpected indent on line ${lines[i].n}`);
    return out;
  }
  function list(indent) {
    const out = [];
    while (i < lines.length && lines[i].indent === indent && lines[i].text.startsWith('- ')) {
      const { text: t, n } = lines[i];
      const rest = t.slice(2).trimStart();
      if (rest.startsWith('{')) {
        out.push(flowMap(rest, n));
        i += 1;
      } else {
        lines[i] = { indent: indent + (t.length - rest.length), text: rest, n };
        out.push(map(lines[i].indent));
      }
    }
    return out;
  }
  const doc = lines.length ? map(0) : {};
  if (i !== lines.length) throw new RubricError(`unexpected indent on line ${lines[i].n}`);
  return doc;
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** The rubric with its parent merged in: weights, criteria and bonuses. */
export function loadRubric(name, allowed) {
  if (!allowed.includes(name)) throw new RubricError('rubric not allowed');
  const raw = parseRubricYaml(readFileSync(resolve(SCHEMAS, 'scoring-rubrics', `${name}.yaml`), 'utf8'));
  if (raw.name !== name) throw new RubricError('rubric name does not match its file');
  let scoring = isObject(raw.scoring) ? raw.scoring : {};
  let weights = raw.weights;
  let top = raw;
  if (raw.inherits !== undefined) {
    const parent = loadRubric(raw.inherits, allowed);
    if (parent.inherits) throw new RubricError('a rubric may inherit one level only');
    scoring = { ...parent.scoring, ...scoring };
    weights = weights ?? parent.weights;
    top = { ...parent.top, ...raw };
  }
  if (!isObject(weights)) throw new RubricError('rubric has no weights');
  const sum = Object.values(weights).reduce((a, w) => a + w, 0);
  if (Object.values(weights).some((w) => !Number.isInteger(w) || w < 0) || sum !== 100) throw new RubricError('rubric weights must be whole numbers summing to 100');
  const bonuses = [];
  for (const [k, v] of [...Object.entries(top), ...Object.entries(scoring)]) {
    if (isObject(v) && typeof v.applies_to === 'string') {
      if (!Object.hasOwn(weights, v.applies_to) || !isObject(v.map)) throw new RubricError('bonus must name a weighted criterion and carry a map');
      if (!bonuses.some((b) => b.name === k)) bonuses.push({ name: k, ...v });
    }
  }
  for (const criterion of Object.keys(weights)) {
    if (!isObject(scoring[criterion]) || !METHODS[scoring[criterion].method]) throw new RubricError('rubric criterion has no supported method');
  }
  return { name, version: raw.version, inherits: raw.inherits ?? null, weights, scoring, bonuses, top };
}

// ── Arithmetic ─────────────────────────────────────────────────────────

/** Hundredths, rounded half up; the small nudge absorbs binary fractions like 0.1 + 0.2. */
const hundredths = (x) => Math.round(x * 100 + 1e-9);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const fold = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** Days since 1970-01-01 for a YYYY-MM-DD calendar day, or null. Integer arithmetic only. */
export function dayNumber(iso) {
  const m = typeof iso === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  if (!m) return null;
  let y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > (mo === 2 && leap(y) ? 29 : DAYS_IN_MONTH[mo - 1])) return null;
  if (mo <= 2) y -= 1;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (mo + (mo > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}

/** A field the rubric names: evidence.x, project_profile.x, requirement.x (the bucket), as_of_date, or a record field. */
function lookup(path, ctx) {
  if (typeof path !== 'string') throw new RubricError('rubric field must be a name');
  if (path === 'as_of_date') return ctx.asOf;
  const parts = path.split('.');
  if (parts.length === 1) return Object.hasOwn(ctx.record, path) ? ctx.record[path] : undefined;
  if (parts.length !== 2) throw new RubricError('unsupported rubric field');
  const base = { evidence: ctx.record.evidence, project_profile: ctx.profile, requirement: ctx.bucket }[parts[0]];
  if (base === undefined) throw new RubricError('unsupported rubric field');
  const v = Object.hasOwn(base, parts[1]) ? base[parts[1]] : undefined;
  return v === null ? undefined : v;
}

const fieldName = (path) => path.replace(/^(?:evidence|project_profile|requirement)\./, '');
const fromMap = (m, v) => (typeof v === 'string' && Object.hasOwn(m, v) && typeof m[v] === 'number' ? m[v] : undefined);

/** A score, or a default with the reason: the result every method returns. */
const scored = (score, defaulted = []) => ({ score, defaulted });
const defaulted = (spec, fallback, entries) => ({ score: spec.when_missing ?? fallback ?? 50, defaulted: entries });
const absent = (path) => ({ field: fieldName(path), reason: 'not evidenced' });
const noProject = (path) => ({ field: fieldName(path), reason: 'not in the project profile' });
const notInRubric = (path) => ({ field: fieldName(path), reason: 'value not in the rubric' });

function band(bands, v, lo = 'min', hi = 'max') {
  const b = bands.find((x) => v >= x[lo] && (x[hi] === null || v <= x[hi]));
  return b === undefined ? undefined : b.score ?? b.adjustment;
}

function jaccard(spec, ctx) {
  const a = lookup(spec.field, ctx);
  const b = lookup(spec.against, ctx);
  if (!Array.isArray(a)) return { missing: absent(spec.field) };
  if (!Array.isArray(b) || b.length === 0) return { missing: noProject(spec.against) };
  const left = new Set(a);
  const right = new Set(b);
  const both = [...left].filter((x) => right.has(x)).length;
  return { score: (both / new Set([...left, ...right]).size) * (spec.scale ?? 100) };
}

/** One component of a composite: { score } or { missing }. */
function component(c, ctx) {
  if (c.method === 'jaccard_overlap') return jaccard(c, ctx);
  if (c.method === 'range_contains') {
    const lo = lookup(c.field_min, ctx);
    const hi = lookup(c.field_max, ctx);
    const t = lookup(c.against, ctx);
    if (typeof t !== 'number') return { missing: noProject(c.against) };
    if (typeof lo !== 'number') return { missing: absent(c.field_min) };
    if (typeof hi !== 'number') return { missing: absent(c.field_max) };
    return { score: lo <= t && t <= hi ? c.match_score : c.miss_score };
  }
  const v = lookup(c.field, ctx);
  if (c.method === 'linear') return typeof v === 'number' ? { score: v * (c.scale ?? 1) } : { missing: absent(c.field) };
  if (c.method === 'band') {
    if (typeof v !== 'number') return { missing: absent(c.field) };
    const s = band(c.bands, v);
    return s === undefined ? { missing: notInRubric(c.field) } : { score: s };
  }
  if (Object.hasOwn(c, 'compatible_score')) {
    const prefs = lookup(c.against, ctx);
    if (typeof v !== 'string' || v === 'unknown') return { missing: absent(c.field) };
    if (!Array.isArray(prefs) || prefs.length === 0) return { missing: noProject(c.against) };
    if (prefs.includes(v)) return { score: c.match_score };
    const pairs = c.compatible ?? [];
    const near = pairs.some((p) => (p.a === v && prefs.includes(p.b)) || (p.b === v && prefs.includes(p.a)));
    return { score: near ? c.compatible_score : c.miss_score };
  }
  if (Object.hasOwn(c, 'any_value')) {
    const target = lookup(c.against, ctx);
    if (!Array.isArray(v)) return { missing: absent(c.field) };
    if (typeof target !== 'string') return { missing: noProject(c.against) };
    return { score: v.includes(target) || v.includes(c.any_value) ? c.match_score : c.miss_score };
  }
  if (Object.hasOwn(c, 'when_true') || Object.hasOwn(c, 'when_false')) {
    if (typeof v !== 'boolean') return { missing: absent(c.field) };
    const branch = v ? c.when_true : c.when_false;
    return isObject(branch) ? component(branch, ctx) : { score: branch };
  }
  if (isObject(c.map)) {
    if (v === undefined) return { missing: absent(c.field) };
    const s = fromMap(c.map, v);
    return s === undefined ? { missing: notInRubric(c.field) } : { score: s };
  }
  throw new RubricError('unsupported rubric component');
}

/** Components combined by their weights, or equally where none are given. */
function composite(spec, ctx, eachAlone) {
  const parts = spec.components;
  if (!Array.isArray(parts) || parts.length === 0) throw new RubricError('composite needs components');
  const weighted = parts.every((c) => typeof c.weight === 'number');
  if (weighted && Math.abs(parts.reduce((a, c) => a + c.weight, 0) - 1) > 1e-9) throw new RubricError('component weights must sum to 1');
  const found = [];
  let total = 0;
  for (const c of parts) {
    let r = component(c, ctx);
    if (r.missing) {
      const own = c.when_missing ?? (eachAlone ? spec.when_missing ?? 50 : undefined);
      if (own === undefined) return defaulted(spec, 50, [r.missing]);
      found.push(r.missing);
      r = { score: own };
    }
    total += r.score * (weighted ? c.weight : 1 / parts.length);
  }
  return scored(total, found);
}

const METHODS = {
  map: (spec, ctx) => {
    const v = lookup(spec.field, ctx);
    if (v === undefined) return defaulted(spec, 50, [absent(spec.field)]);
    const s = fromMap(spec.map, v);
    return s === undefined ? defaulted(spec, 50, [notInRubric(spec.field)]) : scored(s);
  },
  jaccard_overlap: (spec, ctx) => {
    const r = jaccard(spec, ctx);
    return r.missing ? defaulted(spec, 50, [r.missing]) : scored(r.score);
  },
  composite: (spec, ctx) => composite(spec, ctx, false),
  eligibility_composite: (spec, ctx) => composite(spec, ctx, true),
  tech_alignment_composite: (spec, ctx) => composite(spec, ctx, true),
  certifications_bonus: (spec, ctx) => {
    const list = lookup(spec.field, ctx);
    if (!Array.isArray(list)) return defaulted(spec, 50, [absent(spec.field)]);
    const add = [...new Set(list)].reduce((a, c) => a + (fromMap(spec.bonuses, c) ?? 0), 0);
    return scored(clamp(spec.base + add, 0, spec.cap ?? 100));
  },
  rate_limit_score: (spec, ctx) => {
    const v = lookup(spec.field, ctx);
    if (typeof v !== 'number') return defaulted(spec, 50, [absent(spec.field)]);
    const s = band(spec.bands, v);
    return s === undefined ? defaulted(spec, 50, [notInRubric(spec.field)]) : scored(s);
  },
  range_overlap: (spec, ctx) => {
    const [amin, amax] = [lookup(spec.field_min, ctx), lookup(spec.field_max, ctx)];
    const [pmin, pmax] = [lookup(spec.against_min, ctx), lookup(spec.against_max, ctx)];
    if (typeof pmin !== 'number' || typeof pmax !== 'number') return defaulted(spec, 50, [noProject(spec.against_min)]);
    const gone = [[spec.field_min, amin], [spec.field_max, amax]].filter(([, v]) => typeof v !== 'number').map(([p]) => absent(p));
    if (gone.length) return defaulted(spec, 50, gone);
    if (amin > amax) return defaulted(spec, 50, [{ field: fieldName(spec.field_min), reason: 'award range is inverted' }]);
    if (amin <= pmin && pmax <= amax) return scored(spec.full_overlap_score);
    if (amin <= pmax && pmin <= amax) return scored(spec.partial_overlap_score);
    return scored(spec.no_overlap_score);
  },
  status_with_deadline: (spec, ctx) => {
    const status = lookup(spec.field, ctx);
    const deadline = lookup(spec.deadline_field, ctx);
    if (status === undefined && deadline === undefined) return defaulted(spec, 50, [absent(spec.field), absent(spec.deadline_field)]);
    const notes = [];
    let base = fromMap(spec.map, status);
    if (base === undefined) {
      notes.push(status === undefined ? absent(spec.field) : notInRubric(spec.field));
      base = spec.when_missing ?? 50;
    }
    let adjustment = 0;
    const from = dayNumber(lookup(spec.against, ctx));
    if (deadline === undefined) notes.push(absent(spec.deadline_field));
    else if (from === null) notes.push(noProject(spec.against));
    else {
      const days = dayNumber(deadline) - from;
      adjustment = band(spec.deadline_adjustment.bands, days, 'min_days', 'max_days') ?? 0;
    }
    return scored(clamp(base + adjustment, 0, 100), notes);
  },
  inverse_map: (spec, ctx) => METHODS.map(spec, ctx),
  match_funding_score: (spec, ctx) => {
    const required = lookup(spec.field_required, ctx);
    if (typeof required !== 'boolean') return defaulted(spec, 50, [absent(spec.field_required)]);
    if (!required) return scored(spec.not_required_score);
    const pct = lookup(spec.field_pct, ctx);
    if (typeof pct !== 'number') return defaulted(spec, 50, [absent(spec.field_pct)]);
    const s = band(spec.pct_bands, pct, 'min_pct', 'max_pct');
    return s === undefined ? defaulted(spec, 50, [notInRubric(spec.field_pct)]) : scored(s);
  },
  boolean_composite: (spec, ctx) => {
    let total = spec.base;
    const gone = [];
    for (const c of spec.components) {
      const v = lookup(c.field, ctx);
      if (typeof v !== 'boolean') gone.push(absent(c.field));
      else total += v ? c.when_true : c.when_false;
    }
    return gone.length ? defaulted(spec, 50, gone) : scored(clamp(total, 0, spec.cap ?? 100));
  },
  recency_band: (spec, ctx) => {
    if (lookup(spec.archived_field, ctx) === true) return scored(spec.archived_score);
    const last = lookup(spec.field, ctx);
    if (last === undefined) return defaulted(spec, 50, [absent(spec.field)]);
    const days = dayNumber(ctx.asOf) - dayNumber(last);
    const b = spec.bands.find((x) => x.max_days_ago === null || days <= x.max_days_ago);
    return b === undefined ? defaulted(spec, 50, [notInRubric(spec.field)]) : scored(b.score);
  },
};

/** Bonus maps are matched without regard to case: GitHub organisation names are case-insensitive. */
function bonusValue(b, ctx) {
  const v = lookup(b.field, ctx);
  if (typeof v !== 'string') return 0;
  const k = Object.keys(b.map).find((m) => m.toLowerCase() === v.toLowerCase());
  return k === undefined || typeof b.map[k] !== 'number' ? 0 : b.map[k];
}

/** Every criterion, the bonuses, the weighted points and the total for one record. */
export function scoreRecord(rubric, ctx) {
  const criteria = {};
  const breakdown = {};
  let sum = 0;
  for (const [name, weight] of Object.entries(rubric.weights)) {
    const spec = rubric.scoring[name];
    const r = METHODS[spec.method](spec, ctx);
    if (typeof r.score !== 'number' || !Number.isFinite(r.score)) throw new RubricError('rubric gave no number');
    const applied = rubric.bonuses.filter((b) => b.applies_to === name).map((b) => ({ bonus: b.name, value: bonusValue(b, ctx), cap: b.cap ?? 100 }));
    const cap = Math.min(100, ...applied.map((b) => b.cap));
    const h = hundredths(clamp(r.score + applied.reduce((a, b) => a + b.value, 0), 0, cap));
    sum += h * weight;
    criteria[name] = {
      score: h / 100,
      weight,
      points: Math.floor((h * weight + 50) / 100) / 100,
      ...(applied.length ? { bonuses: applied.map(({ bonus, value }) => ({ bonus, value })) } : {}),
      defaulted: r.defaulted,
    };
    breakdown[name] = criteria[name].points;
  }
  return { total_score: Math.floor((sum + 5000) / 10000), score_breakdown: breakdown, criteria };
}

// ── Commands ───────────────────────────────────────────────────────────

const schemaOf = (file) => JSON.parse(readFileSync(resolve(SCHEMAS, file), 'utf8'));
const REQUIREMENT_ID = /^[A-Z][A-Z0-9]{0,9}(?:-[A-Z0-9]{1,10}){1,3}$/;
const MAX_BUCKETS = 60;
const MAX_REQUIREMENTS = 500;
const DATA_CATEGORY = /^[a-z0-9-]{1,64}$/;

function commandSpec(name) {
  if (name === 'datascout') {
    const schema = schemaOf('datascout-handoff.schema.json');
    return {
      schema,
      rubrics: ['generic', 'uk-gov'],
      recordsKey: 'sources',
      recordDef: 'SourceRecord',
      wrap: (rec) => ({ category: 'reference', source_type: 'free', sources: [rec], errors: [] }),
      bucketKeys: ['category', 'source_type', 'data_categories', 'requirements', 'sources'],
      topKeys: ['command', 'rubric', 'buckets', 'unmapped_requirements'],
      identity: (r) => `${fold(r.provider)}\u0000${fold(r.name)}`,
      label: (r) => `${r.name} (${r.provider})`,
      checkBucket(b, at, fail) {
        if (!schema.properties.category.enum.includes(b.category)) fail(`${at}/category`, 'must be a schema category');
        if (!schema.properties.source_type.enum.includes(b.source_type)) fail(`${at}/source_type`, 'must be a schema source type');
        const dc = b.data_categories;
        if (!Array.isArray(dc) || dc.length === 0 || dc.length > 20 || dc.some((v) => typeof v !== 'string' || !DATA_CATEGORY.test(v))) {
          fail(`${at}/data_categories`, 'must be 1 to 20 lowercase slugs');
        }
      },
      bucketName: (b) => `${b.category}/${b.source_type}`,
      finish: finishDatascout,
    };
  }
  if (name === 'grants') {
    const schema = schemaOf('grants-handoff.schema.json');
    const ev = schema.$defs.Evidence.properties;
    return {
      schema,
      rubrics: ['grants-generic', 'grants-uk-gov'],
      recordsKey: 'programmes',
      recordDef: 'ProgrammeRecord',
      wrap: (rec) => ({ funder_category: 'open-data', programmes: [rec], errors: [] }),
      bucketKeys: ['funder_category', 'programmes'],
      topKeys: ['command', 'rubric', 'as_of_date', 'project_profile', 'buckets'],
      identity: (r) => `${fold(r.funder)}\u0000${fold(r.programme_name)}`,
      label: (r) => `${r.programme_name} (${r.funder})`,
      checkBucket(b, at, fail) {
        if (!schema.properties.funder_category.enum.includes(b.funder_category)) fail(`${at}/funder_category`, 'must be a schema funder category');
      },
      checkProfile(p, fail) {
        const orgs = ev.eligible_organisation_types.items.enum.filter((v) => v !== 'any');
        if (p.organisation_type !== undefined && p.organisation_type !== null && !orgs.includes(p.organisation_type)) fail('/project_profile/organisation_type', 'must be a schema organisation type or null');
        const sectors = ev.eligible_sectors.items.enum;
        if (p.sectors !== undefined && p.sectors !== null && (!Array.isArray(p.sectors) || p.sectors.some((s) => !sectors.includes(s)))) fail('/project_profile/sectors', 'must be a list of schema sectors or null');
        if (p.trl !== undefined && p.trl !== null && !(Number.isInteger(p.trl) && p.trl >= 1 && p.trl <= 9)) fail('/project_profile/trl', 'must be 1 to 9 or null');
        for (const k of ['budget_gbp_min', 'budget_gbp_max']) {
          if (p[k] !== undefined && p[k] !== null && !(typeof p[k] === 'number' && Number.isFinite(p[k]) && p[k] >= 0 && p[k] <= 1e12)) fail(`/project_profile/${k}`, 'must be a number or null');
        }
        if (typeof p.budget_gbp_min === 'number' && typeof p.budget_gbp_max === 'number' && p.budget_gbp_min > p.budget_gbp_max) fail('/project_profile/budget_gbp_min', 'must not exceed budget_gbp_max');
      },
      bucketName: (b) => b.funder_category,
      finish: finishGrants,
    };
  }
  if (name === 'gov-reuse') {
    const schema = schemaOf('gov-reuse-handoff.schema.json');
    const ev = schema.$defs.Evidence.properties;
    const capability = new RegExp(schema.properties.capability.pattern);
    return {
      schema,
      rubrics: ['gov-reuse-generic', 'gov-reuse-uk-gov'],
      recordsKey: 'candidates',
      recordDef: 'CandidateRecord',
      wrap: (rec) => ({ capability: 'Measured', candidates: [rec], errors: [] }),
      bucketKeys: ['capability', 'requirements', 'candidates', 'dependency_comparisons'],
      topKeys: ['command', 'rubric', 'as_of_date', 'project_profile', 'buckets', 'unmapped_requirements'],
      identity: (r) => `${r.org}/${r.repo}`.toLowerCase(),
      label: (r) => `${r.org}/${r.repo}`,
      checkBucket(b, at, fail) {
        if (typeof b.capability !== 'string' || b.capability.length > 128 || !capability.test(b.capability)) fail(`${at}/capability`, 'must match the schema pattern');
      },
      checkProfile(p, fail) {
        const langs = ev.language.enum;
        const frameworks = ev.framework_hints.items.enum;
        if (p.preferred_languages !== undefined && p.preferred_languages !== null && (!Array.isArray(p.preferred_languages) || p.preferred_languages.some((v) => !langs.includes(v)))) fail('/project_profile/preferred_languages', 'must be a list of schema languages or null');
        if (p.framework_hints !== undefined && p.framework_hints !== null && (!Array.isArray(p.framework_hints) || p.framework_hints.some((v) => !frameworks.includes(v)))) fail('/project_profile/framework_hints', 'must be a list of schema framework hints or null');
        if (p.requires_permissive_licence !== undefined && typeof p.requires_permissive_licence !== 'boolean') fail('/project_profile/requires_permissive_licence', 'must be true or false');
      },
      bucketName: (b) => b.capability,
      finish: finishGovReuse,
    };
  }
  return null;
}

/** The record's schema-checked, sanitised copy, or its errors by position. */
function validRecord(spec, rec, at, failRecord) {
  const result = checkHandoff(spec.schema, spec.wrap(rec));
  if (!result.ok) {
    const prefix = new RegExp(`^/${spec.recordsKey}/0`);
    for (const e of result.errors) failRecord(`${at}${e.path.replace(prefix, '')}`, e.msg);
    return null;
  }
  const clean = result.payload[spec.recordsKey][0];
  // validate-handoff.mjs doesn't test format: date, so a record's dates are checked here.
  const props = spec.schema.$defs.Evidence.properties;
  let ok = true;
  for (const [k, def] of Object.entries(props)) {
    if (def.format === 'date' && clean.evidence[k] !== undefined && dayNumber(clean.evidence[k]) === null) {
      failRecord(`${at}/evidence/${k}`, 'must be a YYYY-MM-DD calendar date');
      ok = false;
    }
  }
  return ok ? clean : null;
}

function checkRequirementList(list, at, fail) {
  if (list === undefined) return [];
  if (!Array.isArray(list) || list.length > MAX_REQUIREMENTS) {
    fail(at, `must be a list of at most ${MAX_REQUIREMENTS} requirement IDs`);
    return [];
  }
  list.forEach((id, k) => {
    if (typeof id !== 'string' || id.length > 32 || !REQUIREMENT_ID.test(id)) fail(`${at}/${k}`, 'must be a requirement ID');
  });
  return list.filter((id) => typeof id === 'string' && REQUIREMENT_ID.test(id));
}

function checkInput(input) {
  const errors = [];
  const fail = (path, msg, kind = 'input') => errors.push({ path, msg, kind });
  const failRecord = (path, msg) => fail(path, msg, 'record');
  if (!isObject(input)) return { errors: [{ path: '/', msg: 'input must be a JSON object', kind: 'input' }] };
  const spec = commandSpec(input.command);
  if (!spec) return { errors: [{ path: '/command', msg: 'must be datascout, grants or gov-reuse', kind: 'input' }] };
  for (const k of Object.keys(input)) if (!spec.topKeys.includes(k)) fail('/', 'unknown top-level key');
  if (!spec.rubrics.includes(input.rubric)) fail('/rubric', `must be one of ${spec.rubrics.join(', ')}`);

  let asOf = null;
  if (spec.topKeys.includes('as_of_date')) {
    asOf = input.as_of_date;
    if (dayNumber(asOf) === null) fail('/as_of_date', 'must be a YYYY-MM-DD calendar date');
  }
  let profile = {};
  if (spec.checkProfile) {
    if (!isObject(input.project_profile)) fail('/project_profile', 'must be an object');
    else {
      profile = input.project_profile;
      spec.checkProfile(profile, fail);
    }
  }

  const buckets = [];
  if (!Array.isArray(input.buckets) || input.buckets.length === 0 || input.buckets.length > MAX_BUCKETS) {
    fail('/buckets', `must be a list of 1 to ${MAX_BUCKETS} buckets`);
  } else {
    input.buckets.forEach((b, i) => {
      const at = `/buckets/${i}`;
      if (!isObject(b)) return fail(at, 'must be an object');
      for (const k of Object.keys(b)) if (!spec.bucketKeys.includes(k)) fail(at, 'unknown key');
      spec.checkBucket(b, at, fail);
      const requirements = spec.bucketKeys.includes('requirements') ? checkRequirementList(b.requirements, `${at}/requirements`, fail) : [];
      const max = spec.schema.properties[spec.recordsKey].maxItems;
      const raw = b[spec.recordsKey];
      const records = [];
      if (!Array.isArray(raw) || raw.length > max) fail(`${at}/${spec.recordsKey}`, `must be a list of at most ${max} records`);
      else raw.forEach((rec, j) => {
        const clean = validRecord(spec, rec, `${at}/${spec.recordsKey}/${j}`, failRecord);
        if (clean) records.push(clean);
      });
      let comparisons = [];
      if (b.dependency_comparisons !== undefined) {
        const cmpMax = spec.schema.properties.dependency_comparisons.maxItems;
        if (!Array.isArray(b.dependency_comparisons) || b.dependency_comparisons.length > cmpMax) {
          fail(`${at}/dependency_comparisons`, `must be a list of at most ${cmpMax} comparisons`);
        } else {
          b.dependency_comparisons.forEach((c, j) => {
            const result = checkHandoff(spec.schema, { capability: 'Measured', candidates: [], dependency_comparisons: [c], errors: [] });
            if (result.ok) comparisons.push(result.payload.dependency_comparisons[0]);
            else for (const e of result.errors) failRecord(`${at}/dependency_comparisons/${j}${e.path.replace(/^\/dependency_comparisons\/0/, '')}`, e.msg);
          });
        }
      }
      buckets.push({ ...b, requirements, records, comparisons });
    });
  }

  let unmapped = [];
  if (spec.topKeys.includes('unmapped_requirements')) {
    unmapped = checkRequirementList(input.unmapped_requirements, '/unmapped_requirements', fail);
    const mapped = new Set(buckets.flatMap((b) => b.requirements));
    unmapped.forEach((id, k) => {
      if (mapped.has(id)) fail(`/unmapped_requirements/${k}`, 'is also listed under a bucket');
    });
  }
  return { errors, spec, asOf, profile, buckets, unmapped };
}

/** Records of one bucket scored, one per identity (the first stands), best first. */
function scoreBucket(spec, rubric, bucket, base, order) {
  const groups = new Map();
  for (const rec of bucket.records) {
    const id = spec.identity(rec);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(rec);
  }
  const scoredList = [...groups.values()].map((records) => {
    const record = records[0];
    const result = scoreRecord(rubric, { ...base, record, bucket });
    const citations = [...new Set(records.map((r) => r.citation_id).filter(Boolean))].sort(cmp);
    return { record, citations, ...result };
  });
  return scoredList.sort((a, b) => b.total_score - a.total_score || order(a, b)
    || cmp(spec.identity(a.record), spec.identity(b.record)) || cmp(a.citations.join(), b.citations.join()));
}

/** The writer's file name stem for a provider's profile: "AT&T" -> "at-t". */
function providerSlug(provider) {
  const slug = provider.toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug || 'provider';
}

/** The writer's file name stem for a repository's tech-note: "alphagov/govuk-frontend" -> "alphagov-govuk-frontend". */
function repoSlug(org, repo) {
  return `${org}-${repo}`.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-+|-+$/g, '') || 'repository';
}

/**
 * One file name per thing: the same key always gets the same slug, and a
 * different key whose slug is taken gets the next free "-2", "-3", in the
 * order the output lists them, so two providers or repositories that read
 * alike never share or overwrite a file.
 */
function slugger() {
  const byKey = new Map();
  const taken = new Set();
  return (key, base) => {
    if (byKey.has(key)) return byKey.get(key);
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    byKey.set(key, slug);
    taken.add(slug);
    return slug;
  };
}

function finishDatascout({ spec, rubric, buckets, unmapped }) {
  const ranked = buckets.map((b) => scoreBucket(spec, rubric, b, { profile: {}, asOf: null }, () => 0));
  const seen = new Map();
  buckets.forEach((b, i) => ranked[i].forEach((s) => {
    const id = spec.identity(s.record);
    if (!seen.has(id)) seen.set(id, []);
    seen.get(id).push({ category: b.category, source_type: b.source_type });
  }));
  const scoredSources = [];
  const profiles = new Set();
  const slugFor = slugger();
  const gaps = [];
  const trace = new Map();
  buckets.forEach((b, i) => {
    if (ranked[i].length === 0) gaps.push({ kind: 'bucket', category: b.category, source_type: b.source_type, reason: 'no sources found' });
    ranked[i].forEach((s, k) => {
      const here = { category: b.category, source_type: b.source_type };
      const slug = slugFor(fold(s.record.provider).replace(/^the\s+/, ''), providerSlug(s.record.provider));
      scoredSources.push({
        ...here,
        rank: k + 1,
        total_score: s.total_score,
        score_breakdown: s.score_breakdown,
        criteria: s.criteria,
        source_record: s.record,
        citation_ids: s.citations,
        requirements_matched: [...b.requirements],
        also_found_in: seen.get(spec.identity(s.record)).filter((x) => x.category !== here.category || x.source_type !== here.source_type),
        profile_slug: slug,
        spawn_profile: !profiles.has(slug),
      });
      profiles.add(slug);
    });
    for (const id of b.requirements) {
      const entry = trace.get(id) ?? [];
      for (const s of ranked[i]) entry.push({ label: spec.label(s.record), score: s.total_score });
      trace.set(id, entry);
    }
  });
  const traceability = [];
  for (const [id, matches] of trace) {
    const best = [...matches].sort((a, b) => b.score - a.score || cmp(a.label, b.label))[0];
    const distinct = new Set(matches.map((m) => m.label)).size;
    traceability.push(best
      ? { requirement_id: id, source: best.label, score: best.score, sources_matched: distinct, status: 'matched' }
      : { requirement_id: id, source: null, score: null, sources_matched: 0, status: 'gap' });
    if (!best) gaps.push({ kind: 'requirement', requirement_id: id, reason: 'no source found in its categories' });
  }
  for (const id of unmapped) {
    traceability.push({ requirement_id: id, source: null, score: null, sources_matched: 0, status: 'gap' });
    gaps.push({ kind: 'requirement', requirement_id: id, reason: 'maps to no category' });
  }
  return { scored_sources: scoredSources, traceability, gaps };
}

const GRANT_BANDS = [[70, 'High'], [40, 'Medium'], [0, 'Low']];
const STATUS_ORDER = { open: 0, rolling: 1, 'opening-soon': 2 };

function finishGrants({ spec, rubric, buckets, profile, asOf }) {
  // A programme is scored once: none of its criteria depend on the bucket.
  const all = { records: [] };
  const categories = new Map();
  const gaps = [];
  for (const b of buckets) {
    if (b.records.length === 0) gaps.push({ kind: 'bucket', funder_category: b.funder_category, reason: 'no programmes found' });
    for (const r of b.records) {
      all.records.push(r);
      const id = spec.identity(r);
      if (!categories.has(id)) categories.set(id, []);
      if (!categories.get(id).includes(b.funder_category)) categories.get(id).push(b.funder_category);
    }
  }
  const status = (s) => STATUS_ORDER[s.record.evidence.application_status] ?? 3;
  const ranked = scoreBucket(spec, rubric, all, { profile, asOf }, (a, b) => status(a) - status(b));
  const programmes = ranked.map((s, k) => {
    const cats = categories.get(spec.identity(s.record));
    return {
      funder_category: cats[0],
      funder_categories: cats,
      rank: k + 1,
      total_score: s.total_score,
      score_band: GRANT_BANDS.find(([min]) => s.total_score >= min)[1],
      score_breakdown: s.score_breakdown,
      criteria: s.criteria,
      programme_record: s.record,
      citation_ids: s.citations,
    };
  });
  const high = programmes.filter((p) => p.score_band === 'High');
  const sumOf = (k) => {
    const known = high.map((p) => p.programme_record.evidence[k]).filter((v) => typeof v === 'number');
    return known.length ? known.reduce((a, v) => a + v, 0) : null;
  };
  const missing = (k) => high.filter((p) => typeof p.programme_record.evidence[k] !== 'number').map((p) => spec.label(p.programme_record));
  const calendar = programmes
    .filter((p) => p.programme_record.evidence.deadline_iso !== undefined)
    .map((p) => ({
      date_iso: p.programme_record.evidence.deadline_iso,
      programme: p.programme_record.programme_name,
      funder: p.programme_record.funder,
      application_status: p.programme_record.evidence.application_status ?? null,
    }))
    .sort((a, b) => cmp(a.date_iso, b.date_iso) || cmp(fold(a.programme), fold(b.programme)) || cmp(fold(a.funder), fold(b.funder)));
  return {
    scored_programmes: programmes,
    band_counts: Object.fromEntries(GRANT_BANDS.map(([, name]) => [name, programmes.filter((p) => p.score_band === name).length])),
    total_potential_funding: {
      gbp_min: sumOf('award_min_gbp'),
      gbp_max: sumOf('award_max_gbp'),
      high_band_programmes: high.length,
      missing_award_min: missing('award_min_gbp'),
      missing_award_max: missing('award_max_gbp'),
    },
    application_calendar: calendar,
    gaps,
  };
}

const REUSE_BANDS = [[80, 'Fork'], [60, 'Library'], [40, 'Reference'], [0, 'None']];
const NOT_PERMISSIVE = new Set(['Proprietary', 'Unlicensed', 'AGPL-3.0']);
const STRATEGY_ORDER = { Fork: 0, Library: 1, Reference: 2, None: 3 };
const NEAR_DUPLICATE_PCT = 60;

function finishGovReuse({ spec, rubric, buckets, profile, asOf, unmapped }) {
  const ranked = buckets.map((b) => scoreBucket(spec, rubric, b, { profile, asOf }, () => 0));
  const slugFor = slugger();
  const where = new Map();
  buckets.forEach((b, i) => ranked[i].forEach((s) => {
    const id = spec.identity(s.record);
    if (!where.has(id)) where.set(id, []);
    if (!where.get(id).includes(b.capability)) where.get(id).push(b.capability);
  }));
  const candidates = [];
  const capabilities = [];
  const gaps = [];
  const traceability = [];
  const comparisons = new Map();
  const unique = new Map();
  buckets.forEach((b, i) => {
    const overlap = new Map();
    for (const c of b.comparisons) {
      const pair = [c.repo_a.toLowerCase(), c.repo_b.toLowerCase()].sort(cmp).join('\u0000');
      if (!overlap.has(pair)) overlap.set(pair, c);
    }
    const pct = (x, y) => overlap.get([x, y].sort(cmp).join('\u0000'));
    const primaries = [];
    for (const s of ranked[i]) {
      const band = REUSE_BANDS.find(([min]) => s.total_score >= min)[1];
      const override = profile.requires_permissive_licence === true && NOT_PERMISSIVE.has(s.record.evidence.licence);
      const entry = {
        capability: b.capability,
        rank: 0,
        total_score: s.total_score,
        score_band: band,
        recommended_strategy: override ? 'None' : band,
        licence_override: override,
        score_breakdown: s.score_breakdown,
        criteria: s.criteria,
        candidate_record: s.record,
        citation_ids: s.citations,
        also_found_in: where.get(spec.identity(s.record)).filter((c) => c !== b.capability),
        see_also: [],
        tech_note_slug: slugFor(spec.identity(s.record), repoSlug(s.record.org, s.record.repo)),
        spawn_tech_note: false,
      };
      const id = spec.identity(s.record);
      const twin = primaries.find((p) => !p.licence_override && (pct(spec.identity(p.candidate_record), id)?.overlap_pct ?? -1) >= NEAR_DUPLICATE_PCT);
      if (twin) {
        const c = pct(spec.identity(twin.candidate_record), id);
        twin.see_also.push({ repo: spec.label(s.record), total_score: s.total_score, recommended_strategy: entry.recommended_strategy, overlap_pct: c.overlap_pct, citation_id: c.citation_id ?? null });
      } else primaries.push(entry);
    }
    primaries.forEach((p, k) => {
      p.rank = k + 1;
      candidates.push(p);
      const id = spec.identity(p.candidate_record);
      const was = unique.get(id);
      if (!was || STRATEGY_ORDER[p.recommended_strategy] < STRATEGY_ORDER[was.recommended_strategy]) unique.set(id, p);
    });
    const present = new Set(ranked[i].map((s) => spec.identity(s.record)));
    for (const [pair, c] of overlap) {
      const [x, y] = pair.split('\u0000');
      if (present.has(x) && present.has(y) && !comparisons.has(pair)) comparisons.set(pair, c);
    }
    const best = primaries.find((p) => p.recommended_strategy !== 'None') ?? primaries[0];
    const bestStrategy = best ? best.recommended_strategy : 'None';
    capabilities.push({ capability: b.capability, candidates: primaries.length, best_candidate: best ? spec.label(best.candidate_record) : null, best_strategy: bestStrategy });
    if (bestStrategy === 'None') {
      let reason = 'no candidates found';
      if (primaries.length) reason = primaries.some((p) => p.total_score >= 40) ? 'every candidate scoring 40 or more has a licence the project cannot use' : 'no candidate scored 40 or more';
      gaps.push({ capability: b.capability, reason });
    }
    const status = { Fork: 'matched', Library: 'matched', Reference: 'reference-only' }[bestStrategy] ?? 'build-required';
    for (const id of b.requirements) {
      traceability.push({ requirement_id: id, capability: b.capability, best_candidate: bestStrategy === 'None' ? null : spec.label(best.candidate_record), strategy: bestStrategy, status });
    }
  });
  for (const id of unmapped) traceability.push({ requirement_id: id, capability: null, best_candidate: null, strategy: 'None', status: 'unmapped' });
  const summary = { Fork: 0, Library: 0, Reference: 0, None: 0 };
  for (const p of unique.values()) {
    summary[p.recommended_strategy] += 1;
    if (p.recommended_strategy === 'Fork' || p.recommended_strategy === 'Library') p.spawn_tech_note = true;
  }
  const bestByCapability = { Fork: 0, Library: 0, Reference: 0, None: 0 };
  for (const c of capabilities) bestByCapability[c.best_strategy] += 1;
  return {
    scored_candidates: candidates,
    capabilities,
    strategy_summary: summary,
    capability_summary: bestByCapability,
    dependency_comparisons: [...comparisons.values()],
    traceability,
    gaps,
  };
}

export function score(input) {
  const checked = checkInput(input);
  if (checked.errors.length) return { ok: false, errors: dedupeErrors(checked.errors) };
  const { spec } = checked;
  const rubric = loadRubric(input.rubric, spec.rubrics);
  return {
    ok: true,
    scored_with: 'rubric-score.mjs v1',
    command: input.command,
    rubric_used: rubric.name,
    rubric_version: rubric.version,
    ...spec.finish({ ...checked, rubric }),
  };
}

function dedupeErrors(errors) {
  const seen = new Set();
  return errors.filter((e) => {
    const k = `${e.path}\u0000${e.msg}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, 50);
}

export const INTERNAL_FAILURE = { code: 3, output: { ok: false, errors: ['internal failure in rubric-score.mjs'] } };

const INPUT_NAME = /^rubric-score-[A-Za-z0-9-]{1,64}\.json$/;
const USAGE = { code: 2, output: { ok: false, errors: ['usage: rubric-score.mjs [--clean] <input.json>'] } };

/** Whether a path is a regular file in a .arckit/tmp/ folder. */
function inArckitTmp(file) {
  const dir = dirname(resolve(file));
  return basename(dir) === 'tmp' && basename(dirname(dir)) === '.arckit';
}

/** Keep the scratch folder out of version control, as research-measure.mjs does. */
function ignoreTmp(file) {
  if (!inArckitTmp(file)) return;
  const marker = resolve(dirname(resolve(file)), '.gitignore');
  try {
    if (!existsSync(marker)) writeFileSync(marker, '*\n');
  } catch {
    // Housekeeping only: a read-only folder doesn't stop the scoring.
  }
}

export function clean(file) {
  let stat;
  try {
    stat = lstatSync(file);
  } catch {
    return { code: 0, output: { ok: true, removed: false } };
  }
  if (!stat.isFile() || !INPUT_NAME.test(basename(file)) || !inArckitTmp(file)) {
    return { code: 2, output: { ok: false, errors: ['--clean removes only .arckit/tmp/rubric-score-*.json'] } };
  }
  unlinkSync(file);
  return { code: 0, output: { ok: true, removed: true } };
}

export function run(argv, { scoreImpl = score } = {}) {
  if (argv[0] === '--clean') return argv.length === 2 ? clean(argv[1]) : USAGE;
  if (argv.length !== 1) return USAGE;
  ignoreTmp(argv[0]);
  let input;
  try {
    input = JSON.parse(readFileSync(argv[0], 'utf8'));
  } catch {
    return { code: 2, output: { ok: false, errors: ['input file could not be read as JSON'] } };
  }
  try {
    const result = scoreImpl(input);
    return { code: result.ok ? 0 : 1, output: result };
  } catch {
    // Fixed text only: an error message could carry text from the evidence.
    return INTERNAL_FAILURE;
  }
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainModule()) {
  let outcome;
  try {
    outcome = run(process.argv.slice(2));
  } catch {
    outcome = INTERNAL_FAILURE;
  }
  process.stdout.write(`${JSON.stringify(outcome.output)}\n`);
  process.exitCode = outcome.code;
}
