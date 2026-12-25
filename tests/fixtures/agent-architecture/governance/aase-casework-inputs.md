# AASE excerpt: Casework Assist, tool maximums, PEP decisions and the reassessment feed

The tool permission matrix gives each tool one level, its contract maximum, with no agent. T-003's eligibility API can also apply a decision, so its maximum is A4, above AGT-001's approved A3. That isn't a gap: the PEP's effective limit is the lowest of the approved maximum, the delegation and the tool maximum, as the decision records show.

## 3. Tool Permission Matrix

| Tool | Permission | Authority Level | Deterministic Access Control | Agent Policy (PEP) | Human Approval Threshold | Runtime Checks | Risk | Mitigation |
|------|-----------|-----------------|------------------------------|--------------------|--------------------------|----------------|------|-----------|
| T-001 | Read | A0 | Case system role claim-reader | CW-01 v12 | None | Injection detector | Low | Read-only role |
| T-002 | Write | A2 | Document store role draft-writer | CW-02 v12 | Caseworker sends | Content filter | Low | Drafts only |
| T-003 | Write | A4 | Eligibility API scope recommend; apply-decision scope not issued to agents | CW-03 v12 | Decision maker confirms at A3 and above | Injection and data-loss detectors | High | PEP caps the agent at its approved level |
| T-004 | Read | A0 | Evidence store role evidence-reader, one claim | CW-04 v12 | None | Data-loss detector | Medium | Claim-scoped credential |

## 4. Policy Enforcement Point

### 4.4 Decision Record

| Decision ID | Correlation ID | Agent | Tool | Requested Level | Effective Limit | Policy Version | Policy Service | Detectors | Outcome | Approver |
|-------------|----------------|-------|------|-----------------|-----------------|----------------|----------------|-----------|---------|----------|
| PD-301 | CID-c410 | AGT-001 | T-003 | A3 | A3 | v12 | Available | Pass | Require approval | Benefits decision maker |
| PD-302 | CID-c410 | AGT-001 | T-003 | A4 | A3 | v12 | Available | Pass | Deny | — |
| PD-303 | CID-c410 | AGT-003 | T-004 | A0 | A0 | v12 | Available | Pass | Allow | — |

## 10. Agentic Incident Response

### 10.5 Reassessment Feed

| Incident or Near Miss | Agent | Deployment (DEP-xxx) | Correlation ID | AAOV Baseline Reopened | Raised On |
|-----------------------|-------|----------------------|----------------|------------------------|-----------|
| INC-007 | AGT-001 | DEP-002 | CID-c3f9 | ARC-001-AAOV-v1.2, section 9.2 DEP-002 | 2026-12-17 |
