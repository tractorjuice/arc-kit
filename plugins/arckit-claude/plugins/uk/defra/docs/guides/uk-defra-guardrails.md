# Defra Architecture Guardrails Assessment Guide

> **Command**: `/arckit-uk-defra:uk-defra-guardrails` | **Overlay**: [UK Defra Overlay](uk-defra-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Assesses a service against all of Defra's architecture guardrails, which Defra describes as "opinionated, good-practice defaults for designing, building and running services". There are 102 in 15 areas, each with a level (Must, Should or Could), the phases it applies in, the roles who lead it and the evidence Defra expects in each phase. Defra marks them draft and says they are "not a gate". Each guardrail is tested against the evidence for the service's current phase; one that only applied in earlier phases is tested against the evidence for the last of them.

| Area | Guardrails | Must |
|---|---|---|
| Choosing technology | 6 | 3 |
| Hosting and platforms | 7 | 1 |
| Software development | 9 | 1 |
| APIs and integration | 8 | 1 |
| Identity and access | 6 | 5 |
| Data | 11 | 2 |
| Security | 9 | 8 |
| Observability and operations | 7 | 1 |
| Front end and accessibility | 7 | 3 |
| Open source and working in the open | 5 | 1 |
| Artificial intelligence | 11 | 3 |
| Sustainability | 5 | 0 |
| Products and platforms | 4 | 0 |
| Digital first and end-to-end services | 3 | 0 |
| Field working and devices | 4 | 0 |

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-DEFGR-v1.0.md`, holding:

- Defra's ten-point self-assurance checklist, each point ticked only where the assessment shows it met. A point whose guardrails start in a later phase reads "Not yet" and isn't a gap, so a service in discovery or alpha can still come out inside the guardrails. Every box ticked or not yet due means the design is "inside the guardrails" and can proceed with the solution design authority.
- a count by area of guardrails met, partly met, not met, not evidenced and not applicable in this phase
- a row for every guardrail, and a full finding (the evidence Defra expects now, the evidence found, the gap and the route) for each one that applies and isn't met
- the seven guardrails a tool can check in a repository, such as a licence file and Dependabot configuration
- a list of gaps with their routes, and the items only someone inside Defra can confirm

## Usage

```text
/arckit-uk-defra:uk-defra-guardrails 001
/arckit-uk-defra:uk-defra-guardrails 001 --phase beta --repo ../licence-checker
/arckit-uk-defra:uk-defra-guardrails 001 --area hosting-and-platforms
```

With `--repo`, the command looks for a licence, a README, API specifications, decision records, dependency updates, infrastructure regions, identity and logging configuration and accessibility tests. It reads files only, and runs nothing. Secret scanning and branch protection are repository settings, so it asks you to confirm them there.

Where a document says one thing and the code shows another, the code decides. If your DevOps document says the pipeline checks linting and the pipeline in the repository doesn't, that guardrail is Not met, and the assessment says what each one shows. Work you've planned is still Planned, and evidence kept somewhere the command wasn't given is still Not evidenced.

## What it asks

At most two things, and only what the documents leave open:

- the phase, defaulting to the one the documents point to
- the kind of service: a digital service Defra builds, a commercial product, a data platform or a service an arm's length body runs. Defra hasn't yet confirmed which guardrails apply to the last three, so for those it assesses every guardrail and says so.

## Gaps and routes

| Level | If the service doesn't meet it |
|---|---|
| Must | An approved exception from the Technical Design Authority: an exception request (`/arckit-uk-defra:uk-defra-exception`) and an ADR |
| Should | An ADR shared with the solution design authority (`/arckit:adr`) |
| Could | No process |

A gap in a security control also goes through Defra's security exception process, with a security risk record.

## Things it will not do

- Say an exception was granted. Only the Technical Design Authority approves one; the assessment can say one has been drafted.
- Soften a level. A Must the service can't meet stays a Must; the route for it is an exception.

## Related commands

- `/arckit-uk-defra:uk-defra-ai-guardrails`: the eleven AI guardrails in full, which this assessment reuses
- `/arckit-uk-defra:uk-defra-exception` and `/arckit-uk-defra:uk-defra-tda`: the requests a gap may need
- `/arckit-uk-defra:uk-defra-principles`: the principles the guardrails apply
- `/arckit:secure`, `/arckit:dpia` and `/arckit:adr`: the threat model, DPIA and decision records several guardrails ask for
