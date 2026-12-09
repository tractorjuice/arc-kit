# Defra AI Guardrails Assessment: [SERVICE_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-defra:uk-defra-ai-guardrails`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-defra:uk-defra-ai-guardrails` command | PENDING | PENDING |

---

## Scope of this assessment

This document assesses [SERVICE_NAME] against Defra's architecture guardrails for artificial intelligence (GR-AI-01 to GR-AI-11), using the evidence Defra asks for in the service's current phase.

- **Draft guardrails.** Defra marks the AI guardrails draft. A gap here is something to discuss with the solution design authority, not an audit failure.
- **Not a Defra decision.** It was prepared with ArcKit's community Defra overlay, which Defra did not make or endorse. It was checked against Defra's public toolkit and guardrails only; where those and wider Defra policy seem to conflict, Defra policy takes precedence. It never confirms that a tenancy, agreement or exception is approved.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.

| Field | Value |
|---|---|
| **Service** | [SERVICE_NAME] |
| **Phase assessed** | [Discovery / Alpha / Beta / Live] ([where this came from]) |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`)] |
| **Not read** | [None / documents classified OFFICIAL-SENSITIVE or above, or holding personal data, listed below] |
| **Assessment date** | [YYYY-MM-DD] |

### What the service does

| Characteristic | Answer | Source |
|---|---|---|
| AI agents that take actions through tools | [Yes / No / Not confirmed: assessed as present] | [Document, user, default] |
| AI informs decisions with legal or significant effects | [Yes / No / Not confirmed: assessed as present] | [ ] |
| AI that the public interacts with, or that significantly influences a decision with a public effect | [Yes / No / Not confirmed: assessed as present] | [ ] |
| A supplier uses AI coding assistants on the work | [Yes / No / Not confirmed: assessed as present] | [ ] |
| Generative AI in decision making, or a use of AI new to Defra | [Yes / No / Not confirmed: assessed as present] | [ ] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `defra-ai-guardrails.md`, built from the Defra architecture repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, assessed against the snapshot of {date}] |

---

## Executive Summary

[Two short paragraphs. First: what the service uses AI for, its phase, and the overall position against the guardrails in plain words, Musts first. Second: the gaps that matter most and what would close them, naming any that need an exception from the Technical Design Authority.]

### Position against the AI guardrails

| ID | Guardrail | Level | Status |
|---|---|---|---|
| GR-AI-01 | Consider AI first | Should | [Status] |
| GR-AI-02 | Use approved AI services and tenancies | Must | [Status] |
| GR-AI-03 | Keep a human accountable | Must | [Status] |
| GR-AI-04 | Be transparent | Must | [Status] |
| GR-AI-05 | Evaluate, monitor and threat model | Should | [Status] |
| GR-AI-06 | Talk to the TDA about novel use | Should | [Status] |
| GR-AI-07 | Suppliers use AI coding assistants openly and safely | Should | [Status] |
| GR-AI-08 | Give agents the least privilege they need | Should | [Status] |
| GR-AI-09 | Get human approval for consequential actions | Should | [Status] |
| GR-AI-10 | Keep an audit trail of what agents do | Should | [Status] |
| GR-AI-11 | Defend agents against prompt injection | Should | [Status] |

[If the live source shows a guardrail added, withdrawn or changed in level, use the live set here and say so in Source currency.]

---

## Assessment by guardrail

| ID | Status | Evidence expected now | Evidence found | Gap and action | Route if not met | Lead roles |
|---|---|---|---|---|---|---|
| GR-AI-01 | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable for this phase: starts in {phase}] | [Defra's evidence for this phase, quoted; for a guardrail whose phases have passed, its evidence for the last phase it applied in: "(alpha) ..."] | [Cited evidence] | [— or the gap, the action and the ArcKit command] | [Must: TDA exception and ADR / Should: ADR to the solution design authority] | [From the reference file] |

[One row for each guardrail, in order.]

## Agents

[Only when the service has AI agents, or it is not confirmed that it has none.]

| Agent | Tools it can call | Identity it acts under | Actions needing human approval | Where approval is enforced | Audit records |
|---|---|---|---|---|---|
| [Name] | [Tools] | [Workload identity / user's identity / not known] | [Actions with legal, financial or significant effects, or that cannot easily be undone] | [Tool layer / prompt only / not designed] | [What is logged, where] |

## Mappings for a service assessment

| ID | Service Standard points | Technology Code of Practice points | Secure by Design principles |
|---|---|---|---|
| GR-AI-01 | [From the reference file, or —] | [ ] | [ ] |

[One row for each guardrail.]

---

## Gaps and routes

| # | Guardrail | Level | Gap | Route | Owner |
|---|---|---|---|---|---|
| 1 | [GR-AI-nn] | [Must / Should] | [What is missing] | [Exception request and ADR to the Technical Design Authority / ADR to the solution design authority] | [Role] |

## Items needing confirmation

| # | Guardrail | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | GR-AI-02 | [PENDING: confirm the tenancy or enterprise agreement each AI service runs under is approved] | [AICE / the service's technical architect] |

## Not read

| Document | Classification or reason | How to include it |
|---|---|---|
| [None] | — | — |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Phase / Rule out / Decisions] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| GR-AI | Artificial intelligence guardrails | Defra | Every guardrail in this assessment |
| DEFRA-EXC | Exceptions to guardrails | Defra | Routes for gaps |
| DEFRA-AIT | AI digital toolkit: Deliver with AI | Defra | The toolkit pages each guardrail points to |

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

**Generated by**: ArcKit `/arckit-uk-defra:uk-defra-ai-guardrails` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
