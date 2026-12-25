# AI Agent Architecture Reference

## Agent Design Patterns

### Single Agent

A solitary agent with a defined purpose, tool access, and goal. Best for well-scoped, linear tasks. Key considerations include prompt design, tool selection, and failure recovery. Single agents minimise complexity but are limited by their single-threaded reasoning and tool access.

### Multi-Agent Chain

Sequential or branching chains of specialised agents where output from one agent flows to the next. Common patterns include:

- **Pipeline chains**: Linear flow (e.g., research → analysis → report)
- **Fan-out/fan-in**: One agent distributes work to parallel agents, then consolidates results
- **Router chains**: A dispatcher agent routes tasks to specialist agents based on classification

Key design decisions: chain topology, error propagation strategy, state passing between stages, and rollback mechanisms.

### Swarm

Homogeneous or heterogeneous groups of agents operating concurrently on shared state. Swarms excel at:

- Exploration and search (e.g., optimisation problems)
- Parallel data processing
- Emergent behaviour through agent interactions

Considerations: coordination protocols, shared state consistency, convergence criteria, and resource contention.

### Hierarchical

A supervisor agent delegates subtasks to specialised worker agents, reviews outputs, and iterates. Patterns include:

- **Supervisor-worker**: Single coordinator manages a team of specialists
- **Multi-level hierarchy**: Supervisors of supervisors for large-scale programmes
- **Debate/review**: Separate proposal and review agents for quality assurance

Key considerations: delegation criteria, supervision overhead, deadlock detection, and escalation paths.

## Tool Contracts

### MCP Specification

Agents interact with external systems via the Model Context Protocol (MCP):

- **Transport**: stdio, HTTP/SSE, WebSocket
- **Resources**: Read/write access to structured data sources
- **Tools**: Parameterised functions with JSON Schema contracts
- **Prompts**: Pre-built prompt templates for common workflows
- **Security**: Per-transport authentication, capability scoping, rate limiting

### Skill Design

Reusable agent capabilities packaged as first-class units:

- **Interface contract**: Input schema, output schema, error codes
- **Statefulness**: Stateless skills vs. skills with persistent context
- **Discovery**: Skill registries, capability manifests, versioning
- **Composition**: Skills that call other skills, inheritance patterns

### Permission Models

Controlling what agents may do:

- **Capability-based**: Explicit grant of tool/skill access
- **Role-based**: Groups of capabilities assigned to agent roles
- **Policy-based**: Attribute-based decisions (who, what, where, when)
- **Dynamic**: Runtime permission evaluation based on context
- **Least privilege**: Default-deny with explicit allow-listing

## Memory Architectures

### Session Memory

Short-term context maintained during a single agent run:

- Conversation history with token management
- Scratchpad/blackboard for intermediate reasoning
- Working sets of active data

### Durable Memory

Persistence across sessions:

- Fact storage with retrieval
- Agent profiles and preferences
- Learned patterns and heuristics
- Checkpoint and resume capability

### Vector Search

Semantic retrieval for long-term memory:

- Embedding models and similarity search
- Index management and freshness
- Hybrid search combining vector and keyword
- Re-ranking and recall strategies

### Episodic Memory

Recorded experiences for learning:

- Success/failure case archives
- Decision rationales and outcomes
- Transfer learning between similar scenarios
- Reflection and self-evaluation cycles

## Orchestration Patterns

### LangGraph Nodes

Graph-based execution where nodes are agents/operations:

- **Directed graph topology**: Checkpoints, conditional edges, cycles
- **State management**: Typed state with schema validation
- **Streaming**: Real-time updates through graph execution
- **Error handling**: Retry policies, fallback edges, circuit breakers

### CrewAI Roles

Team-based coordination with defined roles:

- **Agent roles**: Task specialists with goal definitions
- **Task delegation**: Crew manager assigns and collects results
- **Role contracts**: Input/output expectations between crew members
- **Process models**: Sequential, hierarchical, and consensual processes

### Event-Driven Pipelines

Async communication between agents:

- **Event bus**: Pub/sub messaging between agent components
- **Reactive patterns**: Trigger-based workflows
- **Message queues**: Reliable delivery with persistence
- **Saga patterns**: Distributed transactions with compensating actions

## Security Models

### Sandboxing

Isolation of agent execution:

- Container isolation (Docker, gVisor, Firecracker)
- System call filtering and seccomp profiles
- Network isolation and proxy requirements
- Resource limits (CPU, memory, I/O)

### Tool Permissions

Controlling agent tool access:

- Capability manifests per agent
- Runtime approval gates for sensitive operations
- Tool output size and type validation
- Rate limiting and quota enforcement

### Output Validation

Ensuring agent outputs meet expectations:

- Schema validation and type checking
- Content safety filtering
- Determinism checks for compliance-critical outputs
- Adversarial output detection

### Secret Management

Managing credentials and sensitive data:

- Secret injection at runtime (never in prompts)
- Key lifecycle management and rotation
- Access logging and audit trails
- Encryption at rest and in transit for stored secrets

## Governance Frameworks

### Human-in-the-Loop

Critical decisions require human approval before execution:

- **Approval gates**: Defined checkpoints requiring sign-off
- **Escalation criteria**: Automated escalation based on risk threshold
- **Override capability**: Humans can halt or redirect any agent
- **Decision logging**: Immutable record of human interventions

### Human-on-the-Loop

Humans monitor and can intervene but don't approve each action:

- **Dashboard monitoring**: Real-time agent activity visibility
- **Alert thresholds**: Anomaly detection triggers human attention
- **Emergency stop**: Immediate halt capability
- **Periodic review**: Scheduled audits of agent decisions

### Human-out-of-the-Loop

No human approves or monitors each action; agents operate independently and humans review afterwards through comprehensive logging:

- **Immutable audit trails**: Tamper-proof logs of all decisions
- **Automated compliance checks**: Policy evaluation of agent actions
- **Periodic human review**: Sampling and full audits at intervals
- **Post-incident review**: Root cause analysis capability

## Authority and Assurance Model

The four main agent artefacts share the terms in this section, so a value written in one can be checked in another: the inventory (AAGI), the design (AAGR), security (AASE) and governance (AAOV). Each part says which artefact owns the value and which artefacts read it. None of it names a product: where an open standard or tool is mentioned, it's an example of one way to meet the requirement, never the requirement itself.

### Identity and Delegation Chain

An agent never acts as "the user". Every action an agent takes runs down a chain of five links, and each link must be separately recorded, auditable and revocable:

1. **Initiating principal**: the person or service account that started the task, and the organisational role it acts in.
2. **Delegated authority**: what that principal handed to the agent: its scope (which resources and which action levels), when it expires, and how it's revoked before then.
3. **Agent identity**: a unique identity for this agent, which is never shared with another agent or reused by a sub-agent. The inventory's `AGT-xxx` ID names it.
4. **Workload identity**: the identity of the running process, proved by attestation of where and what it is, not by a secret built into the image.
5. **Tool credential**: the credential presented to each tool or API: short-lived, limited to that tool and that delegated scope, and issued for this workload.

Rules that hold at every link:

- **No unrestricted inheritance.** An agent doesn't receive the initiating user's own session, bearer token or standing credentials. It receives a delegation narrower than or equal to the user's authority.
- **Attenuation only.** A sub-agent gets its own identity and a delegation that is a subset of its parent's: narrower scope, the same or lower action level, and an expiry no later than the parent's. A delegation can never widen as it passes down.
- **Short-lived by default.** Tool credentials expire in minutes or hours, not months, and are rotated without a redeploy. A long-lived credential is an exception with a named owner and a reason.
- **Identity-bound evidence.** Every audit record names the initiating principal, the agent identity, the workload identity and the delegation in force when the action ran.

**Example implementation (optional).** SPIFFE, an open standard, gives each workload a cryptographic identity (a SPIFFE ID in a short-lived X.509 or JWT document), and SPIRE, one open-source implementation of it, issues those documents after attesting the node and workload. Cloud workload identity services, Kubernetes service account tokens and mutual TLS meet the same need. The artefact records which mechanism is used; it doesn't require SPIFFE.

### Action Authority Ladder

Tool-level permission says which API an agent may call. The authority ladder says how much the agent may commit through it. Every tool action in AAGR carries one level, and governance (AAOV) approves a maximum level for each agent and use case:

| Level | Name | What the agent may do | Example |
|-------|------|-----------------------|---------|
| A0 | Read | Look up information | Query a benefits case |
| A1 | Recommend | Propose an action for a person to take | Suggest a procurement option |
| A2 | Draft | Prepare an action that does nothing until a person submits it | Draft an appointment booking |
| A3 | Initiate | Start an action that a person or control must still confirm before it takes effect | Raise a payment request for approval |
| A4 | Commit | Complete an action that takes effect, and can be reversed | Book or cancel an appointment |
| A5 | Irreversible or high impact | Complete an action that can't be undone, or whose effect is large | Release funds, change an entitlement, patch production |

Rules:

- **The higher level wins.** An action that is irreversible, or above its financial or resource limit, is A5 whatever its tool's usual level.
- **Delegation can't raise the level.** An action's effective level limit is the lowest of the agent's approved maximum, the delegation it holds and the maximum the tool contract allows. A sub-agent never acts above its parent's limit.
- **Controls grow with the level.** A3 and above need a policy decision recorded before the action runs. A4 needs a stated confirmation threshold. A5 needs a named human approver and, where the organisation's rules call for it, dual control (four eyes).
- **Pending actions expire.** An initiated or drafted action that nobody confirms lapses after a stated time and is never completed silently.
- **Reversal is designed in.** Every A4 action names its reversal or compensating action. An A5 action states that none exists, or what limits the damage.
- **Evidence before commit.** A4 and A5 actions list the evidence the agent must hold (an approval, a consent, a matching record) before the policy point lets them through.

### Policy Enforcement Point

An agent may propose an action. A control that the agent doesn't govern decides whether it runs. That control is the **policy enforcement point (PEP)**, and it sits between the agent and every tool:

```text
Agent reasoning → identity and delegation → detectors → policy enforcement point → allow | deny | require approval | escalate → tool or API
```

Requirements:

- **Outside the reasoning runtime.** The PEP runs in a separate process or service. Instructions in a prompt and guardrails in the model are inputs to it, never a substitute for it.
- **Every path goes through it.** The agent, its sub-agents and any tool chained from another tool reach a tool only through the PEP. A direct network route or credential that skips it is a defect.
- **Four outcomes.** Allow, deny, require approval (a person must confirm first), or escalate (send to a named role to decide).
- **Owned policy.** The policy has a named owner and a version. The agent can't change its own policy, permissions or monitoring: such a change needs a person with authority, through a change that the agent can't approve.
- **Fail closed above A2.** If the policy service can't be reached, actions at A3 and above are denied. Failing open is allowed only for A0 to A2, and only with a stated reason.
- **Detectors advise, policy decides.** Content, injection and data-loss detectors feed the PEP. When detectors disagree, the stricter result applies unless the policy says otherwise.
- **Limits are enforced, not suggested.** Transaction and resource limits, rates and the action level are checked by the PEP itself.
- **Every decision is evidence.** Each decision is logged with the correlation ID, the identities, the delegation, the policy version and the outcome.

The tool permission matrix records four kinds of control for each tool, because they fail differently: **deterministic access control** (IAM, RBAC or ABAC in the target system), **agent policy** (the PEP's rules), **human approval threshold** (the level or value above which a person confirms), and **runtime checks** (detectors and guardrails). Open policy engines such as Open Policy Agent or Cedar are examples of how a PEP's rules may be written; the artefact doesn't require either.

### Correlation and Evidence

Every consequential action carries one correlation ID from the request that started it, through each agent and sub-agent, to every tool call and the resource it changed. With that ID an investigator must be able to rebuild who asked, which agent acted, under what delegation and policy, what the agent saw (with classification and redaction rules applied), what it called, what the PEP decided and who approved. The trace is written where the agent can't change or delete it.

### Operational Discovery

The inventory written at design time records what teams registered. Agents also arrive in cloud platforms, SaaS products, developer tools and pipelines without being registered, so the inventory's completeness is a control objective, checked against what is found running. Each agent has a **discovery status**:

- **Registered**: in the governed inventory, with an owner and an assurance record.
- **Discovered, unregistered**: found running but absent from the inventory (a shadow agent).
- **Dormant**: registered, but no activity seen within the agreed period.
- **Decommissioned**: retired, with its identities and credentials revoked.
- **Unknown owner**: running, with no accountable owner identified.

A discovered agent with no accountable owner or no assurance record is a governance gap, raised in AAGI and passed to AAOV and AASE. Cloud asset inventories, security posture tools and platform-native agent registries are examples of discovery sources, not requirements.

### Lifecycle Assurance

An approval is valid for one configuration. Each deployed agent has an **assurance baseline** recording the versions it was approved with: model and provider, system instructions, tools and MCP endpoints, policy and guardrails, memory configuration and retention, delegated-authority profile, and the evaluation suite with its last pass date. Any of these **reassessment triggers** reopens the assessment:

1. Model or provider change
2. New tool, or a material change to an existing one
3. Permission or action-level expansion
4. New category of data
5. New class of autonomous action
6. Memory or retention change
7. New jurisdiction or user population
8. Changed risk classification
9. Security incident or significant near miss

A trigger that raises risk needs a documented approval gate before deployment, and every deployment states its rollback criteria and how it is rolled back.

### Personal Data and Purpose

Agents can find personal data, combine it from several sources, keep it in memory, pass it to tools and sub-agents and act on it. The agent artefacts record, for each agent: its permitted purposes, the lawful basis or organisational authority, the categories of personal and special category data, the sources, memory and retention rules, disclosures to tools and providers, processing by sub-agents, any role in automated decisions, human intervention and appeal points, transparency to data subjects, deletion and revocation behaviour, and limits on reuse for another purpose. These records feed the DPIA. The DPIA remains the authoritative privacy artefact, and a change of purpose, data or tooling triggers its review.

### Deployment Regulatory Profile

One agent platform can serve several deployments with different obligations, so classification belongs to the **deployment** (identified as `DEP-xxx` in AAOV, and named by that ID wherever another artefact refers to it) (its intended purpose, users, jurisdiction, autonomy, consequential actions and data), not to the model or platform. Each deployment profile records the roles (for example the provider and deployer, as the EU AI Act names them, and the organisation that runs it day to day), its classification where a regime defines one, transparency and register duties, output-marking duties where relevant, the accountable owner, and links to the artefacts that hold the evidence (AI Playbook, ATRS, DPIA, TCoP, Secure by Design, and jurisdiction overlays where installed). Those commands stay authoritative for their own domains; the profile only points to them. The provider of a general-purpose AI model the system is built on is recorded apart from the provider of the AI system: under the EU AI Act a department that builds an agent on a vendor's model and puts it into service under its own name is the AI system's provider, and the vendor is the provider of a general-purpose AI model (Article 3(3)). The Act's "operator" (Article 3(8)) is an umbrella term for the provider, product manufacturer, deployer, authorised representative, importer and distributor, not a further role (Enacted; Article 3 applies from 2 February 2025).

Keep what the deployer **declares** (purpose, autonomy, roles, owner) apart from what **evidence** later shows, so the evidence can confirm or contradict the declaration.

Every regulatory statement carries its provenance:

- **Enacted**: law or regulation in force, with the date it applies from (the date it came into force, when it has no later application date).
- **Official guidance**: published by a regulator or government body, not itself law.
- **Proposal**: a consultation, draft or bill, which may change or not proceed.
- **Commentary**: an analysis by anyone else, or a regulator's own report that it says isn't guidance.

Never present a proposal or commentary as an obligation.
