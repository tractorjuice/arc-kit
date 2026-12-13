# MoJ Hosting Decision: [SERVICE_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-moj:uk-moj-hosting`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-moj:uk-moj-hosting` command | PENDING | PENDING |

---

## About this decision

This document records where [SERVICE_NAME] should be hosted under the Ministry of Justice's hosting standard, "How to host services", and the Developer Portal's guideline "Choosing a hosting platform".

- **The standard's default.** "At MOJ you must use the Cloud Platform to host your service by default, unless you're advised otherwise by a member of the hosting team." This document starts there and moves off it only where the evidence says so.
- **Not the hosting team's advice.** It was prepared with ArcKit's community Ministry of Justice overlay, which the MoJ did not make or endorse. Only the hosting team can advise a service off the default; this document lists what to ask it.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.

| Field | Value |
|---|---|
| **Service** | [SERVICE_NAME] |
| **New or existing** | [A new service / an existing service hosted on {where}] |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`)] |
| **Decision date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `moj-hosting.md`, built from the MoJ technical guidance repository at commit [SHA] ([DATE]) and the Developer Portal repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, decided against the snapshot of {date}] |
| Pages' review dates | ["How to host services" last reviewed {date}, to be reviewed every 3 months: {current / overdue}. "Choosing a hosting platform" last reviewed {date}, every 6 months: {current / overdue}] |

---

## Recommendation

| Field | Value |
|---|---|
| **Platform** | [Cloud Platform / Modernisation Platform / GitHub Pages (static site) / Cloud Platform unless the hosting team advises otherwise] |
| **Cloud provider** | [AWS, the MoJ's default / Azure: {the need, from the documents}] |
| **Why** | [One or two sentences, citing the characteristics below] |
| **Confidence** | [Settled by the evidence / Rests on characteristics nobody has confirmed: see the questions for the hosting team] |

---

## Characteristics

Each characteristic, from the documents and the repository, against what the standard and the guideline say about it.

| Characteristic | Present? | Evidence | Points to |
|---|---|---|---|
| Can run in a container | [Yes / No / Not known] | [Dockerfile at `path` / design document / none] | Yes: Cloud Platform |
| Stateless, following twelve-factor app principles | [ ] | [ ] | Yes: Cloud Platform |
| Needs Kubernetes features (auto-scaling, zero-downtime deploys) | [ ] | [ ] | Yes: Cloud Platform |
| Needs PSN connectivity | [ ] | [ ] | Yes: Modernisation Platform |
| Needs EC2 instances or non-Kubernetes infrastructure | [ ] | [ ] | Yes: Modernisation Platform |
| A legacy application | [ ] | [ ] | Yes: Modernisation Platform (see the note on legacy services) |
| A static website or documentation | [ ] | [ ] | Yes: GitHub Pages may be fine, on its two conditions |
| Depends on services already in Azure | [ ] | [ ] | Yes: Azure may be recommended |
| Currently hosted outside AWS or Azure | [ ] | [ ] | Yes: talk to the Modernisation Platform team |
| Part of HMCTS | [ ] | [ ] | Yes: central payment does not apply |
| Costs more than £30,000 a year to host | [ ] | [ ] | Yes: the hosting team may cross-charge |

A characteristic marked "Not known" does not move the service off the default. It becomes a question for the hosting team below.

## The decision path

| Step | Source | Answer for this service | Result |
|---|---|---|---|
| 0. Does the evidence confirm a need for PSN, or for EC2 or other non-Kubernetes infrastructure, a legacy service, or a static site? | "Choosing a hosting platform": the Cloud Platform is for an application that "Does not require PSN connectivity"; "How to host services" on legacy services | [ ] | [Modernisation Platform, before the tree / legacy: see below / static: see the GitHub Pages conditions / none confirmed: go on] |
| 1. Can your app run in a container? | "Choosing a hosting platform", decision tree | [ ] | [Cloud Platform / go on] |
| 2. Does it need PSN? | "Choosing a hosting platform", decision tree | [ ] | [Modernisation Platform / go on] |
| 3. Is it a legacy app? | "Choosing a hosting platform", decision tree; "How to host services" | [ ] | [Modernisation Platform / go on] |
| 4. None of these | "How to host services": Cloud Platform by default | [ ] | Cloud Platform |
| Other platforms | "How to host services": "You should not use other hosting platforms to host MOJ services" | [ ] | [Not proposed / proposed: needs the hosting team's advice] |

### Legacy services

[Only where the service is, or may be, legacy.]

The two pages say different things about where a legacy service ends up:

| Page | Last reviewed | Says |
|---|---|---|
| "How to host services" | [date] | "If your team needs to host legacy services, you must use the Modernisation Platform. If you have an existing legacy service, you should plan to migrate it to the Modernisation Platform as soon as you're able." |
| "Choosing a hosting platform" (portal, alpha) | [date] | "Consider Modernisation Platform for initial hosting, with a plan to migrate to Cloud Platform." |

Both put a legacy service on the Modernisation Platform first. Whether the plan should then be to move it to the Cloud Platform is a question for the hosting team; this document does not settle it.

---

## Cost and payment

| Point | For this service |
|---|---|
| Paid centrally | [Yes: AWS and Azure use is paid centrally by default / No: HMCTS, which the standard excludes] |
| Cross-charging | [Not expected / possible: estimated hosting cost over £30,000 a year, per {source}] |
| Hosting team reviews | The hosting team "will routinely review your use of hosting" |

## Evidence for the TDA

`MOJ-ARCH-04 Cloud First` in the TDA guidance asks a proposal to show "continual re-validation of the cloud hosting strategy", "any distinct issues regarding legacy technology" and "an assessment of a hosting business case". This decision is the evidence for the first two; [the business case is {Document ID} / there is no hosting business case yet].

---

## Questions for the hosting team

| # | Question | Why it matters |
|---|---|---|
| 1 | [e.g. Does the service need PSN connectivity?] | [It decides between the Cloud Platform and the Modernisation Platform] |

Contact: the hosting team, through hosting-leads@digital.justice.gov.uk, as the standard gives it. The Cloud Platform team needs no notice to get started: "Your team can get started on the Cloud Platform without letting anyone know".

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Characteristic] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| MOJ-HOST | How to host services | Ministry of Justice | The default, other platforms, cloud provider, payment |
| MOJ-CHOOSE | Choosing a hosting platform | Ministry of Justice Developer Portal | The decision tree |
| MOJ-TG-REPO | technical-guidance repository (MIT licence) | Ministry of Justice | Snapshot of the standard's text |
| MOJ-PORTAL-REPO | ministry-of-justice-developer-portal repository (MIT licence) | Ministry of Justice | Snapshot of the guideline's text |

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

**Generated by**: ArcKit `/arckit-uk-moj:uk-moj-hosting` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
