# MoJ Engineering AI Governance Assessment: [SUBJECT_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-moj:uk-moj-ai-governance`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-moj:uk-moj-ai-governance` command | PENDING | PENDING |

---

## Scope of this assessment

This document assesses [SUBJECT_NAME] against the Ministry of Justice's Engineering AI Governance Framework, which "must be used to guide all AI initiatives, including AI systems, models and tooling".

- **Not an MoJ decision.** It was prepared with ArcKit's community Ministry of Justice overlay, which the MoJ did not make or endorse. It was checked against the framework's public text only. It never confirms that a tool is approved, that the TDA has signed anything off or that a risk level has been set.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.
- **Item numbers are ArcKit's.** The MoJ does not number the framework; `MOJ-AI-01` to `MOJ-AI-27` follow its order.

| Field | Value |
|---|---|
| **Subject** | [SUBJECT_NAME] |
| **What it is** | [An AI system (a bespoke solution built in-house that integrates a form of AI) / an AI model (a large language model or machine learning model used directly) / AI tooling (an AI-enabled engineering tool, such as GitHub Copilot)], in the framework's words |
| **Stage** | [Proposed: not yet presented / in development / live] |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`)] |
| **Not read** | [None / documents classified OFFICIAL-SENSITIVE or above, or holding personal data, listed below] |
| **Assessment date** | [YYYY-MM-DD] |

### What the subject does

| Characteristic | Present? | Source | Items it affects |
|---|---|---|---|
| Interacts directly with the public, or influences outcomes for individuals | [Yes / No / Assumed yes: not ruled out] | [ ] | MOJ-AI-04, MOJ-AI-26 |
| Informs or makes high-stakes decisions | [ ] | [ ] | MOJ-AI-02, MOJ-AI-03, MOJ-AI-22 |
| Takes in personal data or sensitive security data | [ ] | [ ] | MOJ-AI-05, MOJ-AI-21 |
| Uses a third-party AI service or a pre-trained model | [ ] | [ ] | MOJ-AI-16, MOJ-AI-22 |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `moj-ai-governance.md`, built from the MoJ technical guidance repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, assessed against the snapshot of {date}] |
| Page's review date | [Last reviewed {date}, to be reviewed every 3 months: {current / the review is overdue, confirm the framework and its approved tools list with #tda-and-solution-surgery}] |

---

## Executive Summary

[Two short paragraphs. First: what the subject is, what it does with AI, the most sensitive data it touches, and the overall position in plain words. Second: the gaps that matter most (usually the TDA's sign-off, personal data, the named accountable person, the tests and the tools in use) and what would close them, including the finding on ArcKit itself.]

### Position by part of the framework

| Part | Items | Weakest status |
|---|---|---|
| Principles of responsible AI | MOJ-AI-01 to MOJ-AI-07 | [ ] |
| Governance and accountability | MOJ-AI-08 to MOJ-AI-14 | [ ] |
| AI tooling in engineering | MOJ-AI-15 to MOJ-AI-20 | [ ] |
| Development, testing, deployment and monitoring | MOJ-AI-21 to MOJ-AI-27 | [ ] |

---

## The route to launch

The framework says: "All new AI-enabled systems, models or tooling must be presented in the Solution Surgery, followed by a formal presentation at the Technical Design Authority (TDA). The TDA *must* sign off the project before it can be launched."

| Step | Status | Evidence |
|---|---|---|
| Presented in the Solution Surgery | [Done on {date} / PENDING] | [ ] |
| Presented at the TDA | [Done on {date} / PENDING: draft with /arckit-uk-moj:uk-moj-tda] | [ ] |
| Signed off by the TDA | [PENDING: recorded by the TDA] | [ ] |
| Personal or sensitive security data reviewed and approved by the TDA | [Not applicable: none taken in, per {source} / PENDING] | [ ] |

## Tools register

Every AI tool used to build, test or document the subject, and every AI service or model inside it, against the framework's list of approved tools. The list in the snapshot is "As of December 2025" and the framework is reviewed every three months, so confirm the current list with the AI governance champion.

| Tool or service | Used for | Evidence it is in use | On the December 2025 list? | Consumer version? | Confirmed with |
|---|---|---|---|---|---|
| [Name] | [Coding / tests / documents / inside the service] | [Configuration file, commit trailers, design document, the user's statement] | [Yes: {list entry} / No] | [No: enterprise / Yes: must not be used on MoJ devices / Not evidenced] | [PENDING: the AI governance champion] |
| [The tool running ArcKit] with ArcKit | Architecture and governance documents for this subject | This document's Build Provenance block | [From section 9 of the rules file] | [ ] | [PENDING: the AI governance champion] |

## Roles

The framework names who is accountable. People are named by role here; the team adds names.

| Role (framework item) | What the framework asks of it | In place? | Evidence |
|---|---|---|---|
| Leadership oversight (MOJ-AI-08) | Ultimate responsibility, "within the office of the CTO" | [Not assessed at project level: the MoJ's own role] | — |
| AI Governance champion (MOJ-AI-09) | Champions responsible AI and adherence to the framework | [PENDING: confirm who it is for this area] | [ ] |
| Project responsible owner (MOJ-AI-11) | "Typically, the product or service manager"; accountable for development, compliance and performance | [Yes: role named in {source} / Not evidenced] | [ ] |
| Technical lead (MOJ-AI-12) | "Must have appropriate AI expertise and training" | [ ] | [ ] |
| Risk and compliance officer (MOJ-AI-13) | Risk and impact assessments; sets the levels of human oversight | [ ] | [ ] |
| Named person accountable for the model (MOJ-AI-02) | "A named person must be identified as accountable for an AI model's performance, decisions and compliance" | [ ] | [ ] |

---

## Assessment by item

[REPEAT THIS BLOCK FOR EACH ITEM, MOJ-AI-01 TO MOJ-AI-27, IN THE FRAMEWORK'S ORDER]

### MOJ-AI-[nn]: [The item's heading or label, exactly as the framework gives it]

**The framework says**: "[The item's requirement, quoted: the sentence with its must or should]"

| Status | Evidence | Gap and action |
|---|---|---|
| [Met / Partly met / Planned / Not met / Not evidenced / Not applicable] | [Document ID and section / repository path / user statement] | [What is missing, the smallest action that closes it, and the ArcKit command that produces it] |

[END REPEAT]

### Testing and validation (MOJ-AI-23) in detail

"No AI system will be cleared for deployment until it has passed all required tests and any identified issues have been remedied."

| Test | What the framework asks | Status | Evidence |
|---|---|---|---|
| Performance | Accuracy or error rates on hold-out data, acceptable for the use case with a margin of safety | [ ] | [ ] |
| Fairness | Outcomes for different groups or case types checked for disparate impacts, and any found addressed before deployment | [ ] | [ ] |
| Stress and scenario | Edge cases and worst-case scenarios, unusual inputs and conditions | [ ] | [ ] |
| Adversarial tests | For systems at risk of manipulation, attempts to provoke undesired behaviour | [ ] | [ ] |
| Human review of results | A human expert reviews a sample of outputs for critical applications | [ ] | [ ] |
| Results documented and reviewed | By the project's Responsible Owner and, for higher-risk systems, the AI governance champions or the TDA | [ ] | [ ] |

### Risk level

The framework ties how often a system is audited ("quarterly or annual based on risk level") and who reviews its test results to its risk. ArcKit does not set the risk level.

| Field | Value |
|---|---|
| **Risk level** | [PENDING: set by the risk and compliance officer] |
| **What points to it** | [The characteristics above that raise it, from the documents] |
| **Audit frequency** | [PENDING: follows from the risk level] |

---

## Actions

| # | Action | Items | Owner (role) | ArcKit command |
|---|---|---|---|---|
| 1 | [ ] | [MOJ-AI-nn] | [Role] | [ArcKit command, or none] |

## Items needing confirmation

| # | Item | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | Approved tools | [PENDING: the current list of approved AI tools] | The AI governance champion for the area |
| 2 | TDA sign-off | [PENDING] | The TDA (#tda-and-solution-surgery) |

## Documents not read

| Document | Reason |
|---|---|
| [None / path] | [Classified OFFICIAL-SENSITIVE / holds personal data / holds sensitive security data] |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Subject / Rule out] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| MOJ-AIGOV | Engineering AI Governance Framework | Ministry of Justice | Every item |
| MOJ-TG-REPO | technical-guidance repository (MIT licence) | Ministry of Justice | Snapshot of the framework's text |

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

**Generated by**: ArcKit `/arckit-uk-moj:uk-moj-ai-governance` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
