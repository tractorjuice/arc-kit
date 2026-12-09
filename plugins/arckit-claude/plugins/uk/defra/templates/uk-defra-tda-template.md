# Defra TDA Submission: [TITLE]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-defra:uk-defra-tda`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-defra:uk-defra-tda` command | PENDING | PENDING |

---

## About this draft

This is a draft submission to Defra's Technical Design Authority (TDA), in Defra's TDA submission template, for the team to send.

- **A draft, not an outcome.** It was prepared with ArcKit's community Defra overlay, which Defra did not make or endorse. ArcKit has not sent it. Only the TDA decides, and records its outcome in the architecture decision register.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before the team sends it. People are named by role; add names before sending.
- **Five pages.** Defra asks for no more than five pages. Sections 1 to 8 run to [n] words; the detail is in the documents they link.

| Field | Value |
|---|---|
| **Route from Defra's five questions** | [Technical Design Authority: {reasons} / Technology Governance Board, after the TDA / solution design authority or self-assurance: the TDA may not be needed] |
| **Meeting** | [YYYY-MM-DD: send by {5 working days before} / not booked] |

### Source currency

| Check | Result |
|---|---|
| Snapshots used | `defra-architecture-governance.md` and `defra-architecture-guardrails.md`, built from the Defra architecture repository at commit [SHA] ([DATE]) |
| Live sources checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, drafted against the snapshot of {date}] |

---

## TDA submission: [TITLE]

| | |
| --- | --- |
| Team / programme | [Team or programme] |
| Presenter(s) | [Roles, e.g. Technical architect, Product manager] |
| Delivery partner (if any) | [Partner / None] |
| Phase | [Discovery / Alpha / Beta / Live] |
| SDA consulted | [Yes / No - name] |
| What you need from the TDA | [Decision / Advice / Exception] |

### 1. Summary

[Two or three sentences: what you are doing, why, and what you need.]

### 2. Problem and outcomes

- User and business need: [From the documents]
- Business capabilities affected: [e.g. BC06 Enforce compliance, with why each applies]
- How success will be measured: [From the documents]

### 3. Why the TDA?

[Novel / cross-cutting / exception to a Must guardrail / technology capability gap / escalated by SDA, with the evidence for each that applies]

### 4. Options considered

| Option | Fits? | Why |
|---|---|---|
| [Do nothing or reuse what Defra already has] | [Yes / Partly / No] | [ ] |
| [Option] | [ ] | [ ] |

Strategic options from the technology capability catalogue: [PENDING: confirm the strategic options with Strategic Architecture]. Technology capabilities the work needs: [Level 2 capabilities from the capability map].

### 5. Proposed design

- Context diagram: [Document ID / the draft below]
- Container diagram: [Document ID / PENDING: draw with /arckit:diagram]
- Key integrations and data flows: [ ]
- Technology capabilities used (level 2, e.g. Security & Compliance, Enabling Platforms): [ ]

[A Mermaid context diagram, marked a draft, only where the project has no diagram.]

### 6. Guardrails

| Guardrail | Met? | Notes |
| --- | --- | --- |
| [GR-XXX-nn] | [Yes / No / Partly / Not evidenced] | [Status and Document ID of the assessment; exception request drafted] |

### 7. Risks

[The main risks. Security: the current threat model, linked, with its date. Data protection: the DPIA's status.]

### 8. Decisions and ADRs

| ADR | Title | Status |
|---|---|---|
| [Document ID] | [Title] | [Proposed / Accepted] |

---

## Before you send it

Defra's list of what good looks like in a submission, from the TDA page:

| Point | In this draft |
|---|---|
| The problem and outcome in plain English, and the business capabilities affected | [Yes / No: what is missing] |
| The options considered, including the strategic options from the handrail, and why you prefer one | [ ] |
| A context diagram and a container-level diagram (the C4 model works well) | [ ] |
| Which guardrails you meet and which you do not | [ ] |
| Risks, including security (a current threat model) and data protection | [ ] |
| What you need from the TDA - a decision, advice or an exception | [ ] |

- [ ] An architect has seen it ("Talk to us" is Defra's first step)
- [ ] The solution design authority has been consulted
- [ ] The decision is written as an ADR with status Proposed
- [ ] Names have been added in place of roles
- [ ] It goes at least 5 working days before the meeting, by the route on Defra's architecture decision records page, with the ADRs and diagrams

## After the meeting

| Item | Value |
|---|---|
| Outcome | [PENDING: Endorsed / Endorsed with conditions / Not endorsed / Escalated, recorded by the TDA] |
| Conditions and dates | [PENDING] |
| Recorded in the architecture decision register | [PENDING] |

## Items needing confirmation

| # | Item | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | Strategic options | [PENDING: confirm the strategic options from the technology capability catalogue] | Strategic Architecture |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Need / Phase / SDA] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| DEFRA-TDA | Technical Design Authority (TDA) | Defra | When to come, how it works, what good looks like |
| DEFRA-TDAT | TDA submission template | Defra | The submission's structure |
| DEFRA-ROUTE | Which route do I take? | Defra | Section 3 |
| DEFRA-CAP | Business capabilities; Technology capabilities | Defra | Sections 2, 4 and 5 |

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

**Generated by**: ArcKit `/arckit-uk-defra:uk-defra-tda` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
