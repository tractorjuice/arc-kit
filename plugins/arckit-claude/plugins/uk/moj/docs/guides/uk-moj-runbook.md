# MoJ Service Runbook Guide

> **Command**: `/arckit-uk-moj:uk-moj-runbook` | **Overlay**: [UK Ministry of Justice Overlay](uk-moj-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Drafts the runbook for a Ministry of Justice service. The MoJ's standard "Documenting how your service is supported" says: "All services should have a runbook that describes how they are supported, where they are hosted, and how people outside the team can check their health and report an issue." It lists seven mandatory fields and nine optional ones, and asks that "your runbook should be short but clear". The command fills each field from your documents and repository, and checks the draft against the standard.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-MOJRUN-v1.0.md`, holding:

- **the runbook**: the sixteen fields in the standard's order and words, between two markers, ready to copy to wherever you publish it
- a check of each field: filled, pending or not applicable, and where its value came from
- the description's word count (the standard asks for under 50 words) and every acronym, kept or spelled out
- a contacts check: neither contact is an individual's email address or phone number
- a check before you publish: nothing secret, internal or personal in the runbook

## Usage

```text
/arckit-uk-moj:uk-moj-runbook 001
/arckit-uk-moj:uk-moj-runbook 001 --repo ../visit-booking
```

With `--repo`, it reads your repository without running anything: ingress hosts and allow-lists, health check routes, alert rules, and how often you release.

It reads, where they exist, your hosting decision (`/arckit-uk-moj:uk-moj-hosting`), your out-of-hours assessment (`/arckit-uk-moj:uk-moj-operations`), your operational readiness pack (`/arckit:operationalize`), requirements, diagrams and DevOps strategy.

## What it asks

At most three things, and only what your documents leave open:

- your incident response hours, written the way the standard's examples are: `24/7/365`, `Office hours, usually 9am-6pm on working days`
- the shared contact for urgent issues
- whether you will publish the runbook openly, as the standard suggests, or inside the MoJ only

## The rules it keeps

- **The Last review date stays pending.** It records a person checking the runbook is accurate. A draft by an AI tool isn't that check.
- **Shared contacts only.** The standard says a contact "must not be the email address or phone number of an individual on your team". If one of your documents gives a person's email address or number as the support contact, the runbook leaves it out and asks for a shared mailbox, phone line, website or ticketing system.
- **Acronyms a person woken at 3am would understand.** Anything else is spelled out.
- **Nothing invented.** A URL, hours or a contact that no document gives stays `[PENDING: ...]`.
- **Written to be published.** Secrets, internal hostnames and IP ranges, sensitive material and personal data stay out.

## After the draft

A member of the team checks every field, replaces each `[PENDING: ...]`, sets the Last review date and publishes the runbook. The standard then asks you to link to it from your infrastructure tags, so people supporting your infrastructure can find it.

## Related commands

- `/arckit-uk-moj:uk-moj-operations`: whether you need support out of hours, and whether your rota is sustainable
- `/arckit-uk-moj:uk-moj-hosting`: the platform the runbook's hosting environment points to
- `/arckit:operationalize`: the detailed procedures the runbook links to
- `/arckit:diagram`: the services this one relies on, and those that rely on it
