# Defra Guardrail Exception Request Guide

> **Command**: `/arckit-uk-defra:uk-defra-exception` | **Overlay**: [UK Defra Overlay](uk-defra-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Drafts a request for an exception to one of Defra's Must guardrails, in Defra's exception request template, for your team to check and send to the Technical Design Authority. Defra's guardrails are defaults, and "sometimes the right answer is different": an exception gives a quick, recorded decision, for a limited time, and tells Defra when a guardrail needs to change.

## Which guardrails need one

| Level | Route | What the command does |
|---|---|---|
| Must | The Technical Design Authority: an exception request and an ADR | Drafts the request |
| Should | The solution design authority: an ADR | Writes nothing, and points you to `/arckit:adr` |
| Could | No process | Writes nothing |

A gap in a security control also goes through Defra's security exception process: the residual risk is recorded with an owner and an expiry date and accepted at the right level. Defra says one request, with the security risk record attached, covers both. Some things Defra won't accept as a security exception, such as secrets in source code; the command says so before drafting one.

## What it produces

`projects/{NNN}-<slug>/exceptions/ARC-{NNN}-DEFEXC-001-v1.0.md`, one per guardrail, holding:

- Defra's template, heading for heading: what you propose instead, why the guardrail can't be met, risks and mitigations, the route back to the guardrail, and related documents
- Defra's checklist of what a good request includes, and a checklist for before you send it
- how it will be decided, with the outcome, register ID and expiry left pending
- any exceptions to the same guardrail on Defra's published register

A second request for the same guardrail becomes a new version of the first.

## Usage

```text
/arckit-uk-defra:uk-defra-exception 001 GR-HOST-01
/arckit-uk-defra:uk-defra-exception 001 GR-IAM-01 --until 2027-06-30
```

With no guardrail named, it reads the project's guardrails assessments for Musts not met or partly met. If there is one, it uses it; if there are several, it asks which. A Must with no evidence either way may already be met, so it suggests checking the evidence before asking for an exception. It checks Defra's live guardrails first, so a guardrail whose level changed since ArcKit's copy takes its current route.

## What it asks

At most three things, and only what the documents leave open:

- when the service could meet the guardrail, defaulting to within 12 months, the most Defra normally allows
- whether the solution design authority has seen it, defaulting to not yet
- what stops the service meeting the guardrail, defaulting to what the documents show

## Things it will not do

- Send anything. ArcKit drafts; your team checks, adds names and sends it.
- Fill in a decision. The outcome, the exception register ID and the expiry are the Technical Design Authority's.
- Put anything in the request that would help an attacker. Defra publishes its register.

## Related commands

- `/arckit-uk-defra:uk-defra-guardrails`: find the Must guardrails not met or partly met
- `/arckit:adr`: the decision record Defra asks for alongside the request
- `/arckit:risk` and `/arckit:secure`: the security risk record and threat model
- `/arckit-uk-defra:uk-defra-tda`: a submission when you present the request
