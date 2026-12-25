/**
 * ArcKit Hook Utilities — Shared module for all hooks
 *
 * Extracts common file-system helpers, repo discovery, doc-type parsing,
 * metadata extraction, and stdin/JSON parsing so each hook can import
 * them instead of copy-pasting ~80 lines of identical code.
 *
 * Issue #98: "Reusable utilities could be extracted into a shared
 * hook-utils.mjs module as the hook count grows."
 */

import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, statSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { DOC_TYPES } from '../config/doc-types.mjs';

// ── File System ──

export function isDir(p) {
  try { return statSync(p).isDirectory(); } catch { return false; }
}

export function isFile(p) {
  try { return statSync(p).isFile(); } catch { return false; }
}

export function readText(p) {
  try { return readFileSync(p, 'utf8'); } catch { return null; }
}

export function listDir(p) {
  try { return readdirSync(p).sort(); } catch { return []; }
}

const MAX_WALK_DEPTH = 16;
const MAX_WALK_ENTRIES = 2000;

function walkEntries(rootDir, onDirectory, onFile) {
  // The root itself may be a symlink (a project's external/ pointing at a
  // shared folder); follow it. Entries below it are not followed.
  let rootStat;
  try { rootStat = statSync(rootDir); } catch { return; }
  if (!rootStat.isDirectory()) return;

  const visited = new Set();
  let entries = 0;

  function walk(dir, parts, depth, stat) {
    const identity = `${stat.dev}:${stat.ino}`;
    if (visited.has(identity)) return;
    visited.add(identity);
    onDirectory(dir);

    for (const entry of listDir(dir)) {
      if (entries >= MAX_WALK_ENTRIES) break;
      entries++;

      const fullPath = join(dir, entry);
      let entryStat;
      try { entryStat = lstatSync(fullPath); } catch { continue; }
      if (entryStat.isSymbolicLink()) continue;

      const nextParts = [...parts, entry];
      if (entryStat.isDirectory() && depth < MAX_WALK_DEPTH) {
        walk(fullPath, nextParts, depth + 1, entryStat);
      } else if (entryStat.isFile()) {
        onFile(entry, fullPath, nextParts);
      }
    }
  }

  walk(rootDir, [], 0, rootStat);
}

export function listFilesRecursive(rootDir) {
  const files = [];
  walkEntries(rootDir, () => {}, (name, path, parts) => {
    files.push({ name, path, relativePath: parts.join('/') });
  });
  return files;
}

export function listDirsRecursive(rootDir) {
  const dirs = [];
  walkEntries(rootDir, dir => dirs.push(dir), () => {});
  return dirs;
}

export function mtimeMs(p) {
  try { return statSync(p).mtimeMs; } catch { return 0; }
}

// ── Repository Discovery ──

/**
 * The ArcKit repository a session in `cwd` works in, or null: the nearest
 * folder from cwd up whose projects/ holds a numbered project, no higher than
 * the Git checkout cwd is in, so a session in a checkout nested in an ArcKit
 * repository leaves that repository alone (#1248, #1259). Codex gives a hook
 * no folder that the session started in.
 */
export function findRepoRoot(cwd) {
  const here = searchPath(cwd);
  return search(here, checkoutOf(here));
}

// ── The search ──
//
// KEEP IDENTICAL in plugins/arckit-claude/hooks/hook-utils.mjs and
// extensions/arckit-codex/hooks/hook-utils.mjs, from this banner to the END
// marker; tests/plugin/repo-discovery-cases.test.mjs compares them, and runs
// the Gemini hooks' and the scripts' copies over the same layouts.

/**
 * The path that a search from `dir` goes by: `dir` as given, unless a link on
 * it leads into another repository. The folders above the link show nothing of
 * that repository, so the path is then where `dir` really is, as if it had been
 * entered directly (#1275). Links in an ArcKit repository's projects/ are how
 * it shares a project, so there the path stays as given.
 */
export function searchPath(dir) {
  const [given, real] = [resolve(dir), realPath(dir)];
  let [shown, actual] = [arcKitAround(given), arcKitAround(real)];
  if (shown !== null && contains(join(shown, 'projects'), given)) return given;
  // With no ArcKit repository there, the Git checkouts decide.
  if (actual === null) [shown, actual] = [gitRoot(given), gitRoot(real)];
  return actual === null || (shown !== null && samePath(shown, actual)) ? given : real;
}

// The ArcKit repository that the folders named in `dir` show, or null. Not the
// home folder, which holds most folders.
function arcKitAround(dir) {
  const root = search(dir, checkoutOf(dir));
  return root === null || isHome(root) ? null : root;
}

// Whether `p` is `dir` or inside it, going by the folders named in `p`.
function contains(dir, p) {
  for (let current = resolve(p); ; current = dirname(current)) {
    if (samePath(current, dir)) return true;
    if (current === dirname(current)) return false;
  }
}

// The nearest folder with ArcKit projects from `from` up to `limit`, or all
// the way up when there is no limit. People keep clones in ~/projects, so the
// home folder is never the answer for a folder in a Git checkout.
function search(from, limit) {
  for (let dir = resolve(from); ; dir = dirname(dir)) {
    if (isArcKitProjectsDir(join(dir, 'projects'))) return isHome(dir) && gitRoot(from) !== null ? null : dir;
    if (dir === dirname(dir) || (limit !== null && samePath(dir, limit))) return null;
  }
}

// The Git checkout `dir` is in, or null outside Git. One that belongs to an
// ArcKit repository above it counts as part of that repository.
function checkoutOf(dir) {
  const checkout = gitRoot(dir);
  const owner = checkout === null ? null : checkoutOwner(checkout);
  return owner === null ? checkout : checkoutOf(owner);
}

// The nearest folder from `dir` up that is a checkout. A .git in the home
// folder, kept for settings files, doesn't make everything below it one.
function gitRoot(dir) {
  for (let current = resolve(dir); ; current = dirname(current)) {
    if (isCheckout(current) && !isHome(current)) return current;
    if (current === dirname(current)) return null;
  }
}

// A .git folder, or the .git file of a linked worktree or submodule.
function isCheckout(dir) {
  return existsSync(join(dir, '.git'));
}

// A checkout made by `git worktree add`: the Git folder that its .git file
// names holds a commondir file, which a submodule's doesn't.
function isLinkedWorktree(checkout) {
  const gitDir = /^gitdir: (.+)/.exec(readText(join(checkout, '.git')) ?? '')?.[1].trim();
  return Boolean(gitDir) && existsSync(resolve(checkout, gitDir, 'commondir'));
}

const PROJECT_DIR_RE = /^\d{3}(?:-|$)/;

/**
 * The ArcKit repository above a checkout that the checkout is part of, or
 * null. It is part of one when it is the repository's projects/ folder, a
 * numbered project folder in it, or at or below a project's external/ folder.
 * A linked worktree below external/ isn't, nor is a checkout inside it: it is
 * a place to work on a branch, not a project's document (#1274). Names alone
 * can't tell a project kept as a submodule from a client's clone in
 * ~/projects/001-acme, so the repository must pass canOwnCheckouts (#1259).
 */
function checkoutOwner(checkout) {
  const inside = []; // the folders between projects/ and the checkout, highest first
  for (let dir = resolve(checkout); dir !== dirname(dir); dir = dirname(dir)) {
    const root = dirname(dir);
    if (samePath(dir, join(root, 'projects')) && isArcKitProjectsDir(dir)) {
      const [project, folder, ...below] = inside;
      const isPart = !project || (PROJECT_DIR_RE.test(basename(project))
        && (!folder || (samePath(folder, join(project, 'external')) && !below.some(isLinkedWorktree))));
      return isPart && canOwnCheckouts(root) ? root : null;
    }
    // An ArcKit repository comes first, and the checkout isn't in its projects/.
    if (isArcKitProjectsDir(join(dir, 'projects'))) return null;
    inside.unshift(dir);
  }
  return null;
}

// Whether a folder with projects/ is an ArcKit repository rather than a folder
// of clones: it is in Git, or it has projects/000-global, which /arckit:init
// creates, or ArcKit settings. ArcKit's session hooks create .arckit/memory in
// any folder, so that is no sign, and the home folder never counts.
function canOwnCheckouts(dir) {
  if (isHome(dir)) return false;
  return gitRoot(dir) !== null || isDir(join(dir, 'projects', '000-global'))
    || listDir(join(dir, '.arckit')).some((name) => name !== 'memory' && !name.startsWith('.'));
}

function isArcKitProjectsDir(projectsDir) {
  return isDir(projectsDir) && listDir(projectsDir).some((entry) => PROJECT_DIR_RE.test(entry));
}

// Where a path really is: links followed and, on macOS and Windows, letter
// case as on the disk. A path that doesn't exist stays as given.
function realPath(p) {
  try { return realpathSync.native(p); } catch { return resolve(p); }
}

function samePath(a, b) {
  return relative(realPath(a), realPath(b)) === '';
}

// homedir() is empty when HOME is, and throws for a user with no home folder.
function isHome(dir) {
  try { return samePath(dir, homedir() || sep); } catch { return false; }
}

// ── END of the search ──

/**
 * The repository a hook on a written ARC-* file works in: the one whose
 * project folder holds the file when the session is in that repository, so a
 * session in a nested checkout still has its writes into the repository around
 * it recorded, and otherwise the session's own. An ArcKit-shaped tree
 * elsewhere, such as a test fixture, is then left alone (#1259, #1269). The
 * plugin's copy also tries the folder the session started in, which Codex
 * doesn't give a hook.
 */
export function findWriteRoot(filePath, cwd) {
  const here = resolve(cwd);
  const root = findArtefactRoot(resolve(here, filePath), here);
  // Every session is in the home folder, so for one in a checkout that says nothing.
  const isSessions = root !== null && !(isHome(root) && gitRoot(here) !== null)
    && [here, realPath(here)].some((dir) => contains(root, dir));
  return isSessions ? root : findRepoRoot(here);
}

// The repository whose projects/ holds the file, at any depth in a project
// folder, or null: also when the file belongs to something kept in the project
// (see isHeldInside), to a checkout that a folder of clones holds, or to the
// checkout in the project folder that the session started in.
function findArtefactRoot(file, start) {
  for (let project = dirname(file); project !== dirname(project); project = dirname(project)) {
    const projects = dirname(project);
    const root = dirname(projects);
    if (!samePath(projects, join(root, 'projects')) || !isArcKitProjectsDir(projects)) continue;
    if (isArcKitProjectsDir(join(project, 'projects')) || isHeldInside(project, file)) return null;
    const below = foldersBelow(project, file).filter(isCheckout);
    if ([projects, project, ...below].some(isCheckout) && !canOwnCheckouts(root)) return null;
    return below.some((dir) => contains(dir, start)) ? null : root;
  }
  return null;
}

// ── A document's place ──
//
// KEEP IDENTICAL in plugins/arckit-claude/hooks/hook-utils.mjs and
// extensions/arckit-codex/hooks/hook-utils.mjs, from this banner to the END
// marker; tests/plugin/sync-guides-codex-parity.test.mjs compares them.

// Whether a file in a project folder belongs to something kept there that has
// documents of its own: an ArcKit repository, which can be the folder itself
// for a file in its own projects/, or a checkout in external/, such as a supplier's.
function isHeldInside(project, file) {
  const folders = foldersBelow(project, file);
  const inExternal = folders.length > 0 && samePath(folders[0], join(project, 'external'));
  // The project folder itself is one when the file is in its own projects/.
  const inOwnProjects = folders.length > 0 && samePath(folders[0], join(project, 'projects')) && isArcKitProjectsDir(folders[0]);
  return inOwnProjects || folders.some((dir) => isArcKitProjectsDir(join(dir, 'projects')) || (inExternal && isCheckout(dir)));
}

// The folders below `top` on the way down to `file`, highest first.
function foldersBelow(top, file) {
  const names = relative(top, dirname(file)).split(sep).filter(Boolean);
  return names.map((_, i) => join(top, ...names.slice(0, i + 1)));
}

/**
 * The path of a document below <root>/projects/, with / separators, when it is
 * in one of the project folders there, at any depth; otherwise null, as for a
 * document that isn't the repository's (isHeldInside). The paths are compared
 * as given first, so a project folder linked in from elsewhere counts as
 * inside, then by where they really are, for a session started through a link.
 */
export function projectRelPath(root, filePath) {
  const projects = resolve(root, 'projects');
  for (const [dir, file] of [[projects, resolve(filePath)], [realPath(projects), realPath(filePath)]]) {
    const rel = relative(dir, file);
    const parts = rel.split(sep);
    if (parts.length < 2 || parts[0] === '..' || isAbsolute(rel)) continue;
    return isHeldInside(join(projects, parts[0]), join(projects, ...parts)) ? null : parts.join('/');
  }
  return null;
}

// ── END of a document's place ──

// ── The default document ──

// The site opens the global architecture principles first (#1255). Only a PRIN
// document counts: PRIN-COMP assesses a project against the principles and is
// not them. Of several versions the newest by number wins, so v1.10 is newer
// than v1.9. An entry with no documentId, from an older index, goes by its path.
const PRINCIPLES_ID_RE = /^ARC-000-PRIN-v(\d+)(?:\.(\d+))?$/;

function principlesVersion(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const id = typeof entry.documentId === 'string' && entry.documentId
    ? entry.documentId
    : basename(String(entry.path || '')).replace(/\.md$/, '');
  const m = id.match(PRINCIPLES_ID_RE);
  return m ? [Number(m[1]), Number(m[2] || 0)] : null;
}

/**
 * Marks the newest global principles entry in `entries` with isDefault, takes
 * the mark off every other entry, and returns that entry, or null when there
 * is none. sync-guides.mjs (the full scan) and the incremental update on a
 * write both call it, so they can't choose differently.
 */
export function markDefaultPrinciples(entries) {
  let best = null;
  let bestVersion = null;
  for (const entry of Array.isArray(entries) ? entries : []) {
    if (entry && typeof entry === 'object') delete entry.isDefault;
    const version = principlesVersion(entry);
    if (!version) continue;
    if (!bestVersion || version[0] > bestVersion[0] || (version[0] === bestVersion[0] && version[1] > bestVersion[1])) {
      best = entry;
      bestVersion = version;
    }
  }
  if (best) best.isDefault = true;
  return best;
}

// ── END of the default document ──

// ── Ignored files ──
//
// KEEP IDENTICAL in plugins/arckit-claude/hooks/hook-utils.mjs and
// extensions/arckit-codex/hooks/hook-utils.mjs, from this banner to the END
// marker; tests/plugin/sync-guides-codex-parity.test.mjs compares them.

/**
 * Which of these paths Git ignores, as `{ ignored, problem }`. The paths are
 * relative to `root`, with / between names, and so are the ones in `ignored`.
 *
 * Two more count, because Git never holds them either: a path past a link that
 * leads to something Git ignores, and a folder in which Git ignores every file.
 * Ignored isn't untracked: a document written a moment ago isn't in Git yet and
 * still counts as published, and a file in Git always does.
 *
 * A path whose real place is in a repository that Git in `root` doesn't read,
 * one a link leads to or one in a folder that isn't in Git, is asked about with
 * that repository's rules as well, and with those of every such repository
 * around it (#1269). Git never runs in it, because Git
 * obeys the settings of the repository it runs in: see elsewhereIgnoredNames.
 *
 * When Git gives no answer in a repository, every path in it counts as ignored
 * and `problem` says why: a site can be public, and nobody knows then what must
 * stay out of it. Git may not be installed, may need more than `timeout`
 * milliseconds for the calls in root, or as long again for those elsewhere, or
 * may refuse a folder that another user owns.
 * Outside a repository nothing is ignored.
 */
export function gitIgnoredPaths(root, paths, timeout = 10000) {
  if (paths.length === 0) return { ignored: new Set(), problem: null };
  const end = Date.now() + timeout;
  const here = realPath(root);
  const repository = repositoryAround(here);
  const names = new Map(); // what to ask Git about → the paths it answers for
  const elsewhere = new Map(); // a repository Git in root doesn't read → its names → the paths
  const add = (map, key, path) => {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(path);
  };
  for (const path of paths) {
    const place = realPath(join(root, path));
    const name = relative(here, place).split(sep).join('/');
    for (const asked of new Set(name !== '' && isBelow(repository ?? here, place) ? [path, name] : [path])) add(names, asked, path);
    // Every repository around it that Git in root doesn't read, from the
    // innermost out: one can ignore the checkout that another one is. Not root's
    // own or one in it, which Git in root reads. Past the innermost, not one
    // around root's own either: Git in root doesn't apply its rules to root's
    // files. And never one in the home folder, kept for settings files, whose
    // rules often ignore everything.
    for (let other = repositoryAround(place), innermost = true; other !== null;
      other = other === dirname(other) ? null : repositoryAround(dirname(other)), innermost = false) {
      if (repository !== null && (samePath(other, repository) || isBelow(repository, other))) break;
      if (repository !== null && !innermost && isBelow(other, repository)) break;
      if (isHome(other)) continue;
      if (!elsewhere.has(other)) elsewhere.set(other, new Map());
      add(elsewhere.get(other), relative(other, place).split(sep).join('/') || '.', path);
    }
  }
  const ignored = new Set();
  try {
    for (const name of ignoredNames(root, [...names.keys()], end)) for (const path of names.get(name)) ignored.add(path);
  } catch (error) {
    if (repository !== null) return { ignored: new Set(paths), problem: error.message };
  }
  // A time of their own: a slow answer in root mustn't leave them none.
  const elsewhereEnd = Date.now() + timeout;
  let problem = null;
  for (const [other, asked] of elsewhere) {
    try {
      for (const name of elsewhereIgnoredNames(other, [...asked.keys()], elsewhereEnd)) for (const path of asked.get(name)) ignored.add(path);
    } catch (error) {
      for (const list of asked.values()) for (const path of list) ignored.add(path);
      problem ??= error.message;
    }
  }
  return { ignored, problem };
}

/**
 * The names that a repository's own rules ignore, for one that Git in the
 * ArcKit repository doesn't read. Git doesn't run in it: it would obey its
 * settings, and core.fsmonitor names a command that Git runs. So Git runs in an
 * empty Git folder that ArcKit makes, pointed at that repository's files, and
 * reads nothing but the rules in their .gitignore files and, copied, the rules
 * in its info/exclude. With no index, Git can't tell a file that is in Git in
 * spite of a rule, so that one counts as ignored too.
 */
function elsewhereIgnoredNames(repository, names, end) {
  const gitDir = mkdtempSync(join(tmpdir(), 'arckit-git-dir-'));
  try {
    for (const folder of ['objects', 'refs', 'info']) mkdirSync(join(gitDir, folder));
    writeFileSync(join(gitDir, 'HEAD'), 'ref: refs/heads/main\n');
    const exclude = join(ownGitDir(repository) ?? repository, 'info', 'exclude');
    if (isFile(exclude)) writeFileSync(join(gitDir, 'info', 'exclude'), readText(exclude) ?? '');
    // The two settings `git init` gives a repository from its disk.
    const settings = [`core.ignorecase=${existsSync(join(repository, '.GIT'))}`, `core.precomposeunicode=${process.platform === 'darwin'}`];
    return ignoredNames(repository, names, end, { gitDir, settings });
  } finally {
    rmSync(gitDir, { recursive: true, force: true });
  }
}

// The Git folder that holds a repository's info/: its .git folder, or for a
// linked worktree or submodule the one its .git file names, or theirs in common.
function ownGitDir(repository) {
  const dotGit = join(repository, '.git');
  if (isDir(dotGit)) return dotGit;
  const named = /^gitdir: (.+)/.exec(readText(dotGit) ?? '')?.[1].trim();
  if (!named) return null;
  const gitDir = resolve(repository, named);
  const common = isFile(join(gitDir, 'commondir')) ? readText(join(gitDir, 'commondir')).trim() : '';
  return common ? resolve(gitDir, common) : gitDir;
}

/**
 * The names that Git ignores, asked in one repository and its submodules.
 * Throws an error that says why when Git gives no answer.
 *
 * Git refuses a path past a link or in a submodule, and then says nothing about
 * the rest (#1259). So the link is asked about in its place, and the submodule
 * about its own files. Git runs in no other repository: it obeys the settings of
 * the one it runs in, which can name a command, and a supplier's repository
 * unpacked into external/ came with its own. Submodules are the ones
 * `git status` runs in as well. With `empty`, Git runs in that empty Git folder
 * instead, with these settings, and reads only the rules in root's files.
 */
function ignoredNames(root, names, end, empty = null) {
  const where = empty === null ? [] : [`--git-dir=${empty.gitDir}`, `--work-tree=${root}`, ...empty.settings.flatMap((setting) => ['-c', setting])];
  const git = (args, input = '') => {
    const { status, stdout, stderr, error } = spawnSync('git', [...where, '-c', 'core.fsmonitor=', ...args], {
      cwd: empty === null ? root : empty.gitDir,
      input,
      encoding: 'utf8',
      timeout: Math.max(1, end - Date.now()),
      maxBuffer: 64 * 1024 * 1024,
    });
    // With 1, check-ignore and config say that there is nothing.
    if (status === 0 || (status === 1 && args[0] !== 'ls-files')) return stdout.split('\0').filter(Boolean);
    if (error?.code === 'ENOENT') throw new Error("Git isn't installed, or this session can't find it");
    if (error?.code === 'ETIMEDOUT') throw new Error('Git took too long to answer');
    // For another user's folder, Git's own words include the command that allows it.
    throw new Error(`Git refused to answer: ${(stderr || '').replace(/^fatal: /, '').trim() || error?.message || status}`);
  };

  // Where the case of a letter doesn't count, Git keeps the old name of a folder
  // renamed in case only. On a Mac, many names have an accent as a character of
  // its own: Git reads it as part of its letter, as in a rule somebody typed, but
  // not in a name on standard input.
  const settings = new Map(git(['config', '-z', '--type=bool', '--get-regexp', '^core\\.(ignorecase|precomposeunicode)$'])
    .map((setting) => setting.split('\n')));
  const joinsAccents = process.platform === 'darwin' && settings.get('core.precomposeunicode') === 'true';
  const ignoresCase = settings.get('core.ignorecase') === 'true';
  const spell = (name) => (joinsAccents ? name.normalize('NFC') : name);
  const key = (name) => (ignoresCase ? spell(name).toLowerCase() : spell(name));
  const listFiles = (options, folders) => git(['ls-files', '-z', ...options, '--',
    ...folders.map((folder) => `:(literal${ignoresCase ? ',icase' : ''})${folder}`)]);
  // '.' too, for a repository asked about its own folder.
  const withFoldersAbove = (paths) => {
    const keys = new Set();
    for (const path of paths) {
      for (let at = path.replace(/\/$/, ''); !keys.has(key(at)); at = dirname(at)) {
        keys.add(key(at));
        if (at === '.') break;
      }
    }
    return keys;
  };

  // What is in Git. A submodule, fetched or not, has mode 160000.
  const pathOf = (entry) => entry.slice(entry.indexOf('\t') + 1);
  const entries = listFiles(['--stage'], [...new Set(names.map((name) => name.split('/')[0]))]);
  const inGit = withFoldersAbove(entries.map(pathOf));
  const submodules = new Set(entries.filter((entry) => entry.startsWith('160000 ')).map((entry) => key(pathOf(entry))));

  // The highest submodule or link at or above a folder, or '' when there is none.
  const found = new Map([['.', '']]);
  const barrier = (dir) => {
    if (!found.has(dir)) {
      const here = submodules.has(key(dir)) || isLink(join(root, dir)) ? dir : '';
      found.set(dir, barrier(dirname(dir)) || here);
    }
    return found.get(dir);
  };

  const own = new Set(); // what Git can answer for in root
  const beyond = new Map(); // a submodule or link → the names in it
  for (const name of names) {
    const above = barrier(dirname(name));
    own.add(above || name);
    if (above && !beyond.has(above)) beyond.set(above, []);
    if (above) beyond.get(above).push(name);
  }

  // Only the rules are asked about here. With the files in Git as well, the name
  // is a pattern: an ignored quote[1].pdf would pass because quote1.pdf is in Git.
  // Not '.': Git never ignores its own top folder, though a rule such as * fits it.
  const matched = new Set(git(['check-ignore', '--no-index', '-z', '--stdin'], [...own].filter((name) => name !== '.').map((name) => `${spell(name)}\0`).join('')));
  const ignored = new Set([...own].filter((name) => matched.has(spell(name)) && !inGit.has(key(name))));

  // Git has no folders, so it doesn't name one in which it ignores every file.
  const folders = names.filter((name) => own.has(name) && !ignored.has(name) && !inGit.has(key(name)) && isDir(join(root, name)));
  if (folders.length > 0) {
    // A folder is named once, not with every file in it, such as node_modules:
    // the first list names one that holds a file Git doesn't ignore, the second
    // one in which Git ignores every file.
    const shown = withFoldersAbove(listFiles(['--others', '--exclude-standard', '--directory', '--no-empty-directory'], folders));
    const hidden = withFoldersAbove(listFiles(['--others', '--ignored', '--exclude-standard', '--directory', '--no-empty-directory'], folders)
      .filter((path) => (path.endsWith('/') // a .DS_Store in a new project doesn't make it one
        ? listDir(join(root, path)).some((entry) => !entry.startsWith('.')) : !basename(path).startsWith('.'))));
    for (const name of folders) {
      if (hidden.has(key(name)) && !shown.has(key(name))) ignored.add(name);
    }
  }

  for (const [above, inside] of beyond) {
    if (ignored.has(above)) {
      for (const name of inside) ignored.add(name);
    } else if (submodules.has(key(above)) && isCheckout(join(root, above))) {
      const below = ignoredNames(join(root, above), inside.map((name) => name.slice(above.length + 1)), end);
      for (const name of below) ignored.add(`${above}/${name}`);
    }
  }
  return names.filter((name) => ignored.has(name));
}

// The folder of the repository that Git would take `dir` to be in, or null. A
// .git folder without a HEAD isn't one: a sandbox can leave an empty one behind.
function repositoryAround(dir) {
  for (let at = dir; ; at = dirname(at)) {
    if (isFile(join(at, '.git')) || existsSync(join(at, '.git', 'HEAD'))) return at;
    if (at === dirname(at)) return null;
  }
}

function isBelow(dir, p) {
  const rel = relative(dir, p);
  return rel !== '' && rel.split(sep)[0] !== '..' && !isAbsolute(rel);
}

function isLink(p) {
  try { return lstatSync(p).isSymbolicLink(); } catch { return false; }
}

// ── END of ignored files ──

// ── The site's data files ──
//
// A site can be public while its repository is private, so docs/manifest.json
// and docs/health.json hold what the site needs and no text from a document
// (GHSA-f8vj-r9wv-68p7). Every hook that writes one does it here.
//
// KEEP IDENTICAL in plugins/arckit-claude/hooks/hook-utils.mjs and
// extensions/arckit-codex/hooks/hook-utils.mjs, from this banner to the END
// marker; tests/plugin/sync-guides-codex-parity.test.mjs compares them.

/**
 * Write docs/manifest.json, without the table rows the scan keeps for
 * /arckit:search. An index from an older ArcKit loses them at the next write.
 * An owner or date it took from the wrong row stays until /arckit:pages reads
 * every document again.
 */
export function writeManifest(manifestPath, manifest) {
  for (const node of Object.values(manifest.dependencyGraph?.nodes || {})) delete node?.controlFields;
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
}

/**
 * What a health check found: the totals, then the projects, each
 * `{ id, artifacts, findings }`. A rule named in `rules` is listed with 0 when
 * it has no findings.
 */
export function healthReport(generated, rules, projects) {
  const summary = { HIGH: 0, MEDIUM: 0, LOW: 0, total: 0 };
  const byType = Object.fromEntries(rules.map((rule) => [rule, 0]));
  let artifacts = 0;
  for (const project of projects) {
    artifacts += project.artifacts;
    for (const { severity, rule } of project.findings) {
      summary[severity] = (summary[severity] || 0) + 1;
      summary.total++;
      byType[rule] = (byType[rule] || 0) + 1;
    }
  }
  return { generated, scanned: { projects: projects.length, artifacts }, summary, byType, projects };
}

// The site shows the totals and each finding's severity. A finding's file,
// message and action can name or quote a document, so they stay out.
function siteHealth(generated, rules, projects) {
  return JSON.stringify(healthReport(generated, rules, projects.map(({ id, artifacts, findings }) => ({
    id, artifacts, findings: findings.map(({ severity, rule }) => ({ severity, rule })),
  }))), null, 2);
}

/** Write docs/health.json. Returns null, or why it wasn't written. */
export function writeSiteHealth(repoRoot, generated, rules, projects) {
  return writeNoFollow(repoRoot, 'docs/health.json', siteHealth(generated, rules, projects));
}

/**
 * Cut docs/health.json down to the projects in the site's index and to what
 * writeSiteHealth writes, so that /arckit:pages alone puts a site right after an
 * older ArcKit. Returns null when there is no such file, and otherwise whether
 * it had findings in full, and why it was left as it was, if it was.
 */
export function trimSiteHealth(repoRoot, { global, projects: listed }) {
  const path = join(repoRoot, 'docs', 'health.json');
  if (!lstatOrNull(path)) return null;
  // A health check before May 2026 covered the global folder too.
  const ids = new Set([...(global.length ? ['000-global'] : []), ...listed.map((p) => p.id)]);
  try {
    const text = readFileSync(path, 'utf8');
    const { generated, byType, projects } = JSON.parse(text);
    const hadText = projects.some(({ findings }) => findings.some((f) => Object.keys(f).some((key) => key !== 'severity' && key !== 'rule')));
    const cut = siteHealth(generated, Object.keys(byType), projects.filter(({ id }) => ids.has(id)));
    return { hadText, refused: cut === text ? null : writeNoFollow(repoRoot, 'docs/health.json', cut) };
  } catch {
    return { hadText: false, refused: "ArcKit can't read it as a health report" };
  }
}

export function lstatOrNull(p) {
  try { return lstatSync(p); } catch { return null; }
}

/**
 * Write a file in the repository without following symbolic links. `path` is
 * relative to the root, with / between names. Git restores links on checkout,
 * so a committed link at the file, or at a folder above it, could otherwise
 * send the write to any file the user can change. The content goes to a fresh
 * temporary file (O_EXCL) beside the target and is renamed over it, which
 * replaces the directory entry rather than writing through it. Returns null on
 * success, or the reason the write was skipped.
 */
export function writeNoFollow(repoRoot, path, content) {
  const folders = path.split('/');
  const name = folders.pop();
  const shown = `${folders.join('/')}/`;
  let dir = repoRoot;
  for (const [i, folder] of folders.entries()) {
    dir = join(dir, folder);
    const here = `${folders.slice(0, i + 1).join('/')}/`;
    let st = lstatOrNull(dir);
    if (!st) {
      try { mkdirSync(dir); } catch { /* raced or unwritable; re-checked below */ }
      st = lstatOrNull(dir);
    }
    if (!st) return `${here} could not be created`;
    if (st.isSymbolicLink()) return `${here} is a symbolic link`;
    if (!st.isDirectory()) return `${here} is not a directory`;
  }
  try {
    if (realpathSync(dir) !== join(realpathSync(repoRoot), ...folders)) return `${shown} resolves outside the repository`;
  } catch {
    return `${shown} could not be resolved`;
  }

  const target = join(dir, name);
  const st = lstatOrNull(target);
  if (st && st.isSymbolicLink()) return `${path} is a symbolic link`;
  if (st && !st.isFile()) return `${path} is not a regular file`;

  const tmp = join(dir, `.${name}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`);
  try {
    writeFileSync(tmp, content, { encoding: 'utf8', flag: 'wx', mode: 0o644 });
    renameSync(tmp, target);
  } catch (err) {
    try { unlinkSync(tmp); } catch { /* already gone */ }
    return `${path} could not be written (${err.code || 'error'})`;
  }
  return null;
}

// ── END of the site's data files ──

// ── Doc Type Extraction ──

// Derive compound types from DOC_TYPES config instead of hardcoding
const COMPOUND_TYPES = Object.keys(DOC_TYPES).filter(k => k.includes('-'));

export function extractDocType(filename) {
  const m = filename.match(/^ARC-\d{3}-(.+)-v\d+(\.\d+)?\.md$/);
  if (!m) return null;
  let rest = m[1];

  // Try compound types first (e.g. SECD-MOD, PRIN-COMP)
  for (const code of COMPOUND_TYPES) {
    if (rest.startsWith(code)) return code;
  }

  // Strip trailing -NNN for multi-instance types (ADR-001, DIAG-002)
  rest = rest.replace(/-\d{3}$/, '');
  return rest;
}

export function extractVersion(filename) {
  const m = filename.match(/-v(\d+(?:\.\d+)?)\.md$/);
  return m ? m[1] : null;
}

// ── Metadata Extraction ──

const DOC_CONTROL_RE = /^\|\s*\*\*([^*]+)\*\*\s*\|\s*(\S[^|]*|)\|/;
// Accept 1-3 digit IDs so cross-references in non-REQ artifacts (e.g.
// "Relates To: BR-1, FR-3" in an RSCH/RISK/STKE/SOBC) populate node.reqIds
// even when the REQ document uses non-padded IDs. Cross-namespace collisions
// (e.g. Azure Security Benchmark "Backup & Recovery" historically used BR-1)
// are handled by renaming the colliding IDs in the colliding templates rather
// than constraining the scanner — see arckit-claude/templates/azure-research-template.md.
//
// An ID can carry the number of the project it belongs to, `001:FR-029`, when a
// document cites another project's requirement. The prefix is captured, so
// `001:FR-029` and FR-029 are two requirements (#1279).
const REQ_ID_BODY = '(BR-\\d{1,3}|FR-\\d{1,3}|NFR-[A-Z]+-\\d{1,3}|NFR-\\d{1,3}|INT-\\d{1,3}|DR-\\d{1,3})';
const REQ_ID_PATTERN = new RegExp(`(?:\\b(\\d{3}):)?\\b${REQ_ID_BODY}\\b`, 'g');

export function extractDocControlFields(content) {
  const fields = {};
  for (const line of content.split('\n')) {
    const m = line.match(DOC_CONTROL_RE);
    if (m) {
      fields[m[1].trim()] = m[2].trim();
    }
  }
  return fields;
}

/** The three-digit number of a project, from `001` or `001-portal`. */
function projectNumber(project) {
  return String(project || '').match(/^\d{3}/)?.[0] || null;
}

/**
 * The requirement IDs a document mentions that belong to its own project: every
 * unprefixed ID, and an ID prefixed with `ownProject`'s number (`001` or
 * `001-portal`). An ID prefixed with another project's number, `002:FR-002`, is
 * that project's and is left out; see extractRequirementRefs (#1279).
 */
export function extractRequirementIds(content, ownProject) {
  const own = projectNumber(ownProject);
  const ids = new Set();
  for (const m of String(content).matchAll(REQ_ID_PATTERN)) {
    if (!m[1] || m[1] === own) ids.add(m[2]);
  }
  return ids;
}

/**
 * Every requirement ID a document mentions, as `NNN:ID`: a prefixed ID keeps its
 * prefix, and an unprefixed one takes the number of `ownProject`, the project
 * the document is in. With no `ownProject`, an unprefixed ID is returned bare.
 */
export function extractRequirementRefs(content, ownProject) {
  const own = projectNumber(ownProject);
  const refs = new Set();
  for (const m of String(content).matchAll(REQ_ID_PATTERN)) {
    const project = m[1] || own;
    refs.add(project ? `${project}:${m[2]}` : m[2]);
  }
  return refs;
}

// The heading extractRequirementDetails reads: `### BR-001: Book` (the template
// puts BR at h3 and FR, NFR, INT and DR at h4).
const REQ_HEADING_RE = /^#{3,4}\s+((?:BR|FR|NFR(?:-[A-Z]+)?|INT|DR)-\d{1,3}):\s*(.+)/;

// The labels that introduce a requirement cited, not stated: `**Relates To**:
// BR-001`, `Derived From: 001:FR-029`, `| Depends On | FR-010 |`.
const CITATION_LABEL = String.raw`(?:relates?|related)(?:\s+to)?|related\s+requirements?|derived\s+from|depends\s+on|dependenc(?:y|ies)|trace[sd]?\s+(?:to|from)|parent(?:\s+requirements?)?|supersedes|superseded\s+by|replaces|replaced\s+by|see\s+also|links?\s+to|linked\s+requirements?|conflicts?\s+with|refines|source\s+requirements?`;
const CITATION_RE = new RegExp(String.raw`\*{0,2}\b(?:${CITATION_LABEL})\b\s*\*{0,2}\s*:`, 'i');
const CITATION_CELL_RE = new RegExp(String.raw`^(?:${CITATION_LABEL})\s*:?$`, 'i');

// The part of a line, or of a table cell, before any citation label.
function statedText(text) {
  const m = text.match(CITATION_RE);
  return m ? text.slice(0, m.index) : text;
}

/**
 * The requirement IDs a REQ document states as its own: those of its own
 * project (see extractRequirementIds) that it mentions at least once other than
 * as a citation. A mention after a citation label, such as a Relates To or
 * Derived From value, or in a table row whose first cell is one, is a citation
 * (#1279). Any other mention counts, whatever the format: a heading, a bullet,
 * a plain `FR-001: The system shall` line, or any table cell.
 */
export function extractDefinedRequirementIds(content, ownProject) {
  const ids = new Set();
  for (const line of String(content).split('\n')) {
    let stated;
    if (/^\s*\|/.test(line)) {
      const cells = line.trim().replace(/^\||\|$/g, '').split('|');
      if (CITATION_CELL_RE.test(cells[0].replace(/\*/g, '').trim())) continue;
      stated = cells.map(statedText).join(' | ');
    } else {
      stated = statedText(line);
    }
    for (const id of extractRequirementIds(stated, ownProject)) ids.add(id);
  }
  return ids;
}

// ── Requirement Detail Extraction ──

/** MoSCoW priorities a requirement can carry, in reporting order. */
export const REQUIREMENT_PRIORITIES = ['MUST_HAVE', 'SHOULD_HAVE', 'COULD_HAVE', 'WONT_HAVE', 'UNSPECIFIED'];

const MOSCOW = { m: 'MUST_HAVE', s: 'SHOULD_HAVE', c: 'COULD_HAVE', w: 'WONT_HAVE' };

/**
 * Read a MoSCoW priority from the value of a Priority field: "MUST_HAVE",
 * "Must Have", "Won't Have", "M", or the older MUST/SHOULD/MAY words (MAY
 * reads as COULD_HAVE). Anything else, including an unfilled
 * "[MUST_HAVE | ...]" placeholder, returns null.
 */
function parsePriorityValue(value) {
  const m = value.trim().match(/^(must|should|could|won['’]?t|may|[mscw])(?:[\s_-]*have)?\b/i);
  if (!m) return null;
  const word = m[1].toLowerCase();
  return word === 'may' ? MOSCOW.c : MOSCOW[word[0]];
}

/**
 * Parse requirement headings and details from a REQ document.
 * Looks for ### ID: Description headings and priority markers.
 * Returns array of { id, category, description, priority }, where priority
 * is one of REQUIREMENT_PRIORITIES.
 */
export function extractRequirementDetails(content, ownProject) {
  const requirements = [];
  const lines = content.split('\n');

  // Map prefix to category
  const categoryMap = {
    'BR': 'Business',
    'FR': 'Functional',
    'NFR': 'Non-Functional',
    'INT': 'Integration',
    'DR': 'Data',
  };

  // Pattern for requirement headings: ### or #### BR-001: Description text
  // Template uses ### for BR, #### for FR/NFR/INT/DR — match both levels
  const headingRe = REQ_HEADING_RE;
  // A Priority field: "**Priority**: MUST_HAVE", "**Priority:** Must Have"
  // or a "| Priority | MUST |" table row
  const priorityFieldRe = /^\s*(?:[-*]\s+)?\|?\s*\*{0,2}Priority\*{0,2}\s*(?::\*{0,2}|\|)\s*\*{0,2}\s*(.+)$/i;
  // Older REQ files with no Priority field: a bare MUST/SHOULD/MAY near the heading
  const legacyPriorityRe = /\b(MUST|SHOULD|MAY)\b/;

  for (let i = 0; i < lines.length; i++) {
    const headingMatch = lines[i].match(headingRe);
    if (!headingMatch) continue;

    const id = headingMatch[1];
    const description = headingMatch[2].trim();

    // Determine category from prefix
    let category = 'Unknown';
    for (const [prefix, cat] of Object.entries(categoryMap)) {
      if (id.startsWith(prefix)) {
        category = cat;
        break;
      }
    }

    // The template puts the Priority field 11 to 28 lines below the heading,
    // so read the whole block, up to the next h2, h3 or h4
    let priority = null;
    let legacy = null;
    for (let j = i + 1; j < lines.length; j++) {
      if (/^#{2,4}\s+/.test(lines[j])) break;
      const field = lines[j].match(priorityFieldRe);
      if (field) {
        priority = parsePriorityValue(field[1]);
        if (priority) break;
      }
      if (!legacy && j <= i + 10) {
        const word = lines[j].match(legacyPriorityRe);
        if (word) legacy = parsePriorityValue(word[1]);
      }
    }
    priority = priority || legacy || 'UNSPECIFIED';

    requirements.push({ id, category, description, priority });
  }

  // Merge: also extract IDs via regex to catch requirements not under headings
  // (e.g. table rows, inline references, or unexpected heading levels)
  const headingIds = new Set(requirements.map(r => r.id));
  // `ownProject` keeps an ID the document names with its own prefix, `002:FR-003`.
  const allIds = extractRequirementIds(content, ownProject);
  for (const id of allIds) {
    if (headingIds.has(id)) continue; // already captured via heading
    let category = 'Unknown';
    for (const [prefix, cat] of Object.entries(categoryMap)) {
      if (id.startsWith(prefix)) {
        category = cat;
        break;
      }
    }
    requirements.push({ id, category, description: '(extracted from content)', priority: 'UNSPECIFIED' });
  }

  return requirements;
}

// ── Principles Extraction ──

/**
 * Parse PRIN files for principle entries.
 * Extracts principle number, title, category, statement, and validation gate counts.
 * Returns array of { id, title, category, statement, gateCount, gatesPassed }
 */
export function extractPrinciples(content) {
  const principles = [];
  const lines = content.split('\n');

  let currentCategory = '';

  for (let i = 0; i < lines.length; i++) {
    // Category headings: ## N. Category Principles
    const catMatch = lines[i].match(/^##\s+\d+\.\s+(.+?)\s*Principles?\s*$/i);
    if (catMatch) {
      currentCategory = catMatch[1].trim();
      continue;
    }

    // Principle headings: ### N. Title, or a prefixed ID as the overlays write
    // them: ### ORG-1. Title (an organisation's own), ### DDTS-01: Title (Defra)
    const prinMatch = lines[i].match(/^###\s+(\d+|[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-\d+)[.:]\s+(.+)/);
    if (!prinMatch) continue;

    const id = prinMatch[1];
    const title = prinMatch[2].trim();

    // Extract principle statement from **Principle Statement**: blocks in next ~15 lines
    let statement = '';
    let gateCount = 0;
    let gatesPassed = 0;

    for (let j = i + 1; j < Math.min(i + 40, lines.length); j++) {
      // Stop if we hit another h2 or h3
      if (/^#{2,3}\s+/.test(lines[j])) break;

      // Principle statement
      const stmtMatch = lines[j].match(/\*\*Principle Statement\*\*:\s*(.+)/i);
      if (stmtMatch) {
        statement = stmtMatch[1].trim();
      }

      // Count validation gates (checked [x] and unchecked [ ])
      if (/\[x\]/i.test(lines[j])) {
        gateCount = gateCount + 1;
        gatesPassed = gatesPassed + 1;
      } else if (/\[\s\]/.test(lines[j])) {
        gateCount = gateCount + 1;
      }
    }

    principles.push({ id, title, category: currentCategory, statement, gateCount, gatesPassed });
  }

  return principles;
}

// ── Risk Entry Extraction ──

/**
 * Parse RISK files for risk entries.
 * Extracts from ranked table rows and fallback heading format.
 * Returns array of { id, title, category, inherent, residual, owner, status, response }
 */
export function extractRiskEntries(content) {
  const risks = [];
  const seenIds = new Set();
  const lines = content.split('\n');

  // Try table rows first: | R-NNN | Title | Category | ... |
  const tableRe = /^\|\s*(R-\d{3})\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|/;
  for (const line of lines) {
    const m = line.match(tableRe);
    if (!m) continue;
    // Skip header rows
    if (m[1] === 'R-NNN' || /^-+$/.test(m[2].trim())) continue;
    if (seenIds.has(m[1])) continue;
    seenIds.add(m[1]);
    risks.push({
      id: m[1],
      title: m[2].trim(),
      category: m[3].trim(),
      inherent: m[4].trim(),
      residual: m[5].trim(),
      owner: m[6].trim(),
      status: m[7].trim(),
      response: m[8].trim(),
    });
  }

  // Fallback: ### Risk R-001: Title headings
  const headingRe = /^###\s+Risk\s+(R-\d{3}):\s*(.+)/i;
  for (let i = 0; i < lines.length; i++) {
    const hm = lines[i].match(headingRe);
    if (!hm || seenIds.has(hm[1])) continue;
    seenIds.add(hm[1]);

    // Scan next ~15 lines for metadata
    let category = '', inherent = '', residual = '', owner = '', status = '', response = '';
    for (let j = i + 1; j < Math.min(i + 16, lines.length); j++) {
      if (/^#{2,3}\s+/.test(lines[j])) break;
      const kvMatch = lines[j].match(/\*\*(.+?)\*\*:\s*(.+)/);
      if (!kvMatch) continue;
      const key = kvMatch[1].toLowerCase();
      const val = kvMatch[2].trim();
      if (key.includes('category')) category = val;
      else if (key.includes('inherent')) inherent = val;
      else if (key.includes('residual')) residual = val;
      else if (key.includes('owner')) owner = val;
      else if (key.includes('status')) status = val;
      else if (key.includes('response')) response = val;
    }

    risks.push({ id: hm[1], title: hm[2].trim(), category, inherent, residual, owner, status, response });
  }

  return risks;
}

// ── Hook Output ──

/**
 * Emit a PostToolUse `hookSpecificOutput.updatedToolOutput` payload to stdout.
 * Replaces the tool output the model sees with our string. Use this when the
 * hook actually did something the model should know about (e.g. stamped a
 * file, updated a manifest); stay silent (do not call this) when the hook
 * was a no-op so the original tool output is preserved.
 *
 * Available since Claude Code v2.1.121 for all tools (was Bash-only before).
 * When multiple PostToolUse hooks emit on the same tool call, the last hook's
 * payload wins — so a downstream hook must include any signal earlier hooks
 * needed to surface.
 *
 * @param {string} text - The string to present to the model as the tool output.
 */
export function emitUpdatedToolOutput(text) {
  const payload = {
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      updatedToolOutput: text,
    },
  };
  process.stdout.write(JSON.stringify(payload));
}

// ── Hook Input ──

/**
 * Read stdin and parse as JSON. Exits the process silently on any failure
 * (empty stdin, invalid JSON). This consolidates the 12-line pattern that
 * every hook repeats.
 *
 * @returns {object} Parsed hook input data
 */
export function parseHookInput() {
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
  return data;
}
