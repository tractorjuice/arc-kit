#!/usr/bin/env node
/**
 * ArcKit Pages Pre-processor Hook
 *
 * Fires on UserPromptSubmit for /arckit:pages commands.
 * Performs ALL expensive I/O that the pages command would otherwise do
 * via tool calls, keeping everything outside the context window.
 *
 * What it does:
 * 1. Reads the title of each guide
 * 2. Reads .git/config (the repository's name, owner and addresses) and the
 *    plugin's VERSION
 * 3. Scans projects/. If Git doesn't say which files it ignores, it stops here,
 *    with nothing written
 * 4. Copies the guides to docs/guides/ (mtime skip)
 * 5. Processes pages-template.html → writes docs/index.html
 * 6. Writes docs/manifest.json, and takes what Git ignores out of docs/health.json
 * 7. Writes docs/llms.txt, if it's asked for
 *
 * Hook Type: UserPromptSubmit (sync, not async)
 * Input (stdin): JSON with prompt, cwd, etc.
 * Output (stdout): JSON with additionalContext containing summary
 */

import { readFileSync, writeFileSync, mkdirSync, unlinkSync, realpathSync } from 'node:fs';
import { join, dirname, resolve, relative, basename, extname, sep, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOC_TYPES, SUBDIR_MAP } from '../config/doc-types.mjs';
import {
  GUIDE_CATEGORY_ORDER,
  GUIDE_SECTION_ORDER,
  GUIDE_SECTIONS,
  ROLE_COMMAND_COUNTS,
  ROLE_FAMILIES,
  guideMetadataForStem,
} from '../config/guide-groups.mjs';
import {
  isDir, isFile, mtimeMs, readText, listDir, listFilesRecursive,
  findRepoRoot, gitIgnoredPaths, markDefaultPrinciples, parseHookInput, trimSiteHealth, writeManifest,
} from './hook-utils.mjs';
import { sanitizeContextValue } from './project-context-builder.mjs';
import { scanAllArtifacts } from './graph-utils.mjs';
import { extractFirstHeading as firstHeading } from './okf-frontmatter.mjs';
import {
  tagNodeHealth,
  computeAllProjectRollups,
  HIGH_SEVERITY_BY_SCHEME,
  ESSENTIAL_TYPES,
  STALE_THRESHOLD_DAYS,
} from './graph-rollups.mjs';

// Whether dir, links resolved, is the repository's folder or one below it.
function isInside(repoRoot, dir) {
  try {
    const rel = relative(realpathSync(repoRoot), realpathSync(dir));
    return rel === '' || (rel.split(sep)[0] !== '..' && !isAbsolute(rel));
  } catch {
    return false;
  }
}

function walkMdFiles(baseDir, currentDir = baseDir) {
  const results = [];
  for (const entry of listDir(currentDir)) {
    const fullPath = join(currentDir, entry);
    if (isDir(fullPath)) {
      results.push(...walkMdFiles(baseDir, fullPath));
    } else if (entry.endsWith('.md') && isFile(fullPath)) {
      results.push({ abs: fullPath, rel: relative(baseDir, fullPath) });
    }
  }
  return results;
}

// Only near the top: these are often other people's documents, and a heading
// further down may not be the title.
function extractTitle(content, relPath) {
  const title = firstHeading(content, 10);
  return title && relPath?.startsWith('roles/') ? title.replace(/\s*[—–-]\s*ArcKit Command Guide\s*$/i, '') : title;
}

function extractFirstHeading(filePath) {
  const content = readText(filePath);
  if (!content) return null;
  return extractTitle(content, null);
}

function parseRepoInfo(repoRoot) {
  const info = { repo: basename(repoRoot), owner: '', repoUrl: '', contentBaseUrl: '', siteUrl: '' };
  const gitConfig = readText(join(repoRoot, '.git', 'config'));
  if (!gitConfig) return info;

  const remoteMatch = gitConfig.match(/\[remote\s+"origin"\][^[]*?url\s*=\s*(.+)/);
  if (!remoteMatch) return info;

  const rawUrl = remoteMatch[1].trim();
  // A repository name may contain dots (team.github.io, service.v2): keep them
  // and drop only an optional trailing .git (issue #1256). The name ends at a
  // quote, a space or a ;, since Git allows quotes round the address and a
  // comment after it.
  let m = rawUrl.match(/https?:\/\/github\.com\/([^/]+)\/([^/\s"?#;]+?)(?:\.git)?(?=[/\s"?#;]|$)/);
  if (!m) m = rawUrl.match(/git@github\.com:([^/]+)\/([^/\s"?#;]+?)(?:\.git)?(?=[/\s"?#;]|$)/);
  if (m) {
    info.owner = m[1];
    info.repo = m[2];
    info.repoUrl = `https://github.com/${m[1]}/${m[2]}`;
    info.contentBaseUrl = `https://raw.githubusercontent.com/${m[1]}/${m[2]}/main`;
    // Best-effort published site URL for canonical / og:url. A docs/CNAME
    // (custom domain on GitHub Pages) wins; otherwise fall back to the default
    // project Pages URL. Users deploying elsewhere (Netlify/Vercel) can override
    // the canonical in the generated HTML.
    const cname = (readText(join(repoRoot, 'docs', 'CNAME')) || '').trim();
    if (cname) {
      info.siteUrl = `https://${cname}/`;
    } else {
      info.siteUrl = info.repo.toLowerCase() === `${info.owner.toLowerCase()}.github.io`
        ? `https://${info.owner}.github.io/`
        : `https://${info.owner}.github.io/${info.repo}/`;
    }
  }
  return info;
}

// ── Static data tables (derived from central config) ──

// DOC_TYPE_META: { code: { category, title } } — derived from DOC_TYPES
const DOC_TYPE_META = Object.fromEntries(
  Object.entries(DOC_TYPES).map(([code, { name, category }]) => [code, { category, title: name }])
);

// Per-type expected file extension (default '.md'). Types declaring a custom
// extension in DOC_TYPES (e.g. 'DECK' → '.html') override the default.
const EXT_BY_TYPE = Object.fromEntries(
  Object.entries(DOC_TYPES).map(([code, meta]) => [code, meta.extension || '.md'])
);
const VALID_EXTS = new Set(Object.values(EXT_BY_TYPE));
function hasArcExt(filename) {
  for (const ext of VALID_EXTS) {
    if (filename.endsWith(ext)) return true;
  }
  return false;
}

// ── Doc type extraction from filename ──

// Match compound types first (SECD-MOD, PRIN-COMP), then simple types.
// Returns null if the file's extension does not match the type's registered
// extension (e.g. ARC-001-DECK-v1.0.md is rejected — DECK requires .html).
function extractDocType(filename) {
  // ARC-001-SECD-MOD-v1.0.md  → SECD-MOD
  // ARC-001-PRIN-COMP-v1.0.md → PRIN-COMP
  // ARC-001-REQ-v1.0.md       → REQ
  // ARC-001-ADR-001-v1.0.md   → ADR
  // ARC-001-DECK-v1.0.html    → DECK
  const m = filename.match(/^ARC-\d{3}-(.+)-v\d+(\.\d+)?\.([a-z0-9]+)$/i);
  if (!m) return null;
  const fileExt = `.${m[3].toLowerCase()}`;
  if (!VALID_EXTS.has(fileExt)) return null;
  let rest = m[1];

  const matchesExt = (code) => (EXT_BY_TYPE[code] || '.md') === fileExt;

  // Try compound types first (longest match)
  for (const code of Object.keys(DOC_TYPE_META)) {
    if (code.includes('-') && rest.startsWith(code)) {
      return matchesExt(code) ? code : null;
    }
  }

  // Strip trailing -NNN for multi-instance types
  rest = rest.replace(/-\d{3}$/, '');

  if (DOC_TYPE_META[rest]) return matchesExt(rest) ? rest : null;
  // Unknown type — accept only legacy markdown files
  return fileExt === '.md' ? rest : null;
}

function extractDocId(filename) {
  // ARC-001-REQ-v1.0.md  → ARC-001-REQ-v1.0
  // ARC-001-DECK-v1.0.html → ARC-001-DECK-v1.0
  return filename.replace(/\.[a-z0-9]+$/i, '');
}

// ── Manifest building ──

function buildGuides(guideTitles) {
  const guides = [];
  const roleGuides = [];

  for (const [path, title] of Object.entries(guideTitles)) {
    // Community guides from .arckit/guides-custom/ (prefixed with "community-guide:")
    if (path.startsWith('community-guide:')) {
      const stem = basename(path.replace('community-guide:', ''), '.md');
      guides.push({
        path: `.arckit/guides-custom/${stem}.md`,
        title,
        category: 'Community',
        status: 'community',
        section: GUIDE_SECTIONS.COMMUNITY,
        pack: 'Community',
      });
      continue;
    }

    // e.g. docs/guides/roles/enterprise-architect.md
    const rel = path.replace(/^docs\/guides\//, '');

    if (rel.startsWith('roles/')) {
      const stem = basename(rel, '.md');
      if (stem === 'README') continue;
      roleGuides.push({
        path,
        title,
        family: ROLE_FAMILIES[stem] || 'Other',
        commandCount: ROLE_COMMAND_COUNTS[stem] || 0,
      });
    } else if (!rel.includes('/')) {
      // Top-level guide only (exclude uk-government/, uk-mod/ subdirs)
      const stem = basename(rel, '.md');
      const meta = guideMetadataForStem(stem);
      const guide = {
        path,
        title,
        category: meta.category,
        status: meta.status,
        section: meta.section,
      };
      if (meta.pack) guide.pack = meta.pack;
      guides.push(guide);
    }
  }

  return { guides, roleGuides };
}

function scanGlobalDocs(repoRoot) {
  const globalDir = join(repoRoot, 'projects', '000-global');
  const global = [];
  const globalExternal = [];
  const globalPolicies = [];

  if (!isDir(globalDir)) return { global, globalExternal, globalPolicies };

  // Global ARC-* files (root level) — accepts any extension registered in DOC_TYPES
  for (const f of listDir(globalDir)) {
    const fp = join(globalDir, f);
    if (isFile(fp) && f.startsWith('ARC-') && hasArcExt(f)) {
      const typeCode = extractDocType(f);
      if (!typeCode) continue;
      const meta = DOC_TYPE_META[typeCode] || { category: 'Other', title: typeCode };
      global.push({
        path: `projects/000-global/${f}`,
        title: meta.title,
        category: meta.category,
        documentId: extractDocId(f),
        extension: EXT_BY_TYPE[typeCode] || '.md',
      });
    }
  }

  // Global ARC-* files in subdirectories (research/, diagrams/, decisions/, etc.)
  const subdirSet = new Set(Object.values(SUBDIR_MAP));
  subdirSet.add('reviews');
  for (const dirName of subdirSet) {
    const subDir = join(globalDir, dirName);
    if (!isDir(subDir)) continue;
    for (const f of listDir(subDir)) {
      const fp = join(subDir, f);
      if (!isFile(fp) || !f.startsWith('ARC-') || !hasArcExt(f)) continue;
      const typeCode = extractDocType(f);
      if (!typeCode) continue;
      const meta = DOC_TYPE_META[typeCode] || { category: 'Other', title: typeCode };
      const ext = EXT_BY_TYPE[typeCode] || '.md';
      // Only markdown artifacts have an extractable H1 heading
      const heading = ext === '.md' ? extractFirstHeading(fp) : null;
      global.push({
        path: `projects/000-global/${dirName}/${f}`,
        title: heading || meta.title,
        category: meta.category,
        documentId: extractDocId(f),
        extension: ext,
      });
    }
  }

  // Global external/
  const extDir = join(globalDir, 'external');
  if (isDir(extDir)) {
    for (const f of listDir(extDir)) {
      if (f === 'README.md' || f.startsWith('.')) continue;
      if (isFile(join(extDir, f))) {
        const ext = extname(f).replace('.', '') || 'file';
        globalExternal.push({
          path: `projects/000-global/external/${f}`,
          title: f,
          type: ext,
        });
      }
    }
  }

  // Global policies/
  const polDir = join(globalDir, 'policies');
  if (isDir(polDir)) {
    for (const f of listDir(polDir)) {
      if (f.startsWith('.')) continue;
      if (isFile(join(polDir, f))) {
        const ext = extname(f).replace('.', '') || 'file';
        globalPolicies.push({
          path: `projects/000-global/policies/${f}`,
          title: f,
          type: ext,
        });
      }
    }
  }

  return { global, globalExternal, globalPolicies };
}

// Manifest JSON key for a SUBDIR_MAP directory: 'wardley-maps' -> 'wardleyMaps'.
// Used both to initialise the project's buckets and to route files into them;
// they must agree, so they share this (as in the Claude plugin's sync-guides.mjs).
function subdirKey(dir) {
  return dir.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

// Manifest keys of every SUBDIR_MAP bucket, in registry order. llms.txt walks
// this list; the dashboard template and the DOCUMENT STATS table name each
// bucket. changes/ (ACHG), audits/ (CDAU), framework/ (FWRK) and procurement/
// (GCLD, DOS, GCLC) were all routed here but had no bucket (#982).
const SUBDIR_KEYS = [...new Set(Object.values(SUBDIR_MAP))].map(subdirKey);

// ── Guard: never publish an index entry for a file git will not publish ─────
//
// KEEP IDENTICAL in plugins/arckit-claude/hooks/sync-guides.mjs and
// extensions/arckit-codex/hooks/sync-guides.mjs, from this banner to the
// END marker; tests/plugin/sync-guides-codex-parity.test.mjs compares them.
//
// update-manifest.mjs gained this rule in #690 ("a published index must not
// reference a file that will never be published"). This hook, which rewrites
// the WHOLE manifest rather than appending one entry, first got it in #727 at
// project-directory granularity only, so a gitignored `vendors/` or a single
// gitignored artefact inside a published project still reached
// docs/manifest.json: path, H1 title, vendor names from folder names, and in
// dependencyGraph the full Document Control (owner, classification, status,
// requirement IDs).
//
// Every candidate path is now asked about: the `projects` tree, each project
// directory, every {path} in global[], globalExternal[], globalPolicies[] and
// projects[] (vendor documents included), each project's vendors/scores.json,
// every dependencyGraph node, and the repository's own guides in
// .arckit/guides-custom/. gitIgnoredPaths() in hook-utils.mjs answers
// for all of them, also in a project kept as a submodule (#1259); git reports
// a path inside an ignored directory as ignored, so a directory rule such as
// `projects/*/vendors/` is honoured. dependencyGraph.nodes is an object keyed
// by document ID from a separate scanAllArtifacts() walk, so it is pruned
// explicitly, and edges are dropped when either endpoint goes, leaving no
// dangling references.
function collectIndexedPaths(node, out) {
  if (Array.isArray(node)) {
    for (const item of node) collectIndexedPaths(item, out);
    return;
  }
  if (node && typeof node === 'object') {
    if (typeof node.path === 'string') out.add(node.path);
    for (const value of Object.values(node)) collectIndexedPaths(value, out);
  }
}

// One of the repository's own guides, not one that ArcKit ships.
function isOwnGuide(guide) {
  return guide.path.startsWith('.arckit/');
}

// Removes every gitignored entry from the scan results in place and returns
// how many project directories and individual paths were left out, or why git
// gave no answer, and then nothing may be written.
function dropGitIgnored(repoRoot, projectEntries, scan) {
  const omitted = { projectDirs: 0, paths: 0, problem: null };
  const candidates = new Set(['projects', ...projectEntries.map((e) => `projects/${e}`)]);
  collectIndexedPaths([scan.global, scan.globalExternal, scan.globalPolicies, scan.projects, scan.guides.filter(isOwnGuide)], candidates);
  for (const p of scan.projects) {
    if (p.vendorScores) candidates.add(`projects/${p.id}/vendors/scores.json`);
  }
  if (scan.graph) {
    for (const node of Object.values(scan.graph.nodes)) {
      if (typeof node.path === 'string') candidates.add(node.path);
    }
  }

  const { ignored, problem } = gitIgnoredPaths(repoRoot, [...candidates]);
  if (problem) return { ...omitted, problem };
  if (ignored.size === 0) return omitted;

  const dirIgnored = (dir) => ignored.has('projects') || ignored.has(`projects/${dir}`);
  const keep = (item) => {
    if (item && typeof item.path === 'string' && ignored.has(item.path)) {
      omitted.paths++;
      return false;
    }
    return true;
  };

  scan.guides = scan.guides.filter(keep);
  if (dirIgnored('000-global')) {
    if (scan.global.length || scan.globalExternal.length || scan.globalPolicies.length) {
      omitted.projectDirs++;
    }
    scan.global = [];
    scan.globalExternal = [];
    scan.globalPolicies = [];
  } else {
    scan.global = scan.global.filter(keep);
    scan.globalExternal = scan.globalExternal.filter(keep);
    scan.globalPolicies = scan.globalPolicies.filter(keep);
  }

  scan.projects = scan.projects.filter((project) => {
    if (dirIgnored(project.id)) {
      omitted.projectDirs++;
      return false;
    }
    for (const [key, value] of Object.entries(project)) {
      if (!Array.isArray(value) || value.length === 0) continue;
      let kept;
      if (key === 'vendors') {
        kept = [];
        for (const vendor of value) {
          vendor.documents = (vendor.documents || []).filter(keep);
          if (vendor.documents.length > 0) kept.push(vendor);
        }
      } else {
        kept = value.filter(keep);
      }
      if (kept.length === 0 && key !== 'documents') delete project[key];
      else project[key] = kept;
    }
    if (project.vendorScores && ignored.has(`projects/${project.id}/vendors/scores.json`)) {
      omitted.paths++;
      delete project.vendorScores;
    }
    return true;
  });

  if (scan.graph) {
    const removed = new Set();
    for (const [id, node] of Object.entries(scan.graph.nodes)) {
      if (dirIgnored(node.project) || ignored.has(node.path)) {
        removed.add(id);
        delete scan.graph.nodes[id];
      }
    }
    // First drop what the removed documents contributed: their edges and
    // their requirement-index entries.
    scan.graph.edges = scan.graph.edges.filter((e) => !removed.has(e.from));
    for (const [req, ids] of Object.entries(scan.graph.reqIndex || {})) {
      scan.graph.reqIndex[req] = ids.filter((id) => !removed.has(id));
    }
    // Then a document keyed by its path, because another with its file name
    // was scanned first, takes the bare ID back when that one was removed, so
    // the published keys don't show that an ignored document of that name
    // exists. Two kept documents of one name: the first keeps the bare ID.
    const renamed = new Map();
    for (const id of Object.keys(scan.graph.nodes)) {
      const bare = id.split('/').pop();
      if (bare !== id && !scan.graph.nodes[bare]) {
        scan.graph.nodes[bare] = scan.graph.nodes[id];
        delete scan.graph.nodes[id];
        renamed.set(id, bare);
      }
    }
    for (const e of scan.graph.edges) {
      if (renamed.has(e.from)) e.from = renamed.get(e.from);
    }
    for (const [req, ids] of Object.entries(scan.graph.reqIndex || {})) {
      scan.graph.reqIndex[req] = ids.map((id) => renamed.get(id) || id);
    }
    // An edge runs from a node key to a short document ID (ARC-001-REQ), which
    // names every version of that document and is never itself a node key.
    // Drop an edge whose target names only removed documents; checking the
    // target against node keys dropped every edge whenever anything was
    // ignored.
    const shortOf = (id) => id.split('/').pop().replace(/-v[\d.]+$/, '');
    const keptTargets = new Set(Object.keys(scan.graph.nodes).map(shortOf));
    const removedTargets = new Set([...removed].map(shortOf));
    scan.graph.edges = scan.graph.edges.filter(
      (e) => keptTargets.has(e.to) || !removedTargets.has(e.to)
    );
    // graph.projects feeds projectHealth; reqIndex maps requirement IDs to
    // node IDs. Neither may name what was just removed.
    scan.graph.projects = (scan.graph.projects || []).filter((p) => !dirIgnored(p));
    for (const [req, ids] of Object.entries(scan.graph.reqIndex || {})) {
      const kept = ids.filter((id) => scan.graph.nodes[id]);
      if (kept.length > 0) scan.graph.reqIndex[req] = kept;
      else delete scan.graph.reqIndex[req];
    }
  }

  return omitted;
}
// ── END publish guard ──

function scanProject(repoRoot, projectName) {
  const projectDir = join(repoRoot, 'projects', projectName);
  const projectPath = `projects/${projectName}`;

  // Derive display name: "001-fuel-prices" → "Fuel Prices"
  const displayName = projectName
    .replace(/^\d{3}-/, '')
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const project = {
    id: projectName,
    name: displayName,
    documents: [],
    reviews: [],
    vendors: [],
    vendorProfiles: [],
    techNotes: [],
    dataSourceProfiles: [],
    external: [],
  };

  // One bucket per SUBDIR_MAP destination, DERIVED rather than hand-listed.
  // The routing loop below keys subdirMap the same way. The hand-written list
  // stopped at research/, so a repo with changes/, audits/, framework/ or
  // procurement/ made scanProject push into `undefined` and $arckit-pages died
  // before it wrote the dashboard (#982). The Claude plugin's hook already
  // derived its buckets this way.
  for (const dir of new Set(Object.values(SUBDIR_MAP))) {
    project[subdirKey(dir)] = [];
  }

  // Core documents in project root — accepts any extension registered in DOC_TYPES
  for (const f of listDir(projectDir)) {
    const fp = join(projectDir, f);
    if (!isFile(fp) || !f.startsWith('ARC-') || !hasArcExt(f)) continue;
    const typeCode = extractDocType(f);
    if (!typeCode) continue;
    const meta = DOC_TYPE_META[typeCode] || { category: 'Other', title: typeCode };
    project.documents.push({
      path: `${projectPath}/${f}`,
      title: meta.title,
      category: meta.category,
      documentId: extractDocId(f),
      extension: EXT_BY_TYPE[typeCode] || '.md',
    });
  }

  // Subdirectories to scan: derived from SUBDIR_MAP values + reviews
  // Maps directory name → manifest JSON key (camelCase)
  const subdirMap = {};
  for (const dir of new Set(Object.values(SUBDIR_MAP))) {
    subdirMap[dir] = subdirKey(dir);
  }
  subdirMap['reviews'] = 'reviews';

  for (const [dirName, key] of Object.entries(subdirMap)) {
    const subDir = join(projectDir, dirName);
    if (!isDir(subDir)) continue;
    for (const f of listDir(subDir)) {
      const fp = join(subDir, f);
      if (!isFile(fp) || !f.startsWith('ARC-') || !hasArcExt(f)) continue;
      const typeCode = extractDocType(f);
      if (!typeCode) continue;
      const meta = DOC_TYPE_META[typeCode] || { category: 'Other', title: typeCode };
      const ext = EXT_BY_TYPE[typeCode] || '.md';
      // For multi-instance markdown types, read first heading for title
      const heading = ext === '.md' ? extractFirstHeading(fp) : null;
      project[key].push({
        path: `${projectPath}/${dirName}/${f}`,
        title: heading || meta.title,
        documentId: extractDocId(f),
        extension: ext,
      });
    }
  }

  // Clinical safety (NHS DCB0129 + DCB0160 — Marcus Baw SAFETY.md spec)
  // These files deliberately do NOT carry the ARC- prefix (verbatim filenames
  // are part of the spec), so they slip through the ARC-* glob above. Scan
  // clinical-safety/ and clinical-safety/deployment/ explicitly and surface
  // their contents under the project documents list with category
  // "Clinical Safety" so the manifest, dashboard, and search index pick them
  // up. Title is the file's first heading, falling back to the basename.
  for (const dirRel of ['clinical-safety', 'clinical-safety/deployment']) {
    const safetyDir = join(projectDir, dirRel);
    if (!isDir(safetyDir)) continue;
    for (const f of listDir(safetyDir)) {
      if (f === 'README.md' || f.startsWith('.')) continue;
      const fp = join(safetyDir, f);
      if (!isFile(fp) || !f.endsWith('.md')) continue;
      const heading = extractFirstHeading(fp) || basename(f, '.md');
      project.documents.push({
        path: `${projectPath}/${dirRel}/${f}`,
        title: heading,
        category: 'Clinical Safety',
        documentId: basename(f, '.md'),
        extension: '.md',
      });
    }
  }

  // Vendors
  const vendorsDir = join(projectDir, 'vendors');
  if (isDir(vendorsDir)) {
    for (const entry of listDir(vendorsDir)) {
      if (entry === '_evaluations') continue; // listed with each vendor below
      const entryPath = join(vendorsDir, entry);
      if (isDir(entryPath)) {
        // Vendor subdirectory with documents
        const vendorDocs = [];
        // A vendor's own documents, then ArcKit's evaluation of them, which sits
        // apart so a bid pack can't use ArcKit's filenames.
        for (const folder of ['vendors', 'vendors/_evaluations']) {
          const docsDir = join(projectDir, folder, entry);
          for (const f of listDir(docsDir)) {
            if (f === 'README.md' || f.startsWith('.')) continue;
            const fp = join(docsDir, f);
            if (isFile(fp) && f.endsWith('.md')) {
              const heading = extractFirstHeading(fp) || basename(f, '.md');
              vendorDocs.push({
                path: `${projectPath}/${folder}/${entry}/${f}`,
                title: heading,
              });
            }
          }
        }
        if (vendorDocs.length > 0) {
          const vendorName = entry
            .split('-')
            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ');
          project.vendors.push({ name: vendorName, documents: vendorDocs });
        }
      } else if (isFile(entryPath) && entry.endsWith('-profile.md')) {
        // Flat vendor profile
        const vendorSlug = entry.replace(/-profile\.md$/, '');
        const profileTitle = vendorSlug
          .split('-')
          .map(w => w.toUpperCase() === w ? w : w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        project.vendorProfiles.push({
          path: `${projectPath}/vendors/${entry}`,
          title: profileTitle,
        });
      }
    }
  }

  // Vendor scores
  const scoresPath = join(projectDir, 'vendors', 'scores.json');
  if (isFile(scoresPath)) {
    try {
      const scoresRaw = readFileSync(scoresPath, 'utf8');
      const scoresData = JSON.parse(scoresRaw);
      if (scoresData.criteria && scoresData.vendors) {
        const categories = [...new Set(scoresData.criteria.map(c => c.category))];
        const vendorSummaries = [];
        for (const [slug, vendor] of Object.entries(scoresData.vendors)) {
          const categoryAverages = {};
          for (const cat of categories) {
            const catCriteria = scoresData.criteria.filter(c => c.category === cat);
            const catScores = catCriteria.map(c => {
              const s = vendor.scores.find(s => s.criterionId === c.id);
              return s ? s.score : 0;
            });
            categoryAverages[cat] = catScores.length > 0
              ? Math.round((catScores.reduce((a, b) => a + b, 0) / catScores.length) * 100) / 100
              : 0;
          }
          vendorSummaries.push({
            name: vendor.displayName || slug,
            slug,
            totalWeighted: vendor.totalWeighted || 0,
            totalRaw: vendor.totalRaw || 0,
            maxPossible: vendor.maxPossible || 0,
            categoryAverages,
          });
        }
        vendorSummaries.sort((a, b) => b.totalWeighted - a.totalWeighted);
        project.vendorScores = {
          lastUpdated: scoresData.lastUpdated || null,
          categories,
          vendors: vendorSummaries,
        };
      }
    } catch (e) {
      // Silently skip malformed scores.json
    }
  }

  // Tech notes
  const techDir = join(projectDir, 'tech-notes');
  if (isDir(techDir)) {
    for (const f of listDir(techDir)) {
      if (f === 'README.md' || f.startsWith('.')) continue;
      const fp = join(techDir, f);
      if (isFile(fp) && f.endsWith('.md')) {
        const heading = extractFirstHeading(fp);
        const titleFromSlug = basename(f, '.md')
          .split('-')
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        project.techNotes.push({
          path: `${projectPath}/tech-notes/${f}`,
          title: heading || titleFromSlug,
        });
      }
    }
  }

  // Data source profiles (from /arckit:datascout — same shape as vendor profiles)
  const dataSourcesDir = join(projectDir, 'data-sources');
  if (isDir(dataSourcesDir)) {
    for (const f of listDir(dataSourcesDir)) {
      if (f === 'README.md' || f.startsWith('.')) continue;
      const fp = join(dataSourcesDir, f);
      if (isFile(fp) && f.endsWith('-profile.md')) {
        const heading = extractFirstHeading(fp);
        const sourceSlug = f.replace(/-profile\.md$/, '');
        const titleFromSlug = sourceSlug
          .split('-')
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        project.dataSourceProfiles.push({
          path: `${projectPath}/data-sources/${f}`,
          title: heading || titleFromSlug,
        });
      }
    }
  }

  // External files
  const extDir = join(projectDir, 'external');
  if (isDir(extDir)) {
    for (const f of listDir(extDir)) {
      if (f === 'README.md' || f.startsWith('.')) continue;
      if (isFile(join(extDir, f))) {
        const ext = extname(f).replace('.', '') || 'file';
        project.external.push({
          path: `${projectPath}/external/${f}`,
          title: f,
          type: ext,
        });
      }
    }
  }

  // Remove empty arrays, except documents. Walks the project rather than a
  // list, so the derived SUBDIR_MAP buckets are cleaned up too.
  for (const key of Object.keys(project)) {
    if (key !== 'documents' && Array.isArray(project[key]) && project[key].length === 0) {
      delete project[key];
    }
  }

  return project;
}

// ── llms.txt generation (llmstxt.org standard) ──
//
// Writes a markdown index at docs/llms.txt so LLMs and agents can discover
// and fetch repository artifacts efficiently. We only overwrite files that
// carry the generation marker — hand-curated llms.txt files are preserved.
const LLMS_TXT_MARKER = '<!-- Generated by ArcKit /arckit:pages -->';

function buildLlmsTxt(manifest, repoInfo, version) {
  const lines = [];
  // Prefer raw.githubusercontent.com for markdown artifacts (LLM-friendly,
  // correct MIME). Fall back to relative paths when no remote is configured.
  const contentBase = repoInfo.contentBaseUrl || '';
  const mdUrl = (repoPath) => contentBase ? `${contentBase}/${repoPath}` : `../${repoPath}`;
  // Guides live under docs/ which is the Pages site root — link via relative
  // path so the file works regardless of the deployed URL.
  const guideUrl = (repoPath) => repoPath.startsWith('docs/') ? `./${repoPath.slice(5)}` : `./${repoPath}`;
  const repoName = repoInfo.repo || manifest.repository.name || 'Repository';

  lines.push(LLMS_TXT_MARKER);
  lines.push(`# ${repoName}`);
  lines.push('');
  lines.push(`> Enterprise architecture governance artifacts for \`${repoName}\`, generated with [ArcKit](https://arckit.org)${version ? ` ${version}` : ''}. This repository contains structured documentation — requirements, stakeholders, risk registers, business cases, architecture decisions, diagrams, data models, and vendor evaluations — using ArcKit's template-driven workflow and versioned document IDs (\`ARC-NNN-TYPE-vX.Y\`).`);
  lines.push('');
  lines.push('ArcKit maintains a traceability chain: Stakeholders → Goals → Requirements (BR/FR/NFR/INT/DR) → Data Model → Components → User Stories. Every document follows a standard Document Control header and lives under `projects/NNN-name/` with multi-instance types (ADRs, diagrams, Wardley maps, research, data contracts) nested in typed subdirectories.');
  lines.push('');

  // Documentation site
  lines.push('## Documentation site');
  lines.push('');
  lines.push('- [Dashboard and document viewer](./index.html): Interactive web UI with KPI dashboard, category charts, governance checklist, sidebar navigation, and Mermaid diagram rendering.');
  lines.push('- [Manifest](./manifest.json): Machine-readable JSON index of every artifact, guide, and project in this repository.');
  lines.push('');

  // Project status — coverage / compliance / top recommendation per project,
  // sourced from manifest.projectHealth (computed by graph-rollups.mjs).
  // Lets external agents fetch llms.txt and answer "where is this repo at"
  // without scraping the dashboard.
  if (manifest.projectHealth && Array.isArray(manifest.projectHealth.projects)
      && manifest.projectHealth.projects.length > 0) {
    lines.push('## Project status');
    lines.push('');
    for (const p of manifest.projectHealth.projects) {
      const flags = [];
      if (p.health.draft > 0)  flags.push(`${p.health.draft} drafts`);
      if (p.health.stale > 0)  flags.push(`${p.health.stale} stale`);
      if (p.health.orphan > 0) flags.push(`${p.health.orphan} orphans`);
      const flagsText = flags.length > 0 ? ` · ${flags.join(', ')}` : '';
      const next = (p.recommendations && p.recommendations[0])
        ? p.recommendations[0].command
        : 'all essentials present';
      const readiness = (p.compliance.schemes || [])
        .map(sc => `${sc.label} ${sc.present.length}/${sc.total} (${sc.pct}%)`).join(', ');
      lines.push(`- ${p.project}: ${p.coverage.essentialPct}% essential coverage · ${readiness} compliance readiness${flagsText} · next: ${next}`);
    }
    lines.push('');
  }

  // Global artifacts
  if (manifest.global && manifest.global.length > 0) {
    lines.push('## Global artifacts');
    lines.push('');
    for (const doc of manifest.global) {
      lines.push(`- [${doc.title}](${mdUrl(doc.path)}): ${doc.category}${doc.documentId ? ` · \`${doc.documentId}\`` : ''}.`);
    }
    lines.push('');
  }

  if (manifest.globalPolicies && manifest.globalPolicies.length > 0) {
    lines.push('## Global policies');
    lines.push('');
    for (const doc of manifest.globalPolicies) {
      lines.push(`- [${doc.title}](${mdUrl(doc.path)}): ${doc.type.toUpperCase()}.`);
    }
    lines.push('');
  }

  // Projects
  if (manifest.projects && manifest.projects.length > 0) {
    lines.push('## Projects');
    lines.push('');
    for (const project of manifest.projects) {
      lines.push(`### ${project.name}`);
      lines.push('');
      const emit = (arr) => {
        if (!arr) return;
        for (const doc of arr) {
          lines.push(`- [${doc.title}](${mdUrl(doc.path)})${doc.category ? `: ${doc.category}` : ''}${doc.documentId ? ` · \`${doc.documentId}\`` : ''}.`);
        }
      };
      emit(project.documents);
      for (const key of SUBDIR_KEYS) emit(project[key]);
      emit(project.reviews);
      if (project.vendors) {
        for (const vendor of project.vendors) {
          for (const doc of vendor.documents) {
            lines.push(`- [${vendor.name} — ${doc.title}](${mdUrl(doc.path)}): Vendor document.`);
          }
        }
      }
      if (project.vendorProfiles) {
        for (const doc of project.vendorProfiles) {
          lines.push(`- [${doc.title} profile](${mdUrl(doc.path)}): Vendor profile.`);
        }
      }
      if (project.techNotes) {
        for (const doc of project.techNotes) {
          lines.push(`- [${doc.title}](${mdUrl(doc.path)}): Technical note.`);
        }
      }
      if (project.dataSourceProfiles) {
        for (const doc of project.dataSourceProfiles) {
          lines.push(`- [${doc.title} data source profile](${mdUrl(doc.path)}): Data source profile.`);
        }
      }
      lines.push('');
    }
  }

  // Guides — grouped by section and category, only top-level (skip roles)
  if (manifest.guides && manifest.guides.length > 0) {
    lines.push('## ArcKit guides');
    lines.push('');
    const bySection = {};
    for (const g of manifest.guides) {
      const section = g.section || GUIDE_SECTIONS.OTHER;
      const cat = g.category || 'Other';
      bySection[section] = bySection[section] || {};
      (bySection[section][cat] = bySection[section][cat] || []).push(g);
    }

    const ordered = (keys, preferred) => [...keys].sort((a, b) => {
      const aIdx = preferred.indexOf(a);
      const bIdx = preferred.indexOf(b);
      if (aIdx === -1 && bIdx === -1) return a.localeCompare(b);
      return (aIdx === -1 ? 999 : aIdx) - (bIdx === -1 ? 999 : bIdx);
    });

    for (const section of ordered(Object.keys(bySection), GUIDE_SECTION_ORDER)) {
      lines.push(`### ${section}`);
      lines.push('');
      for (const cat of ordered(Object.keys(bySection[section]), GUIDE_CATEGORY_ORDER)) {
        for (const g of bySection[section][cat]) {
          const pack = g.pack && g.pack !== cat ? ` / ${g.pack}` : '';
          lines.push(`- [${g.title}](${guideUrl(g.path)}): ${cat}${pack}.`);
        }
      }
      lines.push('');
    }
  }

  // DDaT role guides
  if (manifest.roleGuides && manifest.roleGuides.length > 0) {
    lines.push('## DDaT role guides');
    lines.push('');
    for (const g of manifest.roleGuides) {
      lines.push(`- [${g.title}](${guideUrl(g.path)}): ${g.family} · ${g.commandCount} commands.`);
    }
    lines.push('');
  }

  // Optional — lower priority references LLMs can skip under context pressure
  lines.push('## Optional');
  lines.push('');
  if (repoInfo.repoUrl) {
    lines.push(`- [Source repository](${repoInfo.repoUrl}): GitHub repo with full artifact history.`);
  }
  lines.push('- [ArcKit project site](https://arckit.org): Command reference, guides, and distribution packages.');
  lines.push('- [ArcKit on GitHub](https://github.com/tractorjuice/arc-kit): Plugin source, issues, and releases.');
  if (manifest.globalExternal && manifest.globalExternal.length > 0) {
    for (const doc of manifest.globalExternal) {
      lines.push(`- [${doc.title}](${mdUrl(doc.path)}): External reference (${doc.type}).`);
    }
  }
  for (const project of manifest.projects || []) {
    if (project.external) {
      for (const doc of project.external) {
        lines.push(`- [${project.name} — ${doc.title}](${mdUrl(doc.path)}): External reference (${doc.type}).`);
      }
    }
  }
  lines.push('');

  return lines.join('\n');
}

function buildManifest(repoRoot, repoInfo, guideTitles, omitted = {}) {
  const { guides: allGuides, roleGuides } = buildGuides(guideTitles);

  const projectsDir = join(repoRoot, 'projects');
  const allEntries = listDir(projectsDir).filter((e) => isDir(join(projectsDir, e)));

  // Scan everything first, then let one git query decide what may be indexed.
  const scan = {
    guides: allGuides,
    ...scanGlobalDocs(repoRoot),
    projects: allEntries
      .filter((entry) => entry !== '000-global' && /^\d{3}-/.test(entry))
      .map((entry) => scanProject(repoRoot, entry)),
    // Pass richer opts so the graph carries enough metadata for the dashboard
    // to render health flags, coverage, and compliance rollups without a
    // separate scan.
    graph: isDir(projectsDir) ? scanAllArtifacts(projectsDir, { withNodeMetadata: true }) : null,
  };
  Object.assign(omitted, dropGitIgnored(repoRoot, allEntries, scan));

  const { guides, global: globalDocs, globalExternal, globalPolicies, projects, graph } = scan;

  // The newest global principles document, never a PRIN-COMP assessment (#1255)
  const defaultDoc = markDefaultPrinciples(globalDocs);

  const manifest = {
    generated: new Date().toISOString(),
    repository: { name: repoInfo.repo },
    defaultDocument: defaultDoc ? defaultDoc.path : '',
    guides,
    roleGuides,
    guideSectionOrder: GUIDE_SECTION_ORDER,
    guideCategoryOrder: GUIDE_CATEGORY_ORDER,
    global: globalDocs,
  };

  // Type code → category map for client-side JS (pages-template.html can't import .mjs)
  manifest.typeCategories = Object.fromEntries(
    Object.entries(DOC_TYPES).map(([code, { category }]) => [code, category])
  );

  if (globalExternal.length > 0) manifest.globalExternal = globalExternal;
  if (globalPolicies.length > 0) manifest.globalPolicies = globalPolicies;
  manifest.projects = projects;

  // Dependency graph for dashboard visualization. tagNodeHealth() stamps
  // stale/draft/orphan flags on each node, and computeAllProjectRollups()
  // builds the per-project summary that the "Project Health" panel renders.
  if (graph) {
    if (Object.keys(graph.nodes).length > 0) {
      const baseline = new Date();
      tagNodeHealth(graph, baseline);
      manifest.dependencyGraph = {
        nodes: graph.nodes,
        edges: graph.edges,
      };
      manifest.projectHealth = {
        baseline: baseline.toISOString(),
        staleThresholdDays: STALE_THRESHOLD_DAYS,
        essentialTypes: ESSENTIAL_TYPES.map(e => ({
          type: e.type, tier: e.tier, command: e.command, label: e.label,
        })),
        highSeverityByScheme: HIGH_SEVERITY_BY_SCHEME,
        projects: computeAllProjectRollups(graph, baseline),
      };
    }
  }

  return manifest;
}

// Pages' command text tells the model the site is already written, so a run
// that writes nothing has to say so, or the model reports a site that isn't
// there (#1259).
function nothingWritten(reason, fix) {
  const message = [
    `## ArcKit Pages: nothing written`,
    ``,
    `${reason} The Pages hook wrote nothing: no \`docs/index.html\`, no \`docs/manifest.json\` and no guides.`,
    ``,
    `### What to do`,
    ``,
    `**Do NOT call any tools, and do NOT write the site yourself.** Tell the user, in a sentence or two, that Pages wrote nothing and why, then: ${fix}`,
  ].join('\n');
  return {
    hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: message },
  };
}

// ── Hook runner ──

export function runSyncGuidesHook(data = {}) {

// Run only for a prompt that starts with the command, as the skill
// ($arckit-pages) or as the slash command. Codex runs this hook on every prompt
// with the command in it, a question about it or a pasted diff included, and
// those must not touch the site (#1269, #1277).
const command = (data.prompt || '').match(/^\s*(?:\/arckit[.:]+pages|\$arckit-pages|\$arckit-codex:arckit-pages)\b([^\n]*)/i);
if (!command) return null;

// ── Options (opt-in only) ──
//
// Read from the rest of the line that the command is on.
const pageArgs = command[1];
const optIn = (name) => new RegExp(`\\b${name}\\s*=\\s*(true|yes|on|1)\\b`, 'i').test(pageArgs);
// Both default OFF: an llms.txt is an index built for AI crawlers, and the
// vendor ranking is procurement-sensitive while a tender is live.
const includeLlmsTxt = optIn('LLMS');
const includeVendorScores = optIn('VENDOR_SCORES');

// Resolve roots
const __dirname_hook = dirname(fileURLToPath(import.meta.url));
const pluginRoot = process.env.CODEX_PLUGIN_ROOT || process.env.CLAUDE_PLUGIN_ROOT || resolve(__dirname_hook, '..');

const cwd = data.cwd || process.cwd();
const repoRoot = findRepoRoot(cwd);
if (!repoRoot) return nothingWritten(`No ArcKit project was found from this folder. Pages looks for a \`projects/\` folder holding a numbered project, here or in a folder above, but no higher than the Git checkout the session started in, so a nested repository or worktree never writes its parent repository's site.`, `Run $arckit-pages from the repository that holds the projects, or create a project in this one first, for example with $arckit-init.`);

const destDir = join(repoRoot, 'docs', 'guides');

// The Codex plugin ships its guides beside the hooks, and its manifest in
// .codex-plugin/plugin.json. A project set up with `arckit init --ai codex` has
// the hooks in .codex/hooks/, no manifest and no .codex/docs/: init puts the
// guides in the repository's docs/guides/ instead, so Pages reads them there
// (#1269). The layout is told from the hooks' own folder, not from whether the
// guides are there: a plugin install that has lost them is broken, and must
// neither build from the repository's copy, which may be stale, nor suggest
// `arckit init`, which would scaffold a project into a repository using the
// plugin.
const initLayout = basename(pluginRoot) === '.codex' && !isFile(join(pluginRoot, '.codex-plugin', 'plugin.json'));
const fromPlugin = !initLayout;
const sourceDir = fromPlugin ? join(pluginRoot, 'docs', 'guides') : destDir;
const restoreGuides = fromPlugin
  ? `Update or reinstall the ArcKit plugin, then run $arckit-pages again.`
  : `Put the guides back by running \`arckit init --here --ai codex\`, without \`--minimal\`, in the repository's top folder: it copies them to \`docs/guides/\`. Then run $arckit-pages again.`;
if (!isDir(sourceDir)) return nothingWritten(fromPlugin
  ? `The ArcKit plugin's guides folder is missing, so Pages could not build the site.`
  : `Pages found no guides folder, so it could not build the site. It looked for this repository's \`docs/guides/\`, which \`arckit init\` makes unless it is run with \`--minimal\`.`, restoreGuides);

// docs/guides/ is the repository's own folder, and a link in it can point
// anywhere: at a document Git ignores, at a file outside the repository, or
// back at the folder, which would list every guide again and again. So in the
// fallback the folder must lie inside the repository, and listFilesRecursive()
// reads it: it follows no link below the folder, and stops at a depth and a
// number of entries. The plugin's own guides are read as before.
if (!fromPlugin && !isInside(repoRoot, sourceDir)) return nothingWritten(`This repository's \`docs/guides/\` is a link to a folder outside this repository, so Pages didn't read it.`, `Replace the link with the guides themselves: run \`arckit init --here --ai codex\`, without \`--minimal\`, in the repository's top folder. Then run $arckit-pages again.`);

// ── 1. Guide titles ──

let sourceFiles = fromPlugin
  ? walkMdFiles(sourceDir)
  : listFilesRecursive(sourceDir)
    .filter(({ name }) => name.endsWith('.md'))
    .map(({ path, relativePath }) => ({ abs: path, rel: relativePath }));

// Guides read from docs/guides/ are the repository's own files, so a guide Git
// ignores stays out of the index, as a document does. The shared filter in
// dropGitIgnored() doesn't see them: it takes docs/guides/ for the guides
// ArcKit ships.
let ignoredGuides = 0;
if (!fromPlugin && sourceFiles.length > 0) {
  const asGuide = ({ rel }) => `docs/guides/${rel.split(sep).join('/')}`;
  const { ignored, problem } = gitIgnoredPaths(repoRoot, sourceFiles.map(asGuide));
  if (problem) return nothingWritten(`Git didn't say which files it ignores, so Pages can't tell which guides to keep out of the site. ${sanitizeContextValue(problem)}.`, `Put that right, then run $arckit-pages again.`);
  const kept = sourceFiles.filter((file) => !ignored.has(asGuide(file)));
  ignoredGuides = sourceFiles.length - kept.length;
  if (kept.length === 0) return nothingWritten(`Git ignores every guide in this repository's \`docs/guides/\`, so Pages could not build the site.`, `Stop Git ignoring \`docs/guides/\`, or put ArcKit's guides back by running \`arckit init --here --ai codex\`, without \`--minimal\`, in the repository's top folder. Then run $arckit-pages again.`);
  sourceFiles = kept;
}

if (sourceFiles.length === 0) return nothingWritten(fromPlugin
  ? `The ArcKit plugin's guides folder is empty, so Pages could not build the site.`
  : `This repository's \`docs/guides/\` is empty, so Pages could not build the site.`, restoreGuides);

const guideTitles = {};
for (const { abs: srcPath, rel: relPath } of sourceFiles) {
  const title = extractTitle(readFileSync(srcPath, 'utf8'), relPath);
  if (title) {
    guideTitles[`docs/guides/${relPath}`] = title;
  }
}

// ── 1b. Discover community guides from .arckit/guides-custom/ ──

const communityGuidesDir = join(repoRoot, '.arckit', 'guides-custom');
if (isDir(communityGuidesDir)) {
  for (const f of listDir(communityGuidesDir)) {
    if (!f.endsWith('.md') || !isFile(join(communityGuidesDir, f))) continue;
    const content = readText(join(communityGuidesDir, f));
    if (!content) continue;
    const title = extractTitle(content, f);
    if (title) {
      // Use a special prefix so buildGuides can detect community guides
      guideTitles[`community-guide:${f}`] = title;
    }
  }
}

// ── 2. Repo info + version ──

const repoInfo = parseRepoInfo(repoRoot);
const version = (readText(join(pluginRoot, 'VERSION')) || '').trim();

// ── 3. Scan the projects ──
//
// Before anything is written, so a run that has to stop here leaves docs/ as it
// was: without an answer from git, nobody knows what must stay out of the index.

const omittedByGit = {};
const manifest = buildManifest(repoRoot, repoInfo, guideTitles, omittedByGit);
if (omittedByGit.problem) return nothingWritten(`Git didn't say which files it ignores, so Pages can't tell which documents to keep out of the site. ${sanitizeContextValue(omittedByGit.problem)}.`, `Put that right, then run $arckit-pages again.`);

// ── 4. Copy the guides ──

let copied = 0;
let skipped = 0;
let dirsCreated = 0;
const createdDirs = new Set();

for (const { abs: srcPath, rel: relPath } of sourceFiles) {
  const destPath = join(destDir, relPath);
  const destDirPath = dirname(destPath);

  if (!createdDirs.has(destDirPath) && !isDir(destDirPath)) {
    mkdirSync(destDirPath, { recursive: true });
    dirsCreated = dirsCreated + 1;
    createdDirs.add(destDirPath);
  } else {
    createdDirs.add(destDirPath);
  }

  const srcMtime = mtimeMs(srcPath);
  const destMtime = mtimeMs(destPath);
  if (destMtime >= srcMtime && destMtime > 0) {
    skipped = skipped + 1;
    continue;
  }

  writeFileSync(destPath, readFileSync(srcPath, 'utf8'), 'utf8');
  copied = copied + 1;
}

// ── 5. Template → index.html ──

let templateProcessed = false;
let templateSource = '';

const customTemplatePath = join(repoRoot, '.arckit', 'templates-custom', 'pages-template.html');
const legacyCustomTemplatePath = join(repoRoot, '.arckit', 'templates', 'pages-template.html');
const defaultTemplatePath = join(pluginRoot, 'templates', 'pages-template.html');
let templatePath = '';
if (isFile(customTemplatePath)) {
  templatePath = customTemplatePath;
  templateSource = 'custom override';
} else if (isFile(legacyCustomTemplatePath)) {
  templatePath = legacyCustomTemplatePath;
  templateSource = 'legacy custom override';
} else if (isFile(defaultTemplatePath)) {
  templatePath = defaultTemplatePath;
  templateSource = 'plugin default';
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

if (templatePath) {
  let html = readFileSync(templatePath, 'utf8');
  html = html.replace(/\{\{REPO\}\}/g, escapeHtml(repoInfo.repo));
  html = html.replace(/\{\{REPO_OWNER\}\}/g, escapeHtml(repoInfo.owner));
  html = html.replace(/\{\{REPO_URL\}\}/g, escapeHtml(repoInfo.repoUrl));
  html = html.replace(/\{\{CONTENT_BASE_URL\}\}/g, escapeHtml(repoInfo.contentBaseUrl));
  html = html.replace(/\{\{SITE_URL\}\}/g, escapeHtml(repoInfo.siteUrl));
  html = html.replace(/\{\{VERSION\}\}/g, escapeHtml(version));

  const docsDir = join(repoRoot, 'docs');
  if (!isDir(docsDir)) mkdirSync(docsDir, { recursive: true });
  writeFileSync(join(repoRoot, 'docs', 'index.html'), html, 'utf8');
  templateProcessed = true;
}

// ── 6. Manifest ──

// Vendor scores: the ranked summary of vendors/scores.json is left out of
// manifest.json unless the user opted in with VENDOR_SCORES=true.
let omittedScoredVendors = 0;
if (!includeVendorScores) {
  for (const p of manifest.projects) {
    if (p.vendorScores) {
      omittedScoredVendors += p.vendorScores.vendors.length;
      delete p.vendorScores;
    }
  }
}

// Classification scan: artefacts whose Document Control marks them above
// OFFICIAL (or the equivalent in the other classification ladders). Reported
// to the user every run; nothing is blocked, because docs/ is only published
// when the user commits and pushes it. The list covers every ladder in
// templates/_partials/document-control-*.md, which pages-confidentiality.test.mjs
// checks it against, plus `Shared` and `DR` from earlier UAE and French templates.
// What is matched is shown, so the gap inside a marking is a few set characters:
// \W would let in other text, because it matches any letter outside A to Z.
const SENSITIVE_MARKINGS = new RegExp([
  /OFFICIAL[- :]{0,3}SENSITIVE/, // Australia writes OFFICIAL:Sensitive
  // Canada has Protected A, B and C, and one cell can hold several of them.
  /\bPROTECTED\b(?:[- ][ABC]\b(?:(?:[-/,;&+ ]|and|or|to)+[ABC]\b)*)?/,
  /\bCUI\b/,
  /\bRESTRICTED\b/,
  /\bDiffusion[- ]Restreinte\b/,
  /\b(?:(?:TOP|Tr[eèé]s)[- ]{0,3})?SECRET\b/, // Très Secret, with or without its accent
  /(?:\bStg\.?[- ]?)?\bCONFIDENTI(?:AL|EE?L)\b/,
  // Not Vertraulichkeit or Vertrouwelijkheid, the words for confidentiality.
  /(?:\bStg\.?[- ]?)?(?:(?:Streng|Zeer)[- ])?(?:Vertraulich(?!keit)|Geheim)/,
  /(?:Departementaal[- ])?VERTROUWELIJK(?!heid)/,
  /Eingeschr(?:ä|ae?)nkt/,
  // Ordinary words as well, so they count only where a level would stand: at
  // the start of the cell, or as an item of their own, unlike "Dr Smith" and
  // "OFFICIAL / shared with suppliers".
  /^\W*(?:Sensitive|Shared)\b/,
  /(?:^\W*|\/ ?)(?:Sensitive|Shared|DR)\b(?![:.]? ?\w)/,
].map((marking) => marking.source).join('|'), 'gi');
function collectDocPaths(node, out) {
  if (Array.isArray(node)) { for (const item of node) collectDocPaths(item, out); return; }
  if (node && typeof node === 'object') {
    if (typeof node.path === 'string' && node.path.startsWith('projects/') && node.path.endsWith('.md')) out.add(node.path);
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'dependencyGraph') collectDocPaths(value, out);
    }
  }
}
const indexedDocPaths = new Set();
// Every indexed collection, global policies and global external documents included: they are
// published like any other document (issue #1250). The Set counts each path once.
collectDocPaths({
  global: manifest.global, globalPolicies: manifest.globalPolicies, globalExternal: manifest.globalExternal, projects: manifest.projects,
}, indexedDocPaths);
const published = new Map(Object.values(manifest.dependencyGraph?.nodes || {}).map((node) => [node.path, node.classification]));
const sensitiveDocs = [];
for (const relPath of indexedDocPaths) {
  const text = readText(join(repoRoot, relPath)) || '';
  // The marking in the index, then the first one near the top, because a supplier's
  // document may have no Document Control or a lower marking in it, and after every
  // Document ID and every heading that mentions Document Control, as far each time.
  // The first is looked for in two ways: its cell can also be on the next line, or
  // in a heading. A marking that is missed does more harm than a needless warning.
  const first = [...text.slice(0, 6000).matchAll(/\|\s*\**Classification\**\s*\|(?=([^|]*)\|)/gi)]
    .map(([, cell]) => cell.trim()).find((cell) => cell && !cell.includes('\n'));
  const cells = [published.get(relPath) || '', first || ''];
  let until = 6000; // the next Classification counts if it stands before this
  for (const { index, 1: cell, 2: end } of text.matchAll(/^#{1,6}[ \t].*\bDocument (?:Control|Information)\b|^\|[ \t*]*Document ID\b|\|\s*\**Classification\**\s*\|[^\S\n]*([^|\s][^|\n]*)(\|?)/gim)) {
    if (cell !== undefined && index < until) cells.push(cell);
    if (cell === undefined) until = index + 6000;
    else if (end) until = 0; // a row with no closing pipe may be something else
  }
  // Name only the marking itself: the cell may hold other text, and an external
  // document in 000-global/external/ is often third-party, so the rest of the
  // cell must not reach the context that is shown to the user verbatim.
  // Name every marking in the cell, so a cell like "OFFICIAL-SENSITIVE / SECRET"
  // is not reported lower than it is. Emphasis becomes a space, not nothing, so
  // "**SECRET**until release" still matches \bSECRET\b. Every dash becomes a hyphen.
  const hits = cells.flatMap((cell) => cell.normalize('NFC').replace(/[\s*_]+/g, ' ').replace(/[\u2010-\u2015]/g, '-').match(SENSITIVE_MARKINGS) || []);
  if (hits.length) sensitiveDocs.push({ path: relPath, marking: [...new Set(hits.map((hit) => hit.replace(/^\W+|\W+$/g, '')))].join(', ') });
}
const docsDir = join(repoRoot, 'docs');
if (!isDir(docsDir)) mkdirSync(docsDir, { recursive: true });
writeManifest(join(repoRoot, 'docs', 'manifest.json'), manifest);
const siteHealth = trimSiteHealth(repoRoot, manifest);

// ── 7. llms.txt (llmstxt.org standard) ──
//
// Generate docs/llms.txt for LLM/agent discovery. Only overwrite when the
// generation marker is present — preserves hand-curated llms.txt files.
//
// Opt-in (LLMS=true). Without it, an llms.txt this command generated on an
// earlier run is removed, so a stale crawler index does not outlive the
// decision; a hand-curated one (no marker) is never touched.
const llmsTxtPath = join(repoRoot, 'docs', 'llms.txt');
const existingLlmsTxt = readText(llmsTxtPath);
let llmsTxtAction;
if (existingLlmsTxt && !existingLlmsTxt.includes(LLMS_TXT_MARKER)) {
  llmsTxtAction = 'left in place (hand-curated — no ArcKit marker)';
} else if (includeLlmsTxt) {
  const llmsTxt = buildLlmsTxt(manifest, repoInfo, version);
  writeFileSync(llmsTxtPath, llmsTxt, 'utf8');
  llmsTxtAction = 'written (LLMS=true)';
} else if (existingLlmsTxt) {
  try {
    unlinkSync(llmsTxtPath);
    llmsTxtAction = 'removed — an earlier run generated it; not written unless you pass LLMS=true';
  } catch {
    llmsTxtAction = 'could not remove the earlier generated file — delete docs/llms.txt by hand';
  }
} else {
  llmsTxtAction = 'not written (opt in with LLMS=true)';
}

// Count stats
const guideCount = manifest.guides.length;
const communityGuideCount = manifest.guides.filter(isOwnGuide).length;
const roleCount = manifest.roleGuides.length;
const globalCount = manifest.global.length;
let projectDocCount = 0;
let diagramCount = 0;
let adrCount = 0;
let wardleyMapCount = 0;
let dataContractCount = 0;
let researchCount = 0;
let reviewCount = 0;
let changeCount = 0;
let auditCount = 0;
let frameworkCount = 0;
let procurementCount = 0;
let agentSecurityCount = 0;
let exceptionCount = 0;
let vendorDocCount = 0;
let vendorProfileCount = 0;
let techNoteCount = 0;
let dataSourceProfileCount = 0;
for (const p of manifest.projects) {
  projectDocCount = projectDocCount + (p.documents ? p.documents.length : 0);
  diagramCount = diagramCount + (p.diagrams ? p.diagrams.length : 0);
  adrCount = adrCount + (p.decisions ? p.decisions.length : 0);
  wardleyMapCount = wardleyMapCount + (p.wardleyMaps ? p.wardleyMaps.length : 0);
  dataContractCount = dataContractCount + (p.dataContracts ? p.dataContracts.length : 0);
  researchCount = researchCount + (p.research ? p.research.length : 0);
  reviewCount = reviewCount + (p.reviews ? p.reviews.length : 0);
  changeCount = changeCount + (p.changes ? p.changes.length : 0);
  auditCount = auditCount + (p.audits ? p.audits.length : 0);
  frameworkCount = frameworkCount + (p.framework ? p.framework.length : 0);
  procurementCount = procurementCount + (p.procurement ? p.procurement.length : 0);
  agentSecurityCount = agentSecurityCount + (p.agentSecurity ? p.agentSecurity.length : 0);
  exceptionCount = exceptionCount + (p.exceptions ? p.exceptions.length : 0);
  if (p.vendors) for (const v of p.vendors) vendorDocCount = vendorDocCount + v.documents.length;
  vendorProfileCount = vendorProfileCount + (p.vendorProfiles ? p.vendorProfiles.length : 0);
  techNoteCount = techNoteCount + (p.techNotes ? p.techNotes.length : 0);
  dataSourceProfileCount = dataSourceProfileCount + (p.dataSourceProfiles ? p.dataSourceProfiles.length : 0);
}
let scoredVendorCount = 0;
for (const p of manifest.projects) {
  if (p.vendorScores) scoredVendorCount = scoredVendorCount + p.vendorScores.vendors.length;
}

// ── 8. Output ──

const total = copied + skipped;
const message = [
  `## Pages Pre-processor Complete (hook)`,
  ``,
  `**All files written. The pages command only needs to output a summary.**`,
  ``,
  `### Files Written`,
  `- \`docs/index.html\` — ${templateProcessed ? `from ${templateSource}` : 'NOT written (template not found)'}`,
  `- \`docs/manifest.json\` — ${manifest.projects.length} project(s), ${guideCount} guides, ${roleCount} role guides`,
  omittedByGit.projectDirs > 0
    ? `  - **${omittedByGit.projectDirs}** gitignored project director(ies) omitted — a published index must not reference unpublishable files`
    : '',
  omittedByGit.paths > 0
    ? `  - **${omittedByGit.paths}** gitignored file(s) inside published projects omitted`
    : '',
  ignoredGuides > 0
    ? `  - **${ignoredGuides}** gitignored guide(s) in \`docs/guides/\` omitted`
    : '',
  `- \`docs/llms.txt\` — ${llmsTxtAction}`,
  ``,
  `### Guide Sync`,
  `- **${total}** guide files (**${copied}** copied, **${skipped}** up to date)`,
  communityGuideCount > 0 ? `- **${communityGuideCount}** community guide(s) from \`.arckit/guides-custom/\`` : '',
  ``,
  `### Repository Info`,
  `- **Repo**: ${repoInfo.repo}`,
  `- **URL**: ${repoInfo.repoUrl || '(no remote)'}`,
  `- **ArcKit Version**: ${version || '(unknown)'}`,
  ``,
  `### DOCUMENT STATS — use these values directly in your Step 5 summary`,
  ``,
  `| Stat | Count |`,
  `|------|-------|`,
  `| Guides | ${guideCount} |`,
  `| DDaT Role Guides | ${roleCount} |`,
  `| Global | ${globalCount} |`,
  `| Project Documents | ${projectDocCount} |`,
  `| Diagrams | ${diagramCount} |`,
  `| ADRs | ${adrCount} |`,
  `| Wardley Maps | ${wardleyMapCount} |`,
  `| Data Contracts | ${dataContractCount} |`,
  `| Research | ${researchCount} |`,
  `| Reviews | ${reviewCount} |`,
  `| Change Requests | ${changeCount} |`,
  `| Audits | ${auditCount} |`,
  `| Framework | ${frameworkCount} |`,
  `| Procurement | ${procurementCount} |`,
  `| Agent Security | ${agentSecurityCount} |`,
  `| Exceptions | ${exceptionCount} |`,
  `| Vendor Documents | ${vendorDocCount} |`,
  `| Vendor Profiles | ${vendorProfileCount} |`,
  `| Tech Notes | ${techNoteCount} |`,
  `| Data Source Profiles | ${dataSourceProfileCount} |`,
  `| Scored Vendors | ${scoredVendorCount} |`,
  `| Graph Nodes | ${manifest.dependencyGraph ? Object.keys(manifest.dependencyGraph.nodes).length : 0} |`,
  `| Graph Edges | ${manifest.dependencyGraph ? manifest.dependencyGraph.edges.length : 0} |`,
  `| Projects | ${manifest.projects.length} |`,
  ``,
  `### CONFIDENTIALITY — show this section to the user verbatim, before the summary`,
  ``,
  `> **Before you commit docs/:** everything below is now in \`docs/\` and referenced from the site. Nothing has been published: \`docs/\` goes public only when you commit and push it and the repository is public or GitHub Pages is on. Do not publish client-confidential or live-tender material.`,
  `>`,
  `> - Documents indexed: **${indexedDocPaths.size}** artefacts${vendorDocCount > 0 ? `, including **${vendorDocCount}** vendor document(s)` : ''}.`,
  `> - The index holds each one's title and path, the owner, status, classification and dates in its Document Control, and the requirement and document IDs in it, but none of its other text.`,
  sensitiveDocs.length > 0
    ? `> - **${sensitiveDocs.length} artefact(s) are marked above OFFICIAL**, for example ${sensitiveDocs.slice(0, 5).map((d) => `\`${sanitizeContextValue(d.path)}\` (${sanitizeContextValue(d.marking)})`).join(', ')}${sensitiveDocs.length > 5 ? ', …' : ''}. Keep these out of a public site: gitignore the project or the files, which this command skips, or do not push docs/.`
    : `> - No artefact is marked above OFFICIAL in its Document Control.`,
  includeVendorScores
    ? `> - Vendor scores: **included** (VENDOR_SCORES=true) — the ranked vendor summary is in manifest.json.`
    : omittedScoredVendors > 0
      ? `> - Vendor scores: **left out** (${omittedScoredVendors} scored vendor(s)); pass VENDOR_SCORES=true to include the ranking.`
      : `> - Vendor scores: none found.`,
  `> - \`docs/llms.txt\` (an index for AI crawlers): ${llmsTxtAction}.`,
  ...(!siteHealth ? [] : [siteHealth.refused
    ? `> - **Delete \`docs/health.json\` before you publish docs/**, then run the health check again. It can hold text from your documents, and this run couldn't take it out: ${siteHealth.refused}.`
    : `> - \`docs/health.json\` (from your last health check): counts of its findings, with no text from your documents.${siteHealth.hadText ? ' ArcKit 6.28.0 or earlier had put some there, and this run took it out.' : ''}`]),
  ``,
  `### What to do`,
  ``,
  `**Do NOT call any tools. Do NOT read manifest.json.** The stats above are complete and correct.`,
  `Output the CONFIDENTIALITY section above verbatim, then the Step 5 summary using the stats from the table above.`,
].join('\n');

const output = {
  hookSpecificOutput: {
    hookEventName: 'UserPromptSubmit',
    additionalContext: message,
  },
};
return output;
}

function main() {
  const output = runSyncGuidesHook(parseHookInput());
  if (output) console.log(JSON.stringify(output));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
