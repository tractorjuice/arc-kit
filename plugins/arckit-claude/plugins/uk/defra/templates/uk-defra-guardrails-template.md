# Defra Architecture Guardrails Assessment: [SERVICE_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-defra:uk-defra-guardrails`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-defra:uk-defra-guardrails` command | PENDING | PENDING |

---

## Scope of this assessment

This document assesses [SERVICE_NAME] against Defra's architecture guardrails, using the evidence Defra asks for in the service's current phase.

- **Draft defaults, not a gate.** Defra calls the guardrails "opinionated, good-practice defaults", marks them draft and says they are not a gate. A gap here is something to discuss with the solution design authority, not an audit failure.
- **Not a Defra decision.** It was prepared with ArcKit's community Defra overlay, which Defra did not make or endorse. It was checked against Defra's public guardrails only; where those and wider Defra policy seem to conflict, Defra policy takes precedence. It never confirms that an exception is approved.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.

| Field | Value |
|---|---|
| **Service** | [SERVICE_NAME] |
| **Kind of service** | [A digital service Defra builds / commercial off-the-shelf product or software as a service / data or reporting platform / a service an arm's length body runs: applicability to be confirmed with the solution design authority] |
| **Phase assessed** | [Discovery / Alpha / Beta / Live] ([where this came from]) |
| **Areas assessed** | [All / the area named] |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`)] |
| **Not read** | [None / documents classified OFFICIAL-SENSITIVE or above, or holding personal data, listed below] |
| **Assessment date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshots used | `defra-architecture-guardrails.md` and `defra-ai-guardrails.md`, built from the Defra architecture repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, assessed against the snapshot of {date}] |

---

## Executive Summary

[Two short paragraphs. First: the service, its phase and the overall position in plain words: whether it is inside the guardrails, and the Musts not met. Second: the gaps that matter most, the route each takes, and what would close them.]

### Self-assurance

Defra's checklist from "Self-assure in 10 minutes". A box is ticked only where the assessment below shows it met. A guardrail that starts in a later phase does not count against its box; a box whose guardrails all start later reads "Not yet: starts in {phase}" and is not a gap.

| # | Checklist point | Ticked | Evidence |
|---|---|---|---|
| 1 | The service maps to one or more business capabilities and we have checked the technology capabilities for something to reuse | [Yes / No / Not yet: starts in {phase}] | [ ] |
| 2 | We are hosting on a strategic platform (`GR-HOST-01`) or have an agreed exception | [Yes / No / Not yet: starts in {phase}] | [ ] |
| 3 | Code is in a Defra GitHub organisation and public unless there is a recorded reason (`GR-OPEN-01`) | [Yes / No / Not yet: starts in {phase}] | [ ] |
| 4 | We use the strategic identity services for customers and staff (`GR-IAM-01`, `GR-IAM-02`) | [Yes / No / Not yet: starts in {phase}] | [ ] |
| 5 | Our APIs are documented with OpenAPI or AsyncAPI (`GR-API-02`) | [Yes / No / Not yet: starts in {phase}] | [ ] |
| 6 | We know who owns each data set we create or use, and we use authoritative sources (`GR-DATA-01`, `GR-DATA-02`) | [Yes / No / Not yet: starts in {phase}] | [ ] |
| 7 | We have a current threat model (`GR-SEC-02`) and a DPIA where personal data is involved (`GR-DATA-06`) | [Yes / No / Not yet: starts in {phase}] | [ ] |
| 8 | Logs, metrics and alerts flow to the platform's observability tooling (`GR-OPS-01`) | [Yes / No / Not yet: starts in {phase}] | [ ] |
| 9 | The service meets WCAG 2.2 AA and uses the GOV.UK Design System (`GR-FE-01`, `GR-FE-02`) | [Yes / No / Not yet: starts in {phase}] | [ ] |
| 10 | Significant decisions are recorded as ADRs (`GR-DEV-09`) | [Yes / No / Not yet: starts in {phase}] | [ ] |

**Reading**: [Every box ticked or not yet due: inside the guardrails, and can proceed with the solution design authority / Not every box ticked: the route for each gap is under "Gaps and routes"]. [Where the documents show novel or cross-cutting work, say it goes to the Technical Design Authority whatever the checklist shows.]

### Position by area

| Area | Guardrails | Must | Met | Partly met or Planned | Not met | Not evidenced | Not applicable this phase |
|---|---|---|---|---|---|---|---|
| Choosing technology | 6 | 3 | [n] | [n] | [n] | [n] | [n] |
| Hosting and platforms | 7 | 1 | [n] | [n] | [n] | [n] | [n] |
| Software development | 9 | 1 | [n] | [n] | [n] | [n] | [n] |
| APIs and integration | 8 | 1 | [n] | [n] | [n] | [n] | [n] |
| Identity and access | 6 | 5 | [n] | [n] | [n] | [n] | [n] |
| Data | 11 | 2 | [n] | [n] | [n] | [n] | [n] |
| Security | 9 | 8 | [n] | [n] | [n] | [n] | [n] |
| Observability and operations | 7 | 1 | [n] | [n] | [n] | [n] | [n] |
| Front end and accessibility | 7 | 3 | [n] | [n] | [n] | [n] | [n] |
| Open source and working in the open | 5 | 1 | [n] | [n] | [n] | [n] | [n] |
| Artificial intelligence | 11 | 3 | [n] | [n] | [n] | [n] | [n] |
| Sustainability | 5 | 0 | [n] | [n] | [n] | [n] | [n] |
| Products and platforms | 4 | 0 | [n] | [n] | [n] | [n] | [n] |
| Digital first and end-to-end services | 3 | 0 | [n] | [n] | [n] | [n] | [n] |
| Field working and devices | 4 | 0 | [n] | [n] | [n] | [n] | [n] |

[If the live source shows a guardrail added, withdrawn or changed in level, use the live counts here and say so in Source currency. With `--area`, keep only the area assessed.]

### Guardrails a tool can check

| Guardrail | What the guardrail check looks for | Found in the repository |
|---|---|---|
| GR-OPEN-02 | A `LICENCE` file with the Open Government Licence or MIT licence | [Yes, cited / No / No repository given] |
| GR-DEV-08 | The README explains how to run, test and deploy the service, and links to its ADRs | [ ] |
| GR-API-02 | OpenAPI 3 and AsyncAPI documents in the repository are well formed | [ ] |
| GR-OPEN-03 | Secret scanning and push protection are on | [Not evidenced in the repository: confirm in the repository's settings] |
| GR-DEV-03 | The default branch is protected | [Not evidenced in the repository: confirm in the repository's settings] |
| GR-DEV-06 | Dependabot or Renovate is configured | [ ] |
| GR-DEV-09 | Decision records in `docs/adr` | [ ] |

[Whether the repository already runs Defra's guardrail check. Passing it, Defra says, "is not the same as meeting the guardrails".]

---

## Assessment by guardrail

[REPEAT FOR EACH AREA ASSESSED, IN DEFRA'S ORDER]

### [Area]

| ID | Guardrail | Level | Status | Evidence |
|---|---|---|---|---|
| [GR-XXX-nn] | [Title, as Defra gives it] | [Must / Should / Could] | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable for this phase: starts in {phase}] | [Cited evidence, or —] |

[One row for each guardrail in the area, in Defra's order.]

[END REPEAT]

## Findings

[One block for each guardrail that applies in this phase and is not Met, in Defra's order.]

### [GR-XXX-nn] [Title]

| Field | Finding |
|---|---|
| Level | [Must / Should / Could] |
| Status | [Status] |
| Evidence expected now | [Defra's evidence for this phase, quoted; for a guardrail whose phases have passed, its evidence for the last phase it applied in: "(alpha) ..."] |
| Evidence found | [Cited evidence, or none] |
| Gap and action | [What is missing, the smallest action that would close it, and the ArcKit command] |
| Route if not met | [Must: exception request (`/arckit-uk-defra:uk-defra-exception GR-XXX-nn`) and ADR to the Technical Design Authority / Should: ADR to the solution design authority / Could: none] |
| Lead roles | [From the reference file] |

---

## Gaps and routes

| # | Guardrail | Level | Gap | Route | Owner |
|---|---|---|---|---|---|
| 1 | [GR-XXX-nn] | [Must / Should] | [What is missing] | [Exception request and ADR to the Technical Design Authority / ADR to the solution design authority / security exception process as well] | [Role] |

## Items needing confirmation

| # | Guardrail | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | [GR-XXX-nn] | [PENDING: ...] | [The solution design authority / the CDP team / the service owner] |

## Not read

| Document | Classification or reason | How to include it |
|---|---|---|
| [None] | — | — |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Phase / Kind] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| DEFRA-GR | Guardrails | Defra | Every guardrail in this assessment |
| DEFRA-ROUTE | Which route do I take? | Defra | Routes for gaps |
| DEFRA-EXC | Exceptions to guardrails | Defra | Routes for Must and Should gaps |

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

**Generated by**: ArcKit `/arckit-uk-defra:uk-defra-guardrails` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
