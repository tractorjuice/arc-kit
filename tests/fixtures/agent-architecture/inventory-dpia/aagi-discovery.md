## 7. Discovery and Reconciliation

**Discovery sources**: cloud asset inventory export (2026-12-01), platform agent registry export (2026-12-01), manual return from service teams | **Period**: 2026-11-01 to 2026-11-30 | **Dormancy period**: 30 days | **Credential rotation limit**: 90 days

### 7.1 Operational Register

| Agent ID | Discovery Status | Workload / Agent Identity | Accountable Owner | Runtime / Hosting | Models | Tools / APIs | Permissions | External Network Access | Last Observed Activity | Credential State | Credential Last Rotated | Assurance Status |
|----------|------------------|---------------------------|-------------------|-------------------|--------|--------------|-------------|-------------------------|------------------------|------------------|-------------------------|------------------|
| AGT-001 | Registered | sa-casework-assistant (workload identity, prod project) | Head of Casework Operations | Cloud tenant A, UK region | Hosted LLM, provider B, pinned version | Case system API, address lookup, payments ledger (read), translation API | Case read/write, ledger read | Translation API endpoint | 2026-11-30 | Active | 2026-10-15 | Assured: ARC-001-AASE-001-v1.0, ARC-001-AAOV-v1.0 |
| AGT-002 | Dormant | sa-letter-drafter | Correspondence Team Lead | Cloud tenant A, UK region | Hosted LLM, provider B | Document store, print gateway | Document write | None | 2026-07-02 | Active | 2026-03-04 | Assured: ARC-001-AASE-002-v1.0, ARC-001-AAOV-v1.0 |
| AGT-003 | Decommissioned | sa-faq-bot (disabled) | Digital Services Manager | Cloud tenant A, UK region | Hosted LLM, provider B | Knowledge base | None | None | 2026-05-20 | Revoked | 2026-02-01 | Assured: ARC-001-AAOV-v1.0 |
| AGT-PROV-001 | Unknown owner | ci-runner-token "triage-bot" | Unknown | CI/CD runner, SaaS developer platform | Unregistered model, provider C | Issue tracker API, MCP server at an unlisted address | Repository admin | Provider C API, MCP endpoint | 2026-11-29 | Active | 2026-01-10 | None |

### 7.2 Reconciliation

| Agent ID | Discovered As (source and identifier) | Match Result | Action | Action Owner | Due |
|----------|----------------------------------------|--------------|--------|--------------|-----|
| AGT-001 | Platform agent registry: casework-assistant | Matched | None | Head of Casework Operations | 2027-02-28 |
| AGT-002 | Cloud asset inventory: sa-letter-drafter | Matched | Confirm retirement or revoke credentials | Correspondence Team Lead | 2026-12-31 |
| AGT-003 | Not found running | Register only | None: decommissioned, credentials revoked | Digital Services Manager | 2026-12-31 |
| AGT-PROV-001 | Cloud asset inventory: ci-runner-token triage-bot | Shadow | Find an owner, then register or revoke | Head of Platform Engineering | 2026-12-15 |

### 7.3 Discovery Findings and Governance Gaps

| Finding ID | Agent ID | Type | Evidence | Severity | Raised To | Owner | Due |
|------------|----------|------|----------|----------|-----------|-------|-----|
| DISC-001 | AGT-PROV-001 | Governance gap: no owner | No accountable owner in any register or return | High | AAOV, AASE, RISK | Head of Platform Engineering | 2026-12-15 |
| DISC-002 | AGT-PROV-001 | Governance gap: no assurance record | No AASE or AAOV covers it | High | AAOV, AASE | Head of Platform Engineering | 2026-12-15 |
| DISC-003 | AGT-PROV-001 | Excessive permissions | Repository admin for a triage task | High | AASE | Head of Platform Engineering | 2026-12-15 |
| DISC-004 | AGT-PROV-001 | Unapproved model or provider | Provider C is not on the approved list | High | AAOV, AASE | Head of Platform Engineering | 2026-12-15 |
| DISC-005 | AGT-PROV-001 | Unmanaged MCP or tool endpoint | MCP server at an unlisted address | High | AASE | Head of Platform Engineering | 2026-12-15 |
| DISC-006 | AGT-002 | Stale credentials | Dormant since 2026-07-02; credential active, last rotated 2026-03-04 | Medium | AASE | Correspondence Team Lead | 2026-12-31 |
