#!/usr/bin/env node
/**
 * Score government repositories against a shipped rubric, the same way
 * every time.
 *
 * Usage: node gov-repo-measure.mjs <input.json>
 *        node gov-repo-measure.mjs --clean <input.json>
 *
 * /arckit:gov-code-search and /arckit:gov-landscape gather repositories
 * through reader subagents, whose payloads are validated against
 * schemas/gov-repo-handoff.schema.json. This script takes those payloads
 * and works out what the commands used to compute in the conversation:
 * deduplication across buckets, the rubric scores, bands and ranks, and
 * the counts each artefact reports. The same input file gives the same
 * output, byte for byte: nothing here reads the clock, the locale, the
 * network or the environment. "Today" is the input's as_of date.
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
 * anything but a regular file named gov-repo-measure-*.json in .arckit/tmp/.
 *
 * Input (unknown top-level keys are refused):
 *
 *   {
 *     "command": "gov-code-search",       or "gov-landscape"; picks the rubric
 *     "as_of": "2026-12-26",              the date months since last commit count to
 *     "payloads": [ ReaderPayload, ... ], the validated reader payloads, unchanged
 *     "variation_kinds": [{ "bucket": "...", "kind": "narrowed" }],
 *                                         optional, gov-code-search only
 *     "vulnerability_scopes": [{ "scope": "organisation", "scope_name": "nhsdigital" }]
 *                                         optional, gov-landscape only: the scopes
 *                                         assigned; one with no advisory row is unknown
 *   }
 *
 * Rules. Repositories merge on org + repo, case folded. A field one record
 * lacks is taken from another; where records disagree, the one with the
 * later fetched_at_iso wins (the earlier bucket on a tie) and the conflict
 * is listed. months_since_last_commit is whole calendar months from
 * last_commit_iso (in UTC) to as_of, never below 0. A rubric band is the one
 * with the highest min at or below the value. A missing fact scores the
 * rubric's when_missing and is listed in when_missing_used; nothing missing
 * is read as false or 0. Scores are rounded to two places; the landscape's
 * 1-5 figures are score / 20 to one place, and its band is read from that
 * figure.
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
import { cmp, dedupeErrors, fold, isObject, label, loadRubric, main, round, scoreRubric } from './measure-rubric.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const SCHEMA = JSON.parse(readFileSync(resolve(__dirname, '..', 'schemas', 'gov-repo-handoff.schema.json'), 'utf8'));
const SAFE_TEXT = new RegExp(SCHEMA.$defs.SafeText.pattern);
const ORG_TYPES = SCHEMA.$defs.OrgRecord.properties.org_type.enum;
const SEVERITIES = [...SCHEMA.$defs.AdvisoryRecord.properties.severity.enum, 'not-recorded'];
const COMMANDS = {
  'gov-code-search': { rubric: 'gov-code-search-generic', bucketTypes: ['query-variation'] },
  'gov-landscape': { rubric: 'gov-landscape-generic', bucketTypes: ['organisation', 'technology-facet'] },
};
const KINDS = ['original', 'broadened', 'narrowed', 'rephrased'];
const TOP_KEYS = new Set(['command', 'as_of', 'payloads', 'variation_kinds', 'vulnerability_scopes']);
const LANDSCAPE_AGGREGATES = ['organisations_active', 'repositories_found', 'median_maturity', 'archived_proportion',
  'language_distribution', 'standards_adoption', 'exposure_breadth'];
const MAX_PAYLOADS = 12;
const NOT_A_PATTERN = new Set(['other', 'unknown', 'none-found']);

// ── Calendar arithmetic ────────────────────────────────────────────────

/** Days since 1970-01-01 for a proleptic Gregorian date. */
function days(y, m, d) {
  const yy = m <= 2 ? y - 1 : y;
  const era = Math.floor(yy / 400);
  const yoe = yy - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}

function civil(n) {
  const z = n + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  return { y: era * 400 + yoe + (m <= 2 ? 1 : 0), m, d };
}

/** An ISO date-time as minutes since the epoch, in UTC; null if it doesn't parse. */
export function utcMinutes(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(Z|([+-])(\d{2}):?(\d{2}))$/.exec(iso ?? '');
  if (!m) return null;
  const [, y, mo, d, h, mi, z, sign, oh, om] = m;
  const offset = z === 'Z' ? 0 : (sign === '-' ? -1 : 1) * (Number(oh) * 60 + Number(om));
  return days(Number(y), Number(mo), Number(d)) * 1440 + Number(h) * 60 + Number(mi) - offset;
}

/** Whole calendar months from an ISO date-time (in UTC) to a YYYY-MM-DD date, never below 0. */
export function monthsBetween(iso, asOf) {
  const minutes = utcMinutes(iso);
  if (minutes === null) return null;
  const from = civil(Math.floor(minutes / 1440));
  const [y, m, d] = asOf.split('-').map(Number);
  const months = (y - from.y) * 12 + (m - from.m) - (d < from.d ? 1 : 0);
  return Math.max(0, months);
}

function validDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  if (!m) return false;
  const c = civil(days(Number(m[1]), Number(m[2]), Number(m[3])));
  return c.y === Number(m[1]) && c.m === Number(m[2]) && c.d === Number(m[3]) && c.y >= 1990 && c.y <= 2100;
}

// ── Input checks ───────────────────────────────────────────────────────

function checkInput(input) {
  const errors = [];
  const fail = (path, msg, kind = 'input') => errors.push({ path, msg, kind });
  if (!isObject(input)) {
    fail('/', 'input must be a JSON object');
    return { errors };
  }
  for (const key of Object.keys(input)) if (!TOP_KEYS.has(key)) fail('/', 'unknown top-level key');
  const command = COMMANDS[input.command];
  if (!command) fail('/command', 'must be gov-code-search or gov-landscape');
  if (!validDay(input.as_of)) fail('/as_of', 'must be a YYYY-MM-DD date');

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
      if (command && !command.bucketTypes.includes(result.payload.bucket_type)) {
        fail(`/payloads/${i}/bucket_type`, 'is not a bucket type this command dispatches', 'payload');
        return;
      }
      payloads.push({ ...result.payload, __index: i });
    });
  }
  // Every bucket named in the input, so a refused payload doesn't also fail its variation kind.
  const buckets = new Set((Array.isArray(input.payloads) ? input.payloads : [])
    .filter((p) => isObject(p) && typeof p.bucket === 'string').map((p) => fold(p.bucket)));

  const kinds = new Map();
  const vk = input.variation_kinds ?? [];
  if (!Array.isArray(vk)) fail('/variation_kinds', 'must be a list');
  else {
    if (vk.length && input.command !== 'gov-code-search') fail('/variation_kinds', 'only gov-code-search has query variations');
    vk.forEach((entry, i) => {
      const at = `/variation_kinds/${i}`;
      if (!isObject(entry) || Object.keys(entry).some((k) => k !== 'bucket' && k !== 'kind')) return fail(at, 'must be { bucket, kind }');
      if (typeof entry.bucket !== 'string' || !SAFE_TEXT.test(entry.bucket)) return fail(`${at}/bucket`, 'must be a bucket name');
      if (!buckets.has(fold(entry.bucket))) return fail(`${at}/bucket`, 'matches no payload bucket');
      if (kinds.has(fold(entry.bucket))) return fail(`${at}/bucket`, 'is listed twice');
      if (!KINDS.includes(entry.kind)) return fail(`${at}/kind`, `must be one of ${KINDS.join(', ')}`);
      kinds.set(fold(entry.bucket), entry.kind);
    });
  }

  const scopes = [];
  const vs = input.vulnerability_scopes ?? [];
  if (!Array.isArray(vs)) fail('/vulnerability_scopes', 'must be a list');
  else {
    if (vs.length && input.command !== 'gov-landscape') fail('/vulnerability_scopes', 'only gov-landscape queries exposure');
    const seen = new Set();
    vs.forEach((entry, i) => {
      const at = `/vulnerability_scopes/${i}`;
      if (!isObject(entry) || Object.keys(entry).some((k) => k !== 'scope' && k !== 'scope_name')) return fail(at, 'must be { scope, scope_name }');
      if (entry.scope !== 'organisation' && entry.scope !== 'package') return fail(`${at}/scope`, 'must be organisation or package');
      if (typeof entry.scope_name !== 'string' || !SAFE_TEXT.test(entry.scope_name)) return fail(`${at}/scope_name`, 'must be a scope name');
      const key = `${entry.scope}\u0000${fold(entry.scope_name)}`;
      if (seen.has(key)) return fail(at, 'is listed twice; assign each scope once');
      seen.add(key);
      scopes.push(entry);
    });
  }
  return { errors, payloads, kinds, scopes };
}

// ── Merging ────────────────────────────────────────────────────────────

/** A value in a form where order inside a list doesn't count as a difference. */
function canonical(v) {
  if (Array.isArray(v)) return JSON.stringify(v.map(canonical).sort());
  if (isObject(v)) return JSON.stringify(Object.keys(v).sort().map((k) => [k, canonical(v[k])]));
  return JSON.stringify(v);
}

const repoKey = (r) => `${r.org.toLowerCase()}/${r.repo.toLowerCase()}`;

function mergeRepos(payloads) {
  const groups = new Map();
  for (const p of payloads) {
    p.repositories.forEach((rec, ri) => {
      const key = repoKey(rec);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ rec, bucket: fold(p.bucket), bucketType: p.bucket_type, order: [p.__index, ri] });
    });
  }
  const conflicts = [];
  const merged = [...groups.values()].map((entries) => {
    const first = entries[0].rec;
    const fields = [...new Set(entries.flatMap((e) => Object.keys(e.rec.evidence)))].sort(cmp);
    const evidence = {};
    for (const field of fields) {
      const holders = entries.filter((e) => e.rec.evidence[field] !== undefined);
      const values = new Set(holders.map((e) => canonical(e.rec.evidence[field])));
      if (values.size === 1) {
        evidence[field] = holders[0].rec.evidence[field];
        continue;
      }
      const latest = [...holders].sort((a, b) => (utcMinutes(b.rec.fetched_at_iso) ?? -Infinity) - (utcMinutes(a.rec.fetched_at_iso) ?? -Infinity)
        || a.order[0] - b.order[0] || a.order[1] - b.order[1])[0];
      evidence[field] = latest.rec.evidence[field];
      conflicts.push({ kind: 'conflict', org: first.org, repo: first.repo, field,
        kept: latest.rec.citation_id, citation_ids: [...new Set(holders.map((e) => e.rec.citation_id))].sort(cmp) });
    }
    const ranks = entries.map((e) => e.rec.match_rank).filter((r) => r !== undefined);
    return {
      key: repoKey(first),
      org: first.org,
      repo: first.repo,
      buckets: [...new Set(entries.map((e) => e.bucket))],
      orgBuckets: new Set(entries.filter((e) => e.bucketType === 'organisation').map((e) => e.bucket)).size,
      best_match_rank: ranks.length ? Math.min(...ranks) : null,
      citation_ids: [...new Set(entries.map((e) => e.rec.citation_id))].sort(cmp),
      repo_record: { ...first, evidence },
    };
  });
  return { merged, conflicts };
}

function mergeOrgs(payloads) {
  const groups = new Map();
  for (const p of payloads) {
    for (const rec of p.organisations ?? []) {
      const key = rec.org.toLowerCase();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(rec);
    }
  }
  const conflicts = [];
  const orgs = new Map();
  for (const [key, recs] of groups) {
    const out = { org: recs[0].org, citation_id: recs[0].citation_id, citation_ids: [...new Set(recs.map((r) => r.citation_id))].sort(cmp) };
    for (const field of ['org_type', 'repo_count', 'primary_languages']) {
      const holders = recs.filter((r) => r[field] !== undefined);
      if (!holders.length) continue;
      out[field] = holders[0][field];
      if (new Set(holders.map((r) => canonical(r[field]))).size > 1) {
        conflicts.push({ kind: 'conflict', org: out.org, field, kept: holders[0].citation_id, citation_ids: out.citation_ids });
      }
    }
    orgs.set(key, out);
  }
  return { orgs, conflicts };
}

// ── Measurement ────────────────────────────────────────────────────────

function factsFor(repo, orgs, asOf) {
  const org = orgs.get(repo.org.toLowerCase());
  return {
    evidence: repo.repo_record.evidence,
    organisation: { org_type: org?.org_type },
    distinct_buckets_hit: repo.buckets.length,
    best_match_rank: repo.best_match_rank ?? undefined,
    months_since_last_commit: monthsBetween(repo.repo_record.evidence.last_commit_iso, asOf) ?? undefined,
  };
}

function bucketsOut(payloads, kinds) {
  return payloads.map((p) => {
    const hits = p.index_status?.total_hits ?? null;
    return {
      bucket: p.bucket,
      bucket_type: p.bucket_type,
      ...(p.bucket_type === 'query-variation' ? { variation_kind: kinds.get(fold(p.bucket)) ?? null } : {}),
      total_hits: hits,
      returned: p.index_status?.returned ?? null,
      repositories_returned: p.repositories.length,
    };
  });
}

function readerGaps(payloads) {
  return {
    reader_errors: payloads.flatMap((p) => p.errors.map((e) => ({ bucket: p.bucket, url: e.url, reason: e.reason }))),
    unfetched_urls: [...new Set(payloads.flatMap((p) => p.unfetched_urls ?? []))].sort(cmp),
  };
}

function orgTypeGaps(orgs) {
  if (orgs.size === 0) return [{ kind: 'org-types-not-recorded', reason: 'no reader returned organisation records, so absent organisation types cannot be counted' }];
  const present = new Set([...orgs.values()].map((o) => o.org_type).filter(Boolean));
  return ORG_TYPES.filter((t) => t !== 'other' && t !== 'unknown' && !present.has(t)).map((t) => ({ kind: 'org-type-absent', org_type: t }));
}

function codeSearch(payloads, kinds, asOf) {
  const rubric = loadRubric('gov-code-search-generic', ['gov-code-search-generic']);
  const { merged, conflicts } = mergeRepos(payloads);
  const { orgs, conflicts: orgConflicts } = mergeOrgs(payloads);
  const scored = merged.map((repo) => {
    const facts = factsFor(repo, orgs, asOf);
    const s = scoreRubric(rubric, facts);
    return {
      org: repo.org,
      repo: repo.repo,
      total_score: s.total,
      relevance_band: label(rubric.bands, s.total),
      criterion_scores: s.scores,
      score_breakdown: s.weighted,
      when_missing_used: s.missing,
      distinct_buckets_hit: facts.distinct_buckets_hit,
      best_match_rank: repo.best_match_rank,
      months_since_last_commit: facts.months_since_last_commit ?? null,
      org_type: facts.organisation.org_type ?? null,
      citation_ids: repo.citation_ids,
      repo_record: repo.repo_record,
    };
  });
  scored.sort((a, b) => b.total_score - a.total_score || (a.best_match_rank ?? Infinity) - (b.best_match_rank ?? Infinity)
    || cmp(a.org.toLowerCase(), b.org.toLowerCase()) || cmp(a.repo.toLowerCase(), b.repo.toLowerCase()));
  scored.forEach((r, i) => { r.rank = i + 1; });

  const hits = new Map();
  for (const r of merged) hits.set(r.org.toLowerCase(), (hits.get(r.org.toLowerCase()) ?? 0) + 1);
  const organisations = [...hits.entries()].map(([key, n]) => {
    const o = orgs.get(key);
    const name = merged.find((r) => r.org.toLowerCase() === key).org;
    return { org: o?.org ?? name, org_type: o?.org_type ?? null, repo_count: o?.repo_count ?? null, repo_hits: n, citation_id: o?.citation_id ?? null };
  }).sort((a, b) => b.repo_hits - a.repo_hits || cmp(a.org.toLowerCase(), b.org.toLowerCase()));

  // A pattern is a value shared by 3 or more repositories, with their citations.
  const counts = new Map();
  for (const r of merged) {
    const ev = r.repo_record.evidence;
    const values = [
      ...(ev.framework_hints ?? []).map((v) => ['framework_hints', v]),
      ...(ev.language ? [['language', ev.language]] : []),
      ...(ev.deployment_platform ? [['deployment_platform', ev.deployment_platform]] : []),
      ...(ev.standards_signals ?? []).map((v) => ['standards_signals', v]),
    ];
    for (const [field, v] of values) {
      if (NOT_A_PATTERN.has(v)) continue;
      const key = `${field}\u0000${v}`;
      if (!counts.has(key)) counts.set(key, { field, value: v, repos: new Set() });
      counts.get(key).repos.add(r.repo_record.citation_id);
    }
  }
  const patterns = [...counts.values()].filter((p) => p.repos.size >= 3)
    .map((p) => ({ field: p.field, value: p.value, repo_count: p.repos.size, citation_ids: [...p.repos].sort(cmp) }))
    .sort((a, b) => b.repo_count - a.repo_count || cmp(a.field, b.field) || cmp(a.value, b.value));

  const bucketRows = bucketsOut(payloads, kinds);
  const gaps = [
    ...bucketRows.filter((b) => (b.total_hits ?? b.repositories_returned) < 5)
      .map((b) => ({ kind: 'thin-variation', bucket: b.bucket, hits: b.total_hits ?? b.repositories_returned })),
    ...orgTypeGaps(orgs),
    ...conflicts,
    ...orgConflicts,
  ];
  const bands = Object.fromEntries(rubric.bands.map((b) => [b.label, scored.filter((r) => r.relevance_band === b.label).length]));
  return {
    rubric: `${rubric.name} v${rubric.version}`,
    query_variations: bucketRows,
    distinct_repositories: scored.length,
    thin_result: scored.length < 10,
    band_counts: bands,
    scored_repositories: scored.map(({ rank, ...rest }) => ({ rank, ...rest })),
    organisations,
    patterns,
    coverage_gaps: gaps,
    ...readerGaps(payloads),
  };
}

function median(values) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return round(s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2, 2);
}

function frequency(list) {
  const counts = new Map();
  for (const v of list) counts.set(v, (counts.get(v) ?? 0) + 1);
  return Object.fromEntries([...counts.entries()].sort((a, b) => b[1] - a[1] || cmp(a[0], b[0])));
}

function landscape(payloads, scopes, asOf) {
  const rubric = loadRubric('gov-landscape-generic', ['gov-landscape-generic']);
  const names = (rubric.domain_aggregates ?? []).map((a) => a.name);
  if (names.length !== LANDSCAPE_AGGREGATES.length || names.some((n) => !LANDSCAPE_AGGREGATES.includes(n))) {
    throw new Error('rubric domain aggregates differ from the ones this script computes');
  }
  const { merged, conflicts } = mergeRepos(payloads);
  const { orgs, conflicts: orgConflicts } = mergeOrgs(payloads);
  const scored = merged.map((repo) => {
    const s = scoreRubric(rubric, factsFor(repo, orgs, asOf));
    const five = round(s.total / 20, 1);
    return {
      org: repo.org,
      repo: repo.repo,
      maturity_score_5: five,
      maturity_band: label(rubric.bands, five),
      total_score: s.total,
      dimensions_5: Object.fromEntries(Object.entries(s.scores).map(([k, v]) => [k, round(v / 20, 1)])),
      dimension_scores: s.scores,
      when_missing_used: s.missing,
      months_since_last_commit: monthsBetween(repo.repo_record.evidence.last_commit_iso, asOf),
      buckets_hit: repo.buckets.length,
      cross_organisation: repo.orgBuckets >= 2,
      citation_ids: repo.citation_ids,
      repo_record: repo.repo_record,
    };
  });

  const byOrg = new Map();
  for (const r of scored) {
    const key = r.org.toLowerCase();
    if (!byOrg.has(key)) byOrg.set(key, []);
    byOrg.get(key).push(r);
  }
  const orgKeys = new Set([...orgs.keys(), ...byOrg.keys()]);
  const organisations = [...orgKeys].map((key) => {
    const o = orgs.get(key);
    const repos = byOrg.get(key) ?? [];
    return {
      org: o?.org ?? repos[0].org,
      org_type: o?.org_type ?? null,
      repo_count: o?.repo_count ?? null,
      repo_hits: repos.length,
      median_maturity_5: median(repos.map((r) => r.maturity_score_5)),
      citation_id: o?.citation_id ?? null,
    };
  }).sort((a, b) => b.repo_hits - a.repo_hits || cmp(a.org.toLowerCase(), b.org.toLowerCase()));
  const orgRank = new Map(organisations.map((o, i) => [o.org.toLowerCase(), i]));
  scored.sort((a, b) => orgRank.get(a.org.toLowerCase()) - orgRank.get(b.org.toLowerCase())
    || b.maturity_score_5 - a.maturity_score_5 || b.total_score - a.total_score || cmp(a.repo.toLowerCase(), b.repo.toLowerCase()));

  // Advisories: one row per scope, name and advisory, however many readers reported it.
  const advisories = new Map();
  const gaps = [];
  for (const p of payloads) {
    for (const a of p.advisories ?? []) {
      const key = `${a.scope}\u0000${fold(a.scope_name)}\u0000${a.advisory_id}`;
      const prior = advisories.get(key);
      if (!prior) advisories.set(key, a);
      else gaps.push({ kind: 'advisory-reported-twice', advisory_id: a.advisory_id, scope: a.scope, scope_name: prior.scope_name,
        counted: prior.citation_id, ignored: a.citation_id });
    }
  }
  const advisoryList = [...advisories.values()].sort((a, b) => SEVERITIES.indexOf(a.severity ?? 'not-recorded') - SEVERITIES.indexOf(b.severity ?? 'not-recorded')
    || (b.affected_repo_count ?? -1) - (a.affected_repo_count ?? -1) || cmp(a.advisory_id, b.advisory_id) || cmp(a.scope, b.scope));
  const exposure = {};
  for (const sev of SEVERITIES) {
    const rows = advisoryList.filter((a) => (a.severity ?? 'not-recorded') === sev);
    if (!rows.length) continue;
    const counted = rows.filter((a) => a.affected_repo_count !== undefined);
    exposure[sev] = { advisories: rows.length, affected_repo_count: counted.reduce((n, a) => n + a.affected_repo_count, 0),
      advisories_without_count: rows.length - counted.length };
  }
  const reported = new Set(advisoryList.map((a) => `${a.scope}\u0000${fold(a.scope_name)}`));
  const noData = scopes.filter((s) => !reported.has(`${s.scope}\u0000${fold(s.scope_name)}`)).map((s) => s.scope_name);

  // Collaboration candidates: a framework and a topic shared by repositories of two or more organisations.
  const pairs = new Map();
  for (const r of scored) {
    const ev = r.repo_record.evidence;
    for (const hint of ev.framework_hints ?? []) {
      if (NOT_A_PATTERN.has(hint)) continue;
      for (const topic of ev.topics ?? []) {
        const key = `${hint}\u0000${fold(topic)}`;
        if (!pairs.has(key)) pairs.set(key, { framework_hint: hint, topic, orgs: new Set(), citations: new Set() });
        pairs.get(key).orgs.add(r.org.toLowerCase());
        pairs.get(key).citations.add(r.repo_record.citation_id);
      }
    }
  }
  const orgName = new Map(organisations.map((o) => [o.org.toLowerCase(), o.org]));
  const candidates = [...pairs.values()].filter((p) => p.orgs.size >= 2)
    .map((p) => ({ framework_hint: p.framework_hint, topic: p.topic, organisations: [...p.orgs].map((k) => orgName.get(k)).sort(cmp),
      citation_ids: [...p.citations].sort(cmp) }))
    .sort((a, b) => b.organisations.length - a.organisations.length || cmp(a.framework_hint, b.framework_hint) || cmp(fold(a.topic), fold(b.topic)));

  const archived = scored.filter((r) => r.repo_record.evidence.archived === true).length;
  const archivedKnown = scored.filter((r) => typeof r.repo_record.evidence.archived === 'boolean').length;
  const bucketRows = bucketsOut(payloads, new Map());
  gaps.unshift(
    ...bucketRows.filter((b) => b.repositories_returned === 0).map((b) => ({ kind: 'empty-bucket', bucket: b.bucket })),
    ...orgTypeGaps(orgs),
    ...noData.map((s) => ({ kind: 'exposure-unknown', scope_name: s })),
    ...conflicts,
    ...orgConflicts,
  );
  const organisationsActive = organisations.length;
  return {
    rubric: `${rubric.name} v${rubric.version}`,
    buckets: bucketRows,
    thin_result: scored.length < 15 || organisationsActive < 3,
    band_counts: Object.fromEntries(rubric.bands.map((b) => [b.label, scored.filter((r) => r.maturity_band === b.label).length])),
    scored_repositories: scored,
    organisations,
    domain_aggregates: {
      organisations_active: organisationsActive,
      repositories_found: scored.length,
      median_maturity_5: median(scored.map((r) => r.maturity_score_5)),
      archived_proportion: scored.length ? round(archived / scored.length, 4) : null,
      archived_count: archived,
      archived_not_recorded: scored.length - archivedKnown,
      language_distribution: frequency(scored.map((r) => r.repo_record.evidence.language).filter(Boolean)),
      language_not_recorded: scored.filter((r) => !r.repo_record.evidence.language).length,
      standards_adoption: frequency(scored.flatMap((r) => [...new Set(r.repo_record.evidence.standards_signals ?? [])])),
      standards_not_recorded: scored.filter((r) => r.repo_record.evidence.standards_signals === undefined).length,
      exposure_breadth: exposure,
    },
    advisories: advisoryList,
    vulnerability_coverage: { scopes_queried: scopes.map((s) => s.scope_name), scopes_with_no_data: noData },
    cross_organisation_repositories: scored.filter((r) => r.cross_organisation)
      .map((r) => ({ org: r.org, repo: r.repo, buckets_hit: r.buckets_hit, citation_ids: r.citation_ids })),
    collaboration_candidates: candidates,
    coverage_gaps: gaps,
    ...readerGaps(payloads),
  };
}

export function measure(input) {
  const checked = checkInput(input);
  if (checked.errors.length) return { ok: false, errors: dedupeErrors(checked.errors) };
  const body = input.command === 'gov-code-search'
    ? codeSearch(checked.payloads, checked.kinds, input.as_of)
    : landscape(checked.payloads, checked.scopes, input.as_of);
  return { ok: true, measured_with: 'gov-repo-measure.mjs v1', command: input.command, as_of: input.as_of, ...body };
}

main(import.meta.url, 'gov-repo-measure', measure);
