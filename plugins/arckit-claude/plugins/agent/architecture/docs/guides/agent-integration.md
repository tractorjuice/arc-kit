# AI Agent Integration Playbook

> **Guide Origin**: Community | **ArcKit Version**: [VERSION]

`/arckit-agent-architecture:agent-integration` creates an Agent Integration Architecture for multi-agent systems. It defines integration scope, inter-agent contracts, message protocol, shared state, failure isolation, observability, and traceability.

---

## Inputs

| Artefact | Purpose |
|----------|---------|
| Agent design (`ARC-<id>-AAGR-v1.0.md`) | Mandatory agent definitions and interface requirements |
| Agent inventory (`ARC-<id>-AAGI-v1.0.md`) | Agent register, lifecycle, and deployment context |
| Agent governance (`ARC-<id>-AAOV-v1.0.md`) | Oversight, approval, and audit requirements |
| Agent security (`agent-security/ARC-<id>-AASE-<NNN>-v1.0.md`, one per scope) | Security controls and permitted communication patterns |
| Global principles (`ARC-000-PRIN-v1.0.md`) | Integration standards and interoperability requirements |
| ADM preliminary (`ARC-<id>-ADMP-v1.0.md`) | Integration architecture references and migration phases |

---

## Command

```bash
/arckit-agent-architecture:agent-integration <project ID or agent group>
```

Output: `projects/<id>/ARC-<id>-AAIN-v1.0.md`

---

## Deliverable Snapshot

| Section | Contents |
|---------|----------|
| Integration Architecture | Agent topology, orchestration, and boundaries |
| Inter-Agent Contracts | Contract name, sender, receiver, schema, SLA, failure mode, and authority across the contract |
| Message Protocol | Transport, envelope, correlation, idempotency, retries |
| Shared State Design | State ownership, locking, retention, consistency model |
| Failure Isolation | Circuit breakers, fallback, dead-letter paths, containment |
| Observability | Logs, traces, metrics, alerts, audit linkage |
| Traceability | Links to designs, inventory, governance, and security controls |

---

## Authority Across Contracts

Each contract records the delegation passed across it, using the terms in the overlay reference's Authority and Assurance Model. Delegation is attenuated at the boundary: the receiver's scope is a subset of the sender's, its Max Level (A0–A5) is the same or lower, and its expiry is no later. An action's effective level can never exceed the delegation the receiving agent holds. The receiving agent's tool calls still pass the policy enforcement point: a message from another agent never authorises a tool call by itself. The correlation ID travels with every message, so an action can be traced back to the request that started it.

---

## Review Checklist

- Every integration has a named contract and accountable owner.
- Every contract attenuates delegation and keeps the receiver's tool calls behind the policy enforcement point.
- Message schemas include versioning and compatibility expectations.
- Shared state ownership is explicit and avoids hidden coupling.
- Failure isolation contains bad outputs, tool failures, and cross-agent injection.
- Observability supports operational debugging and governance audit.

---

## Related Commands

- `/arckit-agent-architecture:agent-design` - Define individual agent architecture and interfaces.
- `/arckit-agent-architecture:agent-governance` - Run before this command. It sets the oversight, approval and audit requirements the contracts must respect.
- `/arckit-agent-architecture:agent-security` - Run before this command. It sets the controls inter-agent communication must follow.
- `/arckit-agent-architecture:agent-maturity` - Run next. It assesses integration alongside the other four dimensions.
