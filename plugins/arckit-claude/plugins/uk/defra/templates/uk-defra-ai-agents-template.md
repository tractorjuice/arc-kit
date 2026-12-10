# Defra AI Agent Design Assessment: [SERVICE_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-defra:uk-defra-ai-agents`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-defra:uk-defra-ai-agents` command | PENDING | PENDING |

---

## Scope of this assessment

This document checks the design of [SERVICE_NAME]'s AI agents against Defra's agentic AI guardrails (GR-AI-08 to GR-AI-11) and the AI toolkit's page "Working with AI agents".

- **Draft guardrails, new ground.** Defra marks the AI guardrails draft, and the toolkit page shares what teams have learned so far. A gap here is something to discuss with AICE and the solution design authority, not an audit failure.
- **Not a Defra decision.** It was prepared with ArcKit's community Defra overlay, which Defra did not make or endorse. It was checked against Defra's public toolkit and guardrails only; where those and wider Defra policy seem to conflict, Defra policy takes precedence. It never confirms that a platform, server or exception is approved.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.

| Field | Value |
|---|---|
| **Service** | [SERVICE_NAME] |
| **Phase assessed** | [Discovery / Alpha / Beta / Live] ([where this came from]) |
| **Agent platform** | [Platform, with its radar status / PENDING: confirm the agent platform with AICE] |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`)] |
| **Not read** | [None / documents classified OFFICIAL-SENSITIVE or above, or holding personal data, listed below] |
| **Assessment date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshots used | `defra-ai-guardrails.md` and `defra-ai-toolkit-guidance.md`, built at commits [SHA] and [SHA] ([DATES]) |
| Live sources checked | [Yes, on YYYY-MM-DD: no changes since the snapshots / Yes: changed, see below / No: live sources not checked, assessed against the snapshots of {dates}] |

---

## Executive Summary

[Two short paragraphs. First: what the agents do, the actions they can take and the overall position, consequential actions first. Second: the gaps that matter most, where approval is or is not enforced, and what would close them.]

### Position against the agentic guardrails

| ID | Guardrail | Level | Status |
|---|---|---|---|
| GR-AI-08 | Give agents the least privilege they need | Should | [Status] |
| GR-AI-09 | Get human approval for consequential actions | Should | [Status] |
| GR-AI-10 | Keep an audit trail of what agents do | Should | [Status] |
| GR-AI-11 | Defend agents against prompt injection | Should | [Status] |

---

## The agents

| Agent | Purpose | Identity it acts under | How it connects | Data it reads (classification) | Untrusted inputs | Source |
|---|---|---|---|---|---|---|
| [Name] | [What it does] | [Its own workload identity / the signed-in user's identity / a shared service account / not known] | [MCP / direct function calls / structured prompts or payloads / code execution] | [Data, classification] | [Documents, emails, web pages, form fields, tool results] | [Document or file] |

### Tools and actions

| Agent | Tool | Can it write, send, pay or delete? | Consequential? | Where a person approves | Enforced in the tool layer? |
|---|---|---|---|---|---|
| [Name] | [Tool] | [Read only / writes to {system} / sends / pays / deletes] | [Yes: legal, financial or significant effect, or hard to undo / No] | [Step, or none] | [Yes / Prompt instruction only / Not designed] |

### Not agents

| Component | Why it is not an agent |
|---|---|
| [None / a model that only returns text to a person who then acts] | [ ] |

---

## Assessment by guardrail

| ID | Status | Evidence expected now | Evidence found | Gap and action | Route if not met | Lead roles |
|---|---|---|---|---|---|---|
| GR-AI-08 | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable for this phase: starts in {phase}] | [Defra's evidence for this phase, quoted; for a guardrail whose phases have passed, its evidence for the last phase it applied in: "(alpha) ..."] | [Cited evidence, naming any agent short of it] | [— or the gap, the action and the ArcKit command] | [Should: ADR to the solution design authority] | [From the reference file] |

[One row for each of GR-AI-08 to GR-AI-11.]

## Assessment against the toolkit

| Rule (page: heading) | Status | Evidence | Gap and action |
|---|---|---|---|
| Working with AI agents: How agents handle identity and data | [Status] | [ ] | [ ] |
| Working with AI agents: Connecting an agent to data and tools | [Status] | [ ] | [ ] |
| Working with AI agents: Check your agent against expected answers | [Status] | [ ] | [ ] |
| Working with AI agents: See what your agent is doing | [Status] | [ ] | [ ] |
| Working with AI agents: Before you pick a platform | [Status] | [ ] | [ ] |
| Model Context Protocol (MCP): Approved MCP servers | [Status, or Not applicable where no agent uses MCP] | [ ] | [ ] |
| Model Context Protocol (MCP): Pinning the server version | [Status, or Not applicable] | [ ] | [ ] |
| Model Context Protocol (MCP): Keeping tokens safe | [Status, or Not applicable] | [ ] | [ ] |
| Security: Treat AI output as untrusted input | [Status] | [ ] | [ ] |
| Security: Check for embedded credentials | [Status] | [ ] | [ ] |
| Using data with AI: What you can put where | [Status] | [ ] | [ ] |
| Keeping data safe: Remove personal data from anything you put in | [Status] | [ ] | [ ] |

### Evaluations and traces

| Agent | Answer correctness tests | Behaviour validation tests | Baseline kept over time | Traces of each step |
|---|---|---|---|---|
| [Name] | [Where, how many cases, who agreed the answers / none] | [Checks the tools and data used / none] | [Yes / No] | [Platform traces / OpenTelemetry / none] |

### Novel use

[Whether the team has talked to the Technical Design Authority about its use of agents (GR-AI-06), from the documents. If not: `/arckit-uk-defra:uk-defra-tda`.]

---

## Gaps and routes

| # | Guardrail or rule | Agent | Gap | Route | Owner |
|---|---|---|---|---|---|
| 1 | [GR-AI-nn / Page: heading] | [Name] | [What is missing] | [ADR to the solution design authority / talk to AICE] | [Role] |

## Items needing confirmation

| # | Item | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | Agent platform | [PENDING: confirm the agent platform with AICE] | AICE |

## Not read

| Document | Classification or reason | How to include it |
|---|---|---|
| [None] | — | — |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Phase / Approval / Platform] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| GR-AI | Artificial intelligence guardrails: Agentic AI | Defra | GR-AI-08 to GR-AI-11 |
| DEFRA-AGT | AI digital toolkit: Working with AI agents | Defra | The toolkit's rules for agents |
| DEFRA-MCP | AI digital toolkit: Model Context Protocol (MCP) | Defra | Agents that connect through MCP |

### Document Register

| Doc ID | Filename | Type | Source Location | Description |
|--------|----------|------|-----------------|-------------|
| *None provided* | — | — | — | — |

### Citations

| Citation ID | Doc ID | Page/Section | Category | Quoted Passage |
|-------------|--------|--------------|----------|----------------|
| — | — | — | — | — |

### Unreferenced Documents

| Filename | Source Location | Reason |
|----------|-----------------|--------|
| — | — | — |

---

Contains public sector information licensed under the Open Government Licence v3.0.

**Generated by**: ArcKit `/arckit-uk-defra:uk-defra-ai-agents` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
