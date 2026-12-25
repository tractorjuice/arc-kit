#!/usr/bin/env node
/**
 * Compliance readiness: one registry-driven calculation for /arckit:pages and
 * /arckit:graph-report (#1251).
 *
 * Pages scored every project against a fixed list of 12 types (TCOP, SECD,
 * SECD-MOD, DPIA, SVCASS, RISK, TRAC, CONF, PRIN-COMP, AIPB, ATRS, JSP936), so
 * a fully covered UAE project scored 5/12 = 42% and listed UK and MOD
 * documents as missing, while Graph Report scored the same project 8/8
 * universal and 4/4 UAE from the doc-type registry. Both now read one
 * calculation, computeComplianceReadiness() in hooks/graph-rollups.mjs, and
 * each score names the scheme it covers.
 *
 * Both hooks run as the user runs them, for the Claude plugin and for the
 * hand-maintained Codex copies (from a temporary plugin root that pairs the
 * tracked Codex hooks with the canonical config/, as
 * sync-guides-codex-parity.test.mjs does).
 *
 * NOTE the filename: CI runs `tests/plugin/*.test.mjs`.
 */

import {
  mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, readdirSync,
  copyFileSync, symlinkSync, realpathSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import test, { after } from 'node:test';

import { HIGH_SEVERITY_BY_REGIME } from '../../plugins/arckit-claude/config/doc-types.mjs';

const REPO = resolve(import.meta.dirname, '../..');
const CLAUDE_ROOT = join(REPO, 'plugins/arckit-claude');
const CODEX_HOOKS = join(REPO, 'extensions/arckit-codex/hooks');

const codexRoot = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-codex-readiness-')));
mkdirSync(join(codexRoot, 'hooks'));
for (const f of readdirSync(CODEX_HOOKS)) {
  if (f.endsWith('.mjs')) copyFileSync(join(CODEX_HOOKS, f), join(codexRoot, 'hooks', f));
}
mkdirSync(join(codexRoot, 'docs'));
symlinkSync(join(CLAUDE_ROOT, 'config'), join(codexRoot, 'config'));
symlinkSync(join(CLAUDE_ROOT, 'docs/guides'), join(codexRoot, 'docs/guides'));
symlinkSync(join(CLAUDE_ROOT, 'templates'), join(codexRoot, 'templates'));
after(() => rmSync(codexRoot, { recursive: true, force: true }));

// governance_framework is a user option that applies in every repository, so
// the document-driven tests also run with it set to 'UK Gov': a project whose
// documents engage a regime must score the same either way (#1251 review).
// Each Claude runtime sets the option explicitly rather than clearing it.
const RUNTIMES = {
  claude: {
    root: CLAUDE_ROOT, prefix: '/arckit:',
    env: { CLAUDE_PLUGIN_ROOT: CLAUDE_ROOT, CLAUDE_PLUGIN_OPTION_GOVERNANCE_FRAMEWORK: '' },
  },
  'claude (UK Gov option)': {
    root: CLAUDE_ROOT, prefix: '/arckit:', framework: 'UK Gov',
    env: { CLAUDE_PLUGIN_ROOT: CLAUDE_ROOT, CLAUDE_PLUGIN_OPTION_GOVERNANCE_FRAMEWORK: 'UK Gov' },
  },
  codex: { root: codexRoot, env: { CODEX_PLUGIN_ROOT: codexRoot }, prefix: '$arckit-' },
};

function runHook(rt, script, command, cwd, extraEnv = {}) {
  const env = { ...process.env };
  delete env.CLAUDE_PLUGIN_ROOT;
  delete env.CODEX_PLUGIN_ROOT;
  delete env.ARCKIT_DISABLE_REPO_OPTIONS;
  Object.assign(env, rt.env, extraEnv);
  const r = spawnSync(process.execPath, [join(rt.root, 'hooks', script)], {
    cwd,
    input: JSON.stringify({ prompt: `${rt.prefix}${command}`, cwd }),
    encoding: 'utf8',
    env,
    timeout: 60000,
  });
  assert.equal(r.status, 0, `${script} failed: ${r.stderr}`);
  assert.ok(r.stdout.trim(), `${script} printed nothing`);
  return JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
}

// One artefact per relative path, under projects/<project>/.
function withRepo(projects, fn, { config = null } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'arckit-readiness-'));
  try {
    spawnSync('git', ['init', '-q'], { cwd: dir });
    if (config) {
      mkdirSync(join(dir, '.arckit'), { recursive: true });
      writeFileSync(join(dir, '.arckit/config.json'), JSON.stringify(config));
    }
    for (const [project, files] of Object.entries(projects)) {
      for (const rel of files) {
        const file = join(dir, 'projects', project, rel);
        mkdirSync(dirname(file), { recursive: true });
        const id = rel.split('/').pop().replace(/\.md$/, '');
        writeFileSync(file, `# ${id}\n\n| Field | Value |\n|---|---|\n| **Document ID** | ${id} |\n`);
      }
    }
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// The Compliance Readiness rows Graph Report gives one project.
function graphReportSchemes(ctx, project) {
  const start = ctx.indexOf(`#### ${project}`);
  assert.ok(start >= 0, `no readiness block for ${project}`);
  const rest = ctx.slice(start + 5);
  const end = rest.search(/\n#### |\n### /);
  const block = end === -1 ? rest : rest.slice(0, end);
  return block.split('\n')
    .filter(l => /^\| [^|-][^|]* \| \d+\/\d+ \(\d+%\) \|/.test(l))
    .map(l => {
      const [label, score, present, missing] = l.split('|').slice(1, 5).map(c => c.trim());
      const [, got, total, pct] = score.match(/^(\d+)\/(\d+) \((\d+)%\)$/);
      const list = s => (s.startsWith('_') ? [] : s.split(', '));
      return { label, present: list(present), missing: list(missing), pct: Number(pct), total: Number(total), got: Number(got) };
    });
}

// The schemes Pages writes to docs/manifest.json for one project.
function pagesSchemes(dir, project) {
  const manifest = JSON.parse(readFileSync(join(dir, 'docs/manifest.json'), 'utf8'));
  const p = manifest.projectHealth.projects.find(x => x.project === project);
  assert.ok(p, `no projectHealth entry for ${project}`);
  assert.ok(Array.isArray(p.compliance.schemes), 'compliance.schemes must be an array');
  return { compliance: p.compliance, manifest };
}

const UAE_FILES = [
  'agent-security/ARC-001-AASE-001-v1.0.md',
  'ARC-001-OASEC-v1.0.md', 'ARC-001-RISK-v1.0.md', 'ARC-001-TRAC-v1.0.md',
  'ARC-001-PRIN-COMP-v1.0.md', 'ARC-001-CONF-v1.0.md', 'ARC-001-SECD-v1.0.md',
  'ARC-001-MMOD-v1.0.md', 'ARC-001-PDPL-v1.0.md', 'ARC-001-IAS-v1.0.md',
  'ARC-001-AICH-v1.0.md', 'ARC-001-AUTI-v1.0.md',
];

// Universal, UK Gov, MOD, EU and UAE documents, some schemes incomplete.
const MIXED_FILES = [
  'ARC-002-RISK-v1.0.md', 'ARC-002-SECD-v1.0.md',
  'ARC-002-TCOP-v1.0.md', 'ARC-002-DPIA-v1.0.md',
  'ARC-002-SECD-MOD-v1.0.md',
  'ARC-002-RGPD-v1.0.md', 'ARC-002-NIS2-v1.0.md',
  'ARC-002-PDPL-v1.0.md',
];

function assertSameScores(pages, report) {
  assert.deepEqual(
    pages.schemes.map(s => ({ label: s.label, present: s.present, missing: s.missing, pct: s.pct, total: s.total, got: s.present.length })),
    report,
    'Pages and Graph Report must give the same scores for the same schemes',
  );
}

for (const [name, rt] of Object.entries(RUNTIMES)) {
  test(`${name}: a fully covered UAE project scores 8/8 universal and 4/4 UAE in both reports (#1251)`, () => {
    withRepo({ '001-uae': UAE_FILES }, (dir) => {
      runHook(rt, 'sync-guides.mjs', 'pages', dir);
      const ctx = runHook(rt, 'graph-inject.mjs', 'graph-report', dir);
      const { compliance } = pagesSchemes(dir, '001-uae');

      assert.deepEqual(compliance.schemes.map(s => [s.scheme, s.label, s.present.length, s.total, s.pct]), [
        ['UNIVERSAL', 'Universal', 8, 8, 100],
        ['UAE', 'UAE', 4, 4, 100],
      ]);
      assert.deepEqual(compliance.engagedRegimes, ['UAE']);
      const missing = compliance.schemes.flatMap(s => s.missing);
      assert.deepEqual(missing, [], 'no UK or MOD document may be listed as missing');
      assert.ok(!('missingHigh' in compliance), 'the fixed-list fields are gone');

      assertSameScores(compliance, graphReportSchemes(ctx, '001-uae'));
    });
  });

  test(`${name}: a project spanning several regimes is scored per scheme, the same in both reports (#1251)`, () => {
    withRepo({ '001-uae': UAE_FILES, '002-mixed': MIXED_FILES }, (dir) => {
      runHook(rt, 'sync-guides.mjs', 'pages', dir);
      const ctx = runHook(rt, 'graph-inject.mjs', 'graph-report', dir);
      const { compliance, manifest } = pagesSchemes(dir, '002-mixed');

      assert.deepEqual(compliance.schemes.map(s => s.scheme), ['UNIVERSAL', 'UK', 'MOD', 'EU', 'UAE']);
      assert.deepEqual(compliance.engagedRegimes, ['UK', 'MOD', 'EU', 'UAE']);
      const by = Object.fromEntries(compliance.schemes.map(s => [s.scheme, s]));
      // No agent-architecture or O-AA document, so neither overlay's type counts.
      assert.deepEqual(by.UNIVERSAL.present, ['RISK', 'SECD']);
      assert.deepEqual(by.UNIVERSAL.missing, ['TRAC', 'PRIN-COMP', 'CONF', 'MMOD']);
      assert.deepEqual(by.MOD.present, ['SECD-MOD']);
      assert.deepEqual(by.MOD.missing, ['JSP936']);
      assert.deepEqual(by.EU.present, ['RGPD', 'NIS2']);
      assert.equal(by.EU.total, HIGH_SEVERITY_BY_REGIME.EU.length);
      // Core UK types only: no G-Cloud, financial services or NHS document.
      assert.deepEqual(by.UK.present, ['TCOP', 'DPIA']);
      assert.deepEqual(by.UK.missing, ['AIPB', 'ATRS', 'SVCASS']);
      assert.ok(!compliance.schemes.some(s => s.scheme === 'FR'), 'an unrelated regime is excluded');

      assertSameScores(compliance, graphReportSchemes(ctx, '002-mixed'));
      assertSameScores(pagesSchemes(dir, '001-uae').compliance, graphReportSchemes(ctx, '001-uae'));

      // The registry's schemes, not a fixed list of 12.
      assert.deepEqual(
        manifest.projectHealth.highSeverityByScheme.UNIVERSAL,
        HIGH_SEVERITY_BY_REGIME.UNIVERSAL,
      );
      assert.ok(!('highSeverityTypes' in manifest.projectHealth));

      const llms = runHook(rt, 'sync-guides.mjs', 'pages LLMS=true', dir) && readFileSync(join(dir, 'docs/llms.txt'), 'utf8');
      const line = llms.split('\n').find(l => l.startsWith('- 001-uae:'));
      assert.ok(line, 'llms.txt has a status line for 001-uae');
      assert.match(line, /Universal 8\/8 \(100%\), UAE 4\/4 \(100%\) compliance readiness/);
    });
  });
}

const scoreOf = (compliance, scheme) => compliance.schemes.find(s => s.scheme === scheme);

for (const [name, rt] of Object.entries(RUNTIMES)) {
  test(`${name}: a finished central-government project scores UK 5/5 on the core UK types (#1251 review)`, () => {
    const files = ['TCOP', 'AIPB', 'ATRS', 'DPIA', 'SVCASS', 'RISK'].map(t => `ARC-001-${t}-v1.0.md`);
    withRepo({ '001-central': files }, (dir) => {
      runHook(rt, 'sync-guides.mjs', 'pages', dir);
      const ctx = runHook(rt, 'graph-inject.mjs', 'graph-report', dir);
      const { compliance } = pagesSchemes(dir, '001-central');
      const uk = scoreOf(compliance, 'UK');
      assert.deepEqual([uk.present, uk.missing, uk.total, uk.pct], [['TCOP', 'AIPB', 'ATRS', 'DPIA', 'SVCASS'], [], 5, 100]);
      assertSameScores(compliance, graphReportSchemes(ctx, '001-central'));
    });
  });

  // A project no document ties to a regime takes the framework's, so this one
  // runs without it.
  if (!rt.framework) test(`${name}: a project with no agent-architecture or O-AA document can complete Universal (#1251 review)`, () => {
    const files = ['RISK', 'TRAC', 'PRIN-COMP', 'CONF', 'SECD', 'MMOD'].map(t => `ARC-001-${t}-v1.0.md`);
    withRepo({ '001-core': files }, (dir) => {
      runHook(rt, 'sync-guides.mjs', 'pages', dir);
      const ctx = runHook(rt, 'graph-inject.mjs', 'graph-report', dir);
      const { compliance } = pagesSchemes(dir, '001-core');
      assert.deepEqual(compliance.schemes.map(s => [s.scheme, s.present.length, s.total, s.pct, s.missing]), [
        ['UNIVERSAL', 6, 6, 100, []],
      ]);
      assertSameScores(compliance, graphReportSchemes(ctx, '001-core'));
    });
  });

  test(`${name}: an overlay's types count once the project holds one of its documents (#1251 review)`, () => {
    // SUPP is a G-Cloud supplier profile, not itself HIGH severity.
    withRepo({ '001-bid': ['ARC-001-TCOP-v1.0.md', 'ARC-001-SUPP-v1.0.md'] }, (dir) => {
      runHook(rt, 'sync-guides.mjs', 'pages', dir);
      const ctx = runHook(rt, 'graph-inject.mjs', 'graph-report', dir);
      const { compliance } = pagesSchemes(dir, '001-bid');
      const uk = scoreOf(compliance, 'UK');
      for (const t of ['SDD', 'DECL', 'SECA', 'SOCV', 'LOTQ']) assert.ok(uk.missing.includes(t), `${t} counts for a G-Cloud bid`);
      for (const t of ['FSSCA', 'NHSDTAC']) assert.ok(!uk.missing.includes(t) && !uk.present.includes(t), `${t} is another overlay's`);
      assertSameScores(compliance, graphReportSchemes(ctx, '001-bid'));
    });
  });
}

// The governance_framework option reaches the Claude hooks two ways: the user's
// plugin option (CLAUDE_PLUGIN_OPTION_GOVERNANCE_FRAMEWORK) and the
// repository's .arckit/config.json (hooks/repo-config.mjs). The Codex hooks
// have neither, so these run on Claude only.
const claude = RUNTIMES.claude;

test('claude: a UK Gov framework shows the UK row before any UK document exists (#1251 review)', () => {
  withRepo({ '001-new': ['ARC-001-RISK-v1.0.md'] }, (dir) => {
    const env = { CLAUDE_PLUGIN_OPTION_GOVERNANCE_FRAMEWORK: 'UK Gov' };
    runHook(claude, 'sync-guides.mjs', 'pages', dir, env);
    const ctx = runHook(claude, 'graph-inject.mjs', 'graph-report', dir, env);
    const { compliance } = pagesSchemes(dir, '001-new');
    assert.deepEqual(compliance.engagedRegimes, ['UK']);
    const uk = scoreOf(compliance, 'UK');
    assert.ok(uk, 'UK row shown');
    for (const t of ['TCOP', 'DPIA', 'SVCASS']) assert.ok(uk.missing.includes(t), `${t} missing`);
    assert.equal(uk.total, 5);
    assertSameScores(compliance, graphReportSchemes(ctx, '001-new'));
  });
});

test('claude: the repository\'s framework engages its regime and that regime\'s overlay (#1251 review)', () => {
  withRepo({ '001-new': ['ARC-001-RISK-v1.0.md'] }, (dir) => {
    // The repository value takes precedence over the user's.
    const env = { CLAUDE_PLUGIN_OPTION_GOVERNANCE_FRAMEWORK: 'UK Gov' };
    runHook(claude, 'sync-guides.mjs', 'pages', dir, env);
    const ctx = runHook(claude, 'graph-inject.mjs', 'graph-report', dir, env);
    const { compliance } = pagesSchemes(dir, '001-new');
    assert.deepEqual(compliance.engagedRegimes, ['UAE']);
    assert.deepEqual(scoreOf(compliance, 'UAE').missing, ['PDPL', 'IAS', 'AICH', 'AUTI']);
    assert.equal(scoreOf(compliance, 'UK'), undefined);
    assertSameScores(compliance, graphReportSchemes(ctx, '001-new'));
  }, { config: { governance_framework: 'UAE Federal' } });
});

const UK_GOV = { CLAUDE_PLUGIN_OPTION_GOVERNANCE_FRAMEWORK: 'UK Gov' };

test('claude: the framework adds no regime to a project its documents already tie to one (#1251 review)', () => {
  withRepo({ '001-uae': UAE_FILES }, (dir) => {
    runHook(claude, 'sync-guides.mjs', 'pages', dir, UK_GOV);
    const ctx = runHook(claude, 'graph-inject.mjs', 'graph-report', dir, UK_GOV);
    const { compliance } = pagesSchemes(dir, '001-uae');
    assert.deepEqual(compliance.engagedRegimes, ['UAE']);
    assert.deepEqual(compliance.schemes.map(s => s.scheme), ['UNIVERSAL', 'UAE']);
    assertSameScores(compliance, graphReportSchemes(ctx, '001-uae'));
  });
});

test('claude: a UK Gov option and a UK document give the UK row as before (#1251 review)', () => {
  withRepo({ '001-uk': ['ARC-001-TCOP-v1.0.md'] }, (dir) => {
    runHook(claude, 'sync-guides.mjs', 'pages', dir, UK_GOV);
    const ctx = runHook(claude, 'graph-inject.mjs', 'graph-report', dir, UK_GOV);
    const { compliance } = pagesSchemes(dir, '001-uk');
    assert.deepEqual(compliance.engagedRegimes, ['UK']);
    const uk = scoreOf(compliance, 'UK');
    assert.deepEqual([uk.present, uk.total], [['TCOP'], 5]);
    assertSameScores(compliance, graphReportSchemes(ctx, '001-uk'));
  });
});

test('claude: in one repository the framework fills in only for the project with no regime of its own (#1251 review)', () => {
  withRepo({ '001-uae': UAE_FILES, '002-plain': ['ARC-002-RISK-v1.0.md'] }, (dir) => {
    runHook(claude, 'sync-guides.mjs', 'pages', dir, UK_GOV);
    const ctx = runHook(claude, 'graph-inject.mjs', 'graph-report', dir, UK_GOV);
    const uae = pagesSchemes(dir, '001-uae').compliance;
    const plain = pagesSchemes(dir, '002-plain').compliance;
    assert.deepEqual(uae.schemes.map(s => s.scheme), ['UNIVERSAL', 'UAE']);
    assert.deepEqual(plain.schemes.map(s => s.scheme), ['UNIVERSAL', 'UK']);
    assertSameScores(uae, graphReportSchemes(ctx, '001-uae'));
    assertSameScores(plain, graphReportSchemes(ctx, '002-plain'));
  });
});

test('claude: the repository\'s framework follows the same fallback rule (#1251 review)', () => {
  withRepo({ '001-uk': ['ARC-001-TCOP-v1.0.md'], '002-plain': ['ARC-002-RISK-v1.0.md'] }, (dir) => {
    runHook(claude, 'sync-guides.mjs', 'pages', dir);
    const ctx = runHook(claude, 'graph-inject.mjs', 'graph-report', dir);
    const uk = pagesSchemes(dir, '001-uk').compliance;
    const plain = pagesSchemes(dir, '002-plain').compliance;
    assert.deepEqual(uk.schemes.map(s => s.scheme), ['UNIVERSAL', 'UK']);
    assert.deepEqual(plain.schemes.map(s => s.scheme), ['UNIVERSAL', 'UAE']);
    assertSameScores(uk, graphReportSchemes(ctx, '001-uk'));
    assertSameScores(plain, graphReportSchemes(ctx, '002-plain'));
  }, { config: { governance_framework: 'UAE Federal' } });
});

test('claude: a Generic framework or an unknown value engages no regime (#1251 review)', () => {
  for (const value of ['Generic', 'UK Government']) {
    withRepo({ '001-new': ['ARC-001-RISK-v1.0.md'] }, (dir) => {
      const env = { CLAUDE_PLUGIN_OPTION_GOVERNANCE_FRAMEWORK: value };
      runHook(claude, 'sync-guides.mjs', 'pages', dir, env);
      const { compliance } = pagesSchemes(dir, '001-new');
      assert.deepEqual(compliance.schemes.map(s => s.scheme), ['UNIVERSAL'], value);
    });
  }
});

// ── The dashboard panel ────────────────────────────────────────────────────

const TEMPLATES = [
  'plugins/arckit-claude/templates/pages-template.html',
  '.arckit/templates/pages-template.html',
];

function templateFunction(html, name) {
  const start = html.indexOf(`        function ${name}(`);
  assert.ok(start >= 0, `pages-template.html has no function ${name}()`);
  const next = html.indexOf('\n        function ', start + 1);
  return html.slice(start, next === -1 ? undefined : next);
}

function loadPanel(html) {
  const src = ['escapeHtml', 'renderProjectHealthPanel'].map(n => templateFunction(html, n)).join('\n');
  return new Function(`${src}\nreturn renderProjectHealthPanel;`)();
}

const project = (compliance) => ({
  project: '001-uae', artifactCount: 12, edgeCount: 0, density: 0,
  coverage: { essentialPct: 50 }, health: { stale: 0, draft: 0, orphan: 0 },
  recommendations: [], compliance,
});

for (const templatePath of TEMPLATES) {
  const html = readFileSync(resolve(REPO, templatePath), 'utf8');

  test(`${templatePath}: the Project Health panel shows one bar per scheme (#1251)`, () => {
    const panel = loadPanel(html);
    const out = panel({ projectHealth: { baseline: '2026-12-25T00:00:00Z', staleThresholdDays: 90, projects: [project({
      engagedRegimes: ['UAE'],
      schemes: [
        { scheme: 'UNIVERSAL', label: 'Universal', present: ['RISK'], missing: [], pct: 100, total: 8 },
        { scheme: 'UAE', label: 'UAE', present: ['PDPL'], missing: [], pct: 100, total: 4 },
      ],
    })] } });
    assert.match(out, /Universal readiness/);
    assert.match(out, /UAE readiness/);
    // present.length is the list given, so the count shown is from the scheme.
    assert.match(out, />1\/8</);
    assert.match(out, />1\/4</);
    assert.doesNotMatch(out, /\/12</);
  });

  test(`${templatePath}: the panel still renders a manifest written before #1251`, () => {
    const panel = loadPanel(html);
    const out = panel({ projectHealth: { baseline: '2026-12-25T00:00:00Z', staleThresholdDays: 90, projects: [project({
      presentHigh: ['RISK', 'TRAC'], missingHigh: [], pct: 17, total: 12,
    })] } });
    assert.match(out, /Compliance readiness/);
    assert.match(out, />2\/12</);
  });
}

test('both copies of pages-template.html are identical', () => {
  assert.equal(
    readFileSync(resolve(REPO, TEMPLATES[0]), 'utf8'),
    readFileSync(resolve(REPO, TEMPLATES[1]), 'utf8'),
  );
});
