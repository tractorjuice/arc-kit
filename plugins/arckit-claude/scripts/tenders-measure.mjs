#!/usr/bin/env node
/**
 * Work out the derived fields of /arckit:tenders and /arckit:competitors from
 * a UK Tenders reader payload, the same way every time.
 *
 * Usage: node tenders-measure.mjs <input.json>
 *        node tenders-measure.mjs --clean <input.json>
 *
 * The input file lives in the project's .arckit/tmp/, never under projects/.
 * A run there makes sure .arckit/tmp/.gitignore ignores the folder; --clean
 * deletes the input when the artefact is written. Those are the only files
 * the script touches, and --clean refuses anything but a regular file named
 * tenders-measure-*.json in a .arckit/tmp/ folder.
 *
 * Input (unknown keys are refused):
 *
 *   { "command": "tenders" | "competitors", "payload": { ... } }
 *
 * `payload` is the reader's payload. It is validated again here against
 * schemas/tenders-handoff.schema.json with validate-handoff.mjs's checker, so
 * the figures only ever come from a schema-valid, sanitised payload, however
 * the file was put together. The script parses JSON, does arithmetic and
 * joins strings. It never runs, evaluates or follows anything in the payload,
 * and its errors name input positions only, never input text. It reads no
 * clock, locale, network or environment, so the same input file gives the
 * same output, byte for byte.
 *
 * Rules. Values are GBP: the schema has no other currency, so nothing is ever
 * converted or added across currencies.
 * - Share: a supplier's awarded_value_total_gbp over the market total (see
 *   below), or, when there is no total or it is smaller than
 *   the listed suppliers' sum, over that sum (a share of the listed suppliers
 *   only, never of the market). In tenths of a percent, rounded by largest
 *   remainder so the shares (and any unlisted rest) add to exactly 100.0; an
 *   equal remainder goes to the higher-ranked supplier. A share_pct in the
 *   payload is ignored. A supplier with no value has no share and ranks after
 *   every supplier with one. With a base of 0, no share is given. A caveat
 *   says what the shares are of. A share of the listed suppliers only is
 *   written share_of_listed_pct, never share_pct. top_suppliers credits each
 *   supplier on an award with its full value, so a share of the market can
 *   overstate concentration, and a caveat says so.
 * - Rank: awarded value, highest first, then name (case-folded, code-point
 *   order), then payload order.
 * - Leader: named only when shares are of the total and nothing is unlisted,
 *   three or more top_suppliers rows (from_top_suppliers: true) have a
 *   value, or the top one holds more than all the unlisted value together.
 *   Otherwise the sentences say the top supplier listed, and that the leader
 *   isn't known. A supplier the reader added from a search, such as the
 *   focal supplier, never counts towards the three.
 * - Concentration, only where the leader is named: top-1 and top-3 share are
 *   the first one and three shares as shown; HIGH if top-1 > 50, else MEDIUM
 *   if top-3 > 60, else LOW. Top-3 alone never gives HIGH, as shared awards
 *   can inflate it. The top-3 share and HHI need three top_suppliers rows
 *   with a value or nothing unlisted; without them the flag is HIGH if
 *   top-1 > 50, else NOT MEASURED. Wherever the leader isn't named, or shares
 *   are of the listed suppliers only, the flag is NOT MEASURED and top-1,
 *   top-3 and HHI are left out. HHI is the sum of the listed suppliers'
 *   squared exact shares, to a whole number.
 * - Market total: aggregates.total_awarded_value_gbp when the reader gives one.
 *   Otherwise the sum of aggregates.total_by_group, the per-group GBP sums
 *   aggregate_tenders returned for the scope, grouped by a dimension each
 *   process has one value of (year, quarter, month, regime or source). The
 *   sum is unknown, never a guess, if there are no groups, the MCP may have
 *   cut the rows off (rows_returned >= limit) or a group appears twice.
 * - median_award_value_gbp passes through unchanged, and the market total is
 *   given as total_awarded_value_gbp. award_count_total is the sum of time_series
 *   award_count, and null if any period lacks one or there is no series.
 * - An unknown stays unknown: a missing value is never 0.
 *
 * Exit 0: { ok, measured_with, writer_fields, measurement } on stdout.
 * Exit 1: { ok:false, errors:[{path, msg, kind}] }. kind "payload": the
 *         reader's payload failed a check; never edit it. kind "input": a
 *         field the orchestrator wrote.
 * Exit 2: { ok:false, errors:[...] } for bad usage or an unreadable file.
 * Exit 3: { ok:false, errors:[...] } for an internal failure.
 */
import { existsSync, lstatSync, readFileSync, realpathSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkHandoff } from './validate-handoff.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const SCHEMA = JSON.parse(
  readFileSync(resolve(__dirname, '..', 'schemas', 'tenders-handoff.schema.json'), 'utf8'),
);
const COMMANDS = { tenders: 'TNDR', competitors: 'CMPT' };
const TOP_KEYS = new Set(['command', 'payload']);
const SUPPLIER_KEYS = ['name', 'awarded_value_total_gbp', 'award_count', 'share_pct', 'buyers', 'sample_notices'];

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const fold = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();
const has = (o, k) => o[k] !== undefined;

/**
 * The market total for the scope: { gbp, from, why }. gbp is undefined when
 * it isn't known, and why then says so in words for the sentences.
 */
export function marketTotalOf(agg = {}) {
  if (has(agg, 'total_awarded_value_gbp')) return { gbp: agg.total_awarded_value_gbp, from: 'reader', why: null };
  const g = agg.total_by_group;
  if (g === undefined) return { gbp: undefined, from: null, why: 'no total awarded value was given' };
  if (g.rows_returned >= g.limit) {
    return { gbp: undefined, from: null, why: `the total awarded value isn't known, as the ${g.dimension} results may have been cut off at the row limit` };
  }
  if (g.groups.length === 0) return { gbp: undefined, from: null, why: 'no award in scope has a recorded GBP awarded value' };
  const seen = new Set();
  for (const row of g.groups) {
    if (seen.has(row.group)) return { gbp: undefined, from: null, why: `the total awarded value isn't known, as a ${g.dimension} appears twice in the results` };
    seen.add(row.group);
  }
  return { gbp: g.groups.reduce((sum, row) => sum + row.awarded_value_gbp, 0), from: `sum of ${g.groups.length} ${g.dimension} groups`, why: null };
}

// ── Formatting (no locale) ─────────────────────────────────────────────

/** Tenths of a percent as "38.2". */
export const pct = (tenths) => `${Math.floor(tenths / 10)}.${tenths % 10}`;

const trim = (s) => s.replace(/\.?0+$/, '');

/** Whole pounds as "£375 k", "£11.78 m", "£1.2 bn" or "£950". */
export function money(gbp) {
  if (gbp >= 1e9) return `£${trim((Math.round(gbp / 1e7) / 100).toFixed(2))} bn`;
  if (gbp >= 1e6) {
    const m = Math.round(gbp / 1e4) / 100;
    return m >= 1000 ? money(1e9) : `£${trim(m.toFixed(2))} m`;
  }
  if (gbp >= 1e3) {
    const k = Math.round(gbp / 100) / 10;
    return k >= 1000 ? money(1e6) : `£${trim(k.toFixed(1))} k`;
  }
  return `£${gbp}`;
}

/** "A", "A and B", "A, B and C". */
const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ── Shares and concentration ───────────────────────────────────────────

/**
 * Rank suppliers and give each with a value its share in tenths. The base is
 * the payload's total awarded value when it is at least the listed suppliers'
 * sum, so a short list doesn't read as a concentrated market; otherwise (one
 * award can name several suppliers) it is the listed sum.
 */
export function rankAndShare(suppliers, marketTotal) {
  const rows = suppliers.map((s, i) => ({ s, i, value: s.awarded_value_total_gbp }));
  rows.sort((a, b) => {
    const av = a.value === undefined ? -1 : a.value;
    const bv = b.value === undefined ? -1 : b.value;
    return bv - av || cmp(fold(a.s.name), fold(b.s.name)) || cmp(a.s.name, b.s.name) || a.i - b.i;
  });
  const valued = rows.filter((r) => r.value !== undefined);
  const listed = valued.reduce((sum, r) => sum + r.value, 0);
  const ofMarket = marketTotal !== undefined && marketTotal > 0 && marketTotal >= listed;
  const base = ofMarket ? marketTotal : listed;
  const share = { rows, valued: [], listed, base, ofMarket, unlisted: null };
  if (base === 0) return share;
  // Largest remainder over the listed suppliers plus, on a market base, the
  // unlisted rest, so everything adds to exactly 100.0. Integer arithmetic
  // throughout: value x 1000 and the base stay below 2^53.
  const parts = [...valued];
  const rest = { value: base - listed };
  if (ofMarket) parts.push(rest);
  let given = 0;
  for (const r of parts) {
    const num = r.value * 1000;
    r.rem = num % base;
    r.tenths = (num - r.rem) / base;
    given += r.tenths;
  }
  const byRemainder = parts.map((r, rank) => ({ r, rank })).sort((a, b) => b.r.rem - a.r.rem || a.rank - b.rank);
  for (let k = 0; k < 1000 - given; k += 1) byRemainder[k].r.tenths += 1;
  return { ...share, valued, unlisted: ofMarket ? rest.tenths : null };
}

/**
 * How far the listed suppliers speak for the market:
 * - "market": shares are of the total awarded value and the leader is known
 *   (nothing unlisted, three or more listed, or the top supplier holds more
 *   than all the unlisted value together);
 * - "unsure": shares are of the total, but a supplier not listed could lead;
 * - "listed": there is no usable total, so shares are of the listed
 *   suppliers only and say nothing about the market;
 * - "none": no supplier has a value.
 */
/** Suppliers with a value that came from top_suppliers, not a search. */
const ranked = (shares) => shares.valued.filter((r) => r.s.from_top_suppliers === true).length;

export function standing(shares) {
  if (shares.valued.length === 0) return 'none';
  if (!shares.ofMarket) return 'listed';
  const rest = shares.base - shares.listed;
  if (rest === 0 || ranked(shares) >= 3 || shares.valued[0].value > rest) return 'market';
  return 'unsure';
}

function concentration(shares, stand) {
  const unknown = { flag: 'NOT MEASURED', top1: null, top3: null, hhi: null };
  if (stand !== 'market') return unknown;
  const { valued, base } = shares;
  const top1 = valued[0].tenths;
  // With fewer than three listed and some value unlisted, an unlisted
  // supplier could be second or third, so the top-3 share and HHI aren't known.
  const top3Known = ranked(shares) >= 3 || !shares.unlisted;
  if (!top3Known) return { ...unknown, flag: top1 > 500 ? 'HIGH' : 'NOT MEASURED', top1 };
  const top3 = valued.slice(0, 3).reduce((sum, r) => sum + r.tenths, 0);
  const flag = top1 > 500 ? 'HIGH' : top3 > 600 ? 'MEDIUM' : 'LOW';
  // HHI = 10000 x sum(v^2) / base^2 over the listed suppliers, rounded half
  // up, in BigInt so v^2 stays exact.
  const squares = valued.reduce((sum, r) => sum + BigInt(r.value) * BigInt(r.value), 0n);
  const num = 10000n * squares;
  const den = BigInt(base) * BigInt(base);
  const hhi = Number((2n * num + den) / (2n * den));
  return { flag, top1, top3, hhi };
}

// ── Notices ────────────────────────────────────────────────────────────

function describe(notice) {
  if (has(notice, 'title') && has(notice, 'buyer')) return `${notice.title} — ${notice.buyer}`;
  if (has(notice, 'title')) return notice.title;
  if (has(notice, 'buyer')) return `Award notice — ${notice.buyer}`;
  return 'Award notice';
}

/** The notice with the latest award_date; the first one on a tie. */
function latest(notices = []) {
  let best;
  for (const n of notices) if (has(n, 'award_date') && (!best || n.award_date > best.award_date)) best = n;
  return best;
}

function winText(notice) {
  if (!notice) return undefined;
  const head = `${notice.title ?? 'Award notice'}${has(notice, 'buyer') ? ` — ${notice.buyer}` : ''}`;
  return [head, has(notice, 'value_gbp') ? money(notice.value_gbp) : null, notice.award_date].filter(Boolean).join(', ');
}

function citations(ranked, prefix) {
  const seen = new Set();
  const out = [];
  for (const s of ranked) {
    for (const n of s.sample_notices ?? []) {
      if (seen.has(n.notice_url)) continue;
      seen.add(n.notice_url);
      out.push({ citation_id: `${prefix}-${out.length + 1}`, notice_url: n.notice_url, description: describe(n) });
    }
  }
  return out;
}

// ── Findings ───────────────────────────────────────────────────────────

function partialData(payload) {
  const tools = [...new Set(payload.errors.map((e) => e.tool))];
  const feeds = [...new Set(payload.degraded_sources ?? [])];
  const parts = [];
  if (tools.length) parts.push(`${list(tools)} failed`);
  if (feeds.length) parts.push(`the ${list(feeds)} feed${feeds.length === 1 ? ' is' : 's are'} degraded`);
  return parts.length ? `Partial data: ${parts.join(' and ')}; figures may be incomplete.` : null;
}

function concentrationLine(c, shares, stand, market) {
  const n = shares.valued.length;
  if (stand === 'none') return 'Concentration not measured: no supplier has a recorded awarded value.';
  if (stand === 'listed') {
    const why = market.gbp === undefined ? market.why : "the total awarded value given is less than the listed suppliers' sum";
    return `Concentration not measured: ${why}, so shares are of the listed suppliers only.`;
  }
  if (stand === 'unsure') {
    return `Concentration not measured: only ${plural(n, 'supplier')} ${n === 1 ? 'is' : 'are'} listed with a value and ${pct(shares.unlisted)}% went to suppliers not listed, so the leader and the top-3 share aren't known.`;
  }
  if (c.top3 === null) {
    const lead = `top-1 share ${pct(c.top1)}%; top-3 share not known, as only ${plural(n, 'supplier')} ${n === 1 ? 'is' : 'are'} listed with a value`;
    return c.flag === 'HIGH' ? `Concentration HIGH: ${lead}.` : `Concentration not measured: ${lead}.`;
  }
  const few = n < 3 ? ` (${plural(n, 'supplier')} with a recorded value)` : '';
  return `Concentration ${c.flag}: top-1 share ${pct(c.top1)}%, top-3 share ${pct(c.top3)}%${few}.`;
}

/** A share as written in a sentence: of the market, or of the listed total. */
const shareText = (tenths, stand) => `${pct(tenths)}%${stand === 'listed' ? ' of the listed total' : ''}`;
const atTop = (stand) => (stand === 'market' ? 'at the top' : 'at the top of the suppliers listed');
const unlistedNote = (shares) => `${pct(shares.unlisted)}% went to suppliers not listed`;

/** The suppliers level at the top, when two or more hold the same value. */
function tiedLeaders(valued) {
  const top = valued.filter((r) => r.value === valued[0].value);
  return top.length > 1 ? top : [];
}

function leaderLine(rows, shares, stand, verb) {
  const { valued } = shares;
  if (rows.length === 0) return null;
  if (valued.length === 0) return `No awarded value was recorded for the ${plural(rows.length, 'supplier')} listed, so no shares can be given.`;
  const tied = tiedLeaders(valued);
  const unsure = stand === 'unsure' ? `, but ${unlistedNote(shares)}, so the leader isn't known` : '';
  if (tied.length) return `${list(tied.map((r) => r.s.name))} are level ${atTop(stand)}, with ${money(tied[0].value)} of awarded value each${unsure}.`;
  const top = valued[0];
  const count = has(top.s, 'award_count') ? ` across ${plural(top.s.award_count, 'award')}` : '';
  if (stand === 'market') return `${top.s.name} ${verb} ${pct(top.tenths)}% of awarded value${count}.`;
  return `${top.s.name} has the most awarded value of the ${plural(valued.length, 'supplier')} listed: ${shareText(top.tenths, stand)}${count}${unsure}.`;
}

function missingValues(rows, valued) {
  const n = rows.length - valued.length;
  if (n === 0 || valued.length === 0) return null;
  return `${plural(n, 'listed supplier')} ${n === 1 ? 'has' : 'have'} no recorded awarded value and ${n === 1 ? 'is' : 'are'} not counted in the shares.`;
}

function marketLine(payload, awardCount, market) {
  const agg = payload.aggregates ?? {};
  if (awardCount === null && market.gbp === undefined && !has(agg, 'median_award_value_gbp')) {
    return 'No award-value benchmarks were returned for the scope.';
  }
  return `Award benchmarks: ${[
    awardCount === null ? 'award count not recorded' : plural(awardCount, 'award'),
    `total awarded value ${market.gbp === undefined ? 'not recorded' : money(market.gbp)}`,
    `median award value ${has(agg, 'median_award_value_gbp') ? money(agg.median_award_value_gbp) : 'not recorded'}`,
  ].join('; ')}.`;
}

function incumbency(rows, shares, stand, payload) {
  const { valued } = shares;
  if (rows.length === 0) return 'No awards matched the scope, so no incumbent can be named.';
  if (valued.length === 0) return 'No incumbent can be named: no supplier in scope has a recorded awarded value.';
  const tied = tiedLeaders(valued);
  if (tied.length) return `No single incumbent: ${list(tied.map((r) => r.s.name))} hold the same awarded value (${money(tied[0].value)} each).`;
  const top = valued[0];
  const count = has(top.s, 'award_count') ? ` across ${plural(top.s.award_count, 'award')}` : '';
  if (stand === 'unsure') {
    return `No incumbent can be named: ${top.s.name} has the most awarded value of the suppliers listed (${pct(top.tenths)}%${count}), but ${unlistedNote(shares)}, and one of them could hold more.`;
  }
  if (stand === 'listed') {
    return `${top.s.name} has the most awarded value of the ${plural(valued.length, 'supplier')} listed: ${shareText(top.tenths, stand)}${count}. Its share of the market isn't known, as no usable total awarded value was given.`;
  }
  const of = payload.query.focus === 'buyer' && has(payload.query, 'buyer') ? `the value ${payload.query.buyer} awarded` : 'awarded value';
  const majority = top.tenths > 500 ? '' : ' No supplier holds more than half of awarded value.';
  return `${top.s.name} holds the largest share of ${of}: ${pct(top.tenths)}%${count}.${majority}`;
}

// ── Competitors ────────────────────────────────────────────────────────

/** The focal supplier: an exact (case-folded) name match, else the one name containing it. */
function findFocal(rows, wanted) {
  if (wanted === undefined || fold(wanted) === '') return { row: null, match: 'no supplier named in the query' };
  const w = fold(wanted);
  const exact = rows.filter((r) => fold(r.s.name) === w);
  const hits = exact.length ? exact : rows.filter((r) => fold(r.s.name).includes(w));
  if (hits.length === 1) return { row: hits[0], match: exact.length ? 'exact' : 'contains' };
  if (hits.length === 0) return { row: null, match: 'not found' };
  return { row: null, match: 'ambiguous', matches: hits.length };
}

function focalLine(focal, wanted, shares, stand) {
  const { valued } = shares;
  if (!focal.row) {
    if (focal.match === 'not found') return `${wanted} (the focal supplier) has no awards in scope.`;
    if (focal.match === 'ambiguous') return `${wanted} (the focal supplier) matches ${focal.matches} suppliers in the awards, so none was taken as the focal supplier.`;
    return null;
  }
  const f = focal.row;
  const name = `${f.s.name} (the focal supplier)`;
  if (f.tenths === undefined) return `${name} has no recorded awarded value in scope.`;
  const leader = valued[0];
  const unsure = stand === 'unsure' ? ` ${unlistedNote(shares)}, so it may not lead.` : '';
  if (f.value === leader.value) {
    const others = valued.filter((r) => r !== f && r.value === f.value);
    if (others.length) return `${name} is level ${atTop(stand)} with ${list(others.map((r) => r.s.name))}.${unsure}`;
    const next = valued.find((r) => r !== f);
    if (!next) return `${name} is the only supplier with a recorded awarded value.${unsure}`;
    const gap = `${next.s.name}, holds ${shareText(next.tenths, stand)}, ${pct(f.tenths - next.tenths)} points behind`;
    if (stand === 'market') return `${name} leads; the nearest rival, ${gap}.`;
    return `${name} has the most awarded value of the suppliers listed; the next, ${gap}.${unsure}`;
  }
  const behind = `${pct(leader.tenths - f.tenths)} points behind`;
  if (stand === 'market') return `${name} holds ${pct(f.tenths)}%, ${behind} the leader, ${leader.s.name}.`;
  return `${name} holds ${shareText(f.tenths, stand)}, ${behind} ${leader.s.name}, the top supplier listed.`;
}

function headToHead(rows, focalRow) {
  const mine = new Set(focalRow.s.buyers ?? []);
  return rows.filter((r) => r !== focalRow).map((r) => {
    const entry = { rival_name: r.s.name };
    if (has(r.s, 'awarded_value_total_gbp')) entry.awarded_value_total_gbp = r.s.awarded_value_total_gbp;
    if (has(r.s, 'award_count')) entry.award_count = r.s.award_count;
    entry.shared_buyers = [...new Set((r.s.buyers ?? []).filter((b) => mine.has(b)))];
    const win = winText(latest(r.s.sample_notices));
    if (win) entry.recent_win = win;
    return entry;
  });
}

function rivalNarrative(rows, focalRow) {
  const rivals = rows.filter((r) => r !== focalRow);
  if (rivals.length === 0) return 'No rivals were found for the scope.';
  return rivals.map((r) => {
    const buyers = (r.s.buyers ?? []).length ? r.s.buyers.join(', ') : 'not recorded';
    return `- ${r.s.name}: buyers ${buyers}; most recent win ${winText(latest(r.s.sample_notices)) ?? 'not recorded'}.`;
  }).join('\n');
}

// ── Measurement ────────────────────────────────────────────────────────

function supplierOut(row, stand) {
  const out = {};
  for (const k of SUPPLIER_KEYS) {
    if (k === 'share_pct') {
      if (row.tenths !== undefined) out[stand === 'listed' ? 'share_of_listed_pct' : 'share_pct'] = row.tenths / 10;
    } else if (has(row.s, k)) out[k] = row.s[k];
  }
  return out;
}

/** The caveat that says what the shares are of. */
function shareBasis(shares, stand, conc, market, missing) {
  if (stand === 'none') return null;
  const n = shares.valued.length;
  const who = `the ${plural(n, 'supplier')} listed with a value`;
  const left = missing ? ` ${plural(missing, 'listed supplier')} with no recorded value ${missing === 1 ? 'is' : 'are'} left out.` : '';
  if (stand === 'listed') {
    const why = market.gbp === undefined
      ? market.why
      : `their sum is more than the ${money(market.gbp)} total awarded value given, as one award can name several suppliers`;
    return `Shares are of the ${money(shares.base)} awarded to ${who}, not of the market, as ${why}; the top-1 and top-3 share, HHI and concentration aren't known.${left}`;
  }
  const hold = `${who} ${n === 1 ? 'holds' : 'hold'}`;
  let held = `${hold} all of it.`;
  if (shares.unlisted) {
    held = `${hold} ${money(shares.listed)}; the other ${unlistedNote(shares)}`;
    held += conc.hhi === null ? ', so HHI isn\'t given.' : ', and HHI counts the listed suppliers only.';
  }
  const shared = ' A supplier\'s value can include awards it shares with other suppliers, so shares can overstate concentration.';
  return `Shares are of the ${money(shares.base)} total awarded value in scope: ${held}${left}${shared}`;
}

export function measure(input) {
  const errors = [];
  if (!isObject(input)) return { ok: false, errors: [{ path: '/', msg: 'input must be a JSON object', kind: 'input' }] };
  for (const key of Object.keys(input)) if (!TOP_KEYS.has(key)) errors.push({ path: '/', msg: 'unknown top-level key', kind: 'input' });
  if (!Object.hasOwn(COMMANDS, input.command)) errors.push({ path: '/command', msg: 'must be "tenders" or "competitors"', kind: 'input' });
  const checked = checkHandoff(SCHEMA, input.payload);
  if (!checked.ok) for (const e of checked.errors) errors.push({ path: `/payload${e.path === '/' ? '' : e.path}`, msg: e.msg, kind: 'payload' });
  if (errors.length) return { ok: false, errors: errors.slice(0, 50) };

  const payload = checked.payload;
  const market = marketTotalOf(payload.aggregates);
  const shares = rankAndShare(payload.suppliers, market.gbp);
  const { rows, valued } = shares;
  const stand = standing(shares);
  const conc = concentration(shares, stand);
  const series = payload.time_series ?? [];
  const awardCount = series.length && series.every((p) => has(p, 'award_count')) ? series.reduce((sum, p) => sum + p.award_count, 0) : null;

  const aggregates = {};
  if (has(payload.aggregates ?? {}, 'median_award_value_gbp')) aggregates.median_award_value_gbp = payload.aggregates.median_award_value_gbp;
  if (market.gbp !== undefined) aggregates.total_awarded_value_gbp = market.gbp;
  if (conc.top1 !== null) aggregates.top1_share_pct = conc.top1 / 10;
  if (conc.top3 !== null) aggregates.top3_share_pct = conc.top3 / 10;
  if (conc.hhi !== null) aggregates.hhi = conc.hhi;

  const ranked = rows.map((r) => supplierOut(r, stand));
  const basis = shareBasis(shares, stand, conc, market, rows.filter((r) => r.value === undefined).length);

  const fields = { query: payload.query };
  if (has(payload, 'data_current_as_of')) fields.data_current_as_of = payload.data_current_as_of;
  fields.sources = payload.sources;
  fields.suppliers = ranked;
  if (has(payload, 'buyers')) fields.buyers = payload.buyers;
  fields.aggregates = aggregates;
  if (has(payload, 'time_series')) fields.time_series = payload.time_series;
  fields.award_count_total = awardCount;
  fields.caveats = basis ? [...payload.caveats, basis] : payload.caveats;
  if (has(payload, 'degraded_sources')) fields.degraded_sources = payload.degraded_sources;
  fields.concentration_flag = conc.flag;
  fields.source_health = payload.sources.length ? payload.sources.map((s) => `${s.source} (${s.health})`).join(', ') : 'unavailable';

  const measurement = {
    suppliers_listed: rows.length,
    suppliers_with_value: rows.filter((r) => r.value !== undefined).length,
    share_base: valued.length ? (shares.ofMarket ? 'total awarded value' : 'listed suppliers') : null,
    share_base_gbp: valued.length ? shares.base : null,
    unlisted_share_pct: shares.unlisted === null ? null : shares.unlisted / 10,
    standing: stand,
    market_total_from: market.from,
  };
  const partial = partialData(payload);

  if (input.command === 'tenders') {
    fields.incumbency_narrative = incumbency(rows, shares, stand, payload);
    fields.key_findings = [
      marketLine(payload, awardCount, market),
      leaderLine(rows, shares, stand, 'holds') ?? 'No awards were found for the scope.',
      concentrationLine(conc, shares, stand, market),
      partial,
      missingValues(rows, valued),
    ].filter(Boolean);
  } else {
    const supplierFocus = payload.query.focus === 'supplier';
    const focal = supplierFocus ? findFocal(rows, payload.query.supplier) : { row: null };
    if (supplierFocus) {
      if (focal.row) {
        const { buyers: _b, sample_notices: _n, ...summary } = supplierOut(focal.row, stand);
        fields.focal = summary;
      } else fields.focal = null;
      measurement.focal_match = focal.matches ? `ambiguous: ${focal.matches} suppliers match` : focal.match;
    }
    fields.head_to_head = focal.row ? headToHead(rows, focal.row) : [];
    fields.rival_detail_narrative = rivalNarrative(rows, focal.row);
    let nearest = null;
    if (!supplierFocus && valued.length > 1 && tiedLeaders(valued).length === 0 && stand !== 'unsure') {
      nearest = stand === 'market'
        ? `The nearest rival, ${valued[1].s.name}, holds ${pct(valued[1].tenths)}%.`
        : `The next supplier listed, ${valued[1].s.name}, holds ${shareText(valued[1].tenths, stand)}.`;
    }
    fields.key_findings = [
      leaderLine(rows, shares, stand, 'leads with') ?? 'No rivals were found for the scope.',
      supplierFocus ? focalLine(focal, payload.query.supplier, shares, stand) : null,
      concentrationLine(conc, shares, stand, market),
      partial,
      missingValues(rows, valued),
      nearest,
    ].filter(Boolean).slice(0, 5);
  }
  fields.citations = citations(ranked, COMMANDS[input.command]);

  return { ok: true, measured_with: 'tenders-measure.mjs v1', writer_fields: fields, measurement };
}

// ── Command line ───────────────────────────────────────────────────────

export const INTERNAL_FAILURE = { code: 3, output: { ok: false, errors: ['internal failure in tenders-measure.mjs'] } };

const INPUT_NAME = /^tenders-measure-[A-Za-z0-9-]{1,64}\.json$/;
const USAGE = { code: 2, output: { ok: false, errors: ['usage: tenders-measure.mjs [--clean] <input.json>'] } };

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

export function clean(file) {
  let stat;
  try {
    stat = lstatSync(file);
  } catch {
    return { code: 0, output: { ok: true, removed: false } };
  }
  if (!stat.isFile() || !INPUT_NAME.test(basename(file)) || !inArckitTmp(file)) {
    return { code: 2, output: { ok: false, errors: ['--clean removes only .arckit/tmp/tenders-measure-*.json'] } };
  }
  unlinkSync(file);
  return { code: 0, output: { ok: true, removed: true } };
}

export function run(argv, { measureImpl = measure } = {}) {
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
    const result = measureImpl(input);
    return { code: result.ok ? 0 : 1, output: result };
  } catch {
    // Fixed text only: an error message could carry text from the payload.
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
