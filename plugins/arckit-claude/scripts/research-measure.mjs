#!/usr/bin/env node
/**
 * Measure research options against a project's requirements, the same way
 * every time.
 *
 * Usage: node research-measure.mjs <input.json>
 *        node research-measure.mjs --clean <input.json>
 *
 * The input file lives in the project's .arckit/tmp/, never under projects/.
 * A run there makes sure .arckit/tmp/.gitignore ignores the folder; --clean
 * deletes the input when the research is done. Those are the only files the
 * script touches, and --clean refuses anything but a regular file named
 * research-measure-*.json in a .arckit/tmp/ folder.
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
 *     "unmapped_requirements": ["NFR-009"],   optional: IDs in no category; each is a gap
 *     "tier_choice": { "<citation_id>": "<tier_name>" },   optional; or
 *                    { "<citation_id>": { "tier": "...", "support_tier": "..." } }
 *     "price_records": [ OptionRecord, ... ]   optional: the G-Cloud price reader's
 *   }
 *
 * A citation ID names one product: two options that share one but differ in
 * vendor or product are refused. A price record replaces all four pricing
 * fields of the option with the same citation ID, vendor and product.
 *
 * Cost rules. A tier costs price x 36 (month), x 3 (year) or x 1 (one-off),
 * times user_count for a per-user unit, plus published_setup_fee once, then
 * converted at the given rate and rounded to the penny. A tier with no unit
 * takes it from pricing_model (per-user, per-transaction, usage-based,
 * flat-fee), else its cost is unknown. Where a product has a one-off tier, its
 * yearly tiers are support: they are never costed as the product, and a
 * one-off tier adds one for 3 years (the tier_choice support_tier, else the
 * only or second-cheapest yearly tier). The tier costed is the one tier_choice
 * names; otherwise the only priced tier, or the second-cheapest. Free open
 * source with no tier is 0 for licences only. Anything else stays unknown,
 * with the reason: a custom quote, no published price, no currency, a currency
 * with no rate, a per-user price with no user count, a per-transaction, per-GB
 * or usage price (no volume), or a tier with no period. An unknown is null,
 * never 0 and never part of a range.
 *
 * Exit 0: the measurement as JSON on stdout.
 * Exit 1: {ok:false, errors:[{path, msg, kind}]} for input that fails a check.
 *         kind "option": a reader option was refused; drop it, never edit it.
 *         kind "input": a field the orchestrator wrote.
 * Exit 2: {ok:false, errors:[...]} for bad usage or an unreadable file.
 * Exit 3: {ok:false, errors:[...]} for an internal failure.
 */
import { existsSync, lstatSync, readFileSync, realpathSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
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
const TOP_KEYS = new Set(['year', 'user_count', 'fx', 'project_profile', 'categories', 'unmapped_requirements', 'tier_choice', 'price_records']);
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
  // kind "option": a reader option failed a check, so it must not be edited by hand.
  // kind "input": a field the orchestrator wrote.
  const fail = (path, msg, kind = 'input') => errors.push({ path, msg, kind });
  const failOption = (path, msg) => fail(path, msg, 'option');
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
      const options = validOptions(cat.options, `${at}/options`, failOption);
      categories.push({ ...cat, requirements: Array.isArray(reqs) ? reqs : [], options, __cat: i });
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

  // A citation ID names one product. Readers in different categories can reuse
  // one for different products, and prices and tier choices match on it.
  const owner = new Map();
  categories.forEach((cat) => cat.options.forEach((opt) => {
    const at = `/categories/${cat.__cat}/options/${opt.__index}`;
    const prior = owner.get(opt.citation_id);
    if (!prior) owner.set(opt.citation_id, { key: keyOf(opt), at });
    else if (prior.key !== keyOf(opt)) failOption(`${at}/citation_id`, `already used for a different product at ${prior.at}`);
  }));

  const unmapped = input.unmapped_requirements ?? [];
  const mapped = new Set(categories.flatMap((c) => c.requirements.filter(isObject).map((r) => r.id)));
  if (!Array.isArray(unmapped)) fail('/unmapped_requirements', 'must be a list');
  else unmapped.forEach((id, k) => {
    if (typeof id !== 'string' || id.length > 32 || !REQUIREMENT_ID.test(id)) fail(`/unmapped_requirements/${k}`, 'must be a requirement ID');
    else if (mapped.has(id)) fail(`/unmapped_requirements/${k}`, 'is also listed under a category');
  });

  const priceRecords = input.price_records === undefined ? [] : validOptions(input.price_records, '/price_records', failOption);
  const seen = new Set();
  for (const rec of priceRecords) {
    if (seen.has(rec.citation_id)) failOption(`/price_records/${rec.__index}/citation_id`, 'two price records share a citation_id');
    seen.add(rec.citation_id);
  }
  const strip = (opt) => {
    const { __index: _i, ...rest } = opt;
    return rest;
  };
  for (const cat of categories) cat.options = cat.options.map(strip);
  return {
    errors,
    categories,
    priceRecords: priceRecords.map(strip),
    unmapped: Array.isArray(unmapped) ? unmapped : [],
    tierChoice: isObject(tierChoice) ? tierChoice : {},
  };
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
    if (result.ok) out.push({ ...result.payload.options[0], __index: j });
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
// A tier with no unit (the field is optional) takes it from the pricing model.
// A subscription, perpetual licence or unknown model is costed as one unit,
// as the old in-conversation rule did, and the basis says so. With no model
// at all the cost is unknown.
const UNIT_FROM_MODEL = {
  'per-user': 'per-user',
  'per-transaction': 'per-transaction',
  'usage-based': 'usage',
  'flat-fee': 'flat',
  'tiered-subscription': 'one-unit',
  'perpetual-licence': 'one-unit',
  unknown: 'one-unit',
};
export const PRICE_FIELDS = ['pricing_model', 'pricing_currency', 'pricing_tiers', 'published_setup_fee'];

/** 3-year cost of one tier in GBP, or null with the reason. */
export function tierCost(tier, evidence, ctx) {
  if (!tier.period) return { gbp: null, note: 'tier period not recorded' };
  const unit = tier.unit ?? UNIT_FROM_MODEL[evidence.pricing_model];
  if (unit === undefined) return { gbp: null, note: 'tier unit not recorded' };
  if (unit === 'per-transaction' || unit === 'per-gb' || unit === 'usage') return { gbp: null, note: `priced ${unit}; no volume given` };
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
  const notes = [
    unit === 'one-unit' ? 'no unit recorded, costed as one unit' : '',
    currency === 'GBP' ? '' : `converted from ${currency} at ${rate}`,
  ];
  return { gbp: round(native * rate, 2), note: notes.filter(Boolean).join('; ') };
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

  // A tier choice keyed on any record merged into this option applies to it,
  // the pricing record's own ID first.
  const ids = ctx.choiceIds?.length ? ctx.choiceIds : [option.citation_id];
  const choiceId = ids.find((id) => ctx.tierChoice[id] !== undefined);
  const choice = choiceId === undefined ? undefined : ctx.tierChoice[choiceId];

  // Where a product sells a one-off licence and also has yearly tiers, the
  // yearly tiers are support for the licence, as the old Step 7 rule had it:
  // they are added to a one-off tier and never costed as the product.
  const hasOneOff = tiers.some((t) => t.period === 'one-off');
  const isSupport = (t) => hasOneOff && t.period === 'year';
  const ranked = (keep) => costs
    .map((c, i) => ({ ...c, i }))
    .filter((c) => c.gbp !== null && keep(tiers[c.i]))
    .sort((a, b) => a.gbp - b.gbp || cmp(a.tier_name, b.tier_name) || a.i - b.i);
  const defaultOf = (list) => (list.length === 1 ? list[0] : list[1]);
  const supportTiers = tiers.filter(isSupport);

  /** Add support to a one-off tier: the named one, else the default support tier. */
  const withSupport = (gbp, basis, tier, supportName) => {
    if (tier.period !== 'one-off' || (supportName === undefined && supportTiers.length === 0)) return result(gbp, basis);
    let s;
    if (supportName !== undefined) {
      s = tiers.findIndex((t) => t.tier_name === supportName);
      if (s === -1) return result(null, `unknown: support tier ${supportName} is not in the evidence`);
    } else {
      const priced = ranked(isSupport);
      if (priced.length === 0) {
        const reasons = [...new Set(costs.filter((c, i) => isSupport(tiers[i])).map((c) => c.note))].join('; ');
        return result(null, `unknown: ${basis}, but no yearly support tier can be costed: ${reasons}`);
      }
      s = defaultOf(priced).i;
    }
    // The setup fee is counted once, in the main tier.
    const support = tierCost(tiers[s], { ...ev, published_setup_fee: 0 }, ctx);
    if (support.gbp === null) return result(null, `unknown: support tier ${tiers[s].tier_name}: ${support.note}`);
    const how = supportName !== undefined ? 'as chosen' : 'yearly tiers are support for the one-off licence';
    return result(round(gbp + support.gbp, 2), `${basis}, plus support tier ${tiers[s].tier_name} for 3 years (${how})`);
  };

  if (choice !== undefined) {
    const tierName = typeof choice === 'string' ? choice : choice.tier;
    const index = tiers.findIndex((t) => t.tier_name === tierName);
    if (index === -1) return result(null, `unknown: chosen tier ${tierName} is not in the evidence`);
    const chosen = costs[index];
    if (chosen.gbp === null) return result(null, `unknown: tier ${tierName}: ${chosen.note}`);
    const supportName = typeof choice === 'object' ? choice.support_tier : undefined;
    return withSupport(chosen.gbp, withNote(`tier ${tierName}, chosen for the project's scale`, chosen.note), tiers[index], supportName);
  }

  const priced = ranked((t) => !isSupport(t));
  if (priced.length === 0) {
    const reasons = [...new Set(costs.filter((c, i) => !isSupport(tiers[i])).map((c) => c.note))].join('; ');
    return result(null, `unknown: ${reasons}`);
  }
  const pick = defaultOf(priced);
  const how = priced.length === 1
    ? `tier ${pick.tier_name}, the only priced tier`
    : `tier ${pick.tier_name}, the second-cheapest of ${priced.length} priced tiers; no tier was chosen for the project's scale`;
  return withSupport(pick.gbp, withNote(how, pick.note), tiers[pick.i], undefined);
}

const withNote = (basis, note) => (note ? `${basis}; ${note}` : basis);

/** Evidence with its four pricing fields replaced, as a group, by those in `source`. */
function withPricing(evidence, source) {
  const out = { ...evidence };
  for (const f of PRICE_FIELDS) {
    delete out[f];
    if (source[f] !== undefined) out[f] = source[f];
  }
  return out;
}

/** Required values the option has, lacks, or doesn't record at all. */
function compare(required, recorded, field, meets, lacks, notEvidenced) {
  if (required.length === 0) return;
  if (!Array.isArray(recorded)) {
    notEvidenced.push(field);
    return;
  }
  for (const value of required) (recorded.includes(value) ? meets : lacks).push(value);
}

export function measureOption(option, category, ctx, choiceIds = []) {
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

  const cost = optionCost(option, { ...ctx, choiceIds });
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
  const { categories, priceRecords, tierChoice, unmapped } = checked;
  const ctx = {
    year: input.year,
    userCount: input.user_count,
    fx: input.fx ?? {},
    profile: input.project_profile,
    tierChoice,
  };

  // Prices from the G-Cloud price reader, by citation_id: the four pricing
  // fields are replaced together, and one the record lacks is dropped, so no
  // old currency, model or fee survives beside the new tiers.
  const matchedPrices = new Set();
  const priceById = new Map(priceRecords.map((r) => [r.citation_id, r]));
  for (const cat of categories) {
    cat.options = cat.options.map((opt) => {
      const rec = priceById.get(opt.citation_id);
      if (!rec || keyOf(rec) !== keyOf(opt)) return opt;
      matchedPrices.add(rec.citation_id);
      return { ...opt, evidence: withPricing(opt.evidence, rec.evidence), priced_from: rec.citation_id };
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
    // A product found twice in one category is one option. The first record
    // stands and a later one fills other evidence fields the first lacks, but
    // the pricing fields come whole from one record: a price-merged one, else
    // the first with tiers, else the first with a pricing model.
    const groups = new Map();
    for (const opt of cat.options) {
      if (!groups.has(keyOf(opt))) groups.set(keyOf(opt), []);
      groups.get(keyOf(opt)).push(opt);
    }
    const measured = [...groups.values()].map((records) => {
      const first = records[0];
      const pricing = records.find((r) => r.priced_from)
        ?? records.find((r) => (r.evidence.pricing_tiers ?? []).length > 0)
        ?? records.find((r) => r.evidence.pricing_model !== undefined)
        ?? first;
      let evidence = {};
      for (const r of [...records].reverse()) evidence = { ...evidence, ...r.evidence };
      evidence = withPricing(evidence, pricing.evidence);
      const { priced_from: _p, ...record } = { ...first, evidence };
      const others = records.map((r) => r.citation_id).filter((id) => id !== pricing.citation_id).sort(cmp);
      const m = measureOption(record, cat, ctx, [...new Set([pricing.citation_id, ...others])]);
      m.citation_ids = [...citations.get(keyOf(first))].sort(cmp);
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

  for (const id of unmapped) if (!trace.has(id)) trace.set(id, { requirement_id: id, tagged: false, unmapped: true, options: [] });
  const traceability = [...trace.values()].map((t) => ({
    requirement_id: t.requirement_id,
    options: t.options,
    status: t.options.length ? 'covered' : 'gap',
  }));
  for (const t of trace.values()) {
    if (t.unmapped) gaps.push({ kind: 'requirement', requirement_id: t.requirement_id, reason: 'maps to no research category' });
    else if (!t.tagged) gaps.push({ kind: 'requirement', requirement_id: t.requirement_id, reason: 'no allowlisted capability tag' });
    else if (!t.options.length) gaps.push({ kind: 'requirement', requirement_id: t.requirement_id, reason: 'no option claims every capability it needs' });
  }

  return {
    ok: true,
    measured_with: 'research-measure.mjs v2',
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

export const INTERNAL_FAILURE = { code: 3, output: { ok: false, errors: ['internal failure in research-measure.mjs'] } };

const INPUT_NAME = /^research-measure-[A-Za-z0-9-]{1,64}\.json$/;
const USAGE = { code: 2, output: { ok: false, errors: ['usage: research-measure.mjs [--clean] <input.json>'] } };

/** Whether a path is a regular file in a .arckit/tmp/ folder. */
function inArckitTmp(file) {
  const dir = dirname(resolve(file));
  return basename(dir) === 'tmp' && basename(dirname(dir)) === '.arckit';
}

/** Keep the scratch folder out of version control, as fetch-gcloud-prices.mjs does for its cache. */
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
    return { code: 2, output: { ok: false, errors: ['--clean removes only .arckit/tmp/research-measure-*.json'] } };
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
