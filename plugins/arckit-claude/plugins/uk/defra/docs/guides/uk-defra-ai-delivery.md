# Defra AI Delivery Assessment Guide

> **Command**: `/arckit-uk-defra:uk-defra-ai-delivery` | **Overlay**: [UK Defra AI Overlay](uk-defra-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Assesses how a delivery team and its suppliers use AI tools to **build** a service, against the rules in Defra's AI digital toolkit and the guardrail on supplier use of AI coding assistants, GR-AI-07.

The toolkit's starting point is that any AI tool can be used as long as the data put into it follows the rules. Its other rules cover:

- **Tools**: check the radar, turn off model training and chat history, and remember AI hidden in everyday tools
- **Data**: what can go into a public tool, an enterprise tool in the Defra tenant or a Defra-hosted model; which devices; removing personal data
- **Security**: review AI-written code for known vulnerabilities, check for embedded credentials, stop AI tools reading secrets, static analysis with SonarQube, dependency scanning, and human review
- **MCP servers and plugins**: only SonarQube and Playwright are approved, pinned to a version, with tokens kept out of files; Claude Code plugins are not yet approved for delivery
- **Incidents**: report to your line manager and the information asset owner first, and a personal data breach to the ICO within 72 hours where needed

AI inside the service is covered by `/arckit-uk-defra:uk-defra-ai-guardrails`, `/arckit:ai-playbook` and `/arckit:atrs`.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-DEFAIDEL-v1.0.md`, holding:

- a register of the AI tools in use, with each one's radar status, tool type, the most sensitive data it sees and whether the toolkit allows that
- a table of MCP servers: approved or not, pinned or not, how tokens are held
- a status, evidence, gap and owner for each rule, cited by toolkit page and heading
- the incident route, and how much AI-assisted work is disclosed in commits and pull requests
- the risks this leaves, ready for `/arckit:risk`

## Usage

```text
/arckit-uk-defra:uk-defra-ai-delivery 001
/arckit-uk-defra:uk-defra-ai-delivery 001 --repo ../licence-checker GitHub Copilot, Claude Code
```

With `--repo`, the command finds AI tool configuration (`copilot-instructions.md`, `CLAUDE.md`, `AGENTS.md`), MCP server configuration (`.mcp.json`, `.vscode/mcp.json`), ignore files, SonarQube, secret and dependency scanning, and counts commits with an AI marker. It reads files and history only, and runs nothing. It reports where a secret or personal data is, never the value.

## What it asks

Four things only the team knows. Each defaults to "not confirmed", which the document records as pending:

- the most sensitive data the team's AI tools see
- whether people use the tools only on Defra-managed devices
- whether model training and chat history are off in every tool
- whether a delivery partner uses AI coding assistants, and whether those tools are agreed with the Defra engagement lead

## ArcKit itself

ArcKit runs inside an AI coding tool, and the toolkit's rules apply to that tool like any other. In Claude Code, ArcKit is a plugin, and the radar lists Claude Code plugins as not yet approved for delivery. ArcKit also brings MCP servers that are not on Defra's approved list. The command records the tool running ArcKit in the tools register and ArcKit's MCP servers in the MCP table, and reports both as not met until the team has confirmed its use with AICE and turned the servers off in the tool's MCP settings (`/mcp` in Claude Code).

## Things it will not do

- Say a tool, tenancy or plugin is approved. That is for AICE; the document records it as pending until you or a project document says so.
- Discourage AI use. The toolkit encourages it; gaps are reported as things to put in place.
- Decide whether something is an incident. If the evidence suggests data has already gone where it shouldn't, the summary says so first and points to the toolkit's incident page.

## Related commands

- `/arckit-uk-defra:uk-defra-ai-guardrails`: the AI guardrails for the service itself
- `/arckit:risk`: record the AI delivery risks
- `/arckit:adr`: record which AI tools the team uses, for what, and with which settings
- `/arckit:secure`: secret scanning, static analysis and dependency scanning are Secure by Design controls too
