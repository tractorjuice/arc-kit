/**
 * Which files the /arckit:pages site will open.
 *
 * The site opens the document named after the `#` in its address. Nothing
 * checked that the path was one of the repository's documents, so
 * `#../../../owner/repo/main/fake.md` made the raw-file fallback fetch
 * Markdown from any public repository and show it as one of the project's
 * governance documents. A path ending `.html` loaded in an iframe from any
 * other GitHub Pages site of the same owner.
 *
 * The site now opens only a repository path, with no step that climbs, under
 * one of the folders manifest.json lists documents from.
 *
 * NOTE the filename: CI runs `tests/plugin/*.test.mjs`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const REPO_ROOT = resolve(import.meta.dirname, '../..');
const PLUGIN_ROOT = join(REPO_ROOT, 'plugins/arckit-claude');
const HOOK = join(PLUGIN_ROOT, 'hooks/sync-guides.mjs');
const TEMPLATES = [
  'plugins/arckit-claude/templates/pages-template.html',
  '.arckit/templates/pages-template.html',
];
const BASE = 'https://raw.githubusercontent.com/owner/repo/main';

// The path functions, run as the page runs them.
function loadPathFunctions(html) {
  const start = html.indexOf('        function isRepoPath(path)');
  assert.ok(start > 0, 'isRepoPath not found');
  const fallback = html.indexOf('        function getFallbackUrl(path)', start);
  assert.ok(fallback > 0, 'getFallbackUrl not found after isRepoPath');
  const end = html.indexOf('\n        }\n', fallback);
  return new Function('CONFIG', `${html.slice(start, end + 10)}
return { isRepoPath, isDocumentPath, getRawUrl, getFallbackUrl, DOCUMENT_FOLDERS };`)({ contentBaseUrl: BASE });
}

const OPENS = [
  'projects/001-x/ARC-001-REQ-v1.0.md',
  'projects/001-x/decisions/ARC-001-ADR-001-v1.0.md',
  'projects/001-x/vendors/acme/evaluation.md',
  'projects/000-global/policies/Security Policy.md',
  'projects/001-x/My%20File.md',
  'projects/001-x/ARC-001-DECK-v1.0.html',
  'docs/guides/requirements.md',
  'docs/guides/roles/enterprise-architect.md',
  // Role guide links written before this fix encode the slashes.
  'docs%2Fguides%2Froles%2Fenterprise-architect.md',
  '.arckit/guides-custom/our-review-process.md',
];

const REFUSES = {
  'climbs out': '../../../other-owner/other-repo/main/fake.md',
  'climbs out with %2e%2e': '%2e%2e/%2e%2e/%2e%2e/other-owner/other-repo/main/fake.md',
  'climbs out with .%2e': 'projects/.%2e/.%2e/.%2e/.%2e/x/y/main/fake.md',
  'climbs out with %2F': 'projects%2F..%2F..%2F..%2F..%2Fx%2Fy%2Fmain%2Ffake.md',
  'climbs inside a folder': 'projects/../../x/y/main/fake.md',
  'a current-folder step': 'projects/./001-x/ARC-001-REQ-v1.0.md',
  'an absolute URL': 'https://example.com/fake.md',
  'a protocol-relative URL': '//example.com/fake.md',
  'a leading slash': '/projects/001-x/ARC-001-REQ-v1.0.md',
  'an empty step': 'projects//001-x/ARC-001-REQ-v1.0.md',
  'a backslash': 'projects\\..\\..\\fake.md',
  'an encoded backslash': 'projects%5C..%5Cfake.md',
  'a query': 'projects/001-x/ARC-001-REQ-v1.0.md?x=1',
  'a scheme': 'javascript:alert(1)//x.md',
  'malformed percent-encoding': 'projects/001-x/%E0%A4%A.md',
  'another top-level folder': 'other-repo/fake.md',
  'another site of the same owner': 'other-site/page.html',
  'a top-level file': 'README.md',
  'an empty path': '',
};

for (const templatePath of TEMPLATES) {
  const html = readFileSync(resolve(REPO_ROOT, templatePath), 'utf8');

  test(`${templatePath}: the site opens the documents it lists`, () => {
    const { isDocumentPath } = loadPathFunctions(html);
    for (const path of OPENS) assert.ok(isDocumentPath(path), `refused ${path}`);
  });

  test(`${templatePath}: the site refuses a path that isn't one of its documents`, () => {
    const { isDocumentPath } = loadPathFunctions(html);
    for (const [why, path] of Object.entries(REFUSES)) {
      assert.equal(isDocumentPath(path), false, `opened ${why}: ${path}`);
    }
  });

  test(`${templatePath}: the raw-file fallback can't leave the repository`, () => {
    const { getFallbackUrl } = loadPathFunctions(html);
    assert.equal(getFallbackUrl('projects/001-x/ARC-001-REQ-v1.0.md'),
      `${BASE}/projects/001-x/ARC-001-REQ-v1.0.md`);
    // An image beside a report can sit anywhere in the repository.
    assert.equal(getFallbackUrl('assets/logo.png'), `${BASE}/assets/logo.png`);
    for (const why of ['climbs out', 'climbs out with %2e%2e', 'climbs out with %2F', 'an absolute URL', 'a leading slash']) {
      assert.equal(getFallbackUrl(REFUSES[why]), null, `fallback for ${why}`);
    }
  });

  test(`${templatePath}: loadDocument checks the path before it fetches or frames anything`, () => {
    const start = html.indexOf('        async function loadDocument(path) {');
    assert.ok(start > 0, 'loadDocument not found');
    const body = html.slice(start, html.indexOf('\n        }\n', start));
    const check = body.indexOf('if (!isDocumentPath(path)) {');
    assert.ok(check > 0, 'loadDocument must call isDocumentPath');
    for (const later of ["path.endsWith('.html')", 'fetch(']) {
      assert.ok(body.indexOf(later) > check, `${later} must come after the path check`);
    }
    assert.match(body.slice(check, check + 400), /showDocumentNotice\([^)]*\);\s+[^]*?return;/);
  });

  test(`${templatePath}: role guide links name the path as it is`, () => {
    assert.doesNotMatch(html, /encodeURIComponent\(guide\.path\)/);
  });

  test(`${templatePath}: selectors and errors built from the address are escaped`, () => {
    assert.match(html, /a\[data-path="\$\{CSS\.escape\(path\)\}"\]/);
    assert.match(html, /option\[value="\$\{CSS\.escape\(path\)\}"\]/);
    assert.match(html, /Failed to load manifest: \$\{escapeHtml\(error\.message\)\}/);
  });
}

test('every path a /arckit:pages run lists is one the site opens', () => {
  const { isDocumentPath, DOCUMENT_FOLDERS } = loadPathFunctions(
    readFileSync(join(PLUGIN_ROOT, 'templates/pages-template.html'), 'utf8'));
  const dir = mkdtempSync(join(tmpdir(), 'arckit-pages-paths-'));
  try {
    spawnSync('git', ['init', '-q'], { cwd: dir });
    const files = {
      'projects/000-global/ARC-000-PRIN-v1.0.md': '# Principles\n',
      'projects/000-global/policies/security-policy.md': '# Security policy\n',
      'projects/000-global/external/standard.md': '# Standard\n',
      'projects/001-demo/ARC-001-REQ-v1.0.md': '# Requirements\n',
      'projects/001-demo/decisions/ARC-001-ADR-001-v1.0.md': '# Decision\n',
      'projects/001-demo/external/brief.md': '# Brief\n',
      'projects/001-demo/vendors/acme/proposal.md': '# Proposal\n',
      '.arckit/guides-custom/our-review-process.md': '# Our review process\n',
    };
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(join(dir, path, '..'), { recursive: true });
      writeFileSync(join(dir, path), text);
    }

    const r = spawnSync('node', [HOOK], {
      cwd: dir,
      input: JSON.stringify({ prompt: '/arckit:pages', cwd: dir }),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PLUGIN_ROOT: PLUGIN_ROOT },
      timeout: 60000,
    });
    assert.equal(r.status, 0, `hook failed: ${r.stderr}`);

    const manifest = JSON.parse(readFileSync(join(dir, 'docs/manifest.json'), 'utf8'));
    const paths = new Set();
    (function walk(node) {
      if (Array.isArray(node)) node.forEach(walk);
      else if (node && typeof node === 'object') {
        if (typeof node.path === 'string') paths.add(node.path);
        Object.values(node).forEach(walk);
      }
    })(manifest);

    // The run must have listed something from each folder, or this proves nothing.
    for (const folder of DOCUMENT_FOLDERS) {
      assert.ok([...paths].some((p) => p.startsWith(folder)), `no listed path under ${folder}`);
    }
    const refused = [...paths].filter((p) => !isDocumentPath(p));
    assert.deepEqual(refused, [], 'the manifest lists paths the site refuses to open');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
