# AAGI excerpt: Casework Assist agent register

The agent names governance checks owners against (an owner is a person in a role, never an agent's ID or name), and the discovery findings the inventory raises. A spreadsheet automation found calling Provider D has no owner and no register entry, so it has a provisional ID.

## 1. Agent Register

| Agent ID | Name | Purpose | Model | Deployment | Owner | Risk Level | Oversight |
|----------|------|---------|-------|-----------|-------|------------|-----------|
| AGT-001 | Casework Assist | Draft letters and recommend eligibility outcomes | Provider A hosted model | Prod | Benefits Service Owner | High | Human-in-the-loop |
| AGT-003 | Evidence Retriever | Fetch evidence documents for an open claim | Provider A hosted model | Prod | Head of Agentic Services | Medium | Human-on-the-loop |

## 7. Discovery and Reconciliation

### 7.3 Discovery Findings and Governance Gaps

| Finding ID | Agent ID | Type | Evidence | Severity | Raised To | Owner | Due |
|------------|----------|------|----------|----------|-----------|-------|-----|
| DISC-001 | AGT-PROV-001 | Governance gap: no owner | No accountable owner in any register or return | High | AAOV, AASE, RISK | Head of Agentic Services | 2026-12-20 |
| DISC-002 | AGT-PROV-001 | Unapproved model or provider | Calls Provider D's model, which is not on the approved list | High | AAOV, AASE | Head of Agentic Services | 2026-12-20 |
| DISC-003 | AGT-003 | Excessive permissions | Deployed evidence-store role reads every claim, not only the delegating one | Medium | AASE | Head of Agentic Services | 2026-12-31 |
