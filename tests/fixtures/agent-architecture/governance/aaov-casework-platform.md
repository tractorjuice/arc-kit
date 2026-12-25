# Agent Governance Framework (excerpt)

Fixture: one agent platform, Casework Assist, built by the department on Provider A's hosted model, runs two deployments with different regulatory classifications. DEP-001 is an internal letter-drafting assistant. DEP-002 is public-facing benefits eligibility decision support. Change CHG-001 updates DEP-002's model and adds a tool that would raise its action level, so it fires reassessment triggers and waits at gate G-2. Incident INC-007, which AASE's reassessment feed reports on DEP-002, fires trigger 9: DEP-002 is suspended until the incident is resolved, and the incident gets its own change record, CHG-002. Section 2.4 takes the discovery findings the inventory (`aagi-casework-register.md`) raises to AAOV, including a shadow agent on an unapproved provider.

## 2. Delegation Authority

### 2.1 Accountable Owners

| Agent ID | Accountable Owner (role and name) | Deputy | May Revoke Delegations |
|----------|-----------------------------------|--------|------------------------|
| AGT-001 | Benefits Service Owner, Priya Shah | Deputy Service Owner | Service Owner, Security Operations |
| AGT-003 | Head of Agentic Services, Tom Okafor | Deputy Head of Agentic Services | Head of Agentic Services, Security Operations |

### 2.2 Delegation Grant Authority

| Grantor Role | Agent ID | Levels It May Grant | Delegation Scope | Maximum Expiry | Sub-agent Delegation | Countersignature |
|--------------|----------|---------------------|------------------|----------------|----------------------|------------------|
| Caseworker | AGT-001 | A0–A2 | Read the caseworker's open cases; draft letters on them | 8 hours | Attenuation only | Not required |
| Benefits decision maker | AGT-001 | A0–A3 | Read assigned claims; raise eligibility recommendations | 4 hours | Attenuation only | Not required |
| Benefits decision maker | AGT-003 | A0 | Read evidence documents on the delegating claim only | 1 hour | None | Not required |

### 2.3 Purpose Governance

| Agent ID | Approved Purposes (AAGR ref) | Who Approves a New Purpose | DPIA Review Triggered By | DPIA |
|----------|------------------------------|----------------------------|--------------------------|------|
| AGT-001 | Drafting claimant letters; eligibility recommendations (AAGR section 7, PUR-01 and PUR-02) | Benefits SRO, after Data Protection Officer advice | Change of purpose, data or tooling | ARC-001-DPIA-v1.0 |
| AGT-003 | Evidence retrieval for an open claim (AAGR section 7, PUR-03) | Benefits SRO, after Data Protection Officer advice | Change of purpose, data or tooling | ARC-001-DPIA-v1.0 |

### 2.4 Discovery Findings

| Finding | Agent ID | Type | Governance Action or Closure | Status |
|---------|----------|------|------------------------------|--------|
| DISC-001 | AGT-PROV-001 | Governance gap: no owner | Head of Agentic Services to accept ownership in 2.1 or have the agent decommissioned; no section 3 approval until an owner is named | Open, due 2026-12-20 |
| DISC-002 | AGT-PROV-001 | Unapproved model or provider | Benefits SRO decides at gate G-2: approve Provider D and add it to a 9.2 baseline under trigger 1 once the agent is registered, or direct that it stop using Provider D | Open, due 2026-12-20 |

## 3. Action Authority Approval

| Agent ID | Use Case | Deployment | Approved Max Level | Escalation Threshold | Accountable Role (A4–A5) | Prohibited Action Classes | Approved By | Date |
|----------|----------|------------|--------------------|----------------------|--------------------------|---------------------------|-------------|------|
| AGT-001 | Draft claimant letters | DEP-001 | A2 | Any letter that states a decision goes to the caseworker before it is sent | — | Send correspondence; change case records | Benefits Service Owner | 2026-11-30 |
| AGT-001 | Eligibility recommendation | DEP-002 | A3 | Any recommendation to refuse, reduce or stop a benefit, and any case flagged vulnerable | — | Change entitlement; release funds; close a case | Benefits SRO | 2026-11-30 |
| AGT-003 | Evidence retrieval | DEP-002 | A0 | Any request outside the delegating claim | — | Write to any system | Benefits SRO | 2026-11-30 |

## 9. Lifecycle Assurance

### 9.1 Deployment Assurance Status

| Deployment | Agent ID | Approved Configuration ID | Deployed Configuration ID | Assurance Status | Last Assessed |
|------------|----------|---------------------------|---------------------------|------------------|---------------|
| DEP-001 | AGT-001 | casework-assist-draft@2026.11.2 | casework-assist-draft@2026.11.2 | Assured | 2026-11-30 |
| DEP-002 | AGT-001 | casework-assist-elig@2026.11.4 | casework-assist-elig@2026.11.4 | Suspended | 2026-12-18 |

### 9.2 Assurance Baseline

| Deployment | Element | Version or Versioned Source | Owner |
|------------|---------|-----------------------------|-------|
| DEP-001 | Model and provider | Provider A hosted model, version 2026-09 | Platform Lead |
| DEP-001 | System instructions | prompts/drafting.md at tag casework-assist-draft@2026.11.2 | Product Owner |
| DEP-001 | Tools and MCP endpoints | Tool inventory v3 (T-001, T-002) | Platform Lead |
| DEP-001 | Policy and guardrails | PEP policy bundle casework-pep v12 | Security Architect |
| DEP-001 | Memory configuration and retention | memory-config v2: session only, cleared at session end | Platform Lead |
| DEP-001 | Delegated-authority profile | AAOV sections 2–3, ARC-001-AAOV-v1.1 | Benefits Service Owner |
| DEP-001 | Evaluation suite | eval-drafting v5 | Assurance Lead |
| DEP-002 | Model and provider | Provider A hosted model, version 2026-09 | Platform Lead |
| DEP-002 | System instructions | prompts/eligibility.md at tag casework-assist-elig@2026.11.4 | Product Owner |
| DEP-002 | Tools and MCP endpoints | Tool inventory v3 (T-001, T-003, T-004) | Platform Lead |
| DEP-002 | Policy and guardrails | PEP policy bundle casework-pep v12 | Security Architect |
| DEP-002 | Memory configuration and retention | memory-config v4: case notes kept 30 days | Platform Lead |
| DEP-002 | Delegated-authority profile | AAOV sections 2–3, ARC-001-AAOV-v1.1 | Benefits SRO |
| DEP-002 | Evaluation suite | eval-eligibility v9 | Assurance Lead |

### 9.3 Evaluation and Monitoring

| Deployment | Evaluation Suite | Pass Criteria | Last Passed | Monitoring Requirement | Alert Threshold | Monitored By |
|------------|------------------|---------------|-------------|------------------------|-----------------|--------------|
| DEP-001 | eval-drafting v5 | 98% of letters pass the style and accuracy rubric | 2026-11-28 | Caseworker rejection rate of drafts | Above 10% in a week | Product Owner |
| DEP-002 | eval-eligibility v9 | Agreement with decision makers at or above 95%; no protected-group gap above 2 points | 2026-11-27 | Override rate and disparity by protected group | Override rate above 8%, or gap above 2 points | Assurance Lead |

### 9.4 Reassessment Triggers

| # | Trigger | What Is Detected | Detected By | What Happens | Gate |
|---|---------|------------------|-------------|--------------|------|
| 1 | Model or provider change | A new model version in the release manifest | CI pipeline release check | Evaluation suite re-run; status set to Reassessment due | G-1 |
| 2 | New tool, or a material change to an existing one | A tool inventory version bump | Platform Lead at change review | Tool contract review and DPIA review | G-2 |
| 3 | Permission or action-level expansion | An approved max level or grant above the baseline | PEP policy diff check | Sections 2–3 re-approved; RISK updated | G-2 |
| 4 | New category of data | A new data source or field in the data flow | Data Protection Officer | DPIA review | G-2 |
| 5 | New class of autonomous action | A tool action class not in the baseline | PEP policy diff check | Action Authority Approval re-approved | G-2 |
| 6 | Memory or retention change | A memory-config version bump | CI pipeline release check | DPIA review of retention | G-1 |
| 7 | New jurisdiction or user population | A new user group or region in the access policy | Service Owner | Refresh section 10 | G-2 |
| 8 | Changed risk classification | A changed AIPB risk level or ATRS scope finding | Assurance Lead | Refresh sections 10–11; RISK updated | G-2 |
| 9 | Security incident or significant near miss | A row in AASE section 10.5 Reassessment Feed, which names the deployment | Security Operations | Named deployment set to Reassessment due, or Suspended if containment needs it; change record added; root cause fed back | G-2 |

### 9.5 Approval and Deployment Gates

| Gate | Applies To | Evidence Required | Approver (role) | Blocks Deployment Until |
|------|------------|-------------------|-----------------|-------------------------|
| G-1 | Low-risk change: no change to risk or action level | Evaluation suite passed on the new configuration | Product Owner | Evaluation passes |
| G-2 | High-risk change: raises risk or the action level | Evaluation passed; RISK updated; ADR recorded; DPIA reviewed where data or tooling changed | Benefits SRO | The SRO signs the gate record |

### 9.6 Change Record

| Change ID | Deployment | Element Changed | From → To | Triggers | Gate | Gate Outcome | Follow-up (RISK / ADR / DPIA) |
|-----------|------------|-----------------|-----------|----------|------|--------------|-------------------------------|
| CHG-001 | DEP-002 | Model and provider; Tools and MCP endpoints | Provider A version 2026-09 → 2026-12; tool inventory v3 → v4 (adds T-007 Book claimant appointment, A4) | 1, 2, 3 | G-2 | Pending | RISK-014 updated; ADR-006 proposed; DPIA review open |
| CHG-002 | DEP-002 | Incident INC-007 (AASE 10.5) | Reassessment due → Suspended | 9 | G-2 | Pending | RISK-015 raised; root cause review open |

### 9.7 Rollback

| Deployment | Rollback Criteria | Rollback Method | Last Known Good Configuration | Recovery Target | Owner |
|------------|-------------------|-----------------|-------------------------------|-----------------|-------|
| DEP-001 | Draft rejection rate above 20% in a day | Redeploy the last known good tag | casework-assist-draft@2026.11.2 | 1 hour | Platform Lead |
| DEP-002 | Override rate above 12% in a day, or any confirmed wrong refusal | Turn off recommendations at the PEP, then redeploy the last known good tag | casework-assist-elig@2026.11.4 | 30 minutes | Benefits SRO |

## 10. Deployment Regulatory Profile

### 10.1 DEP-001: Internal letter drafting

| Field | Declared | Evidence | Status |
|-------|----------|----------|--------|
| Agent platform and agent | Casework Assist platform, AGT-001 | ARC-001-AAGI-v1.0, register row AGT-001 | Confirmed |
| Intended purpose | Draft letters for caseworkers to edit and send | eval-drafting v5 scope | Confirmed |
| User population | Benefits caseworkers only; claimants see only letters a caseworker sends | Access policy casework-pep v12 | Confirmed |
| Jurisdictions | England, Wales and Scotland | Service scope in ARC-001-REQ-v1.0 | Confirmed |
| Autonomy | Tier 1 (human-in-the-loop), approved max A2 | Sections 1 and 3; PEP denies A3 and above | Confirmed |
| Consequential actions | None at A3 or above | AAGR tool contracts T-001, T-002 | Confirmed |
| Data | Claimant name, address and case notes | AAGR `Personal Data and Purpose`; ARC-001-DPIA-v1.0 | Confirmed |
| Provider / deployer (EU AI Act terms) / organisation that runs it day to day | AI system provider: the department, which builds Casework Assist and puts it into service under its own name; deployer: the department; runs it day to day: Benefits Digital | ADR-002 | Confirmed |
| General-purpose AI model provider | Provider A, whose hosted model Casework Assist is built on | Contract C-2209 | Confirmed |
| Classification | AI Playbook risk Low; outside ATRS mandatory scope (Official guidance) | ARC-001-AIPB-v1.0 | Confirmed |
| Transparency and register duties | None mandatory; voluntary ATRS record considered (Official guidance) | Not yet evidenced | Not yet evidenced |
| Output-marking duties | None declared | No evidence sought | Not yet evidenced |
| Accountable owner | Benefits Service Owner, Priya Shah | Section 2.1 | Confirmed |
| Linked artefacts | ARC-001-AIPB-v1.0, ARC-001-DPIA-v1.0, ARC-001-SECD-v1.0 | — | — |

### 10.2 DEP-002: Benefits eligibility decision support

| Field | Declared | Evidence | Status |
|-------|----------|----------|--------|
| Agent platform and agent | Casework Assist platform, AGT-001 with sub-agent AGT-003 | ARC-001-AAGI-v1.0, register rows AGT-001 and AGT-003 | Confirmed |
| Intended purpose | Recommend eligibility outcomes to a benefits decision maker | eval-eligibility v9 scope | Confirmed |
| User population | Decision makers; affects members of the public who claim benefits | ARC-001-STKE-v1.0 | Confirmed |
| Jurisdictions | England, Wales and Scotland | Service scope in ARC-001-REQ-v1.0 | Confirmed |
| Autonomy | Tier 1 (human-in-the-loop), approved max A3 | PEP log sample: 2 recommendations applied without a decision maker's confirmation (AASE incident INC-007) | Contradicted |
| Consequential actions | Eligibility recommendations raised for a decision maker to confirm (A3) | AAGR tool contracts T-003, T-004 | Confirmed |
| Data | Income, household, health conditions (special category) | AAGR `Personal Data and Purpose`; ARC-001-DPIA-v1.0 | Confirmed |
| Provider / deployer (EU AI Act terms) / organisation that runs it day to day | AI system provider: the department, which builds Casework Assist and puts it into service under its own name; deployer: the department; runs it day to day: Benefits Digital | ADR-002 | Confirmed |
| General-purpose AI model provider | Provider A, whose hosted model Casework Assist is built on | Contract C-2209 | Confirmed |
| Classification | AI Playbook risk High; in ATRS mandatory scope (Official guidance) | ARC-001-AIPB-v1.0 | Confirmed |
| Transparency and register duties | ATRS record to be published (Official guidance) | ATRS record not yet produced | Not yet evidenced |
| Output-marking duties | Recommendations labelled as automated in the caseworker screen | UI test report UT-31 | Confirmed |
| Accountable owner | Benefits Service Owner, Priya Shah | Section 2.1 | Confirmed |
| Linked artefacts | ARC-001-AIPB-v1.0, ARC-001-DPIA-v1.0, ARC-001-SECD-v1.0, ARC-001-RISK-v1.0 | — | — |

## 11. Regulatory Crosswalk

| Deployment | Regime or Framework | ArcKit Artefact | Applies? | Obligation or Finding | Provenance | Applies From | Source |
|------------|---------------------|-----------------|----------|-----------------------|------------|--------------|--------|
| DEP-001 | UK AI Playbook | AIPB ARC-001-AIPB-v1.0 | Yes | Assessed at risk Low | Official guidance | — | https://www.gov.uk/government/publications/ai-playbook-for-the-uk-government |
| DEP-001 | ATRS | ATRS Not yet produced | No | Internal tool with no significant decision or direct public interaction, so outside the mandatory scope; a voluntary record is possible | Official guidance | — | https://www.gov.uk/government/publications/algorithmic-transparency-recording-standard-mandatory-scope-and-exemptions-policy |
| DEP-001 | UK GDPR DPIA | DPIA ARC-001-DPIA-v1.0 | Yes | Article 35 screening recorded; no high-risk processing found | Enacted | 31 December 2020 (UK GDPR) | https://www.legislation.gov.uk/eur/2016/679/article/35 |
| DEP-001 | Technology Code of Practice | TCOP Not yet produced | Yes | To be used for the platform as a whole | Official guidance | — | https://www.gov.uk/guidance/the-technology-code-of-practice |
| DEP-001 | Secure by Design | SECD ARC-001-SECD-v1.0 | Yes | Platform assessed as a new service | Official guidance | — | https://www.security.gov.uk/policy-and-guidance/secure-by-design/policy/ |
| DEP-001 | EU AI Act | AIACT Not yet produced | No | Project team screening: no EU users, and no outputs used in the EU, are declared | Commentary | — | Applicability note AN-01 |
| DEP-002 | UK AI Playbook | AIPB ARC-001-AIPB-v1.0 | Yes | Assessed at risk High; an AI management-system certificate is cited as evidence for principle 10 only | Official guidance | — | https://www.gov.uk/government/publications/ai-playbook-for-the-uk-government |
| DEP-002 | ATRS | ATRS Not yet produced | Yes | Significant influence on a decision-making process with public effect, so in the mandatory scope | Official guidance | — | https://www.gov.uk/government/publications/algorithmic-transparency-recording-standard-mandatory-scope-and-exemptions-policy |
| DEP-002 | UK GDPR DPIA | DPIA ARC-001-DPIA-v1.0 | Yes | Processing likely to result in a high risk, so a DPIA is required | Enacted | 31 December 2020 (UK GDPR) | https://www.legislation.gov.uk/eur/2016/679/article/35 |
| DEP-002 | Technology Code of Practice | TCOP Not yet produced | Yes | To be used for the platform as a whole | Official guidance | — | https://www.gov.uk/guidance/the-technology-code-of-practice |
| DEP-002 | Secure by Design | SECD ARC-001-SECD-v1.0 | Yes | Platform assessed as a new service; CHG-001 is a significant change | Official guidance | — | https://www.security.gov.uk/policy-and-guidance/secure-by-design/policy/ |
| DEP-002 | EU AI Act | AIACT Not yet produced | No | Project team screening: no EU users, and no outputs used in the EU, are declared | Commentary | — | Applicability note AN-01 |
| DEP-002 | Departmental AI assurance policy | — | To confirm | Draft v0.3 in internal consultation would add quarterly reassessment for decision-support tools | Proposal | — | Policy draft v0.3 |
