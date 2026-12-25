# AI Agent Inventory Playbook

> **Guide Origin**: Community | **ArcKit Version**: [VERSION]

`/arckit-agent-architecture:agent-inventory` creates a governed catalogue of AI agents across a project, programme, or organisation. It records agent purpose, capabilities, ownership, lifecycle, dependencies, security classification, and human oversight level.

---

## Inputs

| Artefact | Purpose |
|----------|---------|
| ADM preliminary (`ARC-<id>-ADMP-v1.0.md`) | Recommended programme scope and transformation context |
| Application inventory (`ARC-<id>-APP-v1.0.md`) | Application and hosting context for deployed agents |
| Global principles (`ARC-000-PRIN-v1.0.md`) | Agent governance, AI, technology, and risk guardrails |
| Existing agent designs (`ARC-<id>-AAGR-v1.0.md`) | Agent capabilities and architecture details |
| Agent governance (`ARC-<id>-AAOV-v1.0.md`) | Oversight tiers and approval model |
| Agent security (`agent-security/ARC-<id>-AASE-<NNN>-v1.0.md`, one per scope) | Security posture and controls |

---

## Command

```bash
/arckit-agent-architecture:agent-inventory <project ID, organisation scope, or environment>
```

Output: `projects/<id>/ARC-<id>-AAGI-v1.0.md`

---

## Deliverable Snapshot

| Section | Contents |
|---------|----------|
| Agent Register | Agent ID, name, purpose, model, deployment (Prod, Staging, Dev, Planned), owner, risk level, oversight level |
| Capability Matrix | Tools, skills, memory type (session, durable, vector, episodic) and output types per agent |
| Agent Dependencies | Agent-to-agent orchestration, data flows and shared tools (Mermaid flowchart) |
| Security Classification | Data sensitivity, access level, isolation, audit required |
| Agent Lifecycle | Status (Active, In Development, Deprecating, Retired), created and updated dates, version |
| Oversight Model | Human-in-the-loop, human-on-the-loop or human-out-of-the-loop per agent, with approval gates, monitoring and escalation |
| Discovery and Reconciliation | What discovery found running: discovery status, identity, owner, hosting, models, tools, permissions, network access, last activity, credentials and assurance status; reconciliation against the register; findings and governance gaps for AAOV and AASE |
| Traceability | Links to ADM, applications, design, governance, and security artefacts |

---

## Design-time Inventory and Operational Discovery

The inventory has two views, and they answer different questions.

| | Design-time inventory (sections 1–6) | Operational discovery (section 7) |
|---|---|---|
| Question | What agents did teams register, and how are they meant to work? | What agents are actually running, and does the register match? |
| Source | Agent designs, governance and security artefacts, team returns | Evidence from running platforms. Examples, not requirements: a cloud asset inventory, a security posture tool, a platform's own agent registry |
| When | Each time the inventory is revised | Continuously or on a schedule, with the period stated |
| IDs | `AGT-001`, `AGT-002`, kept between versions | Registered agents keep their `AGT-xxx`. An agent found running with no register entry gets `AGT-PROV-001` until it is registered |
| Output | The governed register | Discovery statuses, a reconciliation, and `DISC-xxx` findings |

Each agent has one of five discovery statuses: Registered; Discovered, unregistered (a shadow agent); Dormant; Decommissioned; Unknown owner. They are defined in the overlay reference's Authority and Assurance Model.

An agent with no accountable owner, or no assurance record, is a governance gap. The inventory raises it, and `/arckit-agent-architecture:agent-governance` and `/arckit-agent-architecture:agent-security` pick it up by its `DISC-xxx` ID. Discovery also raises findings for excessive permissions, an unapproved model or provider, an unmanaged MCP or tool endpoint, and stale credentials, for example on a dormant agent whose credentials are still active. Each finding goes to the documents its type needs, so none is left with nobody to act on it: an unknown owner or an unapproved model or provider goes to both governance and security, and excessive permissions, an unmanaged endpoint or stale credentials go to security.

The inventory is an assurance artefact, not the live source of truth. Re-run the command when discovery evidence changes.

---

## Review Checklist

- Inventory scope is explicit: project, programme, environment, or enterprise.
- Each agent has an owner and lifecycle status.
- Tool, data, model, and system dependencies are captured.
- Oversight level matches autonomy and risk.
- Security classification is evidence-backed, not inferred from the agent name.
- Discovery sources and the period they cover are stated, or the document says there were none.
- Every shadow agent has a provisional ID, a reconciliation row and a governance gap if it has no owner or no assurance record.

---

## Related Commands

- `/arckit-agent-architecture:agent-design` - Design new or modified agents.
- `/arckit-agent-architecture:agent-governance` - Define oversight and approval workflows.
- `/arckit-agent-architecture:agent-security` - Assess and design agent security controls.
