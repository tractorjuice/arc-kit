# AASE excerpt: letter drafter, discovery and reconciliation threats

**Document ID**: ARC-001-AASE-002-v1.0 | **Scope**: Letter drafter (AGT-002)

Read from the agent inventory fixture (`inventory-dpia/aagi-discovery.md`, ARC-001-AAGI-v1.1). Only DISC-006 is for an agent this document scopes; the shadow agent's findings are in ARC-001-AASE-001, the project's lowest-numbered AASE.

## 1. Threat Model

### 1.3 Discovery and Reconciliation Threats

| Finding | Agent | Discovery Status | Type | Threat | Control | Owner | Due |
|---------|-------|------------------|------|--------|---------|-------|-----|
| DISC-006 | AGT-002 | Dormant | Stale credentials | Stale credential: an active key last rotated 2026-03-04 on a dormant agent | Revoke the key; issue short-lived credentials if the agent returns | Correspondence Team Lead | 2026-12-31 |
