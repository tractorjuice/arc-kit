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
 * one of the folders manifest.json lists documents from. It fetches a file
 * from its own address ("../") only when the page sits in a published
 * repository's docs folder or at the top of its host. A site published from
 * the docs folder alone, where "../" can reach the owner's other sites, uses
 * the raw-file fallback instead.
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

// The path functions, run as the page runs them, on a page at `pageUrl`.
function loadPathFunctions(html, pageUrl = 'https://owner.github.io/repo/', repo = 'repo') {
  const start = html.indexOf('        function decodedForms(path)');
  assert.ok(start > 0, 'decodedForms not found');
  const last = html.indexOf('        function documentImagePath(', start);
  assert.ok(last > 0, 'documentImagePath not found after decodedForms');
  const end = html.indexOf('\n        }\n', last);
  return new Function('CONFIG', 'location', `${html.slice(start, end + 10)}
return { isRepoPath, isDocumentPath, getRawUrl, getFallbackUrl, documentImagePath, DOCUMENT_FOLDERS };`)(
    { contentBaseUrl: BASE, repo }, new URL(pageUrl));
}

const OPENS = [
  'projects/001-x/ARC-001-REQ-v1.0.md',
  'projects/001-x/decisions/ARC-001-ADR-001-v1.0.md',
  'projects/001-x/vendors/acme/evaluation.md',
  'projects/000-global/policies/Security Policy.md',
  'projects/001-x/My%20File.md',
  // Users name the files they drop into external/ and policies/.
  'projects/000-global/policies/ISO 27001:2022 Controls.md',
  'projects/001-x/external/100% renewable.md',
  'projects/001-x/external/What next?.md',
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
  'climbs out double-encoded': 'projects/%252e%252e/%252e%252e/%252e%252e/%252e%252e/x/y/main/fake.md',
  'climbs out triple-encoded': 'projects/%25252e%25252e/%25252e%25252e/%25252e%25252e/%25252e%25252e/x/y/main/fake.md',
  'climbs inside a folder': 'projects/../../x/y/main/fake.md',
  'a current-folder step': 'projects/./001-x/ARC-001-REQ-v1.0.md',
  'an absolute URL': 'https://example.com/fake.md',
  'a protocol-relative URL': '//example.com/fake.md',
  'a leading slash': '/projects/001-x/ARC-001-REQ-v1.0.md',
  'an empty step': 'projects//001-x/ARC-001-REQ-v1.0.md',
  'a backslash': 'projects\\..\\..\\fake.md',
  'an encoded backslash': 'projects%5C..%5Cfake.md',
  'a scheme': 'javascript:alert(1)//x.md',
  'an encoded scheme': '%6Aavascript:alert(1)//x.md',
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
    // A "?" or "#" in a file name is part of the name.
    assert.equal(getFallbackUrl('projects/001-x/external/What next?.md'),
      `${BASE}/projects/001-x/external/What next%3F.md`);
    for (const why of ['climbs out', 'climbs out with %2e%2e', 'climbs out with %2F',
      'climbs out double-encoded', 'an absolute URL', 'a leading slash']) {
      assert.equal(getFallbackUrl(REFUSES[why]), null, `fallback for ${why}`);
    }
  });

  test(`${templatePath}: the site fetches from its own address only inside the site`, () => {
    const doc = 'projects/001-x/ARC-001-REQ-v1.0.md';
    const at = (origin, path) => `${origin}${path}projects/001-x/ARC-001-REQ-v1.0.md`;
    const cases = [
      // The docs folder alone published, where "../" leaves the site: a
      // project site beside its owner's others, on any host that does that.
      ['https://owner.github.io/repo/', null],
      ['https://owner.github.io/repo/index.html', null],
      ['https://owner.github.io/repo', null],
      ['https://owner.gitlab.io/repo/', null],
      ['https://owner-domain.example/repo/', null],
      // A repository named "docs" published from its docs folder.
      ['https://owner.github.io/docs/', null, 'docs'],
      // The whole repository published: the page is in its docs folder.
      ['https://owner.github.io/repo/docs/index.html', at('https://owner.github.io', '/repo/')],
      ['https://owner.github.io/repo/docs', at('https://owner.github.io', '/repo/')],
      ['https://owner.gitlab.io/repo/docs/', at('https://owner.gitlab.io', '/repo/')],
      // The owner's own site and a private Pages site, with the whole repository.
      ['https://owner.github.io/docs/index.html', at('https://owner.github.io', '/')],
      ['https://abc123.pages.github.io/docs/index.html', at('https://abc123.pages.github.io', '/')],
      ['http://127.0.0.1:8000/docs/index.html', at('http://127.0.0.1:8000', '/')],
      // The top of a host: "../" has nowhere else to go.
      ['https://owner.github.io/', at('https://owner.github.io', '/')],
      ['https://architecture.example.org/', at('https://architecture.example.org', '/')],
      ['https://architecture.example.org/index.html', at('https://architecture.example.org', '/')],
    ];
    for (const [page, expected, repo] of cases) {
      assert.equal(loadPathFunctions(html, page, repo).getRawUrl(doc), expected, `on ${page}`);
    }
    // A "?" in a file name is part of the name here too.
    assert.equal(loadPathFunctions(html, 'https://owner.github.io/repo/docs/index.html')
      .getRawUrl('projects/001-x/external/What next?.md'),
      'https://owner.github.io/repo/projects/001-x/external/What%20next%3F.md');
  });

  test(`${templatePath}: an image link's query doesn't cost it the raw-file fallback`, () => {
    const { documentImagePath, getFallbackUrl } = loadPathFunctions(html);
    const image = documentImagePath('projects/001-x/ARC-001-HLD-v1.0.md', 'diagrams/arch.png?raw=true');
    assert.equal(image, 'projects/001-x/diagrams/arch.png');
    assert.equal(getFallbackUrl(image), `${BASE}/projects/001-x/diagrams/arch.png`);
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

  test(`${templatePath}: an HTML page with no address on this site isn't framed`, () => {
    const start = html.indexOf('        function loadHtmlArtifact(path, content) {');
    assert.ok(start > 0, 'loadHtmlArtifact not found');
    const body = html.slice(start, html.indexOf('\n        }\n', start));
    const check = body.indexOf('if (!src) {');
    assert.ok(check > 0, 'loadHtmlArtifact must handle a missing address');
    assert.ok(body.indexOf('frame.src = src') > check, 'the frame must be set after the check');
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
