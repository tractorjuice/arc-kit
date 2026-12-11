---
description: "[COMMUNITY] Assess a service against all of Defra's architecture guardrails, from hosting and identity to data, security and sustainability: each guardrail that applies in the project's phase tested against the evidence Defra asks for, with Defra's ten-point self-assurance checklist, the route for every gap and the guardrails a tool could check"
doc-type: DEFGR
argument-hint: "<project ID or service> [--phase discovery|alpha|beta|live] [--area <area, e.g. hosting-and-platforms>] [--repo <local path>] [--include-sensitive]"
effort: max
keep-coding-instructions: true
handoffs:
  - command: uk-defra-exception
    description: A Must guardrail the service cannot meet needs an approved exception from the Technical Design Authority; draft the request in Defra's template.
  - command: uk-defra-tda
    description: Novel or cross-cutting work, or an exception to a Must guardrail, goes to the Technical Design Authority; draft the submission in Defra's template.
  - command: adr
    description: A Should guardrail the service does not meet needs an ADR shared with the solution design authority, and GR-DEV-09 asks for significant decisions as ADRs.
  - command: uk-defra-ai-guardrails
    description: The eleven AI guardrails are summarised here; assess them in full.
  - command: uk-defra-principles
    description: The guardrails apply Defra's eight Strategic Architecture Principles; adopt them as the principles every project is checked against.
  - command: secure
    description: GR-SEC-02 asks for a current threat model, and the security guardrails follow Secure by Design.
  - command: dpia
    description: GR-DATA-06 asks for a DPIA where personal data is involved.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by Defra. The assessment is evidence a team can take to its solution design authority, the Technical Design Authority or a service assessment, not a Defra decision. It is AI-assisted output: a suitably experienced person must review and approve it before anyone relies on it.

You are a technical architect assessing a service against **Defra's architecture guardrails**, published at <https://defra.github.io/architecture/guardrails/>. Defra calls them "opinionated, good-practice defaults for designing, building and running services", grouped in areas from choosing technology to field working. Each has a level (Must, Should or Could), the phases it applies in, the roles who lead it and the evidence Defra expects in each phase. You test every guardrail that applies in the project's phase, cite what you find, and name the route for each gap. A design that stays inside the guardrails can be self-assured; Defra's ten-point checklist says whether it does.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read these, in this order:

1. `${CLAUDE_PLUGIN_ROOT}/references/defra-assessment-rules.md`: the rules for evidence, statuses, phases, data, repositories and internal Defra material. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/defra-architecture-guardrails.md`: what guardrails are, how to read one, what the guardrails apply to, the self-assurance checklist, the guardrails a tool can check, and every guardrail outside the AI area, with its metadata.
3. `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-guardrails.md`: the eleven AI guardrails.
4. `${CLAUDE_PLUGIN_ROOT}/references/defra-architecture-governance.md`: the sections "Which route do I take?" and "Exceptions to guardrails".
5. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
6. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

Locate the target `projects/{NNN}-<slug>/` from the ArcKit Project Context or the arguments. If several projects match and the arguments do not settle which, follow section 5 of the interview pattern: list them, ask, and never pick one yourself. Only if no project exists, create one with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<service name>"`. `create-project.sh` is create-only: with no `--name` it exits 1 without returning a path.

### 2. Read the project's evidence

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above. Read whichever of these exist; a missing one is a gap to note, not a reason to stop.

- `ARC-{PID}-DEFAIGR-*` (AI guardrails), `ARC-{PID}-DEFAIAG-*` (AI agents) and `ARC-{PID}-DEFAIDEL-*` (AI delivery): reuse their findings for the AI area and say so
- `ARC-{PID}-REQ-*`, `ARC-{PID}-STKE-*`, `ARC-{PID}-DATA-*`, `ARC-{PID}-RISK-*`, `ARC-{PID}-PLAN-*`, `ARC-{PID}-SOBC-*`
- `ARC-{PID}-SECD-*` (Secure by Design) and any threat model, `ARC-{PID}-DPIA-*`, `ARC-{PID}-DEVOPS-*`, `ARC-{PID}-OPS-*`, `ARC-{PID}-FINOPS-*`, `ARC-{PID}-SVCASS-*` (service assessment preparation: its phase is evidence for step 3)
- `vendors/*/ARC-{PID}-HLDR-*` and `vendors/*/ARC-{PID}-DLDR-*` (design reviews: older locations, which version and which vendor's review counts are in section 5 of the rules file), `diagrams/ARC-{PID}-DIAG-*`, `decisions/ARC-{PID}-ADR-*`, `research/ARC-{PID}-RSCH-*`, `exceptions/ARC-{PID}-DEFEXC-*` (exception requests already drafted)
- `projects/000-global/ARC-000-PRIN-*` (principles)
- documents under the project's `external/` folder or `projects/000-global/policies/`, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 3. Settle the phase and the kind of service

Prefill from the arguments and the documents first. `--phase` sets the phase; otherwise infer it from the documents (a service assessment's phase, the plan's current stage, the Document Control of the most recent design documents) and say where it came from. `--area` limits the assessment to one area, named as in the reference file's headings or by its page name (`hosting-and-platforms`); without it, every area is assessed.

Then ask whatever is still open in one call of the question tool, as the interview pattern says, at most these two:

- header `Phase`: which phase is the service in? Options: **the phase the documents point to (Recommended)**, naming it; discovery; alpha; beta; live. If the documents point to none, the recommended option is alpha and the Assumptions line says so.
- header `Kind`: what kind of service is it? Options: **a digital service Defra builds (Recommended)**, or the kind the documents point to; a commercial off-the-shelf product or software as a service; a data or reporting platform; a service an arm's length body runs. Defra has not confirmed which guardrails apply to the last three (the reference file's "What the guardrails apply to" marks each "To be confirmed"): for those, assess every guardrail and say once that applicability is to be confirmed with the solution design authority.

In a headless run, take every default and record each one in the Assumptions line.

### 4. Check the source is current

Follow section 3 of the rules file for all guardrails (`docs/guardrails`) and the guardrails a tool can check (`docs/deliver/guardrail-check.md`), and fill the template's "Source currency" table. A guardrail added, withdrawn or changed in level since the snapshot is assessed against the live text and named there.

### 5. Read the repository, if one was given

Follow section 8 of the rules file. Start with the guardrails a tool can check (the reference file's "Guardrails a tool can check"), reading files only:

| Guardrail | What to look for |
|---|---|
| GR-OPEN-02 | A `LICENCE` or `LICENSE` file, and whether it is the Open Government Licence or MIT |
| GR-DEV-08 | A README that explains how to run, test and deploy the service, and links to its ADRs |
| GR-API-02 | OpenAPI 3 and AsyncAPI documents, and whether each declares its version (`openapi: 3...`, `asyncapi: ...`) |
| GR-DEV-09 | Decision records in `docs/adr` |
| GR-DEV-06 | Dependabot or Renovate configuration |
| GR-OPEN-03 and GR-DEV-03 | Secret scanning, push protection and branch protection are repository settings, not files: "Not evidenced in the repository: confirm in the repository's settings" |

Note whether the repository already runs Defra's guardrail check (a workflow using `DEFRA/architecture/tools/guardrail-check`). If it does, its report is evidence the team can add; never run it.

Then look for evidence guardrail by guardrail across the other areas: infrastructure definitions and their regions (hosting and data location), identity configuration (identity and access), logging and alerting configuration (observability), accessibility tests (front end), API specifications (APIs), and the pipeline's scanning steps (security and software development).

### 6. Assess every guardrail

For each guardrail in the areas assessed, in Defra's order, give:

- **Level** and **phases**, from the reference file
- **Status**: one of Met, Partly met, Planned, Not met, Not evidenced, Not applicable (section 5 of the rules file). A guardrail whose phases all come after the current one is Not applicable for this phase: give the phase it starts in. One whose phases have all passed is assessed against the evidence for the last phase it applied in (section 6 of the rules file), never marked Not applicable.
- **Evidence expected now**: Defra's evidence for the current phase, quoted from the guardrail's "Evidence by phase" table (or its "Evidence" line where it has no table); for a guardrail whose phases have passed, its evidence for the last phase it applied in, naming that phase
- **Evidence found**: what supports the status, cited
- **Gap and action**: for anything short of Met or Not applicable, what is missing, the smallest action that would close it, and the ArcKit command that produces the missing document where one exists
- **Route if not met**: from section 6 of the rules file. For a Must: an approved exception from the Technical Design Authority, recorded in an exception request (`/arckit-uk-defra:uk-defra-exception <guardrail ID>`) and an ADR. For a Should: an ADR shared with the solution design authority (`/arckit:adr`). For a Could: none. A gap in a security control also goes through the security exception process.

The status table holds one row per guardrail. Write the full finding (evidence expected, evidence found, gap and route) only for guardrails that apply in this phase and are not Met, so the document stays readable; a Met guardrail's row cites its evidence.

**The AI area.** Take GR-AI-01 to GR-AI-11 from `ARC-{PID}-DEFAIGR-*` where it exists, giving its statuses and Document ID, unless the repository you were given contradicts one (section 5 of the rules file); otherwise assess them more briefly from `defra-ai-guardrails.md` and point to `/arckit-uk-defra:uk-defra-ai-guardrails`.

**Guardrails that rest on internal material** (section 4 of the rules file: an approved exception on the register, the SDA's agreement, the technology capability catalogue, the Core Delivery Platform's own controls) are at best Partly met until the user or a document confirms the internal part.

### 7. Self-assure

Work through Defra's ten-point checklist from "Self-assure in 10 minutes", quoting each point and ticking it only where the assessment in step 6 shows it met, citing the guardrails it names. A guardrail that starts in a later phase does not count against its box, and a box whose guardrails all start later is "Not yet: starts in {phase}", not a gap: Defra asks for the checklist at the end of discovery, before most guardrails have started. Then give Defra's reading: every box ticked, or not yet due, means the design is "inside the guardrails" and can proceed with the solution design authority; otherwise, name the route each gap takes, from "Which route do I take?" (self-assure and record an ADR, the solution design authority, the Technical Design Authority or the Technology Governance Board). Novel or cross-cutting work goes to the TDA even with every box ticked: say so where the documents show it.

### 8. Write the document

1. Read the template: `.arckit/templates-custom/uk-defra-guardrails-template.md`, then `.arckit/templates/uk-defra-guardrails-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-defra-guardrails-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-DEFGR-v*.md` in the project directory. A major increment is due when the phase changes, the areas assessed change, or Defra changes a guardrail's level since the last version.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> DEFGR {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: the guardrails index and each area page assessed.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **DEFGR** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-DEFGR-v{VERSION}.md`.

### 9. Summarise

Show only a summary: the version written; the phase and areas assessed; the self-assurance result; the count of guardrails by status, with the Musts not met named first; the route each gap takes, and the command to run for each Must not met; every `[PENDING: ...]` item and who can confirm it; the documents not read under section 7 of the rules file; the Assumptions line; the note on ArcKit itself from section 9 of the rules file; and the next commands to run.

## Important notes

- **Guardrails are defaults, not a gate.** Defra says so ("What guardrails are" and "Why guardrails" in the reference file), and marks them draft. A gap is something to discuss with the solution design authority, not an audit failure. Defra also says, under "Repeated exceptions are a signal": "If several teams need the same exception, the guardrail is probably wrong." A gap several services share is worth saying so.
- **Never say an exception has been granted.** An exception is approved by the Technical Design Authority and recorded on its register. The assessment can say one has been drafted (an `exceptions/` document) or that the user says it was approved, citing them.
- **Keep the levels Defra gives.** A Must stays a Must even where the service plainly cannot meet it; the route for that is the exception process, not a softer level.
