# UK Ministry of Justice Overlay Guide

> **Overlay Origin**: Community-contributed, experimental | **Domain co-maintainer**: recruiting | **ArcKit Version**: [VERSION]

The UK Ministry of Justice Overlay adds nine commands built from the Ministry of Justice's public **technical guidance**, <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance>, published on its Developer Portal. The guidance sets out how the MoJ's Technical Design Authority (TDA) looks at a proposal, how AI is governed in engineering, where services are hosted, the principles and standards its engineers work to, and how services are supported once they are live.

The overlay turns these into ArcKit documents. It is not made or endorsed by the Ministry of Justice.

---

## The nine commands

| Command | What it does | Document |
|---|---|---|
| [`/arckit:uk-moj-tda`](uk-moj-tda.md) | Drafts the architectural, data and security sections of a TDA submission, item by item | `ARC-{NNN}-MOJTDA` |
| [`/arckit:uk-moj-ai-governance`](uk-moj-ai-governance.md) | Assesses an AI system, model or engineering tool against the Engineering AI Governance Framework | `ARC-{NNN}-MOJAIGOV` |
| [`/arckit:uk-moj-hosting`](uk-moj-hosting.md) | Records where a service should be hosted under the hosting standard | `ARC-{NNN}-MOJHOST` |
| [`/arckit:uk-moj-principles`](uk-moj-principles.md) | Adopts the MoJ's principles as the principles every project is checked against | `ARC-000-PRIN` |
| [`/arckit:uk-moj-engineering`](uk-moj-engineering.md) | Checks a repository against the engineering standards, licensing, versioning, naming, Dependabot and accessibility | `audits/ARC-{NNN}-MOJENG-{NNN}` |
| [`/arckit:uk-moj-api`](uk-moj-api.md) | Checks an API against the API design standards and the interoperability page's best practices | `audits/ARC-{NNN}-MOJAPI-{NNN}` |
| [`/arckit:uk-moj-oss-product`](uk-moj-oss-product.md) | Rates a third-party open source product on the five criteria for a truly open source product | `ARC-{NNN}-MOJOSS-{NNN}` |
| [`/arckit:uk-moj-runbook`](uk-moj-runbook.md) | Drafts the service's runbook in the standard's format | `ARC-{NNN}-MOJRUN` |
| [`/arckit:uk-moj-operations`](uk-moj-operations.md) | Decides whether a service needs support out of hours, checks the rota, and tests any planned code freeze | `ARC-{NNN}-MOJOPS` |

## Where to start

1. Run `/arckit:uk-moj-principles` once for the repository. ArcKit's design reviews then check against the MoJ's principles.
2. For a new service, run `/arckit:uk-moj-hosting` early. The Cloud Platform is the default, and the decision feeds the TDA's Cloud First item.
3. If the work uses AI in any form, run `/arckit:uk-moj-ai-governance`. The framework says AI-enabled work goes to the Solution Surgery and then the TDA, which must sign it off before launch.
4. Before you adopt an open source product, run `/arckit:uk-moj-oss-product` on it. The TDA's re-use item asks what you considered.
5. While you build, run `/arckit:uk-moj-engineering` on each repository and `/arckit:uk-moj-api` on each API. Each gets its own numbered document, so a second one never replaces the first.
6. Before the TDA, run `/arckit:uk-moj-tda`. It drafts the answer to each of the 17 items in the submission template's three alignment sections, for you to copy into the MoJ's own template.
7. Before you go live, run `/arckit:uk-moj-operations` to decide on out-of-hours support, then `/arckit:uk-moj-runbook` to write the runbook.

The core ArcKit commands fill most gaps these find: `/arckit:tcop`, `/arckit:secure`, `/arckit:dpia`, `/arckit:ai-playbook`, `/arckit:atrs`, `/arckit:adr`, `/arckit:diagram`, `/arckit:devops`, `/arckit:operationalize` and `/arckit:risk`.

## Before an MoJ team uses ArcKit

The MoJ's Engineering AI Governance Framework says: "As of December 2025, only MOJ-approved AI tools are permitted on MOJ devices", and lists Copilot Chat (secure version), Microsoft Copilot 365, ChatGPT Enterprise and GitHub Copilot. Claude Code, which runs ArcKit as a plugin, is not on that list. ArcKit's core plugin also ships seven MCP servers, each of which sends queries to a service outside the MoJ.

So before using ArcKit for MoJ work, confirm the use with the AI governance champion for your area, turn ArcKit's MCP servers off in the tool's MCP settings (`/mcp` in Claude Code), and put no personal data or sensitive security data in. None of this overlay's commands needs the MCP servers. `/arckit:uk-moj-ai-governance` reports the point in its tools register until it is done.

## Install

```text
/plugin install arckit-uk-moj@arckit-claude
```

It needs the `arckit` core plugin and is off by default, like every overlay.

---

## Source

The overlay quotes the MoJ's text from two public repositories, both under the MIT licence, Crown Copyright (Ministry of Justice): <https://github.com/ministryofjustice/technical-guidance> (the governance, principles and standards pages, snapshot of 30 October 2026) and <https://github.com/ministryofjustice/ministry-of-justice-developer-portal> (the portal's guidelines and products catalogue, snapshot of 10 November 2026). Before writing, each command asks GitHub which commits have touched those sources since the snapshot, and a document records anything that has changed and any page past the review date the MoJ set for it.

The MoJ doesn't number its guidance. The identifiers the overlay uses, such as `MOJ-ARCH-04` for "Cloud First", are ArcKit's, given in page order, and every document says so.

## What it cannot see

The guidance points to MoJ material that isn't public: the TDA Submission Template itself, TDA and Solution Surgery outcomes, the MoJ data catalogue, data sharing agreements, the Security Operations Centre's onboarding, the AI ethics hub, the AI usage guidelines, the current list of approved AI tools, who the AI governance champions are, the hosting team's advice, spend control decisions, the Digital Accessibility team's pages, a repository's settings on GitHub, and a team's on-call rota, pay and shared contacts. The overlay never says what these contain or that a service complies with them. It records each such item as pending, with the role who can confirm it.

Where the MoJ's own pages disagree, the overlay quotes both and leaves the question to whoever owns the guidance. The hosting standard and the portal's newer hosting guideline, for example, say different things about where a legacy service should end up, and the API design standards give their own error format where the interoperability page recommends RFC 9457.

## Status

Every document the overlay writes is AI-assisted. The MoJ's framework says "Users must carefully review AI-generated outputs for accuracy", so documents stay in DRAFT until someone reviews and approves them. The TDA draft is content for the team to present: ArcKit sends nothing and never fills in an outcome.

The overlay is experimental and looking for a co-maintainer from the Ministry of Justice's digital and technology community. Raise issues at <https://github.com/tractorjuice/arc-kit/issues>.
