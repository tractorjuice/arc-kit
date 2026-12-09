# Defra TDA Submission Guide

> **Command**: `/arckit-uk-defra:uk-defra-tda` | **Overlay**: [UK Defra Overlay](uk-defra-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Drafts a submission to Defra's Technical Design Authority (TDA) in Defra's eight-section template. The TDA reviews novel and cross-cutting work and exceptions to Must guardrails, and calls itself "a peer review that helps teams get to a good design - not an exam". Defra says to come early: "the end of discovery or early alpha, when changing direction is cheap".

## Does the work need the TDA?

The command first answers Defra's five routing questions from your documents:

1. Does it change strategy or a strategic platform? (Technology Governance Board)
2. Do you need an exception to a Must guardrail? (TDA)
3. Is it novel or cross-cutting? (TDA)
4. Do you depart from a Should guardrail or strategic capability? (solution design authority)
5. Is it a phase gate or significant change? (solution design authority)

If the work doesn't need the TDA, it says so, and drafts the submission anyway in case you want the TDA's advice.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-DEFTDA-v1.0.md`, holding Defra's template, heading for heading:

1. Summary
2. Problem and outcomes, with the business capabilities affected by Defra's identifier, such as "BC06 Enforce compliance"
3. Why the TDA?
4. Options considered, including doing nothing or reusing what Defra has
5. Proposed design, linking your context and container diagrams
6. Guardrails met and not met, from your guardrails assessments
7. Risks, including the threat model and the DPIA's status
8. Decisions and ADRs

Defra asks for no more than five pages, so sections 1 to 8 run to about 2,000 words and link to your documents for the detail. A checklist for before you send it and a table for after the meeting follow, with the outcome left pending.

## Usage

```text
/arckit-uk-defra:uk-defra-tda 001
/arckit-uk-defra:uk-defra-tda 001 --need exception --meeting 2027-02-11
```

## What it asks

At most three things, and only what the documents leave open:

- what you need from the TDA (a decision, advice or an exception), defaulting to what the documents point to
- the phase, defaulting to the one the documents point to
- whether the solution design authority has been consulted, defaulting to not yet

## Sending it

Defra's TDA page asks for the submission at least 5 working days before the meeting. Decisions go by email as an ADR with status Proposed, with the TDA submission alongside, as Defra's page on architecture decision records describes. Talk to an architect first: Defra's first step is "an informal conversation with an architect to shape the submission". The meeting dates and the strategic options from Defra's technology capability catalogue are internal, so the draft records them as pending.

## Things it will not do

- Send anything, or fill in the outcome. Endorsed, endorsed with conditions, not endorsed or escalated is the TDA's call.
- Guess whether a guardrail is met. One your assessments didn't evidence is written "Not evidenced".

## Related commands

- `/arckit-uk-defra:uk-defra-guardrails`: the guardrails met and not met, for section 6
- `/arckit-uk-defra:uk-defra-exception`: the request an exception to a Must guardrail needs
- `/arckit:diagram`: the context and container diagrams for section 5
- `/arckit:adr`: the decisions for section 8
