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

import { existsSync, lstatSync, readFileSync, realpathSync, statSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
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
  let current = resolve(cwd);
  while (true) {
    if (isArcKitProjectsDir(join(current, 'projects'))) return current;
    // Check the checkout itself, but never search its parent. Worktrees use a
    // .git file. A checkout inside the ArcKit projects/ tree belongs to the
    // repository above it: that repository is the answer, or nothing is, and
    // the search goes no higher (#1259).
    if (existsSync(join(current, '.git'))) {
      const owner = checkoutOwner(current);
      return owner !== null && isArcKitProjectsDir(join(owner, 'projects')) ? owner : null;
    }
    const parent = resolve(current, '..');
    if (parent === current) break;
    current = parent;
  }
  return null;
}

const PROJECT_DIR_RE = /^\d{3}(?:-|$)/;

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

function realOrResolved(p) {
  try { return realpathSync(p); } catch { return resolve(p); }
}

// relative() ignores case on Windows, where a drive letter can arrive in
// either case.
function samePath(a, b) {
  return relative(realOrResolved(a), realOrResolved(b)) === '';
}

// A Git checkout, a .arckit folder with more in it than ArcKit's own memory/
// folder, or a folder holding projects/000-global, which /arckit:init
// creates; never the home folder. ArcKit's session hooks create .arckit/memory
// in any folder they treat as a repository, so that alone is no sign (#1259).
function ownsProjectCheckouts(dir) {
  if (samePath(dir, homedir())) return false;
  if (existsSync(join(dir, '.git')) || isDir(join(dir, 'projects', '000-global'))) return true;
  return listDir(join(dir, '.arckit')).some((name) => name !== 'memory' && !name.startsWith('.'));
}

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
 * ownsProjectCheckouts, so a client repository such as ~/projects/001-acme
 * never reaches it. Any other checkout stops the search (#1248, #1259).
 */
export function isInArcKitProjects(dir) {
  return checkoutOwner(dir) !== null;
}

function isArcKitProjectsDir(projectsDir) {
  if (!isDir(projectsDir)) return false;
  return listDir(projectsDir).some((entry) => /^\d{3}(?:-|$)/.test(entry));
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
  process.stdout.write(JSON.stringify(payload));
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
  return data;
}
