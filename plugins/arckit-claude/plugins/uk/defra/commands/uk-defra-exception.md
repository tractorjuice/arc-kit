---
description: "[COMMUNITY] Draft a request for an exception to one of Defra's Must guardrails, in Defra's exception request template, for the team to send to the Technical Design Authority: what the service does instead, why the guardrail cannot be met, the risks and mitigations, how long the exception is needed and the route back. A Should or Could guardrail is routed to an ADR or to no process instead"
doc-type: DEFEXC
argument-hint: "<project ID or service> <guardrail ID, e.g. GR-HOST-01> [--until YYYY-MM-DD] [--include-sensitive]"
effort: high
keep-coding-instructions: true
handoffs:
  - command: adr
    description: Defra records every exception to a Must guardrail in an ADR as well as the request; a Should guardrail needs only the ADR, shared with the solution design authority.
  - command: uk-defra-tda
    description: The Technical Design Authority decides exceptions to Must guardrails; a submission can carry the request when the team presents.
  - command: risk
    description: A gap in a security control needs a security risk record with an owner and an expiry date.
  - command: secure
    description: The request links the current threat model.
  - command: uk-defra-guardrails
    description: Find every Must guardrail the service does not meet, with the evidence each one expects.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by Defra. It drafts a request; it does not send one, and nothing in it is a Defra decision. It is AI-assisted output: a suitably experienced person must review and approve it before the team sends it.

You are a technical architect drafting a **request for an exception to a Defra architecture guardrail**, in Defra's own template (<https://defra.github.io/architecture/governance/templates/exception-request/>). Defra's guardrails are defaults, and "sometimes the right answer is different": an exception gives a quick, recorded decision, and tells Defra when a guardrail needs to change. Only a **Must** guardrail needs this request; the Technical Design Authority (TDA) approves or declines it, for a limited time. You check the guardrail's level and route first, then draft the request from what the project's documents show, leaving every decision to the people who make it.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read these, in this order:

1. `${CLAUDE_PLUGIN_ROOT}/references/defra-assessment-rules.md`: the rules for evidence, data and internal Defra material, and section 11 on requests sent to Defra's governance. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/defra-architecture-governance.md`: "Exceptions to guardrails", "Security exceptions", "Exception register", "Technical Design Authority (TDA)" and the "Exception request template".
3. `${CLAUDE_PLUGIN_ROOT}/references/defra-architecture-guardrails.md` and `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-guardrails.md`: the guardrail concerned, with its level, evidence and rationale, and "How guardrails change".
4. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
5. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

Locate the target `projects/{NNN}-<slug>/` from the ArcKit Project Context or the arguments. If several projects match and the arguments do not settle which, follow section 5 of the interview pattern: list them, ask, and never pick one yourself. Only if no project exists, create one with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<service name>"`. `create-project.sh` is create-only: with no `--name` it exits 1 without returning a path.

### 2. Settle the guardrail

First follow section 3 of the rules file for all guardrails (`docs/guardrails`), the governance pages (`docs/governance`) and security exceptions (`docs/security/managing-exceptions.md`), and fill the template's "Source currency" table: a guardrail's ID, level and route come from the live text where it changed since the snapshot.

Take the guardrail ID from the arguments (`GR-HOST-01`; case does not matter). If none is given, read the project's `ARC-{PID}-DEFGR-*` and `ARC-{PID}-DEFAIGR-*` for Must guardrails assessed Not met or Partly met, the statuses `/arckit-uk-defra:uk-defra-guardrails` routes here. A Must recorded only as Not evidenced may already be met: name it, and suggest confirming the evidence before asking for an exception.

- exactly one: use it, and say so;
- several: which one is a choice only the user can make, so follow section 5 of the interview pattern: list them, ask, and never pick one yourself;
- none: say there is no Must guardrail recorded as Not met or Partly met, suggest `/arckit-uk-defra:uk-defra-guardrails`, and stop.

An ID in neither reference file nor the live guardrails is not a Defra guardrail: say so and stop.

### 3. Check the route

Defra's exception process, from "Exceptions to guardrails: Which process", decides what to write:

| Level | Route | What this command does |
|---|---|---|
| Must | The Technical Design Authority: an exception request and an ADR | Drafts the request |
| Should | The solution design authority: an ADR | Writes no request. Says the route is an ADR shared with the solution design authority, and points to `/arckit:adr` |
| Could | No process needed | Writes no request, and says so |

A guardrail in Defra's **Security** area (`GR-SEC-*`), or one whose gap weakens a security control named in the threat model, also goes through the security exception process alongside: the residual risk is recorded in the risk register with an owner and an expiry date, and accepted at the level the "Security exceptions" table gives. "One request, with the security risk record attached, covers both."

Defra lists what it does not accept as a security exception ("Security exceptions: What we do not accept"): secrets in source code; unauthenticated access to personal or sensitive data; known-exploited critical vulnerabilities on internet-facing services without immediate mitigation; production changes outside an audited pipeline as a standing practice. If the request would be one of these, say so first and ask, in one call of the question tool, header `Proceed`: **Don't draft it: fix the gap instead (Recommended)**; draft it anyway. In a headless run, take the default, write nothing, and say why.

### 4. Read the project's evidence

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above. Read whichever of these exist:

- the assessment that found the gap: `ARC-{PID}-DEFGR-*` or `ARC-{PID}-DEFAIGR-*`, for the guardrail's finding
- `decisions/ARC-{PID}-ADR-*`: a decision that already records the alternative, and the one this request will link
- `ARC-{PID}-REQ-*`, `ARC-{PID}-STKE-*`, `ARC-{PID}-SOBC-*` and `ARC-{PID}-FINOPS-*` (for cost, where cost is the reason), `ARC-{PID}-PLAN-*` (for timing), `research/ARC-{PID}-RSCH-*` (alternatives considered)
- `ARC-{PID}-RISK-*`, `ARC-{PID}-SECD-*` and any threat model, `ARC-{PID}-DPIA-*`
- `exceptions/ARC-{PID}-DEFEXC-*`: an earlier request for the same guardrail, which this one updates
- documents under the project's `external/` folder, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 5. Check the live register

Fetch Defra's published register, `https://raw.githubusercontent.com/DEFRA/architecture/main/registers/exceptions.yaml`. Record any entry for this guardrail and service, and any for the same guardrail elsewhere. Defra says, under "Repeated exceptions are a signal": "If several teams need the same exception, the guardrail is probably wrong." Where other services hold the same exception, the request says so. If the fetch fails, say the register was not checked.

### 6. Ask what only the team can say

Prefill from the arguments and the documents first. Then ask whatever is still open in one call of the question tool, as the interview pattern says, at most these three:

- header `Duration`: when could the service meet the guardrail? Options: **Within 12 months, the most Defra normally allows (Recommended)**; within 6 months; within 3 months; not within 12 months. `--until` settles it. The request asks for the date the route back allows, and never one more than 12 months from today; for a high security risk, Defra's accepted risks normally expire within 6 months, so the request says so. "Not within 12 months" is recorded as a request that will need renewal, and the summary says the TDA may decline it.
- header `SDA view`: has the solution design authority seen this? Options: **Not consulted yet: consult before sending (Recommended)**; supports it; does not support it.
- header `Reason`: what stops the service meeting the guardrail? Options: **What the documents show (Recommended)**, naming it; a technical or timing constraint; a commercial or contractual constraint; cost. Where cost is the reason, Defra asks for the estimated cost of meeting the guardrail; take it from the documents or record it as pending.

In a headless run, take every default and record each one in the Assumptions line.

### 7. Draft the request

Fill Defra's template from the reference file, heading for heading and field for field. Section 11 of the rules file applies throughout.

- **Title**: "Exception request: <guardrail ID> for <service>".
- **Header table**: the guardrail as Defra names it (ID and title); the service or product; requested by (a role, such as "Service owner"); the SDA view from step 6; "Until YYYY-MM-DD (maximum 12 months)" with the date from step 6.
- **What we propose instead**: the alternative, from the documents, and how it meets the intent of the guardrail's rationale. Cite the ADR or design that records it.
- **Why the guardrail cannot be met**: the user, business, technical, commercial or timing reason, from the documents. If cost, the estimated cost of meeting the guardrail, or `[PENDING: estimate the cost of meeting the guardrail]`.
- **Risks and mitigations**: a row per risk of running outside the guardrail, with likelihood, impact, mitigation and owner (a role). Take them from the risk register where it has them; add only risks the guardrail's own rationale names.
- **Route back to the guardrail**: what would need to change, and when, so the service can meet it before the date in the header.
- **Related**: the ADR (its Document ID, or `[PENDING: record the decision with /arckit:adr]`), the threat model, and the security risk record where step 3 calls for one.

Then fill the template's "Before you send it" checklist against "Exceptions to guardrails: What a good exception request includes", and the "How it will be decided" section from the TDA and exceptions pages. Never fill in a decision, a register ID or an approval date.

### 8. Write the document

1. Read the template: `.arckit/templates-custom/uk-defra-exception-template.md`, then `.arckit/templates/uk-defra-exception-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-defra-exception-template.md`.
2. Decide the number. If `exceptions/` holds a request for this guardrail (its title names the guardrail ID), this is a new version of it: keep its number and work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md`. Otherwise generate the next number at version 1.0 with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> DEFEXC 1.0 --relpath --next-num projects/{NNN}-<slug>/exceptions`.
3. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
4. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: the exceptions page, the template page and the guardrail's page.
5. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **DEFEXC** checks. Fix any failure first.
6. Write the file with the Write tool to `projects/{NNN}-<slug>/exceptions/ARC-{NNN}-DEFEXC-{NUM}-v{VERSION}.md`.

### 9. Summarise

Show only a summary: the file written, or why none was; the guardrail, its level and the route; the duration asked for; whether the security exception process applies too; anything from the live register; every `[PENDING: ...]` item and who can confirm it; the Assumptions line; how to send it (to the TDA, with the ADR and any diagrams, by the route the TDA page gives); the note on ArcKit itself from section 9 of the rules file; and the next commands to run.

## Important notes

- **A draft, not a request.** The team checks it, adds names, consults its solution design authority and sends it. ArcKit sends nothing.
- **Time-limited, recorded in the open.** Defra publishes its exception register, except security-sensitive details. Keep anything that would help an attacker out of the request: describe a security gap by the control and the risk, never by how to exploit it.
- **Exceptions to the software development standards** are handled by Defra's Delivery Architecture team through its own process. Defra has not yet said how that relates to a TDA exception for a guardrail that covers the same ground (such as GR-DEV-01 or GR-HOST-01): say so where it applies, and record it as `[PENDING: confirm with the Delivery Architecture team]`.
