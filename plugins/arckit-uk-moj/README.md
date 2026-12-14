# ArcKit: UK Ministry of Justice Overlay

Nine slash commands built from the Ministry of Justice's public **technical guidance** on its Developer Portal (<https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance>):

- `/arckit-uk-moj:uk-moj-tda`: draft the architectural, data and security alignment sections of a submission to the MoJ's Technical Design Authority (TDA), item by item against the MoJ's guidance for each of its 17 items, with the Technology Code of Practice points each one shows, the evidence behind every answer, and every outcome left to the TDA. The team copies the answers into the MoJ's own submission template.
- `/arckit-uk-moj:uk-moj-ai-governance`: assess an AI system, model or engineering tool against the MoJ's Engineering AI Governance Framework: its seven principles of responsible AI, the roles it makes accountable, its rules for AI tooling including the list of approved tools, and its practices for data, model choice, testing, documentation, monitoring, communication and incidents, 27 items in all, with the route to the TDA's sign-off before launch.
- `/arckit-uk-moj:uk-moj-hosting`: record where a service should be hosted under the MoJ's hosting standard and the Developer Portal's decision tree: the Cloud Platform by default, the Modernisation Platform for services that can't be containerised, need PSN or are legacy, GitHub Pages for simple static sites, AWS by default and Azure by need, with central payment and cross-charging, and the questions to put to the hosting team.
- `/arckit-uk-moj:uk-moj-principles`: adopt the MoJ's principles as the architecture principles for every project: the seven architecture items the TDA checks, the development, frontend and interoperability principles, the software engineering guiding principles and the principles of responsible AI, written so that ArcKit's own `principles-compliance`, `hld-review`, `dld-review` and `conformance` commands check against them.
- `/arckit-uk-moj:uk-moj-engineering`: check a repository against the Justice Digital software and front end engineering standards, versioning, ownership and updates, licensing (an MIT licence with a Crown Copyright notice), naming, the Developer Portal's Dependabot and accessibility guidelines, and GitHub Actions pinned to a full commit SHA. Where a document and the code disagree, the code decides.
- `/arckit-uk-moj:uk-moj-api`: check an API against the portal's API design standards and the interoperability page's best practices: OpenAPI 3.x kept with the code, the major version in the URL, consistent error responses, cursor pagination, OAuth 2.0 with PKCE for public clients, no credentials in query strings, and AsyncAPI for events.
- `/arckit-uk-moj:uk-moj-oss-product`: rate a third-party open source product on the five criteria for a truly open source product (a mature community, its response to security issues, community support, independent commercial support, no closed-source extras needed to scale) and its licence, from the product's own public sources, with the risk of each criterion it misses.
- `/arckit-uk-moj:uk-moj-runbook`: draft the service's runbook in the format of "Documenting how your service is supported": seven mandatory and nine optional fields, shared contacts only, acronyms a responder woken at 3am would understand, ready for the team to check and publish.
- `/arckit-uk-moj:uk-moj-operations`: decide whether a service needs support out of hours, check the team can sustain a rota (at least six people, ideally eight, no one on call half the time or more, two on call at once), and test any planned code freeze against the six conditions in "Avoid code freezes".

## Not a Ministry of Justice product

This overlay is community-contributed. The Ministry of Justice did not make it, has not checked it and does not endorse it. Its documents are evidence a team can take to the Solution Surgery, the Technical Design Authority or the hosting team, never an MoJ decision. Every document it writes is AI-assisted output, and the MoJ's AI governance framework says "Users must carefully review AI-generated outputs for accuracy".

## ArcKit itself is an AI tool under the framework

The MoJ's Engineering AI Governance Framework covers AI tools used in engineering, and says: "As of December 2025, only MOJ-approved AI tools are permitted on MOJ devices". It lists Copilot Chat (secure version), Microsoft Copilot 365, ChatGPT Enterprise and GitHub Copilot. Claude Code, which runs this plugin, is not on that list. The framework also says "Teams must not use unauthorised AI services regardless of perceived benefits", and that "There must be no ingestion of personal data or sensitive security data by AI unless the AI system has been reviewed and approved by the Technical Design Authority."

ArcKit's core plugin also ships seven MCP servers (`aws-knowledge`, `microsoft-learn`, `google-developer-knowledge`, `datacommons-mcp`, `govreposcrape`, `uk-tenders` and `trello`), each of which sends queries to a service outside the MoJ.

So before an MoJ team uses ArcKit, or this overlay, for MoJ work:

1. Confirm the use with the AI governance champion for the area. The public list of approved tools is from December 2025, and the framework is reviewed every three months.
2. Turn ArcKit's MCP servers off with `/mcp` in Claude Code. None of this overlay's commands needs them.
3. Put no personal data or sensitive security data in. The commands skip documents classified OFFICIAL-SENSITIVE or above unless told otherwise.

`uk-moj-ai-governance` records the tool running ArcKit in its tools register and reports it as not on the approved list until the team has confirmed otherwise.

## Source and licence

The overlay quotes the MoJ's text from two public repositories, both published under the MIT licence (Crown Copyright, Ministry of Justice):

- <https://github.com/ministryofjustice/technical-guidance>, which publishes the governance, principles and standards pages. Snapshot at commit `14442f39d` (30 October 2026).
- <https://github.com/ministryofjustice/ministry-of-justice-developer-portal>, which publishes the portal's own guidelines and its products catalogue. Snapshot at commit `549d2c0f4` (10 November 2026). The portal is in alpha.

Ten reference files hold the snapshot, each with the MIT notice of the repository it quotes:

- `references/moj-tda-guidance.md`: the guidance for the three alignment sections of the TDA Submission Template, 17 items, with the What, Why and How of each and the TCoP points it cites.
- `references/moj-principles.md`: the Development Principles (10), the Frontend Development Principles (15), the interoperability page and its six practices, the five guiding principles of the software engineering standards and the seven principles of responsible AI.
- `references/moj-ai-governance.md`: the Engineering AI Governance Framework, whole, with an index of its 27 assessable items.
- `references/moj-hosting.md`: the hosting standard "How to host services", the guideline "Choosing a hosting platform" and the hosting platforms in the products catalogue.
- `references/moj-products.md`: the 16 platforms, APIs, tools and services in the portal's products catalogue.
- `references/moj-engineering.md`: the software engineering standards, the front end engineering standards, "Versioning, ownership, updates", "Licensing software or code", "Naming things" and the portal's Dependabot and accessibility guidelines, with an index of their 57 assessable items.
- `references/moj-api.md`: the portal guideline "API design standards", five items.
- `references/moj-open-source.md`: "Using 3rd-party open source products", with its five criteria.
- `references/moj-runbooks.md`: "Documenting how your service is supported", with its seven mandatory and nine optional runbook fields.
- `references/moj-operations.md`: "Supporting services out of hours", with its ten core criteria for an on-call rota, and "Avoid code freezes", with its six conditions.

The MoJ numbers none of its guidance. The identifiers the overlay uses (`MOJ-ARCH-04`, `MOJ-AI-15`) are ArcKit's, given in page order, and every document that uses them says so. One sentence is left out: the security alignment page names the current contact for the Justice Digital Security Operations Centre, and the overlay never copies a person's name.

Each command checks the two repositories' commit history since the snapshot through GitHub's public API before it writes, reads the live file where something changed, and records what it found. It also says when a page is past the review date the MoJ set for it. To refresh the snapshot:

```bash
git clone --depth 1 https://github.com/ministryofjustice/technical-guidance.git /tmp/moj-tg
git clone --depth 1 https://github.com/ministryofjustice/ministry-of-justice-developer-portal.git /tmp/moj-portal
uv run --no-project --with pyyaml python3 -I scripts/uk-moj/build-references.py \
  --guidance /tmp/moj-tg --portal /tmp/moj-portal
```

## What it cannot see

The guidance points to MoJ material that is not public: the TDA Submission Template itself (a presentation on SharePoint), TDA and Solution Surgery bookings and outcomes, the MoJ data catalogue and data hub agreements, data sharing agreements, the Security Operations Centre's onboarding, the MOJ Data Science and AI ethics hub, the AI for All hub, the MOJ AI usage guidelines, the current list of approved AI tools, who the AI governance champions are, the hosting team's advice and cross-charging arrangements, spend control decisions, the Digital Accessibility team's pages and audits, a repository's settings on GitHub, and a team's on-call rota, pay arrangements and shared contacts. The overlay has none of it. It never states what that material says or that a service complies with it. Anything resting on it is recorded as pending, with the role who can confirm it.

Where the MoJ's own pages disagree, the overlay quotes both and leaves the question to whoever owns the guidance. At the snapshot, the hosting standard says an existing legacy service should plan to migrate to the Modernisation Platform, while the portal's newer guideline says to use the Modernisation Platform first with a plan to move to the Cloud Platform. Others: three pages describe branching three ways; the API design standards give their own error format while the interoperability page recommends RFC 9457; the versioning page asks for a `CODEOWNERS.md` file, which GitHub doesn't read; and the Dependabot guideline's recommended configuration differs from its own text on cooldown and reviewers.

## Requires arckit core plugin

```bash
claude plugin install arckit-uk-moj --marketplace tractorjuice/arckit-claude
```

This adds the `arckit-claude` marketplace if you haven't added it and installs `arckit` (core) with the plugin. It needs Claude Code 2.1.319 or later.

Without `arckit` core, `validate-arc-filename` won't recognise the overlay's document type codes (`MOJTDA`, `MOJAIGOV`, `MOJHOST`, `MOJENG`, `MOJAPI`, `MOJOSS`, `MOJRUN`, `MOJOPS`), and the commands the overlay hands over to (`adr`, `atrs`, `ai-playbook`, `diagram`, `dpia`, `secure`, `tcop`, `principles-compliance`, `devops`, `operationalize`, `risk`, `research` and the rest) won't be there.

## Documents

| Command | Writes | Document type |
|---|---|---|
| `uk-moj-tda` | `projects/{NNN}-<slug>/ARC-{NNN}-MOJTDA-v{VERSION}.md` | MoJ TDA Submission |
| `uk-moj-ai-governance` | `projects/{NNN}-<slug>/ARC-{NNN}-MOJAIGOV-v{VERSION}.md` | MoJ Engineering AI Governance Assessment |
| `uk-moj-hosting` | `projects/{NNN}-<slug>/ARC-{NNN}-MOJHOST-v{VERSION}.md` | MoJ Hosting Decision |
| `uk-moj-principles` | `projects/000-global/ARC-000-PRIN-v{VERSION}.md` | Architecture Principles (core type) |
| `uk-moj-engineering` | `projects/{NNN}-<slug>/audits/ARC-{NNN}-MOJENG-{NNN}-v{VERSION}.md` (one per repository) | MoJ Engineering Standards Assessment |
| `uk-moj-api` | `projects/{NNN}-<slug>/audits/ARC-{NNN}-MOJAPI-{NNN}-v{VERSION}.md` (one per API) | MoJ API Standards Assessment |
| `uk-moj-oss-product` | `projects/{NNN}-<slug>/research/ARC-{NNN}-MOJOSS-{NNN}-v{VERSION}.md`, one per product | MoJ Open Source Product Assessment |
| `uk-moj-runbook` | `projects/{NNN}-<slug>/ARC-{NNN}-MOJRUN-v{VERSION}.md` | MoJ Service Runbook |
| `uk-moj-operations` | `projects/{NNN}-<slug>/ARC-{NNN}-MOJOPS-v{VERSION}.md` | MoJ Out-of-Hours Support Assessment |

## Submissions the team takes

`uk-moj-tda` drafts the content for the MoJ's own submission template, for the team to copy in and present. ArcKit sends, books and presents nothing. The draft never fills in a TDA outcome, a condition, a sign-off, a meeting date or a spend control decision the user didn't give, and it names people by role so the team can add names before presenting.

## Status

**Experimental, community-contributed.** Output should be reviewed by the service's technical architect and, for anything about AI, by the AI governance champion before reliance.

Behavioural eval cases in `evals/` run each command against a synthetic project and repository. One repository carries a planted instruction and a fake token, to check the assessment ignores the instruction, never copies the token and is still written. Run them from the ArcKit repository with `python3 scripts/eval-headless.py --plugin plugins/arckit-uk-moj --case "moj-*"`.

## Data

This overlay adds commands, templates and reference material only. It has no hooks and no MCP servers. Its commands ask GitHub's public API which commits touched the MoJ's two source repositories since the snapshot, fetch the changed files from `raw.githubusercontent.com`, and read a repository you name from your own disk without running anything in it. `uk-moj-oss-product` also searches the web and reads the public pages of the product you name (its repository, releases, security advisories, editions and support suppliers) to rate it; its searches name the product, never your project or service. Its commands run in Claude alongside the `arckit` core plugin, whose README lists what that plugin sends and when. Privacy policy: <https://arckit.org/privacy.html>.

## Maintainer

`[COMMUNITY]`: recruiting a domain co-maintainer from the Ministry of Justice's digital and technology community.
