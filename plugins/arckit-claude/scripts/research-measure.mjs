#!/usr/bin/env node
/**
 * Measure research options against a project's requirements, the same way
 * every time.
 *
 * Usage: node research-measure.mjs <input.json>
 *
 * /arckit:research gathers options through reader subagents, whose payloads
 * are validated against schemas/research-handoff.schema.json. This script
 * takes those options plus the orchestrator's project profile and works out
 * coverage, what each option meets and lacks, 3-year costs, deduplication,
 * reading order, traceability and the per-category market counts. The same
 * input file gives the same output, byte for byte: nothing here reads the
 * clock, the locale, the network or the environment.
 *
 * Every option is validated again here with validate-handoff.mjs's checker,
 * so the figures only ever come from schema-valid, sanitised records, however
 * the input file was put together. The script parses JSON and does
 * arithmetic. It never runs, evaluates or follows anything in the evidence,
 * and its errors name input positions only, never input text.
 *
 * Input (unknown top-level keys are refused):
 *
 *   {
 *     "year": 2026,                    company age = year - founded_year
 *     "user_count": 250,               or null: a per-user price is then unknown
 *     "fx": { "USD": 0.79 },           GBP per unit, EUR and USD only; a price in
 *                                      a currency with no rate is unknown
 *     "project_profile": { ... },      the Step 2 profile; these keys are used:
 *                                      required_certifications, required_protocols,
 *                                      required_auth_methods, stack_languages,
 *                                      preferred_procurement_vehicles,
 *                                      uk_data_residency_required, public_facing,
 *                                      budget_gbp_max, team_day_rate_gbp
 *     "categories": [{
 *       "research_category": "Appointment booking",
 *       "required_capabilities": ["appointment-booking"],
 *       "requirements": [{ "id": "FR-001", "capabilities": ["appointment-booking"] }],
 *       "build_effort_person_weeks": 40,         or null
 *       "options": [ OptionRecord, ... ]         from the validated payloads
 *     }],
 *     "tier_choice": { "<citation_id>": "<tier_name>" },   optional; or
 *                    { "<citation_id>": { "tier": "...", "support_tier": "..." } }
 *     "price_records": [ OptionRecord, ... ]   optional: the G-Cloud price reader's
 *   }
 *
 * Cost rules. A tier costs price x 36 (month), x 3 (year) or x 1 (one-off),
 * times user_count for a per-user unit, plus published_setup_fee once, then
 * converted at the given rate and rounded to the penny. A one-off tier adds a
 * support tier only when tier_choice names one. The tier costed is the one
 * tier_choice names; otherwise the only priced tier, or the second-cheapest
 * priced tier. Free open source with no tier is 0 for licences only. Anything
 * else stays unknown, with the reason: a custom quote, no published price, no
 * currency, a currency with no rate, a per-user price with no user count, a
 * per-transaction or per-GB price (no volume), or a tier with no period. An
 * unknown is null, never 0 and never part of a range.
 *
 * Exit 0: the measurement as JSON on stdout.
 * Exit 1: {ok:false, errors:[{path, msg}]} for input that fails a check.
 * Exit 2: {ok:false, errors:[...]} for bad usage or an unreadable file.
 */
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkHandoff } from './validate-handoff.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const SCHEMA = JSON.parse(
  readFileSync(resolve(__dirname, '..', 'schemas', 'research-handoff.schema.json'), 'utf8'),
);
const DEFS = SCHEMA.$defs;
const EV = DEFS.Evidence.properties;
const enumOf = (prop) => new Set(EV[prop].items ? EV[prop].items.enum : EV[prop].enum);
const ENUMS = {
  capabilities: enumOf('capabilities'),
  certifications: enumOf('certifications'),
  protocols: enumOf('integration_protocols'),
  auth: enumOf('auth_methods'),
  languages: enumOf('sdk_languages'),
  vehicles: enumOf('procurement_vehicles'),
};
const PROPER_NAME = new RegExp(DEFS.ProperName.pattern);
const CITATION_ID = new RegExp(DEFS.CitationId.pattern);
const CATEGORY = new RegExp(SCHEMA.properties.research_category.pattern);
const REQUIREMENT_ID = /^[A-Z][A-Z0-9]{0,9}(?:-[A-Z0-9]{1,10}){1,3}$/;
const TOP_KEYS = new Set(['year', 'user_count', 'fx', 'project_profile', 'categories', 'tier_choice', 'price_records']);
const CATEGORY_KEYS = new Set(['research_category', 'required_capabilities', 'requirements', 'build_effort_person_weeks', 'options']);
const MAX_CATEGORIES = 12;
const MAX_OPTIONS = 100;
const PROFILE_LISTS = {
  required_certifications: 'certifications',
  required_protocols: 'protocols',
  required_auth_methods: 'auth',
  stack_languages: 'languages',
  preferred_procurement_vehicles: 'vehicles',
};

// ── Input checks ───────────────────────────────────────────────────────

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNumber = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

function checkInput(input) {
  const errors = [];
  const fail = (path, msg) => errors.push({ path, msg });
  if (!isObject(input)) {
    fail('/', 'input must be a JSON object');
    return { errors };
  }
  for (const key of Object.keys(input)) {
    if (!TOP_KEYS.has(key)) fail('/', 'unknown top-level key');
  }
  if (!Number.isInteger(input.year) || input.year < 1900 || input.year > 2100) fail('/year', 'must be an integer year');
  if (input.user_count !== null && !(Number.isInteger(input.user_count) && input.user_count >= 1 && input.user_count <= 100_000_000)) {
    fail('/user_count', 'must be a positive integer or null');
  }
  const fx = input.fx ?? {};
  if (!isObject(fx)) fail('/fx', 'must be an object');
  else {
    for (const [cur, rate] of Object.entries(fx)) {
      if (cur !== 'EUR' && cur !== 'USD') fail('/fx', 'only EUR and USD rates are accepted');
      else if (!isNumber(rate, 1e-6, 1000)) fail(`/fx/${cur}`, 'must be a positive number');
    }
  }
  const profile = input.project_profile;
  if (!isObject(profile)) fail('/project_profile', 'must be an object');
  else {
    for (const [key, set] of Object.entries(PROFILE_LISTS)) {
      const list = profile[key] ?? [];
      if (!Array.isArray(list) || list.some((v) => !ENUMS[set].has(v))) fail(`/project_profile/${key}`, 'must be a list of schema enum values');
    }
    for (const key of ['uk_data_residency_required', 'public_facing']) {
      if (profile[key] !== undefined && typeof profile[key] !== 'boolean') fail(`/project_profile/${key}`, 'must be true or false');
    }
    for (const key of ['budget_gbp_max', 'team_day_rate_gbp']) {
      if (profile[key] !== undefined && profile[key] !== null && !isNumber(profile[key], 0, 1e12)) fail(`/project_profile/${key}`, 'must be a number or null');
    }
  }

  const categories = [];
  if (!Array.isArray(input.categories) || input.categories.length === 0 || input.categories.length > MAX_CATEGORIES) {
    fail('/categories', `must be a list of 1 to ${MAX_CATEGORIES} categories`);
  } else {
    input.categories.forEach((cat, i) => {
      const at = `/categories/${i}`;
      if (!isObject(cat)) return fail(at, 'must be an object');
      for (const key of Object.keys(cat)) if (!CATEGORY_KEYS.has(key)) fail(at, 'unknown key');
      if (typeof cat.research_category !== 'string' || !CATEGORY.test(cat.research_category)) fail(`${at}/research_category`, 'must match the schema pattern');
      const req = cat.required_capabilities;
      if (!Array.isArray(req) || req.some((v) => !ENUMS.capabilities.has(v))) fail(`${at}/required_capabilities`, 'must be a list of capability tags');
      const reqs = cat.requirements ?? [];
      if (!Array.isArray(reqs)) fail(`${at}/requirements`, 'must be a list');
      else reqs.forEach((r, j) => {
        if (!isObject(r) || typeof r.id !== 'string' || r.id.length > 32 || !REQUIREMENT_ID.test(r.id)) fail(`${at}/requirements/${j}/id`, 'must be a requirement ID');
        else if (!Array.isArray(r.capabilities) || r.capabilities.some((v) => !ENUMS.capabilities.has(v))) fail(`${at}/requirements/${j}/capabilities`, 'must be a list of capability tags');
      });
      const weeks = cat.build_effort_person_weeks;
      if (weeks !== undefined && weeks !== null && !isNumber(weeks, 0, 100_000)) fail(`${at}/build_effort_person_weeks`, 'must be a number or null');
      const options = validOptions(cat.options, `${at}/options`, fail);
      categories.push({ ...cat, requirements: Array.isArray(reqs) ? reqs : [], options });
    });
  }

  const tierChoice = input.tier_choice ?? {};
  if (!isObject(tierChoice)) fail('/tier_choice', 'must be an object');
  else {
    for (const [id, choice] of Object.entries(tierChoice)) {
      const at = '/tier_choice';
      if (!CITATION_ID.test(id) || id.length > 32) { fail(at, 'keys must be citation IDs'); continue; }
      const names = typeof choice === 'string' ? [choice] : isObject(choice) ? [choice.tier, choice.support_tier] : [null];
      if (isObject(choice) && Object.keys(choice).some((k) => k !== 'tier' && k !== 'support_tier')) fail(at, 'unknown key in a choice');
      if (names.some((n, k) => (k === 0 || n !== undefined) && (typeof n !== 'string' || n.length > 128 || !PROPER_NAME.test(n)))) {
        fail(at, 'each choice must name a tier');
      }
    }
  }

  const priceRecords = input.price_records === undefined ? [] : validOptions(input.price_records, '/price_records', fail);
  const seen = new Set();
  for (const rec of priceRecords) {
    if (seen.has(rec.citation_id)) fail('/price_records', 'two price records share a citation_id');
    seen.add(rec.citation_id);
  }
  return { errors, categories, priceRecords, tierChoice: isObject(tierChoice) ? tierChoice : {} };
}

/** Each option checked against the reader schema; the sanitised copies are what get measured. */
function validOptions(options, at, fail) {
  if (!Array.isArray(options) || options.length > MAX_OPTIONS) {
    fail(at, `must be a list of at most ${MAX_OPTIONS} options`);
    return [];
  }
  const out = [];
  options.forEach((opt, j) => {
    const result = checkHandoff(SCHEMA, { research_category: 'Measured options', options: [opt], errors: [] });
    if (result.ok) out.push(result.payload.options[0]);
    else for (const e of result.errors) fail(`${at}/${j}${e.path.replace(/^\/options\/0/, '')}`, e.msg);
  });
  return out;
}

// ── Measurement ────────────────────────────────────────────────────────

const round = (n, places) => {
  const f = 10 ** places;
  return Math.round(n * f) / f;
};
const fold = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();
const keyOf = (o) => `${fold(o.vendor_name)}\u0000${fold(o.product_name)}`;
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const label = (o) => `${o.vendor_name} / ${o.product_name}`;
const named = (o) => `${o.product_name} (${o.vendor_name}) [${o.citation_id}]`;

const PERIOD_FACTOR = { month: 36, year: 3, 'one-off': 1 };

/** 3-year cost of one tier in GBP, or null with the reason. */
export function tierCost(tier, evidence, ctx) {
  if (!tier.period) return { gbp: null, note: 'tier period not recorded' };
  const unit = tier.unit ?? 'flat';
  if (unit === 'per-transaction' || unit === 'per-gb') return { gbp: null, note: `priced ${unit}; no volume given` };
  let units = 1;
  if (unit === 'per-user') {
    if (ctx.userCount === null || ctx.userCount === undefined) return { gbp: null, note: 'per-user price and no user count' };
    units = ctx.userCount;
  }
  const currency = evidence.pricing_currency;
  let rate = null;
  if (currency === 'GBP') rate = 1;
  else if (currency === 'EUR' || currency === 'USD') rate = ctx.fx[currency] ?? null;
  if (!currency) return { gbp: null, note: 'currency not recorded' };
  if (rate === null) return { gbp: null, note: currency === 'other' ? 'currency other than GBP, EUR or USD' : `no ${currency} rate given` };
  const native = tier.price * PERIOD_FACTOR[tier.period] * units + (evidence.published_setup_fee ?? 0);
  return { gbp: round(native * rate, 2), note: currency === 'GBP' ? '' : `converted from ${currency} at ${rate}` };
}

/** The option's 3-year cost: the figure, the basis, and every tier's own figure. */
export function optionCost(option, ctx) {
  const ev = option.evidence;
  const tiers = ev.pricing_tiers ?? [];
  const costs = tiers.map((t) => ({ tier_name: t.tier_name, ...tierCost(t, ev, ctx) }));
  const tierCosts = costs.map((c) => ({ tier_name: c.tier_name, tco_3yr_gbp: c.gbp, note: c.note }));
  const result = (gbp, basis) => ({ tco_3yr_gbp: gbp, tco_basis: basis, tier_costs: tierCosts });

  if (ev.pricing_model === 'custom-quote') return result(null, 'unknown: custom quote, no published price');
  if (tiers.length === 0) {
    if (ev.pricing_model === 'free-open-source') return result(0, 'free open-source licence: 0 for licences; excludes hosting and support');
    return result(null, 'unknown: no published price');
  }

  const choice = ctx.tierChoice[option.citation_id];
  if (choice !== undefined) {
    const tierName = typeof choice === 'string' ? choice : choice.tier;
    const index = tiers.findIndex((t) => t.tier_name === tierName);
    if (index === -1) return result(null, `unknown: chosen tier ${tierName} is not in the evidence`);
    const chosen = costs[index];
    if (chosen.gbp === null) return result(null, `unknown: tier ${tierName}: ${chosen.note}`);
    let gbp = chosen.gbp;
    let basis = `tier ${tierName}, chosen for the project's scale`;
    if (typeof choice === 'object' && choice.support_tier !== undefined) {
      const s = tiers.findIndex((t) => t.tier_name === choice.support_tier);
      if (s === -1) return result(null, `unknown: support tier ${choice.support_tier} is not in the evidence`);
      // The setup fee is counted once, in the main tier.
      const support = tierCost(tiers[s], { ...ev, published_setup_fee: 0 }, ctx);
      if (support.gbp === null) return result(null, `unknown: support tier ${choice.support_tier}: ${support.note}`);
      gbp = round(gbp + support.gbp, 2);
      basis += `, plus support tier ${choice.support_tier}`;
    }
    return result(gbp, withNote(basis, chosen.note));
  }

  const priced = costs
    .map((c, i) => ({ ...c, i }))
    .filter((c) => c.gbp !== null)
    .sort((a, b) => a.gbp - b.gbp || cmp(a.tier_name, b.tier_name) || a.i - b.i);
  if (priced.length === 0) {
    const reasons = [...new Set(costs.map((c) => c.note))].join('; ');
    return result(null, `unknown: ${reasons}`);
  }
  const pick = priced.length === 1 ? priced[0] : priced[1];
  const how = priced.length === 1
    ? `tier ${pick.tier_name}, the only priced tier`
    : `tier ${pick.tier_name}, the second-cheapest of ${priced.length} priced tiers; no tier was chosen for the project's scale`;
  return result(pick.gbp, withNote(how, pick.note));
}

const withNote = (basis, note) => (note ? `${basis}; ${note}` : basis);

/** Required values the option has, lacks, or doesn't record at all. */
function compare(required, recorded, field, meets, lacks, notEvidenced) {
  if (required.length === 0) return;
  if (!Array.isArray(recorded)) {
    notEvidenced.push(field);
    return;
  }
  for (const value of required) (recorded.includes(value) ? meets : lacks).push(value);
}

export function measureOption(option, category, ctx) {
  const ev = option.evidence;
  const profile = ctx.profile;
  const meets = [];
  const lacks = [];
  const notEvidenced = [];

  const required = category.required_capabilities;
  let coverage;
  if (!Array.isArray(ev.capabilities)) {
    coverage = { share: null, covered: [], missing: [], additional: [] };
    if (required.length) notEvidenced.push('capabilities');
  } else {
    const covered = required.filter((c) => ev.capabilities.includes(c));
    coverage = {
      share: required.length ? round(covered.length / required.length, 4) : null,
      covered,
      missing: required.filter((c) => !ev.capabilities.includes(c)),
      additional: ev.capabilities.filter((c) => !required.includes(c)),
    };
  }

  compare(profile.required_certifications ?? [], ev.certifications, 'certifications', meets, lacks, notEvidenced);
  if (profile.uk_data_residency_required === true) {
    if (ev.uk_data_residency === undefined) notEvidenced.push('uk data residency');
    else (ev.uk_data_residency ? meets : lacks).push('uk-data-residency');
  }
  if (ev.gdpr_dpa_available === undefined) notEvidenced.push('gdpr data processing agreement');
  else (ev.gdpr_dpa_available ? meets : lacks).push('gdpr-dpa');
  compare(profile.required_protocols ?? [], ev.integration_protocols, 'integration protocols', meets, lacks, notEvidenced);
  compare(profile.required_auth_methods ?? [], ev.auth_methods, 'auth methods', meets, lacks, notEvidenced);
  const stack = profile.stack_languages ?? [];
  if (stack.length) {
    if (!Array.isArray(ev.sdk_languages)) notEvidenced.push('sdk languages');
    else {
      const sdks = stack.filter((l) => ev.sdk_languages.includes(l));
      if (sdks.length) meets.push(...sdks.map((l) => `sdk-${l}`));
      else lacks.push(`sdk in ${stack.join(' or ')}`);
    }
  }
  compare(profile.preferred_procurement_vehicles ?? [], ev.procurement_vehicles, 'procurement vehicles', meets, lacks, notEvidenced);
  if (profile.public_facing === true) {
    const w = ev.wcag_conformance;
    if (w === undefined) notEvidenced.push('wcag conformance');
    else if (w === 'wcag-2.1-aa' || w === 'wcag-2.2-aa') meets.push(w);
    else lacks.push('wcag-2.1-aa');
  }
  for (const [field, name] of [['data_export_formats', 'data export formats'], ['licence', 'licence'], ['deployment_models', 'deployment models']]) {
    if (ev[field] === undefined) notEvidenced.push(name);
  }

  const cost = optionCost(option, ctx);
  const max = profile.budget_gbp_max;
  return {
    vendor_name: option.vendor_name,
    product_name: option.product_name,
    option_type: option.option_type,
    citation_ids: [],
    coverage,
    meets,
    lacks,
    not_evidenced: notEvidenced,
    tco_3yr_gbp: cost.tco_3yr_gbp,
    tco_basis: cost.tco_basis,
    tier_costs: cost.tier_costs,
    over_budget: typeof max === 'number' && cost.tco_3yr_gbp !== null ? cost.tco_3yr_gbp > max : null,
    company_age_years: ev.founded_year !== undefined ? ctx.year - ev.founded_year : null,
    option_record: option,
  };
}

const reaches70 = (o) => o.coverage.share !== null && o.coverage.covered.length * 10 >= (o.coverage.covered.length + o.coverage.missing.length) * 7;
const isFull = (o) => o.coverage.share === 1;

function buildOption(weeks, rate) {
  if (typeof weeks !== 'number' || typeof rate !== 'number') {
    return { effort_person_weeks: weeks ?? null, build_cost_gbp: null, run_cost_3yr_gbp: null, build_tco_3yr_gbp: null,
      basis: 'no build estimate: effort or team day rate not given' };
  }
  const build = round(weeks * rate * 5, 2);
  const run = round(build * 0.2 * 3, 2);
  return {
    effort_person_weeks: weeks,
    build_cost_gbp: build,
    run_cost_3yr_gbp: run,
    build_tco_3yr_gbp: round(build + run, 2),
    basis: `orchestrator estimate, not vendor-sourced: ${weeks} person-weeks x ${rate} GBP a day x 5 days, plus run cost at 20% of build a year for 3 years`,
  };
}

export function measure(input) {
  const checked = checkInput(input);
  if (checked.errors.length) return { ok: false, errors: dedupeErrors(checked.errors) };
  const { categories, priceRecords, tierChoice } = checked;
  const ctx = {
    year: input.year,
    userCount: input.user_count,
    fx: input.fx ?? {},
    profile: input.project_profile,
    tierChoice,
  };

  // Prices from the G-Cloud price reader: copy only the pricing fields, by citation_id.
  const PRICE_FIELDS = ['pricing_model', 'pricing_currency', 'pricing_tiers', 'published_setup_fee'];
  const matchedPrices = new Set();
  const priceById = new Map(priceRecords.map((r) => [r.citation_id, r]));
  for (const cat of categories) {
    cat.options = cat.options.map((opt) => {
      const rec = priceById.get(opt.citation_id);
      if (!rec) return opt;
      matchedPrices.add(rec.citation_id);
      const evidence = { ...opt.evidence };
      for (const f of PRICE_FIELDS) if (rec.evidence[f] !== undefined) evidence[f] = rec.evidence[f];
      return { ...opt, evidence, priced_from: rec.citation_id };
    });
  }

  // Citation IDs per product, across every category.
  const citations = new Map();
  for (const cat of categories) {
    for (const opt of cat.options) {
      const ids = citations.get(keyOf(opt)) ?? new Set();
      ids.add(opt.citation_id);
      if (opt.priced_from) ids.add(`${opt.priced_from}-PRICE`);
      citations.set(keyOf(opt), ids);
    }
  }

  const outCategories = [];
  const gaps = [];
  const trace = new Map();
  for (const cat of categories) {
    // A product found twice in one category is one option: the first record
    // stands, and a later one only fills evidence fields the first lacks.
    const byKey = new Map();
    for (const opt of cat.options) {
      const first = byKey.get(keyOf(opt));
      if (!first) byKey.set(keyOf(opt), opt);
      else byKey.set(keyOf(opt), { ...first, evidence: { ...opt.evidence, ...first.evidence } });
    }
    const measured = [...byKey.values()].map((opt) => {
      const { priced_from: _p, ...record } = opt;
      const m = measureOption(record, cat, ctx);
      m.citation_ids = [...citations.get(keyOf(opt))].sort(cmp);
      return m;
    });
    measured.sort((a, b) => {
      const sa = a.coverage.share ?? -1;
      const sb = b.coverage.share ?? -1;
      return sb - sa || cmp(fold(a.vendor_name), fold(b.vendor_name)) || cmp(fold(a.product_name), fold(b.product_name))
        || cmp(a.option_record.citation_id, b.option_record.citation_id);
    });

    const wide = measured.filter(reaches70);
    const known = measured.map((o) => o.tco_3yr_gbp).filter((v) => v !== null);
    outCategories.push({
      research_category: cat.research_category,
      required_capabilities: cat.required_capabilities,
      options: measured,
      build_option: buildOption(cat.build_effort_person_weeks, ctx.profile.team_day_rate_gbp),
      market_evidence: {
        options_found: measured.length,
        full_coverage: measured.filter(isFull).length,
        coverage_70_plus: wide.length,
        vendors_70_plus: new Set(wide.map((o) => fold(o.vendor_name))).size,
        utility_or_gov_platform: wide.filter((o) => o.option_type === 'gov-platform' || o.option_type === 'managed-service').map((o) => named(o.option_record)),
        open_source: wide.filter((o) => o.option_type === 'open-source').map((o) => named(o.option_record)),
        cost_range_gbp: known.length ? [Math.min(...known), Math.max(...known)] : null,
        priced: known.length,
        unpriced: measured.length - known.length,
        over_budget: measured.filter((o) => o.over_budget === true).length,
      },
    });

    if (measured.length === 0) gaps.push({ kind: 'category', research_category: cat.research_category, reason: 'no options found' });
    for (const o of measured) {
      if (o.tco_3yr_gbp === null) {
        gaps.push({ kind: 'price', research_category: cat.research_category, option: label(o), citation_id: o.option_record.citation_id, reason: o.tco_basis });
      }
    }
    for (const req of cat.requirements) {
      const entry = trace.get(req.id) ?? { requirement_id: req.id, tagged: false, options: [] };
      if (req.capabilities.length) {
        entry.tagged = true;
        for (const o of measured) {
          const caps = o.option_record.evidence.capabilities ?? [];
          if (req.capabilities.every((c) => caps.includes(c)) && !entry.options.includes(label(o))) entry.options.push(label(o));
        }
      }
      trace.set(req.id, entry);
    }
  }

  const traceability = [...trace.values()].map((t) => ({
    requirement_id: t.requirement_id,
    options: t.options,
    status: t.options.length ? 'covered' : 'gap',
  }));
  for (const t of trace.values()) {
    if (!t.tagged) gaps.push({ kind: 'requirement', requirement_id: t.requirement_id, reason: 'no allowlisted capability tag' });
    else if (!t.options.length) gaps.push({ kind: 'requirement', requirement_id: t.requirement_id, reason: 'no option claims every capability it needs' });
  }

  return {
    ok: true,
    measured_with: 'research-measure.mjs v1',
    categories: outCategories,
    traceability,
    gaps,
    unmatched_price_records: priceRecords.map((r) => r.citation_id).filter((id) => !matchedPrices.has(id)),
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

export function run(argv) {
  if (argv.length !== 1) return { code: 2, output: { ok: false, errors: ['usage: research-measure.mjs <input.json>'] } };
  let input;
  try {
    input = JSON.parse(readFileSync(argv[0], 'utf8'));
  } catch {
    return { code: 2, output: { ok: false, errors: ['input file could not be read as JSON'] } };
  }
  const result = measure(input);
  return { code: result.ok ? 0 : 1, output: result };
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
    // Fixed text only: an error message could carry text from the evidence.
    outcome = { code: 1, output: { ok: false, errors: ['unexpected failure'] } };
  }
  process.stdout.write(`${JSON.stringify(outcome.output)}\n`);
  process.exitCode = outcome.code;
}
