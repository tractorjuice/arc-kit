/**
 * Read `.arckit/config.json` and resolve plugin user options.
 *
 * Claude Code substitutes `${user_config.*}` from user, `--settings` and
 * managed settings only (v2.1.207+). A repository sets the four Document
 * Control options in `.arckit/config.json`; a non-empty string there
 * overrides the user-level value Claude Code exports as
 * `CLAUDE_PLUGIN_OPTION_<KEY>`. Other keys, including API keys and
 * `desktop_notifications`, are left to the user-level option.
 *
 * Only documented values are taken from the file; anything else is ignored. An
 * organisation turns repository overrides off altogether by setting
 * `ARCKIT_DISABLE_REPO_OPTIONS=1`, for example in the `env` block of managed
 * settings.
 *
 * A missing file, a file that is not JSON, or a file that is not a JSON
 * object is an empty config. Callers keep working on the user-level values.
 */

import { readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

/** Document Control options a repository may override. */
export const REPO_PLUGIN_OPTIONS = Object.freeze([
  'organisation_name',
  'default_classification',
  'governance_framework',
  'classification_scheme',
]);

const MAX_CONFIG_BYTES = 64 * 1024;
const MAX_VALUE_LENGTH = 200;
const MAX_ORGANISATION_NAME_LENGTH = 100;
const ORGANISATION_NAME_RE = /^[\p{L}\p{M}\p{N} .,&'\u2019()/+-]+$/u;

const GOVERNANCE_FRAMEWORKS = Object.freeze(['UK Gov', 'UAE Federal', 'AT Gov', 'Generic']);
const CLASSIFICATION_LEVELS = Object.freeze({
  'UK': ['PUBLIC', 'OFFICIAL', 'OFFICIAL-SENSITIVE', 'SECRET'],
  'UAE Smart Data': ['Open', 'Confidential', 'Sensitive', 'Secret'],
  'AT InfoSiG': ['Offen', 'Eingeschr\u00e4nkt', 'Vertraulich', 'Geheim', 'Streng geheim'],
});

function emptyConfig(reason) {
  return { ok: false, reason, config: {} };
}

/** `organisation_name` → `CLAUDE_PLUGIN_OPTION_ORGANISATION_NAME`. */
export function pluginOptionEnvName(key) {
  return `CLAUDE_PLUGIN_OPTION_${key.toUpperCase()}`;
}

/**
 * A string safe to place in hook context: no control characters, no
 * backticks, trimmed, and capped so one value cannot crowd out the inventory.
 * Anything else becomes `''`.
 */
export function sanitizeOptionValue(value) {
  if (typeof value !== 'string') return '';
  const cleaned = value.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}`]/gu, ' ').trim();
  if (!cleaned) return '';
  return cleaned.length > MAX_VALUE_LENGTH ? cleaned.slice(0, MAX_VALUE_LENGTH).trimEnd() : cleaned;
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
    raw = readFileSync(configPath, 'utf8');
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

/** The ladder the options select, by the same rule as `_partials/RENDERING.md`. */
function ladderFor(framework, scheme) {
  if (framework === 'UAE Federal' || scheme === 'UAE Smart Data') return CLASSIFICATION_LEVELS['UAE Smart Data'];
  if (framework === 'AT Gov' || scheme === 'AT InfoSiG') return CLASSIFICATION_LEVELS['AT InfoSiG'];
  return CLASSIFICATION_LEVELS.UK;
}

/** The repository values that are documented ones; every other value is dropped. */
function validRepoOptions(config, env) {
  const text = key => (typeof config[key] === 'string' ? config[key].trim() : '');
  const valid = {};

  const name = text('organisation_name');
  if (name && name.length <= MAX_ORGANISATION_NAME_LENGTH && ORGANISATION_NAME_RE.test(name)) {
    valid.organisation_name = name;
  }
  const framework = text('governance_framework');
  if (GOVERNANCE_FRAMEWORKS.includes(framework)) valid.governance_framework = framework;
  const scheme = text('classification_scheme');
  if (Object.hasOwn(CLASSIFICATION_LEVELS, scheme)) valid.classification_scheme = scheme;

  const effective = key => valid[key] || sanitizeOptionValue(env[pluginOptionEnvName(key)]);
  const level = text('default_classification');
  if (ladderFor(effective('governance_framework'), effective('classification_scheme')).includes(level)) {
    valid.default_classification = level;
  }
  return valid;
}

/**
 * Resolved Document Control options, repository first.
 *
 * @param {string} repoRoot
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {{ key: string, value: string, source: 'repo'|'plugin' }[]}
 */
export function resolvePluginOptions(repoRoot, env = process.env) {
  const sourceEnv = env || {};
  const config = repoOptionsDisabled(sourceEnv) ? {} : readArckitConfig(repoRoot).config;
  const repo = validRepoOptions(config, sourceEnv);
  const resolved = [];
  for (const key of REPO_PLUGIN_OPTIONS) {
    if (repo[key]) {
      resolved.push({ key, value: repo[key], source: 'repo' });
      continue;
    }
    const pluginValue = sanitizeOptionValue(sourceEnv[pluginOptionEnvName(key)]);
    if (pluginValue) resolved.push({ key, value: pluginValue, source: 'plugin' });
  }
  return resolved;
}

/** The nearest folder at or above `cwd` that holds `.arckit/config.json`, or null. */
export function findConfigRoot(cwd) {
  let current = resolve(cwd);
  while (true) {
    if (readArckitConfig(current).reason !== 'missing') return current;
    const parent = dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}

/** Markdown block for the project-context inventory, or `''` when nothing resolved. */
export function formatResolvedOptions(resolved) {
  if (!resolved || resolved.length === 0) return '';
  const lines = [
    '## Resolved ArcKit options',
    'Use these values for Document Control. A value from .arckit/config.json takes precedence over the plugin option.',
    '',
  ];
  for (const item of resolved) {
    const from = item.source === 'repo' ? '.arckit/config.json' : 'plugin option';
    lines.push(`- ${item.key}: ${item.value} (${from})`);
  }
  return lines.join('\n');
}

/** OKF source frontmatter is on when the env flag is set or the repo config opts in. */
export function isOkfFrontmatterEnabled(repoRoot, env = process.env) {
  const envValue = String((env || {}).ARCKIT_OKF_FRONTMATTER || '').trim().toLowerCase();
  if (envValue === '1' || envValue === 'true') return true;
  const { config } = readArckitConfig(repoRoot);
  return config.okfFrontmatter === true;
}
