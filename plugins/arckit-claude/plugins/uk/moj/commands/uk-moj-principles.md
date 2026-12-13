---
description: "[COMMUNITY] Adopt the principles in the Ministry of Justice's technical guidance as the architecture principles every project is assessed against: the seven architecture items its Technical Design Authority checks, its development, frontend and interoperability principles, its software engineering guiding principles and its principles of responsible AI, written in the form ArcKit's principles-compliance, design review and conformance commands read"
doc-type: PRIN
argument-hint: "[optional: 'merge' to keep existing principles alongside, 'replace' to replace them, 'map' to map existing principles to the MoJ's]"
effort: high
handoffs:
  - command: principles-compliance
    description: Score a project against the principles this command wrote.
  - command: uk-moj-tda
    description: The architecture principles in section I are the items a TDA submission answers; draft one for a project.
  - command: uk-moj-ai-governance
    description: The principles of responsible AI are the first part of the Engineering AI Governance Framework; assess AI work against all of it.
  - command: hld-review
    description: Design reviews check a high-level design against these principles.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by the Ministry of Justice. It copies the MoJ's public principles into an ArcKit principles document; the principles themselves belong to the MoJ.

You are an enterprise architect adopting the principles in the **Ministry of Justice's technical guidance** (<https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance>) as the architecture principles for this repository's projects. The MoJ publishes several sets: the architecture items its Technical Design Authority checks every proposal against, Development Principles, Frontend Development Principles, interoperability practices, the guiding principles of its software engineering standards, and the principles of responsible AI in its Engineering AI Governance Framework. The result is the global principles document, `projects/000-global/ARC-000-PRIN-v{VERSION}.md`, which ArcKit's own commands (`/arckit:principles-compliance`, `/arckit:hld-review`, `/arckit:dld-review`, `/arckit:conformance`, `/arckit:analyze`) read as the principles every project must meet.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read:

1. `${CLAUDE_PLUGIN_ROOT}/references/moj-assessment-rules.md`, sections 1 to 3, 6 and 10.
2. `${CLAUDE_PLUGIN_ROOT}/references/moj-principles.md`: the development, frontend, interoperability, software engineering and responsible AI principles, with their identifiers.
3. `${CLAUDE_PLUGIN_ROOT}/references/moj-tda-guidance.md`: the Architectural Alignment items, `MOJ-ARCH-01` to `MOJ-ARCH-07`, for section I.
4. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
5. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Check the source is current

Follow section 3 of the rules file for the principles (`source/documentation/principles`), the software engineering standards, the AI governance framework and the TDA guidance (`source/documentation/governance`). A principle added since the snapshot is written from its live text, with the next free ArcKit number; a removed one is left out. Record the result, and any page past its review date, in the template's "Source" section.

### 2. Look for existing principles

List `projects/000-global/ARC-000-PRIN-v*.md`. If there is one, read the latest version.

- **None**: write version 1.0 holding the MoJ's principles.
- **One written by this command** (its title or source section names the Ministry of Justice technical guidance): refresh it to the current text as a minor version, keeping the organisation's own additions, the sets it left out and the way it combined with them, which its Assumptions table records. A version recorded as Map only stays Map only, adopting nothing, unless the arguments say `merge` or `replace`: then adopt the MoJ's principles as Keep both or Replace would, as a major increment.
- **One written another way**: decide how the two combine. Take `merge`, `replace` or `map` from the arguments if given; otherwise ask (step 3).

### 3. Ask what only the organisation can say

Ask whatever is still open in one call of the question tool, as the interview pattern says, at most these two:

- header `Principles` (only when principles written another way exist and the arguments don't settle it):
  - **Keep both (Recommended)**: the MoJ's principles become sections I to VI, the organisation's own principles follow in section VII unchanged, and each overlap is noted under both.
  - **Replace**: the MoJ's principles only. The earlier version stays on disk, so nothing is lost.
  - **Map only**: keep the organisation's principles as they are and add a section mapping each one to the MoJ principles it covers, without adopting the rest. Sections I to VI are left out, so `/arckit:principles-compliance` checks a project only against the principles the organisation adopted.
- header `Leave out` (multi-select, none marked recommended; skip it under Map only, and when refreshing a version that already records its choice): which of the MoJ's sets should this document leave out? Options: the Frontend Development Principles (for an organisation that builds no user interfaces); the Development Principles; the principles of responsible AI; the software engineering guiding principles. The architecture items and the interoperability practices are always adopted, because the TDA asks about the first and every MoJ service that shares data needs the second. The default, an empty selection, adopts every set.

In a headless run, take every default (Keep both; leave nothing out) and record each one in the Assumptions table.

### 4. Write the principles

Skip this step under Map only, whether chosen now or kept from the version being refreshed: write section VII and section VIII instead, reading the principles from the reference files only to map against them.

Write each adopted set in its own section, in the order the template gives, each principle under the heading `### <ID>: <name>`, exactly as the reference files give the ID and the name. Keep the labels **Principle Statement**, **Rationale** and **Implications**, each on its own line with the text on the line after: they are what `/arckit:principles-compliance` reads. Every principle keeps all three labels. Where the MoJ gives no rationale or no implications for a principle, write under the label "The MoJ's guidance gives no rationale beyond the statement." or "The MoJ's guidance lists no implications.", never words of your own: that stated absence is what the PRIN check "Each principle has a unique number, name, rationale, and implications" accepts for this document, because the sections quote the MoJ.

- **Section I, Architecture**: from `moj-tda-guidance.md`. The statement is the item's "What?", the rationale its "Why", the implications its "How?", each in the MoJ's words, and the TCoP points it cites.
- **Sections II and III, Development and Frontend**: the statement is the principle's heading; the rationale is the MoJ's text under it (where it runs past two paragraphs, quote the opening and link the page); the implications are any list it gives, or the stated absence above. Code examples are left out; link the page instead.
- **Section IV, Interoperability**: the six practices from "Interoperability best practice in 2026". The statement is the practice's heading, the rationale its opening paragraph, the implications the points it lists.
- **Section V, Software Engineering**: the five guiding principles. The statement is the MoJ's line after the label.
- **Section VI, Responsible AI**: the seven principles. The statement is the MoJ's text after the label.
- **Validation Gates** (ArcKit's checks): two to four checks a reviewer can tick for each principle, each derived from its text and worded as a check on the project ("The options appraisal shows the MoJ's existing platforms were considered before a new purchase"). Gates are ArcKit's wording, so the heading says so.

Quote; never rewrite a principle to sound like ArcKit's own core principles, and keep the MoJ's specific references (the Cloud Platform, the Modernisation Platform, GOV.UK Frontend, the Justice Digital Security Operations Centre). Never add a requirement the MoJ does not state, and never present a validation gate as an MoJ requirement. Keep each set's own words about how binding it is (section 6 of the rules file): the summary checklist says, for each principle, whether the MoJ makes it something the TDA asks, guidance, not mandatory, or something that must guide all AI initiatives.

The language-specific Ruby and Python principles in the Development Principles are not adopted: they apply only where a service uses that language. Say so under Source and link the page.

### 5. Write the document

1. Read the template: `.arckit/templates-custom/uk-moj-principles-template.md`, then `.arckit/templates/uk-moj-principles-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-moj-principles-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-000-PRIN-v*.md` in `projects/000-global/`. Replacing or first adopting the MoJ's principles over principles written another way, or changing which sets are left out, is a major increment; refreshing to newer MoJ text, or adding the Map only mapping, is a minor one. Create `projects/000-global/` if it does not exist.
3. The Document ID is `ARC-000-PRIN-v{VERSION}`: `000` marks a document that applies across projects.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: each page a set came from. Fill the Licence section with the technical guidance repository's MIT notice, copied whole from the Licence section of `moj-principles.md`, unless the document is Map only.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **PRIN** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/000-global/ARC-000-PRIN-v{VERSION}.md`.

### 6. Summarise

Show only a summary: the version written (and, from 1.1, what it supersedes); how many principles it holds in each set, which sets were left out, and how many of the organisation's own were kept or mapped; any principle added or removed since the snapshot; any page past its review date; the Assumptions table; the note on ArcKit itself from section 9 of the rules file; and the next step, `/arckit:principles-compliance` for a project.

## Important notes

- **The principles are the MoJ's.** Quote them, keep their order, and keep the MoJ's own words about how binding each set is.
- **The numbering is ArcKit's.** The MoJ numbers none of its principles. Say so once, under Source.
- **Principles, items and the framework differ.** The architecture items are what the TDA asks of a proposal; a full TDA draft comes from `/arckit-uk-moj:uk-moj-tda`. The principles of responsible AI open the Engineering AI Governance Framework; the rest of it is assessed by `/arckit-uk-moj:uk-moj-ai-governance`.
