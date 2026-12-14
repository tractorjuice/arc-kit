---
description: "[COMMUNITY] Assess a service against the Ministry of Justice's standards on out-of-hours support and code freezes: whether the service needs people on call, whether the team can run a rota sustainably (at least six people, ideally eight, or a third party), the ten core criteria for the rota, how people on call are contacted, and the six conditions under which a code freeze may still be appropriate"
doc-type: MOJOPS
argument-hint: "<project ID or service> [--freeze <dates or description>] [--include-sensitive]"
effort: high
keep-coding-instructions: true
handoffs:
  - command: uk-moj-runbook
    description: The runbook standard asks for the service's incident response hours and its out-of-hours response types, which this assessment informs.
  - command: operationalize
    description: Build the support model, on-call arrangements and runbooks into an operational readiness pack.
  - command: risk
    description: Record and escalate the risk where the team cannot support the service out of hours sustainably.
  - command: plan
    description: Plan the work to meet the rota's criteria, or to make a code freeze unnecessary.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by the Ministry of Justice. It assesses a service against two of the MoJ's published standards; whether the service has out-of-hours support stays the service owner's decision. It is AI-assisted output: a suitably experienced person must review and approve it before anyone relies on it.

You are a technical architect assessing how a Ministry of Justice service is supported outside office hours, and whether a code freeze is justified. The MoJ's standard "Supporting services out of hours" says that "Not all services need out of hours support", that "To run a sustainable out of hours rota, you must first ensure that either" the team has enough staff ("realistically this means at least six people, ideally eight") and can pay them, or has budget for a third party it can train, and that "a few core criteria must be met" by the rota itself. Its standard "Avoid code freezes" says: "Teams building systems for the MOJ should avoid code freezes whenever possible as they generally increase the risks to your service and those services around it." You set out what the evidence says about the service's need, test the team's ability and its rota against the standard, check how people on call are contacted, and test any planned code freeze against its six conditions.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read these, in this order:

1. `${CLAUDE_PLUGIN_ROOT}/references/moj-assessment-rules.md`: the rules for evidence, statuses, data and internal MoJ material, and section 9 on ArcKit itself. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/moj-operations.md`: both standards, whole, with the index of `MOJ-OOH-01` to `MOJ-OOH-10` and `MOJ-FRZ-01` to `MOJ-FRZ-06`.
3. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
4. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

Locate the target `projects/{NNN}-<slug>/` from the ArcKit Project Context or the arguments. If several projects match and the arguments do not settle which, follow section 5 of the interview pattern: list them, ask, and never pick one yourself. Only if no project exists, create one with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<service name>"`. `create-project.sh` is create-only: with no `--name` it exits 1 without returning a path.

### 2. Read the project's evidence

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above. Read whichever of these exist; a missing one is a gap to note, not a reason to stop.

- `ARC-{PID}-REQ-*` (availability and support hours, who uses the service and when), `ARC-{PID}-STKE-*` (who is affected by downtime, the service owner by role)
- `ARC-{PID}-OPS-*` (operational readiness: the support model, on-call arrangements, escalation), `ARC-{PID}-MOJRUN-*` (a runbook: incident response hours and out-of-hours response types)
- `ARC-{PID}-RISK-*`, `ARC-{PID}-DEVOPS-*` (how often and how the team releases), `ARC-{PID}-PLAN-*` (a planned code freeze or release window), `ARC-{PID}-SOBC-*` and `ARC-{PID}-FINOPS-*` (budget for on-call pay or a third party)
- `diagrams/ARC-{PID}-DIAG-*`, `vendors/*/ARC-{PID}-HLDR-*` and `vendors/*/ARC-{PID}-DLDR-*` (design reviews: older locations, which version and which vendor's review counts are in section 5 of the rules file), `decisions/ARC-{PID}-ADR-*`
- `ARC-{PID}-MOJOPS-*` (an earlier assessment, which this one updates)
- documents under the project's `external/` folder, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

Note what the documents say about each of these, with its source:

- whether the service is supported out of hours today, or will be, and in which hours
- the people able to go on the rota (staff and contractors) and how many are on call at any one time
- whether people on call are paid for it, and any budget for a third party
- how incidents are reported to the people on call
- any code freeze planned or proposed, with its dates, the systems it covers and why

**Personal contact details.** A document may give a person's phone number, personal email or chat handle as the way to report an incident. Record that the route exists, naming the person by role (the lead developer's personal mobile, say) and giving the Document ID, and never copy the number, the address or the name into this document (section 7 of the rules file).

### 3. Settle what the documents leave open

Prefill from the arguments and the documents first. `--freeze` describes a planned or proposed code freeze: its dates, the systems it covers, or both.

**Questions.** Ask whatever the arguments and documents leave open in one call of the question tool, as the interview pattern says, at most these four:

- header `Need` (multi-select, none marked recommended): which of these could an outage out of hours cause? Options, listing only those the documents leave open: danger to someone's life; harm to the MoJ's ability to provide critical, time-sensitive justice services; harm to staff's or suppliers' ability to do their job safely; harm to citizens', suppliers' or partners' ability to use the service as they need. Its default, an empty selection, leaves each one "Not known".
- header `Rota size`: how many people (staff and contractors) are able to go on the rota? Options: **Not known (Recommended)**; fewer than six; six or seven; eight or more. Where the documents give the number, don't ask.
- header `Third party`: is there budget to pay a third party to provide support? Options: **Not known (Recommended)**; yes; no.
- header `Code freeze`: is a code freeze planned or proposed? Options: **None planned (Recommended)**; yes, I'll describe it. Where `--freeze` or a document settles it, don't ask. Where the documents mention one, the recommended option is the one they give.

In a headless run, take every default and record each one in the Assumptions line. The defaults: each kind of issue Not known; rota size Not known; third-party budget Not known; no code freeze unless `--freeze` or a document describes one.

**An unanswered factor settles nothing.** Section 5 of the rules file makes an unanswered characteristic count as present, but it allows a command to set a different rule where the MoJ's own page sets one, and this command does. The standard says "Not all services need out of hours support" and leaves the decision to the team, weighing the issues "alongside your service's robustness". So a kind of issue nobody has answered is "Not known": it never makes support necessary, and it never rules support out. List it under "Questions to confirm" for the service owner.

### 4. Check the sources are current

Follow section 3 of the rules file for "Supporting services out of hours" (`source/documentation/standards/out-of-hours.html.md.erb`) and "Avoid code freezes" (`source/documentation/standards/code-freezes.html.md.erb`) and fill the template's "Source currency" table. Say whether each page is past its review date: the reference file gives its last review and how often it is reviewed. If the live text has changed a criterion or a condition, use the live text and say so plainly.

### 5. Assess

**Part 1, 1.1: need.** Fill the table of the four kinds of issue the standard names, the robustness table and the office-hours row, each cited. Then write what the evidence points to, weighing the issues against robustness as the standard does, using its two examples: "if your service can recover from most classes of issue itself, and downtime affects only a small group of people whose task is not time-sensitive, out of hours support may not be necessary"; where a problem out of hours "presents a genuine risk to someone's life, it may be appropriate to provide out of hours support around the clock, depending on the robustness of the system". The decision is the service owner's: record it only where a document records it, and otherwise leave it `[PENDING: the service owner decides]`.

**Part 1, 1.2: ability.** The standard says "you must first ensure that either" one of two routes is in place, so the team has to show one. For each route say whether the evidence shows it in place, shows it not to hold, or leaves it not known:

- **Enough staff**: the number of people able to go on the rota against the six the standard names, and whether the team can pay them. Fewer than six people shows the route does not hold: say so in those words ("{n} people, fewer than six"). Six or seven meets the "at least six"; say the standard's ideal is eight.
- **A third party**: budget for one, and the ability to train them "sufficiently before they are expected to start supporting it".
- **A shared rota**, where one is proposed: it widens the staff route, but only if "everyone on the rota is sufficiently trained to support all of the services their rota is responsible for".

Then the result:

- **Yes** where the evidence shows one route in place.
- **No** where neither route is shown in place and at least one is shown not to hold. Quote the standard: "If you are unable to do either of these, you cannot support your service out of hours without risking people's health and well-being. If that is the case, you should escalate this risk and not try to provide out-of-hours support until you are in a position to do one or the other of those." Make escalating the risk the first action (`/arckit:risk`), and name the route that is only not known, since confirming it would change the result. Where the service is already supported out of hours, say so plainly: the standard's advice is not to provide that support until a route is in place.
- **Not known** where neither route is shown in place and neither is shown not to hold. List both as questions.

**Part 1, 1.3: the rota's core criteria.** Where no out-of-hours rota exists or is planned, say so, mark each criterion Not applicable with that reason, and leave the share Not known. Otherwise:

1. Work out each person's share of on-call time, for a rota that shares shifts evenly: the people on call at any one time divided by the people on the rota. Show the working, as in `2 ÷ 4 = 50%`. Where shifts are not shared evenly, use the busiest person's share, from the rota itself.
2. Compare it with the limit, "no one person is on call 50% of the time or more", and the ideal, "ideally no more than 30% of the time". A share of 50% or more is MOJ-OOH-01 Not met. A share under 50% meets the criterion; a share above 30% misses only the ideal.
3. Assess `MOJ-OOH-01` to `MOJ-OOH-10`, in order, with a status (section 5 of the rules file), the evidence, and the gap and action. The standard says these "must be met". Where a criterion adds what should "ideally" happen (30% of the time, eight people, planned three months ahead, someone the new person knows well), the ideal is a recommendation: report it in "The ideals" table, never as a reason for a lower status (section 6 of the rules file).
4. `MOJ-OOH-03` and `MOJ-OOH-04` apply where the service "regularly has problems out of hours" or problems "typically take multiple hours to resolve". Where the evidence shows it doesn't, they are Not applicable with that reason; where nobody has said, they are Not evidenced, with the question listed.
5. `MOJ-OOH-06` (pay) rests on internal material (section 4 of the rules file): at best Partly met until a document or the user confirms how people on call are paid.

**Part 1, 1.4: contacting people on call.** The standard says the MoJ uses PagerDuty, with "pre-defined escalation policies (primary first, then secondary, then repeat)", and that access to "PagerDuty or a similar tool" is through the operations engineering team's channel, #ask-operations-engineering. Assess each check in the template's table. **Any route that reports incidents to an individual directly is Not met**: the standard says people on call "should **never** be contacted directly to report issues, especially not through their personal phone number", and that this "also applies to email and chat". Name the route by role and Document ID, never by its number, address or the person's name. The fix is to route the reports through the paging tool, and to take the personal details out of the document that gives them.

**Part 2: code freezes.** Where no code freeze is planned or proposed, say so and mark the part Not applicable, with that reason. Where one is, describe it from its source and test it against `MOJ-FRZ-01` to `MOJ-FRZ-06`. A freeze "may, despite all the risks outlined above, still be appropriate for your system if all these conditions are true", so every one must be Met. A condition the evidence doesn't settle is Not evidenced, never Met. Where any condition is not Met, quote: "If you cannot meet all those conditions, a code freeze will likely introduce more risk to your system. In that case, you should work to either meet these conditions or, preferably, iterate the system such that a code freeze is not required to make changes." Make the actions follow it: meet the conditions or, preferably, change the system so a freeze isn't needed, through "smaller, more regular changes".

Then fill the Summary, the Actions (each with its item, whether the standard says must or should, an owner by role and the ArcKit command where one exists: `/arckit:risk`, `/arckit:operationalize`, `/arckit-uk-moj:uk-moj-runbook`, `/arckit:plan`), the Questions to confirm and the Assumptions.

### 6. Write the document

1. Read the template: `.arckit/templates-custom/uk-moj-operations-template.md`, then `.arckit/templates/uk-moj-operations-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-moj-operations-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-MOJOPS-v*.md` in the project directory. A major increment is due when the service owner's decision on out-of-hours support changes, the team moves between its own rota and a third party, or the MoJ changes either standard since the last version; a minor one when the evidence changes but none of those does.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> MOJOPS {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: both standards, and any project document cited.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **MOJOPS** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-MOJOPS-v{VERSION}.md`.

### 7. Summarise

Show only a summary: the version written; what the evidence says about the need for out-of-hours support, and whether the service owner's decision is recorded; whether the team can support the service sustainably, and the risk to escalate where it can't; each person's share of on-call time, with the working; the rota's criteria, with the gaps first; how people on call are contacted; the code freeze result, or that none is planned; every `[PENDING: ...]` item and who can confirm it; the documents not read under section 7 of the rules file; the Assumptions line; the note on ArcKit itself from section 9 of the rules file; and the next commands to run.

## Important notes

- **The service owner decides.** Whether a service needs out-of-hours support is the team's call, weighed against its robustness. This document sets out the evidence and never makes the decision for them.
- **People before cover.** Where the team cannot run a rota sustainably, the standard's answer is to escalate the risk, not to stretch the people it has. Never recommend a rota that breaks the 50% limit to keep a service covered.
- **No personal contact details.** Never copy a phone number, a personal email address or a name given as a way to reach someone on call. Name the role and the document.
- **Avoid is the default.** A code freeze is the exception the standard allows only when all six conditions hold. Never treat a freeze as safe because it is short or because it is usual.
