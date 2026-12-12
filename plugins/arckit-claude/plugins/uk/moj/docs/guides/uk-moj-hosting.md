# MoJ Hosting Decision Guide

> **Command**: `/arckit-uk-moj:uk-moj-hosting` | **Overlay**: [UK Ministry of Justice Overlay](uk-moj-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Records where a Ministry of Justice service should be hosted. The MoJ's hosting standard, "How to host services", says: "At MOJ you must use the Cloud Platform to host your service by default, unless you're advised otherwise by a member of the hosting team." Legacy services use the Modernisation Platform, and teams "should not use other hosting platforms". The Developer Portal's guideline "Choosing a hosting platform" adds a decision tree. The command works out what your service needs and follows both to a platform.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-MOJHOST-v1.0.md`, holding:

- the recommended platform and cloud provider, and why
- each characteristic that decides it, with the evidence: whether the service runs in a container, is stateless, needs PSN, needs EC2, is legacy, is a static site, depends on Azure, is part of HMCTS, or costs more than £30,000 a year to host
- the decision path, step by step. A need for PSN or for EC2 that your documents or code confirm sends the service to the Modernisation Platform even if it runs in a container, as the guideline's own lists say, although its decision tree asks about containers first
- for a legacy service, both pages' words on where it should end up, since they differ
- central payment and cross-charging
- the evidence it gives for the TDA's "Cloud First" item
- the questions to put to the hosting team

## Usage

```text
/arckit-uk-moj:uk-moj-hosting 001
/arckit-uk-moj:uk-moj-hosting 001 --repo ../case-service
```

With `--repo`, it reads your repository without running anything: a Dockerfile, Helm charts, Terraform, Cloud Platform or Modernisation Platform configuration.

## What it asks

At most two things, and only what your documents and repository leave open:

- whether the service needs PSN, EC2 or other non-Kubernetes infrastructure, or to sit next to services in Azure. Anything you don't answer stays "Not known"
- what the service is: a new service that can run in a container, an existing legacy service, or a static site

## Unknowns don't move the service

The Cloud Platform is the default, and only the hosting team can advise a service off it. So a characteristic nobody has confirmed never moves the recommendation: the document says "Cloud Platform unless the hosting team advises otherwise" and lists the question for the hosting team.

## Things it will not do

- Advise a service off the default on a guess.
- Settle a difference between the standard and the portal's guideline. It quotes both and leaves the question to the hosting team.
- Name members of the hosting team. It gives the shared mailbox the standard gives.

## Related commands

- `/arckit:adr`: record the decision
- `/arckit-uk-moj:uk-moj-tda`: the TDA's "Cloud First" item
- `/arckit:finops` and `/arckit:devops`: cost and the pipelines on the chosen platform
