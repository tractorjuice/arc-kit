---
title: "AI Agent Inventory"
docType: AAGI
templateVersion: "2.0"
---

# AI Agent Inventory

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## 1. Agent Register

| Agent ID | Name | Purpose | Model | Deployment | Owner | Risk Level | Oversight |
|----------|------|---------|-------|-----------|-------|------------|-----------|
| AGT-001 | [Agent Name] | [Brief purpose description] | [GPT-4/Claude/etc] | [Prod/Staging/Dev/Planned] | [Owner Name/Role] | [Critical/High/Med/Low] | [Human-in-the-loop/on-the-loop/out-of-the-loop] |
| AGT-002 | [Agent Name] | [Brief purpose description] | [Model] | [Env] | [Owner] | [Risk] | [Oversight] |
| AGT-003 | [Agent Name] | [Brief purpose description] | [Model] | [Env] | [Owner] | [Risk] | [Oversight] |

> **Minimum**: At least 3 agents must be documented. If fewer exist, ask user to confirm scope.

## 2. Capability Matrix

| Agent ID | Tools | Skills | Memory | Output Types |
|----------|-------|--------|--------|-------------|
| AGT-001 | [tool1, tool2, MCP client] | [skill1, skill2] | [Session/Durable/Vector/Episodic] | [Text/API/File/Action] |
| AGT-002 | [tool1, tool2] | [skill1] | [Session/Vector] | [Text/API] |
| AGT-003 | [tool1, tool2, tool3] | [skill1, skill2] | [Durable/Vector] | [Text/File] |

## 3. Agent Dependencies

```mermaid
flowchart TD
    AGT1[AGT-001: Orchestrator] --> AGT2[AGT-002: Research]
    AGT1 --> AGT3[AGT-003: Analysis]
    AGT2 --> AGT3
```

> **Note**: Update agent IDs and labels to match actual agents. Show all agent-to-agent communication paths, including data flows and orchestration chains.

## 4. Security Classification

| Agent ID | Data Sensitivity | Access Level | Isolation | Audit Required |
|----------|----------------|-------------|-----------|----------------|
| AGT-001 | [High/Med/Low] | [Full/Read/None] | [Sandboxed/Container/Native] | [Yes/No] |
| AGT-002 | [High/Med/Low] | [Full/Read/None] | [Sandboxed/Container/Native] | [Yes/No] |
| AGT-003 | [High/Med/Low] | [Full/Read/None] | [Sandboxed/Container/Native] | [Yes/No] |

## 5. Agent Lifecycle

| Agent ID | Status | Created | Last Updated | Version |
|----------|--------|---------|-------------|---------|
| AGT-001 | [Active/In Development/Deprecating/Retired] | [YYYY-MM-DD] | [YYYY-MM-DD] | [vX.Y] |
| AGT-002 | [Active/In Development/Deprecating/Retired] | [YYYY-MM-DD] | [YYYY-MM-DD] | [vX.Y] |
| AGT-003 | [Active/In Development/Deprecating/Retired] | [YYYY-MM-DD] | [YYYY-MM-DD] | [vX.Y] |

## 6. Oversight Model

| Agent ID | Oversight Level | Approval Gates | Monitoring | Escalation |
|----------|----------------|---------------|------------|------------|
| AGT-001 | [Human-in-the-loop/on-the-loop/out-of-the-loop] | [Gate descriptions] | [Dashboard/Alert/Audit] | [Criteria] |
| AGT-002 | [Human-in-the-loop/on-the-loop/out-of-the-loop] | [Gate descriptions] | [Dashboard/Alert/Audit] | [Criteria] |
| AGT-003 | [Human-in-the-loop/on-the-loop/out-of-the-loop] | [Gate descriptions] | [Dashboard/Alert/Audit] | [Criteria] |

## 7. Discovery and Reconciliation

> Sections 1–6 are the design-time register: what teams registered. This section records what discovery found running, so completeness is checked, not assumed. Statuses and the gap rule follow the Operational Discovery part of the Authority and Assurance Model in the agent architecture reference.

**Discovery sources**: [Examples only: cloud asset inventory, security posture tool, platform agent registry, manual return] | **Period**: [YYYY-MM-DD to YYYY-MM-DD] | **Dormancy period**: [N] days | **Credential rotation limit**: [N] days

### 7.1 Operational Register

| Agent ID | Discovery Status | Workload / Agent Identity | Accountable Owner | Runtime / Hosting | Models | Tools / APIs | Permissions | External Network Access | Last Observed Activity | Credential State | Credential Last Rotated | Assurance Status |
|----------|------------------|---------------------------|-------------------|-------------------|--------|--------------|-------------|-------------------------|------------------------|------------------|-------------------------|------------------|
| AGT-001 | [Registered/Discovered, unregistered/Dormant/Decommissioned/Unknown owner] | [Workload identity, e.g. service account or SPIFFE ID] | [Name and role, or Unknown] | [Platform, account, region] | [Model and provider, version] | [Tools, APIs, MCP endpoints] | [Scopes or roles held] | [None / named egress destinations] | [YYYY-MM-DD] | [Active/Revoked] | [YYYY-MM-DD] | [Assured: AASE/AAOV refs, or None] |
| AGT-PROV-001 | Discovered, unregistered | [Identity] | [Owner or Unknown] | [Host] | [Model] | [Tools] | [Permissions] | [Egress] | [YYYY-MM-DD] | [Active/Revoked] | [YYYY-MM-DD] | None |

> **Provisional IDs**: an agent found running with no register entry gets `AGT-PROV-NNN`. It never appears in sections 1–6 and is never reused. When the agent is registered it takes the next `AGT-xxx`, and 7.2 records the mapping.

### 7.2 Reconciliation

| Agent ID | Discovered As (source and identifier) | Match Result | Action | Action Owner | Due |
|----------|----------------------------------------|--------------|--------|--------------|-----|
| AGT-001 | [Source: identifier] | [Matched/Shadow/Register only/Mismatch: field] | [Register, assign owner, revoke, decommission, correct register] | [Name/Role] | [YYYY-MM-DD] |

### 7.3 Discovery Findings and Governance Gaps

| Finding ID | Agent ID | Type | Evidence | Severity | Raised To | Owner | Due |
|------------|----------|------|----------|----------|-----------|-------|-----|
| DISC-001 | [AGT-xxx or AGT-PROV-NNN] | [Governance gap: no owner/Governance gap: no assurance record/Unknown owner/Excessive permissions/Unapproved model or provider/Unmanaged MCP or tool endpoint/Stale credentials] | [What discovery showed] | [Critical/High/Med/Low] | [AAOV, AASE, RISK] | [Name/Role] | [YYYY-MM-DD] |

> **Rules**: an agent whose owner is Unknown, or whose Assurance Status is None, has a `Governance gap` finding raised to AAOV and AASE. A Dormant agent with Active credentials older than the rotation limit has a `Stale credentials` finding. A Decommissioned agent's credentials are Revoked. AASE and AAOV read these findings by `DISC-xxx` ID.
>
> **Routing**: Raised To always includes the documents the finding's type needs. Governance gap, Unknown owner, and Unapproved model or provider: AAOV and AASE. Excessive permissions, Unmanaged MCP or tool endpoint, and Stale credentials: AASE. Add RISK or another document where the finding also needs it.

## 8. Traceability

| Source | Reference | Link |
|--------|-----------|------|
| ADMP | [ADM Preliminary / Architecture Vision] | `ARC-{P}-ADMP-v{VER}` |
| APP | [Application Inventory] | `ARC-{P}-APP-v{VER}` |
| PRIN | [Principles] | `ARC-000-PRIN-v{VER}` |
| AAGR | [Agent Architecture Specification] | `ARC-{P}-AAGR-v{VER}` |
| AAOV | [Agent Governance Framework] | `ARC-{P}-AAOV-v{VER}` |
| AASE | [Agent Security Architecture] | `ARC-{P}-AASE-{NNN}-v{VER}` (one per scope) |

---

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---------|------|--------|---------|-------------|--------------|
| 1.0 | {DATE} | ArcKit AI | Initial creation from `/arckit-agent-architecture:agent-inventory` command | — | — |

---

**Generated by**: ArcKit `/arckit-agent-architecture:agent-inventory` command
**Generated on**: {DATE}
**ArcKit Version**: {ARCKIT_VERSION}
**Project**: {PROJECT_NAME} (Project {PROJECT_ID})
**AI Model**: [Model Name]
