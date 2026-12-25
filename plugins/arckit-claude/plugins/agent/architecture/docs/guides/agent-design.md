# AI Agent Design Playbook

> **Guide Origin**: Community | **ArcKit Version**: [VERSION]

`/arckit-agent-architecture:agent-design` creates an Agent Architecture Specification. It documents agent pattern, identity and delegation, tool contracts with action authority, memory architecture, personal data and purpose, orchestration, guardrails, testing strategy, and traceability back to requirements, risks, stakeholders, and inventory.

The design uses the shared terms in the overlay reference's Authority and Assurance Model (`references/agent-architecture-reference.md`), so AAOV, AASE and the DPIA can check what it records.

---

## Inputs

| Artefact | Purpose |
|----------|---------|
| Agent inventory (`ARC-<id>-AAGI-v1.0.md`) | Mandatory existing agents, AGT-xxx IDs, capability baseline, ownership, operational context |
| Requirements (`ARC-<id>-REQ-v1.0.md`) | Mandatory functional and non-functional requirements for agent capabilities |
| Global principles (`ARC-000-PRIN-v1.0.md`) | AI, technology, and governance constraints |
| Stakeholder analysis (`ARC-<id>-STKE-v1.0.md`) | Agent users, operators, approvers, and affected groups |
| Risk register (`ARC-<id>-RISK-v1.0.md`) | AI, tool, security, reliability, and compliance risks |
| AI Playbook assessment (`ARC-<id>-AIPB-v1.0.md`) | Ethics, fairness, transparency, and model governance evidence |

---

## Command

```bash
/arckit-agent-architecture:agent-design <agent name or project ID>
```

Output: `projects/<id>/ARC-<id>-AAGR-v1.0.md`

---

## Design Patterns

| Pattern | Use When |
|---------|----------|
| Single Agent | Focused domain, small tool set, simple operational model |
| Chain | Sequential specialist steps with clear handoff boundaries |
| Multi-Agent | Parallel workers or domain agents need coordination |
| Hierarchical | Supervisor and workers need dynamic task allocation |

---

## Deliverable Snapshot

| Section | Contents |
|---------|----------|
| Agent Architecture Overview | Pattern, components, capabilities, C4-style diagram with the policy enforcement point as its own component |
| Identity and Delegation | Identity and Delegation Matrix, and sub-agent delegation and attenuation rules |
| Tool Contracts | Schemas, action authority (A0–A5), enforced controls, enforcement decisions for A3 and above |
| Memory Architecture | Session, durable, and vector memory design |
| Personal Data and Purpose | Processing per agent, and disclosures to tools, providers and sub-agents |
| Orchestration Design | Routing, coordination, retries, and escalation |
| Guardrail Configuration | Input, context, tool, output, and policy controls |
| Testing Strategy | Unit, integration, security (including four PEP tests), and performance tests |
| Traceability | Links to inventory, requirements, risks, stakeholders, principles and the DPIA |

---

## Identity and Delegation

An agent never acts as "the user". The Identity and Delegation Matrix records five links for every agent and sub-agent: the initiating principal, the delegated authority (scope, Max Level, expiry, revocation), the agent identity, the workload identity with its attestation mechanism, and the tool credential lifetime.

In a Chain, Multi-Agent or Hierarchical design, each sub-agent has its own identity. Its delegation is attenuated from its parent's: a subset of the scope, the same or a lower Max Level, and an expiry no later than the parent's. A delegation never widens as it passes down.

**SPIFFE and SPIRE: an optional pattern.** [SPIFFE](https://spiffe.io/docs/latest/spiffe-about/overview/) is a set of open-source standards for identifying software workloads. Each workload gets a SPIFFE ID (`spiffe://<trust domain>/<workload identifier>`) and proves it with a short-lived identity document called an SVID, an X.509 certificate or a JWT. Workloads receive and rotate SVIDs through the Workload API, which needs no secret deployed with the workload. [SPIRE](https://spiffe.io/docs/latest/spire-about/spire-concepts/) is a production-ready implementation of the SPIFFE APIs: it attests the node and then the workload before issuing an SVID. It is one implementation among several. Cloud workload identity services, Kubernetes service account tokens and mutual TLS meet the same need. The design records the mechanism used; ArcKit doesn't require SPIFFE.

---

## Policy Enforcement Point

The agent may propose an action. A control the agent doesn't govern decides whether it runs:

```text
Agent reasoning → identity and delegation → detectors → policy enforcement point → allow | deny | require approval | escalate → tool or API
```

The component diagram shows reasoning and enforcement as separate components, and every tool call, including a sub-agent's, goes through the PEP. Prompt instructions are advisory. The Enforced Controls table records the four controls that actually stop an action: deterministic access control, agent policy, human approval threshold and runtime checks. Open policy engines are one way to write the PEP's rules, never a requirement.

Section 8.3 adds four security tests, ST-005 to ST-008: the policy service is unavailable (A3 and above must be denied), detectors disagree (the stricter result applies), a tool is called directly to bypass the PEP, and a compromised agent tries to change its own controls. `/arckit-agent-architecture:agent-security` uses the same IDs for the same tests. It numbers its own tests from ST-009, so a further design test starts at ST-101.

---

## Action Authority

Each tool action carries a level on the A0–A5 ladder (Read, Recommend, Draft, Initiate, Commit, Irreversible or high impact), with its limit, reversibility, confirmation threshold, dual control, consent, pending-action expiry, reversal action and the evidence needed before commit. An action's effective level can never exceed the delegation the acting agent holds. Every action at A3 or above has an enforcement decision, and an A5 action names a human approver.

| Scenario | Typical level |
|----------|---------------|
| Query a case, scan for vulnerabilities | A0 |
| Raise a payment request or change ticket for approval | A3 |
| Book an appointment, deploy to staging with rollback | A4 |
| Release funds, patch production | A5 |

---

## Personal Data and Purpose

Section 5 holds one row per agent: purposes, lawful basis or authority, data categories, sources, memory and retention, automated decision role, human intervention and appeal, transparency, deletion and reuse limits. A second table lists every tool, provider or sub-agent that receives personal data. `/arckit:dpia` reads both. The DPIA stays the authoritative privacy artefact, and a change to any row triggers its review.

---

## Review Checklist

- Agent purpose and pattern are explicit and justified.
- Every agent and sub-agent has a unique identity and a delegation no wider than its parent's.
- Every tool call passes the policy enforcement point, which fails closed at A3 and above.
- Tool contracts include permissions, schemas, action levels and failure behaviour.
- No tool action's level exceeds the acting agent's delegation.
- Memory design separates session, durable, and vector responsibilities.
- Personal data processing and disclosures are recorded per agent.
- Guardrails are mapped to real requirements and risks.
- Testing covers tool contracts, orchestration, prompt injection, output validation and the four PEP tests.

---

## Related Commands

- `/arckit-agent-architecture:agent-governance` - Define oversight and approvals. Run it next.
- `/arckit-agent-architecture:agent-security` - Add sandboxing, permission, and validation controls. Run it after governance.
- `/arckit-agent-architecture:agent-integration` - Design multi-agent contracts and shared state. Run it after security.
- `/arckit:dpia` - Assess data protection impact. It reads the Personal Data and Purpose section.
