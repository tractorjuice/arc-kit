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
 * A missing file, a file that is not JSON, or a file that is not a JSON
 * object is an empty config. Callers keep working on the user-level values.
 */

import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Document Control options a repository may override. */
export const REPO_PLUGIN_OPTIONS = Object.freeze([
  'organisation_name',
  'default_classification',
  'governance_framework',
  'classification_scheme',
]);

const MAX_CONFIG_BYTES = 64 * 1024;
const MAX_VALUE_LENGTH = 200;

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

/**
 * Resolved Document Control options, repository first.
 *
 * @param {string} repoRoot
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {{ key: string, value: string, source: 'repo'|'user' }[]}
 */
export function resolvePluginOptions(repoRoot, env = process.env) {
  const { config } = readArckitConfig(repoRoot);
  const sourceEnv = env || {};
  const resolved = [];
  for (const key of REPO_PLUGIN_OPTIONS) {
    const repoValue = sanitizeOptionValue(config[key]);
    if (repoValue) {
      resolved.push({ key, value: repoValue, source: 'repo' });
      continue;
    }
    const userValue = sanitizeOptionValue(sourceEnv[pluginOptionEnvName(key)]);
    if (userValue) resolved.push({ key, value: userValue, source: 'user' });
  }
  return resolved;
}

/** Markdown block for the project-context inventory, or `''` when nothing resolved. */
export function formatResolvedOptions(resolved) {
  if (!resolved || resolved.length === 0) return '';
  const lines = [
    '## Resolved ArcKit options',
    'Use these values for Document Control. A value from .arckit/config.json takes precedence over the user-level plugin option.',
    '',
  ];
  for (const item of resolved) {
    const from = item.source === 'repo' ? '.arckit/config.json' : 'user plugin option';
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
