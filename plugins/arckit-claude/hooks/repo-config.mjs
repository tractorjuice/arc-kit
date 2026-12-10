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
 * Only documented values are taken, from the file and from the plugin options
 * alike; a value that fails the check is left out and named in the options
 * block. An organisation turns repository overrides off altogether by setting
 * `ARCKIT_DISABLE_REPO_OPTIONS=1`, for example in the `env` block of managed
 * settings.
 *
 * A missing file, a file that is not JSON, or a file that is not a JSON
 * object is an empty config. Callers keep working on the user-level values.
 */

import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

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

function emptyConfig(reason) {
  return { ok: false, reason, config: {} };
}

/** `organisation_name` → `CLAUDE_PLUGIN_OPTION_ORGANISATION_NAME`. */
export function pluginOptionEnvName(key) {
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

/** The ladder the options select, by the same rule as `_partials/RENDERING.md`. */
function ladderFor(framework, scheme) {
  if (framework === 'UAE Federal' || scheme === 'UAE Smart Data') return CLASSIFICATION_LEVELS['UAE Smart Data'];
  if (framework === 'AT Gov' || scheme === 'AT InfoSiG') return CLASSIFICATION_LEVELS['AT InfoSiG'];
  return CLASSIFICATION_LEVELS.UK;
}

/** Whether `value` is a documented value for `key`, given the options accepted so far. */
function isDocumented(key, value, accepted) {
  switch (key) {
    case 'organisation_name':
      return value.length <= MAX_ORGANISATION_NAME_LENGTH && ORGANISATION_NAME_RE.test(value);
    case 'governance_framework':
      return GOVERNANCE_FRAMEWORKS.includes(value);
    case 'classification_scheme':
      return Object.hasOwn(CLASSIFICATION_LEVELS, value);
    case 'default_classification':
      return ladderFor(accepted.governance_framework?.value, accepted.classification_scheme?.value).includes(value);
    default:
      return false;
  }
}

/**
 * Resolve the Document Control options, repository first, and say what was
 * left out. The file and the plugin options go through the same checks, and a
 * level must be on the ladder the resolved framework and scheme select.
 *
 * @param {string} repoRoot
 * @param {NodeJS.ProcessEnv} [env]
 */
export function inspectPluginOptions(repoRoot, env = process.env) {
  const sourceEnv = env || {};
  const disabled = repoOptionsDisabled(sourceEnv);
  const file = readArckitConfig(repoRoot);
  const config = disabled ? {} : file.config;

  const accepted = {};
  const rejected = [];
  // The framework and scheme come first: they decide which ladder a level is on.
  for (const key of ['organisation_name', 'governance_framework', 'classification_scheme', 'default_classification']) {
    const failed = [];
    for (const [source, raw] of [['repo', config[key]], ['plugin', sourceEnv[pluginOptionEnvName(key)]]]) {
      if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) continue;
      const value = typeof raw === 'string' ? raw.normalize('NFC').trim() : '';
      if (value && isDocumented(key, value, accepted)) {
        accepted[key] = { key, value, source };
        break;
      }
      failed.push(source);
    }
    for (const source of failed) rejected.push({ key, source, fallback: accepted[key]?.source ?? null });
  }

  return {
    resolved: REPO_PLUGIN_OPTIONS.filter(key => accepted[key]).map(key => accepted[key]),
    rejected,
    disabled,
    hasFile: file.reason !== 'missing',
    invalidFile: !disabled && file.reason === 'invalid',
  };
}

/**
 * Resolved Document Control options, repository first.
 *
 * @param {string} repoRoot
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {{ key: string, value: string, source: 'repo'|'plugin' }[]}
 */
export function resolvePluginOptions(repoRoot, env = process.env) {
  return inspectPluginOptions(repoRoot, env).resolved;
}

/**
 * The nearest folder holding `.arckit/config.json`, looking from `cwd` up to
 * the repository root (the first folder with `.git`), or null. Outside a git
 * repository only `cwd` itself counts.
 */
export function findConfigRoot(cwd) {
  const hasConfig = dir => readArckitConfig(dir).reason !== 'missing';
  const start = resolve(cwd);
  let current = start;
  let nearest = null;
  while (true) {
    if (!nearest && hasConfig(current)) nearest = current;
    if (existsSync(join(current, '.git'))) return nearest;
    const parent = dirname(current);
    if (parent === current) return nearest === start ? start : null;
    current = parent;
  }
}

/** Options a command must not take from configuration, by its plugin's name. */
export function omittedOptionsFor(name) {
  // Food safety records take their classification from the person only.
  return /^\/?arckit-uk-food:/.test(String(name || '')) ? ['default_classification'] : [];
}

/**
 * Markdown block for the project-context inventory, or `''` when there is
 * nothing to say.
 *
 * @param {ReturnType<typeof inspectPluginOptions>} inspection
 * @param {{ omit?: string[] }} [opts]  Keys to leave out of the block.
 */
export function formatResolvedOptions(inspection, { omit = [] } = {}) {
  const { resolved, rejected, disabled, hasFile, invalidFile } = inspection;
  const kept = item => !omit.includes(item.key);
  const shown = resolved.filter(kept);
  const dropped = rejected.filter(kept);
  if (shown.length === 0 && dropped.length === 0 && !invalidFile && !(disabled && hasFile)) return '';

  const lines = [
    '## Resolved ArcKit options',
    "Use these where _partials/RENDERING.md falls through to user config; a document type's own regime still decides its ladder.",
    disabled
      ? 'Repository overrides are turned off; ignore .arckit/config.json. Only a value listed here, or the plugin userConfig for a key not listed, counts.'
      : 'A value from .arckit/config.json takes precedence over the plugin option.',
  ];
  if (omit.includes('default_classification')) {
    lines.push('Classification is not set by configuration for this command: do not take it from default_classification.');
  }
  lines.push('');
  for (const item of shown) {
    const from = item.source === 'repo' ? '.arckit/config.json' : 'plugin option';
    lines.push(`- ${item.key}: ${item.value} (${from})`);
  }
  if (invalidFile) lines.push('- .arckit/config.json: not a readable JSON object, so none of it is used');
  for (const item of dropped) {
    const from = item.source === 'repo' ? 'value in .arckit/config.json' : 'plugin option value';
    const instead = item.fallback ? 'using plugin option' : 'left unset';
    lines.push(`- ${item.key}: ${from} not accepted, ${instead}`);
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
