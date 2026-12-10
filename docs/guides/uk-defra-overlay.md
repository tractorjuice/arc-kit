# UK Defra Overlay Guide

> **Overlay Origin**: Community-contributed, experimental | **Domain co-maintainer**: recruiting | **ArcKit Version**: [VERSION]

The UK Defra Overlay adds eight commands built from two public Defra sources:

- the **AI digital toolkit**, <https://digital.defra.gov.uk/ai-toolkit>, run by Defra's AI Capability and Enablement team (AICE). It sets the rules for building with AI: which tools teams use, what data can go into them, the security gates AI-written code must clear, and how AICE decides whether AI suits an idea.
- the **architecture guardrails, principles and governance**, <https://defra.github.io/architecture/>. 102 guardrails in 15 areas, from hosting and identity to data, security and AI, set Defra's defaults for designing, building and running services. The DDTS doctrine and eight Strategic Architecture Principles sit above them, and the governance pages say when a team self-assures, goes to its solution design authority or comes to the Technical Design Authority.

The overlay turns these into ArcKit documents. It is not made or endorsed by Defra.

---

## The eight commands

| Command | What it does | Document |
|---|---|---|
| [`/arckit:uk-defra-ai-triage`](uk-defra-ai-triage.md) | Checks whether AI is right for an idea, the way AICE scores a request | `ARC-{NNN}-DEFAITRI` |
| [`/arckit:uk-defra-ai-delivery`](uk-defra-ai-delivery.md) | Assesses how the team and its suppliers use AI tools to build the service | `ARC-{NNN}-DEFAIDEL` |
| [`/arckit:uk-defra-ai-guardrails`](uk-defra-ai-guardrails.md) | Assesses a service that uses AI against the eleven AI guardrails | `ARC-{NNN}-DEFAIGR` |
| [`/arckit:uk-defra-ai-agents`](uk-defra-ai-agents.md) | Checks the design of a service's AI agents against the four agentic guardrails and the toolkit's agent guidance | `ARC-{NNN}-DEFAIAG` |
| [`/arckit:uk-defra-guardrails`](uk-defra-guardrails.md) | Assesses a service against all of Defra's architecture guardrails, with the self-assurance checklist | `ARC-{NNN}-DEFGR` |
| [`/arckit:uk-defra-exception`](uk-defra-exception.md) | Drafts a request for an exception to a Must guardrail, in Defra's template | `exceptions/ARC-{NNN}-DEFEXC-001` |
| [`/arckit:uk-defra-tda`](uk-defra-tda.md) | Drafts a Technical Design Authority submission, in Defra's template | `ARC-{NNN}-DEFTDA` |
| [`/arckit:uk-defra-principles`](uk-defra-principles.md) | Adopts the DDTS doctrine and Defra's architecture principles as the principles every project is checked against | `ARC-000-PRIN` |

## Where to start

1. Run `/arckit:uk-defra-principles` once for the repository. ArcKit's design reviews then check against Defra's principles.
2. For a new idea, run `/arckit:uk-defra-ai-triage` before anything is built. It drafts the answers to send to AICE and records the options considered.
3. If the team uses AI tools to build software, run `/arckit:uk-defra-ai-delivery`.
4. In each phase, run `/arckit:uk-defra-guardrails`. Its self-assurance checklist says whether the design is inside the guardrails.
5. If the service uses AI, run `/arckit:uk-defra-ai-guardrails` too, and `/arckit:uk-defra-ai-agents` if it has agents.
6. For each Must guardrail the service can't meet, run `/arckit:uk-defra-exception`. For novel or cross-cutting work, or an exception, run `/arckit:uk-defra-tda`. Both are drafts for the team to check and send.

The core ArcKit commands fill most gaps these find: `/arckit:adr`, `/arckit:atrs`, `/arckit:ai-playbook`, `/arckit:diagram`, `/arckit:dpia` and `/arckit:secure`.

## Before a Defra team uses ArcKit

Defra's tools radar lists the Claude Code plugin marketplace as Exploring: "Plugins are not yet approved for delivery." Its Model Context Protocol page allows two MCP servers, SonarQube and Playwright. In Claude Code, ArcKit is a plugin, and its core plugin ships seven MCP servers that are not on that list. ArcKit's versions for other AI tools configure servers from the same list, and a tool not on the radar has not been looked at yet.

So before using ArcKit on delivery work, confirm the use with AICE and turn ArcKit's MCP servers off in the tool's MCP settings (`/mcp` in Claude Code). None of this overlay's commands needs them. `/arckit:uk-defra-ai-delivery` reports both points until they are done.

## Install

```text
/plugin install arckit-uk-defra@arckit-claude
```

It needs the `arckit` core plugin and is off by default, like every overlay.

---

## Source

The overlay quotes Defra's text from two public repositories, both under the Open Government Licence v3.0: <https://github.com/DEFRA/service-manual-ui> (the toolkit, snapshot of 9 December 2026) and <https://github.com/DEFRA/architecture> (the guardrails, principles and governance, snapshot of 14 October 2026). Before writing, each command asks GitHub which commits have touched those sources since the snapshot, and a document records anything that has changed.

The guardrail and principle identifiers (`GR-AI-04`, `GR-PRIN-06`) are Defra's. The toolkit's rules have no numbers, so the commands cite one by page and heading, such as "Security: Check for embedded credentials".

## What it cannot see

The toolkit and the guardrails point to Defra material that isn't public: the AI governance page, the AI DPIA screening form, the Core Delivery Platform's Bedrock documentation, which tenancies are approved, which plugins AICE has vetted, Technical Design Authority outcomes and meeting dates, the technology capability catalogue, a supplier's agreed list of AI tools, and which guardrails apply to commercial products, data platforms and arm's length bodies. The overlay never says what these contain or that a service complies with them. It records each such item as pending, with the role who can confirm it.

## Status

Every document the overlay writes is AI-assisted. Defra's toolkit asks for human review of AI output, so documents stay in DRAFT until someone reviews and approves them. Defra marks the guardrails and governance pages draft too. The exception request and TDA submission are drafts: ArcKit sends nothing and never fills in a decision.

The overlay is experimental and looking for a co-maintainer from Defra's digital, data and technology community. Raise issues at <https://github.com/tractorjuice/arc-kit/issues>.
