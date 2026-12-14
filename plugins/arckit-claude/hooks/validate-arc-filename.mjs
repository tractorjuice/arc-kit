#!/usr/bin/env node
/**
 * ArcKit PreToolUse (Write) Hook - ARC Filename Convention Enforcement
 *
 * Intercepts Write tool calls targeting ARC-* files under projects/ and, when the
 * filename breaks the ArcKit naming convention (ARC-{PID}-{TYPE}[-{SEQ}]-v{VER}.md),
 * blocks the write and names the correct path, so Claude writes there instead.
 *
 * It never rewrites the tool call itself: the Claude plugin directory treats a
 * PreToolUse hook that changes a tool's input as the plugin acting on its own
 * behalf, and declined the core plugin for it. A block is a gate, not a grant.
 *
 * Corrections named in the block reason:
 *   - Zero-pads project ID to 3 digits (1 -> 001)
 *   - Normalizes version format (v1 -> v1.0)
 *   - Corrects project ID to match directory number (ARC-999 in 001-foo/ -> ARC-001)
 *   - Moves multi-instance types to correct subdirectory (ADR -> decisions/)
 *   - Assigns next sequence number for multi-instance types missing one
 *
 * Valid type codes are those in config/doc-types.mjs plus any the repository
 * registers in .arckit/doc-types.json for a /arckit:template-builder template
 * (loadRepoDocTypes in hook-utils.mjs). A registered code can't redefine a
 * built-in one and is always single-instance (#1198).
 *
 * The hook only reads the filesystem. It resolves file_path and acts only when the
 * result lies inside <repo>/projects/<project>/, where <repo> is found from cwd, so a
 * path that climbs out of projects/ with '..' is neither normalised nor named back to
 * the model. It never creates directories: it runs before the user approves the
 * Write, and the Write tool creates missing parents itself.
 *
 * Hook Type: PreToolUse
 * Matcher: Write
 * Input (stdin):  JSON { tool_name, tool_input: { file_path, content }, ... }
 * Output (stdout): a PreToolUse deny (`hookSpecificOutput.permissionDecision: 'deny'`)
 *                  whose reason names the corrected path, or the valid type codes for
 *                  an unknown one (model-visible so it can self-correct), or empty for
 *                  pass-through.
 * Exit code:       0 in all cases. The deny carries the reason back to the model rather
 *                  than failing as a hard permission error (which only the user would see).
 */

import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { KNOWN_TYPES, MULTI_INSTANCE_TYPES, SUBDIR_MAP } from '../config/doc-types.mjs';
import { findArtefactRoot, findRepoRoot, loadRepoDocTypes, preToolUseDeny, REPO_DOC_TYPES_PATH } from './hook-utils.mjs';

// --- Main ---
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

if (!data || typeof data !== 'object') process.exit(0);

const rawPath = (data.tool_input || {}).file_path || '';
if (typeof rawPath !== 'string' || !rawPath) process.exit(0);

const cwd = resolve(typeof data.cwd === 'string' && data.cwd ? data.cwd : process.cwd());
const filePath = resolve(cwd, rawPath);

const filename = basename(filePath);
const dirpath = dirname(filePath);

// Early exit: only process ARC-*.md files
if (!filename.startsWith('ARC-')) process.exit(0);
if (!filename.endsWith('.md')) process.exit(0);

// --- Confine to <repo>/projects/<project>/ ---
// Path format: <repo>/projects/{NNN-name}/[subdir/]ARC-*.md
// The repository is found from the file first: a session in a nested
// checkout must still check a write into the parent's projects (#1259).
const repoRoot = findArtefactRoot(filePath) || findRepoRoot(cwd) || cwd;
const projectsBase = join(repoRoot, 'projects');
const relToProjects = relative(projectsBase, filePath);
if (!relToProjects || isAbsolute(relToProjects)) process.exit(0);
const relParts = relToProjects.split(sep);
if (relParts.length < 2 || relParts.includes('..')) process.exit(0);
const projectDirName = relParts[0];
const projectDir = join(projectsBase, projectDirName);

// Extract project number from directory name
let dirProjectNum = '';
const dirMatch = projectDirName.match(/^(\d+)-/);
if (dirMatch) dirProjectNum = dirMatch[1];

// --- Parse ARC filename ---
// Patterns: ARC-001-REQ-v1.0.md, ARC-001-ADR-001-v1.0.md, ARC-001-SECD-MOD-v1.0.md
let core = filename.slice(4);   // Strip "ARC-"
core = core.slice(0, -3);      // Strip ".md"

// Extract version: match last -vN.N or -vN
const vm = core.match(/^(.+)-v(\d+\.?\d*)$/);
if (!vm) {
  // Can't parse version - not a standard ARC filename, pass through
  process.exit(0);
}
const preVersion = vm[1];
const rawVersion = vm[2];

// Extract project ID (first numeric segment)
const pm = preVersion.match(/^(\d+)-(.+)$/);
if (!pm) process.exit(0);
const rawProjectId = pm[1];
const typeAndSeq = pm[2];

// --- Determine doc type code and optional sequence number ---
let docType = '';
let seqNum = '';

const tm = typeAndSeq.match(/^(.+)-(\d{3})$/);
if (tm) {
  const potentialType = tm[1];
  const potentialSeq = tm[2];
  if (MULTI_INSTANCE_TYPES.has(potentialType)) {
    docType = potentialType;
    seqNum = potentialSeq;
  } else {
    docType = typeAndSeq;
  }
} else {
  docType = typeAndSeq;
}

// --- Validate doc type code ---
// A code the repository registers for a /arckit:template-builder template is
// valid too (#1198). It is single-instance with no required subdirectory, so it
// takes the project-root branch below.
const repoTypes = loadRepoDocTypes(repoRoot);
if (!KNOWN_TYPES.has(docType) && !Object.hasOwn(repoTypes, docType)) {
  const validList = [...KNOWN_TYPES].sort().join(' ');
  const repoCodes = Object.keys(repoTypes).sort();
  const repoList = repoCodes.length
    ? ` Registered in this repository's ${REPO_DOC_TYPES_PATH}: ${repoCodes.join(' ')}.`
    : '';
  console.log(JSON.stringify(preToolUseDeny(
    `ArcKit: Unknown document type code '${docType}' in '${filename}'. Valid codes: ${validList}.${repoList} Rename the file using one of those codes and retry. A code made by /arckit:template-builder has to be listed under "types" in ${REPO_DOC_TYPES_PATH}.`,
  )));
  process.exit(0);
}

// --- Normalize project ID (3-digit zero-padded) ---
let pidClean;
if (dirProjectNum) {
  pidClean = parseInt(dirProjectNum.replace(/^0+/, '') || '0', 10);
} else {
  pidClean = parseInt(rawProjectId.replace(/^0+/, '') || '0', 10);
}
const paddedPid = String(pidClean).padStart(3, '0');

// --- Normalize version (ensure N.N format) ---
const normVersion = /^\d+$/.test(rawVersion) ? `${rawVersion}.0` : rawVersion;

// --- Route to correct directory and filename ---
let correctedPath;
if (MULTI_INSTANCE_TYPES.has(docType)) {
  // Multi-instance types: route to subdirectory with sequence number
  const requiredSubdir = SUBDIR_MAP[docType];
  const targetDir = join(projectDir, requiredSubdir);

  if (!seqNum) {
    // Claude omitted sequence number - scan directory and assign next available
    let lastNum = 0;

    try {
      for (const fname of readdirSync(targetDir)) {
        if (!fname.endsWith('.md')) continue;
        const escapedType = docType.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const nm = fname.match(new RegExp(`ARC-${paddedPid}-${escapedType}-(\\d+)-`));
        if (nm) {
          const num = parseInt(nm[1], 10);
          if (num > lastNum) lastNum = num;
        }
      }
    } catch { /* directory may not exist yet */ }

    seqNum = String(lastNum + 1).padStart(3, '0');
  }

  const correctedFilename = `ARC-${paddedPid}-${docType}-${seqNum}-v${normVersion}.md`;
  correctedPath = join(targetDir, correctedFilename);
} else if (SUBDIR_MAP[docType]) {
  // Single-instance type with required subdirectory (e.g. RSCH → research/)
  const requiredSubdir = SUBDIR_MAP[docType];
  const targetDir = join(projectDir, requiredSubdir);
  const correctedFilename = `ARC-${paddedPid}-${docType}-v${normVersion}.md`;
  correctedPath = join(targetDir, correctedFilename);
} else {
  // Single-instance type in project root
  const correctedFilename = `ARC-${paddedPid}-${docType}-v${normVersion}.md`;
  correctedPath = join(dirpath, correctedFilename);
}

// --- Compare and output ---
if (correctedPath === filePath) process.exit(0);

// Block and name the corrected path; the retried Write creates any missing
// subdirectory itself once the user approves it.
console.log(JSON.stringify(preToolUseDeny(
  `ArcKit: '${basename(filePath)}' does not follow the ARC naming convention for this project. Write the same content to ${correctedPath} instead.`,
)));
process.exit(0);
