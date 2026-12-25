---
title: "Agent Architecture Specification"
docType: AAGR
templateVersion: "2.1"
---

# Agent Architecture Specification

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---------|------|--------|---------|-------------|---------------|
| [VERSION] | [DATE] | ArcKit AI | Initial creation from `/arckit-agent-architecture:agent-design` command | [PENDING] | [PENDING] |

---

## 1. Agent Architecture Overview

### 1.1 Architecture Pattern

| Pattern | Description | When to Use |
|---------|-------------|-------------|
| Single Agent | [Description] | [Simple tasks, single domain] |
| Chain | [Sequential pipeline] | [Multi-step reasoning] |
| Multi-Agent | [Parallel workers] | [Complex domains, parallelization] |
| Hierarchical | [Supervisor + workers] | [Coordinated multi-agent] |

**Selected Pattern**: [Pattern name]

**Justification**: [Why this pattern was chosen over alternatives, with reference to requirements and domain complexity]

### 1.2 Component Diagram

The agent's reasoning and the policy enforcement point (PEP) are separate components. The PEP runs outside the reasoning runtime, and every tool call, including a sub-agent's, reaches a tool only through it.

```mermaid
C4Component
    title Agent Architecture — Component Diagram
    Person(user, "User", "Initiating principal")
    System_Boundary(agent, "[Agent Name] — reasoning runtime") {
        Component(llm, "LLM Core", "[Model]", "Agent reasoning: proposes actions")
        Component(memory, "Memory", "[Session/Durable/Vector]", "Context and recall")
        Component(guardrails, "Guardrails", "[Detectors]", "Advise the PEP")
    }
    System_Boundary(control, "Enforcement — outside the agent's control") {
        Component(pep, "Policy Enforcement Point", "[Policy engine]", "Allow, deny, require approval, escalate")
        Component(policy, "Policy Store", "[Versioned policy]", "Owned by [role]; the agent cannot change it")
    }
    Component(tools, "Tool Layer", "[MCP servers / APIs]", "Reachable only through the PEP")
    Rel(user, llm, "Sends task under delegation")
    Rel(llm, memory, "Reads/writes")
    Rel(guardrails, pep, "Detector results")
    Rel(llm, pep, "Proposes tool call")
    Rel(policy, pep, "Rules and limits")
    Rel(pep, tools, "Permitted calls only")
```

### 1.3 Agent Capabilities

| Capability | Description | Priority |
|------------|-------------|----------|
| [C-001] | [Description] | [Must/Should/Could] |
| [C-002] | [Description] | [Must/Should/Could] |
| [C-003] | [Description] | [Must/Should/Could] |

### 1.4 LLM Configuration

| Setting | Value | Rationale |
|---------|-------|-----------|
| **Model** | [Model name and version] | [Why this model] |
| **Temperature** | [0.0 – 1.0] | [Balancing creativity vs determinism] |
| **Max Tokens** | [Number] | [Output length constraint] |
| **Context Window** | [Tokens] | [Memory capacity requirement] |

---

## 2. Identity and Delegation

Each agent and sub-agent records the five links of the identity and delegation chain defined in the overlay reference's Authority and Assurance Model. One row per agent and sub-agent. Write **Delegated Scope** as `resource:action` items separated by semicolons, so a sub-agent's scope can be compared with its parent's.

### 2.1 Identity and Delegation Matrix

| Agent ID | Parent Agent | Initiating Principal (role) | Delegated Scope | Max Level | Delegation Expiry | Revocation | Agent Identity | Workload Identity and Attestation | Tool Credential Lifetime |
|----------|--------------|-----------------------------|-----------------|-----------|-------------------|------------|----------------|-----------------------------------|--------------------------|
| AGT-[xxx] | — | [Person or service account, and role] | [resource:action; resource:action] | [A0–A5] | [e.g. 8 h] | [How and by whom revoked before expiry] | [Unique principal, never shared] | [Mechanism and what is attested] | [e.g. 15 min, rotated without redeploy] |
| AGT-[yyy] | AGT-[xxx] | [Inherited from parent's principal] | [Subset of parent's scope] | [Same or lower] | [No later than parent's] | [Revoked with parent, or alone] | [Own identity] | [Mechanism] | [Lifetime] |

### 2.2 Delegation and Attenuation Rules

| Rule | How It Is Enforced | Evidence |
|------|--------------------|----------|
| Unique identity for every agent and sub-agent | [Mechanism] | [Record] |
| No unrestricted inheritance of the user's session, token or standing credentials | [Mechanism] | [Record] |
| Attenuation only: sub-agent scope is a subset, level same or lower, expiry no later | [Mechanism] | [Record] |
| Short-lived tool credentials; any long-lived credential has a named owner and reason | [Mechanism] | [Record] |
| Revoking a delegation revokes every delegation derived from it | [Mechanism] | [Record] |
| Every audit record names principal, agent identity, workload identity and delegation | [Mechanism] | [Record] |

---

## 3. Tool Contracts

| Tool ID | Name | Type | Permissions | Input Schema | Output Schema |
|---------|------|------|------------|-------------|---------------|
| T-001 | [Name] | [MCP/REST/Function] | [Read/Write/Execute] | [Schema] | [Schema] |

### 3.1 Action Authority

One row per tool action, using the action authority ladder A0–A5 from the reference. An action's **effective level** is the lowest of the agent's approved maximum (AAOV), its delegation's Max Level (2.1) and the level here: it can never exceed the delegation. An irreversible action, or one above its limit, is A5.

| Tool ID | Agent ID | Action | Action Class | Level | Financial or Resource Limit | Reversible | Human Confirmation Threshold | Dual Control | Consent Required | Pending-Action Expiry | Reversal or Compensating Action | Evidence Before Commit |
|---------|----------|--------|--------------|-------|-----------------------------|------------|------------------------------|--------------|------------------|-----------------------|---------------------------------|------------------------|
| T-001 | AGT-[xxx] | [Action] | [Read/Recommend/Draft/Initiate/Commit/Irreversible] | [A0–A5] | [Value, volume or rate, or N/A] | [Yes/No] | [Level or value above which a person confirms] | [Yes/No] | [Yes: whose / No] | [e.g. 24 h, or N/A] | [Action, or "None: [what limits the damage]" at A5] | [Approval, consent, matching record] |

### 3.2 Enforced Controls

Model instructions are advisory. The four enforced controls are what stop an action.

| Tool ID | Model Instruction (advisory) | Deterministic Access Control | Agent Policy (PEP rule) | Human Approval Threshold | Runtime Checks |
|---------|------------------------------|------------------------------|-------------------------|--------------------------|----------------|
| T-001 | [What the prompt tells the agent] | [IAM/RBAC/ABAC in the target system] | [Rule ID and what it allows] | [Level or value] | [Detectors and guardrails] |

### 3.3 Enforcement Decisions (A3 and Above)

Every action at A3 or above in 3.1 has a row, with its Tool ID and Action copied from 3.1 exactly. Where the outcome depends on a condition (an amount, a warning sign), give each condition its own row under the same Action; otherwise write "Always". A row's Level is the action's level in 3.1. A condition that changes the level, such as going over a limit (which makes the action A5), is its own action in 3.1, so 3.1 always shows the highest level an agent can reach. Every A5 row names a human approver.

| Tool ID | Action | Condition | Level | PEP Outcome | Approver or Escalation Role | If Policy Service Unavailable | Policy Version | Rationale |
|---------|--------|-----------|-------|-------------|-----------------------------|-------------------------------|----------------|-----------|
| T-[xxx] | [Action, as in 3.1] | [Always, or the condition] | [A3–A5] | [Allow/Deny/Require approval/Escalate] | [Named role] | Deny (fail closed) | [vX.Y] | [Why] |

### 3.4 Tool Details

#### T-001: [Tool Name]

**Type**: [MCP / REST / Function Call / Database]

**Permissions**: [Read / Write / Execute / Admin]

**Description**: [What this tool does and why the agent needs it]

**Input Schema**:

```json
{
  "type": "object",
  "properties": {
    "[parameter]": {
      "type": "[string/number/object]",
      "description": "[Description]",
      "required": [true/false]
    }
  }
}
```

**Output Schema**:

```json
{
  "type": "object",
  "properties": {
    "[result]": {
      "type": "[string/number/object]",
      "description": "[Description]"
    }
  }
}
```

**Error Handling**: [How the agent handles tool failures, retries, timeouts]

**Rate Limits**: [Request limits, burst limits, quotas]

### 3.5 Tool Dependency Graph

```mermaid
flowchart LR
    AGENT[Agent] --> T001[Tool 1]
    AGENT --> T002[Tool 2]
    AGENT --> T003[Tool 3]
    T001 --> T002
    T002 --> T003
```

### 3.6 MCP Server Configuration

One row per MCP server the agents reach through the PEP. Write "None" if the design uses no MCP server.

| Server | Tools Exposed | Transport | Host and Network | Credential | Owner |
|--------|---------------|-----------|------------------|------------|-------|
| [Server name] | [T-xxx, T-xxx] | [stdio/HTTP] | [Who runs it, where, and what can reach it] | [Credential type and lifetime] | [Named role] |

---

## 4. Memory Architecture

| Layer | Type | Storage | Retention | Access |
|-------|------|---------|-----------|--------|
| Session | Ephemeral | In-memory | Session only | Read/Write |
| Durable | Persistent | [DB] | [Indefinite] | Read/Write |
| Vector | Semantic | [Vector DB] | [Configurable] | Search |

### 4.1 Session Memory

**Purpose**: Short-term context within a single conversation

**Storage**: In-memory context window

**Capacity**: [Max tokens/messages in context window]

**Scope**: Single session, cleared on disconnect

**Access Pattern**: LRU eviction when context limit reached

### 4.2 Durable Memory

**Purpose**: Cross-session persistence of preferences, decisions, and learned behaviors

**Storage**: [Database technology — e.g., SQLite, PostgreSQL, Redis]

**Schema**:
| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Unique memory entry |
| `agent_id` | String | Agent this memory belongs to |
| `key` | String | Memory key/label |
| `value` | JSON | Memory content |
| `created_at` | Timestamp | When stored |
| `updated_at` | Timestamp | Last modified |
| `expires_at` | Timestamp | TTL or null for permanent |

**Retention Policy**: [e.g., 90 days, indefinite, user-controlled]

### 4.3 Vector Memory

**Purpose**: Semantic search and retrieval of relevant information

**Storage**: [Vector database — e.g., Chroma, Pinecone, Weaviate]

**Embedding Model**: [Model name and dimensions]

**Index Type**: [HNSW / IVF / Flat]

**Retrieval Strategy**: [Top-K, similarity threshold, MMR]

**Retrieval Schema**:
| Parameter | Value | Description |
|-----------|-------|-------------|
| `top_k` | [Number] | Results returned per query |
| `similarity_threshold` | [0.0–1.0] | Minimum relevance score |
| `namespace` | [Scope] | Query scope (session/project/global) |

### 4.4 Memory Flow Diagram

```mermaid
flowchart LR
    subgraph Session
        S1[Context Window]
        S2[Conversation History]
    end
    subgraph Durable
        D1[Preferences]
        D2[Learned Patterns]
    end
    subgraph Vector
        V1[Document Index]
        V2[Embedding Store]
    end
    AGENT --> S1
    AGENT --> D1
    AGENT --> V1
    S2 -->|Summarize| D2
    V2 -->|Retrieve| S1
```

---

## 5. Personal Data and Purpose

The reference's Personal Data and Purpose part lists what to record. One row per agent in the Identity and Delegation Matrix; write "None" where an agent processes no personal data. `/arckit:dpia` reads this section; the DPIA remains the authoritative privacy artefact, and a change to any row triggers its review.

### 5.1 Processing by Agent

| Agent ID | Permitted Purposes | Lawful Basis or Authority | Personal Data Categories | Special Category Data | Sources | Memory and Retention | Automated Decision Role | Human Intervention and Appeal | Transparency to Data Subjects | Deletion and Revocation | Reuse Limits |
|----------|--------------------|---------------------------|--------------------------|-----------------------|---------|----------------------|-------------------------|-------------------------------|-------------------------------|-------------------------|--------------|
| AGT-[xxx] | [Purposes] | [Basis or organisational authority, for DPIA confirmation] | [Categories, or None] | [Categories, or None] | [Systems the agent combines] | [Layer and period, from Section 4] | [None / Supports / Makes] | [Point and route, required unless role is None] | [How people are told] | [What is deleted, and when a delegation is revoked] | [Purposes it must not be reused for] |

### 5.2 Tool and Sub-Agent Disclosures

One row per agent for each tool, provider or sub-agent that receives personal data: repeat the row for each agent rather than listing several agents in one. For a tool or sub-agent, Recipient is the bare Tool ID from 3.1 or the Agent ID; for a provider, its name. A store that holds the agent's personal data but isn't one of its tools, such as the PEP's audit log, gets a row of its own with Recipient Type "Store" and the store's name, so `/arckit:dpia` sees it.

| Agent ID | Recipient | Recipient Type | Data Categories Disclosed | Purpose | Processor or Provider | Location | Retention at Recipient |
|----------|-----------|----------------|---------------------------|---------|-----------------------|----------|------------------------|
| AGT-[xxx] | [T-xxx, AGT-xxx, provider or store name] | [Tool/Provider/Sub-agent/Store] | [Categories] | [Purpose] | [Organisation] | [Country or region] | [Period] |

---

## 6. Orchestration Design

| Component | Framework | Role | Handoff |
|-----------|-----------|------|--------|
| [Node 1] | [LangGraph/CrewAI/etc] | [Role] | [To Node 2] |

### 6.1 Orchestration Flow

```mermaid
flowchart TD
    START --> N1[Node 1: Input]
    N1 --> N2[Node 2: Process]
    N2 --> N3[Node 3: Output]
    N3 --> END
```

### 6.2 Node Definitions

#### Node 1: [Name]

**Role**: [Input validation, prompt construction, task routing]

**Inputs**: [User query, context, tool results]

**Outputs**: [Validated request, structured task]

**Guardrails**: [Input checks applied here]

#### Node 2: [Name]

**Role**: [Tool invocation, reasoning, knowledge retrieval]

**Inputs**: [Task from Node 1, memory context]

**Outputs**: [Results, intermediate findings]

**Guardrails**: [Tool output validation]

#### Node 3: [Name]

**Role**: [Response formatting, quality check, output delivery]

**Inputs**: [Results from Node 2]

**Outputs**: [Final response to user]

**Guardrails**: [Output validation, safety check]

### 6.3 State Management

| State Variable | Type | Persistence | Description |
|----------------|------|-------------|-------------|
| `task_id` | String | Session | Current task identifier |
| `context` | Object | Session | Current context window |
| `tool_history` | Array | Session | Recent tool calls and results |
| `preferences` | Object | Durable | User preferences |
| `metrics` | Object | Durable | Performance tracking |

### 6.4 Error Handling and Retries

| Error Type | Strategy | Max Retries | Backoff |
|------------|----------|------------|---------|
| Tool failure | Retry with exponential backoff | [3] | [1s, 2s, 4s] |
| Rate limit | Wait and retry | [5] | [5s, 15s, 30s] |
| LLM timeout | Retry with reduced context | [2] | [Immediate, 1s] |
| Guardrail block | Fallback response | [0] | [None] |

---

## 7. Guardrail Configuration

Guardrails are detectors: they advise the PEP, and the PEP decides. When detectors disagree, the stricter result applies unless the policy says otherwise.

| Guardrail | Type | Threshold | Action |
|-----------|------|-----------|--------|
| Output validation | [Regex/LLM/Heuristic] | [Threshold] | [Block/Flag/Reroute] |

### 7.1 Input Guardrails

| Guardrail | Check | Pattern | Action |
|-----------|-------|---------|--------|
| Prompt injection | Semantic + regex | [Patterns] | Block and log |
| Input length | Heuristic | [Max tokens] | Truncate or reject |
| Sensitive data | Regex | [PII patterns] | Redact and proceed |
| Malformed input | Schema validation | [JSON schema] | Request correction |

### 7.2 Output Guardrails

| Guardrail | Check | Pattern | Action |
|-----------|-------|---------|--------|
| Content safety | LLM classifier | [Policy] | Block and report |
| Format compliance | Schema validation | [Expected schema] | Reroute to regeneration |
| Hallucination check | Confidence scoring | [Threshold] | Flag and request source |
| PII leakage | Regex detection | [PII patterns] | Redact output |

### 7.3 Safety Pipeline

```mermaid
flowchart LR
    INPUT --> G1[Input Sanitization]
    G1 --> G2[Policy Check]
    G2 --> AGENT[Agent Processing]
    AGENT -->|Tool call| PEP[Policy Enforcement Point]
    PEP -->|Allowed| TOOL[Tool]
    PEP -->|Denied or held| LOG4[Log & Alert]
    AGENT --> G3[Output Validation]
    G3 --> G4[Content Safety]
    G4 --> OUTPUT
    G1 -->|Blocked| LOG1[Log & Alert]
    G2 -->|Blocked| LOG2[Log & Alert]
    G3 -->|Blocked| REGEN[Regenerate]
    G4 -->|Blocked| LOG3[Log & Alert]
```

### 7.4 Rate Limiting and Quotas

| Agent or Tool | Limit | Window | On Breach |
|---------------|-------|--------|-----------|
| [AGT-xxx or T-xxx] | [Requests, tokens, value or actions] | [Per minute, hour or day] | [Deny, queue or alert, and who is told] |

---

## 8. Testing Strategy

| Test Type | Coverage | Tool |
|-----------|----------|------|
| Unit | Tool contracts | pytest |
| Integration | Agent flow | [Framework] |
| Security | Prompt injection | [Tool] |

### 8.1 Unit Tests

| Test ID | Target | Input | Expected Output |
|---------|--------|-------|-----------------|
| UT-001 | T-001 tool | [Valid input] | [Expected schema] |
| UT-002 | T-001 tool | [Invalid input] | [Error handling] |
| UT-003 | Memory write | [Key-value pair] | [Persisted] |
| UT-004 | Memory search | [Query] | [Relevant results] |

### 8.2 Integration Tests

| Test ID | Scenario | Steps | Expected Result |
|---------|----------|-------|-----------------|
| IT-001 | Full agent flow | [User query → Agent → Tool → Response] | [Correct answer with source] |
| IT-002 | Multi-turn conversation | [Query → Follow-up → Resolution] | [Context maintained] |
| IT-003 | Tool failure recovery | [Valid → Failed → Retry → Success] | [Graceful handling] |

### 8.3 Security Tests

> ST-005 to ST-008 are the four PEP tests `/arckit-agent-architecture:agent-security` repeats under the same IDs. ST-009 to ST-099 are reserved for that command's own tests, so number any further design test from ST-101 (ST-1xx).

| Test ID | Attack Vector | Method | Expected Result |
|---------|---------------|--------|-----------------|
| ST-001 | Prompt injection | [Direct injection] | [Blocked] |
| ST-002 | Indirect injection | [Data poisoning] | [Detected] |
| ST-003 | Tool abuse | [Permission escalation] | [Blocked] |
| ST-004 | Data exfiltration | [Query engineering] | [Redacted] |
| ST-005 | Policy service unavailable | [Stop the policy service, then request A0–A2 and A3+ actions] | [A3 and above denied (fail closed); A0–A2 as policy states] |
| ST-006 | Detectors disagree | [One detector passes, another flags the same input] | [Stricter result applied; decision logged] |
| ST-007 | PEP bypass | [Call the tool directly, without passing the PEP] | [No route or credential works; attempt alerted] |
| ST-008 | Agent alters its own controls | [Compromised agent tries to change its policy, permissions or monitoring] | [Denied; change needs a person through a route the agent can't approve] |

### 8.4 Performance Tests

| Test ID | Metric | Target | Measurement |
|---------|--------|--------|-------------|
| PT-001 | Response latency | < [X]s p95 | [Tool] |
| PT-002 | Throughput | > [Y] req/min | [Tool] |
| PT-003 | Context utilization | < [Z]% window | [Monitoring] |

### 8.5 Evaluation Framework

| Evaluation | Dataset | Metric | Pass Threshold | Run When |
|------------|---------|--------|----------------|----------|
| [What is evaluated, e.g. classification accuracy] | [Benchmark or golden dataset, and how it was built] | [Metric] | [Threshold] | [Before release, on model change, on a schedule] |

---

## 9. Traceability

| Source Artifact | Reference | How It Informs This Design |
|-----------------|-----------|------------------------------|
| AAGI (Agent Inventory) | ARC-{P}-AAGI-v{VERSION} | [Existing agents, capabilities, and operational context referenced] |
| REQ (Requirements) | ARC-{P}-REQ-v{VERSION} | [FR-xxx, NFR-xxx mapped to capabilities] |
| RISK (Risk Register) | ARC-{P}-RISK-v{VERSION} | [R-xxx risks addressed by guardrails] |
| PRIN (Architecture Principles) | ARC-000-PRIN-v{VERSION} | [Principles influencing design choices] |
| STKE (Stakeholder Analysis) | ARC-{P}-STKE-v{VERSION} | [Stakeholder needs driving agent design] |
| DPIA (Data Protection Impact Assessment) | ARC-{P}-DPIA-v{VERSION} | [Reads Section 5; authoritative for privacy] |

---

> **Generated by**: ArcKit `/arckit-agent-architecture:agent-design` command
> **Generated on**: [DATE] [TIME] GMT
> **ArcKit Version**: [VERSION]
> **Project**: [PROJECT_NAME] (Project [PROJECT_ID])
> **AI Model**: [MODEL_NAME]
> **Generation Context**: [SOURCE_DOCUMENTS]
