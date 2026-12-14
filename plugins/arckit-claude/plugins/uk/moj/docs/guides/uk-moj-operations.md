# MoJ Out-of-Hours Support Assessment Guide

> **Command**: `/arckit-uk-moj:uk-moj-operations` | **Overlay**: [UK Ministry of Justice Overlay](uk-moj-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Assesses how a Ministry of Justice service is supported outside office hours, and whether a planned code freeze is justified. The MoJ's standard "Supporting services out of hours" says: "To run a sustainable out of hours rota, you must first ensure that either" the team has enough staff ("realistically this means at least six people, ideally eight") and can pay them, or has budget for a third party it can train. It then sets ten core criteria for the rota. Its standard "Avoid code freezes" says teams "should avoid code freezes whenever possible", and sets six conditions under which one may still be appropriate.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-MOJOPS-v1.0.md`, holding:

- what the evidence says about the need for out-of-hours support: the four kinds of issue the standard names, weighed against the service's robustness and when it is used. The decision stays the service owner's
- whether the team can support the service sustainably, on its own staff, through a third party or on a shared rota. Where it can't, the standard's advice to escalate the risk
- each person's share of on-call time, worked out from the rota, against the 50% limit and the 30% ideal
- the ten core criteria for the rota (`MOJ-OOH-01` to `MOJ-OOH-10`), each with a status and its evidence, and the "ideally" parts reported apart as recommendations
- how incidents reach the people on call: a paging tool with primary and secondary escalation, never a personal phone number
- for a planned code freeze, the six conditions (`MOJ-FRZ-01` to `MOJ-FRZ-06`), all of which must hold
- the actions, the questions to confirm and the assumptions

## Usage

```text
/arckit-uk-moj:uk-moj-operations 001
/arckit-uk-moj:uk-moj-operations 001 --freeze "two weeks over Christmas across all case services"
```

## What it asks

At most four things, and only what your documents leave open:

- which kinds of issue an outage out of hours could cause. Anything you don't answer stays "Not known"
- how many people are able to go on the rota
- whether there is budget for a third party to provide support
- whether a code freeze is planned

## Unknowns decide nothing

Whether a service needs out-of-hours support is the service owner's call, and the standard says "Not all services need out of hours support". So an issue nobody has answered neither makes support necessary nor rules it out: the document marks it "Not known" and lists it as a question for the service owner.

## Things it will not do

- Decide whether the service needs out-of-hours support. It sets out the evidence for the service owner.
- Recommend a rota that puts anyone on call half the time or more to keep a service covered.
- Copy a phone number, personal email address or name given as a way to reach someone on call. It names the role and the document.
- Treat a code freeze as safe because it is short or usual. All six conditions must hold.

## Related commands

- `/arckit-uk-moj:uk-moj-runbook`: the runbook's incident response hours and out-of-hours response types
- `/arckit:operationalize`: the support model and on-call arrangements in an operational readiness pack
- `/arckit:risk`: escalate the risk where the team can't support the service sustainably
- `/arckit:plan`: plan the work to meet the criteria, or to make a code freeze unnecessary
