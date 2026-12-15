/**
 * ArcKit Hook Utilities — Shared module for all hooks
 *
 * Extracts common file-system helpers, repo discovery, doc-type parsing,
 * metadata extraction, and stdin/JSON parsing so each hook can import
 * them instead of copy-pasting ~80 lines of identical code.
 *
 * Issue #98: "Reusable utilities could be extracted into a shared
 * hook-utils.mjs module as the hook count grows."
 */

import { existsSync, lstatSync, readFileSync, statSync, readdirSync, writeSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { DOC_TYPES } from '../config/doc-types.mjs';

// ── File System ──

export function isDir(p) {
  try { return statSync(p).isDirectory(); } catch { return false; }
}

export function isFile(p) {
  try { return statSync(p).isFile(); } catch { return false; }
}

export function readText(p) {
  try { return readFileSync(p, 'utf8'); } catch { return null; }
}

export function listDir(p) {
  try { return readdirSync(p).sort(); } catch { return []; }
}

const MAX_WALK_DEPTH = 16;
const MAX_WALK_ENTRIES = 2000;

function walkEntries(rootDir, onDirectory, onFile) {
  // The root itself may be a symlink (a project's external/ pointing at a
  // shared folder); follow it. Entries below it are not followed.
  let rootStat;
  try { rootStat = statSync(rootDir); } catch { return; }
  if (!rootStat.isDirectory()) return;

  const visited = new Set();
  let entries = 0;

  function walk(dir, parts, depth, stat) {
    const identity = `${stat.dev}:${stat.ino}`;
    if (visited.has(identity)) return;
    visited.add(identity);
    onDirectory(dir);

    for (const entry of listDir(dir)) {
      if (entries >= MAX_WALK_ENTRIES) break;
      entries++;

      const fullPath = join(dir, entry);
      let entryStat;
      try { entryStat = lstatSync(fullPath); } catch { continue; }
      if (entryStat.isSymbolicLink()) continue;

      const nextParts = [...parts, entry];
      if (entryStat.isDirectory() && depth < MAX_WALK_DEPTH) {
        walk(fullPath, nextParts, depth + 1, entryStat);
      } else if (entryStat.isFile()) {
        onFile(entry, fullPath, nextParts);
      }
    }
  }

  walk(rootDir, [], 0, rootStat);
}

export function listFilesRecursive(rootDir) {
  const files = [];
  walkEntries(rootDir, () => {}, (name, path, parts) => {
    files.push({ name, path, relativePath: parts.join('/') });
  });
  return files;
}

export function listDirsRecursive(rootDir) {
  const dirs = [];
  walkEntries(rootDir, dir => dirs.push(dir), () => {});
  return dirs;
}

export function mtimeMs(p) {
  try { return statSync(p).mtimeMs; } catch { return 0; }
}

// ── Repository Discovery ──

export function findRepoRoot(cwd) {
  return searchRepoRoot(cwd) ?? rootFromSessionStart(cwd);
}

/**
 * A hook's cwd follows Claude's `cd`, so after a cd into a nested checkout (a
 * code submodule, say) the search stops there. CLAUDE_PROJECT_DIR stays the
 * folder the session started in. When cwd lies inside the repository found
 * from it, the search carries on up from cwd to that repository and takes the
 * first folder with ArcKit projects on the way. It finds nothing when it
 * meets a linked worktree, which is a checkout of its own although Claude
 * Code keeps it inside the repository, or the home folder, and a checkout in
 * a projects/ tree ends it as in searchRepoRoot. A session started in a
 * nested checkout still never reaches the parent repository (#1248, #1259).
 */
function rootFromSessionStart(cwd) {
  const start = process.env.CLAUDE_PROJECT_DIR;
  if (!start) return null;
  const home = homedir();
  const repo = searchRepoRoot(start);
  if (!repo || samePath(repo, home)) return null;
  const dirs = foldersBelow(repo, cwd);
  if (dirs === null) return null;
  for (const dir of dirs) {
    if (samePath(dir, home)) return null;
    if (isArcKitProjectsDir(join(dir, 'projects'))) return dir;
    if (!existsSync(join(dir, '.git'))) continue;
    if (isLinkedWorktree(dir)) return null;
    if (projectsTreeOwner(dir) !== null) {
      const owner = checkoutOwner(dir);
      return owner !== null && isArcKitProjectsDir(join(owner, 'projects')) ? owner : null;
    }
  }
  return repo;
}

// The folders from `p` up to, but not including, `root`, nearest first, when
// `p` is `root` or lies inside it, by plain resolved paths or else by real
// paths; otherwise null.
function foldersBelow(root, p) {
  for (const [a, b] of [[resolve(root), resolve(p)], [realOrResolved(root), realOrResolved(p)]]) {
    const rel = relative(a, b);
    if (rel === '') return [];
    if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) continue;
    const parts = rel.split(sep);
    return parts.map((_, i) => join(a, ...parts.slice(0, parts.length - i)));
  }
  return null;
}

/**
 * Search up from `cwd` for the folder whose projects/ holds a numbered
 * project. The search ends at a Git checkout (worktrees use a .git file),
 * unless the checkout belongs to the ArcKit repository above it: then that
 * repository is the answer, or nothing is, and the search goes no higher.
 */
function searchRepoRoot(cwd) {
  let current = resolve(cwd);
  while (true) {
    if (isArcKitProjectsDir(join(current, 'projects'))) return current;
    if (existsSync(join(current, '.git'))) {
      const owner = checkoutOwner(current);
      return owner !== null && isArcKitProjectsDir(join(owner, 'projects')) ? owner : null;
    }
    const parent = resolve(current, '..');
    if (parent === current) return null;
    current = parent;
  }
}

// A linked worktree: its .git file points to a Git directory holding a
// commondir file, which only a linked worktree's has. A submodule's points to
// a repository of its own, whatever its folder is called.
function isLinkedWorktree(dir) {
  try {
    const gitFile = join(dir, '.git');
    if (!statSync(gitFile).isFile()) return false;
    const match = /^gitdir:\s*(.+?)\s*$/m.exec(readFileSync(gitFile, 'utf8'));
    return match !== null && isFile(join(resolve(dir, match[1]), 'commondir'));
  } catch {
    return false;
  }
}

// Whether two paths name the same folder. relative() ignores case on
// Windows, where a drive letter can arrive in either case.
function samePath(a, b) {
  return relative(realOrResolved(a), realOrResolved(b)) === '';
}

const PROJECT_DIR_RE = /^\d{3}(?:-|$)/;

/**
 * The folder whose projects/ tree holds `dir`, by name alone: the parent of a
 * projects/ folder or of a numbered project folder, or of the projects/ folder
 * above a project's external/ folder. Null for any other folder.
 */
function projectsTreeOwner(dir) {
  const here = resolve(dir);
  if (basename(here) === 'projects') return dirname(here);
  if (PROJECT_DIR_RE.test(basename(here)) && basename(dirname(here)) === 'projects') return dirname(dirname(here));
  for (let current = here; current !== dirname(current); current = dirname(current)) {
    if (basename(current) === 'external'
      && PROJECT_DIR_RE.test(basename(dirname(current)))
      && basename(dirname(dirname(current))) === 'projects') return dirname(dirname(dirname(current)));
  }
  return null;
}

/**
 * True when `dir` can own the checkouts in its projects/ tree: it is a Git
 * checkout, holds a .arckit folder with more in it than ArcKit's own memory/
 * folder (templates, options, custom codes), or holds projects/000-global,
 * which /arckit:init creates. ArcKit's session hooks create .arckit/memory in
 * any folder they treat as a repository, so that alone is no sign, and the
 * home folder never counts (#1259).
 */
function ownsProjectCheckouts(dir) {
  if (samePath(dir, homedir())) return false;
  if (existsSync(join(dir, '.git')) || isDir(join(dir, 'projects', '000-global'))) return true;
  return listDir(join(dir, '.arckit')).some((name) => name !== 'memory' && !name.startsWith('.'));
}

// The repository above `dir` that owns it, when `dir` is a checkout inside
// that repository's projects/ tree; otherwise null.
function checkoutOwner(dir) {
  const owner = projectsTreeOwner(dir);
  return owner !== null && ownsProjectCheckouts(owner) ? owner : null;
}

/**
 * True when `dir` is a checkout that belongs to the ArcKit repository above
 * it, so findRepoRoot takes that repository instead of stopping at its .git:
 * a projects/ folder kept as its own repository or submodule, a numbered
 * project folder that is a submodule, or a checkout at or below a project's
 * external/ folder. In each case the folder above projects/ must pass
 * ownsProjectCheckouts: names alone can't tell a client repository such as
 * ~/projects/001-acme from a project submodule. Any other checkout stops the
 * search (#1248, #1259).
 */
export function isInArcKitProjects(dir) {
  return checkoutOwner(dir) !== null;
}

/**
 * The repository an artefact belongs to, found from the file rather than from
 * cwd, so a session started in a nested checkout still checks and records a
 * write into the parent repository's projects (#1259). An artefact can sit at
 * any depth in a project folder, so the search takes the nearest
 * projects/<NNN-name> above the file: the project folder must be numbered,
 * and projects/ must already hold a numbered project. A folder between the
 * project and the file that is its own checkout or ArcKit repository holds
 * the file instead, and a project or projects/ folder that is its own
 * checkout belongs to the root only when the root can own it, as in
 * findRepoRoot: null in those cases, as for a path in no project.
 */
export function findArtefactRoot(filePath) {
  const dirs = [];
  for (let current = dirname(resolve(filePath)); current !== dirname(current); current = dirname(current)) {
    dirs.push(current);
  }
  for (let i = 1; i < dirs.length; i++) {
    if (basename(dirs[i]) !== 'projects' || !PROJECT_DIR_RE.test(basename(dirs[i - 1]))) continue;
    if (!isArcKitProjectsDir(dirs[i])) return null;
    const root = dirname(dirs[i]);
    const between = dirs.slice(0, i - 1);
    if (between.some((d) => existsSync(join(d, '.git')) || isArcKitProjectsDir(join(d, 'projects')))) return null;
    const ownCheckout = existsSync(join(dirs[i - 1], '.git')) || existsSync(join(dirs[i], '.git'));
    if (ownCheckout && !ownsProjectCheckouts(root)) return null;
    return root;
  }
  return null;
}

function realOrResolved(p) {
  try { return realpathSync(p); } catch { return resolve(p); }
}

// The path of `p` below `root`, or null when it is outside. Plain resolved
// paths first, so a project folder linked in from elsewhere still counts as
// inside; real paths second, for a session started through a link.
function pathBelow(root, p) {
  for (const [a, b] of [[resolve(root), resolve(p)], [realOrResolved(root), realOrResolved(p)]]) {
    const rel = relative(a, b);
    if (rel === '' || (rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel))) return rel;
  }
  return null;
}

function sessionIsIn(root, p) {
  return pathBelow(root, p) !== null;
}

/**
 * The repository a hook on a written ARC-* file works in: the one found from
 * the file when the session is inside it (started in a subfolder or a nested
 * checkout of it, or moved out of it with cd), otherwise the session's own,
 * found from cwd. An
 * ArcKit-shaped tree elsewhere, such as a test fixture, is then outside the
 * projects/ the hooks act on, so they leave it alone (#1259).
 */
export function findWriteRoot(filePath, cwd) {
  const here = resolve(cwd);
  const fromFile = findArtefactRoot(resolve(here, filePath));
  // The session is in the repository when cwd is, or the folder it started
  // in is: cwd follows Claude's cd, for example into a folder added with
  // /add-dir.
  const start = process.env.CLAUDE_PROJECT_DIR;
  if (fromFile && (sessionIsIn(fromFile, here) || (start && sessionIsIn(fromFile, start)))) return fromFile;
  return findRepoRoot(here);
}

/**
 * The path of `filePath` below `<root>/projects/`, with / separators, when it
 * lies in one of the project folders there, at any depth, as the filename
 * gate checks it. Otherwise null. Hooks that start on any ARC-* name use it
 * to leave other files alone.
 */
export function projectRelPath(root, filePath) {
  const rel = pathBelow(join(root, 'projects'), filePath);
  if (!rel) return null;
  const parts = rel.split(sep);
  return parts.length >= 2 ? parts.join('/') : null;
}

function isArcKitProjectsDir(projectsDir) {
  if (!isDir(projectsDir)) return false;
  return listDir(projectsDir).some((entry) => /^\d{3}(?:-|$)/.test(entry));
}

// ── Overlay Plugins ──

const OVERLAY_NAME_RE = /^arckit-[a-z0-9-]+$/;

function isWithin(child, parent) {
  const rel = relative(parent, child);
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

function pluginName(dir) {
  try {
    return JSON.parse(readFileSync(join(dir, '.claude-plugin', 'plugin.json'), 'utf8')).name;
  } catch {
    return null;
  }
}

/**
 * The `docs/guides/` folders of the ArcKit overlays available to this repo.
 * Each overlay ships the guides for its own commands; core ships only core's,
 * so /arckit:pages lists an overlay's guides only when that overlay is here.
 *
 * Two sources, the first found winning for each overlay:
 *  - Folders beside the core plugin: the source checkout, where core and the
 *    overlays sit side by side under plugins/ and load with --plugin-dir. In
 *    the plugin cache the folders beside core are its other versions, all
 *    named `arckit`, so this finds nothing there.
 *  - Claude Code's plugins/installed_plugins.json: every installed `arckit-*`
 *    plugin installed for the user or for this repo (or a folder above it).
 *    A repo-scoped install wins over a user-scoped one.
 *
 * @param {string} pluginRoot - the core plugin's folder (CLAUDE_PLUGIN_ROOT)
 * @param {string} repoRoot - the repo /arckit:pages runs in
 * @param {object} env - process.env, or a stand-in in tests
 * @returns {string[]} existing guide folders, sorted by overlay name
 */
export function overlayGuideDirs(pluginRoot, repoRoot, env = process.env) {
  const found = new Map();

  const core = resolve(pluginRoot);
  const parent = dirname(core);
  for (const entry of listDir(parent)) {
    const dir = join(parent, entry);
    if (dir === core) continue;
    const name = pluginName(dir);
    if (name && OVERLAY_NAME_RE.test(name) && !found.has(name)) found.set(name, dir);
  }

  const configDir = env.CLAUDE_CONFIG_DIR || join(env.HOME || homedir(), '.claude');
  let plugins = {};
  try {
    plugins = JSON.parse(readFileSync(join(configDir, 'plugins', 'installed_plugins.json'), 'utf8')).plugins || {};
  } catch {
    plugins = {};
  }
  const repo = resolve(repoRoot);
  const installed = new Map();
  for (const [key, installs] of Object.entries(plugins)) {
    const name = key.split('@')[0];
    if (!OVERLAY_NAME_RE.test(name) || found.has(name)) continue;
    for (const install of Array.isArray(installs) ? installs : [installs]) {
      if (!install || typeof install.installPath !== 'string') continue;
      if (install.projectPath) {
        if (isWithin(repo, resolve(install.projectPath))) installed.set(name, install.installPath);
      } else if (!installed.has(name)) {
        installed.set(name, install.installPath);
      }
    }
  }
  for (const [name, dir] of installed) found.set(name, dir);

  return [...found.keys()]
    .sort()
    .map((name) => join(found.get(name), 'docs', 'guides'))
    .filter((dir) => isDir(dir));
}

// ── Repository-registered doc types ──

// /arckit:template-builder makes up a type code for each template it builds
// (SECAS, VSCR) and records it in .arckit/doc-types.json, so a document built
// from that template can be written under its ARC- name. Before #1198 nothing
// read the file, and validate-arc-filename.mjs denied every such code.
//
// The file is the repository's own, so it can only add codes:
//   - a code that ArcKit registers in config/doc-types.mjs is ignored;
//   - a registered code is single-instance and has no required subdirectory;
//   - a code is 3 to 10 capitals or digits, starting with a capital, so it
//     can't be read as a compound type (SECD-MOD) or a sequence (ADR-001);
//   - a name keeps only letters, digits, spaces and plain punctuation, since
//     it reaches the Pages dashboard and Claude's project context.
// A blocking gate reads this file, so anything missing, too large or malformed
// gives no extra codes and never an error.
//
// Shape: { "types": { "SECAS": { "name": "Security Assessment", "category": "Governance" } } }
export const REPO_DOC_TYPES_PATH = '.arckit/doc-types.json';
const REPO_DOC_TYPE_CODE = /^[A-Z][A-Z0-9]{2,9}$/;
const REPO_DOC_TYPES_MAX_BYTES = 64 * 1024;
const REPO_DOC_TYPES_MAX_ENTRIES = 200;
const REPO_DOC_TYPE_NAME_MAX = 80;
const REPO_DOC_TYPE_CATEGORIES = new Set(Object.values(DOC_TYPES).map((t) => t.category));

function plainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

export function loadRepoDocTypes(repoRoot) {
  const registered = {};
  if (!repoRoot) return registered;
  let parsed;
  try {
    const file = join(repoRoot, REPO_DOC_TYPES_PATH);
    const st = statSync(file);
    if (!st.isFile() || st.size > REPO_DOC_TYPES_MAX_BYTES) return registered;
    parsed = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return registered;
  }
  if (!plainObject(parsed) || !plainObject(parsed.types)) return registered;
  for (const [code, info] of Object.entries(parsed.types).slice(0, REPO_DOC_TYPES_MAX_ENTRIES)) {
    if (!REPO_DOC_TYPE_CODE.test(code) || Object.hasOwn(DOC_TYPES, code)) continue;
    const entry = plainObject(info) ? info : {};
    const name = typeof entry.name === 'string'
      ? entry.name.replace(/\s+/g, ' ').replace(/[^\p{L}\p{N} .,&()/'-]/gu, '').replace(/ {2,}/g, ' ').trim().slice(0, REPO_DOC_TYPE_NAME_MAX).trim()
      : '';
    registered[code] = {
      name: name || code,
      category: REPO_DOC_TYPE_CATEGORIES.has(entry.category) ? entry.category : 'Other',
    };
  }
  return registered;
}

// ── Doc Type Extraction ──

// Derive compound types from DOC_TYPES config instead of hardcoding
const COMPOUND_TYPES = Object.keys(DOC_TYPES).filter(k => k.includes('-'));

export function extractDocType(filename) {
  const m = filename.match(/^ARC-\d{3}-(.+)-v\d+(\.\d+)?\.md$/);
  if (!m) return null;
  let rest = m[1];

  // Try compound types first (e.g. SECD-MOD, PRIN-COMP)
  for (const code of COMPOUND_TYPES) {
    if (rest.startsWith(code)) return code;
  }

  // Strip trailing -NNN for multi-instance types (ADR-001, DIAG-002)
  rest = rest.replace(/-\d{3}$/, '');
  return rest;
}

export function extractVersion(filename) {
  const m = filename.match(/-v(\d+(?:\.\d+)?)\.md$/);
  return m ? m[1] : null;
}

// ── Metadata Extraction ──

const DOC_CONTROL_RE = /^\|\s*\*\*([^*]+)\*\*\s*\|\s*(.+?)\s*\|/;
// Accept 1-3 digit IDs so cross-references in non-REQ artifacts (e.g.
// "Relates To: BR-1, FR-3" in an RSCH/RISK/STKE/SOBC) populate node.reqIds
// even when the REQ document uses non-padded IDs. Cross-namespace collisions
// (e.g. Azure Security Benchmark "Backup & Recovery" historically used BR-1)
// are handled by renaming the colliding IDs in the colliding templates rather
// than constraining the scanner — see arckit-claude/templates/azure-research-template.md.
const REQ_ID_PATTERN = /\b(BR-\d{1,3}|FR-\d{1,3}|NFR-[A-Z]+-\d{1,3}|NFR-\d{1,3}|INT-\d{1,3}|DR-\d{1,3})\b/g;

export function extractDocControlFields(content) {
  const fields = {};
  for (const line of content.split('\n')) {
    const m = line.match(DOC_CONTROL_RE);
    if (m) {
      fields[m[1].trim()] = m[2].trim();
    }
  }
  return fields;
}

export function extractRequirementIds(content) {
  const ids = new Set();
  let m;
  const re = new RegExp(REQ_ID_PATTERN.source, 'g');
  while ((m = re.exec(content)) !== null) {
    ids.add(m[1]);
  }
  return ids;
}

// ── Requirement Detail Extraction ──

/** MoSCoW priorities a requirement can carry, in reporting order. */
export const REQUIREMENT_PRIORITIES = ['MUST_HAVE', 'SHOULD_HAVE', 'COULD_HAVE', 'WONT_HAVE', 'UNSPECIFIED'];

const MOSCOW = { m: 'MUST_HAVE', s: 'SHOULD_HAVE', c: 'COULD_HAVE', w: 'WONT_HAVE' };

/**
 * Read a MoSCoW priority from the value of a Priority field: "MUST_HAVE",
 * "Must Have", "Won't Have", "M", or the older MUST/SHOULD/MAY words (MAY
 * reads as COULD_HAVE). Anything else, including an unfilled
 * "[MUST_HAVE | ...]" placeholder, returns null.
 */
function parsePriorityValue(value) {
  const m = value.trim().match(/^(must|should|could|won['’]?t|may|[mscw])(?:[\s_-]*have)?\b/i);
  if (!m) return null;
  const word = m[1].toLowerCase();
  return word === 'may' ? MOSCOW.c : MOSCOW[word[0]];
}

/**
 * Parse requirement headings and details from a REQ document.
 * Looks for ### ID: Description headings and priority markers.
 * Returns array of { id, category, description, priority }, where priority
 * is one of REQUIREMENT_PRIORITIES.
 */
export function extractRequirementDetails(content) {
  const requirements = [];
  const lines = content.split('\n');

  // Map prefix to category
  const categoryMap = {
    'BR': 'Business',
    'FR': 'Functional',
    'NFR': 'Non-Functional',
    'INT': 'Integration',
    'DR': 'Data',
  };

  // Pattern for requirement headings: ### or #### BR-001: Description text
  // Template uses ### for BR, #### for FR/NFR/INT/DR — match both levels
  const headingRe = /^#{3,4}\s+((?:BR|FR|NFR(?:-[A-Z]+)?|INT|DR)-\d{1,3}):\s*(.+)/;
  // A Priority field: "**Priority**: MUST_HAVE", "**Priority:** Must Have"
  // or a "| Priority | MUST |" table row
  const priorityFieldRe = /^\s*(?:[-*]\s+)?\|?\s*\*{0,2}Priority\*{0,2}\s*(?::\*{0,2}|\|)\s*\*{0,2}\s*(.+)$/i;
  // Older REQ files with no Priority field: a bare MUST/SHOULD/MAY near the heading
  const legacyPriorityRe = /\b(MUST|SHOULD|MAY)\b/;

  for (let i = 0; i < lines.length; i++) {
    const headingMatch = lines[i].match(headingRe);
    if (!headingMatch) continue;

    const id = headingMatch[1];
    const description = headingMatch[2].trim();

    // Determine category from prefix
    let category = 'Unknown';
    for (const [prefix, cat] of Object.entries(categoryMap)) {
      if (id.startsWith(prefix)) {
        category = cat;
        break;
      }
    }

    // The template puts the Priority field 11 to 28 lines below the heading,
    // so read the whole block, up to the next h2, h3 or h4
    let priority = null;
    let legacy = null;
    for (let j = i + 1; j < lines.length; j++) {
      if (/^#{2,4}\s+/.test(lines[j])) break;
      const field = lines[j].match(priorityFieldRe);
      if (field) {
        priority = parsePriorityValue(field[1]);
        if (priority) break;
      }
      if (!legacy && j <= i + 10) {
        const word = lines[j].match(legacyPriorityRe);
        if (word) legacy = parsePriorityValue(word[1]);
      }
    }
    priority = priority || legacy || 'UNSPECIFIED';

    requirements.push({ id, category, description, priority });
  }

  // Merge: also extract IDs via regex to catch requirements not under headings
  // (e.g. table rows, inline references, or unexpected heading levels)
  const headingIds = new Set(requirements.map(r => r.id));
  const allIds = extractRequirementIds(content);
  for (const id of allIds) {
    if (headingIds.has(id)) continue; // already captured via heading
    let category = 'Unknown';
    for (const [prefix, cat] of Object.entries(categoryMap)) {
      if (id.startsWith(prefix)) {
        category = cat;
        break;
      }
    }
    requirements.push({ id, category, description: '(extracted from content)', priority: 'UNSPECIFIED' });
  }

  return requirements;
}

// ── Principles Extraction ──

/**
 * Parse PRIN files for principle entries.
 * Extracts principle number, title, category, statement, and validation gate counts.
 * Returns array of { id, title, category, statement, gateCount, gatesPassed }
 */
export function extractPrinciples(content) {
  const principles = [];
  const lines = content.split('\n');

  let currentCategory = '';

  for (let i = 0; i < lines.length; i++) {
    // Category headings: ## N. Category Principles
    const catMatch = lines[i].match(/^##\s+\d+\.\s+(.+?)\s*Principles?\s*$/i);
    if (catMatch) {
      currentCategory = catMatch[1].trim();
      continue;
    }

    // Principle headings: ### N. Title, or a prefixed ID as the overlays write
    // them: ### ORG-1. Title (an organisation's own), ### DDTS-01: Title (Defra)
    const prinMatch = lines[i].match(/^###\s+(\d+|[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-\d+)[.:]\s+(.+)/);
    if (!prinMatch) continue;

    const id = prinMatch[1];
    const title = prinMatch[2].trim();

    // Extract principle statement from **Principle Statement**: blocks in next ~15 lines
    let statement = '';
    let gateCount = 0;
    let gatesPassed = 0;

    for (let j = i + 1; j < Math.min(i + 40, lines.length); j++) {
      // Stop if we hit another h2 or h3
      if (/^#{2,3}\s+/.test(lines[j])) break;

      // Principle statement
      const stmtMatch = lines[j].match(/\*\*Principle Statement\*\*:\s*(.+)/i);
      if (stmtMatch) {
        statement = stmtMatch[1].trim();
      }

      // Count validation gates (checked [x] and unchecked [ ])
      if (/\[x\]/i.test(lines[j])) {
        gateCount = gateCount + 1;
        gatesPassed = gatesPassed + 1;
      } else if (/\[\s\]/.test(lines[j])) {
        gateCount = gateCount + 1;
      }
    }

    principles.push({ id, title, category: currentCategory, statement, gateCount, gatesPassed });
  }

  return principles;
}

// ── Risk Entry Extraction ──

/**
 * Parse RISK files for risk entries.
 * Extracts from ranked table rows and fallback heading format.
 * Returns array of { id, title, category, inherent, residual, owner, status, response }
 */
export function extractRiskEntries(content) {
  const risks = [];
  const seenIds = new Set();
  const lines = content.split('\n');

  // Try table rows first: | R-NNN | Title | Category | ... |
  const tableRe = /^\|\s*(R-\d{3})\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|/;
  for (const line of lines) {
    const m = line.match(tableRe);
    if (!m) continue;
    // Skip header rows
    if (m[1] === 'R-NNN' || /^-+$/.test(m[2].trim())) continue;
    if (seenIds.has(m[1])) continue;
    seenIds.add(m[1]);
    risks.push({
      id: m[1],
      title: m[2].trim(),
      category: m[3].trim(),
      inherent: m[4].trim(),
      residual: m[5].trim(),
      owner: m[6].trim(),
      status: m[7].trim(),
      response: m[8].trim(),
    });
  }

  // Fallback: ### Risk R-001: Title headings
  const headingRe = /^###\s+Risk\s+(R-\d{3}):\s*(.+)/i;
  for (let i = 0; i < lines.length; i++) {
    const hm = lines[i].match(headingRe);
    if (!hm || seenIds.has(hm[1])) continue;
    seenIds.add(hm[1]);

    // Scan next ~15 lines for metadata
    let category = '', inherent = '', residual = '', owner = '', status = '', response = '';
    for (let j = i + 1; j < Math.min(i + 16, lines.length); j++) {
      if (/^#{2,3}\s+/.test(lines[j])) break;
      const kvMatch = lines[j].match(/\*\*(.+?)\*\*:\s*(.+)/);
      if (!kvMatch) continue;
      const key = kvMatch[1].toLowerCase();
      const val = kvMatch[2].trim();
      if (key.includes('category')) category = val;
      else if (key.includes('inherent')) inherent = val;
      else if (key.includes('residual')) residual = val;
      else if (key.includes('owner')) owner = val;
      else if (key.includes('status')) status = val;
      else if (key.includes('response')) response = val;
    }

    risks.push({ id: hm[1], title: hm[2].trim(), category, inherent, residual, owner, status, response });
  }

  return risks;
}

// ── Hook Output ──

/**
 * Emit a PostToolUse `hookSpecificOutput.updatedToolOutput` payload to stdout.
 * Replaces the tool output the model sees with our string. Use this when the
 * hook actually did something the model should know about (e.g. stamped a
 * file, updated a manifest); stay silent (do not call this) when the hook
 * was a no-op so the original tool output is preserved.
 *
 * Available since Claude Code v2.1.121 for all tools (was Bash-only before).
 * When multiple PostToolUse hooks emit on the same tool call, the last hook's
 * payload wins — so a downstream hook must include any signal earlier hooks
 * needed to surface.
 *
 * @param {string} text - The string to present to the model as the tool output.
 */
export function emitUpdatedToolOutput(text) {
  const payload = {
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      updatedToolOutput: text,
    },
  };
  writeSync(1, JSON.stringify(payload));
}

/**
 * The output a PreToolUse gate prints to stop a tool call. Claude Code shows
 * the reason to the model, so it can correct the call and try again.
 *
 * This is the current form. PreToolUse used to take a top-level
 * `{decision: "block", reason}`; Claude Code's hooks reference now marks that
 * deprecated for this event. Top-level `decision` is still the current form for
 * UserPromptSubmit, PostToolUse and Stop, so those hooks keep it.
 *
 * Print it and exit 0. Claude Code would also block on exit 2, but the
 * Antigravity adapter (`scripts/antigravity/agy-hook.mjs`) reads a non-zero
 * exit as a gate that could not run, which it blocks only for an ARC-* file.
 *
 * @param {string} reason - What was wrong and how to fix it.
 * @returns {object} The payload to `JSON.stringify` to stdout.
 */
export function preToolUseDeny(reason) {
  return {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  };
}

// ── Hook Context Budget ──
//
// Claude Code caps a hook's additionalContext, systemMessage and
// initialUserMessage strings, and its plain stdout, at 10,000 characters each.
// Over that, it saves the text to a file in the session directory and passes
// Claude only the path and the first 2,000 characters. Nothing raises the cap
// and Claude isn't asked to read the file, so a hook that goes over silently
// loses most of what it injects. https://code.claude.com/docs/en/hooks

/** Claude Code's limit on one hook context string, in characters. */
export const HOOK_CONTEXT_LIMIT = 10000;

/** What ArcKit hooks aim for, leaving headroom under HOOK_CONTEXT_LIMIT. */
export const HOOK_CONTEXT_BUDGET = 9500;

/** Room kept for the closing note when context is shortened. */
const NOTE_MAX = 600;

function linesCost(lines) {
  let n = 0;
  for (const line of lines) n += String(line).length + 1;
  return n;
}

function sectionLines(s) {
  return [...(s.open || []), ...(s.items || []), ...(s.close || [])];
}

/**
 * The closing line of a shortened context: what was left out and how to get
 * it. Kept on one line and under NOTE_MAX characters.
 *
 * @param {string[]} missing  Descriptions of what was left out.
 * @param {string} rest       How to get what was left out.
 * @returns {string}
 */
export function shortenedNote(missing, rest = '') {
  const lead = "**Shortened:** this hook output was cut to stay under Claude Code's 10,000-character limit on hook context.";
  const how = String(rest || '').replace(/\s*\n\s*/g, ' ').trim();
  const build = (shown, more) => {
    const parts = [...shown];
    if (more > 0) parts.push(`and ${more} more`);
    const left = parts.length > 0 ? ` Left out: ${parts.join('; ')}.` : '';
    return `${lead}${left}${how ? ` ${how}` : ''}`;
  };
  let shown = missing.length;
  let note = build(missing, 0);
  while (note.length > NOTE_MAX && shown > 0) {
    shown--;
    note = build(missing.slice(0, shown), missing.length - shown);
  }
  return note.length > NOTE_MAX ? `${note.slice(0, NOTE_MAX - 3)}...` : note;
}

/**
 * Join a hook's context so it stays under Claude Code's limit.
 *
 * When everything fits in `budget`, the result is exactly `head`, every
 * section and `tail` joined with newlines, so small repositories see no
 * change. Otherwise sections are filled one item at a time, highest value
 * first, and a closing line says what was left out and how to get it.
 *
 * Each section is `{ title, unit, open, items, close, priority, keep, needs }`:
 *   - `open` and `close` frame the items (a heading, a table header, a code
 *     fence) and appear only when the section does;
 *   - `keep: true` sections are placed first, whole or not at all, in
 *     ascending `priority`, within `keepShare` of the room; the first that
 *     can't fit and every keep section after it are left out;
 *   - the others are filled in ascending `priority` (default 0), ties in
 *     the order given. The first one that can't fit is cut short, and every
 *     section after it is left out, so the order is the order of value;
 *   - `needs` names another section (the object) that must be kept for this
 *     one to appear, such as the heading a list sits under. Without it the
 *     section is skipped, and isn't named in the note on its own;
 *   - `leftOut`, if given, is how the note names the section when none of it
 *     is kept (so a heading can speak for the sections that need it).
 * Output always keeps the order given; only what is filled first changes.
 * `head` and `tail` are always kept: put fences and instructions there.
 *
 * @param {object} parts
 * @param {string[]} [parts.head]
 * @param {object[]} [parts.sections]
 * @param {string[]} [parts.tail]
 * @param {string} [parts.rest]    How to get what was left out.
 * @param {number} [parts.budget]  Characters to stay within.
 * @param {number} [parts.keepShare]  The most of the room, after head, tail
 *   and note, that keep sections may take (default 1, all of it).
 * @returns {string}
 */
export function fitHookContext({ head = [], sections = [], tail = [], rest = '', budget = HOOK_CONTEXT_BUDGET, keepShare = 1 } = {}) {
  const full = [...head, ...sections.flatMap(sectionLines), ...tail].join('\n');
  if (full.length <= budget) return full;

  let room = budget - linesCost(head) - linesCost(tail) - NOTE_MAX - 2;
  const kept = sections.map(() => null);
  const byPriority = keep => sections
    .map((s, i) => i)
    .filter(i => Boolean(sections[i].keep) === keep)
    .sort((a, b) => (sections[a].priority || 0) - (sections[b].priority || 0) || a - b);
  const blocked = s => Boolean(s.needs) && kept[sections.indexOf(s.needs)] === null;

  // Keep sections may use only `keepShare` of the room, so a long run of
  // them (one summary line per project) can't leave the rest nothing.
  let keepRoom = Math.floor(room * keepShare);
  for (const i of byPriority(true)) {
    const cost = linesCost(sectionLines(sections[i]));
    if (blocked(sections[i]) || cost > keepRoom) break;
    kept[i] = (sections[i].items || []).length;
    keepRoom -= cost;
    room -= cost;
  }

  for (const i of byPriority(false)) {
    const s = sections[i];
    if (blocked(s)) continue;
    const items = s.items || [];
    const frame = linesCost([...(s.open || []), ...(s.close || [])]);
    const first = items.length > 0 ? String(items[0]).length + 1 : 0;
    if (frame + first > room) break;
    room -= frame;
    let n = 0;
    for (const item of items) {
      const cost = String(item).length + 1;
      if (cost > room) break;
      room -= cost;
      n++;
    }
    kept[i] = n;
    if (n < items.length) break;
  }

  const out = [...head];
  const missing = [];
  sections.forEach((s, i) => {
    const items = s.items || [];
    const unit = s.unit ? ` ${s.unit}` : '';
    if (kept[i] === null) {
      if (blocked(s)) return; // named through the section it needs
      if (s.leftOut) {
        missing.push(s.leftOut);
      } else if (s.title && (items.length > 0 || (s.open || []).length > 0)) {
        missing.push(items.length > 0 ? `${s.title} (all ${items.length}${unit})` : s.title);
      }
      return;
    }
    out.push(...(s.open || []), ...items.slice(0, kept[i]), ...(s.close || []));
    if (kept[i] < items.length && s.title) {
      missing.push(`${s.title} (${items.length - kept[i]} of ${items.length}${unit})`);
    }
  });
  out.push(...tail);

  // A blank line first, so Markdown doesn't fold the note into a list above.
  const note = shortenedNote(missing, rest);
  const body = out.join('\n');
  if (body.length + 2 + note.length <= budget) return `${body}\n\n${note}`;
  // Last resort: `head` and `tail` alone were too long. Cut at a line, close
  // whatever block or fence the cut leaves open, then add the note outside.
  return `${cutClosingFrames(body.split('\n'), budget - note.length - 2)}\n\n${note}`;
}

// A whole line that opens or closes an untrusted-data block, as written by
// graph-inject.mjs and arckit-session.mjs. A line merely quoting a tag, such
// as the "> **Untrusted data:** everything between `<...>`" notice, isn't one.
const UNTRUSTED_OPEN_RE = /^<(untrusted-[a-z]+-data) id="([0-9a-f]+)">$/;
// A Markdown code fence: up to three spaces, then three or more ` or ~.
const FENCE_RE = /^ {0,3}(`{3,}|~{3,})(.*)$/;

/** The frames open after `line`, given those open before it (innermost last). */
function framesAfter(stack, line) {
  const top = stack[stack.length - 1];
  if (top?.fence) {
    // Inside a code fence only its own closing fence counts.
    const m = line.match(FENCE_RE);
    if (m && m[1][0] === top.fence[0] && m[1].length >= top.fence.length && !m[2].trim()) return stack.slice(0, -1);
    return stack;
  }
  if (top?.closer && line === top.closer) return stack.slice(0, -1);
  const fence = line.match(FENCE_RE);
  if (fence) return [...stack, { fence: fence[1], closer: fence[1] }];
  const tag = line.match(UNTRUSTED_OPEN_RE);
  if (tag) return [...stack, { closer: `</${tag[1]} id="${tag[2]}">` }];
  return stack;
}

/**
 * Keep whole lines from the start while they fit in `max` characters
 * together with the lines needed to close every untrusted-data block and
 * code fence still open, then close them. A cut never leaves a frame open,
 * so nothing after it can read as part of untrusted data.
 *
 * @param {string[]} lines
 * @param {number} max
 * @returns {string}
 */
export function cutClosingFrames(lines, max) {
  const closing = stack => stack.reduceRight((n, f) => n + f.closer.length + 1, 0);
  const kept = [];
  let used = 0;
  let stack = [];
  for (const line of lines) {
    const next = framesAfter(stack, line);
    const cost = line.length + 1;
    if (used + cost + closing(next) > max + 1) break;
    kept.push(line);
    used += cost;
    stack = next;
  }
  for (let i = stack.length - 1; i >= 0; i--) kept.push(stack[i].closer);
  return kept.join('\n');
}

/**
 * Fit several independent blocks (one per project) into one budget. When all
 * of them fit they are joined unchanged; otherwise each block gets an equal
 * share, no less than `minShare`, and blocks that can't have one are named in
 * a closing note.
 *
 * @param {Array<{name: string, parts: object}>} blocks  `parts` as for fitHookContext.
 * @param {object} opts
 * @param {string} [opts.separator]
 * @param {string} [opts.rest]      How to get the blocks left out.
 * @param {number} [opts.minShare]
 * @param {number} [opts.budget]
 * @returns {string}
 */
export function fitHookBlocks(blocks, { separator = '\n\n---\n\n', rest = '', minShare = 3000, budget = HOOK_CONTEXT_BUDGET } = {}) {
  if (blocks.length === 1) return fitHookContext({ ...blocks[0].parts, budget });
  const whole = blocks.map(b => fitHookContext({ ...b.parts, budget: Infinity })).join(separator);
  if (whole.length <= budget) return whole;

  const shareOf = count => Math.floor((budget - separator.length * (count - 1)) / count);
  if (shareOf(blocks.length) >= minShare) {
    return blocks.map(b => fitHookContext({ ...b.parts, budget: shareOf(blocks.length) })).join(separator);
  }
  const room = budget - NOTE_MAX - 2;
  const fitting = Math.max(1, Math.floor((room + separator.length) / (minShare + separator.length)));
  const share = Math.floor((room - separator.length * (fitting - 1)) / fitting);
  const shown = blocks.slice(0, fitting).map(b => fitHookContext({ ...b.parts, budget: share }));
  const note = shortenedNote(blocks.slice(fitting).map(b => b.name), rest);
  return `${shown.join(separator)}\n\n${note}`;
}

// ── Hook Input ──

/**
 * Read stdin and parse as JSON. Exits the process silently on any failure
 * (empty stdin, invalid JSON). This consolidates the 12-line pattern that
 * every hook repeats.
 *
 * @returns {object} Parsed hook input data
 */
export function parseHookInput() {
  let raw = '';
  try {
    raw = readFileSync(0, 'utf8');
  } catch {
    process.exit(0);
  }
  if (!raw || !raw.trim()) process.exit(0);

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    process.exit(0);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) process.exit(0);
  return data;
}

/**
 * True when the module at this URL is the script Node was asked to run.
 *
 * Compares real paths. `import.meta.url` is always one and `process.argv[1]`
 * isn't, so through a symlinked plugin folder a plain comparison is false and
 * a hook does nothing and exits 0, which Claude Code reads as success.
 *
 * @param {string} moduleUrl `import.meta.url`
 * @returns {boolean}
 */
export function isMainModule(moduleUrl) {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}

// ── Version helpers ──

/**
 * Extract a semver (major.minor.patch) from arbitrary text such as
 * `claude --version` output or a `CLAUDE_CODE_VERSION` value.
 *
 * @param {string|null|undefined} text
 * @returns {string|null} the matched version, or null when none present
 */
export function parseVersion(text) {
  const match = /(\d+\.\d+\.\d+)/.exec(text || '');
  return match ? match[1] : null;
}

/**
 * Compare two semver strings (major.minor.patch). Missing components count
 * as 0, so `2.1` equals `2.1.0`.
 *
 * @returns {number} > 0 if a > b, < 0 if a < b, 0 if equal
 */
export function compareVersions(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const va = pa[i] || 0;
    const vb = pb[i] || 0;
    if (va !== vb) return va - vb;
  }
  return 0;
}
