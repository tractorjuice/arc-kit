---
description: "[COMMUNITY] Draft a submission to Defra's Technical Design Authority in Defra's eight-section template, for the team to send: what it needs from the TDA, the problem and the business capabilities affected, why the work comes to the TDA, the options considered, the proposed design, the guardrails met and not met, the risks and the decisions behind it, kept to Defra's five pages"
doc-type: DEFTDA
argument-hint: "<project ID or service> [--need decision|advice|exception] [--meeting YYYY-MM-DD] [--include-sensitive]"
effort: high
keep-coding-instructions: true
handoffs:
  - command: uk-defra-guardrails
    description: Section 6 lists the guardrails the design meets and those it does not; the guardrails assessment holds the evidence.
  - command: uk-defra-exception
    description: An exception to a Must guardrail needs Defra's exception request as well as the submission.
  - command: diagram
    description: Defra asks for a context diagram and a container diagram; the C4 model works well.
  - command: adr
    description: Section 8 links the decisions; Defra asks for a TDA item's decision as a proposed ADR.
  - command: secure
    description: Section 7 links the current threat model.
  - command: dpia
    description: Section 7 gives the DPIA's status where personal data is involved.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by Defra. It drafts a submission; it does not send one, and nothing in it is a TDA outcome. It is AI-assisted output: a suitably experienced person must review and approve it before the team sends it.

You are a technical architect drafting a **submission to Defra's Technical Design Authority (TDA)**, in Defra's own template (<https://defra.github.io/architecture/governance/templates/tda-submission/>). The TDA is "Defra's technical decision-making authority"; it reviews novel and cross-cutting work and exceptions to Must guardrails, and calls itself "a peer review that helps teams get to a good design - not an exam". You check that the work needs the TDA, then draft the submission from the project's documents: short, with every section Defra asks for, and every decision left to the TDA.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read these, in this order:

1. `${CLAUDE_PLUGIN_ROOT}/references/defra-assessment-rules.md`: the rules for evidence, data and internal Defra material, and section 11 on requests sent to Defra's governance. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/defra-architecture-governance.md`: "Which route do I take?", "Technical Design Authority (TDA)", "Solution design authorities (SDAs)", "Architecture decision records", the "TDA submission template", and the business and technology capability maps.
3. `${CLAUDE_PLUGIN_ROOT}/references/defra-architecture-guardrails.md` and `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-guardrails.md`: for section 6.
4. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
5. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

Locate the target `projects/{NNN}-<slug>/` from the ArcKit Project Context or the arguments. If several projects match and the arguments do not settle which, follow section 5 of the interview pattern: list them, ask, and never pick one yourself. Only if no project exists, create one with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<service name>"`. `create-project.sh` is create-only: with no `--name` it exits 1 without returning a path.

### 2. Read the project's evidence

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above. Read whichever of these exist; a missing one is a gap the submission names, not a reason to stop.

- `ARC-{PID}-STKE-*`, `ARC-{PID}-REQ-*`, `ARC-{PID}-SOBC-*` (the problem, outcomes and how success is measured)
- `research/ARC-{PID}-RSCH-*`, `wardley-maps/ARC-{PID}-WARD-*`, `ARC-{PID}-DEFAITRI-*` (options considered)
- `diagrams/ARC-{PID}-DIAG-*`, `vendors/*/ARC-{PID}-HLDR-*` and `vendors/*/ARC-{PID}-DLDR-*` (the design and its diagrams; design reviews: older locations, which version and which vendor's review counts are in section 5 of the rules file)
- `ARC-{PID}-DEFGR-*`, `ARC-{PID}-DEFAIGR-*`, `ARC-{PID}-DEFAIAG-*` (guardrails), `exceptions/ARC-{PID}-DEFEXC-*` (exception requests)
- `ARC-{PID}-RISK-*`, `ARC-{PID}-SECD-*` and any threat model, `ARC-{PID}-DPIA-*`
- `decisions/ARC-{PID}-ADR-*`, `ARC-{PID}-PLAN-*` (phase), `ARC-{PID}-DEFTDA-*` (an earlier submission, which this one updates)
- documents under the project's `external/` folder, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 3. Check the route

Answer Defra's five questions from "Which route do I take?" against the documents, in order, citing the evidence for each answer:

1. Does it change strategy or a strategic platform? (Technology Governance Board, normally after the TDA)
2. Do you need an exception to a **Must** guardrail? (TDA)
3. Is it novel or cross-cutting? (TDA: novel for Defra, or affecting services beyond its own)
4. Do you depart from a **Should** guardrail or strategic capability? (solution design authority)
5. Is it a phase gate or significant change? (solution design authority)

The first "yes" gives the route. Section 3 of the submission ("Why the TDA?") records the reasons that apply, in Defra's words: novel, cross-cutting, exception to a Must guardrail, technology capability gap, escalated by SDA. A new use of generative AI, or AI in decisions, is novel under GR-AI-06.

If the route is the solution design authority or self-assurance, say so plainly in the summary and in section 3, and draft the submission anyway: the team may still want the TDA's advice, and Defra says to ask when unsure.

### 4. Ask what only the team can say

Prefill from the arguments and the documents first. Then ask whatever is still open in one call of the question tool, as the interview pattern says, at most these three:

- header `Need`: what does the team need from the TDA? Options: **what the documents point to (Recommended)**, naming it (an exception where a Must guardrail is not met; a decision for novel or cross-cutting work); a decision; advice; an exception. `--need` settles it.
- header `Phase`: which phase is the work in? Options: **the phase the documents point to (Recommended)**, naming it; discovery; alpha; beta; live. If the documents point to none, the recommended option is alpha.
- header `SDA`: has the solution design authority been consulted? Options: **Not yet: record it as pending (Recommended)**; yes.

In a headless run, take every default and record each one in the Assumptions line.

### 5. Check the source is current

Follow section 3 of the rules file for the governance pages (`docs/governance`), all guardrails (`docs/guardrails`) and the capability maps (`capabilities` and `docs/handrail`), and fill the template's "Source currency" table. If Defra's TDA submission template has changed, use the live template.

### 6. Draft the submission

Fill Defra's template from the reference file, heading for heading and field for field. Section 11 of the rules file applies throughout: Defra asks for no more than five pages, so keep sections 1 to 8 to about 2,000 words, and link to the project's documents for the detail rather than copying it.

- **Header table**: team or programme; presenters (roles); delivery partner, if any; phase; SDA consulted ("Yes / No - name", with the name pending); what the team needs from the TDA.
- **1. Summary**: two or three sentences: what the team is doing, why, and what it needs.
- **2. Problem and outcomes**: the user and business need; the business capabilities affected, by Defra's identifier and name from the capability map (for example "BC06 Enforce compliance"), citing why each applies; how success will be measured, from the documents.
- **3. Why the TDA?**: the reasons from step 3, in Defra's words, with the evidence.
- **4. Options considered**: each option and why it does or does not fit, from the documents, including doing nothing or reusing something Defra already has. Defra asks for "the strategic options from the technology capability catalogue": the catalogue is on Defra's SharePoint, so name the technology capabilities the work needs, at level 2 from the capability map, and record the strategic options as `[PENDING: confirm the strategic options with Strategic Architecture]`.
- **5. Proposed design**: a context diagram and a container diagram (the C4 model works well), the key integrations and data flows, and the technology capabilities used at level 2. Link the project's diagrams by Document ID; where there are none, draw a context diagram in Mermaid from the requirements, mark it a draft, and point to `/arckit:diagram`.
- **6. Guardrails**: one row per guardrail the work does not meet, those it partly meets, every Must, and any the work turns on, with "Met?" as Yes, No or Partly from the assessments, and the notes citing the assessment. A guardrail the assessments did not evidence is written "Not evidenced" rather than guessed. Name each exception request drafted.
- **7. Risks**: the main risks, including security (a link to the current threat model, with its date) and data protection (the DPIA's status).
- **8. Decisions and ADRs**: each relevant ADR by Document ID and title, and its status. Defra asks for a TDA item's decision as an ADR with status **Proposed**; where none exists, say so and point to `/arckit:adr`.

Then fill the template's "Before you send it" checklist against "Technical Design Authority (TDA): What good looks like in a submission", and its "After the meeting" table, with every outcome left pending.

### 7. Write the document

1. Read the template: `.arckit/templates-custom/uk-defra-tda-template.md`, then `.arckit/templates/uk-defra-tda-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-defra-tda-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-DEFTDA-v*.md` in the project directory. A major increment is due when the team comes back to the TDA with a new question, or after an outcome of "Not endorsed"; a minor one when the same submission is revised before it is sent.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> DEFTDA {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: the TDA page, the template page and each guardrail page cited.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **DEFTDA** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-DEFTDA-v{VERSION}.md`.

### 8. Summarise

Show only a summary: the version written; the route from Defra's five questions, and whether the work needs the TDA; what the team is asking for; the guardrails not met, and any exception request still to draft; the word count of sections 1 to 8; every `[PENDING: ...]` item and who can confirm it; the Assumptions line; how to send it (Defra's TDA page: at least 5 working days before the meeting, by email with the ADRs and diagrams, as "Architecture decision records: Raise a decision for review" describes; `--meeting` gives the date to count back from); the note on ArcKit itself from section 9 of the rules file; and the next commands to run.

## Important notes

- **Come early.** Defra says the best time is "the end of discovery or early alpha, when changing direction is cheap", and that a team can come more than once. Say so if the work is later than that.
- **Talk to an architect first.** Defra's first step is "an informal conversation with an architect to shape the submission". The summary says so.
- **Never write an outcome.** Endorsed, endorsed with conditions, not endorsed or escalated is the TDA's call, recorded in its register. The submission leaves it pending.
