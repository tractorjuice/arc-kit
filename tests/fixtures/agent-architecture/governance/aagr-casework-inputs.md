# AAGR excerpt: Casework Assist, the levels governance checks against its approvals

The agent design behind `aaov-casework-platform.md`. AAOV compares each agent's own levels here with its approved maximum (AGT-001: A3, AGT-003: A0).

## 2. Identity and Delegation

### 2.1 Identity and Delegation Matrix

| Agent ID | Parent Agent | Initiating Principal (role) | Delegated Scope | Max Level | Delegation Expiry | Revocation | Agent Identity | Workload Identity and Attestation | Tool Credential Lifetime |
|----------|--------------|-----------------------------|-----------------|-----------|-------------------|------------|----------------|-----------------------------------|--------------------------|
| AGT-001 | — | Benefits decision maker | claim:read; letter:draft; recommendation:raise | A3 | 4 h | Revoked by the decision maker or Security Operations | agt-001-casework-assist | Cloud workload identity, attested at start | 15 min |
| AGT-003 | AGT-001 | Inherited from AGT-001's principal | claim-evidence:read | A0 | 1 h | Revoked with AGT-001, or alone | agt-003-evidence | Cloud workload identity, attested at start | 15 min |

## 3. Tool Contracts

### 3.1 Action Authority

| Tool ID | Agent ID | Action | Action Class | Level | Financial or Resource Limit | Reversible | Human Confirmation Threshold | Dual Control | Consent Required | Pending-Action Expiry | Reversal or Compensating Action | Evidence Before Commit |
|---------|----------|--------|--------------|-------|-----------------------------|------------|------------------------------|--------------|------------------|-----------------------|---------------------------------|------------------------|
| T-001 | AGT-001 | Read claim | Read | A0 | N/A | Yes | N/A | No | No | N/A | N/A | N/A |
| T-002 | AGT-001 | Draft claimant letter | Draft | A2 | N/A | Yes | Caseworker sends every letter | No | No | 5 days | Discard the draft | N/A |
| T-003 | AGT-001 | Raise eligibility recommendation | Initiate | A3 | One claim per call | Yes | Decision maker confirms every recommendation | No | No | 2 working days | Withdraw the recommendation | Claim evidence matched |
| T-004 | AGT-003 | Fetch evidence document | Read | A0 | Delegating claim only | Yes | N/A | No | No | N/A | N/A | N/A |
