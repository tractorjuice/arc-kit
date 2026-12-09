# Defra Architecture Guardrails

91 guardrails in 14 areas: 26 Must, 61 Should and 4 Could. The eleven artificial intelligence guardrails, GR-AI-01 to GR-AI-11, are in `defra-ai-guardrails.md`. Each guardrail is copied whole, with the metadata Defra keeps for it: the phases it applies in, the roles who lead it, the evidence it expects in each phase, whether a tool can check it, and the Service Standard, Technology Code of Practice and Secure by Design points it supports. Defra marks these guardrails `draft`.

- **Source**: Defra architecture, built from <https://github.com/DEFRA/architecture> at commit `b3036ceb2` (full SHA `b3036ceb2695e15b50d9600cf850d7cd3de6635d`, 2026-10-14).
- **Built by**: `scripts/uk-defra/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
- **Not a Defra document**: ArcKit's community Defra overlay copies this text; Defra did not make, check or endorse the overlay.

## What guardrails are

- **Page**: <https://defra.github.io/architecture/guardrails/>

Guardrails are opinionated, good-practice defaults for designing, building and running services in Defra. They exist so teams can make good decisions quickly, without waiting for permission.

## Why guardrails

- **Page**: <https://defra.github.io/architecture/guardrails/#why-guardrails>

Defra delivers hundreds of services across the core department and its arm's length bodies. Without shared defaults, every team solves the same problems again - hosting, identity, logging, payments - at extra cost and risk. Guardrails:

- **speed teams up** by answering common questions once
- **make governance lighter** - a design that stays inside the guardrails can be self-assured and needs no board
- **make Defra easier to work with** - delivery partners know what we expect before they start
- **reduce risk** by building in security, accessibility, data protection and sustainability from the start

Guardrails are **not** a gate.

> **Not the same as business analysis guardrails**
>
> The [business analysis guardrails](https://digital.defra.gov.uk/business-analysis/guardrails) in the Defra Digital Service Manual are a separate quality framework for business analysis work. The guardrails on this site are architecture guardrails. They are the road with the barriers at the edge: you can drive as fast as you like in the middle.

## How to read a guardrail

- **Page**: <https://defra.github.io/architecture/guardrails/#how-to-read-a-guardrail>

Each guardrail has an identifier, a level, a short rationale and a way to show you meet it.

| Level | Means | If you cannot meet it |
| --- | --- | --- |
| Must | A requirement from law or mandatory government policy, a baseline security control, or a [DDTS doctrine](https://defra.github.io/architecture/principles/doctrine/) non-negotiable. We keep these few. | You need an approved [exception](https://defra.github.io/architecture/governance/exceptions/) from the Technical Design Authority. |
| Should | The strong default. There may be good reasons to differ. | Record why in an [architecture decision record](https://defra.github.io/architecture/governance/architecture-decision-records/) and share it with your solution design authority. |
| Could | Recommended good practice. | No action needed, but we would like to know what worked better. |

Identifiers (for example `GR-HOST-01`) are stable so they can be referenced in decision records, assessments, contracts and statements of work. We never renumber, rename or delete an identifier: a guardrail that is no longer needed is marked deprecated and points to its replacement.

Under each guardrail, **Phases, evidence and status** shows:

- **status** - draft, endorsed by the [Technology Governance Board](https://defra.github.io/architecture/governance/tgb/), or deprecated
- **phases** - when it applies: discovery, alpha, beta or live
- **evidence** - what to show an assessor or your solution design authority to prove you meet it, phase by phase: in discovery the intent or constraint you identified, in alpha the design or plan, in beta what you built and tested, and in live how you operate and review it
- **led by** - the roles that make sure the team meets it, such as content designer or technical architect - see [guardrails by role](https://defra.github.io/architecture/deliver/roles/)
- **automated check** - whether it can be checked by a tool, or needs a person
- the Service Standard, Technology Code of Practice and Secure by Design points it helps you meet, and the DDTS doctrine it applies

The same data is published as [`guardrails.json`](https://defra.github.io/architecture/guardrails.json) for tools and dashboards.

## What the guardrails apply to

- **Page**: <https://defra.github.io/architecture/guardrails/#what-the-guardrails-apply-to>

The guardrails apply to digital services and products that Defra builds, buys or runs. Some, such as [GR-IAM-02](https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-02), name software as a service explicitly.

> **To be confirmed**
>
> **TODO:** which guardrails apply to commercial off-the-shelf products and to data and reporting platforms. The [architecture guidance](https://digital.defra.gov.uk/architecture) in the Defra Digital Service Manual says it may not apply to deploying commercial off-the-shelf software or building a data or reporting platform.

### Arm's length bodies

> **To be confirmed**
>
> **TODO:** whether the guardrails apply to Defra's arm's length bodies as well as the core department, and any differences by area. Each area page links here until its applicability is confirmed; record the answer in that page's `applicability` front matter.

## Self-assure in 10 minutes

- **Page**: <https://defra.github.io/architecture/guardrails/#self-assure-in-10-minutes>

Use this checklist at the end of discovery, at each phase gate and before any significant change. If you can tick every box you are **inside the guardrails** and can proceed with your [solution design authority](https://defra.github.io/architecture/governance/solution-design-authorities/).

- The service maps to one or more [business capabilities](https://defra.github.io/architecture/handrail/business-capabilities/) and we have checked the [technology capabilities](https://defra.github.io/architecture/handrail/technology-capabilities/) for something to reuse
- We are hosting on a strategic platform (`GR-HOST-01`) or have an agreed exception
- Code is in a Defra GitHub organisation and public unless there is a recorded reason (`GR-OPEN-01`)
- We use the strategic identity services for customers and staff (`GR-IAM-01`, `GR-IAM-02`)
- Our APIs are documented with OpenAPI or AsyncAPI (`GR-API-02`)
- We know who owns each data set we create or use, and we use authoritative sources (`GR-DATA-01`, `GR-DATA-02`)
- We have a current threat model (`GR-SEC-02`) and a DPIA where personal data is involved (`GR-DATA-06`)
- Logs, metrics and alerts flow to the platform's observability tooling (`GR-OPS-01`)
- The service meets WCAG 2.2 AA and uses the GOV.UK Design System (`GR-FE-01`, `GR-FE-02`)
- Significant decisions are recorded as ADRs (`GR-DEV-09`)

Ticked every box? Great - carry on, and record it. Not sure, or found a gap? Use the [decision check](https://defra.github.io/architecture/governance/decision-check/) to find the right route.

## How guardrails change

- **Page**: <https://defra.github.io/architecture/guardrails/#how-guardrails-change>

Guardrails are owned by the architecture team, reviewed by the [Technical Design Authority](https://defra.github.io/architecture/governance/tda/) and approved by the [Technology Governance Board](https://defra.github.io/architecture/governance/tgb/). Anyone can propose a change:

1. Open an issue or pull request in [the repository](https://github.com/DEFRA/architecture) describing the change and why.
2. The architecture team triages it within two weeks.
3. Minor clarifications are merged directly. New or changed **Must** guardrails go to the TDA for review and to the TGB for approval.
4. Changes are listed in [what's new](https://defra.github.io/architecture/about/changelog/).

> **Repeated exceptions are a signal**
>
> If several teams need the same exception, the guardrail is probably wrong. We review exceptions every quarter and change guardrails when they get in the way.

## Guardrails a tool can check

- **Page**: <https://defra.github.io/architecture/deliver/guardrail-check/>

| Guardrail | Check |
| --- | --- |
| [GR-OPEN-02 Licence clearly](https://defra.github.io/architecture/guardrails/open-source/#gr-open-02) | A `LICENCE` file with the Open Government Licence or MIT licence |
| [GR-DEV-08 Document as you go](https://defra.github.io/architecture/guardrails/software-development/#gr-dev-08) | The README explains how to run, test and deploy the service, and links to its ADRs |
| [GR-API-02 Describe APIs with open specifications](https://defra.github.io/architecture/guardrails/apis-and-integration/#gr-api-02) | OpenAPI 3 and AsyncAPI documents in the repository are well formed |
| [GR-OPEN-03 Publish safely](https://defra.github.io/architecture/guardrails/open-source/#gr-open-03) | Secret scanning and push protection are on |
| [GR-DEV-03 Protect the main branch](https://defra.github.io/architecture/guardrails/software-development/#gr-dev-03) | The default branch is protected |
| [GR-DEV-06 Manage dependencies actively](https://defra.github.io/architecture/guardrails/software-development/#gr-dev-06) | Dependabot or Renovate is configured |
| [GR-DEV-09 Record significant decisions as ADRs](https://defra.github.io/architecture/guardrails/software-development/#gr-dev-09) | Decision records in `docs/adr` |

Each check passes, fails or is unknown - for example when the token cannot read a repository setting, or the repository has no API. The report goes in the job summary, and the step fails only when a check fails.

The same checks are listed as the **automated check** for each guardrail in the [guardrail library](https://defra.github.io/architecture/guardrails/library/).

> **Passing is not the same as meeting the guardrails**
>
> Most guardrails need a person to judge them - whether an API is secure, or a design suits its users. The check catches the basics so that conversations with your solution design authority can focus on what matters.

## Index

| ID | Guardrail | Level | Area | Phases | Lead roles |
|---|---|---|---|---|---|
| GR-TECH-01 | Look for something to reuse first | Must | Choosing technology | discovery, alpha | technical-architect |
| GR-TECH-02 | Buy commodity, build differentiating | Should | Choosing technology | discovery, alpha | technical-architect, product-manager |
| GR-TECH-03 | Plan your exit before you enter | Should | Choosing technology | alpha, beta, live | technical-architect, delivery-manager |
| GR-TECH-04 | Assess SaaS before you adopt it | Must | Choosing technology | discovery, alpha | security-architect, technical-architect |
| GR-TECH-05 | Prefer open standards and portable technology | Should | Choosing technology | alpha | technical-architect |
| GR-TECH-06 | Get spend approval early | Must | Choosing technology | discovery | delivery-manager, product-manager |
| GR-HOST-01 | Use Defra's strategic delivery platform by default | Must | Hosting and platforms | discovery, alpha, beta, live | technical-architect |
| GR-HOST-02 | Public cloud first | Should | Hosting and platforms | alpha, beta, live | technical-architect |
| GR-HOST-03 | Everything as code | Should | Hosting and platforms | beta, live | developer |
| GR-HOST-04 | Use managed services before self-managed | Should | Hosting and platforms | alpha, beta | technical-architect, developer |
| GR-HOST-05 | Consistent, disposable environments | Should | Hosting and platforms | alpha, beta, live | developer |
| GR-HOST-06 | Host data in the UK | Should | Hosting and platforms | alpha, beta, live | technical-architect, security-architect |
| GR-HOST-07 | Design for the resilience the service needs | Should | Hosting and platforms | alpha, beta, live | technical-architect, product-manager |
| GR-DEV-01 | Use the supported languages and frameworks | Should | Software development | alpha | technical-architect, developer |
| GR-DEV-02 | All code in Defra source control | Must | Software development | alpha, beta, live | developer, delivery-manager |
| GR-DEV-03 | Protect the main branch | Should | Software development | alpha, beta, live | developer |
| GR-DEV-04 | Continuous integration and delivery | Should | Software development | beta, live | developer |
| GR-DEV-05 | Automated testing at the right levels | Should | Software development | alpha, beta, live | developer |
| GR-DEV-06 | Manage dependencies actively | Should | Software development | beta, live | developer |
| GR-DEV-07 | Follow shared coding standards | Should | Software development | alpha, beta, live | developer |
| GR-DEV-08 | Document as you go | Should | Software development | alpha, beta, live | developer |
| GR-DEV-09 | Record significant decisions as ADRs | Should | Software development | discovery, alpha, beta, live | technical-architect |
| GR-API-01 | API first | Should | APIs and integration | alpha, beta | technical-architect |
| GR-API-02 | Describe APIs with open specifications | Should | APIs and integration | alpha, beta, live | developer |
| GR-API-03 | Follow government API standards | Should | APIs and integration | alpha, beta, live | developer, technical-architect |
| GR-API-04 | Version and deprecate deliberately | Should | APIs and integration | beta, live | technical-architect, product-manager |
| GR-API-05 | No integration through shared databases | Should | APIs and integration | alpha, beta, live | technical-architect |
| GR-API-06 | Use events for change notifications | Should | APIs and integration | alpha, beta | technical-architect, developer |
| GR-API-07 | Secure every API | Must | APIs and integration | alpha, beta, live | security-architect, developer |
| GR-API-08 | Make APIs discoverable | Should | APIs and integration | beta, live | technical-architect |
| GR-IAM-01 | Use the strategic customer identity services | Must | Identity and access | discovery, alpha, beta, live | technical-architect, service-designer |
| GR-IAM-02 | Staff sign in with Microsoft Entra ID | Must | Identity and access | beta, live | technical-architect |
| GR-IAM-03 | Authorise on least privilege | Must | Identity and access | beta, live | security-architect, developer |
| GR-IAM-04 | Separate authentication from authorisation | Should | Identity and access | alpha, beta | developer, technical-architect |
| GR-IAM-05 | No secrets in code | Must | Identity and access | alpha, beta, live | developer |
| GR-IAM-06 | Privileged access is controlled and audited | Must | Identity and access | beta, live | security-architect |
| GR-DATA-01 | Every data set has an owner | Should | Data | alpha, beta, live | data-architect, product-manager |
| GR-DATA-02 | Use authoritative sources | Should | Data | discovery, alpha, beta, live | data-architect |
| GR-DATA-03 | Use agreed data standards and identifiers | Should | Data | alpha, beta | data-architect |
| GR-DATA-04 | Collect once, share safely | Should | Data | alpha, beta | service-designer |
| GR-DATA-05 | Describe your data | Should | Data | beta, live | data-architect |
| GR-DATA-06 | Protect personal data by design | Must | Data | discovery, alpha, beta, live | data-architect, product-manager |
| GR-DATA-07 | Open by default | Should | Data | beta, live | data-architect, product-manager |
| GR-DATA-08 | Manage data quality | Should | Data | beta, live | data-architect, performance-analyst |
| GR-DATA-09 | Retain and dispose of records properly | Must | Data | beta, live | data-architect |
| GR-DATA-10 | Handle research data safely | Should | Data | discovery, alpha, beta, live | user-researcher |
| GR-DATA-11 | No real personal data in prototypes | Should | Data | discovery, alpha, beta | interaction-designer, user-researcher, developer |
| GR-SEC-01 | Follow Secure by Design | Must | Security | discovery, alpha, beta, live | security-architect |
| GR-SEC-02 | Keep a current threat model | Must | Security | alpha, beta, live | security-architect, developer |
| GR-SEC-03 | Classify information | Must | Security | discovery, alpha | security-architect, data-architect |
| GR-SEC-04 | Encrypt in transit and at rest | Must | Security | beta, live | developer, security-architect |
| GR-SEC-05 | Scan continuously and fix quickly | Must | Security | beta, live | developer |
| GR-SEC-06 | Test before go-live and after major change | Must | Security | beta, live | security-architect, delivery-manager |
| GR-SEC-07 | Log for detection and response | Must | Security | beta, live | developer, security-architect |
| GR-SEC-08 | Protect the supply chain | Should | Security | alpha, beta, live | security-architect, developer |
| GR-SEC-09 | Manage risk explicitly | Must | Security | alpha, beta, live | security-architect, product-manager |
| GR-OPS-01 | Use the platform's observability tooling | Should | Observability and operations | beta, live | developer |
| GR-OPS-02 | Log in a structured, safe way | Should | Observability and operations | beta, live | developer |
| GR-OPS-03 | Define and measure service levels | Should | Observability and operations | beta, live | product-manager, performance-analyst, technical-architect |
| GR-OPS-04 | Health checks and graceful degradation | Should | Observability and operations | beta, live | developer, interaction-designer |
| GR-OPS-05 | Be ready for live before you go live | Must | Observability and operations | beta, live | delivery-manager, product-manager |
| GR-OPS-06 | Learn from incidents | Should | Observability and operations | live | delivery-manager |
| GR-OPS-07 | Measure performance and cost | Should | Observability and operations | beta, live | performance-analyst, product-manager |
| GR-FE-01 | Meet WCAG 2.2 AA | Must | Front end and accessibility | alpha, beta, live | interaction-designer, developer |
| GR-FE-02 | Use the GOV.UK Design System | Must | Front end and accessibility | alpha, beta, live | interaction-designer, developer |
| GR-FE-03 | Progressive enhancement | Should | Front end and accessibility | alpha, beta | developer, interaction-designer |
| GR-FE-04 | Consider forms platforms first | Should | Front end and accessibility | discovery, alpha | service-designer, technical-architect |
| GR-FE-05 | Design for low bandwidth and rural users | Should | Front end and accessibility | alpha, beta | service-designer, user-researcher |
| GR-FE-06 | Support Welsh where required | Must | Front end and accessibility | alpha, beta, live | content-designer |
| GR-FE-07 | Tell users what is happening when things fail or are slow | Should | Front end and accessibility | alpha, beta, live | content-designer, developer, interaction-designer |
| GR-OPEN-01 | Code in the open | Must | Open source and working in the open | alpha, beta, live | developer, delivery-manager |
| GR-OPEN-02 | Licence clearly | Should | Open source and working in the open | alpha, beta, live | developer |
| GR-OPEN-03 | Publish safely | Should | Open source and working in the open | alpha, beta, live | developer, security-architect |
| GR-OPEN-04 | Reuse and contribute back | Should | Open source and working in the open | alpha, beta, live | developer |
| GR-OPEN-05 | Blog and show the thing | Could | Open source and working in the open | discovery, alpha, beta, live | delivery-manager |
| GR-SUS-01 | Consider sustainability in design decisions | Should | Sustainability | discovery, alpha | technical-architect |
| GR-SUS-02 | Right-size and switch off | Should | Sustainability | beta, live | developer |
| GR-SUS-03 | Choose lower-carbon regions and services | Could | Sustainability | alpha | technical-architect |
| GR-SUS-04 | Keep data and pages lean | Should | Sustainability | alpha, beta, live | developer, interaction-designer |
| GR-SUS-05 | Measure and report | Could | Sustainability | live | performance-analyst, technical-architect |
| GR-PROD-01 | Fund and run products, not projects | Should | Products and platforms | alpha, beta, live | product-manager |
| GR-PROD-02 | Name the product owner and service owner | Should | Products and platforms | discovery, alpha, beta, live | product-manager, delivery-manager |
| GR-PROD-03 | Contribute to platforms rather than working around them | Should | Products and platforms | alpha, beta, live | technical-architect, product-manager |
| GR-PROD-04 | Plan for the end of a product's life | Should | Products and platforms | live | product-manager |
| GR-DIG-01 | Challenge paper and manual processes | Should | Digital first and end-to-end services | discovery, alpha | service-designer, user-researcher |
| GR-DIG-02 | Design across organisational boundaries | Should | Digital first and end-to-end services | discovery, alpha, beta | service-designer |
| GR-DIG-03 | Provide assisted digital and offline routes | Should | Digital first and end-to-end services | alpha, beta, live | service-designer, user-researcher |
| GR-FIELD-01 | Choose devices that suit the job | Should | Field working and devices | discovery, alpha | user-researcher, service-designer |
| GR-FIELD-02 | Design field tools to work offline | Should | Field working and devices | alpha, beta, live | interaction-designer, developer |
| GR-FIELD-03 | Manage and secure every device | Should | Field working and devices | alpha, beta, live | security-architect |
| GR-FIELD-04 | Check connectivity before you design | Could | Field working and devices | discovery, alpha | user-researcher, technical-architect |

## Choosing technology

- **Page**: <https://defra.github.io/architecture/guardrails/choosing-technology/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-03, GR-PRIN-01

How to decide whether to reuse, buy or build - and how to avoid being stuck with the choice.

### GR-TECH-01 Look for something to reuse first

**Must** Before buying or building, check the [technology capability catalogue](https://defra.github.io/architecture/handrail/technology-capabilities/) and cross-government components for something that already meets the need.

**Why:** Duplicate capabilities multiply cost, security risk and support effort.

**How to meet it:** Record in your ADR which strategic options you considered and why they did or did not fit. If a strategic option is close but not quite right, talk to the owning platform team before building around it.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | technical-architect |
| Evidence | ADR listing the reuse options considered from the technology capability catalogue and cross-government components |
| Automated check | manual |
| Service Standard points | 13 |
| Technology Code of Practice points | 8 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Existing Defra and cross-government options for the need identified from the technology capability catalogue |
| alpha | ADR recording the reuse options considered and why they did or did not fit |
| significant-change | ADR showing reuse options considered for any new component |

- **Page**: <https://defra.github.io/architecture/guardrails/choosing-technology/#gr-tech-01>

### GR-TECH-02 Buy commodity, build differentiating

**Should** Buy or use SaaS for commodity needs (email, HR, finance, CRM, document management). Build only where the capability is specific to Defra's mission and no product fits without heavy customisation.

**Why:** Heavily customised products combine the cost of building with the constraints of buying.

**How to meet it:** If you are configuring more than you are using out of the box, stop and reconsider. Prefer configuration over customisation; avoid modifying vendor code.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | technical-architect, product-manager |
| Evidence | Buy or build options appraisal in the ADR or business case |
| Automated check | manual |
| Service Standard points | 11 |
| Technology Code of Practice points | 11 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/choosing-technology/#gr-tech-02>

### GR-TECH-03 Plan your exit before you enter

**Should** Any new product, platform or significant supplier dependency has a documented exit plan covering data export in open formats, contract terms and an estimate of switching cost.

**Why:** Lock-in is sometimes a sensible trade-off, but it must be a deliberate one.

**How to meet it:** Include an exit section in your ADR or business case. Make sure contracts give Defra ownership of its data and the right to export it.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | technical-architect, delivery-manager |
| Evidence | Exit plan covering data export in open formats, contract terms and an estimate of switching cost |
| Automated check | manual |
| Technology Code of Practice points | 11 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Draft exit plan for each new product, platform or significant supplier |
| beta | Exit plan agreed, with contracts giving Defra its data and the right to export it in open formats |
| live | Exit plan reviewed at contract renewal, with switching cost estimated |
| significant-change | Exit plan updated for any new product or supplier |
| retire | Exit plan carried out - data exported in open formats and contracts ended |

- **Page**: <https://defra.github.io/architecture/guardrails/choosing-technology/#gr-tech-03>

### GR-TECH-04 Assess SaaS before you adopt it

**Must** SaaS and third-party hosted products are assessed for security, data protection, data location, accessibility and integration before contract.

**Why:** Supply chain risk is one of the biggest sources of security incidents in government.

**How to meet it:** Use the [Secure by Design](https://defra.github.io/architecture/security/secure-by-design/) supplier assurance activities, complete a DPIA if personal data is involved and confirm the product supports single sign-on with Microsoft Entra ID for staff ([GR-IAM-02](https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-02)).

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | security-architect, technical-architect |
| Evidence | Supplier security assessment, DPIA where personal data is involved, data location, accessibility and single sign-on confirmed before contract |
| Automated check | manual |
| Service Standard points | 9 |
| Technology Code of Practice points | 6, 7, 11 |
| Secure by Design principles | 2 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | SaaS and third-party products under consideration listed, with the assessments they will need |
| alpha | Security, data protection, data location, accessibility and single sign-on assessed before contract |

- **Page**: <https://defra.github.io/architecture/guardrails/choosing-technology/#gr-tech-04>

### GR-TECH-05 Prefer open standards and portable technology

**Should** Choose products and components that use [open standards](https://www.gov.uk/government/publications/open-standards-principles) and can be run on more than one provider.

**Why:** Portability keeps our options open and our commercial position strong.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha |
| Lead roles | technical-architect |
| Evidence | ADR noting the open standards used and how portable the choice is |
| Automated check | manual |
| Service Standard points | 13 |
| Technology Code of Practice points | 4 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/choosing-technology/#gr-tech-05>

### GR-TECH-06 Get spend approval early

**Must** Spend that falls under the [government digital and technology spend control](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) is discussed with the architecture team before procurement starts.

**Why:** Architecture questions raised at the end of a procurement are expensive to answer.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | discovery |
| Lead roles | delivery-manager, product-manager |
| Evidence | Record of the conversation with the architecture team before procurement started |
| Automated check | manual |
| Technology Code of Practice points | 11 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Architecture team consulted before any procurement under spend control starts |
| significant-change | Architecture team consulted before new procurement for the change |

- **Page**: <https://defra.github.io/architecture/guardrails/choosing-technology/#gr-tech-06>

## Hosting and platforms

- **Page**: <https://defra.github.io/architecture/guardrails/hosting-and-platforms/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-03, GR-PRIN-01

Where and how services run. Use the paved road so your team can focus on users rather than infrastructure.

Technology capability [Enabling Platforms](https://defra.github.io/architecture/handrail/technology-capabilities/#enabling-platforms): application hosting and delivery platform.

### GR-HOST-01 Use Defra's strategic delivery platform by default

**Must** New digital services are hosted on the **Defra Core Delivery Platform (CDP)** unless an exception has been agreed.

**Why:** CDP provides secure-by-default hosting, CI/CD, observability, secrets management and protective monitoring once, for everyone. Each team that builds its own platform recreates this at its own cost and risk.

**How to meet it:** In discovery or alpha, work with the Delivery Architecture team to decide whether CDP is right for your service - the expectation is that it will be - and engage the platform team. If CDP cannot meet a requirement (for example specialist compute, a SaaS product or a legacy migration), raise an [exception](https://defra.github.io/architecture/governance/exceptions/) early and tell the platform team - the gap may be something they should solve for everyone.

**In the Defra Digital Service Manual:** [Core Delivery Platform](https://digital.defra.gov.uk/architecture-and-software-development/core-delivery-platform). The manual says a service not on CDP is managed as an exception through the Delivery Architecture team's governance process; how that relates to exceptions on this site is [still being agreed](https://defra.github.io/architecture/governance/exceptions/#exceptions-to-the-software-development-standards).

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | discovery, alpha, beta, live |
| Lead roles | technical-architect |
| Evidence | The service runs on the Core Delivery Platform, or an approved exception |
| Automated check | manual |
| Service Standard points | 11 |
| Technology Code of Practice points | 5, 8 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Platform team engaged, and any hosting needs the Core Delivery Platform might not meet identified |
| alpha | The design runs on the Core Delivery Platform, or an exception has been requested |
| beta | The service runs on the Core Delivery Platform, or under an approved exception |
| live | The service still runs on the platform, and any exception is reviewed before it expires |

- **Page**: <https://defra.github.io/architecture/guardrails/hosting-and-platforms/#gr-host-01>

### GR-HOST-02 Public cloud first

**Should** Where a service cannot use a strategic platform, it is hosted in a Defra-managed public cloud tenancy. New on-premises hosting is not permitted.

**Why:** Government [Cloud First policy](https://www.gov.uk/guidance/government-cloud-first-policy) and Defra's data centre exit.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | technical-architect |
| Evidence | Hosting design showing a Defra-managed public cloud tenancy |
| Automated check | manual |
| Technology Code of Practice points | 5 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Where the platform cannot be used, the hosting design uses a Defra-managed public cloud tenancy |
| beta | The service runs in a Defra-managed public cloud tenancy |
| live | No on-premises hosting introduced |

- **Page**: <https://defra.github.io/architecture/guardrails/hosting-and-platforms/#gr-host-02>

### GR-HOST-03 Everything as code

**Should** Infrastructure, configuration, pipelines and policies are defined as code, version-controlled and deployed through automated pipelines. No manual changes to production.

**Why:** Repeatable, reviewable, recoverable environments. Manual changes cause drift and incidents.

**How to meet it:** Use the platform's provided templates. Where you manage your own infrastructure, use a declarative tool such as Terraform and run drift detection.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer |
| Evidence | Infrastructure, configuration and pipeline code in the repository, and drift detection results |
| Automated check | manual |
| Service Standard points | 14 |
| Secure by Design principles | 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Infrastructure, configuration and pipelines defined as code in the repository, with no manual changes to production |
| live | Drift detection running, and no manual changes to production in the change history |

- **Page**: <https://defra.github.io/architecture/guardrails/hosting-and-platforms/#gr-host-03>

### GR-HOST-04 Use managed services before self-managed

**Should** Prefer managed cloud services (databases, queues, storage) over running your own on virtual machines.

**Why:** Managed services remove patching and much operational toil.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta |
| Lead roles | technical-architect, developer |
| Evidence | Hosting design listing the managed services used |
| Automated check | manual |
| Technology Code of Practice points | 5 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/hosting-and-platforms/#gr-host-04>

### GR-HOST-05 Consistent, disposable environments

**Should** Have at least development, test and production environments, created from the same code, with production data never copied to lower environments unless anonymised.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer |
| Evidence | Environments created from the same code, and how lower environments avoid real personal data |
| Automated check | manual |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/hosting-and-platforms/#gr-host-05>

### GR-HOST-06 Host data in the UK

**Should** Data classified OFFICIAL is held in UK regions unless an assessed and approved exception exists.

**Why:** Data protection, sovereignty and Defra's information risk appetite.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | technical-architect, security-architect |
| Evidence | Data location confirmed for every data store and backup |
| Automated check | manual |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Hosting design places every data store and backup in UK regions |
| beta | Data location confirmed for every data store and backup as built |
| live | Data location checked when new stores or services are added |

- **Page**: <https://defra.github.io/architecture/guardrails/hosting-and-platforms/#gr-host-06>

### GR-HOST-07 Design for the resilience the service needs

**Should** Agree recovery time and recovery point objectives with the service owner, design to them across availability zones, and test recovery at least once a year.

**Why:** Some Defra services, such as flood warnings and disease control, are critical during emergencies - exactly when infrastructure is under stress.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | technical-architect, product-manager |
| Evidence | Agreed recovery time and recovery point objectives, a multi-zone design and the date of the last recovery test |
| Automated check | manual |
| Service Standard points | 14 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Recovery time and recovery point objectives agreed with the service owner, and a design that meets them |
| beta | Multi-zone design built, and recovery tested before go-live |
| live | Recovery tested at least once a year, with the date of the last test |
| significant-change | Recovery objectives and design checked for the change |

- **Page**: <https://defra.github.io/architecture/guardrails/hosting-and-platforms/#gr-host-07>

## Software development

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-01, GR-PRIN-03

How we write, test and ship code so that any Defra team, or any partner, can pick it up and run with it.

> **Looking for detailed coding guidance?**
>
> These guardrails set the boundaries. The [Defra software development standards](https://defra.github.io/software-development-standards/) are the detailed, practical guide to languages, coding style, testing, source control, versioning and release - follow them for day-to-day engineering.

### GR-DEV-01 Use the supported languages and frameworks

**Should** Use Defra's approved technologies and languages for new services so that skills, libraries and support are shared.

The list, and the reasons for each choice, are in [approved technologies and languages](https://digital.defra.gov.uk/software-development#approved-technologies-and-languages) in the Defra Digital Service Manual and in the [Defra software development standards](https://defra.github.io/software-development-standards/). In short: Node.js with hapi for front-end and back-end services, GOV.UK Frontend Nunjucks templates, .NET or Python only where Node.js is not suitable, and no other front-end frameworks. Review approved technologies, and request new ones, on the [Defra Tools Radar](https://eaflood.atlassian.net/jira/software/projects/TR/boards/630), which needs a Defra network and sign-in.

**Why:** A small, well-supported set of technologies makes it easier to move people between teams, share components and support services for the long term.

**How to meet it:** If you need something else, request it through the Tools Radar and record the reason in an ADR, including how the service will be supported after the team moves on. The Delivery Architecture team handles exceptions to the software development standards.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha |
| Lead roles | technical-architect, developer |
| Evidence | ADR recording the reason wherever the service uses a different stack |
| Automated check | manual |
| Service Standard points | 11 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/#gr-dev-01>

### GR-DEV-02 All code in Defra source control

**Must** All source code, including infrastructure and pipeline code written by suppliers, lives in a Defra-owned GitHub organisation from day one.

**Why:** Defra owns what it pays for and must be able to change supplier without losing code or history.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer, delivery-manager |
| Evidence | All source code in a Defra-owned GitHub organisation from the first commit |
| Automated check | manual |
| Service Standard points | 12 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | All code, including prototypes and infrastructure code written by suppliers, in a Defra-owned GitHub organisation from the first commit |
| beta | All source, infrastructure and pipeline code in the Defra GitHub organisation, with nothing held only by a supplier |
| live | All changes made in the Defra GitHub organisation |

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/#gr-dev-02>

### GR-DEV-03 Protect the main branch

**Should** Main branches are protected: changes arrive through pull requests with at least one review and passing automated checks.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer |
| Evidence | Branch protection on the main branch requiring a review and passing checks |
| Automated check | Guardrail check (tools/guardrail-check): default branch protected by branch protection or a ruleset |
| Secure by Design principles | 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Main branch protected from the start, with changes through reviewed pull requests |
| beta | Branch protection requiring at least one review and passing checks |
| live | Branch protection still in place on every repository |

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/#gr-dev-03>

### GR-DEV-04 Continuous integration and delivery

**Should** Every change is built, tested, scanned and deployed by an automated pipeline. Releases to production are small, frequent and reversible.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer |
| Evidence | Pipeline definition in the repository and deployment history |
| Automated check | manual |
| Service Standard points | 14 |
| Secure by Design principles | 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Every change built, tested, scanned and deployed by an automated pipeline, with rollback tested |
| live | Deployment history showing small, frequent, reversible releases |

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/#gr-dev-04>

### GR-DEV-05 Automated testing at the right levels

**Should** Use a balanced set of automated tests - unit, integration/contract, end-to-end journey, accessibility, performance and security - run in the pipeline.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer |
| Evidence | Test results from the pipeline at each level |
| Automated check | manual |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/#gr-dev-05>

### GR-DEV-06 Manage dependencies actively

**Should** Use automated dependency updates and software composition analysis, and keep runtimes on supported versions.

**Why:** Unpatched dependencies are one of the most common ways services are compromised.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer |
| Evidence | Dependabot or Renovate configuration and runtimes on supported versions |
| Automated check | Guardrail check (tools/guardrail-check): Dependabot or Renovate configured |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Dependabot or Renovate configured, software composition analysis in the pipeline, and runtimes on supported versions |
| live | Dependency updates merged promptly and runtimes upgraded before they go out of support |

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/#gr-dev-06>

### GR-DEV-07 Follow shared coding standards

**Should** Use automated linting and formatting, and follow the [Defra software development standards](https://defra.github.io/software-development-standards/), so code looks and behaves consistently across teams.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer |
| Evidence | Linting and formatting checks in the pipeline |
| Automated check | Lint and format checks in the pipeline |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/#gr-dev-07>

### GR-DEV-08 Document as you go

**Should** Each repository has a README explaining what it does, how to run it locally, how to test it and how to deploy it, and links to its ADRs.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer |
| Evidence | README explaining what the service does and how to run, test and deploy it, with links to its ADRs |
| Automated check | Guardrail check (tools/guardrail-check): README sections on running, testing and deploying, and a link to ADRs |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/#gr-dev-08>

### GR-DEV-09 Record significant decisions as ADRs

**Should** Record significant architecture decisions as [architecture decision records](https://defra.github.io/architecture/governance/architecture-decision-records/) (ADRs), kept with the code or linked from the repository's README.

**Why:** the reasons behind a design are lost when people move on. ADRs let the next team, an assessor or a partner taking over the service understand what was decided and why, and change it safely.

**How to meet it:** keep ADRs in a `docs/adr` folder in the service repository, using the [ADR template](https://defra.github.io/architecture/governance/templates/adr/). Write one when you make a decision that is hard to reverse, departs from a guardrail, or that someone will later ask "why did we do this?".

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha, beta, live |
| Lead roles | technical-architect |
| Evidence | ADR log in the repository or linked from its README |
| Automated check | Guardrail check (tools/guardrail-check): ADRs in docs/adr |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/#gr-dev-09>

## APIs and integration

- **Page**: <https://defra.github.io/architecture/guardrails/apis-and-integration/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-05

How services talk to each other and to partners. Good integration lets us reuse capabilities and change one part of Defra without breaking another.

Technology capability [Enabling Platforms](https://defra.github.io/architecture/handrail/technology-capabilities/#enabling-platforms): aPI management and integration.

### GR-API-01 API first

**Should** Design the API for a capability before (or with) the user interface, so other services and partners can use it.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta |
| Lead roles | technical-architect |
| Evidence | API specification written before or alongside the user interface |
| Automated check | manual |
| Service Standard points | 13 |
| Technology Code of Practice points | 9 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/apis-and-integration/#gr-api-01>

### GR-API-02 Describe APIs with open specifications

**Should** Synchronous APIs are described with **OpenAPI 3**, and asynchronous/event interfaces with **AsyncAPI**, kept in the same repository as the code.

**Why:** Machine-readable contracts make APIs discoverable, testable and safe to change.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer |
| Evidence | OpenAPI 3 or AsyncAPI documents in the service repository that match the running API |
| Automated check | Guardrail check (tools/guardrail-check): OpenAPI 3 and AsyncAPI documents present and well formed |
| Service Standard points | 13 |
| Technology Code of Practice points | 4, 9 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Draft OpenAPI 3 or AsyncAPI documents for the interfaces you are prototyping |
| beta | OpenAPI 3 or AsyncAPI documents in the repository, checked in the pipeline against the running API |
| live | Specifications kept in step with every released change |

- **Page**: <https://defra.github.io/architecture/guardrails/apis-and-integration/#gr-api-02>

### GR-API-03 Follow government API standards

**Should** Follow the [API technical and data standards](https://www.gov.uk/guidance/gds-api-technical-and-data-standards): RESTful resources, JSON, HTTPS only, consistent error formats and standard identifiers from the [data standards](https://defra.github.io/architecture/data/data-standards/).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer, technical-architect |
| Evidence | API design reviewed against the GDS API technical and data standards |
| Automated check | manual |
| Service Standard points | 13 |
| Technology Code of Practice points | 4 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/apis-and-integration/#gr-api-03>

### GR-API-04 Version and deprecate deliberately

**Should** Breaking changes are versioned, consumers are told in advance, and old versions have a published retirement date.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | technical-architect, product-manager |
| Evidence | Published versioning policy, deprecation notices sent to consumers and retirement dates for old versions |
| Automated check | manual |
| Technology Code of Practice points | 9 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Versioning approach published for each API and event |
| live | Deprecation notices sent to consumers and retirement dates published for old versions |
| significant-change | Consumers told about breaking changes in advance, with a new version and a retirement date for the old one |
| retire | Consumers told the retirement date in advance, and moved to a replacement |

- **Page**: <https://defra.github.io/architecture/guardrails/apis-and-integration/#gr-api-04>

### GR-API-05 No integration through shared databases

**Should** Services do not read or write another service's database directly. Integrate through APIs, events or governed data products.

**Why:** Shared databases tightly couple services and make both impossible to change safely.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | technical-architect |
| Evidence | Container diagram showing integration only through APIs, events or governed data products |
| Automated check | manual |
| Technology Code of Practice points | 9 |
| Secure by Design principles | 6 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Container diagram showing integration only through APIs, events or governed data products |
| beta | Built integrations match the container diagram, with no access to another service's database |
| live | Integrations reviewed when the service or its dependencies change |

- **Page**: <https://defra.github.io/architecture/guardrails/apis-and-integration/#gr-api-05>

### GR-API-06 Use events for change notifications

**Should** Use asynchronous messages or events when other services need to react to something that happened (an application submitted, a permit issued), rather than polling.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta |
| Lead roles | technical-architect, developer |
| Evidence | Event and message definitions described in AsyncAPI |
| Automated check | manual |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/apis-and-integration/#gr-api-06>

### GR-API-07 Secure every API

**Must** All APIs authenticate callers (OAuth 2.0 / OpenID Connect or mutual TLS), authorise every request, validate input and apply rate limiting. No API is "internal so it's safe".

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | security-architect, developer |
| Evidence | Authentication and authorisation design, rate limits and input validation, covered by security testing |
| Automated check | manual |
| Service Standard points | 9 |
| Technology Code of Practice points | 6 |
| Secure by Design principles | 7, 8 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Authentication, authorisation, input validation and rate limiting designed for each API |
| beta | These controls built and covered by security testing |
| live | API access reviewed, and controls re-tested after significant change |

- **Page**: <https://defra.github.io/architecture/guardrails/apis-and-integration/#gr-api-07>

### GR-API-08 Make APIs discoverable

**Should** Register APIs in the platform API catalogue and, where they are useful beyond Defra, the [government API catalogue](https://www.api.gov.uk/).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | technical-architect |
| Evidence | Entry in the platform API catalogue |
| Automated check | manual |
| Technology Code of Practice points | 8 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/apis-and-integration/#gr-api-08>

## Identity and access

- **Page**: <https://defra.github.io/architecture/guardrails/identity-and-access/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-05, GR-PRIN-06

Who users are and what they are allowed to do. Getting this right once, centrally, is safer and simpler for everyone.

Technology capability [Security & Compliance](https://defra.github.io/architecture/handrail/technology-capabilities/#security-and-compliance): customer identity and access, and staff identity and access.

### GR-IAM-01 Use the strategic customer identity services

**Must** Services for citizens, farmers and businesses use **Defra Customer Identity (Defra ID)**, which uses GOV.UK One Login and Government Gateway as identity providers, for authentication. Services do not build their own sign-in. See [Defra Customer Identity](https://digital.defra.gov.uk/architecture-and-software-development/defra-customer-identity) in the Defra Digital Service Manual.

**Why:** Users get one account across Defra services, we manage relationships between people and organisations (including agents) once, and we avoid storing credentials.

**How to meet it:** Talk to the Customer Identity team in discovery about the level of identity assurance you need and how the service will represent organisations and agents.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | discovery, alpha, beta, live |
| Lead roles | technical-architect, service-designer |
| Evidence | Integration with Defra Customer Identity and the agreed level of identity assurance |
| Automated check | manual |
| Service Standard points | 9, 13 |
| Technology Code of Practice points | 8 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Identity team engaged about the level of identity assurance needed and how users act for organisations |
| alpha | Sign-in designed with Defra Customer Identity, and tested with users |
| beta | Integration with Defra Customer Identity built and tested |
| live | No other sign-in introduced |

- **Page**: <https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-01>

### GR-IAM-02 Staff sign in with Microsoft Entra ID

**Must** Staff-facing services and products, including SaaS, use single sign-on through Microsoft Entra ID with multi-factor authentication. No local staff accounts.

**Why:** Joiners, movers and leavers are handled in one place, and conditional access protects every product.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | beta, live |
| Lead roles | technical-architect |
| Evidence | Single sign-on through Microsoft Entra ID with multi-factor authentication and no local staff accounts |
| Automated check | manual |
| Service Standard points | 9 |
| Technology Code of Practice points | 6 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Staff sign in through Microsoft Entra ID with multi-factor authentication, and there are no local staff accounts |
| live | Staff access reviewed regularly through Entra ID groups |

- **Page**: <https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-02>

### GR-IAM-03 Authorise on least privilege

**Must** Users, services and pipelines get only the permissions they need, granted through roles or groups, and reviewed regularly.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | beta, live |
| Lead roles | security-architect, developer |
| Evidence | Role and group model and a record of access reviews |
| Automated check | manual |
| Technology Code of Practice points | 6 |
| Secure by Design principles | 7 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Role and group model built, with users, services and pipelines given only the permissions they need |
| live | Record of regular access reviews |
| retire | All access to the service's systems and data removed |

- **Page**: <https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-03>

### GR-IAM-04 Separate authentication from authorisation

**Should** Use the identity provider to establish who someone is; keep business authorisation rules (for example "can act for this holding") explicit, testable and in the right service.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta |
| Lead roles | developer, technical-architect |
| Evidence | Authorisation rules written down and covered by automated tests |
| Automated check | manual |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-04>

### GR-IAM-05 No secrets in code

**Must** Secrets, keys and credentials are held in a managed secrets store, rotated, and never committed to source control. Use workload identity in preference to long-lived keys.

**How to meet it:** Enable secret scanning on every repository ([GR-OPEN-03](https://defra.github.io/architecture/guardrails/open-source/#gr-open-03)).

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer |
| Evidence | Secrets held in a managed store with rotation and secret scanning enabled |
| Automated check | GitHub secret scanning with push protection |
| Technology Code of Practice points | 6 |
| Secure by Design principles | 7 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Secret scanning on from the first commit, and secrets held in a managed store from the start |
| beta | All secrets in a managed store with rotation, using workload identity where possible |
| live | Secrets rotated, and secret scanning alerts dealt with |
| retire | Secrets, keys and credentials revoked |

- **Page**: <https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-05>

### GR-IAM-06 Privileged access is controlled and audited

**Must** Production and administrative access is just-in-time, uses phishing-resistant MFA, and is logged to the security operations centre.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | beta, live |
| Lead roles | security-architect |
| Evidence | Just-in-time privileged access with phishing-resistant MFA and logs reaching the security operations centre |
| Automated check | manual |
| Secure by Design principles | 5, 8 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Just-in-time privileged access with phishing-resistant MFA configured, and logged to the security operations centre |
| live | Privileged access reviewed regularly |

- **Page**: <https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-06>

## Data

- **Page**: <https://defra.github.io/architecture/guardrails/data/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-04

Defra's science, regulation and payments all depend on trusted data. These guardrails make sure the data each service creates is an asset for the whole department.

See also [enterprise data architecture](https://defra.github.io/architecture/data/).

### Research data

User research often collects personal data: recordings, notes, contact details and what participants type into prototypes. How to do this is set out in the user research [standards and guidance](https://digital.defra.gov.uk/user-research/standards-and-guidance) (consent, participant data handling, and storage and retention) and [tools](https://digital.defra.gov.uk/user-research/tools) in the Defra Digital Service Manual. These guardrails cover the architecture side.

### GR-DATA-01 Every data set has an owner

**Should** Each data set a service creates or holds has a named business owner (information asset owner) and is recorded in the information asset register.

**Why:** Data without an owner is not maintained, not trusted and not deleted when it should be.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | data-architect, product-manager |
| Evidence | Information asset register entries with a named owner for each data set |
| Automated check | manual |
| Technology Code of Practice points | 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Each data set the service will create or hold identified, with a proposed information asset owner |
| beta | Information asset register entries with a named owner for each data set |
| live | Register entries and owners kept current |
| retire | Information asset register updated to show what happened to each data set |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-01>

### GR-DATA-02 Use authoritative sources

**Should** Use the authoritative source for shared entities - customers, organisations, land parcels, holdings, locations, species - rather than creating local copies that drift. See [Defra on a page](https://defra.github.io/architecture/data/defra-on-a-page/).

**How to meet it:** If you must cache or replicate, record the source, refresh frequency and how you handle changes.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha, beta, live |
| Lead roles | data-architect |
| Evidence | Data flow diagram naming the authoritative source for each shared entity, with refresh arrangements for any copies |
| Automated check | manual |
| Technology Code of Practice points | 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Shared entities the service needs identified, with their authoritative sources |
| alpha | Data flow diagram naming the authoritative source for each shared entity, and how any copies are refreshed |
| beta | The service reads from the authoritative sources as designed, tested with the source owners |
| live | Copies and refresh arrangements reviewed when sources change |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-02>

### GR-DATA-03 Use agreed data standards and identifiers

**Should** Use the [data standards](https://defra.github.io/architecture/data/data-standards/) for dates, addresses, locations, identifiers and code lists, so data can be joined across services.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta |
| Lead roles | data-architect |
| Evidence | Data model that uses the agreed data standards and identifiers |
| Automated check | manual |
| Service Standard points | 13 |
| Technology Code of Practice points | 4, 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Data model using the agreed data standards and identifiers |
| beta | Data stored and exchanged using the agreed standards, checked in testing |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-03>

### GR-DATA-04 Collect once, share safely

**Should** Do not ask users for information Defra already holds. Share data between services through APIs or governed data products, with data sharing agreements where required.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta |
| Lead roles | service-designer |
| Evidence | Journey design showing users are not asked for information Defra already holds, and data sharing agreements where required |
| Automated check | manual |
| Technology Code of Practice points | 8, 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-04>

### GR-DATA-05 Describe your data

**Should** Publish metadata for data sets so they can be found and understood - [UK GEMINI](https://www.agi.org.uk/why-uk-gemini/) for geospatial data and [DCAT](https://www.w3.org/TR/vocab-dcat-3/) for other data sets.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | data-architect |
| Evidence | Published metadata records in UK GEMINI or DCAT |
| Automated check | manual |
| Technology Code of Practice points | 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-05>

### GR-DATA-06 Protect personal data by design

**Must** Complete a data protection impact assessment (DPIA) before processing personal data, minimise what you collect, and apply retention and deletion automatically.

**Why:** UK GDPR and the Data Protection Act 2018; TCoP point 7.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | discovery, alpha, beta, live |
| Lead roles | data-architect, product-manager |
| Evidence | Approved DPIA, and retention and deletion built into the service |
| Automated check | manual |
| Service Standard points | 9 |
| Technology Code of Practice points | 7 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | DPIA screening completed, showing whether personal data is involved |
| alpha | Draft DPIA, with data minimisation and retention designed in |
| beta | Approved DPIA, and retention and deletion built and tested |
| live | DPIA reviewed when processing changes, and deletion running as designed |
| significant-change | DPIA updated for any change in how personal data is processed |
| retire | Personal data deleted or transferred lawfully, as set out in the DPIA |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-06>

### GR-DATA-07 Open by default

**Should** Publish non-personal, non-sensitive data as open data under the Open Government Licence, through the [Defra Data Services Platform](https://environment.data.gov.uk/) or [data.gov.uk](https://www.data.gov.uk/).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | data-architect, product-manager |
| Evidence | Link to the published open data and its licence |
| Automated check | manual |
| Technology Code of Practice points | 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-07>

### GR-DATA-08 Manage data quality

**Should** Define, measure and report data quality using the [Government Data Quality Framework](https://www.gov.uk/government/publications/the-government-data-quality-framework), especially for data that feeds payments, regulatory decisions or official statistics.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | data-architect, performance-analyst |
| Evidence | Data quality measures and regular reports |
| Automated check | manual |
| Technology Code of Practice points | 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-08>

### GR-DATA-09 Retain and dispose of records properly

**Must** Apply Defra's retention schedules. Records of permanent value are identified for transfer to The National Archives.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | beta, live |
| Lead roles | data-architect |
| Evidence | Retention schedule applied and records of permanent value identified |
| Automated check | manual |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Retention schedule identified for each type of record, and disposal built in |
| live | Retention applied and records of permanent value identified for The National Archives |
| retire | Records kept, transferred to The National Archives or destroyed, as agreed with the information asset owner |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-09>

### GR-DATA-10 Handle research data safely

**Should** Collect research data only with informed consent, store recordings and notes only in Defra-approved places, delete them when they are no longer needed, use only Defra-approved research tools, and screen research for a DPIA.

**Why:** Research recordings and notes are personal data about real people. Keeping them in personal accounts, unapproved tools or for longer than needed puts participants at risk and breaks data protection law.

**How to meet it:**

- Get informed consent before each session, using the templates in the manual's [standards and guidance](https://digital.defra.gov.uk/user-research/standards-and-guidance).
- Store recordings and notes only where the manual's participant data storage and retention guidance says, and set a deletion date when you collect them.
- Use only the manual's [approved research tools](https://digital.defra.gov.uk/user-research/tools), and check a tool can hold the data you plan to collect. Assess any new tool before using it ([GR-TECH-04](https://defra.github.io/architecture/guardrails/choosing-technology/#gr-tech-04)).
- Screen the research for a DPIA ([GR-DATA-06](https://defra.github.io/architecture/guardrails/data/#gr-data-06)), especially for new tools, sensitive topics or recordings of people's homes or farms.
- Do not put recordings or transcripts into AI tools except as the [AI digital toolkit](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe) allows.

This guardrail is a **draft** proposal. Comment on it by [opening an issue](https://github.com/DEFRA/architecture/issues).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha, beta, live |
| Lead roles | user-researcher |
| Evidence | Research plan showing consent, where recordings and notes are stored, when they are deleted, the approved tools used and DPIA screening |
| Automated check | manual |
| Since version | 0.3.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Consent forms and privacy notice in use, recordings and notes stored only in approved places, and a deletion date set |
| alpha | The same for alpha research, with DPIA screening done for the research and any new research tool assessed |
| beta | Research data from earlier phases deleted on schedule, and the same controls for beta research |
| live | Research data handled the same way for ongoing research, and deletion checked |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-10>

### GR-DATA-11 No real personal data in prototypes

**Should** Prototypes, research materials and test environments use made-up or anonymised data, never real personal data copied from a live service or spreadsheet.

**Why:** Prototypes are shared widely, hosted on less protected platforms and shown to participants. Real data in them can be seen by people who should not see it.

**How to meet it:** make up realistic names, addresses, holdings and reference numbers. Tell participants not to enter their own real details into a prototype unless the research plan allows it and the data is handled under [GR-DATA-10](https://defra.github.io/architecture/guardrails/data/#gr-data-10). If a test genuinely needs real data, agree it through a DPIA first.

This guardrail is a **draft** proposal. Comment on it by [opening an issue](https://github.com/DEFRA/architecture/issues).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha, beta |
| Lead roles | interaction-designer, user-researcher, developer |
| Evidence | Prototypes and test environments use made-up or anonymised data, never real personal data |
| Automated check | manual |
| Since version | 0.3.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Any prototype uses made-up data |
| alpha | Prototypes and research materials use made-up data, including data a participant types in during a session |
| beta | Test and research environments use synthetic or anonymised data; any exception agreed through a DPIA |

- **Page**: <https://defra.github.io/architecture/guardrails/data/#gr-data-11>

## Security

- **Page**: <https://defra.github.io/architecture/guardrails/security/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-06

Security guardrails for every Defra service. They put the government <a href="https://www.security.gov.uk/policy-and-guidance/secure-by-design/">Secure by Design</a> approach into practice.

See also [enterprise security architecture](https://defra.github.io/architecture/security/), and [create a secure service](https://digital.defra.gov.uk/security) in the Defra Digital Service Manual, which links to the Defra Group Security policies you must follow.

### GR-SEC-01 Follow Secure by Design

**Must** Every new service and significant change follows the [Secure by Design](https://defra.github.io/architecture/security/secure-by-design/) activities, with a named risk owner, from discovery onward.

**How to meet it:** start from the patterns and checklists in the [Secure by Design artefact library](https://github.com/co-cddo/SbD) rather than designing controls from scratch.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | discovery, alpha, beta, live |
| Lead roles | security-architect |
| Evidence | Named risk owner and the Secure by Design activities completed for the phase |
| Automated check | manual |
| Service Standard points | 9 |
| Technology Code of Practice points | 6 |
| Secure by Design principles | 1, 3 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Named risk owner, and the information and threats the service is likely to face identified |
| alpha | Secure by Design activities for alpha completed, including security requirements in the backlog |
| beta | Secure by Design activities for beta completed, including controls built and tested |
| live | Secure by Design activities for live continuing, including monitoring and review |
| significant-change | Secure by Design activities repeated for the change, with the risk owner involved |

- **Page**: <https://defra.github.io/architecture/guardrails/security/#gr-sec-01>

### GR-SEC-02 Keep a current threat model

**Must** Each service has a [threat model](https://defra.github.io/architecture/security/threat-modelling/), created by the team in alpha and revisited at every significant change and at least annually.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | security-architect, developer |
| Evidence | Current, dated threat model, reviewed at the last significant change and at least annually |
| Automated check | manual |
| Service Standard points | 9 |
| Technology Code of Practice points | 6 |
| Secure by Design principles | 3 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | First threat model, created by the team |
| beta | Threat model updated as controls are built and tested |
| live | Threat model reviewed at least once a year, with the date of the last review |
| significant-change | Threat model revisited for the change before it is built |

- **Page**: <https://defra.github.io/architecture/guardrails/security/#gr-sec-02>

### GR-SEC-03 Classify information

**Must** Identify the [government security classification](https://www.gov.uk/government/publications/government-security-classifications) and data types the service handles, and design controls to match.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | security-architect, data-architect |
| Evidence | Security classification and data types recorded with the controls that match them |
| Automated check | manual |
| Technology Code of Practice points | 6 |
| Secure by Design principles | 3 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Security classification and the types of data the service will handle identified |
| alpha | Controls in the design that match the classification |

- **Page**: <https://defra.github.io/architecture/guardrails/security/#gr-sec-03>

### GR-SEC-04 Encrypt in transit and at rest

**Must** Use TLS 1.2 or higher for all traffic, internal and external, and encrypt data at rest using platform-managed or customer-managed keys.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer, security-architect |
| Evidence | TLS configuration and encryption at rest settings for every data store |
| Automated check | manual |
| Technology Code of Practice points | 6 |
| Secure by Design principles | 8 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | TLS 1.2 or higher for all traffic and encryption at rest for every data store, confirmed as built |
| live | Encryption settings checked when new stores or connections are added |

- **Page**: <https://defra.github.io/architecture/guardrails/security/#gr-sec-04>

### GR-SEC-05 Scan continuously and fix quickly

**Must** Run static analysis, dependency, container and infrastructure scanning in the pipeline. Fix critical vulnerabilities within 14 days and high within 30 days, or record a risk decision.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer |
| Evidence | Pipeline scanning results and the time taken to fix critical and high vulnerabilities |
| Automated check | Static analysis, dependency, container and infrastructure scanning in the pipeline |
| Technology Code of Practice points | 6 |
| Secure by Design principles | 9 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Static analysis, dependency, container and infrastructure scanning running in the pipeline |
| live | Time taken to fix critical and high vulnerabilities, within 14 and 30 days, or a recorded risk decision |

- **Page**: <https://defra.github.io/architecture/guardrails/security/#gr-sec-05>

### GR-SEC-06 Test before go-live and after major change

**Must** Commission an independent IT health check (penetration test) proportionate to risk before go-live and after significant change, and track remediation.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | beta, live |
| Lead roles | security-architect, delivery-manager |
| Evidence | IT health check report and remediation tracker |
| Automated check | manual |
| Service Standard points | 9 |
| Secure by Design principles | 9 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | IT health check before go-live, and a remediation tracker |
| live | IT health check after significant change, with remediation tracked |
| significant-change | IT health check scoped and booked for the change where it is significant |

- **Page**: <https://defra.github.io/architecture/guardrails/security/#gr-sec-06>

### GR-SEC-07 Log for detection and response

**Must** Send security-relevant events (authentication, authorisation failures, administrative actions, data exports) to the security operations centre. See [GR-OPS-01](https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-01).

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer, security-architect |
| Evidence | Security-relevant events reaching the security operations centre |
| Automated check | manual |
| Secure by Design principles | 5 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Authentication, authorisation failures, administrative actions and data exports sent to the security operations centre, and tested |
| live | Security events reviewed and alerts acted on |

- **Page**: <https://defra.github.io/architecture/guardrails/security/#gr-sec-07>

### GR-SEC-08 Protect the supply chain

**Should** Assess suppliers and third-party products for security before use, pin and verify dependencies, and know what is in your software (keep a software bill of materials).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | security-architect, developer |
| Evidence | Supplier security assessments, pinned dependencies and a software bill of materials |
| Automated check | Dependency review and software bill of materials generation in the pipeline |
| Technology Code of Practice points | 6 |
| Secure by Design principles | 2 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Security assessment of suppliers and third-party products in the design |
| beta | Dependencies pinned and verified, and a software bill of materials produced in the pipeline |
| live | Software bill of materials kept current, and supplier assessments reviewed at renewal |

- **Page**: <https://defra.github.io/architecture/guardrails/security/#gr-sec-08>

### GR-SEC-09 Manage risk explicitly

**Must** Where a control cannot be met, record the risk and get it accepted by the right owner through the [security exception process](https://defra.github.io/architecture/security/managing-exceptions/). Accepted risks are time-limited.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | security-architect, product-manager |
| Evidence | Risk register entries with an owner and an expiry date for every accepted risk |
| Automated check | manual |
| Secure by Design principles | 1, 3 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Risks from controls that cannot be met recorded, with an owner |
| beta | Residual risks accepted by the right owner through the security exception process, each with an expiry date |
| live | Accepted risks reviewed before they expire |

- **Page**: <https://defra.github.io/architecture/guardrails/security/#gr-sec-09>

## Observability and operations

- **Page**: <https://defra.github.io/architecture/guardrails/observability-and-operations/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-01

Services live for years. These guardrails make sure they can be run, supported and improved by people who did not build them.

Technology capability [Operations](https://defra.github.io/architecture/handrail/technology-capabilities/#operations): observability and security monitoring.

### GR-OPS-01 Use the platform's observability tooling

**Should** Send structured logs, metrics and traces to the platform's observability tooling, and security events to the security operations centre.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer |
| Evidence | Dashboards and alerts in the platform's observability tooling and security events reaching the security operations centre |
| Automated check | manual |
| Service Standard points | 14 |
| Secure by Design principles | 5 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Logs, metrics and traces reaching the platform's observability tooling, and security events reaching the security operations centre |
| live | Dashboards and alerts in use by the team that runs the service |

- **Page**: <https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-01>

### GR-OPS-02 Log in a structured, safe way

**Should** Use structured (JSON) logs with correlation identifiers across service boundaries. Never log secrets, tokens or unnecessary personal data.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer |
| Evidence | Sample logs showing structured fields and correlation identifiers and no secrets |
| Automated check | manual |
| Secure by Design principles | 5 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Structured logs with correlation identifiers, tested to show no secrets or unnecessary personal data are logged |
| live | Logging reviewed when new data or features are added |

- **Page**: <https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-02>

### GR-OPS-03 Define and measure service levels

**Should** Agree service level objectives for availability, latency and correctness with the service owner, monitor them, and alert on what matters to users rather than on every metric.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | product-manager, performance-analyst, technical-architect |
| Evidence | Agreed service level objectives with monitoring and alerts |
| Automated check | manual |
| Service Standard points | 14 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-03>

### GR-OPS-04 Health checks and graceful degradation

**Should** Expose health endpoints, set timeouts and retries on dependencies, and degrade gracefully (for example save progress and tell the user) when a dependency fails.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer, interaction-designer |
| Evidence | Health endpoints, timeout and retry settings, and a design for when dependencies fail |
| Automated check | manual |
| Service Standard points | 14 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-04>

### GR-OPS-05 Be ready for live before you go live

**Must** Before public beta, agree the support model, on-call arrangements, runbooks, incident process and who owns the service in live. Register the service in the service catalogue.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | beta, live |
| Lead roles | delivery-manager, product-manager |
| Evidence | Support model, on-call arrangements, runbooks, incident process, named live owner and service catalogue entry |
| Automated check | manual |
| Service Standard points | 14 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Before public beta, the support model, on-call arrangements, runbooks, incident process and live owner agreed, and the service catalogue entry made |
| live | Runbooks and support arrangements tested and kept current |
| significant-change | Runbooks and support arrangements updated before the change goes live |

- **Page**: <https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-05>

### GR-OPS-06 Learn from incidents

**Should** Hold blameless post-incident reviews for significant incidents and share the lessons in the open where appropriate.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | live |
| Lead roles | delivery-manager |
| Evidence | Post-incident reviews and the actions taken |
| Automated check | manual |
| Service Standard points | 14 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-06>

### GR-OPS-07 Measure performance and cost

**Should** Publish the [mandatory key performance indicators](https://www.gov.uk/service-manual/measuring-success) and tag cloud resources so cost can be attributed to the service and business capability.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | performance-analyst, product-manager |
| Evidence | Published key performance indicators and cost tags on cloud resources |
| Automated check | manual |
| Service Standard points | 10 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-07>

## Front end and accessibility

- **Page**: <https://defra.github.io/architecture/guardrails/front-end-and-accessibility/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-02, GR-PRIN-08

Defra services should look like government, work for everyone and work on any device.

See the Defra Digital Service Manual for how to do this: [make sure everyone can use the service](https://digital.defra.gov.uk/accessibility), [components and patterns](https://digital.defra.gov.uk/design/components-and-patterns), [content design](https://digital.defra.gov.uk/content) and [Welsh language translation](https://digital.defra.gov.uk/content/welsh-language-translation). These guardrails cover the architecture choices that make it possible.

### GR-FE-01 Meet WCAG 2.2 AA

**Must** Public and staff-facing services meet [WCAG 2.2 level AA](https://www.gov.uk/guidance/accessibility-requirements-for-public-sector-websites-and-apps), are tested with assistive technology and publish an accessibility statement.

**Why:** It is the law (Public Sector Bodies Accessibility Regulations 2018) and Service Standard point 5.

**In the Defra Digital Service Manual:** [make sure everyone can use the service](https://digital.defra.gov.uk/accessibility), including the assistive technologies Defra staff use and when exemptions apply, [manage accessibility in your project](https://digital.defra.gov.uk/accessibility/manage-accessibility) and [test for accessibility](https://digital.defra.gov.uk/accessibility/test-for-accessibility).

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | interaction-designer, developer |
| Evidence | Accessibility audit, assistive technology testing results and a published accessibility statement |
| Automated check | Automated accessibility tests such as axe in the pipeline. These find some issues only; manual testing is still needed. |
| Service Standard points | 5 |
| Technology Code of Practice points | 2 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Prototypes built with accessible components, and a plan for an accessibility audit and assistive technology testing |
| beta | Accessibility audit and assistive technology testing completed, issues fixed, and an accessibility statement published |
| live | Accessibility statement kept current, and accessibility re-tested after significant change |

- **Page**: <https://defra.github.io/architecture/guardrails/front-end-and-accessibility/#gr-fe-01>

### GR-FE-02 Use the GOV.UK Design System

**Must** Public-facing services use [GOV.UK Frontend](https://design-system.service.gov.uk/) and patterns. Staff-facing services should use them too.

**In the Defra Digital Service Manual:** [components and patterns](https://digital.defra.gov.uk/design/components-and-patterns).

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | interaction-designer, developer |
| Evidence | The service uses GOV.UK Frontend and design decisions record where it departs from the patterns |
| Automated check | manual |
| Service Standard points | 4, 13 |
| Technology Code of Practice points | 2 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Prototypes built with the GOV.UK Design System, with departures recorded and researched |
| beta | The service uses GOV.UK Frontend, with design decisions recording any departures |
| live | GOV.UK Frontend kept up to date |

- **Page**: <https://defra.github.io/architecture/guardrails/front-end-and-accessibility/#gr-fe-02>

### GR-FE-03 Progressive enhancement

**Should** Core journeys work without JavaScript, and are server-rendered. Use JavaScript to enhance, not to make things work.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta |
| Lead roles | developer, interaction-designer |
| Evidence | Core journeys tested with JavaScript turned off |
| Automated check | manual |
| Service Standard points | 5 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/front-end-and-accessibility/#gr-fe-03>

### GR-FE-04 Consider forms platforms first

**Should** For form-based services, consider the forms options under [Customer Service](https://defra.github.io/architecture/handrail/technology-capabilities/#customer-service) before building a bespoke front end.

**In the Defra Digital Service Manual:** [Defra Forms](https://digital.defra.gov.uk/architecture-and-software-development/defra-forms).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | service-designer, technical-architect |
| Evidence | ADR noting whether the forms capability was considered |
| Automated check | manual |
| Technology Code of Practice points | 8 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/front-end-and-accessibility/#gr-fe-04>

### GR-FE-05 Design for low bandwidth and rural users

**Should** Many Defra users - farmers, land managers, field staff - work in places with poor connectivity. Keep pages light, support saving progress, and consider offline working for field tools.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta |
| Lead roles | service-designer, user-researcher |
| Evidence | Page weight budget, save-progress design and testing on slow connections |
| Automated check | manual |
| Service Standard points | 5 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/front-end-and-accessibility/#gr-fe-05>

### GR-FE-06 Support Welsh where required

**Must** Services used in Wales meet the Welsh Language Standards where they apply. Design for translation from the start.

**In the Defra Digital Service Manual:** [Welsh language translation](https://digital.defra.gov.uk/content/welsh-language-translation).

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | content-designer |
| Evidence | Assessment of whether the Welsh Language Standards apply and translated content where they do |
| Automated check | manual |
| Service Standard points | 5 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Whether the Welsh Language Standards apply decided, and the service designed for translation |
| beta | Welsh content and journeys built and tested where the standards apply |
| live | Welsh content kept in step with English content |

- **Page**: <https://defra.github.io/architecture/guardrails/front-end-and-accessibility/#gr-fe-06>

### GR-FE-07 Tell users what is happening when things fail or are slow

**Should** When a service is slow, a dependency fails or something is still being processed, users see a clear message saying what has happened, whether their work is saved, and what to do next - not a generic error or a page that seems to hang.

**Why:** Defra services depend on platforms and back-office systems that will sometimes be slow or unavailable. Users who are not told what is happening give up, try again and create duplicates, or phone for help.

**How to meet it:**

- With the developers, list each dependency that can fail or be slow, and decide what users see for each. This is the user-facing side of [GR-OPS-04](https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-04), which designs the service to degrade gracefully.
- Use the GOV.UK Design System [problem with the service pages](https://design-system.service.gov.uk/patterns/problem-with-the-service-pages/) and [service unavailable pages](https://design-system.service.gov.uk/patterns/service-unavailable-pages/), and say whether the user's answers are saved.
- For work that is processed later, show a status and a realistic time, as in the [asynchronous submission](https://defra.github.io/architecture/patterns/async-submission/#content-to-design) pattern.
- Test these messages with users in alpha, and test the real failures in beta by switching dependencies off.

This guardrail is a **draft** proposal. Comment on it by [opening an issue](https://github.com/DEFRA/architecture/issues).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | content-designer, developer, interaction-designer |
| Evidence | Designed and tested content for each way the service can fail or slow down, and the front end showing it |
| Automated check | manual |
| Service Standard points | 5, 14 |
| Since version | 0.3.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Each dependency that can fail or be slow identified with the developers, and what users see in each case designed and tested in the prototype |
| beta | The front end shows the designed content when a dependency fails or is slow, tested by switching dependencies off |
| live | Failure and delay content kept accurate as dependencies and processing times change |

- **Page**: <https://defra.github.io/architecture/guardrails/front-end-and-accessibility/#gr-fe-07>

## Open source and working in the open

- **Page**: <https://defra.github.io/architecture/guardrails/open-source/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-03, GR-PRIN-07

We code in the open and share what we learn. It improves quality, makes reuse easy and lets partners see how we work before they work with us.

Relates to Service Standard point 12 and TCoP point 3.

### GR-OPEN-01 Code in the open

**Must** New source code is public from the start, in a Defra GitHub organisation, unless there is a recorded reason to keep a specific repository private (for example fraud rules or unannounced policy).

**Why:** [Service Standard point 12](https://www.gov.uk/service-manual/service-standard/point-12-make-new-source-code-open). Openness also makes teams more careful about secrets and quality.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer, delivery-manager |
| Evidence | Public repository in a Defra GitHub organisation, or a recorded reason for keeping it private |
| Automated check | manual |
| Service Standard points | 12 |
| Technology Code of Practice points | 3 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Code public in a Defra GitHub organisation from the first commit, or a recorded reason for keeping a repository private |
| beta | Repositories public, or the reasons for keeping them private reviewed |
| live | Repositories still public, or private for a recorded reason |
| retire | Repositories archived, not deleted, so the code and decisions stay available |

- **Page**: <https://defra.github.io/architecture/guardrails/open-source/#gr-open-01>

### GR-OPEN-02 Licence clearly

**Should** Code is released under the [Open Government Licence](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) or the MIT licence, with a LICENCE file in every repository.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer |
| Evidence | LICENCE file with the Open Government Licence or MIT licence in every repository |
| Automated check | Guardrail check (tools/guardrail-check): LICENCE file with the Open Government Licence or MIT |
| Service Standard points | 12 |
| Technology Code of Practice points | 3 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | LICENCE file in every repository from the start |
| beta | LICENCE file with the Open Government Licence or MIT licence in every repository |
| live | LICENCE file in every new repository |

- **Page**: <https://defra.github.io/architecture/guardrails/open-source/#gr-open-02>

### GR-OPEN-03 Publish safely

**Should** Enable secret scanning and push protection on every repository. Keep secrets, credentials and sensitive configuration out of code.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer, security-architect |
| Evidence | Secret scanning and push protection enabled on every repository |
| Automated check | Guardrail check (tools/guardrail-check): secret scanning and push protection turned on, with a token that can read security settings |
| Service Standard points | 12 |
| Technology Code of Practice points | 3, 6 |
| Secure by Design principles | 7 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Secret scanning and push protection on for every repository from the first commit |
| beta | Secret scanning and push protection on for every repository |
| live | Secret scanning alerts dealt with promptly |

- **Page**: <https://defra.github.io/architecture/guardrails/open-source/#gr-open-03>

### GR-OPEN-04 Reuse and contribute back

**Should** Use and improve existing open source and Defra components rather than forking or rewriting. Contribute fixes back upstream.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer |
| Evidence | Reuse and upstream contributions noted in ADRs and pull requests |
| Automated check | manual |
| Service Standard points | 13 |
| Technology Code of Practice points | 3, 8 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/open-source/#gr-open-04>

### GR-OPEN-05 Blog and show the thing

**Could** Share what you learn on the [Defra Digital blog](https://defradigital.blog.gov.uk/), at show and tells, and in this repository.

| Field | Value |
|---|---|
| Level | Could |
| Status | draft |
| Phases | discovery, alpha, beta, live |
| Lead roles | delivery-manager |
| Evidence | Blog posts, show and tells or contributions to this site |
| Automated check | manual |
| Technology Code of Practice points | 8 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/open-source/#gr-open-05>

## Sustainability

- **Page**: <https://defra.github.io/architecture/guardrails/sustainability/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-03

Defra leads the <a href="https://www.gov.uk/government/publications/greening-government-ict-and-digital-services-strategy-2020-2025">Greening Government ICT and Digital Services strategy</a>. Our own services should show what good looks like.

Relates to TCoP point 12.

Defra services must also meet a 15th point of the Service Standard, [deliver a sustainable service](https://digital.defra.gov.uk/sustainability), including a sustainability statement against the [6 objectives in Defra's digital sustainability strategy](https://digital.defra.gov.uk/sustainability/objectives). Use the Defra Digital Service Manual for how to do that. These guardrails cover the architecture decisions that contribute to it.

### GR-SUS-01 Consider sustainability in design decisions

**Should** Include environmental impact as a factor in ADRs for hosting, architecture and technology choices.

**In the Defra Digital Service Manual:** [assess risks and record sustainability actions](https://digital.defra.gov.uk/sustainability/process) - record the decisions in your sustainability statement as well as your ADRs.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | technical-architect |
| Evidence | Environmental impact recorded in ADRs for hosting and technology choices |
| Automated check | manual |
| Technology Code of Practice points | 12 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/sustainability/#gr-sus-01>

### GR-SUS-02 Right-size and switch off

**Should** Use autoscaling, scale non-production environments down out of hours, and delete unused resources.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer |
| Evidence | Autoscaling and out-of-hours schedules for non-production environments |
| Automated check | manual |
| Technology Code of Practice points | 12 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/sustainability/#gr-sus-02>

### GR-SUS-03 Choose lower-carbon regions and services

**Could** Where data rules allow, prefer cloud regions and services with lower carbon intensity, and use providers' carbon reporting.

| Field | Value |
|---|---|
| Level | Could |
| Status | draft |
| Phases | alpha |
| Lead roles | technical-architect |
| Evidence | Region and service choice recorded with its carbon intensity |
| Automated check | manual |
| Technology Code of Practice points | 12 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/sustainability/#gr-sus-03>

### GR-SUS-04 Keep data and pages lean

**Should** Store only the data you need, for as long as you need it, and keep page weight low - which also helps users on slow connections ([GR-FE-05](https://defra.github.io/architecture/guardrails/front-end-and-accessibility/#gr-fe-05)).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | developer, interaction-designer |
| Evidence | Data retention settings and page weight measurements |
| Automated check | manual |
| Technology Code of Practice points | 12 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/sustainability/#gr-sus-04>

### GR-SUS-05 Measure and report

**Could** Track the carbon footprint of your service using cloud provider tooling and report it alongside cost.

**In the Defra Digital Service Manual:** the [metrics for each of Defra's six objectives](https://digital.defra.gov.uk/sustainability/metrics).

| Field | Value |
|---|---|
| Level | Could |
| Status | draft |
| Phases | live |
| Lead roles | performance-analyst, technical-architect |
| Evidence | Carbon footprint reported alongside cost |
| Automated check | manual |
| Technology Code of Practice points | 12 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/sustainability/#gr-sus-05>

## Products and platforms

- **Page**: <https://defra.github.io/architecture/guardrails/products-and-platforms/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-01, GR-PRIN-03

Defra builds and runs technology as long-lived products on shared platforms, not as one-off projects. These draft guardrails describe what that means for teams.

Applies the DDTS doctrine [platforms before projects](https://defra.github.io/architecture/principles/doctrine/#ddts-01).

> **Draft guardrails**
>
> These guardrails are new drafts from the [guardrail backlog](https://defra.github.io/architecture/about/roadmap/#guardrail-backlog). Comment on them by [opening an issue](https://github.com/DEFRA/architecture/issues).

### GR-PROD-01 Fund and run products, not projects

**Should** Build and run digital services as products, owned by a long-lived team that keeps improving them, rather than as projects that end at go-live.

**Why:** services are used for years. When the team that built a service disbands at launch, knowledge is lost, technical debt grows and the service slowly fails its users.

**How to meet it:** plan funding and team continuity beyond go-live from the start. If a project model is unavoidable, agree before go-live which product team will own the service in live ([GR-OPS-05](https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-05)).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | product-manager |
| Evidence | A named, long-lived team responsible for the product, with a roadmap beyond the current funding period |
| Automated check | manual |
| Service Standard points | 6 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/products-and-platforms/#gr-prod-01>

### GR-PROD-02 Name the product owner and service owner

**Should** Every product has a named product owner, and every service a named service owner, who are accountable for it throughout its life.

**Why:** decisions about priorities, risk and retirement need someone with the authority to make them.

**How to meet it:** record both in the service catalogue and in the repository README, and keep them current when people move on.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha, beta, live |
| Lead roles | product-manager, delivery-manager |
| Evidence | Named product owner and service owner, recorded in the service catalogue |
| Automated check | manual |
| Service Standard points | 6 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/products-and-platforms/#gr-prod-02>

### GR-PROD-03 Contribute to platforms rather than working around them

**Should** When a shared platform does not meet a need, raise it with the platform team and contribute to fixing it, rather than building a local workaround.

**Why:** every workaround becomes something else to secure, support and eventually remove, and other teams have the same need.

**How to meet it:** talk to the platform team first. If you must work around a gap to meet a deadline, record it in an ADR with a plan to move back on to the platform.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | technical-architect, product-manager |
| Evidence | Requests and contributions raised with platform teams, and ADRs where the team worked around a platform |
| Automated check | manual |
| Service Standard points | 13 |
| Technology Code of Practice points | 8 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/products-and-platforms/#gr-prod-03>

### GR-PROD-04 Plan for the end of a product's life

**Should** Know where each product is in its lifecycle - growing, stable, being replaced or retiring - and plan its retirement as deliberately as its launch.

**Why:** products that linger after they are replaced keep costing money and carrying risk.

**How to meet it:** record the lifecycle stage in the service catalogue, and follow [retire a service](https://defra.github.io/architecture/deliver/retire/) when the time comes.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | live |
| Lead roles | product-manager |
| Evidence | Product lifecycle stage recorded, with a retirement plan for products being replaced |
| Automated check | manual |
| Technology Code of Practice points | 11 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/products-and-platforms/#gr-prod-04>

## Digital first and end-to-end services

- **Page**: <https://defra.github.io/architecture/guardrails/digital-first/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-02

Design whole services around users, digital by default, without leaving behind people who cannot use them online. These draft guardrails describe what that means for architecture.

Applies the DDTS doctrines [outcomes over structures](https://defra.github.io/architecture/principles/doctrine/#ddts-06) and [digital first](https://defra.github.io/architecture/principles/doctrine/#ddts-07). See the [Defra Digital Service Manual](https://digital.defra.gov.uk/service-manual) for design and research guidance.

> **Draft guardrails**
>
> These guardrails are new drafts from the [guardrail backlog](https://defra.github.io/architecture/about/roadmap/#guardrail-backlog). Comment on them by [opening an issue](https://github.com/DEFRA/architecture/issues).

### GR-DIG-01 Challenge paper and manual processes

**Should** Do not put a paper or email process online as it is. Find out why each step exists, and remove, automate or redesign it.

**Why:** digitising a broken process makes it faster to fail. The biggest gains come from removing steps, not speeding them up.

**How to meet it:** map the current process in discovery, including the parts staff do by hand. For each step, record whether it is needed, and why.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | service-designer, user-researcher |
| Evidence | Discovery findings showing paper, email and manual steps in the current process and how the new design removes or justifies each one |
| Automated check | manual |
| Service Standard points | 2 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/digital-first/#gr-dig-01>

### GR-DIG-02 Design across organisational boundaries

**Should** Design the end-to-end service from the user's point of view, even when parts of it are delivered by other Defra organisations or other parts of government.

**Why:** users do not care which organisation does what. Many Defra users deal with several Defra bodies for one task.

**How to meet it:** identify the whole service your work is part of, talk to the teams delivering the other parts, and agree how users and data move between them.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha, beta |
| Lead roles | service-designer |
| Evidence | A map of the whole service, including the parts other teams and organisations deliver, and agreed hand-offs between them |
| Automated check | manual |
| Service Standard points | 2, 3 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/digital-first/#gr-dig-02>

### GR-DIG-03 Provide assisted digital and offline routes

**Should** Make sure people who cannot use the online service, or cannot use it alone, can still get what they need - with help, by phone or on paper - and that those routes lead to the same outcome and data.

**Why:** some Defra users have limited internet access, skills or confidence, particularly in rural areas. Service Standard point 5 asks that everyone can use the service.

**How to meet it:** design assisted routes in alpha, so staff-assisted applications go through the same system as online ones rather than a separate process.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | service-designer, user-researcher |
| Evidence | Assisted digital and offline routes designed and tested with users who need them |
| Automated check | manual |
| Service Standard points | 3, 5 |
| Technology Code of Practice points | 2 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/digital-first/#gr-dig-03>

## Field working and devices

- **Page**: <https://defra.github.io/architecture/guardrails/field-working-and-devices/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-08

Many Defra staff and partners work on farms, at ports, on rivers and at sea. These draft guardrails make sure the tools they use work where they work, and keep Defra data safe on the move.

Puts architecture principle [8. Right tools, right place](https://defra.github.io/architecture/principles/architecture-principles/#gr-prin-08) into practice. See also the proposed [field inspection](https://defra.github.io/architecture/patterns/service/field-inspection/) service pattern.

> **Draft guardrails**
>
> These guardrails are new drafts from the [guardrail backlog](https://defra.github.io/architecture/about/roadmap/#guardrail-backlog). Comment on them by [opening an issue](https://github.com/DEFRA/architecture/issues).

### GR-FIELD-01 Choose devices that suit the job

**Should** Choose devices for field work from research into where and how people work - outdoors, in bad weather, wearing gloves, in the dark - not from what is already on the desk.

**Why:** a tool that cannot be used in the rain or with gloves on will not be used, and staff fall back to paper.

**How to meet it:** observe field work in discovery, and record the device choice and the reasons in an ADR.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | user-researcher, service-designer |
| Evidence | User research on the working environment, and the device choice recorded in an ADR |
| Automated check | manual |
| Service Standard points | 1 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/field-working-and-devices/#gr-field-01>

### GR-FIELD-02 Design field tools to work offline

**Should** Field tools work without a connection: they download what is needed before a visit, save work on the device, and sync safely when back in signal.

**Why:** much of rural England and the sea has poor or no mobile coverage. Losing work because the signal dropped destroys trust in digital tools.

**How to meet it:** test every field journey in flight mode, and decide in an ADR how conflicts are resolved when two people change the same record offline.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | interaction-designer, developer |
| Evidence | Field journeys tested with no connection, including sync after reconnecting and conflict handling |
| Automated check | manual |
| Service Standard points | 5 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/field-working-and-devices/#gr-field-02>

### GR-FIELD-03 Manage and secure every device

**Should** Devices that hold or access Defra data are enrolled in Defra device management, encrypted, kept patched, protected by a screen lock and able to be wiped remotely if lost.

**Why:** field devices are lost and stolen more often than office equipment, and may hold personal and sensitive data.

**How to meet it:** use Defra-managed devices. If a supplier or partner device is needed, agree how it meets the same controls before it is used.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | security-architect |
| Evidence | Devices enrolled in Defra device management, with encryption, patching and remote wipe confirmed |
| Automated check | manual |
| Technology Code of Practice points | 6 |
| Secure by Design principles | 7, 8 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Device management approach agreed for the devices the service will use |
| beta | Devices enrolled in Defra device management, with encryption, patching, screen lock and remote wipe confirmed |
| live | Device compliance monitored, and lost devices wiped |

- **Page**: <https://defra.github.io/architecture/guardrails/field-working-and-devices/#gr-field-03>

### GR-FIELD-04 Check connectivity before you design

**Could** Check the mobile and broadband coverage where the service will be used before choosing an approach, rather than assuming it.

**Why:** coverage maps and real-world signal often differ, especially inside farm buildings and in valleys.

**How to meet it:** use public coverage data and ask users, and plan for the worst case.

| Field | Value |
|---|---|
| Level | Could |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | user-researcher, technical-architect |
| Evidence | Connectivity in the places the service will be used checked, and the approach recorded |
| Automated check | manual |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/field-working-and-devices/#gr-field-04>

## Licence

Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
