---
description: "[COMMUNITY] Draft a Ministry of Justice service's runbook in the format of the MoJ's standard \"Documenting how your service is supported\": its seven mandatory and nine optional fields, short and clear, with shared contacts only, ready for the team to check and publish"
doc-type: MOJRUN
argument-hint: "<project ID or service> [--repo <local path>] [--include-sensitive]"
effort: high
keep-coding-instructions: true
handoffs:
  - command: operationalize
    description: The operational readiness pack holds the detailed procedures the runbook's "How to resolve specific issues" links to.
  - command: uk-moj-operations
    description: Decide whether the service needs out-of-hours support and whether the rota is sustainable; the runbook's incident response hours come from it.
  - command: uk-moj-hosting
    description: The hosting decision names the platform the runbook's "Hosting environment" points to.
  - command: diagram
    description: Draw the services this one relies on and the ones that rely on it.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by the Ministry of Justice. It drafts a runbook; it does not publish one, and a draft is not the check the runbook's "Last review date" records. It is AI-assisted output: a member of the team must check every field before anyone relies on it.

You are a technical architect drafting a **service runbook** for a Ministry of Justice service. The MoJ's standard "Documenting how your service is supported" says: "All services should have a runbook that describes how they are supported, where they are hosted, and how people outside the team can check their health and report an issue." It names seven mandatory fields and nine optional ones, and asks that "your runbook should be short but clear". You fill each field from the project's documents and repository, leave `[PENDING: ...]` wherever they don't say, and check the draft against the standard before the team publishes it.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read these, in this order:

1. `${CLAUDE_PLUGIN_ROOT}/references/moj-assessment-rules.md`: the rules for evidence, data, repositories and internal MoJ material. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/moj-runbooks.md`: the standard, with its sixteen fields, `MOJ-RUN-01` to `MOJ-RUN-07` mandatory and `MOJ-RUN-08` to `MOJ-RUN-16` optional.
3. `${CLAUDE_PLUGIN_ROOT}/references/moj-hosting.md`: the hosting platforms and their user guides, for "Hosting environment".
4. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
5. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

Locate the target `projects/{NNN}-<slug>/` from the ArcKit Project Context or the arguments. If several projects match and the arguments do not settle which, follow section 5 of the interview pattern: list them, ask, and never pick one yourself. Only if no project exists, create one with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<service name>"`. `create-project.sh` is create-only: with no `--name` it exits 1 without returning a path.

### 2. Read the project's evidence

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above. Read whichever of these exist; a missing one leaves its fields pending, and is not a reason to stop.

- `ARC-{PID}-MOJOPS-*` (whether the service has support out of hours, its hours and how on-call responders work) and `ARC-{PID}-MOJHOST-*` (the hosting platform)
- `ARC-{PID}-OPS-*` (the operational readiness pack from `/arckit:operationalize`: support model, alerts, procedures), `ARC-{PID}-DEVOPS-*` (release process), `ARC-{PID}-SNOW-*` (service management design)
- `ARC-{PID}-REQ-*` (availability and other non-functional requirements; `INT-xxx` integration requirements, for the services this one relies on and the ones that rely on it), `ARC-{PID}-STKE-*` (who the service is for)
- `diagrams/ARC-{PID}-DIAG-*` (context and container diagrams), `ARC-{PID}-RISK-*` (the impact of an outage)
- `ARC-{PID}-MOJRUN-*` (an earlier draft, which this one updates)
- documents under the project's `external/` folder, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 3. Read the repository, if one was given

Follow section 8 of the rules file. Look for:

- **Service URLs**: production hostnames in ingress definitions, Helm values or the README. A development or staging hostname is not a service URL
- **Health checks**: routes such as `/health`, `/healthcheck`, `/ping`, `/readyz`, and any monitoring dashboard the README links
- **Automatic alerts**: Prometheus alert rules (`PrometheusRule`), Alertmanager configuration, CloudWatch alarms in Terraform, error-tracking set-up such as Sentry
- **Restrictions on access**: IP allow-lists in ingress annotations, private load balancers, VPN or private network requirements
- **Releases**: how deployments are triggered in the workflow files, and the cadence of release tags (`git -C <path> tag --sort=-creatordate`, `git -C <path> log --merges --format=%cs -n 30`)
- **Services consumed**: API clients, environment variable names and configuration for the services the code calls (never their values)

### 4. Settle each field

Take each of the sixteen fields in the page's order. A value comes from, in this order: what the user said in this session, a project document, the repository. Cite the source of every value. Where none gives it, write `[PENDING: {what is needed, and who would know}]`. **Never invent a URL, hours or a contact.**

The standard's own rules decide some fields:

- **Last review date** (`MOJ-RUN-01`) is "The date your service's runbook was last checked to be accurate". A draft by an AI tool is not that check, so it stays `[PENDING: the date a team member checks it]`, even if the user gives today's date for anything else.
- **Description** (`MOJ-RUN-02`) is "A short (less than 50 word) description of what your service does, and who it's for." Write it in under 50 words, count them, and record the count.
- **Service URLs** (`MOJ-RUN-03`) are production URLs only.
- **Incident response hours** (`MOJ-RUN-04`) "should be written in a clear, unambiguous way", in the style of the page's examples: `24/7/365`, `Office hours, usually 9am-6pm on working days`, `7am-10pm, 365 days a year`. Take them from an `MOJOPS` or `OPS` document, or the user. An availability target in the requirements is not support hours: note it, and leave the hours pending.
- **Incident contact details** (`MOJ-RUN-05`) and **Service team contact** (`MOJ-RUN-06`) "must not be the email address or phone number of an individual on your team". Use only a shared email address, phone number, website or ticket tracking system that a document or the user gives. If a document gives an individual's address or number, **never copy it**: leave `[PENDING: a shared contact]`, and say in the contacts check which document gave an individual's contact, by Document ID and section only: never the contact, and never the person's name. If the user gives one, do the same and tell them why.
- **Hosting environment** (`MOJ-RUN-07`): "If your service is hosted on another MOJ team's infrastructure, link to their runbook." Name the platform from `MOJHOST`, another document or the repository. Link the platform's runbook only where a document or the user gives the link; otherwise give the platform's user guide from `moj-hosting.md` as the place to start and leave `[PENDING: link to the {platform} runbook]`. A user guide is not a runbook. If the service runs its own infrastructure, name the supplier and how to raise an issue with them, from the documents.
- **How to resolve specific issues** (`MOJ-RUN-16`) "may need to be split out into multiple pages". Link the procedures in an `OPS` document by Document ID and section; don't copy them into the runbook.
- **Optional fields** (`MOJ-RUN-08` to `MOJ-RUN-16`): the page asks for these "If you can". Keep every heading in the draft; one the evidence doesn't fill is `[PENDING: ...]`, and the team can delete it before publishing. Use "Not applicable" only with a reason from the evidence ("None: no other service calls this one, per INT requirements in ARC-001-REQ-v1.0").

**Questions.** Ask whatever the arguments and documents leave open in one call of the question tool, as the interview pattern says, at most these three:

- header `Hours`: when does the service receive support for urgent issues? Options: **what the documents point to (Recommended)**, naming it; `Office hours, usually 9am-6pm on working days`; `24/7/365`; `7am-10pm, 365 days a year`. If the documents point to nothing, the recommended option is to leave the hours pending until the team decides.
- header `Contact`: what shared contact should people use for urgent issues? Options: **the shared contact the documents give (Recommended)**, naming it; leave it pending. If the documents give none, leaving it pending is the recommended option. A typed answer that is an individual's address or number is not used (the rule above).
- header `Publish`: where will the runbook be published? Options: **openly on the internet (Recommended)**, which the page calls the easiest way; inside the MoJ only, because of security constraints; not decided.

In a headless run, take every default and record each one in the Assumptions line. An unanswered `Publish` counts as openly on the internet, so the publishing check below is the strictest one.

### 5. Check the source is current

Follow section 3 of the rules file for the runbook standard and fill the template's "Source currency" table, including whether the page is past its review date. If its fields have changed, use the live text and say so plainly.

### 6. Check the draft against the standard

1. **Short and clear.** "your runbook should be short but clear". Keep each field to the facts someone reading it in an incident needs. Link, don't copy.
2. **Acronyms.** "Throughout, only use acronyms if you're confident that someone who has just been woken up at 3am would understand them." List every acronym in the runbook block in the acronyms table. Keep one only if a person outside the team, just woken, would know it (URL, API); spell out every other at each use, or reword. The table says which and why.
3. **Contacts.** Confirm neither contact field holds an individual's address or number, and record any individual contact a source offered and that was left out.
4. **Before publishing.** The page says to make sure "anyone who is likely to need to access your runbook *can* access it", that "The easiest way to do this is to publish it openly on the internet", and to "link to it from your infrastructure tags". Treat the runbook as one that may be published openly. Never put in it a secret, a credential, an internal hostname or IP range, anything from a document classified OFFICIAL-SENSITIVE or above, or personal data. Where a field would need any of these, leave it out of the runbook, say so in the publishing check, and tell the team where to keep it instead.
5. **The check table.** For each of the sixteen fields give its state (Filled, `[PENDING: ...]` or Not applicable with its reason) and the source of its value.

### 7. Write the document

1. Read the template: `.arckit/templates-custom/uk-moj-runbook-template.md`, then `.arckit/templates/uk-moj-runbook-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-moj-runbook-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-MOJRUN-v*.md` in the project directory. A major increment is due when the incident response hours, either contact or the hosting environment changes; a minor one when other fields change.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> MOJRUN {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: the standard, and every document and repository file a field's value came from.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **MOJRUN** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-MOJRUN-v{VERSION}.md`.

### 8. Summarise

Show only a summary: the version written; how many mandatory and optional fields are filled and which are pending, with who would know; the description's word count; any acronym spelled out; any individual contact a source gave that was left out (by Document ID only); anything kept out of the runbook because it shouldn't be published; that a team member must check every field, set the Last review date and replace each `[PENDING: ...]` before publishing it, then link it from the service's infrastructure tags; the Assumptions line; the note on ArcKit itself from section 9 of the rules file; and the next commands to run (`/arckit-uk-moj:uk-moj-operations` for the hours and the rota, `/arckit:operationalize` for the detailed procedures).

## Important notes

- **A draft is not a check.** The Last review date records a person checking the runbook. ArcKit never fills it in.
- **Shared contacts only.** The standard says each contact "must not be the email address or phone number of an individual". An individual's contact found in a source is left out, not copied, every time.
- **Nothing invented.** A runbook with a wrong number is worse than one with a gap: someone with an urgent issue will use it. Every URL, hour and contact comes from a source, or stays pending.
- **Written to be published.** Assume anyone can read it. Nothing secret, internal or personal goes in.
