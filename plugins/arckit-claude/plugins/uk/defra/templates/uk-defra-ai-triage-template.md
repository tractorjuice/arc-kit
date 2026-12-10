# Defra AI Triage: [IDEA_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-defra:uk-defra-ai-triage`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-defra:uk-defra-ai-triage` command | PENDING | PENDING |

---

## Scope of this note

This note checks whether AI is right for [IDEA_NAME], using the questions and scoring criteria Defra's AI Capability and Enablement team (AICE) publishes in its AI digital toolkit. It also records the options considered, as Defra's guardrail GR-AI-01 asks.

- **Not AICE's decision.** It was prepared with ArcKit's community Defra overlay, which Defra did not make or endorse. AICE's panel talks each request through and agrees its own colours; this note prepares the team for that conversation.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.

| Field | Value |
|---|---|
| **Idea** | [IDEA_NAME] |
| **Evidence sources** | [ArcKit documents, the user's description, files under `external/`] |
| **Not read** | [None / documents classified OFFICIAL-SENSITIVE or above, or holding personal data, listed below] |
| **Date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `defra-ai-triage-and-patterns.md`, built from the Defra service manual repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, assessed against the snapshot of {date}] |

---

## Executive Summary

**Reading of the scores**: [Ready to take to AICE / The idea would help a lot of people, but the team is not ready: come back later / Another Defra team is better placed: pass it on / Only part suits AI: take that part, refer the rest / A simpler fix does the job]

[Two short paragraphs. First: the problem, who it affects and what AI would do, in plain words. Second: what the scores say, what holds the idea back (usually the data or the process), and the next step.]

| Question | Criterion | Score |
|---|---|---|
| Is the problem worth solving? | Business value | [Green / Amber / Red] |
| Is the problem worth solving? | Impact on people | [ ] |
| Is it ready to build on? | Data readiness | [ ] |
| Is it ready to build on? | Process stability | [ ] |
| Is AI the right answer? | How well AI fits | [ ] |
| Is AI the right answer? | Risk | [Green means low risk] |
| Will it help anyone else? | Reuse by other teams | [ ] |
| Will it help anyone else? | Reach across Defra | [ ] |

---

## The five questions

The answers below are drafted to paste into the toolkit's "Check if AI is right for your idea" form.

| # | Question | Answer | Source |
|---|---|---|---|
| 1 | What is the problem? | [The problem, who or what it affects, and the impact it is having] | [Document, user] |
| 2 | Who are the users and how many are affected? | [Users, with numbers where known] | [ ] |
| 3 | What data would this use? | [Data sources, who owns them, completeness and known quality issues] | [ ] |
| 4 | How would solving this benefit Defra and users of the services? | [Faster decisions, smoother work, better service] | [ ] |
| 5 | How have you tried to solve the problem so far? | [What has been tried, including any AI or automation] | [ ] |

## Is AI the right kind of answer?

### Simpler options

| Option | Would it do the job? | Why |
|---|---|---|
| [A search, a formula, a rule, a script, a process change] | [Yes / Partly / No] | [Reason] |

### Data and tool type

| Field | Value |
|---|---|
| **Most sensitive data the idea would use** | [Public or open / OFFICIAL / OFFICIAL-SENSITIVE / Personal data / PENDING] |
| **Tool types that allow it** | [From "Using data with AI: What you can put where", with any condition] |
| **Conditions** | [Privacy settings on / DPIA completed and signed off before processing begins / talk to AICE first for a Defra-hosted model] |

### The ethics questions

| # | Question | Answer | Why |
|---|---|---|---|
| 1 | Does this serve a genuine user need? | [Yes / No / Not yet] | [Reason] |
| 2 | Can I explain how this works? | [ ] | [ ] |
| 3 | Am I prepared to accept responsibility? | [ ] | [ ] |
| 4 | Have I considered bias? | [ ] | [For a Defra service, testing Welsh-language and assisted-digital users, not just the mainstream path] |
| 5 | Does this protect people's data? | [ ] | [ ] |

[If any answer is not yes: what would change the approach.]

---

## Scores

| Criterion | Score | Why | Evidence | What would move it to green |
|---|---|---|---|---|
| Business value | [Green / Amber / Red] | [Reason, against the toolkit's definition] | [Cited] | [— or the action] |
| Impact on people | [ ] | [ ] | [ ] | [ ] |
| Data readiness | [ ] | [ ] | [ ] | [ ] |
| Process stability | [ ] | [ ] | [ ] | [ ] |
| How well AI fits | [ ] | [ ] | [ ] | [ ] |
| Risk | [ ] | [Safety first, then money, reputation and the law] | [ ] | [ ] |
| Reuse by other teams | [ ] | [ ] | [ ] | [ ] |
| Reach across Defra | [ ] | [ ] | [ ] | [ ] |

### Reading the scores

[Which reading fits and why. The pattern matters more than the count.]

## Pattern

| Team's priority | Pattern | Why it fits |
|---|---|---|
| [From "Find a pattern that fits"] | [Pattern name / Talk to AICE] | [Reason] |

The patterns are early proofs of concept built by Defra teams: a starting point to adapt, not a finished product.

---

## Options considered (GR-AI-01)

| # | Option | What it would take | Recommended? | Why |
|---|---|---|---|---|
| 1 | [The AI option] | [ ] | [Yes / No] | [ ] |
| 2 | [The simplest non-AI option] | [ ] | [ ] | [ ] |

Record the decision with `/arckit:adr` to meet GR-AI-01.

## Next steps

| # | Step | Owner |
|---|---|---|
| 1 | Send the five answers to AICE through the toolkit's "Check if AI is right for your idea" form | [Role] |
| 2 | Record the decision in an ADR | [Role] |

## Items needing confirmation

| # | Item | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | [Business value] | [PENDING: the figure for what AI would save] | [Service owner] |

## Not read

| Document | Classification or reason | How to include it |
|---|---|---|
| [None] | — | — |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Savings / Process / Data] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| DEFRA-TRIAGE | Check if AI is right for your idea | Defra | The five questions |
| DEFRA-SCORE | How we score a request | Defra | The eight criteria and how they are read |
| DEFRA-PATTERNS | Use AI patterns | Defra | The suggested pattern |
| GR-AI-01 | Consider AI first | Defra | The options considered |

### Document Register

| Doc ID | Filename | Type | Source Location | Description |
|--------|----------|------|-----------------|-------------|
| *None provided* | — | — | — | — |

### Citations

| Citation ID | Doc ID | Page/Section | Category | Quoted Passage |
|-------------|--------|--------------|----------|----------------|
| — | — | — | — | — |

### Unreferenced Documents

| Filename | Source Location | Reason |
|----------|-----------------|--------|
| — | — | — |

---

Contains public sector information licensed under the Open Government Licence v3.0.

**Generated by**: ArcKit `/arckit-uk-defra:uk-defra-ai-triage` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
