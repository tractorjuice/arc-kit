# AI Agent Governance Playbook

> **Guide Origin**: Community | **ArcKit Version**: [VERSION]

`/arckit-agent-architecture:agent-governance` creates an Agent Governance Framework covering oversight model, delegation and action authority, approval workflow, audit requirements, monitoring KPIs, escalation procedures, incident response, lifecycle assurance, a regulatory profile for each deployment, a regulatory crosswalk, and compliance mapping.

It uses the terms in the **Authority and Assurance Model** section of the overlay's reference (`references/agent-architecture-reference.md`): the action authority levels A0–A5, the assurance baseline, the nine reassessment triggers and the four provenance labels.

---

## Inputs

| Artefact | Purpose |
|----------|---------|
| Agent inventory (`ARC-<id>-AAGI-v1.0.md`) | Mandatory agent list, capabilities, risk levels, and the discovery findings raised to governance |
| Agent design (`ARC-<id>-AAGR-v1.0.md`) | Mandatory autonomy, tool use, decision patterns, integration points |
| Global principles (`ARC-000-PRIN-v1.0.md`) | Governance principles and human oversight standards |
| Architecture board (`ARC-<id>-BORD-v1.0.md`) | Board policies, risk appetite, approval precedents |
| Regulatory requirements (`projects/000-global/external/`) | AI Act, NIST AI RMF, sector governance standards and audit mandates as applicable |
| Existing governance policies (`projects/<id>/governance/`) | Current oversight models and approval hierarchies |
| Risk register (`ARC-<id>-RISK-v1.0.md`) | Residual risk and appetite, so material changes can be judged |
| Agent security (every `agent-security/ARC-<id>-AASE-<NNN>-v<N.N>.md`, one per scope), on a re-run | Policy enforcement point version, incident and near-miss evidence by deployment |
| AI Playbook, ATRS, DPIA, TCoP, Secure by Design, EU AI Act and other installed overlay assessments | Linked from the regulatory crosswalk; any that don't exist are listed as "Not yet produced" |

---

## Command

```bash
/arckit-agent-architecture:agent-governance <agent, project ID, or agent programme>
```

Output: `projects/<id>/ARC-<id>-AAOV-v1.0.md`

---

## Deliverable Snapshot

| Section | Contents |
|---------|----------|
| Oversight Model | Three oversight tiers (Tier 1 human-in-the-loop, Tier 2 human-on-the-loop, Tier 3 human-out-of-the-loop) assigned per agent by risk and autonomy |
| Delegation Authority | The accountable owner of each agent, who may grant which action levels and delegation scopes, who approves a new purpose, and the action on each discovery finding the inventory raises to governance |
| Action Authority Approval | The approved maximum level (A0–A5) per agent and use case, the escalation threshold, the accountable role for consequential actions, and prohibited action classes |
| Approval Matrix | Who approves design, deployment, tool access, and changes |
| Audit Requirements | Logs, evidence, retention, review cadence |
| Monitoring KPIs | Safety, quality, performance, incident, and drift signals |
| Escalation Procedures | Operational and governance escalation paths |
| Incident Response Plan | Severity, response times, owners, communications |
| Lifecycle Assurance | Per deployment: the assurance baseline, evaluation and monitoring, the nine reassessment triggers, gates, a change record and rollback |
| Deployment Regulatory Profile | Per deployment: purpose, users, jurisdictions, autonomy, data, the provider and deployer (EU AI Act terms) and the organisation that runs it day to day, any general-purpose AI model provider, classification and duties, with declared values kept apart from evidence |
| Regulatory Crosswalk | Each deployment against the AI Playbook, ATRS, DPIA, TCoP, Secure by Design and the EU AI Act overlay, with a provenance label on every row |
| Compliance Mapping | Applicable AI, security, data, and sector controls |
| Traceability | Links to inventory, design, principles, and board artefacts |

---

## Design-Time Assessment and Operational Assurance

The first run is a design-time assessment: it approves one configuration of each deployment, before it goes live. That approval stops being true when the model, instructions, tools, policy, memory or delegations change, so the Lifecycle Assurance section turns it into continuous operational assurance:

- The assurance baseline records the exact version of each element that was approved, and the deployed configuration ID ties the status to what is actually running. A deployment is Assured only while the two match.
- Monitoring and the nine reassessment triggers say what is watched in operation, who notices a change, and what happens next.
- A change that raises risk or the action level waits at a documented gate until its approver signs it off. If it goes wrong, the rollback plan returns to the last known good configuration.

Re-run the command when a trigger fires. It reads AAGR for the new configuration and AASE for security and incident evidence. On a first build AASE doesn't exist yet, because `/arckit-agent-architecture:agent-security` reads this framework, so trigger 9 starts with no incident evidence; re-run this command after agent security to fill it. Each incident agent security reports names the deployment it happened in: that deployment goes to Reassessment due, or Suspended, and the incident gets its own change record. Material changes in residual risk go to the risk register (`/arckit:risk`), and significant changes get an ADR (`/arckit:adr`). The AI Playbook, ATRS and EU AI Act commands read the assurance status and the regulatory profile when this framework exists.

The mechanism is implementation-neutral: any pipeline, evaluation tool or registry can produce the versions and dates the artefact records.

---

## Regulatory Profile and Crosswalk

Classification belongs to the deployment, not the model. The same agent platform can run an internal drafting assistant and a public-facing benefits decision-support service, and only the second may be in scope of the ATRS or a high-risk category. Each deployment therefore gets its own profile.

The profile keeps what the deployer **declares** (purpose, autonomy, roles, owner) apart from what the **evidence** shows, so a later assessment can confirm or contradict the declaration. Each crosswalk row carries one provenance label: Enacted, Official guidance, Proposal or Commentary. A proposal or commentary is never written as an obligation. A lifecycle or quality-management standard can be cited as evidence for a row, but not as proof of compliance with a whole regime. The linked commands stay authoritative for their own domains.

Per-agent purposes, data and retention are recorded once, in the agent design's `Personal Data and Purpose` section. This framework records who approves a new purpose, and that a change of purpose, data or tooling triggers a DPIA review. The DPIA stays the authoritative privacy artefact.

---

## Review Checklist

- Oversight model matches autonomy, risk, and user impact.
- Approval matrix covers deployment, tool access, model changes, and policy exceptions.
- Audit requirements include retention, reviewers, and evidence location.
- Monitoring KPIs are actionable and assigned to owners.
- Compliance mapping distinguishes required controls from advisory practices.
- Every agent has an accountable owner, and every A4 or A5 approval names an accountable role.
- No agent's design-time action levels or delegation exceed its approved maximum. A tool's own contract maximum may be higher: the lowest of the three limits applies.
- Every deployment's status traces to its deployed configuration ID, and each of the nine triggers names a gate.
- Each deployment has its own regulatory profile, and every crosswalk row has a provenance label.

---

## Related Commands

- `/arckit-agent-architecture:agent-security` - Run next. It reads this framework's oversight tiers and compliance requirements.
- `/arckit-agent-architecture:agent-integration` - Runs after security. It reads this framework's oversight, approval and audit requirements.
- `/arckit-togaf-adm:architecture-board` - Route high-impact agent decisions.
- `/arckit-agent-architecture:agent-maturity` - Assess programme maturity and improvement roadmap.
