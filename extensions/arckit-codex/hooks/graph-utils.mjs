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
  extractDocControlFields, extractRequirementIds, extractRequirementRefs,
  extractRequirementDetails, extractPrinciples, extractRiskEntries,
} from './hook-utils.mjs';
import { DOC_TYPES, SUBDIR_MAP } from '../config/doc-types.mjs';
import { documentLines, extractFirstHeading } from './okf-frontmatter.mjs';

const DEFAULT_OPTS = Object.freeze({
  withNodeMetadata: false, // version, owner, classification, vendor, subdir, controlFields (see scanProjectDir), reqIds, reqRefs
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

// ── A document's own details ──
//
// They are published, so they may come only from the table that describes this
// document. A document can hold many others, about a risk, a requirement or
// another document, and each has an Owner, a Status or a Classification too.

// Labels that say what a document is. A Version alone can be a revision history's.
const CONTROL_LABELS = new Set([
  'document id', 'doc id', 'document identifier', 'document type', 'document title', 'project', 'classification', 'status', 'owner', 'document owner',
  'created date', 'last modified', 'review cycle', 'next review date', 'reviewed by', 'approved by', 'distribution',
]);
const ID_LABELS = ['document id', 'doc id', 'document identifier', 'id'];
// A first row like "| Owner | Role |" has the names of columns, and no details.
const COLUMN_RE = /^(?:role|name|title|type|date|version|author|description|details|comments|notes|value)$/;

// Names of sections, as wordsOf() gives them, after any number, letter or picture.
// The first templates called it "Document Information".
const NUMBER = String.raw`^[^\p{L}]*(?:(?:appendix|annexe?|section|part|chapter|schedule|attachment)\b[^\p{L}]*)?(?:(?:[ivxl]+|[a-z])\b[^\p{L}]+)?`;
const DETAILS = 'details?|information|properties|metadata|data|identification|attributes|fields|summary|table|sheet|section|block|page|record|header';
const CONTROL_NAME_RE = new RegExp(`${NUMBER}(?:about (?:this|the) document|document (?:controls?|administration|overview|status|${DETAILS})(?: (?:${DETAILS}))*)(?:$|,| ?[^\\p{L}\\p{N} ]| and\\b)`, 'u');
// What else Document Control can be divided into
const PART_NAME_RE = new RegExp(`${NUMBER}(?:(?:general|basic|key|main|document|other|further) )?(?:${DETAILS}|ownership|owners?|approvals?|approvers?|dates|classification|status|distribution|sign[- ]?off|authori[sz]ation|responsibilit(?:y|ies)|contacts?)[^\\p{L}]*$`, 'u');
// What it can stand in: a section about this document, and not about a topic or another one
const FRAME_NAME_RE = new RegExp(`${NUMBER}(?:introduction|overview|preface|preliminaries|front matter|administration|governance|general|about|appendi(?:x|ces)|annex(?:es)?)[^\\p{L}]*$`, 'u');
// Lines in bold that are no heading, because they only repeat a marking, a version or another detail
const MARKING_RE = /^(?:[^\p{L}\p{N}]|v?\d|\b(?:official|sensitive|secret|top|public|protected|restricted|confidential|internal|unclassified|cui|diffusion|restreinte|vertraulich|vertrouwelijk|commercial|personal|in|confidence|draft|final|approved|version|status|marking|classification|only|use|for|not|publication)\b)+$/u;
const DETAIL_LINE_RE = /^(?:(?:document |project )?(?:id|type|title|owner|status|version|date|author|classification)|project|(?:created|prepared|reviewed|approved|issued) (?:date|by|on)|last modified|distribution) ?:/;

// The words of a heading or a cell in small letters, without tags, links and emphasis.
const wordsOf = (text) => text.replace(/<[^<>]*>|\]\([^()]*\)|[[\]*_`]/g, '').replace(/[\s#]+/g, ' ').trim().toLowerCase();

// The heading in a line. One in bold, or the <summary> of some <details>, is only
// a minor one.
function headingOf({ kind, text, first, top, level, name }) {
  if (!top) return null;
  if (kind === 'heading') return { level, words: wordsOf(name) };
  if (kind === 'html') {
    const [, hashes, words] = /^ {0,3}(#{1,6})\s(.*)/.exec(text) ?? []; // shown as text, but still the start of a section
    if (hashes) return { level: hashes.length, words: wordsOf(words) };
    const [, tag, title] = /<(?:h([1-6])|summary)\b[^<>]*>(.*?)(?:<\/(?:h[1-6]|summary)|$)/i.exec(text) ?? [];
    return title === undefined ? null : { level: Number(tag ?? 7), words: wordsOf(title) };
  }
  const bold = kind === 'text' && first && /^ {0,3}(\*\*|__)((?:(?!\1).)+)\1(?: *:)?$/.exec(text.trimEnd());
  return bold ? { level: 7, words: wordsOf(bold[2]) } : null;
}

// Whose Document ID a cell has: this document's own, another version's, or another document's.
function whoseId(cell, fileName) {
  const [id, file] = [cell, fileName].map((text) => wordsOf(text).replace(/ /g, '').replace(/[\u2010-\u2015\u2212]/g, '-'));
  const [, name, version] = /^(.*?)(?:-v([\d.]*\d))?(?:\.md)?$/.exec(file);
  if (!id.startsWith(name)) return 'other';
  const rest = id.slice(name.length);
  const [, itsVersion] = /^-?(?:v(?=\d)|(?=\d+\.\d))([\d.]*\d)/.exec(rest) ?? [];
  if (itsVersion === undefined && /^-?[a-z\d]/.test(rest)) return 'other'; // ADR-0011 isn't ADR-001
  return itsVersion !== undefined && itsVersion === version ? 'own' : 'version';
}

// Add a row of a table to the ones before it, by its label. The first one with a
// label counts, because a template's own fields can follow the shared ones. The names
// of columns are no details, and nor is a row with one cell, though a cell whose
// words look like a tag is one: a browser can hide the "|" after it. Its text is what
// a browser shows of it: a "<!--" that no "-->" ends in its cell is text there.
function addRow(rows, { text, written, first }) {
  const cellsOf = text.trimEnd();
  const row = /^[ \t]*\|/.test(written) ? cellsOf.trimStart() : `|${cellsOf}`; // a comment before the first "|" is a cell
  const cells = row.split('|', 4);
  const [label, value] = cells.slice(1).map((cell) => wordsOf(cell).replace(/ ?:$/, ''));
  if (first && (CONTROL_LABELS.has(value) || COLUMN_RE.test(value))) return;
  if ((cells.length > 3 || cells[2]?.trim()) && !rows.has(label)) rows.set(label, row);
}

// The tables that say what a document is: where each one stands, whose ID it has
// ('' for none), its rows by their labels, and the group it's in, which is all of
// Document Control, or else the tables with nothing between them.
function controlTables(content, fileName) {
  const tables = [];
  const path = []; // the sections that the line is in
  let section = { place: 'top' };
  let isFirst = true, hasTitle = false, hasSections = false; // of the headings
  let isUnderHeading = true, isNext = false; // there's no text since the last heading, or since the last table

  for (const line of documentLines(content)) {
    const { level, words } = headingOf(line) ?? {};
    if (level) {
      isNext = false;
      const isControl = CONTROL_NAME_RE.test(words);
      if (level === 7 && !isControl) {
        if (MARKING_RE.test(words) || DETAIL_LINE_RE.test(words)) continue;
        section.hasSubtitle ||= isUnderHeading; // or "Show details"
        if (isUnderHeading) continue;
      }

      while (path.at(-1)?.level >= level) path.pop();
      if (!isControl && (level === 1 ? !hasTitle : isFirst)) { // the title is no section
        hasTitle = level === 1;
        section = { place: hasSections ? 'section' : 'top' };
      } else {
        const parent = path.at(-1);
        const isInControl = parent?.place === 'control';
        const isOwn = isControl ? path.every(({ place, isFrame }) => place === 'control' || isFrame) : isInControl && PART_NAME_RE.test(words);
        section = {
          level, place: isOwn ? 'control' : 'section', group: isOwn ? (isInControl ? parent.group : {}) : null,
          isFrame: FRAME_NAME_RE.test(words) || (level === 1 && isUnderHeading && !hasSections), // or the title's second line
        };
        path.push(section);
        hasSections = true;
      }
      isFirst = false;
      isUnderHeading = true;
      continue;
    }

    if (line.top && line.kind === 'table') {
      if (line.first) tables.push({ section, group: section.group ?? (isNext ? tables.at(-1).group : {}), rows: new Map(), columns: line.columns });
      if (tables.at(-1).columns > 1) addRow(tables.at(-1).rows, line); // no more cells are shown than there are columns
      isNext = true;
      isUnderHeading = false;
      continue;
    }
    if (line.kind && line.kind !== 'comment') isNext = false;
    if (line.kind === 'text' || line.kind === 'code' || (line.kind === 'html' && wordsOf(line.text))) isUnderHeading = false;
  }

  return tables.filter(({ rows }) => [...rows.keys()].some((label) => CONTROL_LABELS.has(label))).map(({ section: { place, hasSubtitle }, group, rows }) => {
    const id = ID_LABELS.map((label) => rows.get(label)).find((row) => row !== undefined);
    if (id !== undefined) return { place, group, rows, id: whoseId(id.split('|')[2] ?? '', fileName) };
    // Under the title, what looks like a subtitle can also be the heading of a table about something else.
    return { place: place === 'top' && hasSubtitle ? 'section' : place, group, rows, id: '' };
  });
}

// Which table describes the document: the first of the first kind that it has.
// One with the document's own ID does, wherever it is. Otherwise Document Control
// does, whatever ID is in it, because an organisation can have numbers of its own
// and the cell often has the last version's; or else a table at the top, above any
// section. Any other can be about something else, and then a document has no details.
const OWN_TABLE = [
  ['control', 'own'], ['top', 'own'], ['section', 'own'],
  ['control', 'version'], ['control', 'other'], ['control', ''],
  ['top', 'version'], ['top', 'other'], ['top', ''],
  ['section', 'version'],
];

/**
 * The rows of the document's own Document Control table. When that is in more than
 * one table, the others add what the first one doesn't have.
 */
function docControlTable(content, fileName) {
  const tables = controlTables(content, fileName);
  const own = OWN_TABLE.map(([place, id]) => tables.find((each) => each.place === place && each.id === id)).find(Boolean);
  if (!own) return [];

  const rows = new Map(own.rows);
  const hasOwner = rows.has('owner') || rows.has('document owner');
  for (const each of tables) {
    if (each === own || each.group !== own.group || (each.id && own.id)) continue;
    for (const [label, row] of each.rows) {
      if (/^\|\s*\*\*/.test(row) && !rows.has(label) && !(hasOwner && label.endsWith('owner'))) rows.set(label, row);
    }
  }
  return [...rows.values()];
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

      // The project's own requirement IDs. One cited with another project's
      // prefix, `002:FR-002`, is indexed under that prefixed key, so impact can
      // follow it without it counting as this project's FR-002 (#1279).
      const reqIdsSet = extractRequirementIds(content, projectName);
      const ownNumber = projectName.slice(0, 3);
      const otherRefs = [...extractRequirementRefs(content, projectName)]
        .filter(ref => !ref.startsWith(`${ownNumber}:`));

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
        // Other projects' requirements it cites, `002:FR-002`; set only when
        // there are some, so a repository that uses no prefix scans as before.
        if (otherRefs.length) node.reqRefs = otherRefs;
      }
      if (o.withContent) {
        node.content = content;
        node.mtimeMs = mtimeMs(fp);
      }
      if (o.withPreview) {
        node.preview = extractPreview(content);
      }

      nodes[key] = node;

      for (const reqId of [...reqIdsSet, ...otherRefs]) {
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
        const details = extractRequirementDetails(content, projectName);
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
