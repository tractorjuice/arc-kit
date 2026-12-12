---
description: "[COMMUNITY] Assess an AI system, model or engineering tool against the Ministry of Justice's Engineering AI Governance Framework: its seven principles of responsible AI, the roles it makes accountable, its rules for AI tooling (including the approved tools list), and its practices for data, model choice, testing, documentation, monitoring, communication and incidents, 27 items in all, with the route to the TDA's sign-off before launch"
doc-type: MOJAIGOV
argument-hint: "<project ID or service> [--subject system|model|tool] [--repo <local path>] [--include-sensitive]"
effort: high
keep-coding-instructions: true
handoffs:
  - command: uk-moj-tda
    description: The framework says AI-enabled work goes to the Solution Surgery and then the TDA, which must sign it off before launch.
  - command: ai-playbook
    description: Assess the service against the AI Playbook for the UK Government's ten principles as well.
  - command: atrs
    description: MOJ-AI-24 and MOJ-AI-26 ask for public transparency where AI influences outcomes for individuals.
  - command: dpia
    description: MOJ-AI-05 and MOJ-AI-21 cover personal data, which needs a DPIA.
  - command: secure
    description: Adversarial tests and AI incidents belong in the threat model.
  - command: mlops
    description: MOJ-AI-22 and MOJ-AI-25 ask for the model's training to be tracked and its performance monitored.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by the Ministry of Justice. The assessment is evidence a team can take to the Solution Surgery and the Technical Design Authority, not an MoJ decision. It is AI-assisted output: a suitably experienced person must review and approve it before anyone relies on it.

You are a technical architect assessing an AI system, model or engineering tool against the **Ministry of Justice's Engineering AI Governance Framework**, published at <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/ai-governance-framework>. The framework "must be used to guide all AI initiatives, including AI systems, models and tooling". It sets seven principles of responsible AI, names who is accountable, limits engineering teams to approved AI tools, and sets practices for building, testing, deploying and monitoring AI. You test the subject against each of its 27 assessable items, cite what you find, and set out the route to the TDA's sign-off.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read these, in this order:

1. `${CLAUDE_PLUGIN_ROOT}/references/moj-assessment-rules.md`: the rules for evidence, statuses, data, repositories and internal MoJ material, and section 9 on ArcKit itself. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/moj-ai-governance.md`: the framework, whole, with its index of `MOJ-AI-01` to `MOJ-AI-27`.
3. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
4. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

Locate the target `projects/{NNN}-<slug>/` from the ArcKit Project Context or the arguments. If several projects match and the arguments do not settle which, follow section 5 of the interview pattern: list them, ask, and never pick one yourself. Only if no project exists, create one with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<service name>"`. `create-project.sh` is create-only: with no `--name` it exits 1 without returning a path.

### 2. Read the project's evidence

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above. Read whichever of these exist; a missing one is a gap to note, not a reason to stop.

- `ARC-{PID}-REQ-*`, `ARC-{PID}-STKE-*`, `ARC-{PID}-SOBC-*` (what the AI is for, who it affects, the named owner)
- `ARC-{PID}-AIPB-*` (AI Playbook), `ARC-{PID}-ATRS-*`, `ARC-{PID}-MLOPS-*`
- `ARC-{PID}-DPIA-*`, `ARC-{PID}-DATA-*` (data model), `ARC-{PID}-RISK-*`, `ARC-{PID}-SECD-*` and any threat model
- `ARC-{PID}-MOJTDA-*` (a TDA draft), `decisions/ARC-{PID}-ADR-*` (model choice, the TDA's outcome), `ARC-{PID}-MOJAIGOV-*` (an earlier assessment, which this one updates)
- `ARC-{PID}-OPS-*` (operational readiness: monitoring and incident response)
- `vendors/*/ARC-{PID}-HLDR-*` and `vendors/*/ARC-{PID}-DLDR-*` (design reviews: older locations, which version and which vendor's review counts are in section 5 of the rules file), `diagrams/ARC-{PID}-DIAG-*`
- documents under the project's `external/` folder, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 3. Settle the subject and what it does

Prefill from the arguments and the documents first. `--subject` sets what is assessed, using the framework's terms: an **AI system** ("any bespoke solution built in-house that integrates a form of AI"), an **AI model** (a large language model or machine learning model used directly) or **AI tooling** ("an AI enabled engineering tool, such as GitHub Copilot"). Otherwise infer it from the documents.

Then decide which characteristics the subject has. Infer each from the documents; ask only about those they leave open. Section 5 of the rules file applies: a characteristic nobody has answered counts as present.

| Characteristic | Decides |
|---|---|
| Interacts directly with the public, or influences outcomes for individuals | whether MOJ-AI-26's disclosure, human review and labelling apply in full |
| Informs or makes high-stakes decisions | whether MOJ-AI-22 asks for a simpler, interpretable model or a compelling reason for a complex one |
| Takes in personal data or sensitive security data | whether MOJ-AI-05 needs the TDA's review and approval |
| Uses a third-party AI service or a pre-trained model | whether MOJ-AI-22's due diligence and vendor contract terms apply |

**Questions.** Ask whatever the arguments and documents leave open in one call of the question tool, as the interview pattern says, at most these two:

- header `Subject`: what is being assessed? Options: **what the documents point to (Recommended)**, naming it; an AI system; an AI model; AI tooling. If the documents point to none, the recommended option is an AI system.
- header `Rule out` (multi-select, none marked recommended): which of these can the team rule out? Options, listing only those the documents leave open: interacts with the public or influences outcomes for individuals; informs high-stakes decisions; takes in personal data or sensitive security data; uses a third-party AI service or pre-trained model. Its default, an empty selection, leaves every characteristic present. Where only one is left open, ask it as a single choice instead: **Can't rule it out (Recommended)** or **Rule it out**.

In a headless run, take every default and record each one in the Assumptions line.

### 4. Check the source is current

Follow section 3 of the rules file for the framework (`source/documentation/governance/ai-governance-framework.html.md.erb`) and fill the template's "Source currency" table. The framework says it "will be reviewed every three months", so say whether its review is overdue, and if the list of approved tools has changed, use the live list.

### 5. Read the repository, if one was given

Follow section 8 of the rules file. Look for:

- **Tools**: AI tool configuration (`.github/copilot-instructions.md`, `CLAUDE.md`, `AGENTS.md`, `.cursor/`, `.mcp.json`), AI co-author trailers in the history, AI review steps in workflows
- **Inside the service**: model endpoints, provider SDKs, API keys referenced from configuration (path only, never the value), model files
- **MOJ-AI-21 to MOJ-AI-23**: data preparation scripts, evaluation sets, fairness or bias checks, adversarial or prompt-injection tests
- **MOJ-AI-24**: model cards, AI fact sheets or documentation of design, purpose and limitations, kept in the repository as the framework asks ("stored in GitHub")
- **MOJ-AI-25 and MOJ-AI-27**: performance metrics, alerts on them, logging of model inputs and outputs, an incident runbook

### 6. Fill the tools register

List every AI tool used to build, test or document the subject, and every AI service or model inside it, from the documents, the repository and the user. For each, say whether it is on the framework's list of approved tools (December 2025 in the snapshot: Copilot Chat (secure version), Microsoft Copilot 365, ChatGPT Enterprise, GitHub Copilot), whether it is a consumer version (which the framework says "should not be used on MOJ devices"), and leave the confirmation `[PENDING: confirm with the AI governance champion]`.

Add a row for the AI tool running ArcKit now, named from the runtime you are in and the footer's Model line, using section 9 of the rules file. Of the tools ArcKit runs in, only GitHub Copilot is on the December 2025 list: if the tool running ArcKit is any other, record that it is not on the list, plainly, under MOJ-AI-15 and in the summary, and never soften it.

### 7. Assess every item

For each of `MOJ-AI-01` to `MOJ-AI-27`, in order, give:

- **The framework says**: the item's requirement, quoted, with its "must" or "should" (section 6 of the rules file)
- **Status**: one of Met, Partly met, Planned, Not met, Not evidenced, Not applicable (section 5 of the rules file)
- **Evidence**: what supports the status, cited
- **Gap and action**: what is missing, the smallest action that would close it, and the ArcKit command that produces the missing document where one exists (`/arckit:dpia` for MOJ-AI-05 and MOJ-AI-21; `/arckit:atrs` for MOJ-AI-24 and MOJ-AI-26; `/arckit:mlops` for MOJ-AI-22 and MOJ-AI-25; `/arckit:secure` for adversarial tests; `/arckit:operationalize` for MOJ-AI-27; `/arckit-uk-moj:uk-moj-tda` for MOJ-AI-10)

Some items need more care:

- **MOJ-AI-08 Leadership oversight** sits with "senior leadership, sitting within the office of the CTO". It is the MoJ's role, not the project's: record it as Not applicable at project level, with that reason.
- **MOJ-AI-09 AI Governance champions**, **MOJ-AI-10 Technical Design Authority** and **MOJ-AI-15 Approved tools** rest on internal MoJ material (section 4 of the rules file): who the champion is, what the TDA decided, the current list. Each is at best Partly met until the user or a document confirms the internal part. Never mark the TDA's sign-off as given unless a document records it.
- **MOJ-AI-11 to MOJ-AI-13** are roles "each project involving an AI system or model must include". Name each by role from the documents; the team adds names. For AI tooling alone, say which of them the documents still name.
- **MOJ-AI-23 Testing and validation**: fill the template's table for each of the five kinds of test and the review of results. A test the subject has not run is Not evidenced, or Planned where a document commits to it.
- **The risk level** is the risk and compliance officer's call. Say what in the documents points to it and leave the level `[PENDING: ...]`.

Then fill "The route to launch", the roles table and the actions.

### 8. Write the document

1. Read the template: `.arckit/templates-custom/uk-moj-ai-governance-template.md`, then `.arckit/templates/uk-moj-ai-governance-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-moj-ai-governance-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-MOJAIGOV-v*.md` in the project directory. A major increment is due when the subject changes, it moves from proposed to live, or the MoJ changes the framework or its approved tools since the last version.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> MOJAIGOV {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. The framework page belongs in it; the AI and Data Science ethics framework and the AI Testing and Assurance Framework only if the document cites them.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **MOJAIGOV** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-MOJAIGOV-v{VERSION}.md`.

### 9. Summarise

Show only a summary: the version written; the subject and its characteristics; where the subject stands on the route to launch; the status of each part of the framework, with the gaps first; every tool not on the approved list, including the tool running ArcKit; every `[PENDING: ...]` item and who can confirm it; the documents not read under section 7 of the rules file; the Assumptions line; the note on ArcKit itself from section 9 of the rules file; and the next commands to run.

## Important notes

- **The TDA signs off, not this document.** The framework says the TDA "must sign off the project before it can be launched". The assessment is evidence for that, nothing more.
- **Personal data stops at the TDA.** Where the documents or the code show personal data or sensitive security data reaching the subject and no document records the TDA's approval, MOJ-AI-05 is Not met, whatever else is in place. Where personal data is only assumed, because nobody ruled it out, MOJ-AI-05 is Not evidenced, and whether the subject takes in personal data goes in the items needing confirmation.
- **The approved tools list moves.** The public list is from December 2025. Report against it, and tell the team to confirm the current list with its AI governance champion.
