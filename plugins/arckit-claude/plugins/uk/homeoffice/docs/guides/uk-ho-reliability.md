# Home Office Service Reliability Assessment Guide

> **Command**: `/arckit-uk-homeoffice:uk-ho-reliability` | **Overlay**: [UK Home Office Engineering Overlay](uk-homeoffice-engineering-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Assesses how reliable a service is, and plans what it needs, against three Home Office standards:

- **Infrastructure utilisation monitoring** (SEGAS-00011): CPU, memory, disk and network use can be seen against agreed service levels, and the history is kept
- **Service reliability** (SEGAS-00014): the service survives losing a data centre, a server, the network or a database; it is sized and scales on the right signal; it protects itself from too many requests; and it is load, stress and soak tested
- **Collect DORA metrics** (SEGAS-00018): the team measures change lead time, deployment frequency, change fail percentage and failed deployment recovery time, understands them and acts when they drop

It uses the Home Office's principle "Monitor and measure proactively" and its patterns for monitoring-as-code and OpenTelemetry as routes to meeting them.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-HOREL-v1.0.md`, holding:

- service level objectives, agreed or proposed, with where each target comes from
- how the service tolerates each kind of failure, including each database and service it depends on
- sizing, scaling and the limits that protect the service
- load, stress and soak tests, with stress set at no less than twice the expected peak, as the standard asks
- utilisation monitoring and the four DORA metrics
- a status, evidence, gap and owner for each of the 19 requirements, and an improvement plan

## Usage

```text
/arckit-uk-homeoffice:uk-ho-reliability 001
/arckit-uk-homeoffice:uk-ho-reliability 001 --repo ../visa-checker 120 requests a second at 9am on weekdays
```

With `--repo`, the command reads infrastructure definitions, autoscaling and rate-limit settings, monitoring-as-code, and load test scripts. It runs nothing.

## What it asks

Three things only the team knows. Each defaults to "not confirmed", which the document records as pending:

- whether service level objectives are agreed
- the expected peak load
- whether the team collects the DORA metrics today

## Things it will not do

- Invent a service level target, a load figure or a metric value.
- Run a test or call the service.
- Mark something Not met because it lives in a monitoring tool or cloud console the command can't see. It records it as not evidenced, with where to check.

## Related commands

- `/arckit:operationalize`: runbooks, monitoring, incident response and disaster recovery
- `/arckit:devops`: the pipeline that produces the DORA metrics
- `/arckit-uk-homeoffice:uk-ho-test-strategy`: where load, stress and soak testing sit among the other tests
- `/arckit:risk`: record the reliability risks
