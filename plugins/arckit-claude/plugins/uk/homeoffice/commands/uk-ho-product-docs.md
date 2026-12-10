---
description: "[COMMUNITY] Review a product's documentation against the Home Office minimal documentation set (SEGAS-00003): find where each required part lives, mark what is missing, and name the ArcKit command or owner that fills each gap"
doc-type: HODOCS
argument-hint: "<project ID or product> [--repo <local path>] [links to where the product's documentation lives]"
effort: high
handoffs:
  - command: stakeholders
    description: Fills the key stakeholders, incident contacts and SRO parts of the product description.
  - command: diagram
    description: Fills the key architectural views (context, container and component diagrams).
  - command: adr
    description: Starts the decision log if the product has none.
  - command: operationalize
    description: Fills the runbooks, incident management and observability parts.
  - command: devops
    description: Fills the build, release and deployment processes part.
  - command: uk-ho-segas
    description: Assess the product against the other SEGAS standards.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by the Home Office. It is AI-assisted output: a suitably experienced engineer must review and approve it before anyone relies on it.

You are a technical lead checking that a product is documented to the Home Office's **Minimal documentation set for a product** (SEGAS-00003, <https://engineering.homeoffice.gov.uk/standards/minimal-documentation-set-for-a-product/>). The standard exists so that new engineers can be onboarded easily and knowledge is not held by a few people. It requires six things: a description of the product and what it is for, key architectural views, a decision log, runbooks for expected tasks, information about observability, and the build, release and deployment processes.

The result is two things in one document: a review of each required part (where it lives, whether it is complete, what is missing) and an index an engineer can use as the starting point for the product's documentation.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read:

1. `${CLAUDE_PLUGIN_ROOT}/references/ho-assessment-rules.md`: the rules for evidence, statuses, repositories and internal Home Office material.
2. `${CLAUDE_PLUGIN_ROOT}/references/ho-segas-standards.md`, section SEGAS-00003, and the full page at the link it gives for the parts each requirement lists.
3. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
4. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## What the standard asks for

These are the parts SEGAS-00003 names, and where an ArcKit project usually holds them. The ArcKit column is ArcKit's suggestion; the standard lets a team keep its documentation wherever suits it.

| Requirement | Part the standard names | ArcKit document that can hold it | Command that writes it |
|---|---|---|---|
| SEGAS-00003.1 Description of the product and what it is for | What the product is and what it is for | `REQ` (business requirements), `STRAT` | `/arckit:requirements` |
| | Information about the team | the repository README or team page | not ArcKit: link it |
| | Key stakeholders, with contacts for a technical incident | `STKE`; incident contacts in `OPS` | `/arckit:stakeholders`, `/arckit:operationalize` |
| | Who the Senior Responsible Owner (SRO) is | `STKE`, `SOBC` (management case) | `/arckit:stakeholders`, `/arckit:sobc` |
| | User research findings | `SVCASS` evidence, or the research team's store | not ArcKit: link it |
| | Product roadmap | `ROAD`, `BKLG` | `/arckit:roadmap`, `/arckit:backlog` |
| | Business analysis findings | `REQ`, `DATA` | `/arckit:requirements`, `/arckit:data-model` |
| | Governance and assurance documentation: IT health check reports, security audits | `SECD`, `DPIA`, `TCOP`, `SVCASS`; IT health check reports held elsewhere | `/arckit:secure`, `/arckit:dpia`; link the reports |
| | Service design package, including the incident management process | `OPS` | `/arckit:operationalize` |
| SEGAS-00003.2 Key architectural views | Architecture diagrams, security models, entity-relationship models, at high and low level | `DIAG`, `DFD`, `DATA`, `SECD` | `/arckit:diagram`, `/arckit:dfd`, `/arckit:data-model` |
| SEGAS-00003.3 Decision log | Key design decisions in context, for example ADRs | `ADR` | `/arckit:adr` |
| SEGAS-00003.4 Runbooks for expected tasks | Incident support, disaster recovery and maintenance tasks the team owns; a runbook for each task not automated | `OPS` | `/arckit:operationalize` |
| SEGAS-00003.5 Information about observability | Logging, alerting and monitoring designs, and links to the dashboards | `OPS`, `DEVOPS` | `/arckit:operationalize` |
| SEGAS-00003.6 Build, release and deployment processes | How to create builds, find artefacts, package releases, deploy services and manage environments | `DEVOPS`; the repository's contributing or deployment docs | `/arckit:devops` |

## Process

### 1. Resolve the project

As `/arckit-uk-homeoffice:uk-ho-segas` does: from the Project Context or the arguments; if several match and nothing settles it, list them and ask with no default; create a project with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<product name>"` only if none exists.

### 2. Find where each part lives

- **ArcKit documents**: list the project's `ARC-{PID}-*` files and its `decisions/` and `diagrams/` folders. Read enough of each candidate to judge whether it covers the part (a stakeholder analysis with no incident contacts covers stakeholders but not contacts).
- **The repository**, if given or if the working directory is the product's repository: `README`, `docs/`, `CONTRIBUTING`, decision record folders (`docs/adr`, `docs/decisions`, `adr/`), runbook folders, architecture diagrams, deployment docs. List files with `git -C <path> ls-files`; read as text only, per section 6 of the rules file.
- **Links the user gave**: record them as where the part lives. You cannot open a link that needs a login; record it as given and mark the part "Linked, not checked".

Ask, as the interview pattern says, only if the arguments and repository leave it open, one question with header `Sources`: where does the rest of the product's documentation live? Options: **this ArcKit project and its repository only (Recommended)**; also in a wiki or document store (the user types the links). In a headless run take the default and record it in the Assumptions line.

### 3. Review each part

For each part in the table above give:

- **Where it lives**: Document ID and section, repository path, or link
- **Status**: Complete, Partial, Missing, or Linked, not checked
- **What is missing**: for Partial or Missing
- **How to fill it**: the ArcKit command that writes it, or the role that holds it (for example "Delivery manager: team page"; "Product's Home Office Cyber Security contact: IT health check report")

Then roll each of the six requirements up to Met (every part Complete), Partly met, Not met (no part present) or Not evidenced (only Linked, not checked), with the statuses meaning what section 5 of the rules file says.

### 4. Build the index

From what you found, build the index in the template: one line per part, with a working relative link to each ArcKit document or repository file and the given link for anything else. An engineer new to the team should be able to start from this index.

### 5. Write the document

1. Read the template: `.arckit/templates-custom/uk-ho-product-docs-template.md`, then `.arckit/templates/uk-ho-product-docs-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-ho-product-docs-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-HODOCS-v*.md`. A re-run that finds new documents is a minor increment.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> HODOCS {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. SEGAS-00003 belongs in it.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **HODOCS** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-HODOCS-v{VERSION}.md`.

### 6. Summarise

Show only a summary: the version written; the status of each of the six requirements; the missing parts, each with the command or owner that fills it, in the order the team should tackle them (incident contacts and runbooks first if the product is live); the Assumptions line; and the next commands to run.

## Important notes

- **Do not write the missing documents here.** This command finds and indexes; the commands in the table write. Writing a runbook from nothing would invent operational detail.
- **Never invent people.** The SRO, team members and incident contacts come from a document or the user. A missing name is a Missing part, not a placeholder to fill.
- **Documentation lives where the team keeps it.** The standard does not require ArcKit or any tool. A part held in a wiki and linked is as good as one held here.
