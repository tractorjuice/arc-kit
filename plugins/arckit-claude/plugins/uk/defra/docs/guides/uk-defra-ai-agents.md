# Defra AI Agent Design Assessment Guide

> **Command**: `/arckit-uk-defra:uk-defra-ai-agents` | **Overlay**: [UK Defra Overlay](uk-defra-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Assesses the design of a service's AI agents: models that call tools, take actions or run steps on their own, rather than only returning text to a person. Defra's toolkit calls agents "new ground at Defra" and asks teams to involve AICE early. The command checks each agent against the four agentic guardrails and the toolkit's "Working with AI agents" page.

| ID | Guardrail | Level |
|---|---|---|
| GR-AI-08 | Give agents the least privilege they need | Should |
| GR-AI-09 | Get human approval for consequential actions | Should |
| GR-AI-10 | Keep an audit trail of what agents do | Should |
| GR-AI-11 | Defend agents against prompt injection | Should |

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-DEFAIAG-v1.0.md`, holding:

- a table of the agents found, with the identity each acts under, its tools and whether each tool writes, sends, pays or deletes, and a "Not agents" list for models that only return text
- each guardrail assessed across every agent: one agent short of a guardrail makes it at best partly met
- the toolkit's rules for agents, MCP servers, untrusted AI output and data, cited by page and heading
- the agent platform and its place on Defra's tools radar (AWS Bedrock and Azure AI Foundry are Trialling, AWS Bedrock AgentCore is Exploring)
- evaluations and traces, whether the use is novel for the Technical Design Authority, and the route for each gap

## Usage

```text
/arckit-uk-defra:uk-defra-ai-agents 001
/arckit-uk-defra:uk-defra-ai-agents 001 --phase beta --repo ../licence-checker
```

With `--repo`, the command reads tool definitions, credentials configuration, approval steps, logging and traces, prompt injection tests and evaluation sets. It reads files only, and runs nothing.

If the project has no agents, it says so and writes nothing.

## What it asks

At most three things, and only what the documents leave open:

- the phase, defaulting to the one the documents point to
- whether any agent can act without a person approving each action, defaulting to assessing as if one can
- the agent platform, defaulting to recording it as pending with AICE

## The point most often missed

An instruction in a prompt is not an approval step. GR-AI-09 is met only where approval is enforced in the tool layer or the platform, so the agent cannot act until a person says yes. Approval that rests on telling the model to ask first is recorded as not met.

## Related commands

- `/arckit-uk-defra:uk-defra-ai-guardrails`: all eleven AI guardrails
- `/arckit-uk-defra:uk-defra-ai-delivery`: the AI tools the team uses to build the service, including MCP servers
- `/arckit:secure` and `/arckit:dpia`: threat modelling and data protection
- `/arckit-uk-defra:uk-defra-tda`: novel use of AI goes to the Technical Design Authority under GR-AI-06
