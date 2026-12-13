# MoJ TDA Submission: [TITLE]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-moj:uk-moj-tda`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-moj:uk-moj-tda` command | PENDING | PENDING |

---

## About this draft

This is draft content for a submission to the Ministry of Justice's Technical Design Authority (TDA): the three alignment sections of the TDA Submission Template, architecture, data and security, item by item, in the order and words of the MoJ's public guidance.

- **Content for the MoJ's template.** The TDA Submission Template is the MoJ's own presentation, on its SharePoint, which ArcKit cannot see. Copy each section's "For the submission" points into the matching section of the template. The rest of this document is the evidence behind them.
- **A draft, not an outcome.** It was prepared with ArcKit's community Ministry of Justice overlay, which the MoJ did not make or endorse. ArcKit has not sent or presented it. Only the TDA decides.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before the team presents it. People are named by role; add names before presenting.
- **Item numbers are ArcKit's.** The MoJ does not number the items; `MOJ-ARCH-01` and the rest follow the guidance's order.

| Field | Value |
|---|---|
| **What the team is bringing** | [A new service / a change to an existing service / an AI-enabled system, model or tool, from the documents] |
| **Uses AI** | [Yes: Solution Surgery first, then the TDA, which must sign off before launch / No: ruled out by {source}] |
| **Spend control** | [Going through spend control: the TCoP evidence is needed / Not going through it / Not known: the TCoP evidence is shown anyway] |
| **Meeting** | [YYYY-MM-DD / not booked: PENDING with the TDA] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `moj-tda-guidance.md`, built from the MoJ technical guidance repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, drafted against the snapshot of {date}] |
| Pages' review dates | [Architectural, data and security alignment pages last reviewed {date}, to be reviewed every {period}: {current / the review is overdue, confirm with #tda-and-solution-surgery}] |

---

## Readiness at a glance

| ID | Item | Status | TCoP points | Gap |
|---|---|---|---|---|
| MOJ-ARCH-01 | Re-use before buy, buy before build | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable] | 8, 11, 12 | [ ] |
| MOJ-ARCH-02 | Configure, not customise to improve business agility | [ ] | 9, 11 | [ ] |
| MOJ-ARCH-03 | User-led to meet user needs | [ ] | 1 | [ ] |
| MOJ-ARCH-04 | Cloud First | [ ] | 5 | [ ] |
| MOJ-ARCH-05 | Control technical diversity, simplifies the estate | [ ] | 8 | [ ] |
| MOJ-ARCH-06 | Manage obsolescence to reduce technical debt | [ ] | 9, 11 | [ ] |
| MOJ-ARCH-07 | Use open standards | [ ] | 4 | [ ] |
| MOJ-DATA-01 | Is data created or maintained by the product treated as an asset (product)? | [ ] | 10 | [ ] |
| MOJ-DATA-02 | Is data accessible and shareable? | [ ] | 10 | [ ] |
| MOJ-DATA-03 | Is access to data authenticated and authorised appropriately? | [ ] | 10, 6 | [ ] |
| MOJ-DATA-04 | Are you meeting relevant data regulations? | [ ] | 10 | [ ] |
| MOJ-SEC-01 | Has a security assessment been conducted on this product? | [ ] | 6 | [ ] |
| MOJ-SEC-02 | Have any security risks been captured? | [ ] | 6 | [ ] |
| MOJ-SEC-03 | Does the product include the capability to detect, log and respond to security incidents? | [ ] | 6 | [ ] |
| MOJ-SEC-04 | Can the product integrate into the Justice Digital Security Operations Centre? | [ ] | 6 | [ ] |
| MOJ-SEC-05 | Is this product using safe cryptography? (e.g. Quantum safe) | [ ] | 6 | [ ] |
| MOJ-SEC-06 | Is security in-built? (Secure by Design) | [ ] | 6 | [ ] |

---

## 1. Architectural Alignment

[REPEAT THIS BLOCK FOR EACH ITEM, MOJ-ARCH-01 TO MOJ-ARCH-07]

### MOJ-ARCH-[nn]: [The item's heading, exactly as the guidance gives it]

**What the guidance asks**: [The item's "What?", quoted, and what its "Why" and "How?" say the proposal should show, e.g. for MOJ-ARCH-01 the four points TCoP point 11 asks a proposal to demonstrate]

**For the submission**:

- [Two to five short points, ready to copy into the template, drafted from the project's documents]

| Status | Evidence | Gap and action |
|---|---|---|
| [Status] | [Document ID and section / repository path / user statement] | [What is missing, the smallest action that closes it, and the command that produces it] |

[END REPEAT]

## 2. Data Alignment

[REPEAT THE BLOCK FOR EACH ITEM, MOJ-DATA-01 TO MOJ-DATA-04]

## 3. Security Alignment

[REPEAT THE BLOCK FOR EACH ITEM, MOJ-SEC-01 TO MOJ-SEC-06. For MOJ-SEC-04, the Security Operations Centre's contact is `[PENDING: confirm the contact with the Justice Digital Security Operations Centre]`: never a person's name.]

## 4. AI-enabled systems

[Only when the proposal uses AI, or nobody has ruled it out.]

The MoJ's Engineering AI Governance Framework says: "All new AI-enabled systems, models or tooling must be presented in the Solution Surgery, followed by a formal presentation at the Technical Design Authority (TDA). The TDA must sign off the project before it can be launched." It also says: "There must be no ingestion of personal data or sensitive security data by AI unless the AI system has been reviewed and approved by the Technical Design Authority."

| Point | In this proposal |
|---|---|
| Presented in the Solution Surgery | [Yes, on {date}, per {source} / PENDING] |
| Engineering AI Governance Framework assessment | [Document ID of the MOJAIGOV assessment / none yet: run /arckit-uk-moj:uk-moj-ai-governance] |
| Personal data or sensitive security data reaches the AI | [Yes: needs the TDA's approval / No, per {source} / Not evidenced] |
| Named person accountable for the AI model | [Role, per {source} / PENDING] |

---

## Technology Code of Practice coverage

Each item's "Why" names the TCoP points it shows. Where the work goes through spend control, those points must be evidenced.

| TCoP point | Items that show it | Covered? |
|---|---|---|
| 1. Define user needs | MOJ-ARCH-03 | [Yes / Partly / No] |
| 4. Make use of open standards | MOJ-ARCH-07 | [ ] |
| 5. Use cloud first | MOJ-ARCH-04 | [ ] |
| 6. Make things secure | MOJ-DATA-03, MOJ-SEC-01 to MOJ-SEC-06 | [ ] |
| 8. Share, reuse and collaborate | MOJ-ARCH-01, MOJ-ARCH-05 | [ ] |
| 9. Integrate and adapt technology | MOJ-ARCH-02, MOJ-ARCH-06 | [ ] |
| 10. Make better use of data | MOJ-DATA-01 to MOJ-DATA-04 | [ ] |
| 11. Define your purchasing strategy | MOJ-ARCH-01, MOJ-ARCH-02, MOJ-ARCH-06 | [ ] |
| 12. Make your technology sustainable | MOJ-ARCH-01 | [ ] |

[Where the project has a TCoP assessment, give its Document ID and say where it agrees or differs.]

---

## Before you present

| Point | Done? |
|---|---|
| Each section's points copied into the current TDA Submission Template, whose version is confirmed with the TDA | [ ] |
| Every item has an answer, or says plainly why it does not apply | [ ] |
| Where the work goes through spend control, the TCoP points above are evidenced | [ ] |
| For anything that uses AI, the proposal has been to the Solution Surgery first | [ ] |
| Names have been added in place of roles | [ ] |
| The slot is booked with the TDA through #tda-and-solution-surgery | [ ] |

## After the meeting

| Item | Value |
|---|---|
| Outcome | [PENDING: recorded by the TDA] |
| Conditions and dates | [PENDING] |
| Sign-off before launch (AI-enabled systems, models or tooling) | [PENDING] |

## Items needing confirmation

| # | Item | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | Template version | [PENDING: confirm the current TDA Submission Template] | The TDA (#tda-and-solution-surgery) |
| 2 | Security Operations Centre | [PENDING: confirm the contact and whether the service is in scope for monitoring] | The Justice Digital Security Operations Centre |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Rule out / Spend control] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| MOJ-TDA-ARCH | TDA Submission Template - Architectural Alignment | Ministry of Justice | Section 1 |
| MOJ-TDA-DATA | TDA Submission Template - Data Alignment | Ministry of Justice | Section 2 |
| MOJ-TDA-SEC | TDA Submission Template - Security Alignment | Ministry of Justice | Section 3 |
| MOJ-TG-REPO | technical-guidance repository (MIT licence) | Ministry of Justice | Snapshot of the guidance's text |
| TCOP | Technology Code of Practice | Central Digital and Data Office | TCoP coverage |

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

**Generated by**: ArcKit `/arckit-uk-moj:uk-moj-tda` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
