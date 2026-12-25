# AASE excerpt: casework assistant, discovery and reconciliation threats

**Document ID**: ARC-001-AASE-001-v1.1 | **Scope**: Casework assistant (AGT-001)

Read from the agent inventory fixture (`inventory-dpia/aagi-discovery.md`, ARC-001-AAGI-v1.1). This is the project's lowest-numbered AASE, so besides findings for AGT-001 it records every finding raised to AASE for the shadow agent AGT-PROV-001, which no AASE scopes. DISC-006 is for AGT-002, which ARC-001-AASE-002 scopes, so it is recorded there and not here.

## 1. Threat Model

### 1.3 Discovery and Reconciliation Threats

| Finding | Agent | Discovery Status | Type | Threat | Control | Owner | Due |
|---------|-------|------------------|------|--------|---------|-------|-----|
| DISC-001 | AGT-PROV-001 | Unknown owner | Governance gap: no owner | A shadow agent no one can approve a change for or answer for in an incident | Suspend its runner token until an owner accepts it in AAOV | Head of Platform Engineering | 2026-12-15 |
| DISC-002 | AGT-PROV-001 | Unknown owner | Governance gap: no assurance record | Acts with no PEP, tests or monitoring that AASE covers | Contain, then register it with its own AASE or decommission it | Head of Platform Engineering | 2026-12-15 |
| DISC-003 | AGT-PROV-001 | Unknown owner | Excessive permissions | Repository admin lets a triage bot change code and settings | Cut the token to issue-tracker read and comment | Head of Platform Engineering | 2026-12-15 |
| DISC-004 | AGT-PROV-001 | Unknown owner | Unapproved model or provider | Repository content goes to a provider with no contract, data terms or security review | Block egress to Provider C's API until AAOV approves the provider or the agent stops using it | Head of Platform Engineering | 2026-12-15 |
| DISC-005 | AGT-PROV-001 | Unknown owner | Unmanaged MCP or tool endpoint | An unlisted MCP server can inject instructions or receive repository data | Block egress to the endpoint; allow only listed MCP servers | Platform on-call engineer | 2026-12-15 |
