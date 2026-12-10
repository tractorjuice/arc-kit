# Defra AI Guardrails Assessment Guide

> **Command**: `/arckit-uk-defra:uk-defra-ai-guardrails` | **Overlay**: [UK Defra Overlay](uk-defra-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Assesses a service that uses, or may use, AI against Defra's eleven architecture guardrails for artificial intelligence. Defra marks them draft.

| ID | Guardrail | Level |
|---|---|---|
| GR-AI-01 | Consider AI first | Should |
| GR-AI-02 | Use approved AI services and tenancies | Must |
| GR-AI-03 | Keep a human accountable | Must |
| GR-AI-04 | Be transparent | Must |
| GR-AI-05 | Evaluate, monitor and threat model | Should |
| GR-AI-06 | Talk to the TDA about novel use | Should |
| GR-AI-07 | Suppliers use AI coding assistants openly and safely | Should |
| GR-AI-08 | Give agents the least privilege they need | Should |
| GR-AI-09 | Get human approval for consequential actions | Should |
| GR-AI-10 | Keep an audit trail of what agents do | Should |
| GR-AI-11 | Defend agents against prompt injection | Should |

Each guardrail says which phases it applies in and what evidence Defra expects in each. The command tests each against the evidence for the service's current phase. A guardrail that only applied in earlier phases is tested against the evidence for the last of them, so a service in beta still needs the record its alpha should have produced.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-DEFAIGR-v1.0.md`, holding:

- the phase assessed and what the service does (agents, decisions with legal effects, public interaction, suppliers using AI)
- for each guardrail: its status, the evidence Defra expects now, the evidence found, the gap and the action, and the route if it is not met
- for services with AI agents, a table of each agent's tools, identity, approval points and audit records
- the Service Standard, Technology Code of Practice and Secure by Design points each guardrail supports, for a service assessment

## Usage

```text
/arckit-uk-defra:uk-defra-ai-guardrails 001
/arckit-uk-defra:uk-defra-ai-guardrails 001 --phase beta --repo ../licence-checker
```

With `--repo`, the command looks for where the service's AI runs, evaluation and monitoring, agent tool definitions and permissions, audit logging and prompt injection tests. It reads files and history only, and runs nothing.

## What it asks

At most two things, and only what the documents leave open:

- the phase, defaulting to the one the documents point to
- what the service does. Anything not answered counts as present, so GR-AI-08 to GR-AI-11 are assessed unless you say the service has no AI agents.

## Gaps and exceptions

Defra's exceptions process applies. A Should guardrail the service does not meet is recorded in an ADR and shared with the solution design authority. A Must guardrail needs an approved exception from the Technical Design Authority, with an exception request and an ADR; `/arckit-uk-defra:uk-defra-exception` drafts the request.

## Things it will not do

- Confirm an approval. Which tenancies Defra has approved, what the TDA decided and which tools a supplier agreed are internal; they stay pending until you or a project document says so.
- Treat a gap as an audit failure. Defra marks the guardrails draft; a gap is something to discuss with the solution design authority.

## Related commands

- `/arckit-uk-defra:uk-defra-ai-triage`: the record of what was considered, for GR-AI-01
- `/arckit-uk-defra:uk-defra-ai-delivery`: the AI tools the team uses, for GR-AI-02 and GR-AI-07
- `/arckit-uk-defra:uk-defra-ai-agents`: each agent's design in detail, for GR-AI-08 to GR-AI-11
- `/arckit-uk-defra:uk-defra-guardrails`: the other 91 guardrails
- `/arckit:atrs`: the transparency record GR-AI-04 asks for
- `/arckit:secure` and `/arckit:dpia`: threat modelling and data protection
- `/arckit:adr`: record decisions and the reasons for any Should guardrail not met
