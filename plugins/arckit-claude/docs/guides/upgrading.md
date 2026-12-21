# Upgrading ArcKit

> **Guide Origin**: Official | **ArcKit Version**: [VERSION]

How to upgrade the ArcKit CLI and update your existing projects.

---

## Step 1: Upgrade the CLI

```bash
# Reinstall the CLI with uv:
uv tool install --force arckit-cli --from git+https://github.com/tractorjuice/arc-kit.git

# Verify the new version:
arckit --help
```

---

## Step 2: Update Your Existing Project

Navigate to your existing ArcKit project directory and re-run init with `--here`:

```bash
cd /path/to/your-existing-project

# Re-initialize in place (updates commands, templates, scripts)
arckit init --here --ai codex
```

### What Gets Updated

| Updated | Preserved |
|---------|-----------|
| Skills (`.agents/skills/`) | Project data (`projects/`) |
| Default templates (`.arckit/templates/`) | Custom templates (`.arckit/templates-custom/`) |
| Helper scripts (`.arckit/scripts/`) | `README.md`, `VERSION` and `CHANGELOG.md` |
| ArcKit command guides (`docs/guides/`) | `docs/README.md`, `docs/DEPENDENCY-MATRIX.md` and `docs/WORKFLOW-DIAGRAMS.md` |
| ArcKit agents and hooks | Assistant settings and instructions |
| ArcKit's own rules in `.gitignore` | Your rules in `.gitignore` |

Both `arckit init --here` and `arckit init .` install missing files and list any starter files that differ from your copies. This includes `.codex/config.toml`, `.github/copilot-instructions.md` and the OpenCode settings in `.opencode/`. Review your settings after upgrading. OpenCode projects no longer get a `.envrc`: the one ArcKit wrote up to 6.28.0 set `OPENCODE_HOME`, which OpenCode doesn't read, because it finds `.opencode/` by itself. Upgrading removes that file if you haven't edited it. If you have, you can delete its `OPENCODE_HOME` line.

To replace a file, back up your edits first. Use the path shown by the CLI and repeat `--replace` for each file you want to replace. For example, to refresh only the starter version and changelog alongside the usual command updates, run

```bash
arckit init --here --ai codex --replace VERSION --replace CHANGELOG.md
```

> **Note:** For Claude Code users, commands and agents are provided by the ArcKit plugin, so no `arckit init` is needed. Claude Code updates plugins from the `arckit-claude` marketplace automatically only when auto-update is on for it: turn it on in `/plugin` under the **Marketplaces** tab, or set `"autoUpdate": true` in the marketplace's settings entry (see the [plugin setup guide](mcp-servers.md#auto-enabling-for-team-repos)). To update by hand, run `claude plugin update arckit@arckit-claude`, then `/reload-plugins`. Update each installed overlay the same way, for example `claude plugin update arckit-uae@arckit-claude`.

> **Note:** For Gemini CLI users, use the ArcKit extension (`gemini extensions install https://github.com/tractorjuice/arckit-gemini`). Updates via `gemini extensions update arckit`.

### Files a Clone Needs

Codex can keep your sign-in token and session history in `.codex/`, and OpenCode keeps working files such as `node_modules/` in `.opencode/`. ArcKit's rules in your `.gitignore` keep both folders out of Git, except for the ArcKit files your team needs after cloning the repository.

Up to ArcKit 6.28.0, those rules also left out files that a clone needs: `.codex/config/` for Codex, and the agents, skills and `opencode.json` for OpenCode. When you upgrade, `arckit init` adds the missing rules and lists what Git no longer ignores. Check those files, then commit them with your `.gitignore`. Before your team pulls that change, anyone with their own `.opencode/opencode.json` should copy it: Git replaces an ignored file without asking.

- **Your own rules can still leave ArcKit files out of a clone.** A rule that names one of these folders or files stays in force. So does one for a type of file, such as `*.toml`, inside these folders.
- **ArcKit doesn't share settings you've edited**, because they may hold a key. If your `.codex/config.toml` or `.opencode/opencode.json` differs from ArcKit's copy, `arckit init` leaves it out of Git, unless you already share it. Codex projects set up with ArcKit 4.0.0 or later already share `config.toml`, so check that yours holds no keys. If `arckit init` leaves yours out and it doesn't hold a key, add the line that `arckit init` shows you at the end of your `.gitignore`.
- **Keep keys out of `opencode.json`.** OpenCode reads a key from your environment when the file says `{env:GOOGLE_API_KEY}`. ArcKit's starter file used to say `${GOOGLE_API_KEY}`, which OpenCode doesn't fill in. Upgrading corrects the file if you haven't edited it.
- **Codex reads keys through `env_http_headers`.** Up to 6.28.0, ArcKit's `.codex/config.toml` passed the Google and Data Commons keys in `headers`, which Codex ignores, so those servers got no key. ArcKit's file now says `env_http_headers = { "X-Goog-Api-Key" = "GOOGLE_API_KEY" }`, which names the environment variable that holds the key. Upgrading keeps your copy and tells you if it still uses `headers`: change each of those lines to this form, or re-run with `--replace .codex/config.toml`.
- **ArcKit doesn't commit your files.** If your project isn't in a Git repository yet, `arckit init` creates one and leaves the first commit to you. Only a new or empty folder gets its first commit from ArcKit.

### Options

| Flag | Description |
|------|-------------|
| `--ai codex` | Update Codex CLI commands |
| `--ai opencode` | Update OpenCode CLI commands |
| `--ai copilot` | Update GitHub Copilot prompt files |
| `--here` | Update the project in the current directory |
| `--no-git` | Skip git repository initialisation |
| `--minimal` | Skip updating docs and guides |
| `--replace PATH` | Replace a named starter file with the ArcKit copy, discarding local edits |

---

## Step 3 (Optional): Migrate Legacy Filenames

If upgrading from **v0.x** to **v1.x**, your project artifacts may use old-style filenames (e.g., `requirements.md`, `stakeholder-drivers.md`). ArcKit v1.x uses standardized Document IDs:

```text
Old: requirements.md
New: ARC-001-REQ-v1.0.md
```

Run the migration script to rename files automatically:

```bash
# Preview changes first (no files modified)
.arckit/scripts/bash/migrate-filenames.sh --all --dry-run

# Apply the migration
.arckit/scripts/bash/migrate-filenames.sh --all
```

The script:

- Creates timestamped backups before making changes
- Skips files that are already migrated
- Handles subdirectories (decisions, diagrams, wardley-maps, etc.)
- Moves legacy locations (e.g., `.arckit/memory/principles.md` to `projects/000-global/`)

See the [migration guide](migration.md) for the complete filename mapping table and advanced options.

---

## Checking Your Version

```bash
# Check installed CLI version
arckit --help

# Check project version (in an ArcKit project directory)
cat VERSION
```

---

## Troubleshooting

### "Directory already exists" error

Use `--here` (or `.`) to update an existing project in place:

```bash
# These are equivalent:
arckit init --here --ai codex
arckit init . --ai codex
```

### Commands not updating

Make sure you upgraded the CLI first (Step 1), then re-ran init (Step 2). The init command copies the latest commands from the installed package.

### Claude Code plugin or hook issue

Start Claude Code in safe mode before changing ArcKit files:

```bash
claude --safe-mode
```

You can also set `CLAUDE_CODE_SAFE_MODE=1` for the session. Safe mode is the
fastest way to isolate whether an ArcKit hook, command, skill, or installed
plugin is involved.

`disableBundledSkills` disables Claude Code's bundled skills; it does not
disable ArcKit plugin skills. To remove ArcKit from the test path, use safe
mode, disable the plugin in `/plugin`, or uninstall the plugin.

### Custom templates lost

Custom templates in `.arckit/templates-custom/` are preserved across upgrades. Only default templates in `.arckit/templates/` are refreshed. If you edited files in `.arckit/templates/` directly (instead of `.arckit/templates-custom/`), those edits will be overwritten. Use `/arckit:customize` to set up the override workflow:

```bash
/arckit:customize requirements   # Copy template for safe customization
```
