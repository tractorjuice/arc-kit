#!/usr/bin/env node
/**
 * Score cloud services against the well-architected rubric, apply the
 * region gate and cost the usage the orchestrator sized, the same way every
 * time.
 *
 * Usage: node cloud-research-measure.mjs <input.json>
 *        node cloud-research-measure.mjs --clean <input.json>
 *
 * /arckit:aws-research, /arckit:azure-research and /arckit:gcp-research
 * gather services through reader subagents, whose payloads are validated
 * against schemas/cloud-research-handoff.schema.json. This script takes
 * those payloads and works out the pillar scores and stars, the region gate,
 * the UK gates the uk-gov rubric adds, the monthly cost of the usage given,
 * and the rank within each category. The same input file gives the same
 * output, byte for byte: nothing here reads the clock, the locale, the
 * network or the environment.
 *
 * Every payload is validated again with validate-handoff.mjs's checker, so
 * the figures only ever come from schema-valid, sanitised records. The
 * script parses JSON and does arithmetic. It never runs, evaluates or
 * follows anything in the evidence, and its errors name input positions
 * only, never input text.
 *
 * The input file lives in the project's .arckit/tmp/, never under
 * projects/. A run there makes sure .arckit/tmp/.gitignore ignores the
 * folder; --clean deletes the input when the work is done, and refuses
 * anything but a regular file named cloud-research-measure-*.json in
 * .arckit/tmp/.
 *
 * Input (unknown top-level keys are refused):
 *
 *   {
 *     "rubric": "cloud-research-uk-gov",   or "cloud-research-generic"
 *     "provider": "aws",                   aws, azure or gcp; every payload must match
 *     "required_regions": ["eu-west-2"],   [] when the project names none
 *     "fx": { "USD": 0.79 },               GBP per unit, EUR and USD only
 *     "payloads": [ ReaderPayload, ... ],  the validated reader payloads, unchanged
 *     "usage": [{                          optional: the orchestrator's sizing
 *       "citation_id": "AWS-EKS-1",        the service record's citation ID
 *       "price_index": 0,                  which of its published_unit_prices
 *       "quantity_per_month": 2190         how many of the price's own unit a month
 *     }]
 *   }
 *
 * Rules. A pillar is scored by its rubric rule; a missing fact scores the
 * rule's when_missing and is listed in when_missing_used. The security
 * pillar is capped when no compliance programme is on record (absent, empty
 * or none-found), and security_capped says whether that lowered it. Stars are round(pillar / 20), clamped as the rubric says.
 * The region gate reads every payload's rows for the service: not-available
 * in any required region excludes it; planned or unknown flags it; a region
 * with no row is unchecked, never unavailable; rows that disagree count as
 * unknown. With no required region, every gate reads no-regions-required:
 * nothing was checked, and a gap says so. A usage line costs price x quantity a month (an hourly, monthly,
 * per-request or per-GB price) or price x quantity / 12 (a yearly one);
 * a one-off price is reported apart. Anything it can't cost stays unknown,
 * with the reason: no published price, no usage given, no period, no
 * currency rate, or a currency other than GBP, EUR or USD. An unknown is
 * null, never 0, and a service with one unknown line has no total. Services
 * rank by total score, then lower known monthly cost, then security, then
 * name.
 *
 * A citation ID names one service record: two records under one ID must
 * agree on the service name and the published prices, or the later payload
 * is refused. A usage line must name a record that is kept; one naming only
 * a duplicate service that was dropped is refused, so its sizing is never
 * lost or costed against another record's prices.
 *
 * Exit 0: the measurement as JSON on stdout.
 * Exit 1: {ok:false, errors:[{path, msg, kind}]} for input that fails a check.
 *         kind "payload": a reader payload was refused; drop it, never edit it.
 *         kind "input": a field the orchestrator wrote.
 * Exit 2: {ok:false, errors:[...]} for bad usage or an unreadable file.
 * Exit 3: {ok:false, errors:[...]} for an internal failure.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkHandoff } from './validate-handoff.mjs';
import { checkFx, cmp, dedupeErrors, fold, isNumber, isObject, loadRubric, main, round, scoreRubric } from './measure-rubric.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const SCHEMA = JSON.parse(readFileSync(resolve(__dirname, '..', 'schemas', 'cloud-research-handoff.schema.json'), 'utf8'));
const REGION = new RegExp(SCHEMA.$defs.RegionCode.pattern);
const CITATION_ID = new RegExp(SCHEMA.$defs.CitationId.pattern);
const RUBRICS = ['cloud-research-generic', 'cloud-research-uk-gov'];
const TOP_KEYS = new Set(['rubric', 'provider', 'required_regions', 'fx', 'payloads', 'usage']);
const KNOWN_GATES = new Set(['region_availability', 'uk_region_required', 'uk_assurance_expected']);
const MAX_PAYLOADS = 12;
const MONTHLY = { hour: 1, month: 1, 'per-request': 1, 'per-gb': 1, year: 1 / 12 };

// ── Input checks ───────────────────────────────────────────────────────

function checkInput(input) {
  const errors = [];
  const fail = (path, msg, kind = 'input') => errors.push({ path, msg, kind });
  if (!isObject(input)) {
    fail('/', 'input must be a JSON object');
    return { errors };
  }
  for (const key of Object.keys(input)) if (!TOP_KEYS.has(key)) fail('/', 'unknown top-level key');
  if (!RUBRICS.includes(input.rubric)) fail('/rubric', `must be ${RUBRICS.join(' or ')}`);
  if (!['aws', 'azure', 'gcp'].includes(input.provider)) fail('/provider', 'must be aws, azure or gcp');
  const regions = input.required_regions;
  if (!Array.isArray(regions) || regions.length > 10 || regions.some((r) => typeof r !== 'string' || r.length > 40 || !REGION.test(r))
      || new Set(regions).size !== regions.length) {
    fail('/required_regions', 'must be a list of 0 to 10 distinct region codes');
  }
  const fx = checkFx(input.fx, fail);

  const payloads = [];
  if (!Array.isArray(input.payloads) || input.payloads.length === 0 || input.payloads.length > MAX_PAYLOADS) {
    fail('/payloads', `must be a list of 1 to ${MAX_PAYLOADS} reader payloads`);
  } else {
    input.payloads.forEach((raw, i) => {
      const result = checkHandoff(SCHEMA, raw);
      if (!result.ok) {
        for (const e of result.errors) fail(`/payloads/${i}${e.path === '/' ? '' : e.path}`, e.msg, 'payload');
        return;
      }
      if (result.payload.provider !== input.provider) {
        fail(`/payloads/${i}/provider`, 'is not the provider this run researches', 'payload');
        return;
      }
      payloads.push({ ...result.payload, __index: i });
    });
  }

  // A citation ID names one service record: usage lines match on it, and
  // every record under it is costed against the same prices.
  const owner = new Map();
  for (const p of payloads) {
    p.services.forEach((s, j) => {
      const prior = owner.get(s.citation_id);
      const prices = canonical(s.evidence.published_unit_prices ?? []);
      if (!prior) owner.set(s.citation_id, { name: fold(s.service_name), prices, service: s });
      else if (prior.name !== fold(s.service_name)) {
        fail(`/payloads/${p.__index}/services/${j}/citation_id`, 'is already used for a different service', 'payload');
      } else if (prior.prices !== prices) {
        fail(`/payloads/${p.__index}/services/${j}/citation_id`, 'is already used for a service record with different published prices', 'payload');
      }
    });
  }

  const refused = errors.some((e) => e.kind === 'payload');
  const merged = refused ? null : mergeCategories(payloads);
  const usage = new Map();
  const lines = input.usage ?? [];
  if (!Array.isArray(lines) || lines.length > 200) fail('/usage', 'must be a list of at most 200 lines');
  else lines.forEach((line, i) => {
    const at = `/usage/${i}`;
    if (!isObject(line) || Object.keys(line).some((k) => !['citation_id', 'price_index', 'quantity_per_month'].includes(k))) {
      return fail(at, 'must be { citation_id, price_index, quantity_per_month }');
    }
    if (typeof line.citation_id !== 'string' || line.citation_id.length > 32 || !CITATION_ID.test(line.citation_id)) {
      return fail(`${at}/citation_id`, 'must be a citation ID');
    }
    // A refused payload is the error to fix; its services aren't checked against usage.
    if (refused) return undefined;
    const svc = owner.get(line.citation_id)?.service;
    if (!svc) return fail(`${at}/citation_id`, 'matches no service record');
    if (!merged.keptIds.has(line.citation_id)) {
      return fail(`${at}/citation_id`, 'names only a duplicate service record that was dropped; size the kept record instead');
    }
    const prices = svc.evidence.published_unit_prices ?? [];
    if (!Number.isInteger(line.price_index) || line.price_index < 0 || line.price_index >= prices.length) {
      return fail(`${at}/price_index`, 'must index one of the service\'s published unit prices');
    }
    if (!isNumber(line.quantity_per_month, 0, 1e12)) return fail(`${at}/quantity_per_month`, 'must be a number from 0');
    const list = usage.get(line.citation_id) ?? [];
    if (list.some((l) => l.price_index === line.price_index)) return fail(at, 'prices the same line twice');
    list.push(line);
    usage.set(line.citation_id, list);
  });
  return { errors, payloads, fx, usage, merged, regions: Array.isArray(regions) ? regions : [] };
}

/** JSON with sorted keys, so two records' price lists compare by content. */
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (isObject(value)) return `{${Object.keys(value).sort(cmp).map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}

/**
 * Two payloads for one category are one category; a service listed twice in
 * it is one service, the first record kept and the rest reported as gaps.
 */
function mergeCategories(payloads) {
  const categories = new Map();
  const duplicates = [];
  const keptIds = new Set();
  for (const p of payloads) {
    const key = fold(p.research_category);
    if (!categories.has(key)) categories.set(key, { research_category: p.research_category, services: [] });
    const cat = categories.get(key);
    for (const s of p.services) {
      const kept = cat.services.find((x) => fold(x.service_name) === fold(s.service_name));
      if (kept) {
        duplicates.push({ kind: 'duplicate-service', research_category: cat.research_category, service_name: s.service_name,
          kept: kept.citation_id, ignored: s.citation_id });
      } else {
        cat.services.push(s);
        keptIds.add(s.citation_id);
      }
    }
  }
  return { categories, duplicates, keptIds };
}

// ── Costs ──────────────────────────────────────────────────────────────

function costLine(price, line, ctx) {
  const base = {
    price_index: line.price_index,
    unit: price.unit,
    period: price.period ?? null,
    pricing_option: price.pricing_option ?? null,
    region_code: price.region_code ?? null,
    price: price.price,
    currency: price.currency,
    quantity_per_month: line.quantity_per_month,
  };
  const notes = [];
  if (price.region_code && ctx.regions.length && !ctx.regions.includes(price.region_code)) notes.push(`priced for ${price.region_code}, not a required region`);
  const unknown = (why) => ({ ...base, monthly_gbp: null, one_off_gbp: null, note: [why, ...notes].join('; ') });
  if (!price.period) return unknown('price period not recorded');
  const rate = price.currency === 'GBP' ? 1 : price.currency === 'other' ? null : ctx.fx[price.currency] ?? null;
  if (rate === null) return unknown(price.currency === 'other' ? 'currency other than GBP, EUR or USD' : `no ${price.currency} rate given`);
  if (price.currency !== 'GBP') notes.push(`converted from ${price.currency} at ${rate}`);
  const gbp = price.price * line.quantity_per_month * rate;
  if (price.period === 'one-off') return { ...base, monthly_gbp: null, one_off_gbp: round(gbp, 2), note: ['one-off, not monthly', ...notes].join('; ') };
  if (price.period === 'year') notes.unshift('yearly price spread over 12 months');
  return { ...base, monthly_gbp: round(gbp * MONTHLY[price.period], 2), one_off_gbp: null, note: notes.join('; '), _exact: gbp * MONTHLY[price.period] };
}

function estimate(service, ctx) {
  const prices = service.evidence.published_unit_prices ?? [];
  const lines = (ctx.usage.get(service.citation_id) ?? []).slice().sort((a, b) => a.price_index - b.price_index);
  if (!prices.length) return { estimated_monthly_gbp: null, one_off_gbp: null, estimate_basis: 'unknown: no published price', cost_lines: [] };
  if (!lines.length) return { estimated_monthly_gbp: null, one_off_gbp: null, estimate_basis: 'unknown: no usage given for its published prices', cost_lines: [] };
  const costed = lines.map((l) => costLine(prices[l.price_index], l, ctx));
  const unknown = costed.filter((c) => c.monthly_gbp === null && c.one_off_gbp === null);
  const cost_lines = costed.map(({ _exact, ...c }) => c);
  const oneOff = costed.filter((c) => c.one_off_gbp !== null);
  const oneOffTotal = oneOff.length ? round(oneOff.reduce((n, c) => n + c.one_off_gbp, 0), 2) : null;
  if (unknown.length) {
    return { estimated_monthly_gbp: null, one_off_gbp: oneOffTotal, cost_lines,
      estimate_basis: `unknown: ${[...new Set(unknown.map((c) => c.note))].join('; ')}` };
  }
  const monthly = costed.filter((c) => c.monthly_gbp !== null);
  return {
    estimated_monthly_gbp: monthly.length ? round(monthly.reduce((n, c) => n + c._exact, 0), 2) : null,
    one_off_gbp: oneOffTotal,
    estimate_basis: monthly.length
      ? `orchestrator sizing x published unit prices: ${monthly.length} line${monthly.length === 1 ? '' : 's'}`
      : 'unknown: only one-off prices were sized',
    cost_lines,
  };
}

// ── Gates ──────────────────────────────────────────────────────────────

/** Each required region's status for a service, from every payload's rows. */
function regionStatus(service, rows, regions, conflicts, category) {
  return regions.map((region) => {
    const hits = rows.filter((r) => fold(r.service_name) === fold(service.service_name) && r.region_code === region);
    if (!hits.length) return { region_code: region, status: null, citation_id: null };
    const statuses = [...new Set(hits.map((h) => h.status))];
    const ids = [...new Set(hits.map((h) => h.citation_id))].sort(cmp);
    if (statuses.length > 1) {
      conflicts.push({ kind: 'region-conflict', research_category: category, service_name: service.service_name, region_code: region, citation_ids: ids });
      return { region_code: region, status: 'unknown', citation_id: ids[0], note: 'readers disagree; counted as unknown' };
    }
    return { region_code: region, status: statuses[0], citation_id: ids[0] };
  });
}

function regionGate(gate, statuses) {
  if (!statuses.length) return { status: 'no-regions-required', regions: [], unchecked_regions: [], blocking: [] };
  const blocking = statuses.filter((s) => gate.blocking_values.includes(s.status));
  const warning = statuses.filter((s) => gate.warning_values.includes(s.status));
  const unchecked = statuses.filter((s) => s.status === null).map((s) => s.region_code);
  const status = blocking.length ? 'excluded' : warning.length ? 'flagged' : unchecked.length ? 'unchecked' : 'available';
  return { status, regions: statuses, unchecked_regions: unchecked, blocking };
}

function ukGates(rubric, service, rows) {
  const out = {};
  const residency = rubric.gates.uk_region_required;
  if (residency) {
    // Read each UK region as the region gate does, so rows that disagree are unknown, not confirmed.
    const met = regionStatus(service, rows, residency.against, [], null).some((r) => r.status === residency.require_status);
    out.uk_region_required = { met, ...(met ? {} : { flag: residency.on_missing }) };
  }
  const assurance = rubric.gates.uk_assurance_expected;
  if (assurance) {
    const held = (service.evidence.compliance_programmes ?? []).filter((p) => assurance.expected_any.includes(p));
    out.uk_assurance_expected = { met: held.length > 0, held, ...(held.length ? {} : { flag: assurance.on_missing }) };
  }
  return out;
}

// ── Measurement ────────────────────────────────────────────────────────

export function measure(input) {
  const checked = checkInput(input);
  if (checked.errors.length) return { ok: false, errors: dedupeErrors(checked.errors) };
  const { payloads, fx, usage, regions, merged } = checked;
  const rubric = loadRubric(input.rubric, RUBRICS);
  if (Object.keys(rubric.gates).some((g) => !KNOWN_GATES.has(g))) throw new Error('rubric gate this script does not apply');
  const { stars_divisor: divisor, stars_min: lo, stars_max: hi } = rubric.rendering;
  const ctx = { fx, usage, regions };
  const rows = payloads.flatMap((p) => p.regional_availability ?? []);
  const { categories, duplicates } = merged;
  const gaps = [...duplicates];
  if (!regions.length) gaps.push({ kind: 'no-regions-required', reason: 'the project names no required region, so no region was checked' });

  const outCategories = [];
  const tops = [];
  for (const cat of categories.values()) {
    const measured = cat.services.map((service) => {
      const ev = service.evidence;
      const facts = {
        evidence: ev,
        sdk_language_count: Array.isArray(ev.sdk_languages) ? ev.sdk_languages.filter((l) => l !== 'none-found').length : undefined,
        published_price_count: Array.isArray(ev.published_unit_prices) ? ev.published_unit_prices.length : undefined,
      };
      const s = scoreRubric(rubric, facts);
      const gate = regionGate(rubric.gates.region_availability, regionStatus(service, rows, regions, gaps, cat.research_category));
      return {
        service_name: service.service_name,
        total_score: s.total,
        pillar_scores: s.scores,
        pillar_stars: Object.fromEntries(Object.entries(s.scores).map(([k, v]) => [k, Math.min(hi, Math.max(lo, Math.round(v / divisor)))])),
        pillar_evidence: s.signals,
        security_capped: s.capped,
        when_missing_used: s.missing,
        lifecycle_status: ev.lifecycle_status ?? null,
        region_gate: { status: gate.status, regions: gate.regions },
        ...(Object.keys(rubric.gates).length > 1 ? { uk_gates: ukGates(rubric, service, rows) } : {}),
        ...estimate(service, ctx),
        citation_id: service.citation_id,
        service_record: service,
        _gate: gate,
      };
    });
    const kept = measured.filter((m) => m._gate.status !== 'excluded');
    kept.sort((a, b) => b.total_score - a.total_score
      || (a.estimated_monthly_gbp ?? Infinity) - (b.estimated_monthly_gbp ?? Infinity)
      || b.pillar_scores.security - a.pillar_scores.security
      || cmp(fold(a.service_name), fold(b.service_name)) || cmp(a.citation_id, b.citation_id));
    const scored = kept.map(({ _gate, ...m }, i) => ({ rank: i + 1, ...m }));
    const excluded = measured.filter((m) => m._gate.status === 'excluded')
      .sort((a, b) => cmp(fold(a.service_name), fold(b.service_name)) || cmp(a.citation_id, b.citation_id))
      .map((m) => ({
        service_name: m.service_name,
        reason: `not available in ${m._gate.blocking.map((b) => b.region_code).join(', ')}`,
        citation_id: m._gate.blocking[0].citation_id,
        citation_ids: [...new Set(m._gate.blocking.map((b) => b.citation_id))].sort(cmp),
        service_citation_id: m.citation_id,
      }));

    if (!measured.length) gaps.push({ kind: 'category', research_category: cat.research_category, reason: 'no services found' });
    else if (!scored.length) gaps.push({ kind: 'category', research_category: cat.research_category, reason: 'every service is excluded on region' });
    for (const m of measured) {
      if (m._gate.unchecked_regions.length) {
        gaps.push({ kind: 'region-unchecked', research_category: cat.research_category, service_name: m.service_name, regions: m._gate.unchecked_regions });
      }
    }
    for (const m of scored) {
      if (m.estimated_monthly_gbp === null) {
        gaps.push({ kind: 'price', research_category: cat.research_category, service_name: m.service_name, citation_id: m.citation_id, reason: m.estimate_basis });
      }
    }
    if (scored.length) tops.push(scored[0]);
    outCategories.push({ research_category: cat.research_category, scored_services: scored, excluded_services: excluded });
  }

  // The headline estimate: the top-ranked service in each category, each service counted once.
  const seen = new Set();
  const inTotal = tops.filter((t) => !seen.has(t.citation_id) && seen.add(t.citation_id));
  const unknownTop = inTotal.filter((t) => t.estimated_monthly_gbp === null);
  const estimate_total = {
    estimated_monthly_gbp: inTotal.length && !unknownTop.length ? round(inTotal.reduce((n, t) => n + t.estimated_monthly_gbp, 0), 2) : null,
    services: inTotal.map((t) => t.citation_id),
    unknown: unknownTop.map((t) => t.citation_id),
    basis: !inTotal.length ? 'unknown: no service is ranked'
      : unknownTop.length ? 'unknown: a top-ranked service has no estimate'
        : 'sum of the top-ranked service in each category',
  };

  return {
    ok: true,
    measured_with: 'cloud-research-measure.mjs v1',
    rubric: `${rubric.name} v${rubric.version}`,
    provider: input.provider,
    required_regions: regions,
    categories: outCategories,
    estimate_total,
    gaps,
    reader_errors: payloads.flatMap((p) => p.errors.map((e) => ({ research_category: p.research_category, url: e.url, reason: e.reason }))),
    unfetched_urls: [...new Set(payloads.flatMap((p) => p.unfetched_urls ?? []))].sort(cmp),
  };
}

main(import.meta.url, 'cloud-research-measure', measure);
