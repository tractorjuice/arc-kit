# Home Office Service Reliability Assessment: [PRODUCT_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-homeoffice:uk-ho-reliability`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-homeoffice:uk-ho-reliability` command | PENDING | PENDING |

---

## Scope of this assessment

This document assesses [PRODUCT_NAME] against three Home Office standards and plans what it needs to meet them: Infrastructure utilisation monitoring (SEGAS-00011), Service reliability (SEGAS-00014) and Collect DORA metrics (SEGAS-00018).

- **Not a Home Office outcome.** It was prepared with ArcKit's community Home Office overlay, which the Home Office did not make or endorse. It is evidence for the team's own governance, not an assurance decision, a pass or a sign-off.
- **AI-assisted.** It was prepared with an AI tool. Under SEGAS-00020 a suitably experienced person must review and approve it before anyone relies on it; until then its status stays DRAFT.
- **Nothing was run.** No test was run and the service was not called. Settings held in a monitoring tool or cloud console could not be seen.
- **Requirement numbers are ArcKit's.** `SEGAS-00014.8` means the eighth requirement on that standard's page.

| Field | Value |
|---|---|
| **Product** | [PRODUCT_NAME] |
| **Hosting** | [Where and how it runs, from the documents or repository] |
| **Expected peak load** | [Figure and source / PENDING: confirm with the service owner] |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`)] |
| **Assessment date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `ho-segas-standards.md`, built from the Home Office repository at commit [SHA] ([DATE]); SEGAS-00011 last updated [DATE], SEGAS-00014 [DATE], SEGAS-00018 [DATE] |
| Live list checked | [Yes, on YYYY-MM-DD: no changes / Yes: SEGAS-000NN updated on YYYY-MM-DD / No: reason] |

---

## Executive Summary

[Two short paragraphs. First: how reliable the service is designed to be, whether that is measured, and the overall position against the three standards in plain words. Second: the gaps that matter most and the first actions in the improvement plan.]

### Position by standard

| Standard | Title | Met | Partly met | Planned | Not met | Not evidenced | Not applicable | Position |
|---|---|---|---|---|---|---|---|---|
| SEGAS-00011 | Infrastructure utilisation monitoring | [n] | [n] | [n] | [n] | [n] | [n] | [Meets / Partly meets / Does not meet / Not evidenced] |
| SEGAS-00014 | Service reliability | [n] | [n] | [n] | [n] | [n] | [n] | [Position] |
| SEGAS-00018 | Collect DORA metrics | [n] | [n] | [n] | [n] | [n] | [n] | [Position] |
| **Total** | | **[n]** | **[n]** | **[n]** | **[n]** | **[n]** | **[n]** | |

A standard's position is the weakest status among its applicable requirements, with Planned counted as Partly meets.

---

## Service level expectations

| Indicator | What it measures | Objective | Source of the objective | Measured where | Error budget | State |
|---|---|---|---|---|---|---|
| [For example: check API availability] | [Share of valid requests answered successfully] | [99.9% over 28 days / PENDING: agree with the service owner] | [NFR-A-001 / the user / none] | [Tool, or Not evidenced] | [Implied budget] | [Agreed / Proposed] |

## Failure tolerance

| Failure | Expected or unexpected | How the service tolerates it | Evidence | Status |
|---|---|---|---|---|
| Loss of a data centre or availability zone | [Both] | [For example: runs in two zones, active/active] | [Path or document] | [Status] |
| Loss of a physical or virtual node | [Both] | [Replicas, disruption budgets] | [Evidence] | [Status] |
| Network failure | [Both] | [Description] | [Evidence] | [Status] |
| [Upstream: database] | [Both] | [Timeouts, reconnection, capped retries with backoff, fallback] | [Evidence] | [Status] |

[One row for each upstream service the product depends on.]

## Capacity and scaling

| Component | Sized for normal operation | Scales on | Minimum and maximum | Evidence | Note |
|---|---|---|---|---|---|
| [Component] | [Requests and limits, instance size] | [Queue depth / busy threads / CPU (fallback) / does not scale] | [n to n] | [Evidence] | [For example: scales on CPU only; queue depth would show demand sooner] |

### Protecting the service

| Control | Where it is applied | Limit | Response when exceeded | Evidence |
|---|---|---|---|---|
| [Rate limit] | [Gateway / ingress / firewall / service] | [Limit] | [HTTP 429 / HTTP 503] | [Evidence] |

## Performance testing

| Test | Profile | Tool | Last run | Result | Evidence | Status |
|---|---|---|---|---|---|---|
| Load | [Expected peak: figure, duration] | [Tool] | [Date / never] | [Result] | [Evidence] | [Status] |
| Stress | [At least 200% of expected peak: figure] | [Tool] | [Date / never] | [Result] | [Evidence] | [Status] |
| Soak | [Low, normal and high load over a period: duration] | [Tool] | [Date / never] | [Result] | [Evidence] | [Status] |

Limits outside the service that could cap scaling: [upstream systems, account quotas, network appliances; or PENDING].

## Utilisation monitoring

| Component | CPU | Memory | Disk | Network | Baseline | Retention |
|---|---|---|---|---|---|---|
| [Component] | [Observable / Not evidenced] | [Observable / Not evidenced] | [Observable / Not evidenced] | [Observable / Not evidenced] | [Yes / No] | [Period / Not evidenced] |

## DORA metrics

| Metric | How it is collected | Current value | Who can see it | What it says about the team | Level that triggers action |
|---|---|---|---|---|---|
| Change lead time | [Source] | [Value / Not measured] | [Audience] | [Reading] | [Trigger] |
| Deployment frequency | [Source] | [Value / Not measured] | [Audience] | [Reading] | [Trigger] |
| Change fail percentage | [Source] | [Value / Not measured] | [Audience] | [Reading] | [Trigger] |
| Failed deployment recovery time | [Source] | [Value / Not measured] | [Audience] | [Reading] | [Trigger] |

---

## Assessment by requirement

### SEGAS-00011: Infrastructure utilisation monitoring

| Ref | Requirement | Status | Evidence | Gap and action | Owner |
|---|---|---|---|---|---|
| SEGAS-00011.1 | Infrastructure MUST be observable relative to defined service level expectations | [Status] | [Evidence] | [— or the gap and the action] | [Role] |
| SEGAS-00011.2 | CPU utilisation MUST be observable | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00011.3 | Memory utilisation MUST be observable | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00011.4 | Disk utilisation MUST be observable | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00011.5 | Network utilisation MUST be observable | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00011.6 | Historical infrastructure monitoring metrics MUST be retained for analysis | [Status] | [Evidence] | [Gap and action] | [Role] |

### SEGAS-00014: Service reliability

| Ref | Requirement | Status | Evidence | Gap and action | Owner |
|---|---|---|---|---|---|
| SEGAS-00014.1 | Service reliability MUST be observable relative to defined service level expectations | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00014.2 | Service MUST be tolerant to expected and unexpected failure of a data centre | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00014.3 | Service MUST be tolerant to expected and unexpected failure of physical or virtualised hardware as well as network | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00014.4 | Service MUST be tolerant to expected and unexpected failure of upstream services such as databases | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00014.5 | Service MUST be sized appropriately for normal operations and MUST be able to automatically scale as appropriate based on metrics | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00014.6 | Service MUST be able to handle requests to protect the overall service | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00014.7 | Service MUST be able to tolerate expected load | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00014.8 | Service MUST be able to tolerate expected stress | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00014.9 | Service MUST be soak tested | [Status] | [Evidence] | [Gap and action] | [Role] |

### SEGAS-00018: Collect DORA metrics

| Ref | Requirement | Status | Evidence | Gap and action | Owner |
|---|---|---|---|---|---|
| SEGAS-00018.1 | You MUST collect these metrics | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00018.2 | You MUST continuously monitor these metrics over time | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00018.3 | You MUST understand what these metrics mean for your team | [Status] | [Evidence] | [Gap and action] | [Role] |
| SEGAS-00018.4 | You MUST have an action plan/procedure to improve metrics when they drop | [Status] | [Evidence] | [Gap and action] | [Role] |

[If the live list shows a standard has changed, use its live requirement titles instead.]

---

## Improvement plan

| # | Action | Closes | Owner | Helped by |
|---|---|---|---|---|
| 1 | [For example: agree service level objectives for the check journey with the service owner] | [SEGAS-00011.1, 00014.1] | [Role] | [`/arckit:operationalize`; Monitoring-as-code pattern] |

## Risks

| # | Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| 1 | [For example: the service has never been stress tested, so the point where it fails is unknown] | [L/M/H or the project's scale] | [L/M/H] | [Stress test at 200% of expected peak] | [Role] |

## Items needing confirmation

| # | Requirement | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | [SEGAS-000NN.n] | [PENDING: ...] | [Role] |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [SLOs / Peak load / DORA] | [Answer] | [User / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| SEGAS-00011 | Infrastructure utilisation monitoring | Home Office | SEGAS-00011.1 to 00011.6 |
| SEGAS-00014 | Service reliability | Home Office | SEGAS-00014.1 to 00014.9 |
| SEGAS-00018 | Collect DORA metrics | Home Office | SEGAS-00018.1 to 00018.4 |
| HO-MONITOR | Monitor and measure proactively (principle) | Home Office | Utilisation monitoring; DORA metrics |
| HO-MAC | Monitoring-as-code (MaC) (pattern) | Home Office | Service level expectations; improvement plan |
| HO-OTEL | Observability by OpenTelemetry (pattern) | Home Office | Improvement plan |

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

**Generated by**: ArcKit `/arckit-uk-homeoffice:uk-ho-reliability` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
