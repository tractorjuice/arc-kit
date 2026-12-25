# AASE excerpt: grant payments agent, policy enforcement point

Scenario: a case orchestrator (AGT-001) delegates payment preparation to a sub-agent (AGT-002), which raises payment requests through the payments API (T-004). The approved maximum in AAOV for AGT-002 is A3; the T-004 contract allows up to A5.

## 4. Policy Enforcement Point

### 4.2 Failure Behaviour by Authority Level

| Level | When the Policy Service Is Unavailable | Reason |
|-------|----------------------------------------|--------|
| A0 Read | Fail open | Case look-ups are read-only and logged; a stale answer harms no one |
| A1 Recommend | Fail closed | Recommendations go to caseworkers and can wait |
| A2 Draft | Fail closed | Drafts can wait |
| A3 Initiate | Fail closed | Required above A2 |
| A4 Commit | Fail closed | Required above A2 |
| A5 Irreversible or high impact | Fail closed | Required above A2 |

### 4.4 Decision Record

| Decision ID | Correlation ID | Agent | Tool | Requested Level | Effective Limit | Policy Version | Policy Service | Detectors | Outcome | Approver |
|-------------|----------------|-------|------|-----------------|-----------------|----------------|----------------|-----------|---------|----------|
| PD-101 | CID-7f3a | AGT-001 | T-001 | A0 | A3 | v2.4 | Available | Pass | Allow | — |
| PD-102 | CID-7f3a | AGT-002 | T-004 | A3 | A3 | v2.4 | Available | Pass | Require approval | Grants payments officer |
| PD-103 | CID-7f3a | AGT-002 | T-004 | A4 | A3 | v2.4 | Available | Pass | Deny | — |
| PD-104 | CID-91c2 | AGT-002 | T-004 | A3 | A3 | v2.4 | Available | Flag | Escalate | Fraud team lead |
| PD-105 | CID-a810 | AGT-002 | T-004 | A3 | A3 | — | Unavailable | Pass | Deny | — |
| PD-106 | CID-a811 | AGT-001 | T-001 | A0 | A3 | — | Unavailable | Pass | Allow | — |
