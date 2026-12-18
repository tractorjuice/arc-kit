#!/usr/bin/env node
/**
 * ArcKit Graph Utilities — Shared dependency graph builder
 *
 * Used by:
 * - impact-scan.mjs (UserPromptSubmit hook for /arckit:impact)
 * - sync-guides.mjs (UserPromptSubmit hook for /arckit:pages → manifest.json)
 *
 * v2: Optional `opts` enrich the graph with content, full requirement records,
 * vendors, principles, risks, and external-file listings. Defaults preserve v1
 * behaviour exactly so existing consumers need no changes. See issue #162.
 */

import { join } from 'node:path';
import { readReviewRecord, reviewLines } from './review-record.mjs';
import {
  isDir, isFile, readText, listDir, listFilesRecursive, mtimeMs,
  extractDocType, extractVersion,
  extractDocControlFields, extractRequirementIds,
  extractRequirementDetails, extractPrinciples, extractRiskEntries,
} from './hook-utils.mjs';
import { DOC_TYPES, SUBDIR_MAP } from '../config/doc-types.mjs';
import { extractFirstHeading, visibleText } from './okf-frontmatter.mjs';

const DEFAULT_OPTS = Object.freeze({
  withNodeMetadata: false, // version, owner, classification, vendor, subdir, controlFields (see scanProjectDir), reqIds
  withContent: false,      // full text + mtimeMs
  withPreview: false,      // ~500-char post-control preview
  withRequirements: false, // full requirement records per project
  withVendors: false,      // vendor structure with reviews + verdicts
  withPrinciples: false,   // extracted principles per project
  withRisks: false,        // extracted risk entries per project
  withExternals: false,    // projects/*/external/ listing
  excludeGlobal: false,    // skip 000-global
  projectFilter: null,     // dir name or 3-digit prefix
});

function resolveOpts(opts) {
  return { ...DEFAULT_OPTS, ...(opts || {}) };
}

// The first templates called it "Document Information".
const DOC_CONTROL_HEADING_RE = /^#{1,6}[ \t]+(?:[\d.]+[ \t]+)?Document (?:Control|Information)(?:[ \t]+#+)?$/i;

/**
 * The rows of the document's own Document Control table: the one whose Document
 * ID is the file's name, as it stands or at another version, which the cell often
 * has. Some documents have another ID, or none: then it's the one straight under
 * the heading. These values are published, and any other table may be about
 * another document.
 *
 * The first row with a given label counts, because a template's own fields can
 * follow the shared ones.
 */
function docControlTable(content, fileName) {
  const tables = [];
  let underHeading = false, rows = null;
  for (const line of visibleText(content, 'code').split('\n')) { // an example in code isn't the real one
    if (line.startsWith('|')) {
      if (!rows) tables.push({ underHeading, rows: rows = new Map() });
      const label = line.split('|', 2)[1].replace(/\*/g, '').trim().toLowerCase();
      if (!rows.has(label)) rows.set(label, line);
    } else {
      rows = null;
      if (line.trim()) underHeading = DOC_CONTROL_HEADING_RE.test(line.trim());
    }
  }
  const fileId = fileName.replace(/\.md$/i, '').toLowerCase();
  const idOf = (table) => table.rows.get('document id')?.split('|')[2]?.replace(/[*`\s]/g, '').toLowerCase();
  const bare = (id) => id?.replace(/-v[\d.]+$/, '');
  const own = tables.find((table) => idOf(table) === fileId)
    ?? tables.find((table) => bare(idOf(table)) === bare(fileId))
    ?? tables.find((table) => table.underHeading);
  return own ? [...own.rows.values()] : [];
}

/**
 * Classify impact severity based on document type category.
 * HIGH = Compliance/Governance, MEDIUM = Architecture, LOW = everything else.
 */
export function classifySeverity(docType) {
  const info = DOC_TYPES[docType];
  if (!info) return 'LOW';
  const cat = info.category;
  if (cat === 'Compliance' || cat === 'Governance') return 'HIGH';
  if (cat === 'Architecture') return 'MEDIUM';
  return 'LOW';
}

/**
 * Build a ~500-char preview by skipping the leading doc-control table.
 */
export function extractPreview(content, maxLen = 500) {
  const lines = content.split('\n');
  let inTable = false;
  let pastControl = false;
  const previewLines = [];

  for (const line of lines) {
    const trimmed = line.trim();

    if (!pastControl) {
      if (trimmed.startsWith('|') || trimmed === '' || trimmed.startsWith('#') || trimmed.startsWith('---')) {
        if (trimmed.startsWith('|')) inTable = true;
        else if (inTable && !trimmed.startsWith('|')) {
          inTable = false;
          pastControl = true;
        }
        continue;
      }
      pastControl = true;
    }

    if (pastControl && trimmed) {
      previewLines.push(trimmed);
    }

    if (previewLines.join(' ').length >= maxLen) break;
  }

  return previewLines.join(' ').substring(0, maxLen);
}

/**
 * Derive { subdir, vendor } from the prefix used while scanning.
 *   ''                       → { subdir: null, vendor: null }
 *   'decisions/'             → { subdir: 'decisions', vendor: null }
 *   'vendors/foo/'           → { subdir: 'vendors/foo', vendor: 'foo' }
 *   'vendors/foo/reviews/'   → { subdir: 'vendors/foo/reviews', vendor: 'foo' }
 */
function locationFromPrefix(prefix) {
  if (!prefix) return { subdir: null, vendor: null };
  const stripped = prefix.replace(/\/$/, '');
  const vendorMatch = stripped.match(/^vendors\/([^/]+)/);
  return { subdir: stripped, vendor: vendorMatch ? vendorMatch[1] : null };
}

/**
 * The project subfolders ArcKit writes documents to: the six the scan has
 * always read, in their old order so a project without the others scans as
 * before, then every other folder in SUBDIR_MAP. A hand-written list missed
 * procurement/, agent-security/, exceptions/ and the rest (#1208); taken from
 * SUBDIR_MAP, a new output folder is scanned the day its type is registered.
 */
export const ARTIFACT_SUBDIRS = Object.freeze([...new Set([
  'decisions', 'diagrams', 'wardley-maps', 'data-contracts', 'reviews', 'research',
  ...Object.values(SUBDIR_MAP).sort(),
])]);

/**
 * Document types that index the rest of their project rather than cite it:
 * a framework overview (/arckit:framework) lists every document in its
 * Document Map. Their nodes are scanned; their references aren't edges.
 */
export const INDEX_TYPES = Object.freeze(new Set(['FWRK']));

// A cross-reference to another ARC document. The registered hyphenated type
// codes (SECD-MOD, PRIN-COMP) are tried before the lazy one-word form, which
// would otherwise stop at their first word and link SECD or PRIN instead.
const ARC_REF_RE = new RegExp(`\\bARC-(\\d{3})-(${Object.keys(DOC_TYPES).filter(k => k.includes('-'))
  .map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).concat('[A-Z][\\w-]*?').join('|')})(?:-(\\d{3}))?(?:-v[\\d.]+)?(?:\\.md)?\\b`, 'g');

/**
 * Every folder of a project that can hold an ARC document, as `{ dir, prefix }`:
 * the project folder, ARTIFACT_SUBDIRS, and each vendor's folder and its
 * reviews/ folder (where /arckit:hld-review and /arckit:dld-review write).
 */
export function projectArtifactDirs(projectDir) {
  const dirs = [
    { dir: projectDir, prefix: '' },
    ...ARTIFACT_SUBDIRS.map(sub => ({ dir: join(projectDir, sub), prefix: `${sub}/` })),
  ];

  const vendorsDir = join(projectDir, 'vendors');
  if (isDir(vendorsDir)) {
    for (const vendor of listDir(vendorsDir)) {
      const vd = join(vendorsDir, vendor);
      if (isDir(vd)) {
        dirs.push({ dir: vd, prefix: `vendors/${vendor}/` });
        const vrd = join(vd, 'reviews');
        if (isDir(vrd)) {
          dirs.push({ dir: vrd, prefix: `vendors/${vendor}/reviews/` });
        }
      }
    }
  }
  return dirs;
}

/**
 * Scan a single project directory for ARC documents and build graph data.
 * Mutates nodes, edges, reqIndex in-place (legacy contract preserved).
 *
 * Optional `opts` (v2) enriches per-node fields and accumulates aggregations
 * into the optional `aggregations` argument when provided.
 */
export function scanProjectDir(projectDir, projectName, nodes, edges, reqIndex, opts, aggregations) {
  const o = resolveOpts(opts);
  const dirsToScan = projectArtifactDirs(projectDir);

  // Aggregations only populated when caller passes the bucket
  const reqAccum = aggregations?.requirements;
  const principlesAccum = aggregations?.principles;
  const risksAccum = aggregations?.risks;

  for (const { dir, prefix } of dirsToScan) {
    if (!isDir(dir)) continue;
    for (const f of listDir(dir)) {
      if (!f.startsWith('ARC-') || !f.endsWith('.md')) continue;
      const fp = join(dir, f);
      if (!isFile(fp)) continue;

      const content = readText(fp);
      if (!content) continue;

      const docType = extractDocType(f);
      // What describes the document comes from its Document Control table only.
      // Later tables have an Owner, a Status or a Classification of their own
      // (a risk's owner, a data contract's ODCS status), and /arckit:pages
      // publishes these values (GHSA-f8vj-r9wv-68p7).
      const ownRows = docControlTable(content, f);
      // The label and its value: a note beside an empty cell isn't the value.
      const controlTable = ownRows.map((row) => `${row.split('|', 3).join('|')}|`).join('\n');
      const fields = extractDocControlFields(controlTable);
      const title = extractFirstHeading(content) || fields['Document Title'] || f;
      // The label is matched as detect-stale-artifacts.sh matches it (any case,
      // bold or not), and the cell is read within its own line, so an empty
      // cell is ''.
      const status = controlTable.match(/^\|[ \t*]*Status[ \t*]*\|([^|\n]*)\|/im)?.[1].trim() || '';
      const { subdir, vendor } = locationFromPrefix(prefix);

      const shortId = f.replace(/-v[\d.]+\.md$/, '');
      const fullId = f.replace(/\.md$/, '');
      // Two documents can share a file name: two vendors' reviews of the same
      // version are both ARC-001-HLDR-v1.0.md (#1174). The first read keeps the
      // bare ID, so a repository without a clash scans exactly as before; a
      // later one is keyed by its path under projects/. A reader that needs the
      // document ID takes the key's last path segment.
      const key = nodes[fullId] ? `${projectName}/${prefix}${fullId}` : fullId;

      const reqIdsSet = extractRequirementIds(content);

      // v1 fields — always populated, identical to pre-v2 output
      const node = {
        type: docType,
        project: projectName,
        path: `projects/${projectName}/${prefix}${f}`,
        title,
        status,
        severity: classifySeverity(docType),
        createdDate: fields['Created Date'] || null,
        lastModified: fields['Last Modified'] || null,
      };

      // v2 enrichments — gated to keep impact/pages output byte-stable
      if (o.withNodeMetadata) {
        node.version = extractVersion(f);
        node.owner = fields['Owner'] || fields['Document Owner'] || '';
        node.classification = fields['Classification'] || '';
        node.vendor = vendor;
        node.subdir = subdir;
        // Every bold-labelled row in the document, because most matches in
        // /arckit:search are in these, even in a note beside an empty cell. The
        // document's own rows come last, so they win. Never publish it:
        // writeManifest() in hook-utils.mjs takes it out of the site's index.
        node.controlFields = { ...extractDocControlFields(content), ...fields, ...extractDocControlFields(ownRows.join('\n')) };
        node.reqIds = Array.from(reqIdsSet);
      }
      if (o.withContent) {
        node.content = content;
        node.mtimeMs = mtimeMs(fp);
      }
      if (o.withPreview) {
        node.preview = extractPreview(content);
      }

      nodes[key] = node;

      for (const reqId of reqIdsSet) {
        if (!reqIndex[reqId]) reqIndex[reqId] = [];
        if (!reqIndex[reqId].includes(key)) {
          reqIndex[reqId].push(key);
        }
      }

      // Extract cross-references to other ARC documents (deduplicated per source).
      // An index document lists nearly every document in its project by ID, so
      // its references are not recorded: as links they would connect every
      // document and hide the orphans the navigator, graph report and pages show.
      const seenRefs = new Set();
      for (const m of INDEX_TYPES.has(docType) ? [] : content.matchAll(ARC_REF_RE)) {
        const refStr = m[0].replace(/\.md$/, '');
        const refShort = refStr.replace(/-v[\d.]+$/, '');
        const edgeKey = key + '>' + refShort;
        if (refShort !== shortId && !seenRefs.has(edgeKey)) {
          seenRefs.add(edgeKey);
          edges.push({ from: key, to: refShort, type: 'references' });
        }
      }

      // Aggregations
      if (reqAccum && docType === 'REQ') {
        if (!reqAccum[projectName]) reqAccum[projectName] = [];
        const details = extractRequirementDetails(content);
        for (const r of details) {
          reqAccum[projectName].push({ ...r, sourceFile: f });
        }
      }
      if (principlesAccum && docType === 'PRIN') {
        if (!principlesAccum[projectName]) principlesAccum[projectName] = [];
        for (const p of extractPrinciples(content)) {
          principlesAccum[projectName].push({ ...p, sourceFile: f });
        }
      }
      if (risksAccum && docType === 'RISK') {
        if (!risksAccum[projectName]) risksAccum[projectName] = [];
        for (const r of extractRiskEntries(content)) {
          risksAccum[projectName].push({ ...r, sourceFile: f });
        }
      }
    }
  }
}

/**
 * Build a per-project vendor structure with reviews + verdicts.
 */
function scanVendors(projectDir) {
  const vendors = [];
  const vendorsDir = join(projectDir, 'vendors');
  if (!isDir(vendorsDir)) return vendors;

  for (const name of listDir(vendorsDir)) {
    const vendorDir = join(vendorsDir, name);
    if (!isDir(vendorDir)) continue;

    const entry = { name, docs: [], reviews: [] };

    // /arckit:hld-review and /arckit:dld-review save their reviews here, beside
    // the vendor's documents, so an HLDR or DLDR here is a review too (#1183).
    for (const f of listDir(vendorDir)) {
      if (!f.endsWith('.md')) continue;
      if (!isFile(join(vendorDir, f))) continue;
      entry.docs.push(f);
      if (/^ARC-\d{3}-(?:HLDR|DLDR)-/i.test(f)) {
        const content = readText(join(vendorDir, f));
        entry.reviews.push({ file: f, verdict: content ? extractReviewVerdict(content, /-DLDR-/i.test(f) ? 'DLDR' : 'HLDR') : null });
      }
    }

    const reviewsDir = join(vendorDir, 'reviews');
    if (isDir(reviewsDir)) {
      for (const f of listDir(reviewsDir)) {
        if (!f.endsWith('.md') || !isFile(join(reviewsDir, f))) continue;
        const content = readText(join(reviewsDir, f));
        entry.reviews.push({ file: f, verdict: content ? extractReviewVerdict(content, /-DLDR-/i.test(f) ? 'DLDR' : 'HLDR') : null });
      }
    }

    vendors.push(entry);
  }

  return vendors;
}

// ── Review verdicts ─────────────────────────────────────────────────────────

// A review's verdict is its "**Status**:" line (section 1.1), not any mention
// of one: the template's Recommendation checklist names every verdict, so a
// search of the whole review read each one as APPROVED WITH CONDITIONS (#1172).
// Where the line lists the options, the ticked one is the verdict, and a line
// still listing them all unticked gives none, so the next candidate is read: a
// later Status line, a plain "Verdict:" line, a Verdict or Decision table row,
// then the first line of a "Final Decision" section that isn't blank (#1183).
// Any whitespace but a newline is skipped before it, so a verdict after a
// non-breaking space, a full-width space or a byte-order mark, as Word and
// Confluence exports leave, is read as it was before.
// Document Control's own Status row is the document's state, never the
// verdict. Struck-through text is dropped.
const REVIEW_VERDICT_LINES = [
  /^[ \t]*(?:>[ \t]*)*(?:[-*+][ \t]+)?\*\*(?:(?:(?:Overall|Review|Final)\s+)?(?:Status|Verdict|Decision|Outcome)|Overall\s+Assessment)(?::\*\*|\*\*[ \t]*:)[ \t]*(.+)$/gim,
  /^[ \t]*(?:>[ \t]*)*(?:[-*+][ \t]+)?Verdict[ \t]*:[ \t]*(.+)$/gim,
  /^\|[ \t]*\*{0,2}(?:Verdict|Decision|Review\s+(?:Outcome|Decision|Verdict)|Overall\s+(?:Status|Verdict|Assessment))\*{0,2}[ \t]*\|[ \t]*([^|\n]+)\|/gim,
  /^#{2,4}[ \t]*(?:[\d.]+[ \t]+)?Final Decision[ \t]*(?:\n[^\S\n]*)+(\S.*)$/gim,
];
// The verdict a line names is the one it leads with: "REJECTED - cannot be
// approved with conditions" is REJECTED and "APPROVED (v1.0 was REJECTED)" is
// APPROVED. After a short label ending in a word such as outcome or verdict
// ("Re-review outcome: APPROVED WITH CONDITIONS") the words after the colon
// come first; any other colon ("APPROVED WITH CONDITIONS (Rev 1.1: re-review
// complete)") is part of the line. "Not approved" is REJECTED, and "Not yet
// approved" and "Not approved yet" are PENDING (#1183). An approval is conditional when the line also says so
// ("Approved with 2 conditions", "Approved, subject to the conditions in
// 1.4", "APPROVED — conditional on BLOCKING-01", "APPROVED — 2 blocking
// conditions", "Approved, conditions apply", "APPROVED (conditions in 1.4)"),
// but not "with no conditions" or "with advisories (no blocking conditions)".
const VERDICT_TERMS = [
  ['APPROVED WITH CONDITIONS', /APPROVED[\s,;(\u2013\u2014-]+(?:WITH|SUBJECT\s+TO)\s+([^|\n]{0,30}?)\bCONDITIONS?\b/gi,
    m => !/\b(?:no|without|zero|none)\b/i.test(m[1])],
  ['APPROVED WITH CONDITIONS',
    /\bCONDITIONAL(?:LY)?\b|APPROVED\s+CONDITIONALLY|\bCONDITIONS?\s+APPLY\b|\(\s*CONDITIONS?\b|\bPENDING\s+(?:\w+\s+){0,2}CONDITIONS?\b|APPROVED[\s,;:(\u2013\u2014-]+(?:[1-9]\d*|one|two|three|four|five|six|several|some)\s+(?:[\w-]+\s+){0,2}CONDITIONS?\b/gi],
  ['REJECTED', /\bREJECTED\b|\b(?:not|cannot|can['\u2019]?t|never)\s+(?:be\s+|been\s+)?approved\b/gi],
  ['NEEDS RE-REVIEW', /\bRE-?REVIEW\b/gi],
  ['APPROVED', /\bAPPROVED\b/gi],
  ['PENDING', /\bnot\s+(?:yet\s+approved|approved\s+yet)\b|\bPENDING\b/gi],
];
const BARE_VERDICT_RE = /^[\s*_\[\]]*(?:APPROVED(?:\s+WITH\s+CONDITIONS|\s+CONDITIONALLY)?|CONDITIONALLY\s+APPROVED|REJECTED|NEEDS\s+RE-?REVIEW|PENDING)[\s*_\[\]]*$/i;
const VERDICT_BOX_RE = /\[[ xX]?\]|☐|☑️?|☒|✅/g;
const VERDICT_TICK_RE = /\[[xX]\]|☑|☒|✅/;

// A conditional word after the leading APPROVED makes it a conditional
// approval only when nothing in its clause, which runs to the next ";", "|"
// or ")", negates it or puts it in the past: "Approved, not conditional",
// "APPROVED (conditions from v1.0 resolved)" and "APPROVED — v1.0 was
// conditionally approved" are APPROVED.
const UNQUALIFIED_RE = /\b(?:not|no|never|without|was|were|previous|previously|prior|earlier|former|formerly|lifted|removed|withdrawn)\b|\bv\d+(?:\.\d+)*\b|\b(?:all|now|since|been|were|are)\s+(?:resolved|met|closed|cleared)\b/i;

function qualifies(text, from, m) {
  const after = m.index + m.length;
  const stop = text.slice(after).search(/[;|)]/);
  return !UNQUALIFIED_RE.test(text.slice(from, stop < 0 ? text.length : after + stop));
}

function leadingVerdict(text) {
  let best = null;
  const conditionals = [];
  for (const [verdict, re, accept] of VERDICT_TERMS) {
    for (const m of text.matchAll(re)) {
      if (accept && !accept(m)) continue;
      if (verdict === 'APPROVED WITH CONDITIONS') conditionals.push({ index: m.index, length: m[0].length });
      if (!best || m.index < best.index || (m.index === best.index && m[0].length > best.length)) {
        best = { verdict, index: m.index, length: m[0].length };
      }
    }
  }
  if (best?.verdict === 'APPROVED') {
    const from = best.index + best.length;
    if (conditionals.some(m => m.index >= from && qualifies(text, from, m))) return 'APPROVED WITH CONDITIONS';
  }
  return best?.verdict || null;
}

const VERDICT_LABEL_RE = /^[\w\s-]{0,40}\b(?:outcome|verdict|decision|status|result|assessment|recommendation)$/i;

function verdictIn(text) {
  const colon = text.indexOf(':');
  const label = colon >= 0 && VERDICT_LABEL_RE.test(text.slice(0, colon).replace(/\*\*/g, '').trim());
  return (label && leadingVerdict(text.slice(colon + 1))) || leadingVerdict(text);
}

// A line with checkboxes is a list of options, "[ ] A [ ] B [x] C" or
// "[ ] A | [x] B": the one ticked option is the verdict. Without boxes, a line
// split by "|" names one verdict ("APPROVED WITH CONDITIONS | Score 72"), lists
// the options unfilled ("[APPROVED | REJECTED]", or bare verdicts with nothing
// else), which gives none, or gives the verdict and then some history
// ("APPROVED WITH CONDITIONS | Previous verdict (v1.0): REJECTED"), when the
// first verdict it names is the one. Struck-through text ("~~REJECTED~~
// APPROVED WITH CONDITIONS") is dropped (#1183).
function verdictOf(line) {
  line = line.replace(/~~.*?~~/g, ' ');
  const boxes = [...line.matchAll(VERDICT_BOX_RE)];
  if (boxes.length > 0) {
    const ticked = boxes
      .map((m, i) => ({ box: m[0], text: line.slice(m.index + m[0].length, i + 1 < boxes.length ? boxes[i + 1].index : line.length).split('|')[0] }))
      .filter(o => VERDICT_TICK_RE.test(o.box));
    if (ticked.length !== 1) return null;
    return verdictIn(ticked[0].text) || (boxes.length === 1 ? verdictIn(line.replace(VERDICT_BOX_RE, ' ')) : null);
  }
  const parts = line.split('|').map(p => ({ text: p, verdict: verdictIn(p) })).filter(p => p.verdict);
  const named = new Set(parts.map(p => p.verdict));
  if (named.size <= 1) return [...named][0] || null;
  const options = /^\W*\[/.test(line) || parts.every(p => BARE_VERDICT_RE.test(p.text));
  return options ? null : parts[0].verdict;
}

/**
 * A design review's verdict: APPROVED WITH CONDITIONS, REJECTED,
 * NEEDS RE-REVIEW, APPROVED or PENDING, or null when it gives none.
 */
export function extractReviewVerdict(content, reviewType) {
  const lines = reviewLines(content);
  // A valid Review Record gives the verdict. A review without one, such as an
  // older review with a "**Review Verdict**:" line, or with an invalid record,
  // is read as older reviews always were, so /arckit:analyze still shows it.
  if (lines.some(line => /^\s*\*\*Review Record(?::\*\*|\*\*\s*:)/i.test(line))) {
    const type = reviewType || (lines.some(line => /^#{2,4}\s*(?:[\d.]+\s+)?HLD Condition Verification/i.test(line)) ? 'DLDR' : 'HLDR');
    const record = readReviewRecord(content, type);
    if (!record.errors.length) return record.verdict;
  }
  const text = lines.join('\n');
  for (const re of REVIEW_VERDICT_LINES) {
    for (const m of text.matchAll(re)) {
      const verdict = verdictOf(m[1]);
      if (verdict) return verdict;
    }
  }
  return null;
}

/**
 * List files in projects/<name>/external/ recursively with mtimes
 * (excluding README.md files).
 */
function scanExternals(projectDir) {
  const externalDir = join(projectDir, 'external');
  if (!isDir(externalDir)) return [];
  const out = [];
  for (const file of listFilesRecursive(externalDir)) {
    if (file.name === 'README.md') continue;
    out.push({
      filename: file.relativePath,
      path: file.path,
      mtimeMs: mtimeMs(file.path),
    });
  }
  return out;
}

/**
 * Scan all projects in the projects/ directory and build a complete dependency graph.
 *
 * v1 contract preserved: with no `opts`, returns `{ nodes, edges, reqIndex, projects }`
 * exactly as before. Optional fields (`requirements`, `vendors`, `principles`, `risks`,
 * `externalFiles`) are added only when the corresponding flag is set.
 */
export function scanAllArtifacts(projectsDir, opts) {
  const o = resolveOpts(opts);
  const nodes = {};
  const edges = [];
  const reqIndex = {};

  let projectDirs = listDir(projectsDir)
    .filter(e => isDir(join(projectsDir, e)) && /^\d{3}-/.test(e));

  if (o.excludeGlobal) {
    projectDirs = projectDirs.filter(e => e !== '000-global');
  }

  // A project filter keeps 000-global unless the caller excluded it: the
  // navigator scans one project and needs to know whether the global
  // principles exist (#1207).
  if (o.projectFilter) {
    projectDirs = projectDirs.filter(d =>
      d === o.projectFilter || d.startsWith(o.projectFilter) ||
      (!o.excludeGlobal && d === '000-global')
    );
  }

  // Aggregation buckets (only built when requested)
  const aggregations = {};
  if (o.withRequirements) aggregations.requirements = {};
  if (o.withPrinciples) aggregations.principles = {};
  if (o.withRisks) aggregations.risks = {};

  for (const projectName of projectDirs) {
    const projectDir = join(projectsDir, projectName);
    scanProjectDir(projectDir, projectName, nodes, edges, reqIndex, o, aggregations);
  }

  const result = { nodes, edges, reqIndex, projects: projectDirs };

  if (o.withRequirements) result.requirements = aggregations.requirements;
  if (o.withPrinciples) result.principles = aggregations.principles;
  if (o.withRisks) result.risks = aggregations.risks;

  if (o.withVendors) {
    result.vendors = {};
    for (const projectName of projectDirs) {
      result.vendors[projectName] = scanVendors(join(projectsDir, projectName));
    }
  }

  if (o.withExternals) {
    result.externalFiles = {};
    for (const projectName of projectDirs) {
      result.externalFiles[projectName] = scanExternals(join(projectsDir, projectName));
    }
  }

  return result;
}
