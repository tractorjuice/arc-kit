/**
 * Read `.arckit/config.json`, the repository's Document Control options.
 *
 * Claude Code substitutes `${user_config.*}` from user, `--settings` and
 * managed settings only (v2.1.207+). A repository sets the four Document
 * Control options in `.arckit/config.json`; a non-empty value there overrides
 * the user-level one. Only what the repository sets is reported: everything
 * else stays with `${user_config.*}`. Other keys, including API keys and
 * `desktop_notifications`, are not read from the file.
 *
 * Only documented values are taken. A value that fails the check does not fall
 * back to the user-level one, which may be less restrictive: the options block
 * asks for `[PENDING]` instead. An organisation turns repository overrides off
 * altogether by setting `ARCKIT_DISABLE_REPO_OPTIONS=1`, for example in the
 * `env` block of managed settings.
 *
 * A missing file, a file that is not JSON, or a file that is not a JSON
 * object is an empty config. Callers keep working on the user-level values.
 */

import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { findSearchLimit, searchPath } from './hook-utils.mjs';

/** Document Control options a repository may override. */
export const REPO_PLUGIN_OPTIONS = Object.freeze([
  'organisation_name',
  'default_classification',
  'governance_framework',
  'classification_scheme',
]);

const MAX_CONFIG_BYTES = 64 * 1024;
const MAX_ORGANISATION_NAME_LENGTH = 100;
const ORGANISATION_NAME_RE = /^[\p{L}\p{M}\p{N}\p{Pd} .,&'\u2019()/+]+$/u;

const GOVERNANCE_FRAMEWORKS = Object.freeze(['UK Gov', 'UAE Federal', 'AT Gov', 'Generic']);
const CLASSIFICATION_LEVELS = Object.freeze({
  'UK': ['PUBLIC', 'OFFICIAL', 'OFFICIAL-SENSITIVE', 'SECRET'],
  'UAE Smart Data': ['Open', 'Confidential', 'Sensitive', 'Secret'],
  'AT InfoSiG': ['Offen', 'Eingeschr\u00e4nkt', 'Vertraulich', 'Geheim', 'Streng geheim'],
});
// Levels from other ladders that `_partials/RENDERING.md` says how to map.
const MAPPED_LEVELS = Object.freeze({
  'UK': [],
  'UAE Smart Data': ['PUBLIC', 'OFFICIAL', 'OFFICIAL-SENSITIVE', 'SECRET', 'TOP SECRET', 'Shared', 'Top Secret'],
  'AT InfoSiG': ['PUBLIC', 'OFFICIAL', 'OFFICIAL-SENSITIVE', 'SECRET'],
});

function emptyConfig(reason) {
  return { ok: false, reason, config: {} };
}

/** `organisation_name` → `CLAUDE_PLUGIN_OPTION_ORGANISATION_NAME`. */
function pluginOptionEnvName(key) {
  return `CLAUDE_PLUGIN_OPTION_${key.toUpperCase()}`;
}

/**
 * @param {string} repoRoot
 * @returns {{ ok: boolean, reason: 'ok'|'missing'|'invalid', config: object }}
 */
export function readArckitConfig(repoRoot) {
  if (!repoRoot) return emptyConfig('missing');

  const configPath = join(repoRoot, '.arckit', 'config.json');
  let stat;
  try {
    stat = statSync(configPath);
  } catch {
    return emptyConfig('missing');
  }
  if (!stat.isFile() || stat.size > MAX_CONFIG_BYTES) return emptyConfig(stat.isFile() ? 'invalid' : 'missing');

  let raw;
  try {
    raw = readFileSync(configPath, 'utf8').replace(/^\uFEFF/, '');
  } catch {
    return emptyConfig('invalid');
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyConfig('invalid');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return emptyConfig('invalid');
  return { ok: true, reason: 'ok', config: parsed };
}

/** Whether the organisation has turned repository overrides off. */
export function repoOptionsDisabled(env = process.env) {
  const value = String((env || {}).ARCKIT_DISABLE_REPO_OPTIONS || '').trim().toLowerCase();
  return value === '1' || value === 'true';
}

/** The scheme the options select, by the same rule as `_partials/RENDERING.md`. */
function schemeFor(framework, scheme) {
  if (framework === 'UAE Federal' || scheme === 'UAE Smart Data') return 'UAE Smart Data';
  if (framework === 'AT Gov' || scheme === 'AT InfoSiG') return 'AT InfoSiG';
  return 'UK';
}

/** Whether `value` is a documented value for `key`, on the ladder of `scheme`. */
function isDocumented(key, value, scheme) {
  switch (key) {
    case 'organisation_name':
      return value.length <= MAX_ORGANISATION_NAME_LENGTH && ORGANISATION_NAME_RE.test(value);
    case 'governance_framework':
      return GOVERNANCE_FRAMEWORKS.includes(value);
    case 'classification_scheme':
      return Object.hasOwn(CLASSIFICATION_LEVELS, value);
    case 'default_classification':
      return CLASSIFICATION_LEVELS[scheme].includes(value);
    default:
      return false;
  }
}

function isSet(raw) {
  return raw !== undefined && raw !== null && !(typeof raw === 'string' && !raw.trim());
}

function clean(raw) {
  return typeof raw === 'string' ? raw.normalize('NFC').trim() : '';
}

/**
 * What the repository sets, and what of the user-level options stops applying
 * because of it.
 *
 * - `resolved`: accepted repository values.
 * - `rejected`: keys whose repository value failed the check.
 * - `blanked`: `governance_framework` or `classification_scheme` when the
 *   repository sets only the other one. The two are taken from one place.
 * - `pending`: why the classification can't be filled in, or null.
 *
 * The user-level options are read to check a level against its ladder, and are
 * never reported.
 *
 * @param {string} repoRoot
 * @param {NodeJS.ProcessEnv} [env]
 */
export function inspectRepoOptions(repoRoot, env = process.env) {
  const sourceEnv = env || {};
  const userValue = key => clean(sourceEnv[pluginOptionEnvName(key)]);
  const disabled = repoOptionsDisabled(sourceEnv);
  const file = readArckitConfig(repoRoot);
  const config = disabled ? {} : file.config;

  const accepted = {};
  const rejected = [];
  const take = (key, scheme) => {
    if (!isSet(config[key])) return;
    const value = clean(config[key]);
    if (value && isDocumented(key, value, scheme)) accepted[key] = value;
    else rejected.push(key);
  };

  take('organisation_name');
  take('governance_framework');
  take('classification_scheme');

  const ladderKeys = ['governance_framework', 'classification_scheme'];
  const picksLadder = ladderKeys.some(key => isSet(config[key]));
  const badLadder = ladderKeys.some(key => rejected.includes(key));
  const ladderValue = picksLadder ? key => accepted[key] : userValue;
  const scheme = schemeFor(ladderValue('governance_framework'), ladderValue('classification_scheme'));

  let pending = null;
  if (badLadder) {
    pending = 'the framework or scheme in .arckit/config.json was not accepted';
  } else {
    take('default_classification', scheme);
    if (rejected.includes('default_classification')) {
      pending = 'the level in .arckit/config.json is not on the ladder in use';
    } else if (picksLadder && !accepted.default_classification) {
      const level = userValue('default_classification');
      if (level && !CLASSIFICATION_LEVELS[scheme].includes(level) && !MAPPED_LEVELS[scheme].includes(level)) {
        pending = "the user's own level is not on the repository's ladder";
      }
    }
  }

  return {
    resolved: REPO_PLUGIN_OPTIONS.filter(key => accepted[key]).map(key => ({ key, value: accepted[key] })),
    rejected,
    blanked: picksLadder ? ladderKeys.filter(key => !isSet(config[key])) : [],
    pending,
    disabled,
    hasFile: file.reason !== 'missing',
    invalidFile: !disabled && file.reason === 'invalid',
  };
}

// Whether two paths name one folder, links and letter case aside.
function samePath(a, b) {
  const real = (p) => { try { return realpathSync.native(p); } catch { return resolve(p); } };
  return relative(real(a), real(b)) === '';
}

/**
 * The `governance_framework` in force, by the precedence _partials/RENDERING.md
 * gives: an accepted repository value, else the user's plugin option. A
 * repository that sets a rejected framework, or sets only the classification
 * scheme, leaves it blank. Only documented values are returned; anything else
 * is null.
 *
 * @param {string|null} configRoot  from findConfigRoot()
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {string|null}
 */
export function resolvedGovernanceFramework(configRoot, env = process.env) {
  const inspection = inspectRepoOptions(configRoot, env);
  const repo = inspection.resolved.find(item => item.key === 'governance_framework');
  if (repo) return repo.value;
  if (inspection.rejected.includes('governance_framework') || inspection.blanked.includes('governance_framework')) return null;
  const user = clean((env || {})[pluginOptionEnvName('governance_framework')]);
  return GOVERNANCE_FRAMEWORKS.includes(user) ? user : null;
}

/** Whether `dir` is `root` or a folder inside it. */
function isAtOrBelow(dir, root) {
  const rel = relative(root, dir);
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

/**
 * The nearest folder holding `.arckit/config.json`, looking from `cwd` up to
 * the repository root, or null. The root is the Git checkout the search for the
 * projects stops at (findSearchLimit in hook-utils.mjs), so a session in a
 * checkout of the repository's `projects/`, of a project or of a project's
 * `external/` folder gets the repository's options as well as its projects
 * (#1269), and one in any other checkout nested in it gets neither. A config
 * file held in such a checkout, below the repository's own, doesn't count: the
 * documents go to the repository, so its options do. Outside a git
 * repository the search goes no higher than `projectsRoot`, the folder whose
 * `projects/` the inventory comes from, so a session started in a project
 * folder still gets the options kept beside `projects/`. With no
 * `projectsRoot`, only `cwd` itself counts. Through a link, it looks where the
 * search for the projects does, so both come from the same repository.
 *
 * @param {string} cwd
 * @param {string|null} [projectsRoot]
 */
export function findConfigRoot(cwd, projectsRoot = null) {
  const hasConfig = dir => readArckitConfig(dir).reason !== 'missing';
  const start = searchPath(cwd);
  const limit = findSearchLimit(cwd);
  let current = start;
  let nearest = null;
  let inCheckout = false; // whether start is in such a checkout
  while (true) {
    if (!nearest && hasConfig(current)) nearest = current;
    if (limit !== null && samePath(current, limit)) return nearest;
    // A checkout below the repository's, such as a supplier's clone in a
    // project's external/ folder or a project kept as a submodule, holds the
    // options of its own repository, not of the one the documents go to. Only
    // one strictly below the projects' folder: that folder's own config counts.
    const below = projectsRoot && !samePath(current, projectsRoot) && isAtOrBelow(current, resolve(projectsRoot));
    if (below && existsSync(join(current, '.git'))) { nearest = null; inCheckout = true; }
    const parent = dirname(current);
    if (parent === current) {
      if (nearest === start && !inCheckout) return start;
      return nearest && projectsRoot && isAtOrBelow(nearest, resolve(projectsRoot)) ? nearest : null;
    }
    current = parent;
  }
}

/**
 * Whether a command, skill or agent belongs to the food safety overlay. Its
 * records take nothing from configuration, so they get no options block.
 */
export function usesNoRepoOptions(name) {
  return /^\/?arckit-uk-food:/.test(String(name || ''));
}

/**
 * Markdown block for the project-context inventory, or `''` when there is
 * nothing to say: no config file, or one that sets none of the four options.
 *
 * @param {ReturnType<typeof inspectRepoOptions>} inspection
 */
export function formatResolvedOptions(inspection) {
  const { resolved, rejected, blanked, pending, disabled, hasFile, invalidFile } = inspection;
  if (disabled) {
    return hasFile
      ? '## Resolved ArcKit options\nRepository overrides are turned off; ignore .arckit/config.json and use the plugin userConfig.'
      : '';
  }
  if (!resolved.length && !rejected.length && !pending && !invalidFile) return '';

  const lines = [
    '## Resolved ArcKit options',
    "Set by this repository's .arckit/config.json. Use these where _partials/RENDERING.md falls through to user config; a document type's own regime still decides its ladder.",
    'A key not listed here comes from the plugin userConfig. A key listed as blank or [PENDING] does not.',
    'Food safety records (arckit-uk-food) use none of this block.',
    '',
  ];
  for (const item of resolved) lines.push(`- ${item.key}: ${item.value}`);
  for (const key of blanked) lines.push(`- ${key}: blank (the repository chooses the framework and scheme)`);
  for (const key of rejected) {
    if (key === 'organisation_name') {
      lines.push(`- ${key}: [PENDING] (the value in .arckit/config.json was not accepted; write [PENDING] and tell the user)`);
    } else if (key !== 'default_classification') {
      lines.push(`- ${key}: blank (the value in .arckit/config.json was not accepted; tell the user)`);
    }
  }
  if (pending) lines.push(`- default_classification: [PENDING] (${pending}; write [PENDING] as the classification and tell the user)`);
  if (invalidFile) lines.push('- .arckit/config.json: not a readable JSON object, so none of it is used');
  return lines.join('\n');
}

/** OKF source frontmatter is on when the env flag is set or the repo config opts in. */
export function isOkfFrontmatterEnabled(repoRoot, env = process.env) {
  const envValue = String((env || {}).ARCKIT_OKF_FRONTMATTER || '').trim().toLowerCase();
  if (envValue === '1' || envValue === 'true') return true;
  const { config } = readArckitConfig(repoRoot);
  return config.okfFrontmatter === true;
}
