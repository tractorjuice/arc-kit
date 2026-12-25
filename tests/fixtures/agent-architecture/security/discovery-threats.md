# AASE excerpt: casework assistant, discovery and reconciliation threats

Read from the agent inventory fixture (`inventory-dpia/aagi-discovery.md`, ARC-001-AAGI-v1.1): every `DISC-xxx` finding whose Raised To names AASE. DISC-004 is raised to AAOV only, so it isn't here.

## 1. Threat Model

### 1.3 Discovery and Reconciliation Threats

| Finding | Agent | Discovery Status | Type | Threat | Control | Owner | Due |
|---------|-------|------------------|------|--------|---------|-------|-----|
| DISC-001 | AGT-PROV-001 | Unknown owner | Governance gap: no owner | A shadow agent no one can approve a change for or answer for in an incident | Suspend its runner token until an owner accepts it in AAOV | Head of Platform Engineering | 2026-12-15 |
| DISC-002 | AGT-PROV-001 | Unknown owner | Governance gap: no assurance record | Acts with no PEP, tests or monitoring that AASE covers | Contain, then register it with its own AASE or decommission it | Head of Platform Engineering | 2026-12-15 |
| DISC-003 | AGT-PROV-001 | Unknown owner | Excessive permissions | Repository admin lets a triage bot change code and settings | Cut the token to issue-tracker read and comment | Head of Platform Engineering | 2026-12-15 |
| DISC-005 | AGT-PROV-001 | Unknown owner | Unmanaged MCP or tool endpoint | An unlisted MCP server can inject instructions or receive repository data | Block egress to the endpoint; allow only listed MCP servers | Platform on-call engineer | 2026-12-15 |
| DISC-006 | AGT-002 | Dormant | Stale credentials | Stale credential: an active key last rotated 2026-03-04 on a dormant agent | Revoke the key; issue short-lived credentials if the agent returns | Correspondence Team Lead | 2026-12-31 |
