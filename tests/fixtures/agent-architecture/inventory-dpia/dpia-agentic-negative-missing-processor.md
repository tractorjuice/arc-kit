# Negative DPIA excerpt: must fail

A copy of `dpia-agentic.md` with Provider T's processor row removed, so flow APF-006 sends data to a recipient the processor table doesn't list, and Host H names a processor that isn't listed.

## 2. Description of Processing

### 2.2 Scope of Processing

#### How long are we keeping it?

| Data Type | Retention Period | Legal Basis for Retention | Deletion Method |
|-----------|------------------|---------------------------|-----------------|
| AGT-001 session memory (case context) | End of session | Business need (ARC-001-AAGR-v1.0, Personal Data and Purpose) | Cleared at session end |
| AGT-001 durable memory (case notes summary) | 90 days | Business need (ARC-001-AAGR-v1.0, Personal Data and Purpose) | Automated deletion job |

## 10. Review and Monitoring

### 10.1 Review Triggers

- [x] Agent change (only when section 15.4 is present): a change of an agent's purpose, personal data, tools, sub-agents, model or provider, memory or retention, jurisdiction or users

## 13. International Data Transfers

### 13.1 Transfer Details

| Recipient | Country | Data Transferred | Purpose | Volume | Adequacy Decision? |
|-----------|---------|------------------|---------|--------|-------------------|
| Provider T | United States | Case notes excerpts for translation | Translation of claimant letters | About 400 a month | NO: IDTA in place |
| Host H | United States | Case notes excerpts, as Provider T's hosting | Hosting Provider T's translation service | About 400 a month | NO: IDTA in place |

## 15. Algorithmic/AI Processing (if applicable)

### 15.4 Agentic Processing

**Sources**: ARC-001-AAGR-v1.0 (Personal Data and Purpose), ARC-001-AAOV-v1.0, ARC-001-AAGI-v1.1 (Discovery and Reconciliation). This DPIA remains the authoritative privacy artefact.

#### 15.4.1 Agent-Sourced DPIA Fields

| DPIA Field | DPIA Section | Agent Source | Value or Finding | Status |
|------------|--------------|--------------|------------------|--------|
| Processing description | 2.1, 2.2 | ARC-001-AAGR-v1.0, Personal Data and Purpose | AGT-001 combines the case record, address register and payments ledger to prepare casework actions | Filled |
| Necessity and proportionality | 4.3, 4.4 | ARC-001-AAGR-v1.0, Personal Data and Purpose | Ledger read needed to check payment status; address register needed to confirm contact details | Filled |
| Data minimisation | 4.4 | ARC-001-AAGR-v1.0, tool scopes | Ledger tool returns full bank details though only payment status is needed | Flagged: narrow the ledger tool scope |
| Purpose limitation | 2.3 | ARC-001-AAGR-v1.0, permitted purposes and reuse limits | Casework for the claimant's own claim only; no reuse for fraud analytics without a new DPIA | Filled |
| Retention | 2.2 | ARC-001-AAGR-v1.0, memory and retention rules | Session memory cleared at session end; durable summary kept 90 days | Filled |
| Processors and sub-processors | 15.4.3 | ARC-001-AAGR-v1.0 tools; ARC-001-AAGI-v1.1 7.1 | Provider B (model), Provider T (translation), Host H (Provider T's hosting) | Flagged: no sub-processor authorisation for Host H yet |
| International transfers | 13 | ARC-001-AAGI-v1.1 7.1; Provider T terms | Provider T and its sub-processor Host H process in the United States | Filled |
| Automated decision-making | 2.1, 12.1, 15.4.4 | ARC-001-AAGR-v1.0 decision role; ARC-001-AAOV-v1.0 action authority | Payment suspension at A4 is solely automated and significant | Filled |
| Residual risk | 6.4 | ARC-001-AAGI-v1.1 DISC-001; ARC-001-AAOV-v1.0 | DPIA-009 (over-broad ledger data), DPIA-010 (transfer to Provider T), DPIA-011 (automated suspension), DPIA-012 (Host H engaged with no written authorisation) | Filled |

#### 15.4.2 Agent Processing Flows

| Flow ID | Agent ID | From | To | Recipient Type | Data Categories | Recipient Role | Location |
|---------|----------|------|----|----------------|-----------------|----------------|----------|
| APF-001 | AGT-001 | Case management system | AGT-001 | Source | Identity, contact, health (special category), case history | Internal | United Kingdom |
| APF-002 | AGT-001 | Address register | AGT-001 | Source | Address history | Internal | United Kingdom |
| APF-003 | AGT-001 | Payments ledger | AGT-001 | Source | Payment status, bank details | Internal | United Kingdom |
| APF-004 | AGT-001 | AGT-001 | Hosted LLM (Provider B) | Model provider | Identity, case history, health (special category) | Processor | United Kingdom |
| APF-005 | AGT-001 | AGT-001 | AGT-004 evidence summariser | Sub-agent | Case history, health (special category) | Internal | United Kingdom |
| APF-006 | AGT-001 | AGT-001 | Translation API (Provider T) | Tool | Case notes excerpts, name | Processor | United States |
| APF-007 | AGT-001 | Translation API (Provider T) | Hosting platform (Host H) | Tool | Case notes excerpts, name | Sub-processor | United States |

#### 15.4.3 Processors and Sub-processors

| Provider | Service | Role | Engaged By | Contract or DPA | Data Categories | Processing Location | Transfer Safeguard |
|----------|---------|------|------------|-----------------|-----------------|---------------------|--------------------|
| Provider B | Hosted LLM | Processor | Controller | DPA-2026-014 | Identity, case history, health | United Kingdom | Not applicable |
| Host H | Hosting for Provider T | Sub-processor | Provider T | MISSING: DPIA-012 | Case notes excerpts, name | United States | Section 13: IDTA |

#### 15.4.4 Automated Decisions by Agents

| Agent ID | Decision | Action Level | Solely Automated? | Significant Effect? | Human Intervention Point | Contest or Appeal Route |
|----------|----------|--------------|-------------------|---------------------|--------------------------|-------------------------|
| AGT-001 | Prioritise cases for caseworkers | A1 | No: caseworker chooses | No | Not applicable | Not applicable |
| AGT-001 | Suspend a payment pending evidence | A4 | Yes | Yes | Caseworker review within 2 working days | Reconsideration request through the service |

#### 15.4.5 Regulatory and Guidance Mapping

| Source | Provenance | Checked | Requirement | DPIA Section | Control |
|--------|------------|---------|-------------|--------------|---------|
| UK GDPR Article 5(1)(b), (c), (e) | Enacted | 2026-12-25 | Purpose limitation, data minimisation, storage limitation | 2.2, 2.3, 4.4 | DPIA-009 |
| UK GDPR Article 28(2) | Enacted | 2026-12-25 | Controller authorises any sub-processor | 15.4.3 | DPA-2026-021; DPIA-012 |
| UK GDPR Article 22C | Enacted | 2026-12-25 | Safeguards for significant solely automated decisions | 12.1, 15.4.4 | DPIA-011 |
| UK GDPR Chapter V | Enacted | 2026-12-25 | Safeguards for transfers outside the UK | 13 | DPIA-010 |
| ICO tech futures: Agentic AI | Commentary | 2026-12-25 | Agents may process personal data beyond their original scope | 2.3, 10.1 | Agent change trigger |
| ICO guidance: Automated decision-making, including profiling (final, 9 December 2026) | Official guidance | 2026-12-25 | Meaningful human involvement in significant decisions | 12.1, 15.4.4 | DPIA-011 |
| ICO statutory code on AI and automated decision-making (to be developed) | Proposal | 2026-12-25 | None yet: track for a future row | 10.1 | Review when published |
