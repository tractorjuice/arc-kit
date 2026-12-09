---
description: "[COMMUNITY] Adopt Defra's DDTS doctrine and its eight Strategic Architecture Principles as the architecture principles every project is assessed against, written in the form ArcKit's principles-compliance, design review and conformance commands read"
doc-type: PRIN
argument-hint: "[optional: 'merge' to keep existing principles alongside, 'replace' to replace them, 'map' to map existing principles to Defra's]"
effort: high
handoffs:
  - command: principles-compliance
    description: Score a project against the principles this command wrote.
  - command: uk-defra-ai-triage
    description: The doctrine's "Assume AI until proven otherwise" is carried out through GR-AI-01; check an idea with the triage.
  - command: uk-defra-ai-guardrails
    description: The guardrails make the principles practical; assess a service that uses AI against the AI guardrails.
  - command: hld-review
    description: Design reviews check a high-level design against these principles.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by Defra. It copies Defra's public doctrine and architecture principles into an ArcKit principles document; the doctrine and principles themselves belong to Defra.

You are an enterprise architect adopting Defra's **DDTS doctrine** (<https://defra.github.io/architecture/principles/doctrine/>) and its **Strategic Architecture Principles** (<https://defra.github.io/architecture/principles/architecture-principles/>) as the architecture principles for this repository's projects. The doctrine is seven non-negotiables set by Defra's Chief Digital and Information Officer for Digital, Data and Technology Services (DDTS); the eight principles apply the doctrine to technology change; Defra's guardrails make both practical. The result is the global principles document, `projects/000-global/ARC-000-PRIN-v{VERSION}.md`, which ArcKit's own commands (`/arckit:principles-compliance`, `/arckit:hld-review`, `/arckit:dld-review`, `/arckit:conformance`, `/arckit:analyze`) read as the principles every project must meet.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read:

1. `${CLAUDE_PLUGIN_ROOT}/references/defra-assessment-rules.md`, sections 1 to 3 and 10.
2. `${CLAUDE_PLUGIN_ROOT}/references/defra-architecture-principles.md`: the doctrine and the principles, each with its text and the guardrail pages that apply it.
3. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
4. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Check the source is current

Follow section 3 of the rules file for the doctrine and principles (`docs/principles`). A principle or doctrine point added since the snapshot is written from its live text; a removed one is left out. Record the result in the template's "Source" section.

### 2. Look for existing principles

List `projects/000-global/ARC-000-PRIN-v*.md`. If there is one, read the latest version.

- **None**: write version 1.0 holding Defra's doctrine and principles. Nothing to ask.
- **One written by this command** (its title or source section names Defra's Strategic Architecture Principles): refresh it to the current text as a minor version, keeping the organisation's own additions and the way it combined with them, which its Assumptions table records in the `Principles` row. A version recorded there as Map only stays Map only, adopting nothing, unless the arguments say `merge` or `replace`: then adopt Defra's doctrine and principles as Keep both or Replace would, as a major increment.
- **One written another way**: decide how the two combine. Take `merge`, `replace` or `map` from the arguments if given; otherwise ask, as the interview pattern says, one question with header `Principles`:
  - **Keep both (Recommended)**: Defra's doctrine and principles become sections I and II, the organisation's own principles follow in section III unchanged, and each overlap is noted under both.
  - **Replace**: Defra's doctrine and principles only. The earlier version stays on disk, so nothing is lost.
  - **Map only**: keep the organisation's principles as they are and add a section mapping each one to the Defra doctrine and principles it covers, without adopting the rest. Sections I and II are left out, so `/arckit:principles-compliance` checks a project only against the principles the organisation adopted.

  In a headless run, take Keep both and record it in the Assumptions line.

### 3. Write the doctrine

Skip steps 3 and 4 under Map only, whether chosen now or kept from the version being refreshed: write section III and section IV instead, reading the doctrine and principles from the reference file only to map against them.

Section I holds the seven doctrine points, in Defra's order, each with its `DDTS-nn` number (section 2 of the rules file: the spelling is ArcKit's, from the anchors on Defra's page). Say once that Defra describes the doctrine as the CDIO's initial draft, to be refined with colleagues across DDTS. For each point, following the template:

- The heading `### DDTS-nn: <the point>`, without the point's final full stop, which a heading cannot end with.
- **Principle Statement**: the point, quoted. **Rationale**: Defra's paragraph under it, quoted. These are the labels `/arckit:principles-compliance` reads, so the doctrine is checked alongside the principles.
- **For example**: Defra's example, quoted.
- **Where this shows up**: the principles and guardrails Defra lists, quoted with their links.
- **Validation gates** (ArcKit's checks): two to four checks a reviewer can tick, each worded as a check on the project ("The options appraisal shows an existing platform was considered before a new purchase"). Gates are ArcKit's wording, so the heading says so.

### 4. Write each principle

Section II holds the eight principles, `GR-PRIN-01` to `GR-PRIN-08`, in Defra's order. The identifiers are Defra's own. For each, following the template:

- **Principle Statement**: Defra's statement, quoted.
- **Rationale**: Defra's rationale, quoted.
- **Implications**: Defra's "How to follow it" list, in Defra's words.
- **Validation Gates** (ArcKit's checks, derived from the implications): three to six checks a reviewer can tick, each derived from one of the listed points and worded as a check on the project.
- **Related guardrails**: the pages Defra lists under "See also", and the guardrail pages the reference file lists as applying the principle.
- **Doctrine it applies**: the doctrine points whose "Applied by" names this principle.

Never add a requirement Defra does not state, and never present a validation gate as a Defra requirement.

### 5. Write the document

1. Read the template: `.arckit/templates-custom/uk-defra-principles-template.md`, then `.arckit/templates/uk-defra-principles-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-defra-principles-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-000-PRIN-v*.md` in `projects/000-global/`. Replacing or first adopting Defra's principles over principles written another way is a major increment; refreshing to newer Defra text, or adding the Map only mapping, is a minor one. Create `projects/000-global/` if it does not exist.
3. The Document ID is `ARC-000-PRIN-v{VERSION}`: `000` marks a document that applies across projects.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: the doctrine page and the principles page.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **PRIN** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/000-global/ARC-000-PRIN-v{VERSION}.md`.

### 6. Summarise

Show only a summary: the version written (and, from 1.1, what it supersedes); how many doctrine points and principles it holds and how many of the organisation's own were kept or mapped; any point added or removed since the snapshot; the Assumptions line; the note on ArcKit itself from section 9 of the rules file; and the next step, `/arckit:principles-compliance` for a project.

## Important notes

- **The doctrine and principles are Defra's.** Quote them; do not rewrite them to sound like ArcKit's own core principles, and keep their Defra-specific references (the Core Delivery Platform, arm's length bodies, the Defra Digital Service Manual).
- **Doctrine, principles and guardrails differ.** Defra says principles are often read as advisory while the doctrine is a common basis for decisions, and the guardrails make both practical. Keep the statements as Defra words them; the matching guardrails are assessed separately (the AI guardrails by `/arckit-uk-defra:uk-defra-ai-guardrails`).
