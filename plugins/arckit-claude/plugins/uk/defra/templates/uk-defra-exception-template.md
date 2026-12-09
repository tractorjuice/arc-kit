# Defra Guardrail Exception Request: [GUARDRAIL_ID] for [SERVICE_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-defra:uk-defra-exception`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-defra:uk-defra-exception` command | PENDING | PENDING |

---

## About this draft

This is a draft request for an exception to a Defra architecture guardrail, in Defra's exception request template, for the team to send to the Technical Design Authority.

- **A draft, not a decision.** It was prepared with ArcKit's community Defra overlay, which Defra did not make or endorse. ArcKit has not sent it. Only the Technical Design Authority approves or declines an exception, and records it on the exception register.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before the team sends it. People are named by role; add names before sending.
- **Draft guardrails.** Defra marks its guardrails draft.

| Field | Value |
|---|---|
| **Guardrail** | [GR-XXX-nn] [Title], level [Must] |
| **Route** | [The Technical Design Authority: this request and an ADR] [and the security exception process, with a security risk record] |
| **Found by** | [Document ID of the assessment that found the gap, or the user] |
| **Live register checked** | [Yes, on YYYY-MM-DD: no entry for this guardrail and service / Yes: entries listed below / No: not checked] |

### Source currency

| Check | Result |
|---|---|
| Snapshots used | `defra-architecture-guardrails.md`, `defra-ai-guardrails.md` and `defra-architecture-governance.md`, built from the Defra architecture repository at commit [SHA] ([DATE]) |
| Live sources checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, drafted against the snapshot of {date}] |

---

## Exception request: [GUARDRAIL_ID] for [SERVICE_NAME]

| | |
| --- | --- |
| Guardrail | [GR-XXX-nn Title, as Defra gives it] |
| Service / product | [SERVICE_NAME] |
| Requested by | [Role, e.g. Service owner] |
| SDA view | [Supports / Does not support / Not consulted] |
| Duration requested | Until [YYYY-MM-DD] (maximum 12 months) |

### What we propose instead

[The alternative, and how it meets the intent of the guardrail's rationale, citing the ADR or design that records it.]

### Why the guardrail cannot be met

[The user, business, technical, commercial or timing reason. If cost, the estimated cost of meeting the guardrail, or PENDING.]

### Risks and mitigations

| Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- |
| [Risk of running outside the guardrail] | [Low / Medium / High] | [Low / Medium / High] | [Mitigation or compensating control] | [Role] |

### Route back to the guardrail

[What would need to change for the service to meet the guardrail, and when: before the date in the header.]

### Related

- ADR: [Document ID / PENDING: record the decision with /arckit:adr]
- Threat model: [Document ID or link / PENDING]
- Security risk record (if a security control is affected): [Risk ID / Not applicable / PENDING]

---

## Before you send it

Defra's list of what a good exception request includes, from "Exceptions to guardrails":

| Point | In this draft |
|---|---|
| The guardrail id and what you propose instead | [Yes / No: what is missing] |
| Why the guardrail cannot be met - the user, business, technical or commercial reason | [ ] |
| The risks of the exception and how you will manage them | [ ] |
| How long the exception is needed, and what would let you return to the guardrail | [ ] |
| The cost of meeting the guardrail, if that is the reason | [ ] |

- [ ] The solution design authority has seen it, and its view is in the header
- [ ] The ADR exists and is linked
- [ ] Names have been added in place of roles
- [ ] Nothing in it would help an attacker (Defra publishes its register, except security-sensitive details)

## How it will be decided

[From Defra's pages: the TDA aims to decide within 10 working days of a complete request, and urgent requests can be handled out of cycle by the chair; exceptions are time-limited, normally to no more than 12 months, and reviewed before renewal; approved exceptions go on the exception register. Where the security exception process applies, who accepts the residual risk at its level.]

| Item | Value |
|---|---|
| Outcome | [PENDING: recorded by the Technical Design Authority] |
| Exception register ID | [PENDING: assigned on approval] |
| Expiry | [PENDING: set on approval] |

## Exceptions to the same guardrail

[Entries on Defra's published register for this guardrail, for this or other services, or "None found". Defra says: "If several teams need the same exception, the guardrail is probably wrong."]

## Items needing confirmation

| # | Item | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | SDA view | [PENDING: consult the solution design authority before sending] | [The principal architect for the delivery group] |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Duration / SDA view / Reason] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| DEFRA-EXC | Exceptions to guardrails | Defra | The route and what a good request includes |
| DEFRA-EXT | Guardrail exception request template | Defra | The request's structure |
| DEFRA-GR | [The guardrail's area page] | Defra | The guardrail and its rationale |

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

**Generated by**: ArcKit `/arckit-uk-defra:uk-defra-exception` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
