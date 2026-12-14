#!/usr/bin/env node
/**
 * ArcKit PostToolUse (Write) Hook - Auto-update docs/manifest.json
 *
 * Fires after any Write tool call. If the written file is an ARC-*.md under
 * projects/, the hook incrementally updates docs/manifest.json so it stays
 * current without requiring a full /arckit:pages re-run.
 *
 * Guards (exit silently if any fail):
 *   - docs/manifest.json doesn't exist (no pages setup yet)
 *   - File path doesn't contain /projects/
 *   - Filename doesn't match ARC-NNN-*-vN.N.md pattern
 *   - The artefact is gitignored (a published index must not reference a
 *     file that will never be published)
 *
 * Ownership of docs/manifest.json:
 *   - sync-guides.mjs, driven by /arckit:pages, is the FULL generator. It
 *     rewrites the entire file, all twelve keys, from a scan of the repo.
 *   - THIS hook is an incremental updater. It appends/refreshes single project
 *     artefact entries between /arckit:pages runs, so the dashboard stays
 *     current without a full rebuild. That is the product behaviour in a
 *     user's repo.
 *
 *   Both apply the same gitignore guard, so neither can publish an index entry
 *   for a file git will never serve. sync-guides.mjs got its copy in #727;
 *   this hook has had one since #690.
 *
 *   (An earlier version of this comment named scripts/generate-docs-manifest.py
 *   as the other owner and claimed the two could not overlap "because ArcKit
 *   gitignores its own projects/". That script was reverted in #691, and the
 *   non-overlap never held: sync-guides.mjs rewrites projects[] wholesale and
 *   had no guard, which is how a local scan of a gitignored projects/ reached
 *   the published manifest.)
 *
 * Hook Type: PostToolUse
 * Matcher: Write
 * Input (stdin):  JSON { tool_name, tool_input: { file_path, content }, cwd }
 * Output (stdout): On successful manifest update, a hookSpecificOutput
 *                  payload with updatedToolOutput so the model sees that
 *                  the manifest stayed in sync (Claude Code v2.1.121+).
 *                  Silent on no-op so original tool output is preserved.
 *                  NOTE: provenance-stamp.mjs also runs on PostToolUse Write
 *                  and emits its own updatedToolOutput, which will overwrite
 *                  this one. provenance-stamp re-surfaces the manifest signal
 *                  in its message — see that hook for the merged output.
 * Exit codes:      0 always
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, basename, resolve } from 'node:path';
import { DOC_TYPES, SUBDIR_MAP } from '../config/doc-types.mjs';
import { isDir, isFile, findArtefactRoot, findRepoRoot, loadRepoDocTypes, parseHookInput, emitUpdatedToolOutput, projectRelPath } from './hook-utils.mjs';
import { extractFirstHeading, parseFrontmatter } from './okf-frontmatter.mjs';

// ── Static data (derived from central config) ──

// DOC_TYPE_META: { code: { category, title } } — derived from DOC_TYPES
const DOC_TYPE_META = Object.fromEntries(
  Object.entries(DOC_TYPES).map(([code, { name, category }]) => [code, { category, title: name }])
);

// Subdirectory name → manifest array key (derived from SUBDIR_MAP + reviews)
const SUBDIR_TO_KEY = {};
for (const dir of new Set(Object.values(SUBDIR_MAP))) {
  SUBDIR_TO_KEY[dir] = dir.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}
SUBDIR_TO_KEY['reviews'] = 'reviews';

// ── Doc type extraction ──

// True only when git actively ignores the path. Untracked-but-not-ignored
// returns false, which is the case for any newly written artefact in a repo
// that tracks projects/. Fail open on any error: no git, not a repo, or git
// unavailable all mean "cannot prove it is ignored", so index it.
function isGitIgnored(filePath, repoRoot) {
  try {
    const r = spawnSync('git', ['check-ignore', '-q', '--', filePath], {
      cwd: repoRoot,
      timeout: 2000,
      stdio: 'ignore',
    });
    return r.status === 0;
  } catch {
    return false;
  }
}

function extractDocType(filename) {
  const m = filename.match(/^ARC-\d{3}-(.+)-v\d+(\.\d+)?\.md$/);
  if (!m) return null;
  let rest = m[1];

  // Try compound types first (longest match)
  for (const code of Object.keys(DOC_TYPE_META)) {
    if (code.includes('-') && rest.startsWith(code)) {
      return code;
    }
  }

  // Strip trailing -NNN for multi-instance types
  rest = rest.replace(/-\d{3}$/, '');

  return rest;
}

function extractDocId(filename) {
  return filename.replace(/\.md$/, '');
}

/** Strip version to get base ID for dedup: ARC-001-REQ-v1.0 → ARC-001-REQ */
function baseId(documentId) {
  if (typeof documentId !== 'string' || documentId.length === 0) return null;
  return documentId.replace(/-v\d+(\.\d+)?$/, '');
}

function entryBaseId(entry) {
  if (!entry || typeof entry !== 'object') return null;
  if (typeof entry.documentId === 'string' && entry.documentId.length > 0) {
    return baseId(entry.documentId);
  }
  if (typeof entry.path === 'string' && entry.path.length > 0) {
    return baseId(extractDocId(basename(entry.path)));
  }
  return null;
}

function extractFrontmatterTitle(content) {
  const parsed = parseFrontmatter(content || '');
  if (!parsed.hasFrontmatter || parsed.error) return null;
  const title = parsed.data.title;
  return typeof title === 'string' && title.trim() ? title.trim() : null;
}

// ── Main ──

const data = parseHookInput();

const filePath = (data.tool_input || {}).file_path || '';
const fileContent = (data.tool_input || {}).content || '';
const cwd = data.cwd || process.cwd();

// ── Guard: must be an ARC file under projects/ ──
if (!filePath.includes('/projects/')) process.exit(0);

const filename = basename(filePath);
if (!/^ARC-\d{3}-.+-v\d+(\.\d+)?\.md$/.test(filename)) process.exit(0);

// ── Guard: repo must have docs/manifest.json ──
// Found from the file first, so a write into the parent repository's projects
// from a session in a nested checkout updates the parent's manifest (#1259).
const repoRoot = findArtefactRoot(resolve(cwd, filePath)) || findRepoRoot(cwd);
if (!repoRoot) process.exit(0);

// ── Guard: the file sits in one of the repository's project folders ──
// The hook starts on any ARC-* name, so a document elsewhere, such as docs/
// in a clone under ~/projects, is left alone. The project is read from the
// path below the root, never from the first /projects/ in it (#1259).
const afterProjects = projectRelPath(repoRoot, resolve(cwd, filePath)); // "001-foo/ARC-..." or "001-foo/decisions/ARC-..."
if (!afterProjects) process.exit(0);

// Codes the repository registers for /arckit:template-builder templates (#1198).
for (const [code, { name, category }] of Object.entries(loadRepoDocTypes(repoRoot))) {
  DOC_TYPE_META[code] = { category, title: name };
}

const manifestPath = join(repoRoot, 'docs', 'manifest.json');
if (!isFile(manifestPath)) process.exit(0);

// ── Guard: never index an artefact git will not publish ──
//
// docs/manifest.json is a published index — in the ArcKit repo itself it is
// served at arckit.org/manifest.json. Indexing a gitignored artefact puts a
// reference to a file that exists only on one machine into a file everyone
// fetches, i.e. a permanent 404.
//
// This matters most in the ArcKit repo, where `projects/` is gitignored, so
// writing any ARC artefact used to append a group referencing an unpublished
// path — and that also collided with scripts/generate-docs-manifest.py, which
// rebuilds the same file from tracked sources and legitimately drops them.
//
// IGNORED, not merely untracked. A brand-new artefact in a repo that tracks
// projects/ is untracked until committed and must still be indexed; only an
// ignored path can never be published. Fail open: if git is unavailable or
// this is not a repo, index as before.
if (isGitIgnored(filePath, repoRoot)) process.exit(0);

// ── Parse manifest ──
let manifest;
try {
  manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
} catch {
  process.exit(0);
}

// ── Extract file metadata ──
const docType = extractDocType(filename);
const meta = DOC_TYPE_META[docType] || { category: 'Other', title: docType || 'Unknown' };
const documentId = extractDocId(filename);
const newBaseId = baseId(documentId);

// ── Determine project dir and subdirectory from path ──
// Path: .../projects/{NNN-name}/[subdir/]ARC-*.md
const parts = afterProjects.split('/');
const projectDirName = parts[0]; // "001-foo" or "000-global"

// Determine if file is in a subdirectory
let subdirName = null;
if (parts.length === 3) {
  // projects/001-foo/decisions/ARC-*.md
  subdirName = parts[1];
}

// Build the relative path for manifest
const relPath = `projects/${afterProjects}`;

// Determine title: for multi-instance types in subdirs, use first heading
let title = meta.title;
if (subdirName && fileContent) {
  const heading = extractFirstHeading(fileContent) || extractFrontmatterTitle(fileContent);
  if (heading) title = heading;
}

// Build the new entry
const newEntry = { path: relPath, title, documentId };

// ── Handle 000-global ──
if (projectDirName === '000-global') {
  // Add category for global docs
  newEntry.category = meta.category;

  if (!Array.isArray(manifest.global)) manifest.global = [];

  // Dedup: remove any existing entry with same base ID
  manifest.global = manifest.global.filter(e => entryBaseId(e) !== newBaseId);
  manifest.global.push(newEntry);

  // Update defaultDocument if this is a PRIN doc
  if (docType === 'PRIN') {
    const existing = manifest.global.find(d => d.documentId && d.documentId.includes('PRIN'));
    if (existing) {
      existing.isDefault = true;
      manifest.defaultDocument = existing.path;
    }
  }

  // Update timestamp and write
  manifest.generated = new Date().toISOString();
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  emitUpdatedToolOutput(
    `File written: ${filePath}\n[ArcKit] docs/manifest.json updated: ${documentId} → global`,
  );
  process.exit(0);
}

// ── Handle numbered project ──
if (!Array.isArray(manifest.projects)) manifest.projects = [];

// Find existing project or create new one
let project = manifest.projects.find(p => p.id === projectDirName);
if (!project) {
  // Derive display name: "001-fuel-prices" → "Fuel Prices"
  const displayName = projectDirName
    .replace(/^\d{3}-/, '')
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  project = {
    id: projectDirName,
    name: displayName,
    documents: [],
  };
  manifest.projects.push(project);
}

// Determine target array key
let targetKey = 'documents';
if (subdirName && SUBDIR_TO_KEY[subdirName]) {
  targetKey = SUBDIR_TO_KEY[subdirName];
}

// Ensure target array exists
if (!Array.isArray(project[targetKey])) project[targetKey] = [];

// For root documents, include category
if (targetKey === 'documents') {
  newEntry.category = meta.category;
}

// Dedup: remove any existing entry with same base ID
project[targetKey] = project[targetKey].filter(e => entryBaseId(e) !== newBaseId);
project[targetKey].push(newEntry);

// Update timestamp and write
manifest.generated = new Date().toISOString();
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
emitUpdatedToolOutput(
  `File written: ${filePath}\n[ArcKit] docs/manifest.json updated: ${documentId} → ${projectDirName}/${targetKey}`,
);
process.exit(0);
