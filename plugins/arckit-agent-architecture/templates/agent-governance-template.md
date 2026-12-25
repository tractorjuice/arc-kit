---
title: "Agent Governance Framework"
docType: AAOV
templateVersion: "2.0"
---

# Agent Governance Framework

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## 1. Oversight Model

### 1.1 Oversight Tiers

| Tier | Model | When Applied | Human Role |
|------|-------|-------------|-----------|
| Tier 1 | Human-in-the-loop | High-risk decisions, output to end users | Approves each action |
| Tier 2 | Human-on-the-loop | Routine operations with monitoring | Reviews dashboards, intervenes if needed |
| Tier 3 | Human-out-of-the-loop | Automated, auditable tasks | Post-facto audit |

### 1.2 Oversight Assignment

| Agent ID | Risk Level | Oversight Tier | Justification |
|----------|-----------|---------------|---------------|
| AGT-001 | [Critical] | [Tier 1] | [Justification] |

## 2. Delegation Authority

The links of each agent's identity and delegation chain are in AAGR's `Identity and Delegation Matrix`. This section records who is accountable for each agent, who may authorise its delegations, and what governance does about each discovery finding raised to it.

### 2.1 Accountable Owners

| Agent ID | Accountable Owner (role and name) | Deputy | May Revoke Delegations |
|----------|-----------------------------------|--------|------------------------|
| AGT-001 | [Service owner, named person] | [Deputy role] | [Roles] |

### 2.2 Delegation Grant Authority

| Grantor Role | Agent ID | Levels It May Grant | Delegation Scope | Maximum Expiry | Sub-agent Delegation | Countersignature |
|--------------|----------|---------------------|------------------|----------------|----------------------|------------------|
| [Role] | AGT-001 | [A0–A2] | [Resources and actions] | [8 hours] | [Attenuation only / None] | [Not required / Role] |

### 2.3 Purpose Governance

Per-agent purposes, data and retention are in AAGR's `Personal Data and Purpose` section. This table records who governs them.

| Agent ID | Approved Purposes (AAGR ref) | Who Approves a New Purpose | DPIA Review Triggered By | DPIA |
|----------|------------------------------|----------------------------|--------------------------|------|
| AGT-001 | [Purposes] | [Role, after DPO advice] | Change of purpose, data or tooling | [ARC-xxx-DPIA-vX.Y / Not yet produced] |

### 2.4 Discovery Findings

Every `DISC-xxx` finding AAGI's `Discovery and Reconciliation` section raises to AAOV, under its own ID. Write "None raised" when AAGI raises none to AAOV, or "AAGI has no Discovery and Reconciliation section" when it is absent.

| Finding | Agent ID | Type | Governance Action or Closure | Status |
|---------|----------|------|------------------------------|--------|
| [DISC-xxx] | [AGT-xxx or AGT-PROV-NNN] | [Type from AAGI 7.3] | [Owner named in 2.1 / deployment assured in section 9 / model or provider approved through a gate, or removed / registered, or decommissioned] | [Open, due YYYY-MM-DD / Closed: evidence] |

## 3. Action Authority Approval

Levels are the action authority ladder A0–A5. The approved maximum is the ceiling for the agent's own rows in AAGR's `Action Authority` table and for its delegation's Max Level in the `Identity and Delegation Matrix`. A tool's contract maximum, in AASE's tool permission matrix, may sit above it: the effective limit of an action is the lowest of this maximum, the delegation held and the tool contract's maximum.

| Agent ID | Use Case | Deployment | Approved Max Level | Escalation Threshold | Accountable Role (A4–A5) | Prohibited Action Classes | Approved By | Date |
|----------|----------|------------|--------------------|----------------------|--------------------------|---------------------------|-------------|------|
| AGT-001 | [Use case] | DEP-001 | [A0–A5] | [Condition that sends the action to a person] | [Role / — below A4] | [Classes the agent must never perform] | [Role] | [YYYY-MM-DD] |

## 4. Approval Matrix

| Risk Tier | Decision Type | Approver | SLA | Escalation |
|-----------|---------------|----------|-----|-----------|
| Critical | All | [Named person + Board] | [1 business day] | [Board Chair] |
| High | Operational | [Team lead] | [4 hours] | [Director] |
| Medium | Automated | [System] | [Immediate] | [Team lead] |
| Low | Fully automated | [Agent] | [Immediate] | [Monitor] |

## 5. Audit Requirements

| Audit Type | Frequency | Scope | Retention |
|------------|-----------|-------|-----------|
| Full audit | Quarterly | All agent actions | [2 years] |
| Spot check | Weekly | Sample of outputs | [1 year] |
| Security audit | Monthly | Security-relevant actions | [3 years] |

## 6. Monitoring KPIs

| KPI | Target | Current | Status |
|-----|--------|---------|--------|
| Approval rate | [>95%] | [98%] | ✅ |
| Escalation rate | [<5%] | [3%] | ✅ |
| Mean time to audit | [<24h] | [12h] | ✅ |

## 7. Escalation Procedures

```mermaid
flowchart TD
    A[Agent detects anomaly] --> B{Risk level}
    B -->|Low| C[Log and continue]
    B -->|Medium| D[Notify human monitor]
    B -->|High| E[Halt and escalate]
    B -->|Critical| G[Immediate halt and emergency procedures]
    E --> F[Incident response]
    G --> F
    G --> H[Regulatory notification]
```

## 8. Incident Response Plan

| Phase | Action | Owner | Timeline |
|-------|--------|-------|----------|
| Detection | [Auto-monitoring triggers] | [System] | [Immediate] |
| Containment | [Isolate agent] | [SRE] | [<15 min] |
| Assessment | [Determine scope] | [Lead architect] | [<1h] |
| Resolution | [Apply fix] | [Team] | [<4h] |
| Post-mortem | [Root cause, prevention] | [Team] | [<1 week] |

## 9. Lifecycle Assurance

Design-time approval covers one configuration. This section keeps the approval true while the deployment runs and changes.

### 9.1 Deployment Assurance Status

| Deployment | Agent ID | Approved Configuration ID | Deployed Configuration ID | Assurance Status | Last Assessed |
|------------|----------|---------------------------|---------------------------|------------------|---------------|
| DEP-001 | AGT-001 | [Release tag or digest] | [Release tag or digest] | [Assured / Reassessment due / Suspended] | [YYYY-MM-DD] |

A deployment is Assured only when its deployed configuration ID equals its approved configuration ID and its evaluation suite last passed on that configuration.

### 9.2 Assurance Baseline

| Deployment | Element | Version or Versioned Source | Owner |
|------------|---------|-----------------------------|-------|
| DEP-001 | Model and provider | [Provider, model, version] | [Role] |
| DEP-001 | System instructions | [Version or link to versioned source] | [Role] |
| DEP-001 | Tools and MCP endpoints | [Inventory version or link] | [Role] |
| DEP-001 | Policy and guardrails | [PEP policy version] | [Role] |
| DEP-001 | Memory configuration and retention | [Version or link] | [Role] |
| DEP-001 | Delegated-authority profile | [Version of sections 2–3] | [Role] |
| DEP-001 | Evaluation suite | [Suite version] | [Role] |

### 9.3 Evaluation and Monitoring

| Deployment | Evaluation Suite | Pass Criteria | Last Passed | Monitoring Requirement | Alert Threshold | Monitored By |
|------------|------------------|---------------|-------------|------------------------|-----------------|--------------|
| DEP-001 | [Suite and version] | [Criteria] | [YYYY-MM-DD] | [Signal watched in operation] | [Threshold] | [Role or service] |

### 9.4 Reassessment Triggers

| # | Trigger | What Is Detected | Detected By | What Happens | Gate |
|---|---------|------------------|-------------|--------------|------|
| 1 | Model or provider change | [Observable change] | [Role or control] | [Action] | [G-x] |
| 2 | New tool, or a material change to an existing one | | | [Includes DPIA review] | |
| 3 | Permission or action-level expansion | | | | |
| 4 | New category of data | | | [Includes DPIA review] | |
| 5 | New class of autonomous action | | | | |
| 6 | Memory or retention change | | | | |
| 7 | New jurisdiction or user population | | | [Refresh section 10] | |
| 8 | Changed risk classification | | | [Refresh sections 10–11] | |
| 9 | Security incident or significant near miss | [A row in AASE section 10.5 `Reassessment Feed`, which names the deployment, or "No AASE yet" on a first build] | | [Named deployment's 9.1 status set to Reassessment due, or Suspended; a 9.6 Change Record row for the incident] | |

Trigger 9 is matched by deployment: each AASE section 10.5 row names one `DEP-xxx`. That deployment's 9.1 status becomes Reassessment due, or Suspended when containment needs it, and the incident gets its own 9.6 Change Record row with trigger 9.

### 9.5 Approval and Deployment Gates

| Gate | Applies To | Evidence Required | Approver (role) | Blocks Deployment Until |
|------|------------|-------------------|-----------------|-------------------------|
| G-1 | [Low-risk change] | [Evidence] | [Role] | [Condition] |
| G-2 | [High-risk change: raises risk or action level] | [Evaluation pass, RISK update, ADR] | [Named accountable role] | [Condition] |

### 9.6 Change Record

| Change ID | Deployment | Element Changed | From → To | Triggers | Gate | Gate Outcome | Follow-up (RISK / ADR / DPIA) |
|-----------|------------|-----------------|-----------|----------|------|--------------|-------------------------------|
| CHG-001 | DEP-001 | [Element, or "Incident INC-xxx (AASE 10.5)" for trigger 9] | [Old → new version, or old → new assurance status] | [Trigger numbers] | [G-x] | [Pending / Passed / Rejected] | [Artefact IDs] |

### 9.7 Rollback

| Deployment | Rollback Criteria | Rollback Method | Last Known Good Configuration | Recovery Target | Owner |
|------------|-------------------|-----------------|-------------------------------|-----------------|-------|
| DEP-001 | [Condition] | [How] | [Configuration ID] | [Time] | [Role] |

### 9.8 Assurance Inputs and Outputs

| Artefact | Direction | What Passes |
|----------|-----------|-------------|
| AAGR | In | Configuration elements for the baseline |
| AASE | In | Security control and incident evidence (trigger 9); none on a first build, which runs before AASE exists |
| RISK | Out | Material changes in residual risk |
| ADR | Out | Significant architecture or control changes |
| AIPB, ATRS, regulatory overlays | Out | Assurance status from 9.1 |

## 10. Deployment Regulatory Profile

One profile per deployment, not per model or platform. Declared values come from the deployer; evidence comes from an artefact or a test. Status is Confirmed, Contradicted or Not yet evidenced.

### 10.1 DEP-001: [Deployment name]

| Field | Declared | Evidence | Status |
|-------|----------|----------|--------|
| Agent platform and agent | [Platform, AGT-xxx] | [AAGI ref] | [Status] |
| Intended purpose | [Purpose] | [Source] | [Status] |
| User population | [Who uses or is affected] | [Source] | [Status] |
| Jurisdictions | [Jurisdictions] | [Source] | [Status] |
| Autonomy | [Oversight tier, approved max level] | [Sections 1 and 3, AASE] | [Status] |
| Consequential actions | [Actions at A3 and above] | [AAGR tool contracts] | [Status] |
| Data | [Categories] | [AAGR `Personal Data and Purpose`, DPIA] | [Status] |
| Provider / deployer (EU AI Act terms) / organisation that runs it day to day | [AI system provider; deployer; organisation that runs it] | [Contract or ADR] | [Status] |
| General-purpose AI model provider | [Provider of the model the system is built on, or None] | [Contract or model card] | [Status] |
| Classification | [Per regime that defines one, with label] | [Assessment artefact] | [Status] |
| Transparency and register duties | [Duties, with label] | [ATRS or register entry] | [Status] |
| Output-marking duties | [Duties, with label / None] | [Source] | [Status] |
| Accountable owner | [Role and name] | [Section 2.1] | [Status] |
| Linked artefacts | [Document IDs] | — | — |

## 11. Regulatory Crosswalk

Each row is one deployment against one regime. The linked command stays authoritative for its domain. Provenance is Enacted, Official guidance, Proposal or Commentary; an Enacted row gives the date it applies from.

| Deployment | Regime or Framework | ArcKit Artefact | Applies? | Obligation or Finding | Provenance | Applies From | Source |
|------------|---------------------|-----------------|----------|-----------------------|------------|--------------|--------|
| DEP-001 | UK AI Playbook | AIPB [ID / Not yet produced] | [Yes / No / To confirm] | [Finding] | [Label] | [Date / —] | [URL or artefact] |
| DEP-001 | ATRS | ATRS [ID / Not yet produced] | | | | | |
| DEP-001 | UK GDPR DPIA | DPIA [ID / Not yet produced] | | | | | |
| DEP-001 | Technology Code of Practice | TCOP [ID / Not yet produced] | | | | | |
| DEP-001 | Secure by Design | SECD [ID / Not yet produced] | | | | | |
| DEP-001 | EU AI Act | AIACT [ID / Not yet produced] | | | | | |

## 12. Compliance Mapping

| Framework | Requirement | Status | Evidence | Provenance |
|-----------|-------------|--------|----------|------------|
| UK AI Playbook | [Req ID] | [Compliant/Partial] | [Evidence] | [Label] |
| EU AI Act | [Annex] | [Compliant/Partial] | [Evidence] | [Label] |
| NIST AI RMF | [Function] | [Compliant/Partial] | [Evidence] | [Label] |

## 13. Traceability

[AAGI → AAGR → AAOV → AASE links, plus RISK, ADR, DPIA, AIPB, ATRS and overlay artefacts named in sections 9–11]

---
[Generation footer]
