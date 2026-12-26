# Stakeholder Drivers & Goals Analysis: [PROJECT_NAME]

> **Template Origin**: Official | **ArcKit Version**: [VERSION] | **Command**: `/arckit:stakeholders`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---------|------|--------|---------|-------------|---------------|
| [VERSION] | [DATE] | ArcKit AI | Initial creation from `/arckit:stakeholders` command | PENDING | PENDING |

---

## Executive Summary

### Purpose

This document identifies key stakeholders, their underlying drivers (motivations, concerns, needs), how these drivers manifest into goals, and the measurable outcomes that will satisfy those goals. This analysis ensures stakeholder alignment and provides traceability from individual concerns to project success metrics.

### Key Findings

[2-3 sentences summarizing the most important stakeholder drivers and potential conflicts or synergies]

### Critical Success Factors

- [Factor 1: What must be achieved for stakeholders to consider this successful]
- [Factor 2]
- [Factor 3]

### Stakeholder Alignment Score

**Overall Alignment**: [HIGH | MEDIUM | LOW]

[Brief explanation of alignment level and any significant conflicts that need resolution]

---

## Stakeholder Identification

### Internal Stakeholders

| Stakeholder | Role/Department | Influence | Interest | Engagement Strategy |
|-------------|----------------|-----------|----------|---------------------|
| [Name] | [Executive Sponsor / C-Level] | HIGH | HIGH | Active involvement, decision authority |
| [Name] | [Business Unit Leader] | HIGH | HIGH | Regular updates, requirements input |
| [Name] | [Product Owner] | MEDIUM | HIGH | Day-to-day collaboration |
| [Name] | [Technical Lead] | MEDIUM | HIGH | Architecture decisions, implementation |
| [Name] | [End Users] | LOW | HIGH | User testing, feedback sessions |
| [Name] | [Operations/Support] | MEDIUM | MEDIUM | Transition planning, runbooks |
| [Name] | [Finance] | MEDIUM | MEDIUM | Budget approvals, ROI validation |
| [Name] | [Compliance/Legal] | HIGH | MEDIUM | Regulatory requirements, risk assessment |
| [Name] | [Security/InfoSec] | HIGH | MEDIUM | Security controls, threat modeling |

### External Stakeholders

| Stakeholder | Organization | Relationship | Influence | Interest |
|-------------|--------------|--------------|-----------|----------|
| [Name] | [Regulatory Body] | Oversight | HIGH | MEDIUM |
| [Name] | [Vendor/Partner] | Supplier | MEDIUM | HIGH |
| [Name] | [End Customers] | Beneficiary | LOW | HIGH |
| [Name] | [Industry Body] | Standards | LOW | LOW |

### UK Government Digital Roles (GovS 005)

> Section 4.6 of the [Government Functional Standard GovS 005: Digital](https://www.gov.uk/government/publications/government-functional-standard-govs-005-digital) (version 2.2, October 2026) defines the organisation-level roles and accountabilities below; it also defines one cross-government role, the senior officer accountable for digital strategy and planning across government. Include them when the project sits within a UK Government context. Power/interest values are typical starting points; set them for this project.

| Role (GovS 005) | Responsibility | Typical Power/Interest | Engagement Strategy |
|------|---------------|----------------------|---------------------|
| Accounting officer | Usually the permanent head of the department; accountable to Parliament for the stewardship of public resources and for the organisation's digital and data strategy being appropriate | HIGH / LOW | Keep Satisfied — briefings at major decision points |
| Senior officer accountable for the organisation's digital portfolio | Often known as the Chief Digital Officer or Chief Digital and Information Officer; leads digital and data transformation, strategy, governance and risk in the organisation | HIGH / MEDIUM | Keep Satisfied — strategy alignment, portfolio and risk reporting |
| Senior officer accountable for data | Often known as the Chief Data Officer; manages the organisation's data and information assets, including data used by AI-enabled systems | MEDIUM / MEDIUM | Keep Informed — data governance and data sharing decisions |
| Senior officer accountable for technology | Often known as the Chief Technology Officer, often supported by a Chief Architect; manages the organisation's digital and data solutions and gives technical direction | HIGH / MEDIUM | Keep Satisfied — architecture and technology decisions |
| Senior officer accountable for service delivery | Directs integrated management of service delivery, digital and non-digital; assigns service owners | HIGH / MEDIUM | Keep Satisfied — service portfolio reviews |
| Service owner | Accountable for the end-to-end service, digital and non-digital, including approvals, risks, costs and user feedback | HIGH / HIGH | Manage Closely — regular service reviews |
| Digital service manager | Responsible for developing and running the digital parts of the service day to day; accountable to the service owner | MEDIUM / HIGH | Manage Closely — backlog, performance data and incident reviews |

**Other UK Government delivery roles** (not defined in GovS 005; cite their own source):

| Role | Source | Responsibility | Typical Power/Interest | Engagement Strategy |
|------|--------|---------------|----------------------|---------------------|
| Senior Responsible Owner (SRO) | [Role of the senior responsible owner](https://www.gov.uk/government/publications/the-role-of-the-senior-responsible-owner); GovS 002: Project Delivery | Accountable leader of the programme or project | HIGH / HIGH | Manage Closely — steering board, decision escalation |
| Product manager | [GOV.UK Service Manual: set up a service team](https://www.gov.uk/service-manual/the-team/set-up-a-service-team) | Prioritises work against user needs and policy | MEDIUM / HIGH | Keep Informed — sprint reviews, roadmap input |
| Delivery manager | [GOV.UK Service Manual: set up a service team](https://www.gov.uk/service-manual/the-team/set-up-a-service-team) | Manages delivery cadence, risks and dependencies | MEDIUM / HIGH | Keep Informed — stand-ups, risk log |
| Organisation digital assurance team | [Digital Assurance Playbook](https://www.gov.uk/government/publications/digital-assurance-playbook/digital-assurance-playbook) | Carries out most digital and technology assurance since 1 April 2026 and supports teams through the organisation's approval process | HIGH / MEDIUM | Keep Satisfied — pipeline entry, assurance reviews |

### UK Government Security Roles (GovS 007)

> The [Government Functional Standard for Security (GovS 007)](https://www.gov.uk/government/publications/government-functional-standard-govs-007-security) defines mandatory protective security roles. Include these when the project sits within a UK Government context.

| Role | Responsibility | Typical Power/Interest | Engagement Strategy |
|------|---------------|----------------------|---------------------|
| Senior Security Risk Owner (SSRO) | Owns protective security risk at board level | HIGH / MEDIUM | Keep Satisfied — security risk escalation, quarterly review |
| Departmental Security Officer (DSO) | Day-to-day security coordination and policy implementation | HIGH / MEDIUM | Keep Satisfied — security compliance gates, incident reporting |
| Senior Information Risk Owner (SIRO) | Owns information and cyber security risk, signs off risk acceptance | HIGH / MEDIUM | Keep Satisfied — information risk decisions, DPIA sign-off |
| Cyber Security Lead | Operational cyber security, CAF assessment, GovAssure liaison | MEDIUM / HIGH | Keep Informed — security architecture reviews, pen test scheduling |

### Stakeholder Power-Interest Grid

```text
                          INTEREST
              Low                         High
        ┌─────────────────────┬─────────────────────┐
        │                     │                     │
        │   KEEP SATISFIED    │   MANAGE CLOSELY    │
   High │                     │                     │
        │  • Security         │  • Executive Sponsor│
        │  • Finance          │  • Business Lead    │
        │  • Compliance       │  • Project Board    │
 P      │                     │                     │
 O      ├─────────────────────┼─────────────────────┤
 W      │                     │                     │
 E      │      MONITOR        │    KEEP INFORMED    │
 R      │                     │                     │
   Low  │  • Industry Bodies  │  • End Users        │
        │                     │  • Product Owner    │
        │                     │  • Operations       │
        │                     │                     │
        └─────────────────────┴─────────────────────┘
```

| Stakeholder | Power | Interest | Quadrant | Engagement Strategy |
|-------------|-------|----------|----------|---------------------|
| Executive Sponsor | HIGH | HIGH | Manage Closely | Weekly steering meetings |
| Business Lead | HIGH | HIGH | Manage Closely | Regular status updates |
| Security Team | HIGH | LOW | Keep Satisfied | Milestone reviews |
| Finance | HIGH | LOW | Keep Satisfied | Budget checkpoints |
| Compliance | HIGH | MEDIUM | Keep Satisfied | Compliance gates |
| End Users | LOW | HIGH | Keep Informed | Newsletter, demos |
| Product Owner | LOW | HIGH | Keep Informed | Sprint reviews |
| Operations | LOW | HIGH | Keep Informed | Release notifications |
| Industry Bodies | LOW | LOW | Monitor | Annual updates |

**Quadrant Interpretation:**

- **Manage Closely** (High Power, High Interest): Key decision-makers requiring active engagement
- **Keep Satisfied** (High Power, Low Interest): Influential stakeholders needing periodic updates
- **Keep Informed** (Low Power, High Interest): Engaged stakeholders needing regular communication
- **Monitor** (Low Power, Low Interest): Minimal engagement required

---

## Stakeholder Drivers Analysis

### SD-1: [Stakeholder Name/Group] - [Primary Driver]

**Stakeholder**: [Name or group, e.g., "CFO" or "Finance Department"]

**Driver Category**: [STRATEGIC | OPERATIONAL | FINANCIAL | COMPLIANCE | PERSONAL | RISK | CUSTOMER]

**Driver Statement**: [What motivates this stakeholder? What are their underlying needs, concerns, or pressures?]

Examples:

- "Reduce operational costs by 20% to meet board targets"
- "Ensure regulatory compliance to avoid penalties"
- "Improve customer satisfaction to retain market share"
- "Reduce personal workload and manual processes"
- "Demonstrate innovation to secure promotion"

**Context & Background**:
[Why does this driver exist? What external or internal pressures are creating it?]

**Driver Intensity**: [CRITICAL | HIGH | MEDIUM | LOW]

**Enablers** (What would help):

- [Enabler 1]
- [Enabler 2]

**Blockers** (What would hinder):

- [Blocker 1]
- [Blocker 2]

**Related Stakeholders**:

- [Other stakeholders with similar or conflicting drivers]

---

### SD-2: [Stakeholder Name/Group] - [Primary Driver]

[Repeat structure for each key stakeholder and their primary drivers]

---

## Driver-to-Goal Mapping

### Goal G-1: [Goal Statement]

**Derived From Drivers**: [SD-1, SD-3, SD-5]

**Goal Owner**: [Primary stakeholder accountable for this goal]

**Goal Statement**: [SMART goal - Specific, Measurable, Achievable, Relevant, Time-bound]

Example: "Reduce invoice processing time from 7 days to 2 days by Q2 2026"

**Why This Matters**: [Connection back to driver - explain how achieving this goal satisfies the underlying driver]

**Success Metrics**:

- **Primary Metric**: [Quantitative measure]
- **Secondary Metrics**:
  - [Additional measure 1]
  - [Additional measure 2]

**Baseline**: [Current state measurement]

**Target**: [Desired future state]

**Measurement Method**: [How will we measure this? What data source?]

**Dependencies**:

- [What must be true or in place for this goal to be achievable]

**Risks to Achievement**:

- [Risk 1 that could prevent goal achievement]
- [Risk 2]

---

### Goal G-2: [Goal Statement]

[Repeat for each goal]

---

## Goal-to-Outcome Mapping

### Outcome O-1: [Measurable Business Outcome]

**Supported Goals**: [G-1, G-3, G-4]

**Outcome Statement**: [Quantifiable business result]

Example: "Increase operational efficiency by 30% measured by transactions per FTE per day"

**Measurement Details**:

- **KPI**: [Key Performance Indicator name]
- **Current Value**: [Baseline measurement]
- **Target Value**: [Goal after project completion]
- **Measurement Frequency**: [Daily | Weekly | Monthly | Quarterly]
- **Data Source**: [Where does the data come from?]
- **Report Owner**: [Who produces the measurement?]

**Business Value**:

- **Financial Impact**: [Revenue increase, cost savings, cost avoidance]
- **Strategic Impact**: [Market position, competitive advantage, capability building]
- **Operational Impact**: [Efficiency, quality, speed, scale]
- **Customer Impact**: [Satisfaction, retention, acquisition, NPS]

**Timeline**:

- **Phase 1 (Months 1-3)**: [Early indicator targets]
- **Phase 2 (Months 4-6)**: [Mid-project targets]
- **Phase 3 (Months 7-12)**: [Full target achievement]
- **Sustainment (Year 2+)**: [Long-term maintenance of gains]

**Stakeholder Benefits**:

- **[Stakeholder 1]**: [How they benefit from this outcome]
- **[Stakeholder 2]**: [How they benefit from this outcome]

**Leading Indicators** (early signals of success):

- [Indicator 1]
- [Indicator 2]

**Lagging Indicators** (final proof of success):

- [Indicator 1]
- [Indicator 2]

---

### Outcome O-2: [Measurable Business Outcome]

[Repeat for each outcome]

---

## Complete Traceability Matrix

### Stakeholder → Driver → Goal → Outcome

| Stakeholder | Driver ID | Driver Summary | Goal ID | Goal Summary | Outcome ID | Outcome Summary |
|-------------|-----------|----------------|---------|--------------|------------|-----------------|
| CFO | SD-1 | Reduce costs | G-1 | Cut processing time | O-1 | 30% efficiency gain |
| CFO | SD-1 | Reduce costs | G-2 | Automate workflows | O-1 | 30% efficiency gain |
| Compliance | SD-2 | Ensure compliance | G-3 | Implement audit trail | O-2 | Zero compliance violations |
| Customers | SD-3 | Faster service | G-1 | Cut processing time | O-3 | NPS increase +15 |
| [Add more rows] |

### Conflict Analysis

**Competing Drivers**:

- **Conflict 1**: [Stakeholder A] wants [X] but [Stakeholder B] needs [Y] which are incompatible because [reason]
  - **Resolution Strategy**: [How will this be resolved? Trade-offs? Phased approach?]

- **Conflict 2**: [Description]
  - **Resolution Strategy**: [Approach]

**Synergies**:

- **Synergy 1**: [Stakeholder A]'s driver [SD-X] aligns perfectly with [Stakeholder B]'s driver [SD-Y] - achieving [goal] satisfies both
- **Synergy 2**: [Description]

---

## Communication & Engagement Plan

### Stakeholder-Specific Messaging

#### [Stakeholder Name/Group]

**Primary Message**: [What do they need to know? Focus on their drivers and outcomes]

**Key Talking Points**:

- [Point 1 addressing their driver]
- [Point 2 showing benefit to them]
- [Point 3 addressing their concerns]

**Communication Frequency**: [Weekly | Bi-weekly | Monthly | As-needed]

**Preferred Channel**: [Email | Meetings | Dashboard | Reports]

**Success Story**: [What does "good news" look like for this stakeholder?]

---

## Change Impact Assessment

### Impact on Stakeholders

| Stakeholder | Current State | Future State | Change Magnitude | Resistance Risk | Mitigation Strategy |
|-------------|---------------|--------------|------------------|-----------------|---------------------|
| [Name] | [How they work today] | [How they'll work after] | [HIGH\|MED\|LOW] | [HIGH\|MED\|LOW] | [Approach to reduce resistance] |

### Change Readiness

**Champions** (Enthusiastic supporters):

- [Stakeholder] - [Why they support it]

**Fence-sitters** (Neutral, need convincing):

- [Stakeholder] - [What would convince them]

**Resisters** (Opposed or skeptical):

- [Stakeholder] - [Why they resist] - [Strategy to address]

---

## Risk Register (Stakeholder-Related)

### Risk R-1: [Risk Name]

**Related Stakeholders**: [Who is affected or involved]

**Risk Description**: [What could go wrong with stakeholder alignment or satisfaction]

**Impact on Goals**: [Which goals would be affected]

**Probability**: [HIGH | MEDIUM | LOW]

**Impact**: [HIGH | MEDIUM | LOW]

**Mitigation Strategy**: [How to reduce probability or impact]

**Contingency Plan**: [If risk occurs, what's plan B]

---

### Risk R-2: [Risk Name]

[Repeat for each stakeholder-related risk]

---

## Governance & Decision Rights

### Decision Authority Matrix (RACI)

| Decision Type | Responsible | Accountable | Consulted | Informed |
|---------------|-------------|-------------|-----------|----------|
| Budget approval | Finance | Executive Sponsor | PMO | All stakeholders |
| Requirements prioritization | Product Owner | Business Unit Leader | End Users, Architect | Vendor |
| Architecture decisions | Technical Lead | Enterprise Architect | Security, Ops | Business |
| Go/No-go for go-live | Executive Sponsor | Business Unit Leader | All | All |
| [Add more decision types] |

### Escalation Path

1. **Level 1**: Project Manager / Product Owner (day-to-day decisions)
2. **Level 2**: Steering Committee (scope, timeline, budget variances)
3. **Level 3**: Executive Sponsor (strategic direction, major conflicts)

---

## Validation & Sign-off

### Stakeholder Review

| Stakeholder | Review Date | Comments | Status |
|-------------|-------------|----------|--------|
| [Name] | [Date] | [Feedback] | [APPROVED \| CHANGES_REQUESTED] |

### Document Approval

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Project Sponsor | | | |
| Business Owner | | | |
| Enterprise Architect | | | |

---

## Appendices

### Appendix A: Stakeholder Interview Summaries

#### Interview with [Stakeholder Name] - [Date]

**Key Points**:

- [Point 1]
- [Point 2]

**Quotes**:

- "[Direct quote that captures their driver]"

**Follow-up Actions**:

- [Action 1]

---

### Appendix B: Survey Results

[If stakeholder surveys were conducted, summarize results here]

---

### Appendix C: References

- [Architecture Principles document]
- [Strategic Plan]
- [Business Case]
- [Related project documentation]

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 0.1 | [Date] | [Name] | Initial draft |
| 1.0 | [Date] | [Name] | Approved version |

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.
> A source nobody has checked, such as an AI-made transcript, takes an unverified Type, and a statement cited only to such sources carries a **Needs confirmation** line naming the role who should confirm it.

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

**Generated by**: ArcKit `/arckit:stakeholders` command
**Generated on**: [DATE]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
