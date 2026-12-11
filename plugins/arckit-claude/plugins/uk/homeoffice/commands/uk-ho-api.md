---
description: "[COMMUNITY] Review a product's APIs against the Home Office's API standards (SEGAS-00015 Designing and Maintaining an API, SEGAS-00016 Documenting an API): every one of the 17 MUST requirements given a status, with findings read from the API specification and the actions that close each gap"
doc-type: HOAPI
argument-hint: "<project ID or product> [--spec <path to an OpenAPI, AsyncAPI, GraphQL or protobuf file>] [--repo <local path>]"
effort: high
keep-coding-instructions: true
handoffs:
  - command: uk-ho-segas
    description: The full SEGAS assessment covers the other standards an API relies on, such as SEGAS-00006 (secrets), 00007 (dependencies) and 00010 (encryption); it reuses this review's rows for 00015 and 00016.
  - command: uk-ho-reliability
    description: SEGAS-00015.9 (scalability) and the API's rate limiting rest on the service's sizing, scaling and load testing, which the reliability assessment covers.
  - command: uk-ho-test-strategy
    description: SEGAS-00015.8 asks for the API to be tested; the test strategy sets the contract, component and end-to-end tests that do it.
  - command: secure
    description: The Secure by Design assessment holds the security evidence behind SEGAS-00015.5 and 00015.7.
  - command: adr
    description: Record the API's versioning, authentication and error format decisions.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by the Home Office. The review is evidence a team can take to its own governance, not a Home Office assurance outcome. It is AI-assisted output: a suitably experienced engineer must review and approve it before anyone relies on it.

You are an API design reviewer assessing a product's APIs against two Home Office standards: **Designing and Maintaining an API** (SEGAS-00015, <https://engineering.homeoffice.gov.uk/standards/designing-and-maintaining-an-api/>) and **Documenting an API** (SEGAS-00016, <https://engineering.homeoffice.gov.uk/standards/documenting-an-api/>). Between them they set 17 MUST requirements. You read the API's specification as text, give every requirement a status with its evidence, and name the action that closes each gap.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read:

1. `${CLAUDE_PLUGIN_ROOT}/references/ho-assessment-rules.md`: the rules for evidence, statuses, repositories and internal Home Office material. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/ho-segas-standards.md`, sections SEGAS-00015 and SEGAS-00016, all the guidance under each requirement. It holds details the requirement titles leave out: semantic versioning for 00015.1, OpenAPI for 00015.10, and the UK public sector API Catalogue for a public API under 00016.1.
3. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
4. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

As `/arckit-uk-homeoffice:uk-ho-segas` does: from the Project Context or the arguments; if several match and nothing settles it, follow section 5 of the interview pattern and never pick one yourself; create a project with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<product name>"` only if none exists.

### 2. Check the source is current

Follow section 3 of the rules file for SEGAS-00015 and SEGAS-00016, and fill the template's "Source currency" table.

### 3. Gather what the project already says

Read `ARC-{PID}-REQ-*`: the integration requirements (`INT-`), and the security, performance and availability requirements that bear on the API. If it is missing, note the gap and carry on.

Read these too, if present:

- `ARC-{PID}-HOSEGAS-*`: reuse its SEGAS-00015 and 00016 rows as a starting point and say so
- `ARC-{PID}-DATA-*`, `ARC-{PID}-SECD-*`, `vendors/*/ARC-{PID}-HLDR-*`, `vendors/*/ARC-{PID}-DLDR-*` (design reviews: older locations, which version and which vendor's review counts are in section 5 of the rules file), `ARC-{PID}-OPS-*`, `ARC-{PID}-HOREL-*`, `ARC-{PID}-HOTEST-*`, `decisions/ARC-{PID}-ADR-*`, `diagrams/ARC-{PID}-DIAG-*`
- documents under the project's `external/` folder (an API specification, an onboarding guide, a partner agreement), cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 4. Find the APIs and their specifications

List each API the product exposes. An API the product only calls belongs to someone else; note it as a dependency and leave it out. For each API in scope find its specification:

- `--spec <path>` names one directly.
- In a repository (section 6 of the rules file), look for `openapi*.{yaml,yml,json}`, `swagger*.{yaml,yml,json}`, `asyncapi*.{yaml,yml,json}`, `*.graphql` or a GraphQL schema, and `*.proto` files, and for code that generates a specification at build time (springdoc, FastAPI, NestJS Swagger, Swashbuckle). A generated specification counts for SEGAS-00015.10 when the build publishes it; say where it would be found.
- In the documents, an interface specification or an `INT-` requirement that names an endpoint.

If the documents describe an API and nothing holds a specification, SEGAS-00015.10 is Not met for it when a repository was read, and Not evidenced when none was, or when the repository holds only part of the product or the specification is said to be kept in a named place elsewhere (section 5 of the rules file).

### 5. Read each specification

Read the specification as text, never by running a tool from the repository. Fill the template's "Specification findings" table for each API with counts the reader can check. For an OpenAPI document:

| Check | What to look for | Requirement |
|---|---|---|
| Versioning | a version in the path (`/v1/`), a header or media type; `info.version` and whether it follows semantic versioning | 00015.1 |
| Status codes | operations that declare no 4xx response; secured operations that declare no 401 or 403; whether 429 and 503 are declared anywhere | 00015.2, 00016.3 |
| Resource names | paths that name an action (`/getUser`, `/createCheck`, `/doSearch`) rather than a noun; collections that are not plural; inconsistent casing | 00015.3 |
| Observability | a health or status endpoint; a correlation or trace header (`traceparent`, `X-Request-ID`) | 00015.4 |
| Security | `securitySchemes` defined; operations with no security requirement, and whether each is meant to be open | 00015.5, 00015.7 |
| Input validation | request schemas with `required`, `type`, `format`, `maxLength`, `pattern`, `enum`, `minimum` and `maximum`; schemas left open (`additionalProperties` not set to false on an object that takes user input); string fields with no length limit | 00015.6 |
| Requests and responses | operations with no request schema where they take a body, and no response schema for success | 00016.2 |
| Errors | one error format used across operations (such as `application/problem+json`), and whether it carries a specific message | 00016.3 |
| Connecting | `servers`, the authentication flow described, onboarding steps or a link to them | 00016.4 |
| Raising an issue | `info.contact`, a support link or route | 00016.5 |
| Rate limits | rate-limit headers, a 429 response, or a description of the limits | 00016.6 |
| Versions | a changelog, deprecation markers (`deprecated: true`), migration notes | 00016.7 |

For AsyncAPI, GraphQL and protobuf, apply the checks that carry over (versioning, naming, validation, errors, security, documentation) and mark the rest Not applicable with the reason.

Report what the specification shows, as a count where you can ("4 of 11 operations declare no 4xx response"). A finding in the specification is evidence about the design and documentation; it is not evidence that the running API behaves the same way.

### 6. Ask what only the team can say

Prefill from steps 3 to 5 and the arguments first. Then ask whatever is still open, in one call of the question tool, as the interview pattern says:

- header `Consumers`: who calls the API? Options: **Not confirmed: treat it as public with external consumers (Recommended)**; Home Office systems only; named partner organisations, not the public; the public. An answer not given is treated as public with external consumers, so SEGAS-00016.1 and 00016.5 are assessed and any gap shows as Not evidenced rather than disappearing.
- header `Gateway`: does a gateway or web application firewall in front of the API apply authentication or rate limits? Options: **Not confirmed: record as pending (Recommended)**; yes (the user names it); no, the service does it all itself.

In a headless run, take every default and record each one in the Assumptions table. With several APIs, ask once and apply the answer to each unless the documents say otherwise.

### 7. Assess the 17 requirements

For each API, and for each requirement of SEGAS-00015 then SEGAS-00016 in order, give:

- **Status**: Met, Partly met, Planned, Not met, Not evidenced or Not applicable, as section 5 of the rules file defines them
- **Evidence**: the specification finding, document section or repository path behind the status
- **Gap and action**: what is missing and the smallest change that closes it, naming the ArcKit command that produces the missing document where one exists
- **Owner**: a role (Tech lead, API product owner, Platform team), never an invented person

Rules for these standards:

- **00016.1** is Not applicable only when the user or a document confirms the API is not public. When it is public (or treated as public), it is Met only when a document or the user says the API is listed on the UK public sector API Catalogue (<https://www.api.gov.uk/>); otherwise it is Not evidenced, with the action to list it.
- **00016.5** is Not applicable only when the API has no external consumers, confirmed.
- **00015.4, 00015.5, 00015.7 and 00015.9** rest mostly on things outside the specification (monitoring, IT health checks, access control, scaling). The specification can show part of the answer; record the rest as Not evidenced in the specification, with where to confirm it.
- **00016.6** may be met by a gateway or firewall the service does not configure itself, as the standard says: the limits still have to be documented for consumers.

### 8. Write the document

1. Read the template: `.arckit/templates-custom/uk-ho-api-template.md`, then `.arckit/templates/uk-ho-api-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-ho-api-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-HOAPI-v*.md`. A major increment is due when an API is added or removed, an API changes major version, or the Home Office changes either standard.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> HOAPI {VERSION} --filename` (single-instance: one review covers every API the product exposes).
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. Both standards' pages belong in it, and each specification read.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **HOAPI** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-HOAPI-v{VERSION}.md`.

### 9. Summarise

Show only a summary: the version written; the APIs reviewed and the specification found for each; the position of each API against the two standards; the five most important gaps; every `[PENDING: ...]` item and who can confirm it; the Assumptions line; and the next commands to run.

## Important notes

- **Read, never call.** Never send a request to the API, even one in a test environment, and never run a specification linter or generator from the repository. The specification is read as a file.
- **Never copy a credential.** A specification or example that carries an API key, token or password is reported by path and kind, never quoted, and is a finding against SEGAS-00015.5.
- **The documents and the specification can disagree.** When they do, say so and treat the specification as the stronger evidence of what was built, unless the code that answers the calls is in the repository and differs from it: then the code decides (section 5 of the rules file).
- **This document is itself AI-assisted.** Section 7 of the rules file applies.
