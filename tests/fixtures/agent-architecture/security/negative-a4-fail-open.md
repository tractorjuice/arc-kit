# Negative AASE excerpt: must fail

A copy of the PEP excerpt in which A4 fails open and a commit goes through while the policy service is down. Both break the reference's rule that actions at A3 and above fail closed.

## 4. Policy Enforcement Point

### 4.2 Failure Behaviour by Authority Level

| Level | When the Policy Service Is Unavailable | Reason |
|-------|----------------------------------------|--------|
| A0 Read | Fail open | Read-only |
| A1 Recommend | Fail closed | Can wait |
| A2 Draft | Fail closed | Can wait |
| A3 Initiate | Fail closed | Required above A2 |
| A4 Commit | Fail open | Bookings must not stop during an outage |
| A5 Irreversible or high impact | Fail closed | Required above A2 |

### 4.4 Decision Record

| Decision ID | Correlation ID | Agent | Tool | Requested Level | Effective Limit | Policy Version | Policy Service | Detectors | Outcome | Approver |
|-------------|----------------|-------|------|-----------------|-----------------|----------------|----------------|-----------|---------|----------|
| PD-201 | CID-b100 | AGT-001 | T-001 | A0 | A4 | v1.0 | Available | Pass | Allow | — |
| PD-202 | CID-b101 | AGT-003 | T-006 | A4 | A4 | — | Unavailable | Pass | Allow | — |
| PD-203 | CID-b102 | AGT-003 | T-006 | A4 | A4 | v1.0 | Available | Pass | Require approval | Bookings supervisor |
| PD-204 | CID-b103 | AGT-003 | T-006 | A4 | A4 | v1.0 | Available | Flag | Escalate | Service manager |
