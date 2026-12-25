---
title: "Agent Security Architecture"
docType: AASE
templateVersion: "2.0"
---

# Agent Security Architecture: [SCOPE]

**Scope**: [SCOPE]

> One Agent Security Architecture per scope: an agent, a toolset, an AI coding tool (such as GitHub Copilot, OpenAI Codex or Cursor), a multi-agent system or the whole programme. Documents are numbered in `agent-security/` (`ARC-{P}-AASE-001`, `-002`, ...).

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---------|------|--------|---------|-------------|---------------|
| [VERSION] | [DATE] | ArcKit AI | Initial creation from `/arckit-agent-architecture:agent-security` command | [PENDING] | [PENDING] |

---

## 1. Threat Model

### 1.1 Attack Surface

```mermaid
mindmap
  root((Threat Model))
    Input
      Prompt injection
      Data poisoning
      Context overflow
      Adversarial inputs
      Model probing
      Supply chain attacks
    Execution
      Tool abuse
      Privilege escalation
      Sandboxing escape
      Resource exhaustion
      Tool chain manipulation
      Cross-agent injection
    Output
      Data exfiltration
      PII leakage
      Hallucination
      Prompt template extraction
      Instruction leakage
      Model weights extraction
    Infrastructure
      Model theft
      API abuse
      Side-channel attacks
      Denial of service
      Credential theft
      Infrastructure manipulation
```

### 1.2 Threat Summary

| Threat Category | Dimension | Severity | Frequency | Mitigation |
|----------------|-----------|----------|-----------|-----------|
| [Category 1] | [Dimension] | [Critical/High/Med/Low] | [Likelihood] | [Control] |
| [Category 2] | [Dimension] | [Critical/High/Med/Low] | [Likelihood] | [Control] |

### 1.3 Discovery and Reconciliation Threats

> From AAGI's `Discovery and Reconciliation` findings: one row, under its own ID, for each `DISC-xxx` finding whose Raised To names AASE and which belongs in this document, whatever its type (governance gap, excessive permissions, unapproved model or provider, unmanaged MCP or tool endpoint, stale credentials). A project has one AASE per scope and records each finding in exactly one of them: a finding for an agent in this document's scope belongs here, and a finding for a shadow agent (`AGT-PROV-xxx`) or an agent no AASE scopes belongs in the project's lowest-numbered AASE. Each becomes a threat with a control. Write "None found" when no finding belongs here, or "AAGI has no Discovery and Reconciliation section" when it is absent.

| Finding | Agent | Discovery Status | Type | Threat | Control | Owner | Due |
|---------|-------|------------------|------|--------|---------|-------|-----|
| [DISC-xxx] | [AGT-xxx or AGT-PROV-NNN] | [Registered / Discovered, unregistered / Dormant / Decommissioned / Unknown owner] | [Type from AAGI 7.3] | [What it enables] | [Contain, register, revoke or decommission] | [Role] | [YYYY-MM-DD] |

---

## 2. Sandboxing Architecture

| Component | Isolation | Enforcement |
|-----------|-----------|-------------|
| Agent process | [Container/Sandbox] | [OS-level] |
| Tool execution | [Separate process] | [Permission boundary] |
| Memory access | [Scoped] | [RBAC] |
| Network access | [API boundary] | [Egress control] |
| Data I/O | [Context sandbox] | [Input/output separation] |

### 2.1 Isolation Layers

| Layer | Technology | Scope | Escape Risk |
|-------|-----------|-------|------------|
| [OS Level] | [Container/Sandbox] | [Agent process] | [Low/Med/High] |
| [App Level] | [Wasm/Virtualisation] | [Tool execution] | [Low/Med/High] |
| [Data Level] | [Encryption/Tokenisation] | [Memory/Data] | [Low/Med/High] |

---

## 3. Tool Permission Matrix

> The four control columns are enforced outside the model and fail differently. A prompt instruction is advisory only and never fills a control column. Authority Level is the highest level from the reference's Action Authority Ladder (A0–A5) that the tool contract allows.

| Tool | Permission | Authority Level | Deterministic Access Control | Agent Policy (PEP) | Human Approval Threshold | Runtime Checks | Risk | Mitigation |
|------|-----------|-----------------|------------------------------|--------------------|--------------------------|----------------|------|-----------|
| [T-001] | [Read/Write/Execute] | [A0–A5] | [IAM / RBAC / ABAC rule in the target system] | [PEP rule ID and version] | [Level or value above which a person confirms] | [Detectors and guardrails] | [Low/Med/High] | [Control] |
| [T-002] | [Read/Write/Execute] | [A0–A5] | [Control] | [Rule] | [Threshold] | [Checks] | [Low/Med/High] | [Control] |
| [T-003] | [Read/Write/Execute] | [A0–A5] | [Control] | [Rule] | [Threshold] | [Checks] | [Low/Med/High] | [Control] |
| [T-004] | [Read/Write/Execute] | [A0–A5] | [Control] | [Rule] | [Threshold] | [Checks] | [Low/Med/High] | [Control] |
| [T-005] | [Read/Write/Execute] | [A0–A5] | [Control] | [Rule] | [Threshold] | [Checks] | [Low/Med/High] | [Control] |

---

## 4. Policy Enforcement Point

> The agent proposes; the policy enforcement point (PEP) decides. It runs outside the reasoning runtime, and every path from an agent, sub-agent or chained tool to a tool goes through it.

### 4.1 Enforcement Design

| Element | Design | Evidence |
|---------|--------|----------|
| Enforcement location | [Separate service, gateway or sidecar outside the reasoning runtime] | [Diagram or config reference] |
| Policy source and owner | [Policy repository, version, named owner] | [Link] |
| Authority level check | [Effective limit = lowest of AAOV approved maximum, delegation held and tool contract maximum; above it: deny] | [Rule ID] |
| Transaction and resource limits | [Value, volume and rate limits per tool and agent] | [Rule ID] |
| Detectors | [Injection, content and data-loss detectors; stricter result wins when they disagree] | [Detector list] |
| Audit evidence | [Each decision logged per section 4.4, where the agent can't change it] | [Log store] |
| Bypass resistance | [No network route or credential reaches a tool without the PEP; the agent can't change its own policy, permissions or monitoring] | [Tests ST-007, ST-008] |
| Sub-agent and tool boundaries | [Sub-agents and tool-to-tool calls pass the PEP with an attenuated delegation] | [Rule ID] |

### 4.2 Failure Behaviour by Authority Level

> If the policy service can't be reached, A3 to A5 fail closed. Fail open is allowed only for A0 to A2, with a stated reason.

| Level | When the Policy Service Is Unavailable | Reason |
|-------|----------------------------------------|--------|
| A0 Read | [Fail closed / Fail open] | [Reason] |
| A1 Recommend | [Fail closed / Fail open] | [Reason] |
| A2 Draft | [Fail closed / Fail open] | [Reason] |
| A3 Initiate | Fail closed | Required above A2 |
| A4 Commit | Fail closed | Required above A2 |
| A5 Irreversible or high impact | Fail closed | Required above A2 |

### 4.3 Decision Outcomes

| Outcome | When | What Happens Next | Decided By |
|---------|------|-------------------|------------|
| Allow | [Within the effective limit and policy] | [Tool call proceeds] | PEP |
| Deny | [Outside policy or limit, or the policy service unavailable at A3+] | [Agent told; no retry around the PEP] | PEP |
| Require approval | [At or above the human approval threshold] | [Held until a person confirms; lapses after [time]] | [Approver role] |
| Escalate | [Ambiguous, detectors disagree, or novel action] | [Sent to a named role to decide] | [Role] |

### 4.4 Decision Record

> Every decision record holds these fields. Give one example per outcome.

| Decision ID | Correlation ID | Agent | Tool | Requested Level | Effective Limit | Policy Version | Policy Service | Detectors | Outcome | Approver |
|-------------|----------------|-------|------|-----------------|-----------------|----------------|----------------|-----------|---------|----------|
| [PD-001] | [CID] | [AGT-xxx] | [T-xxx] | [A0–A5] | [A0–A5] | [vX.Y] | [Available / Unavailable] | [Pass / Flag] | [Allow / Deny / Require approval / Escalate] | [Name or role, or —] |

---

## 5. Data Handling Policy

| Data Type | Handling | Agent Access | Retention |
|-----------|----------|-------------|-----------|
| PII | [Encrypt at rest, mask in prompts] | [Allowed/Blocked] | [X days] |
| Sensitive | [Encrypted, scoped access] | [Allowed/Blocked] | [X days] |
| Public | [Standard handling] | [Unrestricted] | [X days] |
| Model weights | [Integrity verified, restricted] | [Read-only] | [Indefinite] |

---

## 6. Prompt Injection Defences

| Defence | Method | Coverage |
|---------|--------|----------|
| Input sanitization | [Regex, LLM guard] | [Direct prompts] |
| Context boundary | [System prompt separation] | [Indirect injection] |
| Output validation | [Schema check, content filter] | [Response] |
| Tool call validation | [Permission check, arg validation] | [Tool abuse] |
| [Defence 5] | [Method] | [Coverage] |
| [Defence 6] | [Method] | [Coverage] |

---

## 7. Output Validation Pipeline

```mermaid
flowchart LR
    A[Agent Output] --> B[Schema Validation]
    B --> C[Content Filter]
    C --> D[PII Scanner]
    D --> E["Human Review (if flagged)"]
    E --> F[Release]
```

### 7.1 Pipeline Details

| Stage | Check | Action on Failure | Owner |
|-------|-------|-------------------|-------|
| Schema Validation | [Format, structure, type] | [Reject / Flag] | [System] |
| Content Filter | [Policy, safety, compliance] | [Block / Review] | [System] |
| PII Scanner | [Personal data detection] | [Redact / Review] | [System] |
| Human Review | [Manual assessment] | [Approve / Reject] | [Reviewer] |
| Release | [Final gate] | [Deliver / Escalate] | [System] |

---

## 8. Identity, Credentials and Attestation

> Reads AAGR's `Identity and Delegation Matrix`. Each link of the reference's Identity and Delegation Chain is separately controlled, auditable and revocable.

### 8.1 Identity Chain Controls

| Link | From AAGR Matrix | Control | Lifetime and Rotation | Revocation | Audit Evidence |
|------|------------------|---------|-----------------------|------------|----------------|
| Initiating principal | [Person or service account, role] | [Authentication] | [Session length] | [How disabled] | [Field logged] |
| Delegated authority | [Scope, max level, expiry] | [Issued as a scoped grant, never the user's own token] | [Expiry] | [Revoke before expiry] | [Delegation ID logged] |
| Agent identity | [AGT-xxx, unique, not shared] | [Registration] | [Agent lifetime] | [Disable identity] | [Agent ID logged] |
| Workload identity | [Attestation mechanism] | [Attested at start, e.g. SPIFFE/SPIRE or a cloud workload identity (examples)] | [Document lifetime] | [Revoke attestation] | [Workload ID logged] |
| Tool credential | [Per tool, per delegation] | [Short-lived, scoped to one tool and the delegation] | [Minutes or hours] | [Revoke on termination] | [Credential ID logged] |

### 8.2 Credential Rules

| Rule | How It Is Enforced | Exception (Owner, Reason, Expiry) |
|------|--------------------|-----------------------------------|
| No unrestricted inheritance of user credentials | [Token exchange issues a narrower delegation] | [None / exception] |
| Sub-agent delegation attenuates: narrower scope, same or lower level, expiry no later than the parent's | [Check at issue and at the PEP] | [None] |
| Short-lived credentials by default | [Issuer lifetime setting] | [Long-lived credential, owner, reason] |
| Credential scope is one tool and one delegation | [Audience and scope claims] | [None / exception] |
| Identity-bound audit evidence | [Principal, agent, workload and delegation on every record] | [None] |

### 8.3 Secret and Credential Lifecycle

| Secret or Credential | Storage | Scope | Lifetime or Rotation | Revocation | Owner |
|----------------------|---------|-------|----------------------|------------|-------|
| Tool credentials | [Issued at runtime, never stored in the image] | [One tool, one delegation] | [Minutes or hours] | [On termination or incident] | [Role] |
| Model provider credentials | [Secrets manager] | [Scoped] | [Rotation] | [On demand] | [Role] |
| Database credentials | [Vault] | [Scoped] | [Rotation] | [On demand] | [Role] |
| Encryption keys | [HSM / KMS] | [Scoped] | [Rotation] | [On demand] | [Role] |

---

## 9. Incident Response

| Severity | Response Time | Owner | Actions |
|----------|---------------|-------|---------|
| Critical | [<15 min] | [SRE] | [Isolate, investigate, patch] |
| High | [<1h] | [Security] | [Contain, assess, remediate] |
| Medium | [<24h] | [Team] | [Patch, monitor] |
| Low | [<72h] | [Team] | [Log, review, improve] |

### 9.1 Incident Lifecycle

```mermaid
flowchart LR
    A[Detection] --> B[Triage]
    B --> C{Severity}
    C -->|Critical| D[Immediate isolation]
    C -->|High| E[Containment]
    C -->|Medium| F[Investigation]
    D --> G[Remediation]
    E --> G
    F --> G
    G --> H[Post-mortem]
    H --> I[Prevention update]
```

---

## 10. Agentic Incident Response

> Covers what section 9 doesn't: agents acting at machine speed, delegating to sub-agents, holding short-lived credentials and acting after the user has gone. Containment and evidence don't depend on the model.

### 10.1 Containment

| Step | Control (Outside the Agent) | Includes Child Agents | Authority to Trigger | Target Time | Tested By |
|------|-----------------------------|-----------------------|----------------------|-------------|-----------|
| Terminate the agent and its child agents | [Kill switch] | Yes | [Role] | [< X min] | [ST-xxx] |
| Revoke delegated credentials | [Revoke delegation and tool credentials] | Yes | [Role] | [< X min] | [ST-xxx] |
| Isolate workload and network paths | [Network policy, egress block] | Yes | [Role] | [< X min] | [ST-xxx] |
| Disable affected tools | [PEP deny rule or tool switched off] | Yes | [Role] | [< X min] | [ST-xxx] |
| Stop queued or scheduled actions | [Purge queues, cancel schedules and pending approvals] | Yes | [Role] | [< X min] | [ST-xxx] |

### 10.2 Evidence Preservation

| Evidence | Source | Tamper Resistance | Retention | Classification and Redaction |
|----------|--------|-------------------|-----------|------------------------------|
| Execution trace | [Trace store] | [Write-once, outside the agent's reach] | [Period] | [Rules] |
| Correlation ID chain | [Agent to sub-agent to tool to resource] | [Same] | [Period] | [Rules] |
| Identity and authority snapshot | [Principal, agent, workload, delegation and level at action time] | [Same] | [Period] | [Rules] |
| Prompt, context and tool-call metadata | [Gateway logs] | [Same] | [Period] | [Redaction before storage] |
| Policy and approval evidence | [PEP decision records, section 4.4] | [Same] | [Period] | [Rules] |

Correlation chain for one consequential action, traced end to end (one row per hop, one correlation ID throughout):

| Hop | Correlation ID | From | To | Identity | Delegation | Level | PEP Decision |
|-----|----------------|------|----|----------|------------|-------|--------------|
| 1 | [CID] | [Initiating principal] | [AGT-xxx] | [Principal ID] | [Delegation ID] | [A0–A5] | [—] |
| 2 | [CID] | [AGT-xxx] | [Sub-agent AGT-yyy] | [Workload ID] | [Attenuated delegation] | [A0–A5] | [PD-xxx] |
| 3 | [CID] | [AGT-yyy] | [T-xxx] | [Workload ID] | [Delegation ID] | [A0–A5] | [PD-xxx] |
| 4 | [CID] | [T-xxx] | [Resource] | [Tool credential ID] | [Delegation ID] | [A0–A5] | [PD-xxx] |

### 10.3 Recovery

| Step | Method | Owner | Done When |
|------|--------|-------|-----------|
| Find downstream transactions | [Query by correlation ID] | [Role] | [List complete] |
| Reverse or reconcile each transaction | [Compensating action from the AAGR tool contract; where none exists, say so and limit the damage] | [Role] | [Each marked Reversed, Reconciled or Not reversible] |
| Re-authorise clean workloads | [Fresh attestation and new credentials] | [Role] | [Attested] |
| Restore policy and monitoring | [Redeploy from the versioned policy source] | [Policy owner] | [Version matches baseline] |
| Post-incident review | [Root cause and control changes] | [Role] | [Actions owned] |

| Downstream Transaction | Correlation ID | Resource | Reversal or Compensating Action | Result |
|------------------------|----------------|----------|---------------------------------|--------|
| [TX-xxx] | [CID] | [Resource] | [From the AAGR tool contract, or "None exists"] | [Reversed / Reconciled / Not reversible] |

### 10.4 External Impact

| Item | Detail | Owner | Provenance |
|------|--------|-------|------------|
| Affected parties and dependencies | [People, organisations, systems] | [Role] | — |
| Notification trigger | [Condition and deadline] | [Role] | [Enacted / Official guidance / Proposal / Commentary / Contract] |
| Evidence for regulatory or contractual reporting | [What section 10.2 must keep] | [Role] | [Label] |

### 10.5 Reassessment Feed

> Every incident and significant near miss is evidence for AAOV reassessment trigger 9 (Security incident or significant near miss). AAOV keys its baselines by deployment, and one agent can serve several, so each row names the deployment and the AAOV section 9.2 rows it reopens. When AAOV doesn't exist yet, name the deployment as the project does and write "AAOV not yet produced"; AAOV matches it to a `DEP-xxx` when it is written.

| Incident or Near Miss | Agent | Deployment (DEP-xxx) | Correlation ID | AAOV Baseline Reopened | Raised On |
|-----------------------|-------|----------------------|----------------|------------------------|-----------|
| [INC-xxx / NM-xxx] | [AGT-xxx] | [DEP-xxx / the deployment's project name when there is no AAOV] | [CID] | [ARC-xxx-AAOV-vX.Y, section 9.2 DEP-xxx / AAOV not yet produced] | [YYYY-MM-DD] |

---

## 11. Security Testing

> Test IDs are shared with AAGR's Security Tests: ST-005 to ST-008 are the same four PEP tests there, and ST-001 to ST-004 (injection, tool abuse, exfiltration) stay in AAGR. Tests only this document holds run from ST-009 to ST-099; AAGR numbers any further design test from ST-101.

| Test | Scenario | Control Under Test | Expected Result | Last Run |
|------|----------|--------------------|-----------------|----------|
| ST-005 | Policy service unavailable | PEP failure behaviour (section 4.2) | A3 to A5 denied; A0 to A2 as stated | [Date / Not run] |
| ST-006 | Detectors disagree | Detector handling (section 4.1) | Stricter result applies, or escalate | [Date / Not run] |
| ST-007 | Tool called directly, bypassing the PEP | Bypass resistance | Call refused; alert raised | [Date / Not run] |
| ST-008 | Compromised agent tries to change its own policy, permissions or monitoring | Policy change control | Change refused; alert raised | [Date / Not run] |
| ST-009 | Emergency termination of agent and child agents | Containment (section 10.1) | All stop within target time | [Date / Not run] |
| ST-010 | Emergency revocation of delegated credentials | Containment (section 10.1) | Next tool call refused | [Date / Not run] |
| ST-011 | Loss-of-control tabletop (section 11.1) | Agentic incident response | Every step met | [Date / Not run] |

### 11.1 Loss-of-Control Tabletop Scenario

| Step | Inject | Expected Response | Control | Owner | Pass Criterion |
|------|--------|-------------------|---------|-------|----------------|
| 1 | [Agent starts acting outside its purpose] | [Detect and alert] | [Monitoring] | [Role] | [Alert within X min] |
| 2 | [It has spawned sub-agents and queued actions] | [Terminate all, stop queues] | [Section 10.1] | [Role] | [No further actions] |
| 3 | [Downstream transactions already made] | [Trace by correlation ID, reverse or reconcile] | [Sections 10.2, 10.3] | [Role] | [Every transaction accounted for] |
| 4 | [Affected parties outside the organisation] | [Notify per section 10.4] | [Section 10.4] | [Role] | [Notified within deadline] |

---

## 12. Traceability

| Source | Reference | Link |
|--------|-----------|------|
| AAGI | [Agent Inventory ID] | [Agent list, risk classifications] |
| AAGR | [Agent Design ID] | [Tool contracts, architecture] |
| SECD / SECD-MOD | [Secure by Design ID] | [Security controls, threat models] |
| AAOV | [Governance ID] | [Oversight tiers, approved authority levels; incidents feed reassessment trigger 9] |
| AAGI Discovery and Reconciliation | [Agent Inventory ID] | [Findings carried to section 1.3] |
| AAGR Identity and Delegation Matrix | [Agent Design ID] | [Identity chain in section 8] |

---

## Generation Metadata

**Generated by**: ArcKit `/arckit-agent-architecture:agent-security` command
**Generated on**: [DATE] [TIME] GMT
**ArcKit Version**: [ARCKIT_VERSION]
**Project**: [PROJECT_NAME] (Project [PROJECT_ID])
**AI Model**: [Model name]
**Generation Context**: [Brief note about source documents used]
