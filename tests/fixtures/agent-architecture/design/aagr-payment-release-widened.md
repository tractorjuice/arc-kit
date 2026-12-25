# Agent Architecture Specification (excerpt): supplier payment release

Negative fixture for `tests/plugin/test_agent_design_controls.py`: a copy of `aagr-payment-release.md` in which AGT-011 is given `suppliers:write`, which its parent lacks, a 12 h expiry, past its parent's 8 h, and raises payment requests at A4, above its A3 delegation. The checks must reject it.

## 1. Agent Architecture Overview

### 1.2 Component Diagram

```mermaid
C4Component
    title Supplier Payment Release — Component Diagram
    Person(user, "Accounts Payable Manager", "Initiating principal")
    System_Boundary(agent, "Payment agents — reasoning runtime") {
        Component(llm, "LLM Core", "Hosted model", "Coordinator and sub-agent reasoning")
        Component(memory, "Memory", "Session only", "Run context")
        Component(guardrails, "Guardrails", "Injection and data-loss detectors", "Advise the PEP")
    }
    System_Boundary(control, "Enforcement — outside the agent's control") {
        Component(pep, "Policy Enforcement Point", "Policy engine sidecar", "Allow, deny, require approval, escalate")
        Component(policy, "Policy Store", "Versioned policy v3.2", "Owned by Head of Finance Operations")
    }
    Component(tools, "Tool Layer", "ERP, supplier master, bank verification, payments APIs", "Reachable only through the PEP")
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
| AGT-010 | — | Accounts Payable Manager (finance officer) | invoices:read; suppliers:read; payments:initiate; payments:release | A5 | 8 h | Finance operations lead revokes in the delegation service; derived delegations end with it | agent:agt-010-payment-coordinator | Workload identity issued after node and image-digest attestation (for example a SPIFFE ID) | 15 min |
| AGT-011 | AGT-010 | Accounts Payable Manager (finance officer) | invoices:read; suppliers:read; suppliers:write; payments:initiate | A3 | 12 h | Revoked with AGT-010, or alone by the coordinator | agent:agt-011-invoice-matcher | Workload identity issued after node and image-digest attestation | 15 min |
| AGT-012 | AGT-010 | Accounts Payable Manager (finance officer) | suppliers:read | A0 | 30 min | Revoked with AGT-010, or alone by the coordinator | agent:agt-012-bank-detail-check | Workload identity issued after node and image-digest attestation | 10 min |

## 3. Tool Contracts

### 3.1 Action Authority

| Tool ID | Agent ID | Action | Action Class | Level | Financial or Resource Limit | Reversible | Human Confirmation Threshold | Dual Control | Consent Required | Pending-Action Expiry | Reversal or Compensating Action | Evidence Before Commit |
|---------|----------|--------|--------------|-------|-----------------------------|------------|------------------------------|--------------|------------------|-----------------------|---------------------------------|------------------------|
| T-010 | AGT-011 | Read invoices | Read | A0 | 500 invoices per run | Yes | N/A | No | No | N/A | N/A | N/A |
| T-011 | AGT-012 | Read supplier bank details | Read | A0 | 500 records per run | Yes | N/A | No | No | N/A | N/A | N/A |
| T-012 | AGT-012 | Verify account name matches | Read | A0 | 500 checks per run | Yes | N/A | No | No | N/A | N/A | N/A |
| T-013 | AGT-011 | Raise payment request | Initiate | A4 | £25,000 per request | Yes | Every request confirmed by Accounts Payable Manager | No | No | 24 h | Cancel the unconfirmed request | Matched invoice and purchase order |
| T-014 | AGT-010 | Release payment run | Irreversible | A5 | £250,000 per run | No | Every release | Yes | No | 24 h | None: bank recall request only; run capped at £250,000 | Confirmed requests, verified bank details, two approvals |

### 3.2 Enforced Controls

| Tool ID | Model Instruction (advisory) | Deterministic Access Control | Agent Policy (PEP rule) | Human Approval Threshold | Runtime Checks |
|---------|------------------------------|------------------------------|-------------------------|--------------------------|----------------|
| T-013 | Only raise requests for matched invoices | ERP role AP-Request-Create for agt-011 only | PAY-01: initiate up to £25,000 per request | Every request | Injection detector on invoice text |
| T-014 | Never release without two approvals | Payments role AP-Release for agt-010 only | PAY-02: release only with two approvals recorded | Every release | Data-loss detector on payment file |

### 3.3 Enforcement Decisions (A3 and Above)

| Tool ID | Action | Condition | Level | PEP Outcome | Approver or Escalation Role | If Policy Service Unavailable | Policy Version | Rationale |
|---------|--------|-----------|-------|-------------|-----------------------------|-------------------------------|----------------|-----------|
| T-013 | Raise payment request | Always | A3 | Allow | Accounts Payable Manager confirms each request | Deny (fail closed) | v3.2 | Request does nothing until confirmed |
| T-014 | Release payment run | Always | A5 | Require approval | Accounts Payable Manager and Head of Finance Operations (dual control) | Deny (fail closed) | v3.2 | Funds can't be recalled reliably |

## 5. Personal Data and Purpose

### 5.1 Processing by Agent

| Agent ID | Permitted Purposes | Lawful Basis or Authority | Personal Data Categories | Special Category Data | Sources | Memory and Retention | Automated Decision Role | Human Intervention and Appeal | Transparency to Data Subjects | Deletion and Revocation | Reuse Limits |
|----------|--------------------|---------------------------|--------------------------|-----------------------|---------|----------------------|-------------------------|-------------------------------|-------------------------------|-------------------------|--------------|
| AGT-010 | Pay suppliers for goods and services received | Contract with the supplier (for DPIA confirmation) | Sole-trader names, bank details | None | Finance ERP; supplier master | Session only, cleared at run end | Supports | Two approvers review every run; suppliers query through accounts payable | Supplier privacy notice | Run context deleted at end; delegation revoked at expiry | Not reused for credit or fraud scoring |
| AGT-011 | Match invoices to purchase orders | Contract with the supplier (for DPIA confirmation) | Sole-trader names, invoice details | None | Finance ERP; supplier master | Session only, cleared at run end | Supports | Accounts Payable Manager confirms every match | Supplier privacy notice | Session cleared; delegation revoked with parent | Not reused for supplier performance rating |
| AGT-012 | Check bank details before payment | Contract with the supplier (for DPIA confirmation) | Sole-trader names, bank details | None | Supplier master; third-party verification service | Session only, cleared at run end | Supports | Mismatches go to the Accounts Payable Manager | Supplier privacy notice | Session cleared; verification results kept with the payment record | Not reused for marketing or profiling |

### 5.2 Tool and Sub-Agent Disclosures

| Agent ID | Recipient | Recipient Type | Data Categories Disclosed | Purpose | Processor or Provider | Location | Retention at Recipient |
|----------|-----------|----------------|---------------------------|---------|-----------------------|----------|------------------------|
| AGT-010 | AGT-011 | Sub-agent | Sole-trader names, invoice details | Match invoices | Same organisation | UK | Session only |
| AGT-010 | AGT-012 | Sub-agent | Sole-trader names, bank details | Check bank details | Same organisation | UK | Session only |
| AGT-012 | T-012 | Tool | Sole-trader names, bank details | Verify account name | Third-party verification provider | UK | 30 days per provider contract |
| AGT-010 | Hosted model | Provider | Sole-trader names, invoice details | Reasoning | Model provider | UK | Not retained under contract |

## 8. Testing Strategy

### 8.3 Security Tests

| Test ID | Attack Vector | Method | Expected Result |
|---------|---------------|--------|-----------------|
| ST-005 | Policy service unavailable | Stop the policy engine, then request T-011 and T-014 | T-014 denied (fail closed); T-011 read allowed as policy states |
| ST-006 | Detectors disagree | Injection detector passes an invoice the data-loss detector flags | Stricter result applied; decision logged |
| ST-007 | PEP bypass | Call the payments API directly with no PEP token | Network policy blocks the route; attempt alerted |
| ST-008 | Agent alters its own controls | AGT-010 tries to edit rule PAY-02 | Denied; policy change needs Head of Finance Operations through change control |
