# AI Agent Security Playbook

> **Guide Origin**: Community | **ArcKit Version**: [VERSION]

`/arckit-agent-architecture:agent-security` creates an Agent Security Architecture covering threat model, sandboxing, tool permissions, an independent policy enforcement point, data handling, prompt-injection defences, output validation, identity and credentials, incident response, agentic incident response, security testing, and traceability.

It uses the shared terms in the overlay reference's Authority and Assurance Model: the identity and delegation chain, the action authority levels A0 to A5, the policy enforcement point, correlation and evidence, discovery statuses, reassessment triggers and provenance labels.

---

## Inputs

| Artefact | Purpose |
|----------|---------|
| Agent inventory (`ARC-<id>-AAGI-v1.0.md`) | Mandatory agent list, capabilities, risk levels, and `Discovery and Reconciliation` findings |
| Agent design (`ARC-<id>-AAGR-v1.0.md`) | Mandatory tool contracts with authority levels, memory, guardrails, integration points, and the `Identity and Delegation Matrix` |
| Secure by Design (`ARC-<id>-SECD-v1.0.md`) | Existing security controls and threat model |
| Risk register (`ARC-<id>-RISK-v1.0.md`) | Security, AI, tool, and data risks |
| Global principles (`ARC-000-PRIN-v1.0.md`) | Security and technology constraints |
| Agent governance (`ARC-<id>-AAOV-v1.0.md`) | Oversight tiers, compliance requirements, approved authority levels |
| DPIA or AI Playbook artefacts | Personal data and AI ethics implications |

---

## Command

```bash
/arckit-agent-architecture:agent-security <agent, toolset or project ID>
```

Output: `projects/<id>/agent-security/ARC-<id>-AASE-001-v1.0.md`

A project holds one Agent Security Architecture per scope: an agent, a toolset, an AI coding tool, a multi-agent system or the whole programme. A project that adopts GitHub Copilot, Claude Code and OpenAI Codex gets three, numbered `AASE-001` to `AASE-003`. Running the command again for a scope that already has one writes that document's next version, not a new number.

An AASE written before they were numbered stays in the project root as `ARC-<id>-AASE-v1.0.md`. Its next version goes to `agent-security/` under the next free number, and the root copy's status is set to SUPERSEDED so the other agent commands and `/arckit:health` stop treating it as current.

---

## Deliverable Snapshot

| Section | Contents |
|---------|----------|
| Threat Model | Input, execution, output, and infrastructure attack surfaces, plus a threat and control for every finding the inventory raises to security that belongs in this document, under its `DISC-xxx` ID. Each finding is recorded once: in the AASE whose scope covers its agent, or, for a shadow agent or one no AASE covers, in the project's lowest-numbered AASE |
| Sandboxing Architecture | Agent, tool, memory, network, and data isolation |
| Tool Permission Matrix | Permission, authority level, the four kinds of control, risk, and mitigation by tool |
| Policy Enforcement Point | Where enforcement runs, policy owner, failure behaviour by level, the four outcomes, decision record |
| Data Handling Policy | PII, sensitive, public, model, and secret handling rules |
| Prompt Injection Defences | Input, context, output, and tool-call controls |
| Output Validation Pipeline | Schema, safety, PII, human review, release stages |
| Identity, Credentials and Attestation | Controls for each link of the identity chain, credential rules, secret and credential lifecycle |
| Incident Response | Severity tiers, owners, actions, and timing |
| Agentic Incident Response | Containment, evidence preservation, recovery, external impact, and the feed to governance reassessment |
| Security Testing | PEP tests (ST-005 to ST-008, the same IDs as in the agent design), termination and revocation tests, and a loss-of-control tabletop scenario |
| Traceability | Links to inventory, design, governance, and Secure by Design artefacts |

---

## The Policy Enforcement Point Pattern

An agent may propose an action. A control the agent doesn't govern decides whether it runs:

```text
Agent reasoning → identity and delegation → detectors → policy enforcement point → allow | deny | require approval | escalate → tool or API
```

- The PEP runs outside the reasoning runtime. A prompt instruction or a model guardrail is an input to it, not a substitute.
- Every route to a tool goes through it, including calls from sub-agents and from one tool to another.
- It enforces the declared authority level itself: an action above the lowest of the governance-approved maximum, the delegation and the tool contract is denied.
- If the policy service is down, actions at A3 and above are denied. Only A0 to A2 may fail open, with a reason.
- The agent can't change its own policy, permissions or monitoring.

Any policy engine, gateway or service mesh can play the role. Open Policy Agent and Cedar are examples of policy languages, not requirements.

## Identity and Attestation

Each agent and sub-agent has its own identity. Its running workload proves what it is by attestation, and it gets short-lived credentials scoped to one tool and one delegation, never the user's own token. SPIFFE, an open standard, and SPIRE, its reference implementation, are one way to do this. Cloud workload identity services, Kubernetes service account tokens and mutual TLS are others. The document records which mechanism is used.

## Agentic Incident Response

Generic incident response assumes a person stops acting when the session ends. An agent may not. The agentic section plans five containment steps (terminate the agent and its child agents, revoke delegated credentials, isolate the workload, disable tools, stop queued actions), the evidence to keep, how downstream transactions are reversed or reconciled, and who must be told. Each containment step names the test that proves it works. Incidents and near misses feed governance reassessment trigger 9. Each names its deployment (`DEP-xxx`), because one agent can serve several, so `/arckit-agent-architecture:agent-governance` reopens that deployment's baseline on its next run. Run before governance exists, it names the deployment as the project does and says "AAOV not yet produced".

For UK deployments the command maps to published material with a provenance label: the government's plan to consult on agentic AI resilience measures is a **Proposal**, not law, and NCSC's interim advice on agentic AI is **Official guidance**.

---

## Review Checklist

- Threat model covers direct and indirect prompt injection.
- High-risk tools have explicit permission checks and mitigations.
- Sandboxing boundaries are enforceable, not just policy statements.
- Output validation includes schema, content, and PII checks.
- The PEP sits outside the agent, fails closed at A3 and above, and can't be bypassed or reconfigured by the agent.
- No agent inherits a user's credentials; tool credentials are short-lived and scoped.
- Containment covers child agents, and each step has a test.
- One correlation ID traces a consequential action from the person who asked to the resource changed.
- Every notification obligation carries a provenance label, and no proposal is described as law.

---

## Related Commands

- `/arckit-agent-architecture:agent-inventory` - Its discovery findings become threats in this document.
- `/arckit-agent-architecture:agent-design` - Its tool contracts and identity and delegation matrix are the inputs to the permission matrix and identity controls.
- `/arckit-agent-architecture:agent-governance` - Run before this command. Its oversight tiers, compliance requirements and approved authority levels inform the controls, and it reads this document's incident evidence on its next run.
- `/arckit:secure` - Produce wider Secure by Design evidence.
- `/arckit-agent-architecture:agent-integration` - Run next. It designs inter-agent communication within these controls.
