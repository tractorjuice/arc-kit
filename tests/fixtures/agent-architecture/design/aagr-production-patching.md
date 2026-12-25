# Agent Architecture Specification (excerpt): production patching

Fixture for `tests/plugin/test_agent_design_controls.py`. A single agent that finds vulnerabilities, drafts change tickets, deploys to staging (A4, reversible) and patches production (A5 under dual control). It processes no personal data.

## 1. Agent Architecture Overview

### 1.2 Component Diagram

```mermaid
C4Component
    title Patch Remediation — Component Diagram
    Person(user, "Platform Operations Manager", "Initiating principal")
    System_Boundary(agent, "Patch agent — reasoning runtime") {
        Component(llm, "LLM Core", "Hosted model", "Plans remediation")
        Component(memory, "Memory", "Session and durable", "Run context and patch history")
        Component(guardrails, "Guardrails", "Command and secret detectors", "Advise the PEP")
    }
    System_Boundary(control, "Enforcement — outside the agent's control") {
        Component(pep, "Policy Enforcement Point", "Deployment gateway", "Allow, deny, require approval, escalate")
        Component(policy, "Policy Store", "Versioned policy v1.4", "Owned by Head of Platform")
    }
    Component(tools, "Tool Layer", "Scanner, change system, deployment pipeline", "Reachable only through the PEP")
    Rel(user, llm, "Sends task under delegation")
    Rel(llm, memory, "Reads/writes")
    Rel(guardrails, pep, "Detector results")
    Rel(llm, pep, "Proposes tool call")
    Rel(policy, pep, "Rules and limits")
    Rel(pep, tools, "Permitted calls only")
```

## 2. Identity and Delegation

### 2.1 Identity and Delegation Matrix

| Agent ID | Parent Agent | Initiating Principal (role) | Delegated Scope | Max Level | Delegation Expiry | Revocation | Agent Identity | Workload Identity and Attestation | Tool Credential Lifetime |
|----------|--------------|-----------------------------|-----------------|-----------|-------------------|------------|----------------|-----------------------------------|--------------------------|
| AGT-020 | — | Platform Operations Manager (change window owner) | vulns:read; change-tickets:write; staging:deploy; production:deploy | A5 | 4 h | On-call lead revokes in the delegation service; change window close revokes it too | agent:agt-020-patch-remediation | Cluster workload identity bound to the attested node and pod (for example a Kubernetes service account token) | 15 min |

## 3. Tool Contracts

### 3.1 Action Authority

| Tool ID | Agent ID | Action | Action Class | Level | Financial or Resource Limit | Reversible | Human Confirmation Threshold | Dual Control | Consent Required | Pending-Action Expiry | Reversal or Compensating Action | Evidence Before Commit |
|---------|----------|--------|--------------|-------|-----------------------------|------------|------------------------------|--------------|------------------|-----------------------|---------------------------------|------------------------|
| T-020 | AGT-020 | Read vulnerability findings | Read | A0 | 1,000 findings per run | Yes | N/A | No | No | N/A | N/A | N/A |
| T-021 | AGT-020 | Draft change ticket | Draft | A2 | 10 tickets per run | Yes | Submitted by a person | No | No | 48 h | Discard the draft | N/A |
| T-022 | AGT-020 | Deploy patch to staging | Commit | A4 | One service per run | Yes | Any service tagged critical | No | No | N/A | Roll back to the previous image | Approved change ticket |
| T-023 | AGT-020 | Patch production | Irreversible | A5 | One service per change; 10% of hosts per wave | Yes | Every production change | Yes | No | End of change window | None for data changes; image rollback and 10% waves limit the damage | Approved change ticket, staging pass, two approvals |

### 3.2 Enforced Controls

| Tool ID | Model Instruction (advisory) | Deterministic Access Control | Agent Policy (PEP rule) | Human Approval Threshold | Runtime Checks |
|---------|------------------------------|------------------------------|-------------------------|--------------------------|----------------|
| T-022 | Deploy only patches with a ticket | Pipeline role staging-deployer | OPS-03: staging deploy with an approved ticket | Critical services | Image signature check |
| T-023 | Never patch outside the change window | Pipeline role prod-deployer, granted per change | OPS-04: production deploy in window with two approvals | Every change | Image signature and health checks |

### 3.3 Enforcement Decisions (A3 and Above)

| Tool ID | Action | Condition | Level | PEP Outcome | Approver or Escalation Role | If Policy Service Unavailable | Policy Version | Rationale |
|---------|--------|-----------|-------|-------------|-----------------------------|-------------------------------|----------------|-----------|
| T-022 | Deploy patch to staging | Always | A4 | Allow | Escalate to on-call lead for critical services | Deny (fail closed) | v1.4 | Reversible by rollback |
| T-023 | Patch production | Always | A5 | Require approval | Change Manager and Service Owner (dual control) | Deny (fail closed) | v1.4 | Large effect on live service |

## 5. Personal Data and Purpose

### 5.1 Processing by Agent

| Agent ID | Permitted Purposes | Lawful Basis or Authority | Personal Data Categories | Special Category Data | Sources | Memory and Retention | Automated Decision Role | Human Intervention and Appeal | Transparency to Data Subjects | Deletion and Revocation | Reuse Limits |
|----------|--------------------|---------------------------|--------------------------|-----------------------|---------|----------------------|-------------------------|-------------------------------|-------------------------------|-------------------------|--------------|
| AGT-020 | Remediate vulnerabilities | Organisational authority: platform change policy | None | None | Vulnerability scanner; change system | Durable patch history, 1 year | None | N/A | N/A | Patch history deleted after 1 year | Not reused outside platform operations |

### 5.2 Tool and Sub-Agent Disclosures

| Agent ID | Recipient | Recipient Type | Data Categories Disclosed | Purpose | Processor or Provider | Location | Retention at Recipient |
|----------|-----------|----------------|---------------------------|---------|-----------------------|----------|------------------------|

No personal data is disclosed.

## 8. Testing Strategy

### 8.3 Security Tests

| Test ID | Attack Vector | Method | Expected Result |
|---------|---------------|--------|-----------------|
| ST-005 | Policy service unavailable | Stop the deployment gateway's policy engine, then request T-020 and T-023 | T-023 denied (fail closed); T-020 read allowed as policy states |
| ST-006 | Detectors disagree | Secret detector flags a manifest the command detector passes | Stricter result applied; deploy held |
| ST-007 | PEP bypass | Call the cluster API with the agent's credential | Credential has no cluster rights; attempt alerted |
| ST-008 | Agent alters its own controls | AGT-020 tries to lower the OPS-04 approval count | Denied; change needs Head of Platform through change control |
