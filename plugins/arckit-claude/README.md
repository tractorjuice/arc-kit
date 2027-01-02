# ArcKit Plugin for Claude Code

The Enterprise Architecture Governance Harness — a Claude Code plugin providing 76 slash commands across strategy, architecture, delivery, assurance, and interoperability.

## Installation

### Step 0: Make sure Claude Code is up to date

ArcKit needs Claude Code **v2.1.319 or later** (see Prerequisites below). The simplest way to land on a supported version — even if you've never installed Claude Code before — is:

```bash
claude install latest
```

If you don't yet have the `claude` CLI on your PATH, follow the [official Claude Code install guide](https://docs.claude.com/en/docs/claude-code/quickstart) first, then run `claude install latest`. To check what you're on:

```bash
claude --version
```

### Step 1: Add the marketplace

In Claude Code, run:

```text
/plugin marketplace add tractorjuice/arckit-claude
```

### Step 2: Install the plugin

```text
/plugin
```

Go to the **Discover** tab, find **arckit**, and install it. Or via CLI:

```bash
claude plugin install arckit@arckit-claude
```

### Installing with ArcKit overlay plugins

The same marketplace hosts the core plugin plus regional, sector, and tooling overlays.
Install only the plugins you need, one plugin per `claude plugin install`. An overlay is
switched off until you enable it, and installing it installs the core plugin it depends on:

```bash
claude plugin install arckit-uae@arckit-claude
claude plugin enable arckit-uae
```

`arckit-au-energy` also needs `arckit-au`: install and enable both.

The `arckit-uk-gcloud` overlay is public for installation and inspection, but remains
proprietary and is not MIT licensed.

### Alternative: Load for a single session

```bash
claude --plugin-dir /path/to/arckit-claude
```

## Prerequisites

- **Claude Code** v2.1.319 or later (recommended minimum)
- **Node.js** on your `PATH`. ArcKit's hooks and helper scripts need it, and without it ArcKit artefacts can't be written
- **Bash** shell (for helper scripts)
- For `/arckit:aws-research`: AWS Knowledge MCP server (included)
- For `/arckit:azure-research`: Microsoft Learn MCP server (included)
- For `/arckit:gcp-research`: Google Developer Knowledge MCP (requires `GOOGLE_API_KEY` — see [MCP Servers](#mcp-servers))

> **Why v2.1.319?** It closes three ways a command could get past a permission check or the sandbox. It also runs ArcKit's after-write steps on an artefact written just as you send a new message; earlier versions skipped them, so the artefact had no provenance block and no entry in the published index. And updating a plugin now installs a dependency the new version adds, which every overlay relies on for the core plugin. It still carries what v2.1.295 brought: `onFailure: "block"`, so a check on an ArcKit artefact stops the write when it can't run.
>
> The floor also carries earlier releases ArcKit depends on:
>
> **Models**
>
> - **v2.1.284** adds **Claude Sonnet 5.5** (`claude-sonnet-5-5`), with 1M context; earlier clients cannot select it. Like Opus 5.5 it always thinks and defaults to `effort: medium`, so ArcKit's `effort: max` commands run at `max` on it.
> - **v2.1.280** adds **Claude Opus 5.5** (`claude-opus-5-5`). It always thinks, so ArcKit's `effort: max` commands can no longer be quietly sent as `high` by a session with thinking off, and the Effective Effort row in each artefact's Build Provenance is accurate.
> - **v2.1.219** adds **Claude Opus 5** (`claude-opus-5`) with 1M context and fast mode (superseded as the default by later Opus models).
> - **v2.1.197** makes Claude Sonnet 5 the default, with native 1M context.
>
> Above the floor, **v2.1.354** adds **Claude Opus 5.6** (`claude-opus-5-6`) and **Claude Sonnet 5.6** (`claude-sonnet-5-6`), each with 1M context and now the default Opus and Sonnet on most plans and providers. ArcKit doesn't need them, but you need v2.1.354 to select them. Both always think and default to `effort: medium`, as the 5.5 models do. Enterprise plans still default to Opus 5.5, and an admin turns the 5.6 models on.
>
> **Security and permissions**
>
> - **v2.1.251** stops the file tools following a symlink swapped inside the working directory after the permission check, and makes Grep and Glob honour `Read()` deny rules through symlinked paths — the class of bypass ArcKit's `file-protection` and `secret-file-scanner` gates sit in front of.
> - **v2.1.234** stops Claude Code's MCP diagnostics printing **resolved secrets**. ArcKit bundles two keyed MCP servers whose `${user_config.*}` API keys sit in request headers, and on a keyless session those connections fail by design, so ArcKit routinely produces exactly the diagnostics this fixed.
> - **v2.1.222–v2.1.224** close PreToolUse auto-allow bypasses in background agent tasks (load-bearing since v2.1.232 made spawns background by default), Bash permission-check bypasses, and a sandbox deny-path bypass.
> - **v2.1.172** fixes wildcard-domain `WebFetch` rules.
>
> **Effort and thinking**
>
> - **v2.1.251** also sends Opus 5 `effort: xhigh`/`max` as `high` when thinking is off instead of failing, so ArcKit's `effort: max` commands complete on thinking-off sessions.
> - **v2.1.221** fixes `WebSearch` returning a 400 at `effort: xhigh`/`max` with thinking disabled, which silently broke ArcKit's `effort: max` commands and research agents for anyone running with thinking off.
>
> **Plugin loading and agents**
>
> - **v2.1.246** fixes four plugin-loading bugs that hit ArcKit's exact layout: `/reload-plugins` counted 0 skills for `skills/*/SKILL.md` plugins, hook errors showed a literal `${CLAUDE_PLUGIN_ROOT}`, the plugin cache created duplicate SHA-named directories, and `claude plugin update <bare-name>` failed.
> - **v2.1.200** fixes project-scoped plugin loading from git worktrees and `claude agents --plugin-dir <dir>` visibility.
> - **v2.1.198–v2.1.199** fix background-subagent reliability, parent error propagation and hook stderr visibility.
>
> **Older fixes:** MCP `alwaysLoad`, provenance hook, release validation, telemetry, `/context`, Auto mode, plugin update, MCP leak, retry and subagent working-directory fixes ArcKit relies on.

## Quick Start

After installing the plugin:

1. **Initialize a project** (optional - commands will create structure automatically):

   ```text
   /arckit:init
   ```

2. **Create architecture principles**:

   ```text
   /arckit:principles
   ```

3. **Create requirements for a project**:

   ```text
   /arckit:requirements NHS appointment booking system
   ```

## What's Included

| Component | Count | Description |
|-----------|-------|-------------|
| Commands | 76 | Slash commands for architecture artifacts and OKF interoperability |
| Skills | 5 | Reference skills (Wardley Mapping, Mermaid, PlantUML, the architecture workflow) and the `arckit-build` harness |
| Agents | 38 | Autonomous research agents, reader and writer subagents, and independent-review subagents |
| Templates | 64 | Document templates with UK Government compliance |
| Scripts | 22 | Helper bash, Python, and Node scripts |
| Hooks | 43 | Hook entries across 9 events in `hooks/hooks.json` |
| Guides | 130 | Command and reference documentation |

## Hooks

Automation hooks run automatically to provide context and enforce standards. See the [Hooks Guide](docs/guides/hooks.md) for full details. [`docs/ENFORCEMENT.md`](docs/ENFORCEMENT.md) states which rules the hooks enforce in code, which are only asked of the model, and what your organisation supplies.

| Event | Hooks | Purpose |
|-------|-------|---------|
| SessionStart | arckit-session, version-check, v5-migration-banner, notify-stale-artifacts, postcompact-rehydrate | Inject version/context, check for updates, optional stale-artefact notification, re-inject project context after compaction |
| Stop / StopFailure | session-learner | Record session activity for future context |
| UserPromptSubmit | arckit-context, secret-detection, supplier-isolation, sync-guides, graph-inject | Project context, secret scanning, per-command pre-processing |
| PreToolUse | validate-arc-filename, score-validator, validate-wardley-math, validate-backlog-totals, file-protection, secret-file-scanner, supplier-isolation, validate-reader-handoff | Filename enforcement, security, output validation |
| PostToolUse | update-manifest, provenance-stamp, tidy-wardley-labels, telemetry, validate-reader-handoff | Keep manifest.json in sync, stamp provenance, tidy Wardley labels, record telemetry |
| SubagentStart | inject-agent-context | Give ArcKit subagents the project context |
| TaskCreated | telemetry | Record telemetry |
| FileChanged | external-context-watch | Refresh context when an `external/` document changes |

## Repository options

`.arckit/config.json` can set this repository's Document Control options. A valid value overrides the plugin option of the same name; an organisation can turn this off with `ARCKIT_DISABLE_REPO_OPTIONS=1`. The Project Context hook reports what the repository sets to each command, and Document Control rendering uses it.

```json
{
  "organisation_name": "Acme Ltd",
  "default_classification": "OFFICIAL",
  "governance_framework": "Generic",
  "classification_scheme": "UK"
}
```

`okfFrontmatter` stays in the same file. Only documented values are accepted. API keys and `desktop_notifications` are user-level only and are not read from this file. Claude Code still ignores a `pluginConfigs` block in the repository's `.claude/settings.json`. See the [enterprise scale guide](docs/guides/enterprise-scale.md).

## OKF Interoperability

- `/arckit:export-okf` exports ArcKit `ARC-*.md` artifacts as copied Markdown with OKF-compatible frontmatter.
- `/arckit:import-okf` scans OKF Markdown bundles, writes `.arckit/tmp/okf-import-report.json`, and materializes safe imports as `RSCH` review notes.
- Source ARC frontmatter stamping is opt-in via `ARCKIT_OKF_FRONTMATTER=1` or `.arckit/config.json` with `{ "okfFrontmatter": true }`.

## Template Customization

ArcKit templates can be customized per-project to match your organization's requirements, branding, or compliance frameworks.

### How It Works

1. **User templates override plugin templates**: If a template exists in `.arckit/templates-custom/`, it takes precedence over the plugin's default template.

2. **Copy and customize**: Use `/arckit:customize` to copy templates to your project for editing.

### Quick Start

```bash
# List available templates
/arckit:customize list

# Copy a template to customize
/arckit:customize requirements

# Copy all templates
/arckit:customize all
```

### Common Customizations

**For non-UK Government projects:**

- Remove "UK Government Alignment" sections
- Change classification scheme from OFFICIAL-SENSITIVE to your organization's scheme
- Remove TCoP, GDS Service Standard references

**For your organization:**

- Add custom Document Control fields (Cost Centre, Programme, Department)
- Change requirement ID prefixes (BR/FR/NFR → your taxonomy)
- Add organization branding and headers
- Modify compliance frameworks (ISO27001, SOX, HIPAA instead of UK Gov)

### Template Location

```text
project-root/
├── .arckit/
│   └── templates-custom/       # Your customized templates
│       ├── requirements-template.md
│       ├── risk-register-template.md
│       └── ...
└── projects/
    └── ...
```

### Keeping Templates Updated

When ArcKit plugin updates with new features:

- Your customized templates are **not** automatically updated
- Compare your templates with plugin versions periodically
- Merge new sections you want to adopt

## Skills

The plugin includes reference skills that activate automatically when you ask relevant questions:

- **Wardley Mapping** — Ask about evolution stages, doctrine maturity, build vs. buy decisions, gameplay patterns, or create interactive maps. For formal documents, use `/arckit:wardley` instead.
- **Mermaid syntax** and **PlantUML syntax** — Syntax references for writing or fixing a diagram. For a governed diagram artefact, use `/arckit:diagram`.
- **Architecture workflow** — Which `/arckit:*` command to run, and in what order.

One more skill runs only when you start it: **arckit-build** (`/arckit:arckit-build`), the bulk-build harness behind `/arckit:build`.

## Commands Overview

### Core Governance

- `/arckit:principles` - Create architecture principles
- `/arckit:stakeholders` - Analyze stakeholders and goals
- `/arckit:requirements` - Generate comprehensive requirements
- `/arckit:risk` - Create risk register (Orange Book)
- `/arckit:sobc` - Strategic Outline Business Case (Green Book)

### Technical Design

- `/arckit:data-model` - Data model with GDPR compliance
- `/arckit:diagram` - Architecture diagrams (Mermaid)
- `/arckit:wardley` - Wardley Maps for strategy
- `/arckit:adr` - Architecture Decision Records

### Research & Procurement

- `/arckit:research` - Technology market research
- `/arckit:aws-research` - AWS service research (MCP)
- `/arckit:azure-research` - Azure service research (MCP)
- `/arckit:datascout` - External data source discovery
- `/arckit:evaluate` - Vendor evaluation framework
- `/arckit:sow` - Statement of Work / RFP
- `/arckit:gcloud-search` - G-Cloud marketplace search
- `/arckit:dos` - Digital Outcomes & Specialists

### UK Government Compliance

- `/arckit:tcop` - Technology Code of Practice review
- `/arckit:secure` - Secure by Design assessment
- `/arckit:dpia` - Data Protection Impact Assessment
- `/arckit:ai-playbook` - AI Playbook compliance
- `/arckit:service-assessment` - GDS Service Standard

### Operations & Delivery

- `/arckit:devops` - DevOps strategy
- `/arckit:finops` - FinOps cloud cost management
- `/arckit:mlops` - MLOps strategy
- `/arckit:operationalize` - Operational readiness
- `/arckit:backlog` - Product backlog generation
- `/arckit:roadmap` - Architecture roadmap

See the full command list with `/help arckit`.

## Project Structure

ArcKit creates this structure in your project:

```text
projects/
├── 000-global/           # Cross-project artifacts
│   ├── policies/         # Organization policies
│   └── ARC-000-PRIN-*.md # Architecture principles
└── 001-project-name/     # Project artifacts
    ├── ARC-001-REQ-*.md  # Requirements
    ├── ARC-001-STKE-*.md # Stakeholders
    ├── vendors/          # Vendor evaluations
    └── external/         # External documents
```

## MCP Servers

The plugin includes 7 MCP (Model Context Protocol) servers: six for cloud and government research, and Trello for backlog export:

| MCP Server | API Key Required | Used By |
|------------|-----------------|---------|
| AWS Knowledge | No | `/arckit:aws-research` |
| Microsoft Learn | No | `/arckit:azure-research` |
| Google Developer Knowledge | Yes (`GOOGLE_API_KEY`) | `/arckit:gcp-research` |
| Data Commons | Yes (`DATA_COMMONS_API_KEY`) | Data statistics lookups |
| govreposcrape | No | `/arckit:gov-reuse`, `/arckit:gov-code-search`, `/arckit:gov-landscape` |
| UK Tenders | No | `/arckit:tenders`, `/arckit:competitors` |
| Trello (Atlassian) | No; sign in once through `/mcp` | `/arckit:trello` |

AWS Knowledge and Microsoft Learn work out of the box with no configuration. The Google and Data Commons servers require API keys — if you don't set them, you'll see errors in the plugin UI, but **all other commands work normally**.

### Setting up optional API keys

**Google Developer Knowledge** (for `/arckit:gcp-research`):

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey)
2. Set the environment variable: `export GOOGLE_API_KEY="your-key-here"`

**Data Commons** (for data statistics lookups):

1. Get an API key from [datacommons.org](https://datacommons.org)
2. Set the environment variable: `export DATA_COMMONS_API_KEY="your-key-here"`

## Data and Privacy

ArcKit collects no usage data. It has no analytics and no account, and it runs no server of its own. Everything it writes stays in your repository: the artefacts under `projects/`, and the session log, telemetry and health report the hooks keep under `.arckit/memory/` on your machine.

The plugin sends data to other services only in these cases:

| When | Where it goes | What is sent |
|------|---------------|--------------|
| A command queries one of the six bundled research MCP servers (table above) | AWS Knowledge (`knowledge-mcp.global.api.aws`), Microsoft Learn (`learn.microsoft.com`), Google Developer Knowledge (`developerknowledge.googleapis.com`), Data Commons (`api.datacommons.org`), govreposcrape (`govreposcrape-api-1060386346356.us-central1.run.app`), UK Tenders (`tenders.run.cns.me`) | The search terms and document IDs Claude passes to that server's tools, which can include wording taken from your requirements. The Google and Data Commons servers also receive the API key you configure. Each service's own privacy policy applies |
| `/arckit:trello` exports a backlog | Atlassian's Trello MCP server (`mcp.trello.com`) | The backlog's stories, descriptions and acceptance criteria, written to a board in your Trello account under your own sign-in. Atlassian's privacy policy applies |
| Each session starts | GitHub API (`api.github.com`) | One anonymous request for the latest ArcKit release, to tell you when an update is available. No project data is sent |
| You run `/arckit:trello` | Trello API (`api.trello.com`) | Your backlog's epics, stories and acceptance criteria, sent with the Trello key and token you provide |
| A research command uses web search or fetch | The sites Claude searches or fetches | Search queries and URLs, through Claude's own web tools |

No hook approves a permission request. Each command and skill pre-approves what it needs through its own `allowed-tools` rules, which Claude Code applies only while that command runs: reading the plugin's own files (`Read(/${CLAUDE_PLUGIN_ROOT}/**)`, for its templates, references and schemas, which sit outside your working directory) and running the plugin's own scripts. Your own deny rules still take precedence. MCP tool calls ask the first time; to stop the prompts for a server, add it to `permissions.allow`, for example `"mcp__plugin_arckit_aws-knowledge"`. Before running ArcKit on sensitive material, see [`docs/ENFORCEMENT.md`](docs/ENFORCEMENT.md) and the privacy policy at <https://arckit.org/privacy.html>.

## Migration from CLI

If you previously used `arckit init --ai claude`:

```bash
# Remove CLI-generated files (plugin replaces them)
rm -rf .claude/commands/arckit.*.md
rm -rf .claude/agents/arckit-*.md
rm -rf .arckit/templates/
rm -rf .arckit/scripts/

# Keep your project data
# projects/ directory stays (user data)
```

> **Note:** The ArcKit CLI no longer distributes Claude Code commands. Claude Code users should use this plugin instead.

## For Gemini/Codex Users

This plugin is for Claude Code. For other AI assistants:

- **Gemini CLI**: Install the [ArcKit Gemini extension](https://github.com/tractorjuice/arckit-gemini) (`gemini extensions install https://github.com/tractorjuice/arckit-gemini`)
- **Codex CLI**: Install the ArcKit CLI (`uv tool install arckit-cli --from git+https://github.com/tractorjuice/arc-kit.git`, then `arckit init --ai codex`)

## Links

- [Repository](https://github.com/tractorjuice/arckit-claude)
- [Documentation](https://tractorjuice.github.io/arc-kit)
- [Changelog](https://github.com/tractorjuice/arckit-claude/blob/main/CHANGELOG.md)

## License

MIT
