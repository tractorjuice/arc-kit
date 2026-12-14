# MoJ Out-of-Hours Support Assessment: [SERVICE_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-moj:uk-moj-operations`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-moj:uk-moj-operations` command | PENDING | PENDING |

---

## About this assessment

This document assesses [SERVICE_NAME] against two Ministry of Justice standards: "Supporting services out of hours", which asks whether a service needs people on call outside office hours and whether a team can provide that sustainably, and "Avoid code freezes", which sets six conditions under which a code freeze may still be appropriate.

- **Not the MoJ's decision.** It was prepared with ArcKit's community Ministry of Justice overlay, which the MoJ did not make or endorse. Whether the service has out-of-hours support is the service owner's decision; this document sets out the evidence for it and what a sustainable rota needs.
- **Checked against the public pages only.** Who is on the team's rota, how they are paid and how its paging tool is set up are internal: where the project's documents don't say, they are `[PENDING: ...]`.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.

The item numbers (`MOJ-OOH-01` to `MOJ-OOH-10`, `MOJ-FRZ-01` to `MOJ-FRZ-06`) are ArcKit's, in page order. The MoJ does not number its standards.

| Field | Value |
|---|---|
| **Service** | [SERVICE_NAME] |
| **Out-of-hours support today** | [None / {hours}, from {source} / Not known] |
| **Evidence sources** | [ArcKit documents: {Document IDs}] |
| **Code freeze in scope** | [None planned / {what, when and which systems}, from {--freeze / document / the user}] |
| **Assessment date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `moj-operations.md`, built from the MoJ technical guidance repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, assessed against the snapshot of {date}] |
| Pages' review dates | ["Supporting services out of hours" last reviewed {date}, to be reviewed every 3 months: {current / overdue}. "Avoid code freezes" last reviewed {date}, every 6 months: {current / overdue}] |

---

## Summary

| Question | Answer |
|---|---|
| **Does the service need out-of-hours support?** | [What the evidence points to: likely / possibly / unlikely / not settled, and why in one line]. Decision: [the service owner's, recorded in {Document ID}] / [PENDING: the service owner decides] |
| **Can the team support it sustainably?** | [Yes: {enough staff / a third party / a shared rota} / No: neither route is in place, so the risk is escalated / Not known: {what is missing}] |
| **Each person's share of on-call time** | [{n}%: {under / at or over} the 50% limit and {within / above} the 30% ideal / Not known] |
| **The rota's core criteria** | [{n} Met, {n} Partly met, {n} Planned, {n} Not met, {n} Not evidenced, {n} Not applicable] |
| **Contacting people on call** | [Through {a paging tool} with primary and secondary escalation / directly, which the standard says never to do / Not evidenced] |
| **Code freeze** | [None planned / planned: meets all six conditions / planned: does not meet {conditions}] |

---

## Part 1: Support out of hours

### 1.1 Does the service need it?

The standard asks a team to "understand what issues might arise if the service were to go down when no-one is around to fix it, and how likely it is that the service might go down".

**The kinds of issue the standard names**

| Kind of issue | If the service went down out of hours | Evidence |
|---|---|---|
| "danger to someone's life" | [Yes / No / Not known] | [Document ID and section / none] |
| "the MOJ's ability to provide critical, time-sensitive justice services" | [ ] | [ ] |
| "impact to staff's and suppliers' ability to carry out their job safely and to the best of their ability" | [ ] | [ ] |
| "impairing citizens', suppliers', and partners' ability to interact with MOJ services in a way that meets their needs" | [ ] | [ ] |

**Robustness.** "These and similar issues should be considered alongside your service's robustness."

| Question | Answer | Evidence |
|---|---|---|
| Does the service recover from most classes of issue itself? | [Yes / No / Not known] | [ ] |
| Who does downtime affect: a small group, or many people? | [ ] | [ ] |
| Is their task time-sensitive? | [ ] | [ ] |
| How likely is the service to go down out of hours? | [{incident history or availability target} / Not known] | [ ] |

**When it is used.** Normal office hours are "9am-6pm, Monday-Friday".

| Question | Answer | Evidence |
|---|---|---|
| Is the service used outside normal office hours? | [Yes: {hours} / No / Not known] | [ ] |

**What the evidence points to**: [One or two sentences, weighing the issues against robustness as the standard does. The standard's own examples: "if your service can recover from most classes of issue itself, and downtime affects only a small group of people whose task is not time-sensitive, out of hours support may not be necessary"; where a problem out of hours "presents a genuine risk to someone's life, it may be appropriate to provide out of hours support around the clock, depending on the robustness of the system".]

**Decision**: [Recorded in {Document ID}: {the decision}] / [PENDING: the service owner decides]

A factor marked "Not known" settles nothing, either way. It is listed under "Questions to confirm".

### 1.2 Can the team support it sustainably?

"To run a sustainable out of hours rota, you must first ensure that either" one of the first two routes below is in place. The third is a way to reach the first.

| Route | The standard says | For this service | Evidence |
|---|---|---|---|
| Enough staff | "You have enough staff (including contractors) to support the service out of hours sustainably (realistically this means at least six people, ideally eight), and have the ability to pay them for their time supporting the service" | [{n} people able to go on the rota; ability to pay them: Yes / No / Not known] | [ ] |
| A third party | "You have budget to pay a third party to provide your support sustainably, and have the ability to train them sufficiently before they are expected to start supporting it." | [Budget: Yes / No / Not known; ability to train them: Yes / No / Not known] | [ ] |
| A shared rota | "It may be appropriate for a few related teams (for example, in a single service area) to share a common rota." Then "you must ensure that everyone on the rota is sufficiently trained to support all of the services their rota is responsible for." | [Not proposed / proposed with {teams}: training {evidenced / not evidenced}] | [ ] |

**Result**: [Yes: {route} / No: neither route is in place / Not known: {what is missing}]

[Only where the result is No:] The standard says: "If you are unable to do either of these, you cannot support your service out of hours without risking people's health and well-being. If that is the case, you should escalate this risk and not try to provide out-of-hours support until you are in a position to do one or the other of those." The action is to record and escalate the risk (`/arckit:risk`).

### 1.3 The rota's core criteria

[Where no out-of-hours rota exists or is planned, say so here, mark every criterion Not applicable with that reason, and leave the share table Not known.]

The standard says: "To avoid that, a few core criteria must be met". Where a criterion adds what should "ideally" happen, the ideal is a recommendation, reported apart from the criterion itself.

**Each person's share of on-call time**

| Input | Value | Source |
|---|---|---|
| People on the rota | [n / Not known] | [ ] |
| People on call at any one time | [n / Not known] | [ ] |
| Each person's share of on-call time | [on call at once ÷ people on the rota = {a} ÷ {b} = {n}% / Not known] | Worked out, for a rota that shares shifts evenly |
| Against the limit: "no one person is on call 50% of the time or more" | [Under the limit / at or over the limit / Not known] | MOJ-OOH-01 |
| Against the ideal: "ideally no more than 30% of the time" | [Within the ideal / above it / Not known] | MOJ-OOH-01 |

With two people on call at once, six people each carry about 33% and eight carry 25%: this is why the standard says a rota needs "at least six people, and ideally eight". Where shifts are not shared evenly, the share is the busiest person's.

**The criteria**

| ID | The standard says | Status | Evidence | Gap and action |
|---|---|---|---|---|
| MOJ-OOH-01 | "no one person is on call 50% of the time or more (one week in every two), and ideally no more than 30% of the time (around one week in every three). This, along with the next criteria, mean that you will need at least six people, and ideally eight, to run a rota sustainably." | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable] | [ ] | [ ] |
| MOJ-OOH-02 | "at least two people are on call at any one time, and know which of them will be contacted first (primary on-call) and second (secondary on-call)." | [ ] | [ ] | [ ] |
| MOJ-OOH-03 | "if your service regularly has problems out of hours, or problems typically take multiple hours to resolve, you will need to take that into account when designing your rota. These sorts of situations will require more people, shorter shifts, or more layers of support. Remember that improving service robustness is a great way of simplifying and reducing the costs of providing out-of-hours support." | [ ] | [ ] | [ ] |
| MOJ-OOH-04 | "if your service regularly has problems out of hours, your incident retrospectives should be ensuring that appropriate learning and investment is happening to improve how often the service has problems." | [ ] | [ ] | [ ] |
| MOJ-OOH-05 | "the rota repeats regularly, so people know when they are on call over the coming weeks and months, and can plan accordingly. Ideally, the on-call rota should be planned at least three months ahead. While this might seem ambitious, you really want to give your support people as much time as possible to plan for potential anti-social hours of availability." | [ ] | [ ] | [ ] |
| MOJ-OOH-06 | "people on call are appropriately paid for being available on call and for responding to incidents." | [ ] | [ ] | [ ] |
| MOJ-OOH-07 | "people on call know when they are expected to be available when on call, whether it's 24/7, 7am-10pm, or some other, agreed hours." | [ ] | [ ] | [ ] |
| MOJ-OOH-08 | "people on call can trade shifts with one another when they need to." | [ ] | [ ] | [ ] |
| MOJ-OOH-09 | "people on call for the first time are on call with someone who is confident in supporting the systems, and has been on call for them for some time, and ideally someone they know well. Another way to make going on call less intimidating is to have an in-hours support rota that everyone must have served on before they go on call." | [ ] | [ ] | [ ] |
| MOJ-OOH-10 | "people on call understand the circumstances under which they will be paged. This should be a documented list of alerts with agreed steps to resolve." | [ ] | [ ] | [ ] |

**The ideals**

| ID | The ideal | Met? | Evidence |
|---|---|---|---|
| MOJ-OOH-01 | "ideally no more than 30% of the time", and "ideally eight" people | [Yes / No / Not known] | [ ] |
| MOJ-OOH-05 | "Ideally, the on-call rota should be planned at least three months ahead." | [ ] | [ ] |
| MOJ-OOH-09 | "ideally someone they know well" | [ ] | [ ] |

### 1.4 Contacting people on call

The standard says the MoJ uses PagerDuty, which pages the people on call "according to pre-defined escalation policies (primary first, then secondary, then repeat)". Access to PagerDuty or a similar tool is through the operations engineering team's channel, #ask-operations-engineering.

| Check | The standard says | Status | Evidence |
|---|---|---|---|
| Paging tool | "To allow people to manage how they are contacted when on call, the MOJ uses PagerDuty." | [Met / Not met / Not evidenced / Not applicable] | [ ] |
| Escalation policy | "primary first, then secondary, then repeat" | [ ] | [ ] |
| No direct contact | People on call "should **never** be contacted directly to report issues, especially not through their personal phone number." | [ ] | [{Document ID and section}, naming the route without copying any contact detail] |
| No personal details shared | "you should not share others' personal contact details without their permission to allow people to get in touch with them out of hours." | [ ] | [ ] |

---

## Part 2: Code freezes

The standard says: "Teams building systems for the MOJ should avoid code freezes whenever possible as they generally increase the risks to your service and those services around it."

| Field | Value |
|---|---|
| **Freeze planned or proposed** | [None planned: this part is Not applicable / {what, when and which systems}, from {source}] |

[Only where a freeze is planned or proposed:] A code freeze "may, despite all the risks outlined above, still be appropriate for your system if all these conditions are true":

| ID | Condition | Status | Evidence | Gap and action |
|---|---|---|---|---|
| MOJ-FRZ-01 | "The code freeze only applies to one system, or a small, closely related cluster of systems, all maintained by a group working on one problem." | [Met / Partly met / Not met / Not evidenced] | [ ] | [ ] |
| MOJ-FRZ-02 | "The code freeze is time-limited to a very short window of at most a few days, preferably outside working hours." | [ ] | [ ] | [ ] |
| MOJ-FRZ-03 | "No other work is planned on the system under code freeze during the specified window." | [ ] | [ ] | [ ] |
| MOJ-FRZ-04 | "Confidence in the team's ability to change the system predictably and regularly is low, and the effort to raise this confidence is significantly higher than the risk of the code freeze, or the work the code freeze permits would enable such changes." | [ ] | [ ] | [ ] |
| MOJ-FRZ-05 | "Work is planned, after the code freeze, to remove or reduce the need for future code freezes." | [ ] | [ ] | [ ] |
| MOJ-FRZ-06 | "The process to request exceptions to the code freeze is well documented and understood by all those who may be impacted by it (including teams whose systems interact with the system under code freeze)." | [ ] | [ ] | [ ] |

**Result**: [All six conditions are met / Not all six are met: {conditions}]

[Where not all six are met:] The standard says: "If you cannot meet all those conditions, a code freeze will likely introduce more risk to your system. In that case, you should work to either meet these conditions or, preferably, iterate the system such that a code freeze is not required to make changes."

---

## Actions

| # | Action | Item | Must or should | Owner (role) | ArcKit command |
|---|---|---|---|---|---|
| 1 | [e.g. Escalate the risk that the service cannot be supported out of hours sustainably] | [1.2] | [Should] | [The service owner] | [`/arckit:risk`] |

## Questions to confirm

| # | Question | Who can answer | Why it matters |
|---|---|---|---|
| 1 | [e.g. Could an outage out of hours put someone's life in danger?] | [The service owner] | [It decides whether support around the clock may be appropriate] |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Question] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| MOJ-OOH | Supporting services out of hours | Ministry of Justice | Need, ability, the rota's core criteria, contacting people on call |
| MOJ-FRZ | Avoid code freezes | Ministry of Justice | The six conditions for a code freeze |
| MOJ-TG-REPO | technical-guidance repository (MIT licence) | Ministry of Justice | Snapshot of both standards' text |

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

**Generated by**: ArcKit `/arckit-uk-moj:uk-moj-operations` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
