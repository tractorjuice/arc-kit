# Defra AI Triage Guide

> **Command**: `/arckit-uk-defra:uk-defra-ai-triage` | **Overlay**: [UK Defra AI Overlay](uk-defra-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Checks whether AI is right for an idea, the way Defra's AI Capability and Enablement team (AICE) says it decides. The AI digital toolkit asks five questions, and AICE's panel scores every request green, amber or red against eight criteria that answer four questions:

| Question | Criteria |
|---|---|
| Is the problem worth solving? | Business value; Impact on people |
| Is it ready to build on? | Data readiness; Process stability |
| Is AI the right answer? | How well AI fits; Risk |
| Will it help anyone else? | Reuse by other teams; Reach across Defra |

The command drafts the answers from what the project already says, scores each criterion with the reason, and writes a note the team can take to AICE. It also records the options considered, which is what Defra's guardrail GR-AI-01 "Consider AI first" asks for.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-DEFAITRI-v1.0.md`, holding:

- the five questions, with answers ready to paste into the toolkit's form
- the simpler options (a search, a rule, a script) and whether any would do the job
- which kinds of AI tool the idea's data allows, and on what conditions
- the toolkit's five ethics questions, each answered Yes, No or Not yet
- the eight scores and how they read together, such as "the team is not ready yet" or "only part of this suits AI"
- a pattern from the toolkit that fits, or "Talk to AICE"
- the options table for an ADR

## Usage

```text
/arckit-uk-defra:uk-defra-ai-triage 001
/arckit-uk-defra:uk-defra-ai-triage "Caseworkers spend two days a week sorting licence applications by type"
```

An idea with no project yet is fine: the command creates one and works from your description.

## What it asks

Three things only the team knows. Each defaults to "not confirmed":

- whether the team can show in numbers what AI would save (Business value is green only with a figure)
- whether the process the idea would change is mapped and holding still
- the most sensitive data the idea would use

## Things it will not do

- Decide for AICE. The panel talks each request through and agrees its own colours; the note prepares the team for that conversation.
- Guess a colour. Where the evidence is missing, the criterion scores amber with what would move it.
- Assume AI is the answer. A note that recommends a simpler option meets GR-AI-01 as well as one that recommends AI.

## Related commands

- `/arckit:adr`: record the decision and the options considered
- `/arckit-uk-defra:uk-defra-ai-guardrails`: if AI goes ahead, assess the service against the AI guardrails
- `/arckit:ai-playbook`: assess the idea against the AI Playbook for the UK Government
- `/arckit:stakeholders` and `/arckit:data-model`: the evidence that moves Impact on people and Data readiness to green
