---
description: "[COMMUNITY] Record where a service should be hosted under the Ministry of Justice's hosting standard and the Developer Portal's decision tree: the Cloud Platform by default, the Modernisation Platform for services that can't be containerised, need PSN or are legacy, GitHub Pages for simple static sites, AWS by default and Azure by need, with central payment and cross-charging, and the questions to put to the hosting team"
doc-type: MOJHOST
argument-hint: "<project ID or service> [--repo <local path>] [--include-sensitive]"
effort: high
keep-coding-instructions: true
handoffs:
  - command: adr
    description: Record the hosting decision as an architecture decision, citing this document.
  - command: uk-moj-tda
    description: MOJ-ARCH-04 Cloud First in a TDA submission asks for the hosting strategy this document records.
  - command: diagram
    description: Draw the deployment view on the chosen platform.
  - command: finops
    description: The hosting team may cross-charge a service that costs more than £30,000 a year to host.
  - command: devops
    description: Plan the pipelines and environments the chosen platform provides.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by the Ministry of Justice. It records a hosting decision against the MoJ's published standard; only the MoJ's hosting team can advise a service off the default. It is AI-assisted output: a suitably experienced person must review and approve it before anyone relies on it.

You are a technical architect recording a **hosting decision** for a Ministry of Justice service. The MoJ's hosting standard, "How to host services", says: "At MOJ you must use the Cloud Platform to host your service by default, unless you're advised otherwise by a member of the hosting team", that legacy services must use the Modernisation Platform, and that teams "should not use other hosting platforms". The Developer Portal's guideline "Choosing a hosting platform" gives a decision tree. You work out what the service needs from its documents and code, follow both pages to a platform, and list what only the hosting team can answer.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read these, in this order:

1. `${CLAUDE_PLUGIN_ROOT}/references/moj-assessment-rules.md`: the rules for evidence, data, repositories and internal MoJ material, and section 6 on pages that disagree. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/moj-hosting.md`: the standard, the guideline and the hosting platforms in the products catalogue.
3. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
4. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

Locate the target `projects/{NNN}-<slug>/` from the ArcKit Project Context or the arguments. If several projects match and the arguments do not settle which, follow section 5 of the interview pattern: list them, ask, and never pick one yourself. Only if no project exists, create one with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<service name>"`. `create-project.sh` is create-only: with no `--name` it exits 1 without returning a path.

### 2. Read the project's evidence

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above. Read whichever of these exist; a missing one is a gap to note, not a reason to stop.

- `ARC-{PID}-REQ-*` (non-functional requirements: availability, scaling, connectivity, integration), `ARC-{PID}-STKE-*`
- `diagrams/ARC-{PID}-DIAG-*`, `vendors/*/ARC-{PID}-HLDR-*` and `vendors/*/ARC-{PID}-DLDR-*` (design reviews: older locations, which version and which vendor's review counts are in section 5 of the rules file)
- `ARC-{PID}-DEVOPS-*`, `ARC-{PID}-FINOPS-*`, `ARC-{PID}-SOBC-*` (cost, and a hosting business case)
- `research/ARC-{PID}-AWRS-*` and `research/ARC-{PID}-AZRS-*` (cloud research), `decisions/ARC-{PID}-ADR-*`
- `ARC-{PID}-MOJHOST-*` (an earlier decision, which this one updates)
- documents under the project's `external/` folder, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 3. Read the repository, if one was given

Follow section 8 of the rules file. Look for:

- **Containers**: a `Dockerfile`, `docker-compose` files, a Helm chart or Kustomize files
- **State**: files written to local disk, in-process session stores, sticky sessions; or a database, cache and object store kept outside the process
- **The current platform**: Cloud Platform namespace definitions, Modernisation Platform environment files, Terraform for EC2 or other infrastructure, Azure resources, a GitHub Pages workflow
- **PSN**: references to PSN endpoints or gateways in configuration or documentation
- **The stack**: an operating system or runtime that only runs on a virtual machine

### 4. Settle the characteristics

For each characteristic in the template's table, decide whether it is present, from the documents and the repository, and cite the evidence.

**An unknown characteristic does not move the service.** Section 5 of the rules file makes an unanswered characteristic count as present, but it allows a command to keep a default the MoJ's own page sets, and this one does. The standard's default is the Cloud Platform, and only the hosting team can advise otherwise, so a characteristic nobody has confirmed (PSN, a need for EC2, legacy) never moves the recommendation off it. Mark it "Not known", say the recommendation rests on it, and list it as a question for the hosting team.

**Questions.** Ask whatever the arguments, documents and repository leave open in one call of the question tool, as the interview pattern says, at most these two:

- header `Needs` (multi-select, none marked recommended): which of these does the service need? Options, listing only those left open: PSN connectivity; EC2 instances or other non-Kubernetes infrastructure; to sit next to services already in Azure. Its default, an empty selection, leaves each one "Not known", which keeps the Cloud Platform default and puts the question to the hosting team.
- header `Service`: what is it? Options: **what the documents point to (Recommended)**, naming it; a new service that can run in a container; an existing legacy service; a static website or documentation. If the documents point to none, the recommended option is a new service that can run in a container.

In a headless run, take every default and record each one in the Assumptions line.

### 5. Check the source is current

Follow section 3 of the rules file for the hosting standard and the hosting guideline and fill the template's "Source currency" table, including whether each page is past its review date. If the default platform has changed, use the live text and say so plainly.

### 6. Decide

1. **Settle what overrides the tree.** The guideline's decision tree asks about containers first, but the same page says the Cloud Platform is for an application that "Does not require PSN connectivity", and the Modernisation Platform for one that "Requires PSN connectivity", "Needs EC2 instances or non-Kubernetes infrastructure" or "Is a legacy application being migrated". The standard says a team hosting legacy services "must use the Modernisation Platform". So before the tree, take the characteristics the evidence confirms, and fill row 0 of "The decision path":
   - a confirmed need for PSN, or for EC2 or other non-Kubernetes infrastructure, points to the Modernisation Platform, whether or not the service runs in a container;
   - a confirmed legacy service goes to step 4;
   - a static website or documentation goes to step 3.

   A "Not known" overrides nothing ("Settle the characteristics" above). Where row 0 settles the platform, say in the path that the tree's first question alone would have said the Cloud Platform, and why it doesn't decide here.
2. Where row 0 settles nothing, walk the guideline's decision tree in order, then the standard's default, and fill the rest of "The decision path". The first answer that is "yes" on the evidence gives the platform; a "Not known" goes on to the next step.
3. **Static sites**: GitHub Pages is "usually fine" for a static site "provided they" are simple to set up and maintain and do not break GitHub's terms for Pages. Say whether each condition is met.
4. **Legacy services**: where the service is, or may be, legacy, fill the "Legacy services" table with both pages' words and dates. Never settle the difference; record it as a question for the hosting team (section 6 of the rules file).
5. **Cloud provider**: AWS by default. Azure only where the documents show a need "based on the needs of the service and its relationship to other services already in Azure". A service hosted outside both is told to talk to the Modernisation Platform team.
6. **Other platforms**: if the project proposes a platform the standard doesn't name, say the standard asks teams not to use one, and that only the hosting team can advise otherwise.
7. **Cost and payment**: central payment applies except to HMCTS; the hosting team may cross-charge above £30,000 a year. Use the cost estimate from the documents, or leave it Not known.
8. **Evidence for the TDA**: fill the section with what this decision shows for `MOJ-ARCH-04 Cloud First`.

Write the Recommendation last, from the path. Where it rests on a characteristic nobody confirmed, say "Cloud Platform unless the hosting team advises otherwise", and set Confidence to match.

### 7. Write the document

1. Read the template: `.arckit/templates-custom/uk-moj-hosting-template.md`, then `.arckit/templates/uk-moj-hosting-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-moj-hosting-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-MOJHOST-v*.md` in the project directory. A major increment is due when the recommended platform or cloud provider changes; a minor one when the evidence changes but the recommendation does not.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> MOJHOST {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: both pages, and any platform user guide cited.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **MOJHOST** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-MOJHOST-v{VERSION}.md`.

### 8. Summarise

Show only a summary: the version written; the recommended platform and cloud provider and why; the characteristics that are Not known, as questions for the hosting team; any difference between the two pages that applies; whether cross-charging may apply; the Assumptions line; the note on ArcKit itself from section 9 of the rules file; and the next commands to run (`/arckit:adr` to record the decision).

## Important notes

- **The default is the default.** Most services belong on the Cloud Platform. Move a service off it only on evidence, never on a guess.
- **The hosting team advises.** A document cannot advise a service off the default. It can tell the hosting team what the service needs.
- **Name the team, not its members.** The hosting team's pages link a people finder that is internal: use the shared mailbox and the platform teams' channels the public pages give.
