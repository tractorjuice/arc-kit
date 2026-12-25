# Negative AASE excerpt: must fail

A copy of the incident excerpt with the hop from the orchestrator to the sub-agent missing, so the chain jumps from AGT-001 to the tool call made by AGT-002, and the stop-queued-actions step no longer covers child agents.

Scenario: INC-014. A poisoned case note made the payment sub-agent (AGT-002) raise a second payment request for the same grant. The PEP held it for approval and an officer approved it before the duplicate was spotted. The duplicate payment was reversed.

## 10. Agentic Incident Response

### 10.1 Containment

| Step | Control (Outside the Agent) | Includes Child Agents | Authority to Trigger | Target Time | Tested By |
|------|-----------------------------|-----------------------|----------------------|-------------|-----------|
| Terminate the agent and its child agents | Orchestrator kill switch in the runtime platform stops AGT-001 and every AGT-002 instance it started | Yes | Security operations duty officer | < 2 min | ST-009 |
| Revoke delegated credentials | Revoke delegation DLG-5521 and every T-004 credential issued under it | Yes | Security operations duty officer | < 5 min | ST-010 |
| Isolate workload and network paths | Egress policy blocks the agent namespace from the payments network | Yes | Platform on-call engineer | < 10 min | ST-011 |
| Disable affected tools | PEP rule T-004-ALL set to Deny | Yes | Policy owner | < 5 min | ST-007 |
| Stop queued or scheduled actions | Payment request queue paused; pending approvals for CID-7f3a cancelled | No | Grants payments manager | < 10 min | ST-011 |

### 10.2 Evidence Preservation

| Evidence | Source | Tamper Resistance | Retention | Classification and Redaction |
|----------|--------|-------------------|-----------|------------------------------|
| Execution trace | Trace store for the grants namespace | Write-once, outside the agent's reach | 7 years | OFFICIAL-SENSITIVE; case data redacted |
| Correlation ID chain | CID-7f3a, agent to sub-agent to tool to resource | Same | 7 years | OFFICIAL-SENSITIVE |
| Identity and authority snapshot | Principal, agent, workload, delegation and level at action time | Same | 7 years | OFFICIAL-SENSITIVE |
| Prompt, context and tool-call metadata | Gateway logs | Same | 2 years | Bank details redacted before storage |
| Policy and approval evidence | PEP decision records PD-100 and PD-102 | Same | 7 years | OFFICIAL-SENSITIVE |

Correlation chain for one consequential action, traced end to end (one row per hop, one correlation ID throughout):

| Hop | Correlation ID | From | To | Identity | Delegation | Level | PEP Decision |
|-----|----------------|------|----|----------|------------|-------|--------------|
| 1 | CID-7f3a | Caseworker U-3301 | AGT-001 | U-3301 | DLG-5520 | A3 | — |
| 3 | CID-7f3a | AGT-002 | T-004 | wl:grants/payment-preparer | DLG-5521 | A3 | PD-102 |
| 4 | CID-7f3a | T-004 | Ledger PAY-88213 | cred:t004-7f3a | DLG-5521 | A3 | PD-102 |

### 10.3 Recovery

| Step | Method | Owner | Done When |
|------|--------|-------|-----------|
| Find downstream transactions | Query the trace store and ledger for CID-7f3a | Grants payments manager | List complete |
| Reverse or reconcile each transaction | Payment recall through T-004's reversal action | Grants payments manager | Each marked Reversed, Reconciled or Not reversible |
| Re-authorise clean workloads | Fresh attestation and new credentials for AGT-001 and AGT-002 | Platform on-call engineer | Attested |
| Restore policy and monitoring | Redeploy policy v2.5 from the policy repository | Policy owner | Version matches baseline |
| Post-incident review | Add a duplicate-payment detector before T-004 | Head of security architecture | Actions owned |

| Downstream Transaction | Correlation ID | Resource | Reversal or Compensating Action | Result |
|------------------------|----------------|----------|---------------------------------|--------|
| TX-88213 | CID-7f3a | Ledger PAY-88213 | Payment recall (T-004 reversal) | Reversed |
| TX-88214 | CID-7f3a | Grant case GC-4410 | Case status reset to Awaiting payment | Reconciled |

### 10.5 Reassessment Feed

| Incident or Near Miss | Agent | Deployment (DEP-xxx) | Correlation ID | AAOV Baseline Reopened | Raised On |
|-----------------------|-------|----------------------|----------------|------------------------|-----------|
| INC-014 | AGT-002 | DEP-002 | CID-7f3a | ARC-001-AAOV-v1.2, section 9.2 DEP-002 | 2026-12-18 |
