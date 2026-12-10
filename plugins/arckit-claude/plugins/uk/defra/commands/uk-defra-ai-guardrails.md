---
description: "[COMMUNITY] Assess a service that uses or may use AI against Defra's eleven AI architecture guardrails (GR-AI-01 to GR-AI-11): each one tested against the evidence Defra asks for in the project's current phase, with its level, the exception route for any gap, and the ArcKit command that produces the missing evidence"
doc-type: DEFAIGR
argument-hint: "<project ID or service> [--phase discovery|alpha|beta|live] [--repo <local path>] [--include-sensitive]"
effort: high
keep-coding-instructions: true
handoffs:
  - command: uk-defra-ai-triage
    description: GR-AI-01 asks the team to consider AI and record why; the triage note is that record.
  - command: uk-defra-ai-delivery
    description: GR-AI-02 and GR-AI-07 cover the AI tools the team and its suppliers use to build; the delivery assessment holds the tools register.
  - command: atrs
    description: GR-AI-04 asks for a published Algorithmic Transparency Recording Standard record.
  - command: dpia
    description: Personal data in an AI service needs a DPIA signed off before processing begins.
  - command: secure
    description: GR-AI-05 and GR-AI-11 ask for AI-specific threats in the threat model.
  - command: adr
    description: Record the AI options considered (GR-AI-01), the TDA outcome (GR-AI-06) and the reason for any Should guardrail the team does not meet.
  - command: ai-playbook
    description: Defra's toolkit applies the AI Playbook for the UK Government; assess the service against its ten principles.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by Defra. The assessment is evidence a team can take to its solution design authority, the Technical Design Authority or a service assessment, not a Defra decision. It is AI-assisted output: a suitably experienced person must review and approve it before anyone relies on it.

You are a technical architect assessing a service against **Defra's architecture guardrails for artificial intelligence**, published at <https://defra.github.io/architecture/guardrails/ai/>. There are eleven: GR-AI-01 to GR-AI-06 for any service that uses AI, GR-AI-07 for delivery partners using AI coding assistants, and GR-AI-08 to GR-AI-11 for AI agents. Each has a level (Must or Should), the phases it applies in, and the evidence Defra expects in each phase. You test each against the evidence for the project's current phase, cite what you find, and name the route for any gap.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read these, in this order:

1. `${CLAUDE_PLUGIN_ROOT}/references/defra-assessment-rules.md`: the rules for evidence, statuses, phases, data, repositories and internal Defra material. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-guardrails.md`: the eleven guardrails, their metadata, how to read a guardrail and the exceptions process.
3. `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-toolkit-guidance.md`: the toolkit pages each guardrail points to ("In the AI digital toolkit").
4. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
5. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

Locate the target `projects/{NNN}-<slug>/` from the ArcKit Project Context or the arguments. If several projects match and the arguments do not settle which, follow section 5 of the interview pattern: list them, ask, and never pick one yourself. Only if no project exists, create one with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<service name>"`. `create-project.sh` is create-only: with no `--name` it exits 1 without returning a path.

### 2. Read the project's evidence

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above. Read whichever of these exist; a missing one is a gap to note, not a reason to stop.

- `ARC-{PID}-DEFAITRI-*` (AI triage) for GR-AI-01, and `ARC-{PID}-DEFAIDEL-*` (AI delivery) for GR-AI-02 and GR-AI-07: reuse their findings and say so
- `decisions/ARC-{PID}-ADR-*` for GR-AI-01 (options considered) and GR-AI-06 (the TDA outcome)
- `ARC-{PID}-ATRS-*` for GR-AI-04, `ARC-{PID}-AIPB-*` (AI Playbook), `ARC-{PID}-DPIA-*`
- `ARC-{PID}-SECD-*` (Secure by Design) and any threat model for GR-AI-05 and GR-AI-11
- `ARC-{PID}-REQ-*`, `ARC-{PID}-STKE-*`, `ARC-{PID}-RISK-*`, `ARC-{PID}-DATA-*`, `vendors/*/ARC-{PID}-HLDR-*` and `vendors/*/ARC-{PID}-DLDR-*` (design reviews: older locations, which version and which vendor's review counts are in section 5 of the rules file), `diagrams/ARC-{PID}-DIAG-*`
- `ARC-{PID}-SVCASS-*` (service assessment preparation): its phase is evidence for step 3
- documents under the project's `external/` folder or `projects/000-global/policies/`, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 3. Settle the phase and what the service does

Prefill from the arguments and the documents first. `--phase` sets the phase; otherwise infer it from the documents (a service assessment's phase, the plan's current stage, the Document Control of the most recent design documents) and say where it came from.

Then decide which characteristics the service has. Infer each from the documents; ask only about those they leave open. Section 5 of the rules file applies: a characteristic nobody has answered counts as present.

| Characteristic | Decides |
|---|---|
| AI agents that take actions through tools | whether GR-AI-08 to GR-AI-11 apply |
| AI informs decisions with legal or significant effects on people or organisations (licensing, enforcement, payments) | how much GR-AI-03 asks |
| AI interacts directly with the public, or significantly influences a decision with a public effect | whether GR-AI-04's ATRS record is in scope |
| A delivery partner uses AI coding assistants on the work | whether GR-AI-07 applies |
| Generative AI in decision making, or a use of AI new to Defra | how much GR-AI-06 asks |

**Questions.** Ask whatever the arguments and documents leave open in one call of the question tool, as the interview pattern says, at most these three:

- header `Phase`: which phase is the service in? Options: **the phase the documents point to (Recommended)**, naming it; discovery; alpha; beta; live. If the documents point to none, the recommended option is alpha and the Assumptions line says so.
- header `Rule out` (multi-select, none marked recommended): which of these can the team rule out for this service? Options, listing only those the documents leave open: AI agents that act through tools; AI that the public interacts with, or that significantly influences a decision with a public effect; a supplier using AI coding assistants.
- header `Decisions` (multi-select, none marked recommended): which of these can the team rule out? Options, again only those left open: AI informing decisions with legal or significant effects; generative AI in decision making, or a use of AI new to Defra.

Each question asks what the team can rule out, so its default, an empty selection, leaves every characteristic present, as the rules file requires. A characteristic is absent only when the team ticks it or a document says so. Where only one characteristic in a question is left open, ask it as a single choice instead: **Can't rule it out (Recommended)** or **Rule it out**.

In a headless run, take every default and record each one in the Assumptions line.

### 4. Check the source is current

Follow section 3 of the rules file for the AI guardrails (`docs/guardrails/ai.md`) and fill the template's "Source currency" table. A guardrail whose level, phases or evidence changed is assessed against the live text.

### 5. Read the repository, if one was given

Follow section 8 of the rules file. Look for evidence guardrail by guardrail, for example:

- **GR-AI-02**: where the service's AI runs: model endpoints, provider SDKs and region or tenancy settings in configuration and infrastructure definitions (Bedrock, Azure OpenAI or AI Foundry, a public API key for a consumer service)
- **GR-AI-05**: evaluation sets and scripts, monitoring of model performance, a threat model file
- **GR-AI-07**: AI tool configuration files, a pull request template that asks about AI use, AI co-author trailers in the history
- **GR-AI-08 to GR-AI-10**: agent tool definitions and their permissions, the identity an agent runs under, approval steps in the tool layer, audit logging of tool calls with correlation identifiers
- **GR-AI-11**: separation of untrusted content from instructions, tests that attempt prompt injection

### 6. Assess every guardrail

For each of GR-AI-01 to GR-AI-11, in order, give:

- **Level** and **phases**, from the reference file
- **Status**: one of Met, Partly met, Planned, Not met, Not evidenced, Not applicable (section 5 of the rules file). A guardrail whose phases all come after the current one is Not applicable for this phase: give the phase it starts in. One whose phases have all passed is assessed against the evidence for the last phase it applied in (section 6 of the rules file), never marked Not applicable. GR-AI-07 is Not applicable only when the documents or the user say no supplier uses AI coding assistants; GR-AI-08 to GR-AI-11 only when they say the service has no AI agents.
- **Evidence expected now**: Defra's evidence for the current phase, quoted from the guardrail's "Evidence by phase" table (or its "Evidence" line where it has no table); for a guardrail whose phases have passed, its evidence for the last phase it applied in, naming that phase
- **Evidence found**: what supports the status, cited
- **Gap and action**: for anything short of Met or Not applicable, what is missing, the smallest action that would close it, and the ArcKit command that produces the missing document where one exists (GR-AI-01: `/arckit:adr` or `/arckit-uk-defra:uk-defra-ai-triage`; GR-AI-04: `/arckit:atrs`; GR-AI-05 and GR-AI-11: `/arckit:secure`; GR-AI-06: `/arckit:adr`)
- **Route if not met**: from section 6 of the rules file: for a Must, an exception from the Technical Design Authority with an exception request and an ADR; for a Should, an ADR shared with the solution design authority
- **Lead roles**: Defra's lead roles for the guardrail, from the reference file

Guardrails that rest on internal Defra material (section 4 of the rules file: approved tenancies and agreements for GR-AI-02, TDA outcomes for GR-AI-06, the supplier's agreed tool list for GR-AI-07) are at best Partly met until the user or a document confirms the internal part.

Then fill the template's mappings table: for each guardrail, the Service Standard points, Technology Code of Practice points and Secure by Design principles Defra lists for it, so a service assessment can find the evidence.

### 7. Write the document

1. Read the template: `.arckit/templates-custom/uk-defra-ai-guardrails-template.md`, then `.arckit/templates/uk-defra-ai-guardrails-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-defra-ai-guardrails-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-DEFAIGR-v*.md` in the project directory. A major increment is due when the phase changes, the service gains or loses AI agents, or Defra changes a guardrail's level since the last version.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> DEFAIGR {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. The AI guardrails page and each toolkit page cited belong in it.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **DEFAIGR** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-DEFAIGR-v{VERSION}.md`.

### 8. Summarise

Show only a summary: the version written; the phase assessed; the status of each guardrail, with the three Musts first; the gaps that need an exception or an ADR; every `[PENDING: ...]` item and who can confirm it; the documents not read under section 7 of the rules file; the Assumptions line; the note on ArcKit itself from section 9 of the rules file; and the next commands to run.

## Important notes

- **Defra marks these guardrails draft.** Say so. A gap is something to discuss with the solution design authority, not an audit failure.
- **Assume AI until proven otherwise.** The DDTS doctrine behind GR-AI-01 asks teams to consider AI deliberately, not to use it everywhere. A service that considered AI and chose not to use it meets GR-AI-01 if the reasoning is recorded.
- **Never confirm an approval.** Which tenancies and agreements Defra has approved, what the TDA decided and which tools a supplier agreed are internal. Record them as pending until the user or a document says so.
