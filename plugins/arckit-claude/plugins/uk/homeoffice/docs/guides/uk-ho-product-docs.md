# Home Office Minimal Documentation Set Guide

> **Command**: `/arckit-uk-homeoffice:uk-ho-product-docs` | **Overlay**: [UK Home Office Engineering Overlay](uk-homeoffice-engineering-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Checks a product's documentation against the Home Office's Minimal documentation set for a product (SEGAS-00003), so that new engineers can get started quickly and knowledge isn't held by only a few people. The standard asks for six things:

1. a description of the product and what it is for, including the team, key stakeholders and incident contacts, the Senior Responsible Owner, user research, the roadmap, business analysis, governance and assurance documents, and the service design package with its incident management process
2. key architectural views
3. a decision log
4. runbooks for expected tasks
5. information about observability: logging, alerting, monitoring and links to the dashboards
6. the build, release and deployment processes

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-HODOCS-v1.0.md`, holding:

- a **documentation index**: one line per required part, linking to where it lives. A new engineer can start from it
- a review of each part: where it lives, whether it is complete, what is missing, and the ArcKit command or the person that fills the gap
- a status for each of the six requirements

## Where it looks

- the project's ArcKit documents (stakeholders, requirements, roadmap, diagrams, decision records, the operational readiness pack, the DevOps strategy)
- the product's repository, if you give it one: `README`, `docs/`, decision record folders, runbooks, deployment documentation
- any links you give it, for documentation kept in a wiki or document store. It records a link it can't open as "Linked, not checked"

The standard doesn't require documentation to be in ArcKit or any particular tool. A part that's kept in a wiki and linked from the index counts.

## Usage

```text
/arckit-uk-homeoffice:uk-ho-product-docs 001
/arckit-uk-homeoffice:uk-ho-product-docs 001 --repo ../visa-checker https://wiki.example/visa-checker
```

## Things it will not do

- Write the missing documents. It points to the command that writes each one (`/arckit:stakeholders`, `/arckit:diagram`, `/arckit:adr`, `/arckit:operationalize`, `/arckit:devops`), because writing a runbook from nothing would invent how the service is run.
- Fill in a name. The Senior Responsible Owner, the team and the incident contacts come from a document or from you.

## Related commands

- `/arckit:operationalize`: runbooks, incident management and observability
- `/arckit:devops`: build, release and deployment
- `/arckit-uk-homeoffice:uk-ho-segas`: the other Home Office standards
