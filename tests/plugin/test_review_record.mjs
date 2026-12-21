import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, readdirSync, copyFileSync, symlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { readReviewRecord, reviewLines } from '../../plugins/arckit-claude/hooks/review-record.mjs';
import { legacyBlockingConditions } from '../../plugins/arckit-claude/hooks/legacy-review.mjs';
import { extractReviewVerdict } from '../../plugins/arckit-claude/hooks/graph-utils.mjs';
import { runGraphInject as claude } from '../../plugins/arckit-claude/hooks/graph-inject.mjs';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Match installed Codex: tracked hooks plus the core registry, without
// requiring a converter run just to execute plugin tests.
const codexRoot = mkdtempSync(join(tmpdir(), 'arckit-record-codex-'));
const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
mkdirSync(join(codexRoot, 'hooks'));
for (const name of readdirSync(join(repoRoot, 'extensions/arckit-codex/hooks'))) {
  if (name.endsWith('.mjs')) copyFileSync(join(repoRoot, 'extensions/arckit-codex/hooks', name), join(codexRoot, 'hooks', name));
}
symlinkSync(join(repoRoot, 'plugins/arckit-claude/config'), join(codexRoot, 'config'));
const { runGraphInjectHook } = await import(pathToFileURL(join(codexRoot, 'hooks/graph-inject.mjs')).href);
after(() => rmSync(codexRoot, { recursive: true, force: true }));

const codex = data => runGraphInjectHook({ ...data, prompt: data.prompt.replace('/arckit:', '$arckit-') });

const row = (status = 'OPEN', id = 'BLOCKING-01', kind = 'BLOCKING', wording = 'Define DR', evidence = '-') =>
  `| ${id} | ${kind} | ${wording} | ${status} | ${evidence} |`;
const conditions = (rows = row()) => `**Conditions Recorded**: LISTED\n\n| ID | Kind | Condition | Status | Evidence |\n|---|---|---|---|---|\n${rows}`;
const verification = (target = 'ARC-001-HLDR-v1.0', rows = '| BLOCKING-01 | Define DR | MET | DLD section 7 |') =>
  `### 2.4 HLD Condition Verification\n\n**HLD review checked**: ${target}\n\n${target === 'NONE' ? '' : '| ID | Condition | Result | Evidence |\n|---|---|---|---|\n'+rows}`;
const review = ({ verdict = 'APPROVED WITH CONDITIONS', body = conditions(), type = 'HLDR', check = verification('NONE'), lifecycle = 'DRAFT', version = '1.0' } = {}) =>
  `# Design review\n\n## Document Control\n\n| Field | Value |\n|---|---|\n| **Document ID** | ARC-001-${type}-v${version} |\n| **Status** | ${lifecycle} |\n\n## 1. Executive Summary\n\n### 1.1 Overall Assessment\n\n**Review Record**: 1\n\n**Review Verdict**: ${verdict}\n\n### 1.4 Conditions for Approval\n\n${body}\n\n### 1.5 Recommendation\n\n- [ ] **REJECTED**: Significant rework\n\n${type === 'DLDR' ? check : ''}\n\n### 12.1 Final Decision\n\n**Decision**: ${verdict}\n\n- [x] Vendor addresses blocking issues\n`;
function withHealth(hook, files, fn) {
  const root = mkdtempSync(join(tmpdir(), 'arckit-review-record-'));
  try {
    for (const [name, content] of Object.entries(files)) {
      const path = join(root, 'projects', '001-fixture', name);
      mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, content);
    }
    hook({ prompt: '/arckit:health', cwd: root });
    const report = JSON.parse(readFileSync(join(root, '.arckit', 'memory', 'health', 'report.json'), 'utf8'));
    const found = report.projects[0].findings.filter(f => f.rule === 'UNRESOLVED-COND');
    fn(found, root);
  } finally { rmSync(root, { recursive: true, force: true }); }
}
// A manual check names its reasons, and lists the review's own open blocking
// conditions only when `open` says it should: a check of a DLD review's
// verification doesn't hide them.
function manual(found, file, open) {
  const f = found.find(f => !file || f.file === file);
  assert.ok(f, `expected manual check for ${file || 'review'}`);
  assert.match(f.message, /^Review needs a manual check:/);
  if (open) assert.match(f.message, open);
  else assert.doesNotMatch(f.message, /Unresolved conditions:/);
  return f;
}
const openDr = /\n  Unresolved conditions: 1\n  Conditions:\n    - BLOCKING-01: Define DR$/;

for (const [runtime, hook] of [['Claude', claude], ['Codex', codex]]) {
  for (const status of ['OPEN', 'NOT MET', 'CONTRADICTED', 'MET']) {
    test(`${runtime}: ${status} records the blocking condition state`, () => {
      const body = conditions(row(status, 'BLOCKING-01', 'BLOCKING', 'Define DR', status === 'MET' ? 'Section 7' : '-'));
      withHealth(hook, {'ARC-001-HLDR-v1.0.md': review({body})}, found => {
        assert.equal(found.length, status === 'MET' ? 0 : 1);
        if (found.length) assert.match(found[0].message, /Unresolved conditions: 1\n[\s\S]*BLOCKING-01: Define DR/);
      });
    });
  }
  test(`${runtime}: advice and obligation/evidence wording do not set completion`, () => {
    const body = conditions(row('OPEN', 'BLOCKING-01', 'BLOCKING', 'Show that targets are met', 'Resolved by Friday')+'\n'+row('OPEN','ADVISORY-01','ADVISORY','Update diagrams'));
    withHealth(hook, {'ARC-001-HLDR-v1.0.md':review({body})}, found => {
      assert.equal(found.length,1); assert.match(found[0].message,/BLOCKING-01: Show that targets are met/);
      assert.doesNotMatch(found[0].message,/ADVISORY-01|Resolved by Friday/);
    });
  });
  test(`${runtime}: explicit NONE differs from absent and unfilled records`, () => {
    for(const verdict of ['APPROVED','REJECTED','PENDING','NEEDS HLD RE-REVIEW']) {
      withHealth(hook, {'ARC-001-HLDR-v1.0.md':review({verdict,body:'**Conditions Recorded**: NONE'})}, found => assert.deepEqual(found,[]));
    }
    for(const body of ['', '**Conditions Recorded**: LISTED\n\n| ID | Kind | Condition | Status | Evidence |\n|---|---|---|---|---|','**Conditions Recorded**: NONE\n\n'+row()]) {
      withHealth(hook, {'ARC-001-HLDR-v1.0.md':review({verdict:'APPROVED',body})}, found=>manual(found));
    }
    withHealth(hook, {'ARC-001-HLDR-v1.0.md':review({body:'**Conditions Recorded**: NONE'})}, found=>manual(found));
  });
  test(`${runtime}: an unfinished successor names earlier obligations, even if SUPERSEDED`, () => {
    for(const lifecycle of ['APPROVED','SUPERSEDED']) {
      withHealth(hook, {
        'vendors/acme/ARC-001-HLDR-v1.0.md':review({lifecycle}),
        'vendors/acme/reviews/ARC-001-HLDR-v1.1.md':readFileSync(new URL('../../plugins/arckit-claude/templates/hld-review-template.md',import.meta.url),'utf8'),
      }, found => {
        assert.equal(found.length,1);
        assert.match(manual(found,'vendors/acme/reviews/ARC-001-HLDR-v1.1.md').message,/Earlier review versions[\s\S]*vendors\/acme\/ARC-001-HLDR-v1\.0\.md/);
      });
    }
  });
  test(`${runtime}: completed replacements and explicit retirement do not revive older approvals`, () => {
    for(const verdict of ['APPROVED','REJECTED','NEEDS HLD RE-REVIEW']) {
      withHealth(hook, {
        'ARC-001-HLDR-v1.0.md':review(),
        'ARC-001-HLDR-v1.1.md':review({version:'1.1',verdict,body:'**Conditions Recorded**: NONE'}),
      },found=>assert.deepEqual(found,[]));
    }
    for(const lifecycle of ['ARCHIVED','SUPERSEDED']) {
      withHealth(hook, {'ARC-001-HLDR-v1.0.md':review(),'ARC-001-HLDR-v1.1.md':review({version:'1.1',lifecycle})},found=>assert.deepEqual(found,[]));
    }
  });
  test(`${runtime}: a PENDING re-review keeps the earlier version's open conditions`, () => {
    for(const lifecycle of ['DRAFT','SUPERSEDED']) {
      withHealth(hook, {
        'ARC-001-HLDR-v1.0.md':review({lifecycle}),
        'ARC-001-HLDR-v1.1.md':review({version:'1.1',verdict:'PENDING',body:'**Conditions Recorded**: NONE'}),
      },found=>{
        assert.equal(found.length,1);
        assert.equal(found[0].file,'ARC-001-HLDR-v1.1.md');
        assert.match(found[0].message,/^Verdict: PENDING, so ARC-001-HLDR-v1\.0\.md \(APPROVED WITH CONDITIONS\) still applies\n[\s\S]*BLOCKING-01: Define DR/);
      });
    }
    withHealth(hook, {
      'ARC-001-HLDR-v1.0.md':'# Review\n\n**Status**: APPROVED WITH CONDITIONS\n\n### 1.4 Conditions for Approval\n\n1. [BLOCKING-01]: Define DR\n',
      'ARC-001-HLDR-v1.1.md':review({version:'1.1',verdict:'PENDING',body:'**Conditions Recorded**: NONE'}),
    },found=>assert.match(manual(found).message,/This version is PENDING, so ARC-001-HLDR-v1\.0\.md still applies/));
  });
  test(`${runtime}: a run of PENDING re-reviews keeps the last completed version's open conditions`, () => {
    withHealth(hook, {
      'ARC-001-HLDR-v1.0.md':review(),
      'ARC-001-HLDR-v1.1.md':review({version:'1.1',verdict:'PENDING',body:'**Conditions Recorded**: NONE'}),
      'ARC-001-HLDR-v1.2.md':review({version:'1.2',verdict:'PENDING',body:'**Conditions Recorded**: NONE'}),
    },found=>{
      assert.equal(found.length,1);
      assert.equal(found[0].file,'ARC-001-HLDR-v1.2.md');
      assert.match(found[0].message,/^Verdict: PENDING, so ARC-001-HLDR-v1\.0\.md \(APPROVED WITH CONDITIONS\) still applies\n[\s\S]*BLOCKING-01: Define DR/);
    });
    withHealth(hook, {
      'ARC-001-HLDR-v1.0.md':review(),
      'ARC-001-HLDR-v1.1.md':review({version:'1.1',verdict:'REJECTED',body:'**Conditions Recorded**: NONE'}),
      'ARC-001-HLDR-v1.2.md':review({version:'1.2',verdict:'PENDING',body:'**Conditions Recorded**: NONE'}),
    },found=>assert.deepEqual(found,[]));
  });
  test(`${runtime}: two files holding the version before a PENDING one need a manual check`, () => {
    for(const [beside,inReviews] of [['MET','OPEN'],['OPEN','MET']]) {
      withHealth(hook, {
        'vendors/a/ARC-001-HLDR-v1.0.md':review({body:conditions(row(beside,'BLOCKING-01','BLOCKING','Define DR',beside==='MET'?'Section 7':'-'))}),
        'vendors/a/reviews/ARC-001-HLDR-v1.0.md':review({body:conditions(row(inReviews,'BLOCKING-01','BLOCKING','Define DR',inReviews==='MET'?'Section 7':'-'))}),
        'vendors/a/reviews/ARC-001-HLDR-v1.1.md':review({version:'1.1',verdict:'PENDING',body:'**Conditions Recorded**: NONE'}),
      },found=>assert.match(manual(found).message,/This version is PENDING, so [\s\S]*More than one file holds that version/));
    }
  });
  test(`${runtime}: a DLD verification row MET with a dash for evidence needs a manual check`, () => {
    withHealth(hook, {
      'vendors/acme/ARC-001-HLDR-v1.0.md':review(),
      'vendors/acme/reviews/ARC-001-DLDR-v1.0.md':review({type:'DLDR',verdict:'APPROVED',body:'**Conditions Recorded**: NONE',check:verification('ARC-001-HLDR-v1.0','| BLOCKING-01 | Define DR | MET | \u2013 |')}),
    },found=>{
      assert.match(manual(found,'vendors/acme/reviews/ARC-001-DLDR-v1.0.md').message,/MET needs recorded evidence/);
      manual(found,'vendors/acme/ARC-001-HLDR-v1.0.md',openDr);
    });
  });
  test(`${runtime}: a PENDING DLD re-review keeps the previous version's verification checks`, () => {
    // v1.0 names an HLD review that doesn't exist, which needs a manual check;
    // starting a PENDING re-review must not clear that.
    const v10 = review({type:'DLDR',verdict:'APPROVED',body:'**Conditions Recorded**: NONE',check:verification('ARC-001-HLDR-v9.0')});
    withHealth(hook,{'ARC-001-DLDR-v1.0.md':v10},found=>assert.match(manual(found,'ARC-001-DLDR-v1.0.md').message,/named HLD review/));
    withHealth(hook,{'ARC-001-DLDR-v1.0.md':v10,'ARC-001-DLDR-v1.1.md':review({type:'DLDR',version:'1.1',verdict:'PENDING',body:'**Conditions Recorded**: NONE'})},found=>
      assert.match(manual(found,'ARC-001-DLDR-v1.1.md').message,/This version is PENDING, so ARC-001-DLDR-v1\.0\.md still applies[\s\S]*named HLD review/));
  });
  test(`${runtime}: a retired copy of the newest version can't hide a live copy`, () => {
    for(const [beside,inReviews] of [['SUPERSEDED','DRAFT'],['DRAFT','SUPERSEDED'],['ARCHIVED','DRAFT']]) {
      withHealth(hook, {
        'vendors/a/ARC-001-HLDR-v1.0.md':review({lifecycle:beside}),
        'vendors/a/reviews/ARC-001-HLDR-v1.0.md':review({lifecycle:inReviews}),
      },found=>assert.match(manual(found).message,/More than one file holds the newest review version/));
    }
  });
  test(`${runtime}: an older review is read with the older verdict reader`, () => {
    const legacy=(verdict,conditions='1. [BLOCKING-01]: Define DR')=>`# Review\n\n**Status**: ${verdict}\n\n### 1.4 Conditions for Approval\n\n${conditions}\n`;
    for(const verdict of ['REJECTED','PENDING','NEEDS RE-REVIEW']) {
      withHealth(hook,{'ARC-001-HLDR-v1.0.md':legacy(verdict)},found=>assert.deepEqual(found,[],verdict));
    }
    // A line counts as "no conditions" only when the whole line says so; a
    // label or a sub-heading above such lines lists nothing either.
    for(const conditions of ['None.','No blocking conditions.','| ID | Condition |\n|---|---|','N/A \u2014 no blocking issues',
      'Advisory (non-blocking):\n\n- Consider caching','- Advisory:\n  - Consider caching',
      'There are no conditions.','(None)',
      '**MUST Address Before Detailed Design**:\n\nNone\n\n**SHOULD Address During Detailed Design**:\n\n1. [ADVISORY-01]: Consider caching',
      '1. [ADVISORY-01]: Name a runbook owner\n2. ADV-02: Add a dashboard','| ID | Condition |\n|---|---|\n| ADVISORY-01 | Consider caching |',
      '#### Advisory\n\n- Consider caching\n\n#### Optional\n\n- Add a dashboard','- **SHOULD Address During Detailed Design**:\n  1. [ADVISORY-01]: Consider caching','**MUST Address Before Detailed Design**:\n\n- None identified.\n- No blocking conditions.\n- Nil','#### Blocking\n\nNone']) {
      withHealth(hook,{'ARC-001-HLDR-v1.0.md':legacy('APPROVED',conditions)},found=>assert.deepEqual(found,[],conditions));
    }
    // An italic "None identified" isn't read as none, so it gets a check by
    // hand: the safe way round.
    for(const conditions of ['- **BLOCKING-01: Define DR**','- **SEC-01**: Pen test before go-live','- *None identified*',
      '**SHOULD Address During Detailed Design**:\n\n1. [ADVISORY-01]: cache\n\nBlocking before DLD:\n\n1. [BLOCKING-01]: Define DR','**Should be resolved before detailed design starts**:\n\n1. Define DR','**SHOULD Address During Detailed Design**:\n\n1. [ADVISORY-01]: Consider caching\n\n**Blocking**:\n\n2. Define DR','- None of the services may store PII outside the UK']) {
      withHealth(hook,{'ARC-001-HLDR-v1.0.md':legacy('APPROVED',conditions)},found=>
        assert.match(manual(found).message,/whose conditions section still lists conditions/,conditions));
    }
    // The older condition reader is main's, moved unchanged, so it keeps
    // main's limits: it reads a bold line with no ID as a label, and a line
    // starting "No conditions" or "N/A" as saying there are none. A review
    // with a Review Record has no such gap.
    for(const conditions of ['- **Define the DR strategy**','No conditions may be waived without the board','N/A for now: define DR before go-live']) {
      withHealth(hook,{'ARC-001-HLDR-v1.0.md':legacy('APPROVED',conditions)},found=>assert.deepEqual(found,[],conditions));
    }
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':'# Review\n\n**Status**: APPROVED\n'},found=>assert.deepEqual(found,[]));
    // An APPROVED that still lists conditions isn't a plain approval.
    for(const verdict of ['APPROVED','APPROVED provided the conditions in 1.4 are met']) {
      withHealth(hook,{'ARC-001-HLDR-v1.0.md':legacy(verdict)},found=>
        assert.match(manual(found).message,/APPROVED in a review written before Review Record 1 whose conditions section still lists conditions/));
    }
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':'# Review\n\n**Review Verdict**: REJECTED\n'},found=>assert.deepEqual(found,[]));
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':legacy('APPROVED WITH CONDITIONS')},found=>
      assert.match(manual(found).message,/APPROVED WITH CONDITIONS in a review written before Review Record 1/));
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':legacy('[APPROVED | REJECTED]')},found=>
      assert.match(manual(found).message,/No readable verdict in a review written before Review Record 1/));
  });
  test(`${runtime}: a DLD review that names an older HLD review says so`, () => {
    withHealth(hook, {
      'vendors/acme/ARC-001-HLDR-v1.0.md':'# Review\n\n**Status**: APPROVED\n',
      'vendors/acme/reviews/ARC-001-DLDR-v1.0.md':review({type:'DLDR',body:'**Conditions Recorded**: NONE',verdict:'APPROVED',check:verification('ARC-001-HLDR-v1.0','')}),
    },found=>assert.match(manual(found,'vendors/acme/reviews/ARC-001-DLDR-v1.0.md').message,
      /The named HLD review vendors\/acme\/ARC-001-HLDR-v1\.0\.md was written before Review Record 1/));
  });
  test(`${runtime}: HLD verification is scoped by vendor, ID and version; DLD conditions stay separate`, () => {
    withHealth(hook, {
      'vendors/acme/ARC-001-HLDR-v1.0.md':review(),
      'vendors/beta/ARC-001-HLDR-v1.0.md':review(),
      'vendors/acme/reviews/ARC-001-DLDR-v1.0.md':review({type:'DLDR',check:verification()}),
    },found => {
      assert.deepEqual(found.map(f=>f.file).sort(), ['vendors/acme/reviews/ARC-001-DLDR-v1.0.md','vendors/beta/ARC-001-HLDR-v1.0.md']);
      for(const f of found) assert.match(f.message,/Unresolved conditions: 1/);
    });
    withHealth(hook, {
      'ARC-001-HLDR-v1.0.md':review(), 'ARC-001-HLDR-v1.1.md':review({version:'1.1'}),
      'ARC-001-DLDR-v1.0.md':review({type:'DLDR',verdict:'APPROVED',body:'**Conditions Recorded**: NONE',check:verification()}),
    },found => {assert.equal(found.length,1);assert.equal(found[0].file,'ARC-001-HLDR-v1.1.md');assert.match(found[0].message,/Unresolved conditions: 1/);});
  });
  test(`${runtime}: negative and conflicting verification overrides the HLD MET record`, () => {
    withHealth(hook, {
      'ARC-001-HLDR-v1.0.md':review({body:conditions(row('MET','BLOCKING-01','BLOCKING','Define DR','Original sign-off'))}),
      'ARC-001-DLDR-v1.0.md':review({type:'DLDR',verdict:'NEEDS HLD RE-REVIEW',body:'**Conditions Recorded**: NONE',check:verification('ARC-001-HLDR-v1.0','| BLOCKING-01 | Define DR | CONTRADICTED | DLD contradicts the design |')}),
      'ARC-001-DLDR-002-v1.0.md':review({type:'DLDR',verdict:'APPROVED',body:'**Conditions Recorded**: NONE',check:verification()}),
    },found => {assert.equal(found.length,1);assert.match(found[0].message,/Unresolved conditions: 1/);});
  });
  test(`${runtime}: only an approved DLD review's MET closes an HLD condition`, () => {
    const dld = (verdict, version = '1.0', rows = '| BLOCKING-01 | Define DR | MET | DLD section 7 |') =>
      review({type:'DLDR',verdict,version,body:'**Conditions Recorded**: NONE',check:verification('ARC-001-HLDR-v1.0',rows)});
    for (const verdict of ['PENDING','REJECTED','NEEDS HLD RE-REVIEW']) {
      withHealth(hook,{'ARC-001-HLDR-v1.0.md':review(),'ARC-001-DLDR-v1.0.md':dld(verdict)},found=>{
        assert.equal(found.length,1,verdict);
        assert.equal(found[0].file,'ARC-001-HLDR-v1.0.md',verdict);
        assert.match(found[0].message,/Unresolved conditions: 1/,verdict);
      });
    }
    // A PENDING re-review is stepped back past to the version that applies.
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':review(),'ARC-001-DLDR-v1.0.md':dld('APPROVED'),
      'ARC-001-DLDR-v1.1.md':dld('PENDING','1.1','| BLOCKING-01 | Define DR | OPEN | - |')},found=>assert.deepEqual(found,[]));
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':review(),'ARC-001-DLDR-v1.0.md':dld('REJECTED'),
      'ARC-001-DLDR-v1.1.md':dld('PENDING','1.1')},found=>{
      assert.equal(found.length,1);assert.equal(found[0].file,'ARC-001-HLDR-v1.0.md');assert.match(found[0].message,/Unresolved conditions: 1/);
    });
    // A rejected DLD review's NOT MET still keeps an HLD condition open.
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':review({body:conditions(row('MET','BLOCKING-01','BLOCKING','Define DR','Section 7'))}),
      'ARC-001-DLDR-v1.0.md':dld('REJECTED','1.0','| BLOCKING-01 | Define DR | NOT MET | DLD omits DR |')},found=>{
      assert.equal(found.length,1);assert.match(found[0].message,/Unresolved conditions: 1/);
    });
  });
  test(`${runtime}: a DLD re-review that can't be read doesn't hide the version before it`, () => {
    const hldMet = review({body:conditions(row('MET','BLOCKING-01','BLOCKING','Define DR','HLD v1.0 section 4'))});
    const notMet = review({type:'DLDR',verdict:'APPROVED',body:'**Conditions Recorded**: NONE',check:verification('ARC-001-HLDR-v1.0','| BLOCKING-01 | Define DR | NOT MET | DLD omits DR runbook |')});
    const template = readFileSync(new URL('../../plugins/arckit-claude/templates/dld-review-template.md', import.meta.url), 'utf8');
    const draft = target => review({type:'DLDR',verdict:'PENDING',version:'1.1',body:'**Conditions Recorded**: NONE',check:verification(target,'')})
      .replace('**Decision**: PENDING','**Decision**: [Copy the exact Review Verdict from section 1.1]');
    for (const [name, v11] of [['the unfilled template', template], ['a draft with its Final Decision unfilled', draft('NONE')]]) {
      withHealth(hook,{'ARC-001-HLDR-v1.0.md':hldMet,'ARC-001-DLDR-v1.0.md':notMet,'ARC-001-DLDR-v1.1.md':v11},found=>{
        assert.match(found.find(f=>f.file==='ARC-001-HLDR-v1.0.md')?.message || '',/^Verdict: APPROVED WITH CONDITIONS\n  Unresolved conditions: 1/,name);
        manual(found,'ARC-001-DLDR-v1.1.md');
      });
    }
    // Nor does a further version above one that can't be read.
    const pendingNone = review({type:'DLDR',verdict:'PENDING',version:'1.2',body:'**Conditions Recorded**: NONE',check:verification('NONE')});
    for (const [name, v12] of [['a PENDING draft', pendingNone], ['a second unfilled template', template]]) {
      withHealth(hook,{'ARC-001-HLDR-v1.0.md':hldMet,'ARC-001-DLDR-v1.0.md':notMet,'ARC-001-DLDR-v1.1.md':template,'ARC-001-DLDR-v1.2.md':v12},found=>{
        assert.match(found.find(f=>f.file==='ARC-001-HLDR-v1.0.md')?.message || '',/^Verdict: APPROVED WITH CONDITIONS\n  Unresolved conditions: 1/,name);
        manual(found,'ARC-001-DLDR-v1.2.md');
      });
    }
    // Nor can an earlier version reached past one close a condition: its MET is held back.
    const metV10 = review({type:'DLDR',verdict:'APPROVED',body:'**Conditions Recorded**: NONE',check:verification('ARC-001-HLDR-v1.0','| BLOCKING-01 | Define DR | MET | DLD section 7 |')});
    for (const [name, files] of [['the unfilled template', {'ARC-001-DLDR-v1.1.md':template}], ['a draft with its Final Decision unfilled', {'ARC-001-DLDR-v1.1.md':draft('NONE')}],
      ['a PENDING draft above the unfilled template', {'ARC-001-DLDR-v1.1.md':template,'ARC-001-DLDR-v1.2.md':pendingNone}]]) {
      withHealth(hook,{'ARC-001-HLDR-v1.0.md':review(),'ARC-001-DLDR-v1.0.md':metV10,...files},found=>{
        assert.match(found.find(f=>f.file==='ARC-001-HLDR-v1.0.md')?.message || '',/^Verdict: APPROVED WITH CONDITIONS\n  Unresolved conditions: 1/,name);
      });
    }
    // One that names the HLD review sends it for a check too, still listing its open condition.
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':hldMet,'ARC-001-DLDR-v1.0.md':notMet,'ARC-001-DLDR-v1.1.md':draft('ARC-001-HLDR-v1.0')},found=>{
      assert.match(manual(found,'ARC-001-HLDR-v1.0.md',openDr).message,/The DLD verification of this review is incomplete or invalid/);
    });
  });
  test(`${runtime}: a finished DLD review, or a version in two files, ends the step back`, () => {
    const hldOpen = review(), hldMet = review({body:conditions(row('MET','BLOCKING-01','BLOCKING','Define DR','HLD v1.0 section 4'))});
    const dld = (version, verdict, result) => review({type:'DLDR',verdict,version,body:'**Conditions Recorded**: NONE',
      check:verification('ARC-001-HLDR-v1.0',`| BLOCKING-01 | Define DR | ${result} | DLD section 7 |`)});
    const pending = version => review({type:'DLDR',verdict:'PENDING',version,body:'**Conditions Recorded**: NONE',check:verification('NONE')});
    // A review written before Review Record 1 is finished: its verification can't be read, and an earlier version's doesn't apply.
    const older = (version, status, result) => `# DLD review\n\n## Document Control\n\n| Field | Value |\n|---|---|\n| **Document ID** | ARC-001-DLDR-v${version} |\n| **Status** | DRAFT |\n\n## 1. Executive Summary\n\n### 1.1 Overall Assessment\n\n**Status**: ${status}\n\n### 2.4 HLD Condition Verification\n\n**HLD review checked**: ARC-001-HLDR-v1.0\n\n| ID | Condition | Result | Evidence |\n|---|---|---|---|\n| BLOCKING-01 | Define DR | ${result} | DR runbook |\n`;
    for (const extra of [{}, {'ARC-001-DLDR-v1.2.md':pending('1.2')}]) {
      withHealth(hook,{'ARC-001-HLDR-v1.0.md':hldOpen,'ARC-001-DLDR-v1.0.md':dld('1.0','APPROVED','MET'),'ARC-001-DLDR-v1.1.md':older('1.1','REJECTED','\u274c NOT MET'),...extra},found=>{
        assert.match(found.find(f=>f.file==='ARC-001-HLDR-v1.0.md')?.message || '',/^Verdict: APPROVED WITH CONDITIONS\n  Unresolved conditions: 1/);
      });
    }
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':hldMet,'ARC-001-DLDR-v1.0.md':dld('1.0','APPROVED','NOT MET'),'ARC-001-DLDR-v1.1.md':older('1.1','APPROVED','\u2705 MET'),
      'ARC-001-DLDR-v1.2.md':pending('1.2')},found=>assert.deepEqual(found.filter(f=>f.file==='ARC-001-HLDR-v1.0.md'),[]));
    // Two files holding a version: the HLD review gets a manual check that lists its own open condition.
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':hldOpen,'ARC-001-DLDR-v1.0.md':dld('1.0','APPROVED','MET'),
      'ARC-001-DLDR-v1.1.md':dld('1.1','APPROVED','NOT MET'),'reviews/ARC-001-DLDR-v1.1.md':dld('1.1','APPROVED','NOT MET'),'ARC-001-DLDR-v1.2.md':pending('1.2')},
    found=>manual(found,'ARC-001-HLDR-v1.0.md',openDr));
    // While a check of the HLD review can't be read, no DLD review's MET closes its conditions.
    const draft = review({type:'DLDR',verdict:'PENDING',version:'1.1',body:'**Conditions Recorded**: NONE',
      check:verification('ARC-001-HLDR-v1.0','| BLOCKING-01 | Define DR | NOT MET | DLD section 7 |')})
      .replace('**Decision**: PENDING','**Decision**: [Copy the exact Review Verdict from section 1.1]');
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':hldOpen,'ARC-001-DLDR-v1.0.md':dld('1.0','APPROVED','MET'),'ARC-001-DLDR-v1.1.md':draft},
      found=>manual(found,'ARC-001-HLDR-v1.0.md',openDr));
  });
  test(`${runtime}: a DLD review's check of the HLD review is kept apart from its own record`, () => {
    // A rejected DLD review needs no check of its verification.
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':'# Review\n\n**Status**: APPROVED\n',
      'ARC-001-DLDR-v1.0.md':review({type:'DLDR',verdict:'REJECTED',body:'**Conditions Recorded**: NONE',check:verification('ARC-001-HLDR-v1.0','| BLOCKING-01 | Define DR | MET | x |')})},
    found=>assert.deepEqual(found,[]));
    // A conditional DLD review whose verification needs a check still lists its own open conditions.
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':review(),
      'ARC-001-DLDR-v1.0.md':review({type:'DLDR',check:verification('ARC-001-HLDR-v1.0','')})},found=>{
      assert.match(manual(found,'ARC-001-DLDR-v1.0.md',openDr).message,/HLD verification omits a blocking condition/);
      manual(found,'ARC-001-HLDR-v1.0.md',openDr);
    });
    // A fault in the DLD review's own conditions doesn't void a valid verification.
    const dld = rows => review({type:'DLDR',body:conditions(row('MET','BLOCKING-01','BLOCKING','Fraud model','TBD')),check:verification('ARC-001-HLDR-v1.0',rows)});
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':review(),'ARC-001-DLDR-v1.0.md':dld('| BLOCKING-01 | Define DR | MET | runbook v2 |')},found=>{
      assert.equal(found.length,1);assert.match(manual(found,'ARC-001-DLDR-v1.0.md').message,/MET needs recorded evidence/);
    });
    withHealth(hook,{'ARC-001-HLDR-v1.0.md':review(),'ARC-001-DLDR-v1.0.md':dld('| BLOCKING-01 | Define DR | OPEN | - |')},found=>{
      assert.equal(found.length,2);
      assert.match(found.find(f=>f.file==='ARC-001-HLDR-v1.0.md').message,/^Verdict: APPROVED WITH CONDITIONS\n  Unresolved conditions: 1/);
    });
  });
  test(`${runtime}: malformed, duplicate and incomplete verification cannot close HLD conditions`, () => {
    for(const rows of [
      '| BLOCKING-01 | Define DR | MET except for pen test | Section 7 |',
      '| BLOCKING-01 | Define DR | MET | Section 7 |\n| BLOCKING-01 | Define DR | OPEN | - |',
      '| OTHER-01 | Other obligation | MET | Section 7 |',
      '',
    ]) withHealth(hook, {
      'ARC-001-HLDR-v1.0.md':review(),
      'ARC-001-DLDR-v1.0.md':review({type:'DLDR',verdict:'APPROVED',body:'**Conditions Recorded**: NONE',check:verification('ARC-001-HLDR-v1.0',rows)}),
    },found => {manual(found,'ARC-001-HLDR-v1.0.md',openDr); manual(found,'ARC-001-DLDR-v1.0.md');});
  });
  test(`${runtime}: no blocking HLD conditions needs no verification rows`, () => {
    withHealth(hook,{
      'ARC-001-HLDR-v1.0.md':review({verdict:'APPROVED',body:'**Conditions Recorded**: NONE'}),
      'ARC-001-DLDR-v1.0.md':review({type:'DLDR',verdict:'APPROVED',body:'**Conditions Recorded**: NONE',check:'### 2.4 HLD Condition Verification\n\n**HLD review checked**: ARC-001-HLDR-v1.0'}),
    },found=>assert.deepEqual(found,[]));
  });
}

for(const [name,change] of [
  ['unsupported version', s=>s.replace('**Review Record**: 1','**Review Record**: 2')],
  ['duplicate version',s=>s+'\n**Review Record**: 1'],
  ['duplicate verdict',s=>s+'\n**Review Verdict**: APPROVED WITH CONDITIONS'],
  ['unfilled verdict',s=>s.replaceAll('APPROVED WITH CONDITIONS','[APPROVED | REJECTED]')],
  ['unknown status',s=>s.replace('| OPEN |','| Resolved, but DR test still to do |')],
  ['unknown Kind',s=>s.replace('| BLOCKING |','| Mandatory |')],
  ['duplicate ID',s=>s.replace(row(),row()+'\n'+row('MET','blocking-001','BLOCKING','Define DR','Section 7'))],
  ['placeholder wording',s=>s.replace('Define DR','[Complete obligation]')],
  ['missing column',s=>s.replace('| Evidence |','| Owner |')],
  ['extra status column',s=>s.replace('| Status | Evidence |','| Status | Outcome | Evidence |')],
  ['truncated row',s=>s.replace(row(),'| BLOCKING-01 | BLOCKING | Define DR | OPEN |')],
  ['no MET evidence',s=>s.replace('| OPEN |','| MET |')],
  ['duplicate disposition',s=>s+'\n**Conditions Recorded**: NONE'],
  ['unparsed bold obligation',s=>s.replace(row(),row()+'\n\n**BLOCKING-02: Specify SLOs**')],
  ['repeated conflicting verdict',s=>s.replace('**Decision**: APPROVED WITH CONDITIONS','**Decision**: REJECTED')],
  ['plain conflicting verdict',s=>s+'\nVerdict: REJECTED'],
  ['checked field after unticked option',s=>s+'\n**Status**: [ ] APPROVED [x] REJECTED'],
  ['checked field before unticked option',s=>s+'\n**Status**: [x] REJECTED | [ ] APPROVED'],
  ['multiple checked options',s=>s+'\n**Status**: [x] APPROVED WITH CONDITIONS | [x] APPROVED WITH CONDITIONS'],
  ['plain final refusal',s=>s.replace('**Decision**: APPROVED WITH CONDITIONS','REJECTED — resubmit')],
  ['empty decision field',s=>s.replace('**Decision**: APPROVED WITH CONDITIONS','**Decision**:')],
  ['checked lowercase refusal',s=>s+'\n- [x] **Rejected**: Significant rework'],
  ['checked conflicting option',s=>s.replace('- [ ] **REJECTED**','- [x] **REJECTED**')],
]) test(`invalid ${name} requires a manual check`,()=>{
  const content=change(review());assert.ok(readReviewRecord(content,'HLDR').errors.length);
  withHealth(claude,{'ARC-001-HLDR-v1.0.md':content},found=>manual(found));
});

test('structured verdict ignores Document Control status and accepts one consistent checked option',()=>{
  const content=review().replace('| **Status** | DRAFT |','- **Status**: APPROVED').replace('- [ ] **REJECTED**: Significant rework','- [x] **APPROVED WITH CONDITIONS**: Resolve blocking issues');
  assert.deepEqual(readReviewRecord(content,'HLDR').errors,[]);
  assert.equal(extractReviewVerdict(content),'APPROVED WITH CONDITIONS');
});
test('Document Control ends at the next heading once its fields have started',()=>{
  assert.equal(extractReviewVerdict('# Review\n\n## Document Control\n\n| Field | Value |\n|---|---|\n| **Status** | DRAFT |\n\n### 1.1 Overall Assessment\n\n- **Status**: REJECTED\n'),'REJECTED');
  assert.equal(extractReviewVerdict('## Document Control\n\n### Details\n\n- **Status**: APPROVED\n\n## 1. Summary\n\n**Status**: REJECTED'),'REJECTED');
  assert.deepEqual(reviewLines('## Document Control\n\n- **Status**: APPROVED\n\n### 1.1 Overall\n\n- **Status**: REJECTED').filter(Boolean),
    ['## Document Control','### 1.1 Overall','- **Status**: REJECTED']);
});
test('a bracketed document ID or citation marker is evidence, a bracketed placeholder is not',()=>{
  const met = evidence => readReviewRecord(review({body:conditions(row('MET','BLOCKING-01','BLOCKING','Define DR',evidence))}),'HLDR').errors;
  for (const evidence of ['[ARC-001-ADR-005]','[PP-C3]','**[ARC-001-DLD-v1.0]**','[ARC-001-ADR-005-v1.1]','[GRSC-Q1-C1]','[WEB-1-C1]',
    '[ARC-001-SECD-MOD-v1.0]','[ARC-001-PRIN-COMP-v1.0]','[ARC-001-SECD-MOD]'])
    assert.deepEqual(met(evidence),[],evidence);
  for (const evidence of ['[TBD]','[Evidence reference]','[DATE]','[e.g. ARC-001-ADR-005]','[TO-DO]','[YYYY-MM-DD]','[REF-NUMBER]','[FINDING-ID]','[TBD-1]','[NOT-MET]','[NO-EVIDENCE]','[ARC-001-ADR-XXX]','[ARC-XXX-ADR-001]','[ARC-001-SECD-XXX]'])
    assert.deepEqual(met(evidence),['Conditions: MET needs recorded evidence for BLOCKING-01'],evidence);
});
test('the older condition reader finds blocking conditions after an advice group, not advice',()=>{
  const legacy = c => `# Review\n\n**Status**: APPROVED\n\n### 1.4 Conditions for Approval\n\n${c}\n`;
  assert.deepEqual(legacyBlockingConditions(legacy('**SHOULD Address During Detailed Design**:\n\n1. [ADVISORY-01]: cache\n\nBlocking before DLD:\n\n1. [BLOCKING-01]: Define DR')).map(c=>c.id),['BLOCKING-01']);
  assert.deepEqual(legacyBlockingConditions(legacy('- **BLOCKING-01: Define the DR strategy**')).map(c=>c.id),['BLOCKING-01']);
  assert.deepEqual(legacyBlockingConditions(legacy('Advisory (non-blocking):\n\n- Consider caching')),[]);
});
test('legacy verdict reader skips bulleted Document Control but retains a verdict immediately after its table',()=>{
  assert.equal(extractReviewVerdict('## Document Control\n\n- **Status**: APPROVED\n\n## 1. Summary\n\n**Status**: REJECTED'),'REJECTED');
  assert.equal(extractReviewVerdict('## Document Control\n\n| Field | Value |\n|---|---|\n| Status | DRAFT |\n\n**Status**: REJECTED'),'REJECTED');
  assert.equal(extractReviewVerdict('## Document Control\n\n| Field | Value |\n|---|---|\n| Review Outcome | REJECTED |'),'REJECTED');
});
test('the start of a comment in a code block hides nothing after it',()=>{
  const list='1. Example:\n\n';
  for(const block of ['```html\n<!-- note\n```','~~~~\n<!-- note\n~~~~~ ','   ```\n<!-- note\n  ```','````\n```\n<!-- note\n````',
    `${list}      \`\`\`\n      <!-- note\n      \`\`\``,`${list}   \`\`\`\n   <!-- note`,'> ```\n> <!-- note','    <!-- note','- a\n  - b\n\n\t\t<!-- note']) {
    assert.equal(extractReviewVerdict(`## 1. Summary\n\n${block}\n\n**Status**: REJECTED`),'REJECTED',block);
  }
  assert.equal(extractReviewVerdict('## 1. Summary\n\n  <!-- note -->\n\n**Status**: REJECTED'),'REJECTED','a comment that ends');
  // What a <pre> in a block of HTML holds is HTML to a browser, so a comment that starts there hides the rest.
  assert.equal(extractReviewVerdict('## 1. Summary\n\n<pre>\n<!-- note\n</pre>\n\n**Status**: REJECTED'),null);
  assert.equal(extractReviewVerdict('## 1. Summary\n\n<pre>\n<!-- note -->\n</pre>\n\n**Status**: REJECTED'),'REJECTED');
  // After the block it is one, wherever the two fences stand, and it can hold code too.
  for(const block of ['```\n<!-- note\n```','~~~\n<!-- note\n~~~~ ',`${list}   \`\`\`\n   <!-- note\n    \`\`\``,`${list}    \`\`\`\n    <!-- note\n   \`\`\``,`${list}   \`\`\`\n   <!-- note\n\t\`\`\``]) {
    assert.equal(extractReviewVerdict(`## 1. Summary\n\n${block}\n\n<!--\n**Status**: REJECTED\n-->\n\n**Status**: APPROVED`),'APPROVED',block);
  }
  assert.equal(extractReviewVerdict('## 1. Summary\n\n```\ncode\n```\n\n<!--\n```\n**Status**: REJECTED\n-->\n\n**Status**: APPROVED'),'APPROVED');
});
test("a comment's marker shown as code hides nothing after it",()=>{
  assert.equal(extractReviewVerdict('## 1. Summary\n\nA note starts with `<!--`.\n\n**Status**: REJECTED\n\nIt ends with `-->`.'),'REJECTED');
  assert.equal(extractReviewVerdict('## 1. Summary\n\n<!-- a note with a ` in it\n\n**Status**: REJECTED\n-->\n\n**Status**: APPROVED'),'APPROVED');
});
test('a comment in a sentence ends with its paragraph, and an example in HTML or in indented code is no verdict',()=>{
  const verdict=body=>extractReviewVerdict(`## 1. Summary\n\n${body}`);
  assert.equal(verdict('A note starts with <!-- here.\n\n**Status**: REJECTED\n\nIt ends with --> there.'),'REJECTED');
  assert.equal(verdict('Our view <!-- was\n**Status**: REJECTED\nand --> is below.\n\n**Status**: APPROVED'),'APPROVED');
  assert.equal(verdict('<!-->\n**Status**: REJECTED'),'REJECTED');
  assert.equal(verdict('<!-- by the board --> **Status**: REJECTED'),'REJECTED');
  for(const example of ['<pre>\n**Status**: REJECTED\n</pre>','<div>\n<pre>\n**Status**: REJECTED\n</pre>\n</div>','<div>\n```\n**Status**: REJECTED\n```\n</div>',
    'Write:\n\n    ```\n    **Status**: REJECTED\n    ```','Write:\n\n    <!--\n    **Status**: REJECTED\n    -->','<details>\n<!-- was\n**Status**: REJECTED\n-->\n</details>']) {
    assert.equal(verdict(`${example}\n\n**Status**: APPROVED`),'APPROVED',example);
  }
  // After an empty line the "-->" is a paragraph's, which a viewer writes as "--&gt;", so the comment hides the rest.
  assert.equal(verdict('<details>\n<!-- was\n\n**Status**: REJECTED\n\n-->\n</details>\n\n**Status**: APPROVED'),null);
  // Not an example: main read these too.
  for(const real of ['    **Status**: REJECTED','<div>\n**Status**: REJECTED\n</div>']) assert.equal(verdict(real),'REJECTED',real);
});
test('record tables support reordered columns, escaped pipes, numeric IDs, CRLF and thematic breaks',()=>{
  const body='**Conditions Recorded**: LISTED\n\n| Status | Condition | Evidence | Kind | ID |\n|---|---|---|---|---|\n| OPEN | Define DR \\| failover | - | BLOCKING | NFR-P-001 |';
  for(const separator of ['---','***','___','* * *','- - -']) {
    const content=review({body}).replace('### 1.5',separator+'\n\n### 1.5').replaceAll('\n','\r\n');
    const parsed=readReviewRecord(content,'HLDR');assert.deepEqual(parsed.errors,[]);assert.equal(parsed.conditions[0].text,'Define DR | failover');
  }
});
test('a line starting with hashes and no space neither starts nor ends the conditions section',()=>{
  const met=row('MET','BLOCKING-01','BLOCKING','Define DR','Section 7');
  for(const note of ['##99.9 uptime is the target','##1.5 hours RTO is acceptable','##... and the vendor must also','##TODO confirm with vendor']) {
    const content=review({body:conditions(met+'\n'+note+'\n'+row('OPEN','BLOCKING-02','BLOCKING','Specify SLOs'))});
    assert.ok(readReviewRecord(content,'HLDR').errors.length,note);
    withHealth(claude,{'ARC-001-HLDR-v1.0.md':content},found=>manual(found));
  }
  assert.ok(readReviewRecord(review().replace('### 1.4','###1.4'),'HLDR').errors.length);
  assert.deepEqual(readReviewRecord(review().replace('### 1.4','###\u00a01.4'),'HLDR').errors,[]);
});
test('fenced and commented examples cannot supply or conflict with record fields',()=>{
  const content=review()+'\n````markdown\n**Review Verdict**: REJECTED\n```\n**Review Record**: 2\n````\n<!-- **Review Verdict**: PENDING -->';
  assert.deepEqual(readReviewRecord(content,'HLDR').errors,[]);
  const onlyCode='```markdown\n'+review()+'\n```';
  assert.ok(readReviewRecord(onlyCode,'HLDR').errors.length);
});

// Every case from #1222 remains visible until explicitly migrated. No regex
// decides that a prose qualification, strike or bold heading proves completion.
const legacyCases=[
  '**DR-01: Define DR** ✅\n\n- RTO 4h\n- RPO 15m',
  '#### BLOCKING-01: Define DR ✅',
  '1. ~~[BLOCKING-01]: Define DR~~ ✅ Resolved in v1.1',
  '1. ~~❌ [BLOCKING-01]: Define DR~~',
  '1. ~~[BLOCKING-01]~~: ~~Define DR~~',
  '1. ~~[BLOCKING-01]: Define DR by March~~ Complete DR runbook by June',
  '| Requirement | Condition | Status |\n|---|---|---|\n| NFR-P-001 | Define DR | OPEN |',
  '1. **BLOCKING-01** — Define DR',
  '- **NFR-SEC-001: Security**:\n  - Encrypt the backups',
  'The following blocking conditions apply (non-blocking advisories are in 11.2):\n\n1. [BLOCKING-01]: Define DR',
  '1. [BLOCKING-01]: Define DR\n\n### Condition Tracking (last updated 2026-12-01)\n\n| ID | Status |\n|---|---|\n| BLOCKING-01 | Resolved |',
  ...['Met, except for the DR test','Resolved, but DR test still to do','Resolved; DR test remaining','Addressed — follow-up action required','Met — subject to pen test','Resolved, needs re-test',
    'Met (subject to annual review)','Resolved — no items still to do','Resolved — user needs including accessibility','Resolved — follow-up action: none','Resolved — remaining risks accepted','Resolved — remaining actions closed','Resolved — remaining items will be completed in v2']
    .map(status=>`| ID | Condition | Status |\n|---|---|---|\n| BLOCKING-01 | Define DR | ${status} |`),
];
for(const [i,body] of legacyCases.entries()) test(`legacy #1222 case ${i+1} is explicitly reported for manual checking`,()=>{
  const content='# Review\n\n**Status**: APPROVED WITH CONDITIONS\n\n### 1.4 Conditions for Approval\n\n'+body;
  withHealth(claude,{'ARC-001-HLDR-v1.0.md':content},found=>manual(found));
});
// The older reader settles these verdict lines as it did before #1222: an older
// review is checked by hand only when its verdict is conditional or unreadable.
for(const verdict of ['Re-review: APPROVED WITH CONDITIONS','Re-review: required (v1.0 was APPROVED WITH CONDITIONS)','Needs re-review:','Pending sign-off — APPROVED WITH CONDITIONS','REJECTED — APPROVED WITH CONDITIONS was considered but declined','REJECTED — APPROVED WITH CONDITIONS lapsed after 90 days','REJECTED — the board approved the budget','REJECTED (conditions outstanding)']) test(`legacy verdict ${verdict} is read as the older reader reads it`,()=>{
  withHealth(claude,{'ARC-001-HLDR-v1.0.md':'**Status**: '+verdict+'\n\n### 1.4 Conditions for Approval\n\n1. [BLOCKING-01]: Define DR'},found=>assert.deepEqual(found,[]));
});

for(const kind of ['hld','dld']) test(`the filled ${kind.toUpperCase()} template is a readable record and retains override precedence`,()=>{
  const template=readFileSync(new URL(`../../plugins/arckit-claude/templates/${kind}-review-template.md`,import.meta.url),'utf8');
  let content=template.replace(/\*\*Review Verdict\*\*: .*$/m,'**Review Verdict**: APPROVED WITH CONDITIONS')
    .replace('**Conditions Recorded**: [LISTED | NONE]','**Conditions Recorded**: LISTED')
    .replace('[Complete obligation]','Define DR').replace('[Advisory improvement, if any]','Update diagrams')
    .replace('**Decision**: [Copy the exact Review Verdict from section 1.1]','**Decision**: APPROVED WITH CONDITIONS');
  if(kind==='dld') content=content.replace(/\*\*HLD review checked\*\*: [\s\S]*?(?=\n---)/,'**HLD review checked**: NONE\n');
  assert.deepEqual(readReviewRecord(content,kind==='hld'?'HLDR':'DLDR').errors,[]);
  const command=readFileSync(new URL(`../../plugins/arckit-claude/commands/${kind}-review.md`,import.meta.url),'utf8');
  const custom=command.indexOf(`.arckit/templates-custom/${kind}-review-template.md`);
  const local=command.indexOf(`.arckit/templates/${kind}-review-template.md`);
  const bundled=command.indexOf(`\u0024{CLAUDE_PLUGIN_ROOT}/templates/${kind}-review-template.md`);
  assert.ok(custom>=0 && custom<local && local<bundled);
  assert.match(command,/preserve the user's template/);
});
test('two copies of the newest version cannot silently choose the MET copy',()=>{
  withHealth(claude,{
    'vendors/acme/ARC-001-HLDR-v1.0.md':review({body:conditions(row('MET','BLOCKING-01','BLOCKING','Define DR','Section 7'))}),
    'vendors/acme/reviews/ARC-001-HLDR-v1.0.md':review(),
  },found=>assert.match(manual(found).message,/More than one file holds the newest review version/));
});
test('version ordering is numeric and zero-padded condition IDs match verification',()=>{
  withHealth(claude,{
    'ARC-001-HLDR-v1.9.md':review(),
    'ARC-001-HLDR-v1.10.md':review({version:'1.10'}),
    'ARC-001-DLDR-v1.0.md':review({type:'DLDR',verdict:'APPROVED',body:'**Conditions Recorded**: NONE',check:verification('ARC-001-HLDR-v1.10','| blocking-001 | Define DR | MET | Section 7 |')}),
  },found=>assert.deepEqual(found,[]));
});

test('a verdict-like line outside 1.1, the Recommendation and the Final Decision is not a repeated verdict',()=>{
  for(const line of ['**Status**: ✅ Compliant','Outcome: the vendor agreed','- [x] Approved by CAB on 3 Dec','| Decision | Use Postgres |']) {
    const content=review().replace('### 1.5 Recommendation','## 3. Principles\n\n'+line+'\n\n### 1.5 Recommendation');
    assert.deepEqual(readReviewRecord(content,'HLDR').errors,[],line);
  }
  assert.ok(readReviewRecord(review().replace('**Decision**: APPROVED WITH CONDITIONS','**Decision**: REJECTED'),'HLDR').errors.length);
  assert.ok(readReviewRecord(review().replace('- [ ] **REJECTED**','- [x] **REJECTED**'),'HLDR').errors.length);
});
test('a thematic break between condition rows needs a manual check',()=>{
  for(const separator of ['---','***','___','* * *']) {
    const content=review({body:conditions(row('MET','BLOCKING-01','BLOCKING','Define DR','Section 7')+'\n\n'+separator+'\n\n'+row('OPEN','BLOCKING-02','BLOCKING','Pen test'))});
    assert.match(readReviewRecord(content,'HLDR').errors.join(),/content after a thematic break/,separator);
    withHealth(claude,{'ARC-001-HLDR-v1.0.md':content},found=>manual(found));
  }
});
test('MET with no real evidence needs a manual check',()=>{
  for(const evidence of ['TBD','TBC','N/A','None','pending','To be confirmed','?','**TBD**','No','No evidence','Not yet','None yet','Not provided','In progress','Outstanding','Pending sign-off','Not yet \u2013 due Q1','\u2013','\u2212','*TBD*','_TBD_','Not applicable','n.a.','(none)','...','\u2026','Awaiting sign-off']) {
    const content=review({body:conditions(row('MET','BLOCKING-01','BLOCKING','Define DR',evidence))});
    assert.match(readReviewRecord(content,'HLDR').errors.join(),/MET needs recorded evidence/,evidence);
  }
  for(const evidence of ['DR plan v2, section 4','No critical findings in pen test report v2, section 4','Nothing stored outside the UK: data map v3','Pen test closed 3 Dec']) {
    assert.deepEqual(readReviewRecord(review({body:conditions(row('MET','BLOCKING-01','BLOCKING','Define DR',evidence))}),'HLDR').errors,[],evidence);
  }
});
test('/arckit:analyze reads an older review that has a Review Verdict line, and falls back when a record is invalid',()=>{
  assert.equal(extractReviewVerdict('# Review\n\n**Review Verdict**: APPROVED WITH CONDITIONS\n'),'APPROVED WITH CONDITIONS');
  assert.equal(extractReviewVerdict('# Review\n\n**Review Verdict**: REJECTED\n'),'REJECTED');
  assert.equal(extractReviewVerdict(review({body:conditions(row('MET','BLOCKING-01','BLOCKING','Define DR','TBD'))})),'APPROVED WITH CONDITIONS');
  assert.equal(extractReviewVerdict(review({verdict:'REJECTED',body:'**Conditions Recorded**: NONE'})),'REJECTED');
});
