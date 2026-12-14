# MoJ Service Runbook: [SERVICE_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-moj:uk-moj-runbook`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-moj:uk-moj-runbook` command | PENDING | PENDING |

---

## About this runbook

This document drafts the runbook for [SERVICE_NAME] in the format of the Ministry of Justice's standard "Documenting how your service is supported": "All services should have a runbook that describes how they are supported, where they are hosted, and how people outside the team can check their health and report an issue."

- **A draft, not the runbook.** The runbook is the block under "The runbook" below. A member of the team must check every field, set the Last review date and replace each `[PENDING: ...]` before it is published. The rest of this document is ArcKit's check of the draft, and is not part of the runbook.
- **Not an MoJ document.** It was prepared with ArcKit's community Ministry of Justice overlay, which the MoJ did not make or endorse.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.

| Field | Value |
|---|---|
| **Service** | [SERVICE_NAME] |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`)] |
| **To be published** | [Openly on the internet / inside the MoJ only, because {constraint} / not decided: checked as if open] |
| **Draft date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `moj-runbooks.md`, built from the MoJ technical guidance repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, drafted against the snapshot of {date}] |
| Page's review date | ["Documenting how your service is supported" last reviewed {date}, to be reviewed every 3 months: {current / overdue}] |

---

## The runbook

Copy everything between the two markers to wherever the team publishes its runbook. The field names are the standard's.

<!-- RUNBOOK START -->

### [SERVICE_NAME] runbook

#### Mandatory

##### Last review date

[PENDING: the date a team member checks it]

##### Description

[Under 50 words: what the service does, and who it's for.]

##### Service URLs

- [Production URL, or PENDING]

##### Incident response hours

[e.g. `Office hours, usually 9am-6pm on working days`, or PENDING]

##### Incident contact details

[A shared email address, phone number or website, or PENDING: a shared contact]

##### Service team contact

[A shared email address or ticket tracking system, or PENDING: a shared contact]

##### Hosting environment

[The platform, with a link to its runbook; or the supplier and how to raise an issue with them]

#### Optional

##### Other URLs

[Monitoring dashboards, health checks, documentation, the main GitHub repository]

##### Expected speed and frequency of releases

[How often changes are released, and how long they take]

##### Automatic alerts

[Problems that alert the team automatically]

##### Impact of an outage

[The risks if the service is down for an extended period]

##### Out of hours response types

[How incidents that page a person on call are handled, and how long responders spend before handing over to in-hours support]

##### Consumers of this service

[Services that rely on this one, with links to their runbooks]

##### Services consumed by this

[Services this one relies on, with links to their runbooks]

##### Restrictions on access

[IP restrictions, private networks, or none]

##### How to resolve specific issues

[Links to the procedures, by document and section]

<!-- RUNBOOK END -->

---

## Checks against the standard

### The fields

| ID | Field | Mandatory or optional | State | Source |
|---|---|---|---|---|
| MOJ-RUN-01 | Last review date | Mandatory | [PENDING: the date a team member checks it] | A draft is not the check this date records |
| MOJ-RUN-02 | Description | Mandatory | [Filled / PENDING] | [Document ID and section / user / repository file] |
| MOJ-RUN-03 | Service URLs | Mandatory | [ ] | [ ] |
| MOJ-RUN-04 | Incident response hours | Mandatory | [ ] | [ ] |
| MOJ-RUN-05 | Incident contact details | Mandatory | [ ] | [ ] |
| MOJ-RUN-06 | Service team contact | Mandatory | [ ] | [ ] |
| MOJ-RUN-07 | Hosting environment | Mandatory | [ ] | [ ] |
| MOJ-RUN-08 | Other URLs | Optional | [Filled / PENDING / Not applicable: {reason}] | [ ] |
| MOJ-RUN-09 | Expected speed and frequency of releases | Optional | [ ] | [ ] |
| MOJ-RUN-10 | Automatic alerts | Optional | [ ] | [ ] |
| MOJ-RUN-11 | Impact of an outage | Optional | [ ] | [ ] |
| MOJ-RUN-12 | Out of hours response types | Optional | [ ] | [ ] |
| MOJ-RUN-13 | Consumers of this service | Optional | [ ] | [ ] |
| MOJ-RUN-14 | Services consumed by this | Optional | [ ] | [ ] |
| MOJ-RUN-15 | Restrictions on access | Optional | [ ] | [ ] |
| MOJ-RUN-16 | How to resolve specific issues | Optional | [ ] | [ ] |

The field numbers are ArcKit's, in the page's order; the MoJ does not number them, and the runbook itself doesn't use them.

### Short and clear

The standard: "your runbook should be short but clear. Throughout, only use acronyms if you're confident that someone who has just been woken up at 3am would understand them."

| Check | Result |
|---|---|
| Description word count | [N words: under 50 / over: shortened] |
| Long material linked, not copied | [Yes: procedures linked to {Document ID} / not applicable] |

| Acronym | Kept or spelled out | Why |
|---|---|---|
| [e.g. URL] | [Kept] | [Widely understood outside the team] |
| [e.g. PSN] | [Spelled out: Public Services Network] | [Not something everyone woken at 3am would know] |

### Contacts

The standard: the contacts "must not be the email address or phone number of an individual on your team".

| Field | Contact used | Kind | Individual contacts left out |
|---|---|---|---|
| Incident contact details | [contact / PENDING] | [Shared mailbox / phone line / website / PENDING] | [None / an individual's {email address / phone number} in {Document ID, section}: not copied, and the person not named] |
| Service team contact | [ ] | [Shared mailbox / ticket tracking system / PENDING] | [ ] |

### Before you publish

The standard asks that "anyone who is likely to need to access your runbook *can* access it", calls publishing it openly on the internet the easiest way, and asks teams to link to it from [their infrastructure tags](https://cloud-optimisation-and-accountability.justice.gov.uk/documentation/finops-and-greenops-at-moj/standards/tagging.html#optional).

| Check | Result |
|---|---|
| Secrets or credentials | [None in the runbook / {what}, left out] |
| Internal hostnames or IP ranges | [None / {what}, left out: keep them in {where}] |
| Material from documents classified OFFICIAL-SENSITIVE or above | [None / {what}, left out] |
| Personal data | [None / {what}, left out] |
| `[PENDING: ...]` left to replace | [N: {fields}] |
| Linked from the infrastructure tags | [PENDING: the team adds the link once the runbook is published] |

---

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Incident response hours / shared contact / where it will be published] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| MOJ-RUNBOOK | Documenting how your service is supported | Ministry of Justice | The runbook's fields and rules |
| MOJ-HOST | How to host services | Ministry of Justice | The hosting platforms and their user guides |
| MOJ-TG-REPO | technical-guidance repository (MIT licence) | Ministry of Justice | Snapshot of the standard's text |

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

**Generated by**: ArcKit `/arckit-uk-moj:uk-moj-runbook` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
