# Changelog

## Unreleased

- Shared authority and assurance model in the overlay reference: the identity and delegation chain, the A0–A5 action authority ladder, the policy enforcement point, correlation, discovery statuses, lifecycle assurance, personal data and purpose, and deployment regulatory profiles (#1175–#1182)
- agent-design: Identity and Delegation Matrix, action authority on every tool contract, enforced controls and policy decisions, Personal Data and Purpose (#1175, #1176, #1180, #1182)
- agent-integration: authority and enforcement preserved across contracts (#1176, #1182)
- agent-security: Policy Enforcement Point; Identity, Credentials and Attestation; Agentic Incident Response; security testing with a tabletop (#1175, #1176, #1177, #1182)
- agent-inventory: Discovery and Reconciliation, with provisional `AGT-PROV-NNN` IDs and governance gaps (#1178)
- agent-governance: Delegation Authority, Action Authority Approval, Lifecycle Assurance, Deployment Regulatory Profile and Regulatory Crosswalk (#1175, #1179, #1180, #1181, #1182)
- Recipe: the AI Playbook assessment runs before agent governance, so the governance crosswalk can link it; agent security still runs after governance
- Templates renumbered, so their templateVersion is now 2.0: agent-design, agent-inventory, agent-governance and agent-security
- agent-design and agent-security share one set of security test IDs: ST-005 to ST-008 for the four policy enforcement tests, ST-009 to ST-099 for agent-security's own tests, and ST-101 onwards for further design tests
- agent-inventory routes each discovery finding by type, so none reaches only a document with nothing to do about it; agent-governance records the findings raised to it in a Discovery Findings table, and agent-security records each finding in exactly one AASE (the one that scopes the agent, or the lowest-numbered for a shadow agent)
- agent-governance matches reassessment trigger 9 to the deployment each incident in agent-security's feed names: that deployment goes to Reassessment due or Suspended and the incident gets a change record. A feed written before governance exists names the deployment and says "AAOV not yet produced"
- agent-inventory asks for its scope with the question tool, takes it from the arguments when they give one, and defaults to this project's agents; with no project named it uses the only project or asks which, and never creates an unnamed one
- agent-security's description lists the threat model, tool permissions, policy enforcement, identity and credentials, and agentic incident response
- agent-design: each enforcement decision copies its tool and action from the Action Authority table and states its condition in a new Condition column; disclosures name a tool by its bare ID, one row per agent, with a Store row for a store such as the audit log; a condition row carries its action's level, and a condition that changes the level is its own action; new sections 3.6 MCP Server Configuration, 7.4 Rate Limiting and Quotas and 8.5 Evaluation Framework, so templateVersion is 2.1

## 1.0.0 (2026-07-01)

- Initial release
- 6 agent architecture commands: agent-inventory, agent-design, agent-governance, agent-integration, agent-security, agent-maturity
- 6 new doc type codes: AAGI, AAGR, AAOV, AAIN, AASE, AAMT
- Build recipe: agent-architecture
