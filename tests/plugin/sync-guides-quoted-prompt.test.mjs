#!/usr/bin/env node
/**
 * The Pages hook runs only for a real Pages prompt (#1269, item 1, and #1277).
 *
 * sync-guides.mjs used to treat any prompt containing the command's
 * description line or its heading as a Pages run. A review report quoting both
 * rebuilt the site in that session's repository and copied the guides over
 * its own, and so did a question with the whole command pasted below it. Now
 * both hooks act only on a prompt that starts with the command or with its
 * expanded body, after any tags around it.
 *
 * The Codex hook runs from a temporary plugin root, as in
 * sync-guides-codex-parity.test.mjs. Directory junctions stand in for
 * symlinks, so the suite also runs on Windows without admin rights.
 */

import {
  mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync,
  readdirSync, copyFileSync, symlinkSync, realpathSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import test, { after } from 'node:test';

const REPO = resolve(import.meta.dirname, '../..');
const CLAUDE_ROOT = join(REPO, 'plugins/arckit-claude');
const CODEX_HOOKS = join(REPO, 'extensions/arckit-codex/hooks');
const COMMAND_FILE = readFileSync(join(CLAUDE_ROOT, 'commands/pages.md'), 'utf8');
const COMMAND_BODY = COMMAND_FILE.replace('$ARGUMENTS', '');

const codexRoot = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-codex-root-')));
mkdirSync(join(codexRoot, 'hooks'));
for (const f of readdirSync(CODEX_HOOKS)) {
  if (f.endsWith('.mjs')) copyFileSync(join(CODEX_HOOKS, f), join(codexRoot, 'hooks', f));
}
mkdirSync(join(codexRoot, 'docs'));
symlinkSync(join(CLAUDE_ROOT, 'config'), join(codexRoot, 'config'), 'junction');
symlinkSync(join(CLAUDE_ROOT, 'docs/guides'), join(codexRoot, 'docs/guides'), 'junction');
symlinkSync(join(CLAUDE_ROOT, 'templates'), join(codexRoot, 'templates'), 'junction');
after(() => rmSync(codexRoot, { recursive: true, force: true }));

const HOOKS = {
  claude: { script: join(CLAUDE_ROOT, 'hooks/sync-guides.mjs'), env: { CLAUDE_PLUGIN_ROOT: CLAUDE_ROOT }, command: '/arckit:pages' },
  codex: { script: join(codexRoot, 'hooks/sync-guides.mjs'), env: { CODEX_PLUGIN_ROOT: codexRoot }, command: '$arckit-pages' },
};

// The body as a run passes it: without its frontmatter, and with the options filled in.
const expanded = (options = '') => COMMAND_FILE.replace(/^---\n[\s\S]*?\n---\n/, '').replace('$ARGUMENTS', options);
const eachLine = (prefix, text) => text.split('\n').map((line) => prefix + line).join('\n');

const REAL_RUNS = {
  'the expanded body': expanded(),
  'the expanded body with options': expanded('LLMS=true'),
  'the expanded body after command tags': `<command-message>arckit:pages is running</command-message>\n<command-name>/arckit:pages</command-name>\n<command-args></command-args>\n${expanded()}`,
  'the expanded body inside a skill tag': `<skill name="arckit:pages">\n${expanded()}\n</skill>`,
  'the expanded file with Windows line ends': COMMAND_BODY.replaceAll('\n', '\r\n'),
  'the expanded file with its description in quotes': COMMAND_BODY.replace(/^description: (.*)$/m, 'description: "$1"'),
};

// Each has the command's whole text in it, and none is a Pages run (#1277).
const QUOTING_PROMPTS = {
  'a question above the command file': `What does this command do?\n\n${COMMAND_FILE}`,
  'a question above the expanded body': `Why did Claude get this?\n\n${expanded('LLMS=true')}`,
  'a question above the file in a code block': `What does this command do?\n\n\`\`\`markdown\n${COMMAND_FILE}\`\`\``,
  'a question above the file quoted with >': `What does this command do?\n\n${eachLine('> ', COMMAND_FILE)}`,
  'a diff of the file': `Review this:\n\ndiff --git a/pages.md b/pages.md\n@@ -0,0 +1,99 @@\n${eachLine('+', COMMAND_FILE)}`,
  'the command file above a question': `${COMMAND_FILE}\n\nWhat does this command do?`,
};

const QUOTING_REPORT = `Review of the Pages changes.

The command file starts with:

> description: Generate documentation site with governance dashboard, document viewer, and Mermaid diagram support
>
> # ArcKit: Documentation Site Generator

Nothing in this report asks for a rebuild.`;

function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
}

function withRepo(fn) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'arckit-pages-prompt-')));
  try {
    git(dir, 'init', '-q');
    git(dir, 'config', 'user.email', 'test@example.invalid');
    git(dir, 'config', 'user.name', 'test');
    mkdirSync(join(dir, 'projects/001-demo'), { recursive: true });
    writeFileSync(join(dir, 'projects/001-demo/ARC-001-REQ-v1.0.md'), '# Requirements\n');
    git(dir, 'add', '-A');
    git(dir, 'commit', '-qm', 'init');
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function runHook(hook, dir, prompt) {
  const env = { ...process.env };
  delete env.CLAUDE_PLUGIN_ROOT;
  delete env.CODEX_PLUGIN_ROOT;
  Object.assign(env, hook.env);
  const r = spawnSync('node', [hook.script], {
    cwd: dir,
    input: JSON.stringify({ prompt, cwd: dir }),
    encoding: 'utf8',
    env,
    timeout: 60000,
  });
  assert.equal(r.status, 0, `hook failed: ${r.stderr}`);
  return r.stdout;
}

/** Give the repository a site of its own; returns a function that reads every file in it. */
function withSite(dir) {
  mkdirSync(join(dir, 'docs/guides'), { recursive: true });
  for (const file of ['index.html', 'manifest.json', 'llms.txt', 'guides/requirements.md']) {
    writeFileSync(join(dir, 'docs', file), `my own ${file}`);
  }
  return () => readdirSync(join(dir, 'docs'), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.name}: ${readFileSync(join(entry.parentPath ?? entry.path, entry.name), 'utf8')}`)
    .sort();
}

for (const [name, hook] of Object.entries(HOOKS)) {
  test(`${name}: a prompt that only quotes the description and heading does nothing`, () => {
    withRepo((dir) => {
      assert.equal(runHook(hook, dir, QUOTING_REPORT), '');
      assert.equal(existsSync(join(dir, 'docs')), false, 'docs/ must not be written');
    });
  });

  for (const [what, prompt] of Object.entries(QUOTING_PROMPTS)) {
    test(`${name}: ${what} leaves the site as it was`, () => {
      withRepo((dir) => {
        const site = withSite(dir);
        const before = site();
        assert.equal(runHook(hook, dir, prompt), '');
        assert.deepEqual(site(), before);
      });
    });
  }

  for (const [what, prompt] of Object.entries(REAL_RUNS)) {
    test(`${name}: ${what} still builds the site`, () => {
      withRepo((dir) => {
        runHook(hook, dir, prompt);
        assert.ok(existsSync(join(dir, 'docs/manifest.json')));
        // The body names the option, so only its User Request line may turn it on.
        assert.equal(existsSync(join(dir, 'docs/llms.txt')), what.endsWith('with options'));
      });
    });
  }

  test(`${name}: the raw ${hook.command} prompt still builds the site`, () => {
    withRepo((dir) => {
      runHook(hook, dir, hook.command);
      assert.ok(existsSync(join(dir, 'docs/manifest.json')));
    });
  });

  test(`${name}: the expanded command body with its User Request line still builds the site`, () => {
    withRepo((dir) => {
      runHook(hook, dir, COMMAND_BODY);
      assert.ok(existsSync(join(dir, 'docs/manifest.json')));
    });
  });
}
