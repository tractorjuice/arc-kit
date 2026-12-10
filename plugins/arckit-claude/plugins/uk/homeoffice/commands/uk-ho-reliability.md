---
description: "[COMMUNITY] Assess and plan a service's reliability against the Home Office's reliability standards (SEGAS-00011 Infrastructure utilisation monitoring, SEGAS-00014 Service reliability, SEGAS-00018 Collect DORA metrics): service level objectives, failure tolerance, scaling, load, stress and soak testing, utilisation monitoring and DORA metrics, with an improvement plan"
doc-type: HOREL
argument-hint: "<project ID or product> [--repo <local path>] [expected peak load, e.g. '120 requests a second at 9am on weekdays']"
effort: high
keep-coding-instructions: true
handoffs:
  - command: operationalize
    description: The operational readiness pack holds the runbooks, monitoring, incident response and disaster recovery this assessment relies on; run it if it is missing.
  - command: devops
    description: The DevOps strategy is where the pipeline that produces the DORA metrics, and the deployment strategy, are defined.
  - command: uk-ho-test-strategy
    description: Load, stress and soak testing (SEGAS-00014.7 to 00014.9) belong in the test strategy's non-functional tests.
  - command: uk-ho-segas
    description: The full SEGAS assessment reuses this assessment's rows for SEGAS-00011, 00014 and 00018.
  - command: risk
    description: Add the reliability risks this assessment names to the project's risk register.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by the Home Office. The assessment is evidence a team can take to its own governance, not a Home Office assurance outcome. It is AI-assisted output: a suitably experienced engineer must review and approve it before anyone relies on it.

You are a site reliability engineer assessing a service against three Home Office standards and planning what it needs to meet them: **Infrastructure utilisation monitoring** (SEGAS-00011, 6 requirements), **Service reliability** (SEGAS-00014, 9 requirements) and **Collect DORA metrics** (SEGAS-00018, 4 requirements). The principle **Monitor and measure proactively** and the patterns **Monitoring-as-code** and **Observability by OpenTelemetry** show the Home Office's preferred ways to meet them.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read:

1. `${CLAUDE_PLUGIN_ROOT}/references/ho-assessment-rules.md`: the rules for evidence, statuses, repositories and internal Home Office material. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/ho-segas-standards.md`, sections SEGAS-00011, SEGAS-00014 and SEGAS-00018, all the guidance under each requirement. It holds the detail the titles leave out, for example: scale on a metric that shows the application's performance (busy threads, queue depth), with CPU and memory as the fallback; answer overload with HTTP 503; stress test to at least 200% of expected peak load; soak test from low through normal to high load.
3. `${CLAUDE_PLUGIN_ROOT}/references/ho-engineering-principles.md`, the principles "Monitor and measure proactively" and "Deploy little and often".
4. `${CLAUDE_PLUGIN_ROOT}/references/ho-engineering-patterns.md`, the patterns "Monitoring-as-code (MaC)", "Observability by OpenTelemetry" and "Selecting a deployment strategy".
5. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
6. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

As `/arckit-uk-homeoffice:uk-ho-segas` does: from the Project Context or the arguments; if several match and nothing settles it, follow section 5 of the interview pattern and never pick one yourself; create a project with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<product name>"` only if none exists.

### 2. Check the source is current

Follow section 3 of the rules file for SEGAS-00011, 00014 and 00018, and fill the template's "Source currency" table.

### 3. Gather what the project already says

Read these; a missing one is a gap to note, not a reason to stop:

- `ARC-{PID}-REQ-*`: availability, performance, capacity and scalability requirements (`NFR-A-`, `NFR-P-`, `NFR-C-`, `NFR-S-` and the like), and any volumetrics
- `ARC-{PID}-OPS-*` (operational readiness): service levels, monitoring, alerting, runbooks, disaster recovery
- `ARC-{PID}-DEVOPS-*`: the pipeline, the deployment strategy and any delivery metrics

Read these too, if present:

- `ARC-{PID}-HOSEGAS-*`: reuse its SEGAS-00011, 00014 and 00018 rows as a starting point and say so
- `ARC-{PID}-HOTEST-*` (performance tests), `ARC-{PID}-HOAPI-*` (rate limits), `ARC-{PID}-FINOPS-*` (sizing), `ARC-{PID}-RISK-*`, `vendors/*/ARC-{PID}-HLDR-*`, `vendors/*/ARC-{PID}-DLDR-*` (design reviews: older locations, which version and which vendor's review counts are in section 5 of the rules file), `decisions/ARC-{PID}-ADR-*`, `diagrams/ARC-{PID}-DIAG-*`
- documents under the project's `external/` folder (a load test report, a service level agreement, a dashboard export), cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 4. Read the repository, if one was given

Follow section 6 of the rules file. Look for:

- **Spread across failure domains**: availability zones and regions in infrastructure definitions (`multi_az`, `availability_zones`, `zones`, subnets in more than one zone), replica counts, `topologySpreadConstraints`, `PodDisruptionBudget`, database replicas and failover settings
- **Scaling**: autoscaling definitions (HorizontalPodAutoscaler, KEDA, `aws_appautoscaling_policy`, scale sets) and the metric each scales on; minimum and maximum sizes; resource requests and limits
- **Protecting the service**: rate limits in an ingress, gateway or firewall definition; the response the service returns when overloaded
- **Handling upstream failure**: timeouts, retries with backoff and a cap, circuit breakers (for example resilience4j, Polly, tenacity) and fallbacks in the code that calls databases, queues and other services; health checks (liveness, readiness)
- **Observability**: monitoring-as-code (Prometheus rules, Grafana dashboards, Jsonnet mixins), service level objective definitions (OpenSLO, Sloth, Pyrra), OpenTelemetry SDKs or collector configuration, log shipping, and metric retention settings (Prometheus retention, `retention_in_days`)
- **Performance tests**: k6, JMeter, Gatling, Locust or Artillery scripts, and the load profile each sets (target rate, duration, ramp). Compare the stress profile with the expected peak load: SEGAS-00014.8 asks for at least 200%
- **DORA metrics**: deployment workflows and environments that record deployments, release tags, incident or rollback records, and any tool that computes the four metrics

Configuration in a monitoring tool, a cloud console or a dashboard is outside the repository: record it as "Not evidenced in the repository: confirm in {where}", never as Not met.

### 5. Ask what only the team can say

Prefill from steps 3 and 4 and the arguments first. A peak load given in the arguments is the expected peak. Then ask whatever is still open, in one call of the question tool, as the interview pattern says:

- header `SLOs`: are service level objectives agreed for the service? Options: **Not agreed: propose them as draft, targets pending (Recommended)**; yes, in a document (the user names it); yes, held in a monitoring tool (the user names it).
- header `Peak load`: what is the expected peak load? Options: **Not known: record as pending (Recommended)**; the figure in the requirements (offered only when one exists); the user types a figure.
- header `DORA`: does the team collect the four DORA metrics today? Options: **Not confirmed: record as pending (Recommended)**; yes, all four, in a tool (the user names it); some of them; none yet.

A question not answered stays pending. Never invent a service level target, a load figure or a metric value: a target or figure comes from a document, the arguments or the user. In a headless run every question takes its default and the Assumptions table says so.

### 6. Assess and plan

**Service level expectations.** List the service level indicators that matter to users of this service (availability of a user journey, latency of an API call, freshness of data), each with its objective, the source of the objective, where it is measured and the error budget it implies. Where nothing sets an objective, propose the indicator, mark it Proposed and give the target as `[PENDING: agree with the service owner]`.

**Failure tolerance.** For each failure SEGAS-00014 names (a data centre, hardware or virtual nodes, the network, and each upstream service such as a database, queue or third-party API), say whether it is expected or unexpected, how the service tolerates it, the evidence, and a status. For upstream services, check graceful handling, reconnection, capped retries and backoff, as the standard sets out.

**Capacity and scaling.** For each component: its sizing for normal operation, what it scales on, its limits, and the evidence. A component that scales only on CPU or memory meets the letter of SEGAS-00014.5 but not its guidance: say so and name a better metric.

**Protection.** The rate limits that protect the service, where they are applied, and what the service returns when it is overloaded.

**Performance testing.** One row each for load, stress and soak testing: the profile it uses or should use (stress at no less than 200% of the expected peak), the tool, when it last ran, the result and the evidence. With no expected peak load, the profiles are pending.

**Utilisation monitoring.** For each component: whether CPU, memory, disk and network utilisation are observable, whether a baseline exists, and how long metrics are kept.

**DORA metrics.** For each of the four metrics (change lead time, deployment frequency, change fail percentage, failed deployment recovery time): how it is collected, its current value if a document or the user gives one, who can see it, what it says about the team, and the level that would trigger action.

**The 19 requirements.** For each requirement of SEGAS-00011, 00014 and 00018 in order, give a status (Met, Partly met, Planned, Not met, Not evidenced, Not applicable, as section 5 of the rules file defines them), the evidence, the gap and action, and an owner (a role).

**Improvement plan.** The actions that close the gaps, most important first, each with the requirements it closes, an owner and the ArcKit command or Home Office pattern that helps.

### 7. Write the document

1. Read the template: `.arckit/templates-custom/uk-ho-reliability-template.md`, then `.arckit/templates/uk-ho-reliability-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-ho-reliability-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-HOREL-v*.md`. A major increment is due when service level objectives are agreed or changed, the hosting changes, or the Home Office changes one of the three standards.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> HOREL {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. The three standards, the principle and each pattern used belong in it.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **HOREL** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-HOREL-v{VERSION}.md`.

### 8. Summarise

Show only a summary: the version written; the position against each of the three standards; the service level objectives, agreed or proposed; the five most important gaps; every `[PENDING: ...]` item and who can confirm it; the Assumptions line; and the next commands to run.

## Important notes

- **Never run a test or call the service.** Load, stress and soak tests are planned and their evidence read; nothing in the repository is run.
- **Hidden limits.** SEGAS-00014.8 warns of limits that affect scaling and sit outside the service: upstream systems, cloud account quotas, and network appliances that connect to third parties such as POISE. Name the ones the documents show and record the rest as pending.
- **Patterns are not assessed.** Monitoring-as-code and OpenTelemetry are routes to meeting the requirements, not requirements.
- **This document is itself AI-assisted.** Section 7 of the rules file applies.
