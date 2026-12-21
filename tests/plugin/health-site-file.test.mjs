#!/usr/bin/env node
/**
 * What /arckit:health writes, and where (GHSA-f8vj-r9wv-68p7).
 *
 * A site can be public while its repository is private, and docs/health.json is
 * part of the site. It used to hold every finding in full: the wording of a
 * review's open conditions, the names of suppliers' files, and documents that
 * Git ignores and /arckit:pages leaves out. The site shows totals and each
 * finding's severity, so that is what the file holds now. The full report goes
 * to .arckit/memory/health/, which keeps itself out of Git.
 *
 * /arckit:pages cuts down a health file that an older ArcKit wrote, so one
 * command puts a published site right.
 *
 * Every test runs the Claude hooks and the hand-maintained Codex ones.
 */

import {
  mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync, lstatSync,
  readdirSync, copyFileSync, symlinkSync, realpathSync, utimesSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import test, { after } from 'node:test';

const REPO = resolve(import.meta.dirname, '../..');
const CLAUDE_ROOT = join(REPO, 'plugins/arckit-claude');
const CODEX_HOOKS = join(REPO, 'extensions/arckit-codex/hooks');

// As in sync-guides-codex-parity.test.mjs: the tracked Codex hooks with the
// canonical config, guides and templates, so no converter run is needed.
const codexRoot = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-health-codex-')));
mkdirSync(join(codexRoot, 'hooks'));
for (const f of readdirSync(CODEX_HOOKS)) {
  if (f.endsWith('.mjs')) copyFileSync(join(CODEX_HOOKS, f), join(codexRoot, 'hooks', f));
}
mkdirSync(join(codexRoot, 'docs'));
for (const dir of ['config', 'docs/guides', 'templates']) symlinkSync(join(CLAUDE_ROOT, dir), join(codexRoot, dir));
after(() => rmSync(codexRoot, { recursive: true, force: true }));

const HOOKS = {
  claude: { root: CLAUDE_ROOT, env: 'CLAUDE_PLUGIN_ROOT', health: '/arckit:health', pages: '/arckit:pages' },
  codex: { root: codexRoot, env: 'CODEX_PLUGIN_ROOT', health: '$arckit-health', pages: '$arckit-pages' },
};
delete process.env.CLAUDE_PROJECT_DIR; // findRepoRoot reads it
for (const hook of Object.values(HOOKS)) ({ findRepoRoot: hook.findRepoRoot } = await import(join(hook.root, 'hooks/hook-utils.mjs')));

function run(hook, script, prompt, cwd, extraEnv = {}) {
  const env = { ...process.env, ...extraEnv };
  for (const name of ['CLAUDE_PLUGIN_ROOT', 'CODEX_PLUGIN_ROOT', 'CLAUDE_PROJECT_DIR']) delete env[name];
  env[hook.env] = hook.root;
  const r = spawnSync('node', [join(hook.root, 'hooks', script)], {
    cwd, input: JSON.stringify({ prompt, cwd }), encoding: 'utf8', env, timeout: 60000,
  });
  assert.equal(r.status, 0, `hook failed: ${r.stderr}`);
  return JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
}
const health = (hook, dir, args = '', env = {}) => run(hook, 'graph-inject.mjs', `${hook.health}${args && ` ${args}`}`, dir, env);
const pages = (hook, dir) => run(hook, 'sync-guides.mjs', hook.pages, dir);

function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
}

const SITE = 'docs/health.json';
const REPORT = '.arckit/memory/health/report.json';
const read = (dir, path) => JSON.parse(readFileSync(join(dir, path), 'utf8'));
const rulesOf = (report, id) => report.projects.find((p) => p.id === id).findings.map((f) => f.rule).sort();

// A word that no finding needs in order to be counted. It stands wherever a
// finding takes text from the repository.
const WORD = 'zebrafish';

const control = (id, status, rest = '') => `## Document Control

| Field | Value |
|---|---|
| **Document ID** | ${id} |
| **Status** | ${status} |
| **Created Date** | 2099-01-01 |
| **Last Modified** | 2099-01-01 |
${rest}
`;
const review = (id) => `# HLD Review\n\n${control(id, 'APPROVED')}
### 1.1 Overall Assessment

**Review Record**: 1

**Review Verdict**: APPROVED WITH CONDITIONS

### 1.4 Conditions for Approval

**Conditions Recorded**: LISTED

| ID | Kind | Condition | Status | Evidence |
|---|---|---|---|---|
| BLOCKING-01 | BLOCKING | Remove the ${WORD} dependency | OPEN | - |
`;
// An ADR that names no requirement: MISSING-TRACE, whose text has the title.
const adr = (id) => `# Adopt ${WORD}\n\n${control(id, 'Accepted')}`;

function put(dir, path, text) {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), text);
}

// 001-tender has one finding of each rule below, in documents and files at
// several depths. 002-other has one.
const FILES = {
  'projects/001-tender/ARC-001-STKE-v1.0.md': `# Stakeholders\n\n${control('ARC-001-STKE-v1.0', 'APPROVED')}`,
  'projects/001-tender/decisions/ARC-001-ADR-001-v1.0.md': adr('ARC-001-ADR-001-v1.0'),
  [`projects/001-tender/vendors/${WORD}/reviews/ARC-001-HLDR-v1.0.md`]: review('ARC-001-HLDR-v1.0'),
  [`projects/001-tender/external/from ${WORD}/quote.pdf`]: 'x',
  'projects/002-other/decisions/ARC-002-ADR-001-v1.0.md': adr('ARC-002-ADR-001-v1.0'),
};
const ALL = ['MISSING-TRACE', 'STALE-EXT', 'UNRESOLVED-COND'];

function withRepo(fn, { ignore = '', files = FILES } = {}) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-health-site-')));
  try {
    git(dir, 'init', '-q');
    if (ignore) writeFileSync(join(dir, '.gitignore'), ignore);
    const past = new Date('2026-01-01T00:00:00Z');
    for (const [path, text] of Object.entries(files)) {
      put(dir, path, text);
      // STALE-EXT: the supplier's file is newer than every document.
      if (!path.includes('/external/')) utimesSync(join(dir, path), past, past);
    }
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** What an older ArcKit wrote to docs/health.json: the full report. */
function writeOldHealth(hook, dir) {
  health(hook, dir);
  put(dir, SITE, readFileSync(join(dir, REPORT), 'utf8'));
  rmSync(join(dir, '.arckit'), { recursive: true });
  assert.ok(readFileSync(join(dir, SITE), 'utf8').includes(WORD), 'the fixture has text to take out');
}

for (const [name, hook] of Object.entries(HOOKS)) {
  test(`${name}: docs/health.json has the totals and no text from a document`, () => {
    withRepo((dir) => {
      const context = health(hook, dir);
      const raw = readFileSync(join(dir, SITE), 'utf8');
      assert.ok(!raw.includes(WORD), `${SITE} repeats text from the repository`);

      const site = JSON.parse(raw);
      const full = read(dir, REPORT);
      assert.deepEqual(Object.keys(site), ['generated', 'scanned', 'summary', 'byType', 'projects']);
      for (const p of site.projects) {
        assert.deepEqual(Object.keys(p), ['id', 'artifacts', 'findings']);
        for (const f of p.findings) assert.deepEqual(Object.keys(f), ['severity', 'rule']);
      }
      assert.deepEqual(rulesOf(site, '001-tender'), ALL);
      assert.deepEqual(site.projects.map((p) => p.findings),
        full.projects.map((p) => p.findings.map(({ severity, rule }) => ({ severity, rule }))));
      for (const key of ['generated', 'scanned', 'summary', 'byType']) assert.deepEqual(site[key], full[key], key);
      assert.deepEqual(site.summary, { HIGH: 2, MEDIUM: 2, LOW: 0, total: 4 });
      assert.deepEqual(site.scanned, { projects: 2, artifacts: 4 });
      assert.ok(context.includes('docs/health.json written'));
    });
  });

  test(`${name}: the full report is in .arckit/memory/health/, out of Git's way`, () => {
    withRepo((dir) => {
      const context = health(hook, dir);
      const [, hldr, ext] = ['MISSING-TRACE', 'UNRESOLVED-COND', 'STALE-EXT']
        .map((rule) => read(dir, REPORT).projects[0].findings.find((f) => f.rule === rule));
      assert.deepEqual(Object.keys(hldr), ['severity', 'rule', 'file', 'message', 'action']);
      assert.equal(hldr.file, `vendors/${WORD}/reviews/ARC-001-HLDR-v1.0.md`);
      assert.match(hldr.message, new RegExp(`BLOCKING-01: Remove the ${WORD} dependency`));
      assert.match(ext.message, new RegExp(`from ${WORD}/quote\\.pdf`));
      assert.ok(context.includes(REPORT), 'the hook says where the full report is');

      git(dir, 'add', '-A');
      assert.deepEqual(git(dir, 'diff', '--cached', '--name-only').split('\n').filter((p) => p.startsWith('.arckit')), [],
        'git add -A must not pick up the full report');
    });
  });

  test(`${name}: docs/health.json says nothing about what Git ignores`, () => {
    for (const [ignore, expected] of [
      ['projects/001-tender/vendors/\n', { '001-tender': [2, ['MISSING-TRACE', 'STALE-EXT']], '002-other': [1, ['MISSING-TRACE']] }],
      ['ARC-001-ADR-001-v1.0.md\n', { '001-tender': [2, ['STALE-EXT', 'UNRESOLVED-COND']], '002-other': [1, ['MISSING-TRACE']] }],
      ['external/\n', { '001-tender': [3, ['MISSING-TRACE', 'UNRESOLVED-COND']], '002-other': [1, ['MISSING-TRACE']] }],
      ['projects/002-other/\n', { '001-tender': [3, ALL] }],
      ['projects/\n', {}],
    ]) {
      withRepo((dir) => {
        health(hook, dir);
        const site = read(dir, SITE);
        assert.deepEqual(Object.fromEntries(site.projects.map((p) => [p.id, [p.artifacts, rulesOf(site, p.id)]])), expected, ignore);

        const found = Object.values(expected).flatMap(([, rules]) => rules);
        assert.equal(site.summary.total, found.length, ignore);
        assert.equal(site.summary.HIGH + site.summary.MEDIUM + site.summary.LOW, found.length, ignore);
        for (const rule of ALL) assert.equal(site.byType[rule], found.filter((r) => r === rule).length, `${ignore}: ${rule}`);
        assert.deepEqual(site.scanned, {
          projects: Object.keys(expected).length,
          artifacts: Object.values(expected).reduce((sum, [artifacts]) => sum + artifacts, 0),
        }, ignore);

        // Nothing is missing from what the user and Claude see.
        const full = read(dir, REPORT);
        assert.deepEqual(rulesOf(full, '001-tender'), ALL, ignore);
        assert.deepEqual(full.scanned, { projects: 2, artifacts: 4 }, ignore);
      }, { ignore });
    }
  });

  test(`${name}: a supplier's file counts when Git ignores only some of the new ones`, () => {
    withRepo((dir) => {
      health(hook, dir);
      assert.ok(rulesOf(read(dir, SITE), '001-tender').includes('STALE-EXT'));
    }, { ignore: 'quote.pdf\n', files: { ...FILES, 'projects/001-tender/external/rfi.docx': 'x' } });
  });

  test(`${name}: docs/health.json covers the documents that pages lists, and no others`, () => {
    const second = 'projects/002-other/ARC-002-STKE-v1.0.md';
    const files = { ...FILES, [second]: `# Stakeholders\n\n${control('ARC-002-STKE-v1.0', 'APPROVED')}` };
    for (const [ignore, forced] of [
      [''], ['projects/\n'], ['projects/*/vendors/\n'], ['ARC-001-*\n'], ['projects/002-other/\n'],
      // No rule for the folder itself, but Git ignores everything in it.
      ['projects/002-other/*\n'], ['ARC-002-*\n'], ['projects/*/*\n'],
      // One document of an ignored project is in Git all the same, so pages lists it.
      ['projects/002-other/\n', second],
    ]) {
      withRepo((dir) => {
        if (forced) git(dir, 'add', '-f', forced);
        health(hook, dir);
        const site = read(dir, SITE);
        pages(hook, dir);
        const { projects, dependencyGraph } = read(dir, 'docs/manifest.json');
        const listed = (id) => Object.values(dependencyGraph?.nodes || {}).filter((n) => n.project === id).length;
        assert.deepEqual(site.projects.map((p) => [p.id, p.artifacts]), projects.map((p) => [p.id, listed(p.id)]), `${ignore} ${forced}`);
        assert.deepEqual(read(dir, SITE), site, 'pages has nothing to change in it');
      }, { ignore, files });
    }
  });

  // Nobody knows then what must stay out of the site, and the report isn't on it.
  // Git's settings can trust every folder, as on GitHub's machines, so they're left out.
  test(`${name}: docs/health.json isn't written when Git gives no answer`, () => {
    withRepo((dir) => {
      mkdirSync(join(dir, 'docs'));
      writeFileSync(join(dir, SITE), 'from an earlier run');
      const context = health(hook, dir, '', { GIT_TEST_ASSUME_DIFFERENT_OWNER: '1', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' });
      assert.match(context, /\*\*Site file\*\*: docs\/health\.json NOT written.*which files it ignores.*dubious ownership.*safe\.directory/);
      assert.equal(readFileSync(join(dir, SITE), 'utf8'), 'from an earlier run');
      assert.equal(read(dir, REPORT).summary.total, 4);
    }, { ignore: 'projects/002-other/\n' });
  });

  test(`${name}: both files are written where there is no Git`, () => {
    withRepo((dir) => {
      rmSync(join(dir, '.git'), { recursive: true });
      health(hook, dir);
      assert.equal(read(dir, SITE).summary.total, 4);
      assert.equal(read(dir, REPORT).summary.total, 4);
    });
  });

  // ArcKit takes a folder of clones for one of its repositories once .arckit/
  // holds something other than memory/. Sessions in a clone would then read and
  // write the outer folder's documents (#1259).
  test(`${name}: a health check in a folder of clones doesn't make it an ArcKit repository`, () => {
    withRepo((dir) => {
      rmSync(join(dir, '.git'), { recursive: true });
      const clone = join(dir, 'projects/001-tender');
      git(clone, 'init', '-q');
      health(hook, dir);
      assert.equal(hook.findRepoRoot(clone), null);
      assert.ok(existsSync(join(dir, REPORT)));
    });
  });

  test(`${name}: the full report never goes through a symbolic link`, () => {
    const outside = mkdtempSync(join(tmpdir(), 'arckit-health-outside-'));
    try {
      for (const link of ['.arckit', '.arckit/memory', '.arckit/memory/health', '.arckit/memory/health/.gitignore', REPORT]) {
        withRepo((dir) => {
          const victim = join(outside, 'victim');
          writeFileSync(victim, 'do not touch\n');
          mkdirSync(dirname(join(dir, link)), { recursive: true });
          const isFolder = !link.includes('.', 1);
          symlinkSync(isFolder ? outside : victim, join(dir, link));

          const context = health(hook, dir);
          assert.deepEqual(readdirSync(outside), ['victim'], `${link}: nothing is written past the link`);
          assert.equal(readFileSync(victim, 'utf8'), 'do not touch\n', link);
          assert.ok(lstatSync(join(dir, link)).isSymbolicLink(), `${link} is left in place`);
          assert.ok(context.includes(`${REPORT} NOT written — ${link}${isFolder ? '/' : ''} is a symbolic link`), `${link}: the hook says why`);
          assert.equal(read(dir, SITE).summary.total, 4, `${link}: the site's file is still written`);
          if (link.endsWith('.gitignore')) assert.ok(!existsSync(join(dir, REPORT)), 'no report that Git could pick up');
        });
      }
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });

  test(`${name}: pages cuts down a health file from an older ArcKit`, () => {
    withRepo((dir) => {
      writeOldHealth(hook, dir);
      const old = read(dir, SITE);
      const context = pages(hook, dir);

      assert.ok(!readFileSync(join(dir, SITE), 'utf8').includes(WORD), `${SITE} still repeats text from the repository`);
      const site = read(dir, SITE);
      for (const key of ['generated', 'scanned', 'summary', 'byType']) assert.deepEqual(site[key], old[key], key);
      assert.deepEqual(site.projects, old.projects.map((p) => ({
        id: p.id, artifacts: p.artifacts, findings: p.findings.map(({ severity, rule }) => ({ severity, rule })),
      })));
      assert.match(context, /> - `docs\/health\.json`.*took it out/, 'the report tells the user');

      const cut = readFileSync(join(dir, SITE), 'utf8');
      assert.match(pages(hook, dir), /> - `docs\/health\.json`(?!.*took it out)/, 'a second run has nothing to take out');
      assert.equal(readFileSync(join(dir, SITE), 'utf8'), cut, 'and leaves the file as it is');

      for (const { findings } of old.projects) findings[0] = { severity: findings[0].severity, rule: findings[0].rule };
      put(dir, SITE, JSON.stringify(old));
      assert.match(pages(hook, dir), /took it out/, 'also when only some findings have text');
    });
  });

  test(`${name}: pages takes an ignored project out of an older health file, and out of its totals`, () => {
    withRepo((dir) => {
      writeOldHealth(hook, dir);
      writeFileSync(join(dir, '.gitignore'), 'projects/002-other/\n');
      pages(hook, dir);
      const site = read(dir, SITE);
      assert.deepEqual(site.projects.map((p) => p.id), ['001-tender']);
      assert.deepEqual(site.scanned, { projects: 1, artifacts: 3 });
      assert.deepEqual(site.summary, { HIGH: 2, MEDIUM: 1, LOW: 0, total: 3 });
      assert.equal(site.byType['MISSING-TRACE'], 1);
      assert.ok('VERSION-DRIFT' in site.byType, 'a rule with no findings keeps its 0');
    });
  });

  test(`${name}: pages keeps the global folder in an older health file, unless Git ignores it`, () => {
    // Health checks before May 2026 covered 000-global. The site lists its documents.
    const files = { ...FILES, 'projects/000-global/ARC-000-PRIN-v1.0.md': `# Principles\n\n${control('ARC-000-PRIN-v1.0', 'APPROVED')}` };
    for (const [ignore, ids] of [
      ['', ['000-global', '001-tender', '002-other']],
      ['projects/000-global/\n', ['001-tender', '002-other']],
    ]) {
      withRepo((dir) => {
        writeOldHealth(hook, dir);
        const old = read(dir, SITE);
        const finding = { severity: 'LOW', rule: 'VERSION-DRIFT', file: 'ARC-000-PRIN-v1.0.md', message: WORD, action: WORD };
        old.projects.unshift({ id: '000-global', artifacts: 1, findings: [finding] });
        put(dir, SITE, JSON.stringify(old));
        pages(hook, dir);
        const site = read(dir, SITE);
        assert.deepEqual(site.projects.map((p) => p.id), ids, ignore);
        assert.equal(site.summary.LOW, ids.includes('000-global') ? 1 : 0, ignore);
        assert.ok(!JSON.stringify(site).includes(WORD), ignore);
      }, { ignore, files });
    }
  });

  test(`${name}: pages drops a project deleted since the last health check, and doesn't call it document text`, () => {
    withRepo((dir) => {
      health(hook, dir);
      rmSync(join(dir, 'projects/002-other'), { recursive: true });
      assert.match(pages(hook, dir), /> - `docs\/health\.json`(?!.*took it out)/);
      const site = read(dir, SITE);
      assert.deepEqual(site.projects.map((p) => p.id), ['001-tender']);
      assert.equal(site.summary.total, 3);
    });
  });

  test(`${name}: a project with a supplier's files and no documents yet is the same to both`, () => {
    withRepo((dir) => {
      health(hook, dir);
      const site = read(dir, SITE);
      assert.deepEqual(rulesOf(site, '003-new'), ['STALE-EXT']);
      pages(hook, dir);
      assert.deepEqual(read(dir, SITE), site);
    }, { files: { ...FILES, 'projects/003-new/external/rfi.docx': 'x' } });
  });

  test(`${name}: pages leaves alone what /arckit:health wrote, and makes no health file of its own`, () => {
    withRepo((dir) => {
      health(hook, dir);
      const written = readFileSync(join(dir, SITE), 'utf8');
      assert.match(pages(hook, dir), /> - `docs\/health\.json`(?!.*took it out)/);
      assert.equal(readFileSync(join(dir, SITE), 'utf8'), written);

      rmSync(join(dir, SITE));
      assert.ok(!pages(hook, dir).includes('docs/health.json'));
      assert.ok(!existsSync(join(dir, SITE)));
    });
  });

  test(`${name}: pages says so when it can't read the file, which may hold text`, () => {
    withRepo((dir) => {
      writeOldHealth(hook, dir);
      const old = readFileSync(join(dir, SITE), 'utf8');
      const without = (change) => { const report = JSON.parse(old); change(report); return JSON.stringify(report); };
      for (const other of [
        `<<<<<<< HEAD\n${old}\n=======\n${old}\n>>>>>>> main\n`, // a merge left unfinished
        without((r) => delete r.projects[1].findings), without((r) => delete r.byType), without((r) => { r.projects[1] = null; }),
        '{"status":"up"}', 'null', '',
      ]) {
        writeFileSync(join(dir, SITE), other);
        assert.match(pages(hook, dir), /> - \*\*Delete `docs\/health\.json` before you publish docs\/\*\*.*: ArcKit can't read it as a health report\./, other);
        assert.equal(readFileSync(join(dir, SITE), 'utf8'), other, 'the file is left as it is');
      }
    });
  });

  test(`${name}: pages says so when it can't cut the file down`, () => {
    withRepo((dir) => {
      writeOldHealth(hook, dir);
      const elsewhere = join(dir, 'kept.json');
      const old = readFileSync(join(dir, SITE), 'utf8');
      writeFileSync(elsewhere, old);
      rmSync(join(dir, SITE));
      symlinkSync(elsewhere, join(dir, SITE));
      assert.match(pages(hook, dir), /> - \*\*Delete `docs\/health\.json` before you publish docs\/\*\*.*: docs\/health\.json is a symbolic link\./);
      assert.equal(readFileSync(elsewhere, 'utf8'), old, 'the file past the link is unchanged');

      // With nothing to take out, there is nothing to warn about.
      rmSync(join(dir, SITE));
      writeFileSync(join(dir, SITE), old);
      pages(hook, dir);
      writeFileSync(elsewhere, readFileSync(join(dir, SITE)));
      rmSync(join(dir, SITE));
      symlinkSync(elsewhere, join(dir, SITE));
      assert.match(pages(hook, dir), /> - `docs\/health\.json`/);
    });
  });
}

// Formats with no health hook have only the command's text to go by.
test('the command describes docs/health.json as the hook writes it', () => {
  const text = readFileSync(join(CLAUDE_ROOT, 'commands/health.md'), 'utf8');
  const samples = [...text.matchAll(/```json\n([\s\S]*?)\n```/g)].map(([, json]) => JSON.parse(json));
  assert.equal(samples.length, 1);
  withRepo((dir) => {
    health(HOOKS.claude, dir);
    const site = read(dir, SITE);
    const shape = ({ byType, projects: [project], ...rest }) => [
      Object.keys(rest), Object.keys(byType).sort(), Object.keys(project), Object.keys(project.findings[0]),
    ];
    assert.deepEqual(shape(samples[0]), shape(site));
  });
});
