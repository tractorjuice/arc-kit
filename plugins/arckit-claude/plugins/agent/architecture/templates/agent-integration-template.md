---
title: "Agent Integration Architecture"
docType: AAIN
templateVersion: "1.0"
---

# Agent Integration Architecture

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## 1. Integration Architecture

### 1.1 Overview

[Overview of multi-agent system — purpose, scope, and agents involved]

### 1.2 Integration Pattern

| Pattern | Description | When to Use |
|---------|-------------|-------------|
| Event-Driven | Agents communicate via events | Async, decoupled |
| Request-Response | Direct synchronous calls | Tight coupling, real-time |
| Message Queue | Asynchronous message passing | Buffered processing |
| Shared State | Common state repository | Coordinated state |

> **Selected patterns**: [List selected patterns with justification]

---

## 2. Inter-Agent Contracts

| Contract ID | Source Agent | Target Agent | Interface | Protocol | SLA |
|-------------|------------|--------------|----------|----------|-----|
| CNT-001 | [Agent A] | [Agent B] | [Interface] | [gRPC/HTTP/Queue] | [<1s] |
| CNT-002 | [Agent A] | [Agent C] | [Interface] | [gRPC/HTTP/Queue] | [<1s] |
| CNT-003 | [Agent B] | [Agent C] | [Interface] | [gRPC/HTTP/Queue] | [<1s] |

> **Minimum**: At least 3 agent contracts must be documented.

### Authority Across Contracts

Every contract carries the delegation and correlation terms from the overlay reference's Authority and Assurance Model. Delegation is attenuated across the boundary: the receiver's scope is a subset of the sender's, its Max Level is the same or lower, and its expiry is no later. An action's effective level can never exceed the delegation the receiving agent holds. The receiving agent's tool calls still pass the policy enforcement point (PEP); a message from another agent never authorises a tool call by itself.

Write Delegated Scope Passed as `resource:action` items separated by semicolons, or "None (results only)" where a contract passes no delegation, such as a result returned to the sender.

| Contract ID | Delegated Scope Passed | Sender Max Level | Receiver Max Level | Delegation Expiry | Receiver Tool Calls via PEP | Correlation ID Propagated |
|-------------|------------------------|------------------|--------------------|-------------------|-----------------------------|---------------------------|
| CNT-001 | [resource:action; resource:action] | [A0–A5] | [Same or lower] | [No later than sender's] | Yes | Yes |

### Contract Specification

```json
{
  "contractId": "CNT-001",
  "version": "1.0.0",
  "input": {
    "type": "object",
    "properties": {
      "taskId": { "type": "string" },
      "correlationId": { "type": "string" },
      "delegation": {
        "type": "object",
        "properties": {
          "scope": { "type": "array", "items": { "type": "string" } },
          "maxLevel": { "type": "string", "enum": ["A0", "A1", "A2", "A3", "A4", "A5"] },
          "expiresAt": { "type": "string", "format": "date-time" }
        }
      },
      "payload": { "type": "object" }
    }
  },
  "output": {
    "type": "object",
    "properties": {
      "result": { "type": "object" },
      "status": { "type": "string", "enum": ["success", "error"] }
    }
  }
}
```

> **Repeat** contract specifications for each contract (CNT-002, CNT-003, etc.)

---

## 3. Message Protocol

```mermaid
sequenceDiagram
    participant Orchestrator
    participant Worker1
    participant Worker2
    participant SharedState
    Orchestrator->>Worker1: Assign Task
    Worker1->>SharedState: Read Context
    Worker1->>Orchestrator: Return Result
    Orchestrator->>Worker2: Assign Next Task
```

> **Note**: Update participant names and message flows to match actual agents and protocols.

---

## 4. Shared State Design

| Store | Type | Purpose | Access Pattern |
|-------|------|---------|----------------|
| [Redis] | KV store | Session state | Read/Write |
| [PostgreSQL] | Relational | Durable state | Read/Write |
| [Qdrant] | Vector | Semantic search | Search |

> **Note**: Update stores to match actual infrastructure. Document consistency model (eventual/strong) per store.

---

## 5. Failure Isolation

| Boundary | Isolation Level | Failure Mode | Recovery |
|----------|----------------|-------------|----------|
| Agent process | [Container/Process] | [Crash, timeout] | [Restart, retry] |
| Tool execution | [Sandbox/Timeout] | [API failure] | [Fallback, retry] |
| Message delivery | [At-least-once] | [Duplicate] | [Dedup] |

---

## 6. Observability

| Component | Metric | Alert |
|-----------|--------|-------|
| Agent health | [Uptime, latency] | [>99.9% SLA] |
| Message queue | [Depth, throughput] | [Depth > 1000] |
| Error rate | [Failed/Total] | [>1%] |

---

## 7. Traceability

| Source | Reference | Link |
|--------|-----------|------|
| AAGR | [Agent Architecture Specification] | `ARC-{P}-AAGR-v{VER}` |
| AAGI | [Agent Inventory] | `ARC-{P}-AAGI-v{VER}` |
| AAOV | [Agent Governance Framework] | `ARC-{P}-AAOV-v{VER}` |
| AASE | [Agent Security Architecture] | `ARC-{P}-AASE-{NNN}-v{VER}` (one per scope) |

---

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---------|------|--------|---------|-------------|--------------|
| 1.0 | {DATE} | ArcKit AI | Initial creation from `/arckit-agent-architecture:agent-integration` command | — | — |

---

**Generated by**: ArcKit `/arckit-agent-architecture:agent-integration` command
**Generated on**: {DATE}
**ArcKit Version**: {ARCKIT_VERSION}
**Project**: {PROJECT_NAME} (Project {PROJECT_ID})
**AI Model**: [Model Name]
