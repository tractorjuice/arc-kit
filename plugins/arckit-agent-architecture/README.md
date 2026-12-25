# ArcKit — AI Agent Architecture Overlay

6 slash commands and the `agent-architecture` build recipe for designing, governing, and securing autonomous AI agent programs:

| Command | Doc Type | Description |
|---------|----------|-------------|
| `/arckit-agent-architecture:agent-inventory` | `AAGI` | Agent inventory and capabilities assessment, with discovery of unregistered agents |
| `/arckit-agent-architecture:agent-design` | `AAGR` | Agent design patterns and architecture decisions |
| `/arckit-agent-architecture:agent-governance` | `AAOV` | Governance frameworks, human oversight, delegation and action authority, lifecycle assurance, and a regulatory profile per deployment |
| `/arckit-agent-architecture:agent-integration` | `AAIN` | Agent-to-agent integration, inter-agent contracts, message protocols, and failure isolation |
| `/arckit-agent-architecture:agent-security` | `AASE` | Agent security hardening, sandboxing, permission models, policy enforcement and agentic incident response, one document per agent, toolset or AI coding tool in `agent-security/` |
| `/arckit-agent-architecture:agent-maturity` | `AAMT` | Agent maturity model and continuous improvement |

Recipe: `agent-architecture` (foundation artefacts → inventory → design → governance → security → integration → optional maturity assessment). Security reads the governance framework and integration reads both, so the three run in that order. The AI Playbook assessment runs before governance, so the governance crosswalk can link it; re-run the AI Playbook assessment after governance to read each deployment's regulatory profile.

## Requires arckit core plugin

```bash
claude plugin install arckit-agent-architecture --marketplace tractorjuice/arckit-claude
```

This adds the `arckit-claude` marketplace if you haven't added it and installs `arckit` (core) with the plugin. It needs Claude Code 2.1.319 or later.

On Claude Code v2.1.143+, `claude plugin disable arckit` will refuse with a copy-pasteable disable-chain hint while `arckit-agent-architecture` is enabled. Without `arckit` (core), the recipe will not resolve foundation commands (`arckit:principles`, `arckit:requirements`, etc.) and `validate-arc-filename` will not recognise agent architecture doc-type codes (`AAGI`, `AAGR`, `AAOV`, `AAIN`, `AASE`, `AAMT`).

## Scope

**In scope (v1)**: Autonomous AI agent programs — single agents, multi-agent chains, swarms, and hierarchical systems. Covers design, governance, integration, security, and maturity assessment.

**Out of scope**: General-purpose LLM evaluation/benchmarking (deferred to a separate overlay), hardware/infrastructure deployment (cloud, edge, on-prem), regulatory compliance frameworks (covered by sibling overlays such as `arckit-us`).

## Data

This overlay adds commands, templates and reference material only. It sends no data of its own, and it has no hooks and no MCP servers. Its commands run in Claude alongside the `arckit` core plugin, whose README lists what that plugin sends and when. Privacy policy: <https://arckit.org/privacy.html>.

## Maintainer

`[COMMUNITY]` — community-contributed overlay. Recruiting domain co-maintainer for agent architecture expertise.
