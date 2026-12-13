# MoJ TDA Submission Guide

> **Command**: `/arckit-uk-moj:uk-moj-tda` | **Overlay**: [UK Ministry of Justice Overlay](uk-moj-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Drafts the three alignment sections of a submission to the Ministry of Justice's Technical Design Authority (TDA): architecture, data and security. The MoJ asks teams to use its TDA Submission Template and to "supply details of how their proposal meets specified criteria in three areas - architecture, security and data". It publishes guidance for each item in those sections: what the item means, why it needs addressing and how to meet it. The command answers every item from your documents, in the guidance's order and words.

The template itself is a presentation on the MoJ's SharePoint, which ArcKit can't see. You copy each section's answers into it.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-MOJTDA-v1.0.md`, holding:

- a readiness table: all 17 items with a status and the gap
- **Architectural Alignment**: seven items, from "Re-use before buy, buy before build" to "Use open standards"
- **Data Alignment**: four items, from treating data as an asset to meeting data regulations
- **Security Alignment**: six items, from a security assessment to Secure by Design
- for AI-enabled work, what the AI governance framework adds: the Solution Surgery first, and the TDA's sign-off before launch
- the Technology Code of Practice points each item shows, which spend control asks for
- a checklist for before you present and a table for after the meeting, with the outcome left pending

For each item there are two to five short points to copy into the template, then the status, the evidence behind it and what would close the gap.

## Usage

```text
/arckit-uk-moj:uk-moj-tda 001
/arckit-uk-moj:uk-moj-tda 001 --repo ../case-service --meeting 2027-02-11
```

## What it asks

At most three things, and only what the documents leave open:

- which of these the team can rule out: AI, public-facing, personal data. Anything not ruled out is treated as present, so nothing is dropped without a reason
- whether the work goes through spend control, defaulting to not known, which shows the TCoP evidence anyway
- whether the proposal has been to the Solution Surgery, if AI is involved, defaulting to not yet

## Things it will not do

- Send, book or present anything, or fill in the TDA's outcome, conditions or sign-off.
- Name the Security Operations Centre's contact. The public page names a person; the draft records the contact as pending.
- Say a data catalogue entry, data sharing agreement or security assessment exists unless your documents or you say so.

## Related commands

- `/arckit-uk-moj:uk-moj-hosting`: the hosting decision behind "Cloud First"
- `/arckit-uk-moj:uk-moj-ai-governance`: the framework assessment AI-enabled work needs
- `/arckit:tcop`: the full Technology Code of Practice assessment
- `/arckit:secure` and `/arckit:dpia`: the security assessment and the DPIA the security and data items ask for
