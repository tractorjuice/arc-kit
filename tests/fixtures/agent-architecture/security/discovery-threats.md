# AASE excerpt: grant payments agent, discovery and reconciliation threats

## 1. Threat Model

### 1.3 Discovery and Reconciliation Threats

| Finding | Agent | Discovery Status | Threat | Control | Owner | Due |
|---------|-------|------------------|--------|---------|-------|-----|
| DR-01 | spreadsheet-summariser (found in the SaaS tenant) | Discovered, unregistered | Reads case exports with no assessment or PEP | Block its connector, then register it or decommission it | Head of grants operations | 2027-01-08 |
| DR-02 | AGT-007 | Unknown owner | No one can approve a change or answer for an incident | Suspend until an owner accepts it in AAOV | Agent governance board chair | 2027-01-15 |
| DR-03 | AGT-004 | Registered | Stale credential: a 400-day API key still valid after the tool was retired | Revoke the key; replace with a short-lived credential | Platform on-call engineer | 2026-12-31 |
