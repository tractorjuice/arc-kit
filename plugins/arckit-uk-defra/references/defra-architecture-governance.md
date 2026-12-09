# Defra Architecture Governance

How a design decision reaches the right place in Defra: the five-question route, the exception process and its register, the Technical Design Authority, solution design authorities and the Technology Governance Board, and architecture decision records. Then Defra's exception request and TDA submission templates, copied word for word, and the business and technology capability maps a TDA submission names. Defra marks most of these pages `draft`.

- **Source**: Defra architecture, built from <https://github.com/DEFRA/architecture> at commit `b3036ceb2` (full SHA `b3036ceb2695e15b50d9600cf850d7cd3de6635d`, 2026-10-14).
- **Built by**: `scripts/uk-defra/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
- **Not a Defra document**: ArcKit's community Defra overlay copies this text; Defra did not make, check or endorse the overlay.

## Which route do I take?

- **Page**: <https://defra.github.io/architecture/governance/triage/>

Answer five questions to find the lightest governance route that fits your work.

> **Prefer an interactive version?**
>
> The [decision check](https://defra.github.io/architecture/governance/decision-check/) walks you through these questions, suggests a route and drafts a decision record for you.

```mermaid
flowchart TD
    accTitle: Governance triage decision tree
    accDescr: Changes to strategy or strategic platforms go to the Technology Governance Board. Exceptions to Must guardrails, and novel or cross-cutting work, go to the Technical Design Authority. Departures from Should guardrails, phase gates and significant changes go to the solution design authority. Everything else is self-assured and recorded in an ADR.
    A([Start]) --> Q1{"Does it change Defra<br/>technology strategy, or<br/>create or retire a<br/>strategic platform?"}
    Q1 -->|Yes| TGB["Technology<br/>Governance Board"]
    Q1 -->|No| Q2{"Do you need an exception<br/>to a <b>Must</b> guardrail?"}
    Q2 -->|Yes| TDA["Technical Design<br/>Authority"]
    Q2 -->|No| Q3{"Is it novel for Defra, or<br/>does it affect services<br/>beyond your own?"}
    Q3 -->|Yes| TDA
    Q3 -->|No| Q4{"Do you depart from a<br/><b>Should</b> guardrail or a<br/>strategic capability?"}
    Q4 -->|Yes| SDA["Solution design<br/>authority"]
    Q4 -->|No| Q5{"Is it a phase gate<br/>or significant change?"}
    Q5 -->|Yes| SDA
    Q5 -->|No| SELF["Self-assure and<br/>record an ADR"]
```

### The questions in more detail

#### 1. Does it change strategy or a strategic platform?

Examples: adopting a new cloud provider, introducing a new strategic platform, changing a Must guardrail, retiring a capability used across Defra. These go to the [Technology Governance Board](https://defra.github.io/architecture/governance/tgb/), normally after review by the TDA.

#### 2. Do you need an exception to a Must guardrail?

Examples: hosting outside the Core Delivery Platform, building your own sign-in, keeping code private. Go to the [Technical Design Authority](https://defra.github.io/architecture/governance/tda/) via the [exception process](https://defra.github.io/architecture/governance/exceptions/).

#### 3. Is it novel or cross-cutting?

**Novel** means Defra has not done it before: a new technology, a new integration pattern, a first use of generative AI in a service. **Cross-cutting** means other services, teams or arm's length bodies will depend on it or be affected by it: a new shared API, a change to a shared data set, a new identity integration pattern. Go to the [TDA](https://defra.github.io/architecture/governance/tda/).

#### 4. Do you depart from a Should guardrail or strategic capability?

Record your reasoning in an [ADR](https://defra.github.io/architecture/governance/architecture-decision-records/) and agree it with your [solution design authority](https://defra.github.io/architecture/governance/solution-design-authorities/).

#### 5. Is it a phase gate or significant change?

Share your architecture, ADR log and threat model with your SDA ahead of alpha, beta and live assessments, and before significant changes.

#### Otherwise - self-assure

Use the [10-minute self-assurance checklist](https://defra.github.io/architecture/guardrails/#self-assure-in-10-minutes), record significant decisions as ADRs, and carry on.

### Not sure?

Ask. The architecture team runs drop-in sessions for teams and delivery partners and will tell you the right route - usually in a single conversation. See [the architecture team](https://defra.github.io/architecture/about/team/).

## Exceptions to guardrails

- **Page**: <https://defra.github.io/architecture/governance/exceptions/>
- **Status**: draft

Guardrails are defaults, and sometimes the right answer is different. The exception process gives you a quick, recorded decision - and tells us when a guardrail needs to change.

### Which process

| You cannot meet... | Route | Record |
| --- | --- | --- |
| A **Could** guardrail | No process needed | Optional |
| A **Should** guardrail | Your [solution design authority](https://defra.github.io/architecture/governance/solution-design-authorities/) | An ADR |
| A **Must** guardrail | The [Technical Design Authority](https://defra.github.io/architecture/governance/tda/) | An [exception request](https://defra.github.io/architecture/governance/templates/exception-request/) and an ADR |
| A **security control** | The [security exception process](https://defra.github.io/architecture/security/managing-exceptions/), alongside the above | A security risk record |

### Exceptions to the software development standards

The [Defra software development standards](https://defra.github.io/software-development-standards/) are mandatory, and the Delivery Architecture team handles exceptions to them through its own governance process - see [software development](https://digital.defra.gov.uk/software-development) in the Defra Digital Service Manual. Some guardrails, such as [GR-DEV-01](https://defra.github.io/architecture/guardrails/software-development/#gr-dev-01) and [GR-HOST-01](https://defra.github.io/architecture/guardrails/hosting-and-platforms/#gr-host-01), cover the same ground.

> **To be confirmed**
>
> **TODO:** how an exception to a Must guardrail agreed at the Technical Design Authority relates to the Delivery Architecture team's exception process for the software development standards - whether one request can cover both, and which comes first.

### What a good exception request includes

- The guardrail id and what you propose instead
- Why the guardrail cannot be met - the user, business, technical or commercial reason
- The risks of the exception and how you will manage them
- How long the exception is needed, and what would let you return to the guardrail
- The cost of meeting the guardrail, if that is the reason

### Principles

- **Time-limited.** Exceptions have an expiry date, normally no more than 12 months, and are reviewed before renewal.
- **Recorded in the open.** The exception register is published, except for security-sensitive details.
- **Quick.** The TDA aims to decide within 10 working days of a complete request. Urgent requests can be handled out of cycle by the chair.
- **Feedback loop.** Every quarter, the architecture team reviews exceptions. Where several teams need the same one, we propose a guardrail change to the TGB.

## Security exceptions

- **Page**: <https://defra.github.io/architecture/security/managing-exceptions/>
- **Status**: draft

Sometimes a security control cannot be met - because of a legacy dependency, a supplier constraint or a delivery deadline. That is a risk decision, and it must be made explicitly, by the right person, for a limited time.

Required by guardrail [GR-SEC-09](https://defra.github.io/architecture/guardrails/security/#gr-sec-09).

### The process

```mermaid
flowchart LR
    accTitle: Security exception process
    accDescr: Identify the gap, assess the risk, mitigate what you can, record and request acceptance. Risks within the owner's appetite are accepted by the service owner, otherwise escalated to the SIRO or CISO. Accepted risks are tracked, reviewed and closed.
    I["Identify<br/>the gap"] --> A["Assess<br/>the risk"]
    A --> M["Mitigate what<br/>you can"]
    M --> R["Record and<br/>request acceptance"]
    R --> D{"Within the risk<br/>owner's appetite?"}
    D -->|Yes| SO["Service owner<br/>accepts"]
    D -->|No| SIRO["Escalate to<br/>SIRO / CISO"]
    SO --> T["Track, review<br/>and close"]
    SIRO --> T
```

1. **Identify** the control or guardrail that cannot be met, and why.
2. **Assess** the risk with a security architect: likelihood, impact, and what an attacker could do.
3. **Mitigate** what you can with compensating controls - for example extra monitoring, network isolation or reduced data.
4. **Record** the residual risk in the risk register, with an owner and expiry date.
5. **Accept** at the right level:

    | Residual risk | Accepted by |
    | --- | --- |
    | Low | Service owner |
    | Medium | Service owner, with the security architect's agreement |
    | High | SIRO, on the advice of the CISO |
    | Very high / outside appetite | Not normally accepted - the service should not proceed until reduced |

6. **Track** remediation. Accepted risks expire - normally within 6 months for high risks and 12 months for others - and must be reviewed before renewal.

### Relationship to guardrail exceptions

If the gap is also a **Must** guardrail, raise a [guardrail exception](https://defra.github.io/architecture/governance/exceptions/) with the TDA at the same time. One request, with the security risk record attached, covers both.

### What we do not accept

- Secrets in source code
- Unauthenticated access to personal or sensitive data
- Known-exploited critical vulnerabilities on internet-facing services without immediate mitigation
- Production changes outside an audited pipeline as a standing practice

## Exception register

- **Page**: <https://defra.github.io/architecture/governance/exception-register/>

Approved exceptions to guardrails: which guardrail, for which service, who owns it and when it ends. Publishing them shows where guardrails do not fit, and keeps exceptions time-limited.

Exceptions are approved through the [exception process](https://defra.github.io/architecture/governance/exceptions/). Every exception has an owner and an expiry date. The [guardrails health](https://defra.github.io/architecture/governance/guardrails-health/) page shows trends, such as guardrails that keep needing exceptions.

> **To be confirmed**
>
> **TODO:** whether Defra will publish its exception register in the open, which exceptions are recorded here (for example Must guardrails only), and how security exceptions are kept out of the public register.

The register never includes security vulnerabilities or anything else that would help an attacker - only the guardrail, the service, the owner and the dates. Security risk acceptances follow the [security exception process](https://defra.github.io/architecture/security/managing-exceptions/) and are not published.

The register is maintained in [`registers/exceptions.yaml`](https://github.com/DEFRA/architecture/blob/main/registers/exceptions.yaml). Add an approved exception there by pull request.

## Technical Design Authority (TDA)

- **Page**: <https://defra.github.io/architecture/governance/tda/>
- **Status**: draft

The TDA is Defra's technical decision-making authority. It agrees roadmaps, grants authority to solution design authorities, and reviews cross-cutting and novel work and exceptions to the guardrails. It is a peer review that helps teams get to a good design - not an exam.

### When to come to the TDA

Use [which route do I take?](https://defra.github.io/architecture/governance/triage/). In short, come to the TDA when your work:

- is **novel** for Defra - new technology, pattern or use of AI
- is **cross-cutting** - other services, teams or arm's length bodies will depend on it or be affected by it
- needs an **exception to a Must guardrail**
- fills a **gap** in the [technology capabilities](https://defra.github.io/architecture/handrail/technology-capabilities/)
- is escalated by a [solution design authority](https://defra.github.io/architecture/governance/solution-design-authorities/)

Come **early**. The best time is the end of discovery or early alpha, when changing direction is cheap. You can come more than once.

### What the TDA does

- Reviews designs and gives clear, actionable outcomes
- Approves or declines time-limited exceptions to Must guardrails
- Identifies reuse opportunities between teams
- Feeds lessons into the guardrails and handrail
- Recommends items to the [TGB](https://defra.github.io/architecture/governance/tgb/)

### Membership

Chaired by the Chief Architect or a delegate, with enterprise, solution, data and security architects, platform representatives and, for relevant items, arm's length body architects. Delivery partners presenting on behalf of a Defra team are welcome to attend.

### How it works

| Step | What happens | Timing |
| --- | --- | --- |
| 1. Talk to us | An informal conversation with an architect to shape the submission | Any time |
| 2. Submit | Complete the [TDA submission template](https://defra.github.io/architecture/governance/templates/tda-submission/) and email it with any ADRs and diagrams - see [raise a decision for review](https://defra.github.io/architecture/governance/architecture-decision-records/#raise-a-decision-for-review) | 5 working days before the meeting |
| 3. Review | 30-minute slot: 10 minutes to present, 20 minutes discussion | Fortnightly |
| 4. Outcome | Recorded in the [architecture decision register](https://defra.github.io/architecture/governance/architecture-decision-records/#enterprise-decisions-in-the-architecture-decision-register) and shared within 3 working days | |

### Outcomes

| Outcome | Means |
| --- | --- |
| **Endorsed** | Proceed. |
| **Endorsed with conditions** | Proceed, meeting named conditions by a named date. |
| **Not endorsed** | Rework and come back. The TDA explains why and offers support. |
| **Escalated** | The decision needs the [TGB](https://defra.github.io/architecture/governance/tgb/). |

### What good looks like in a submission

- The **problem and outcome** in plain English, and the [business capabilities](https://defra.github.io/architecture/handrail/business-capabilities/) affected
- The **options considered**, including the strategic options from the handrail, and why you prefer one
- A **context diagram** and a container-level diagram (the [C4 model](https://c4model.com/) works well)
- Which **guardrails** you meet and which you do not
- **Risks**, including security (a current threat model) and data protection
- **What you need from the TDA** - a decision, advice or an exception

Short is better. Five pages is plenty.

## Solution design authorities (SDAs)

- **Page**: <https://defra.github.io/architecture/governance/solution-design-authorities/>
- **Status**: draft

SDAs are where most architecture decisions are assured. They sit close to delivery, within delivery groups or portfolios, with authority delegated from the TDA. In an SDA, the principal architect is accountable for decisions.

### Why delegate

Central boards cannot know every service well, and every hand-off adds delay. SDAs know the domain, the users and the legacy estate. Delegating to them makes governance faster and better informed - as long as they work to the same guardrails.

### What an SDA can decide

- Designs that stay **inside the guardrails** and align with a **roadmap agreed at the TDA**
- Departures from **Should** guardrails, recorded as ADRs
- Technology choices within the [supported stack](https://defra.github.io/architecture/guardrails/software-development/#gr-dev-01)
- Architecture readiness for service assessments and phase gates

### What an SDA must escalate to the TDA

- Exceptions to **Must** guardrails
- Novel or cross-cutting work (see [triage](https://defra.github.io/architecture/governance/triage/))
- Anything outside the delegation agreed for that SDA
- Repeated deviations that suggest a guardrail should change

### Setting up an SDA

A delivery group or portfolio can request delegated authority from the TDA. It needs:

1. **A named principal architect** accountable for decisions.
2. **A terms of reference** stating its scope (which services and business capabilities) using the [SDA terms of reference outline](https://defra.github.io/architecture/governance/solution-design-authorities/#terms-of-reference-outline) below.
3. **A public ADR log** - or an internal one where publishing is not appropriate - that the TDA can see.
4. **Agreement to report** a short summary of decisions and deviations to the TDA every quarter.

Delegation is reviewed annually. An SDA that works well may have its scope widened.

### Delivery groups and principal architects

Defra delivery groups have their own [governance model](https://digital.defra.gov.uk/delivery-groups/follow-delivery-governance/governance-model), in which principal architects set the technology guardrails for the group in line with the enterprise architecture principles. The Delivery Architecture team tells each team who the principal architect for their delivery group is - see [architecture](https://digital.defra.gov.uk/architecture) in the Defra Digital Service Manual.

How the three levels fit together:

- **The [Technology Governance Board (TGB)](https://defra.github.io/architecture/governance/tgb/)** agrees strategies.
- **The [Technical Design Authority (TDA)](https://defra.github.io/architecture/governance/tda/)** is the technical decision-making authority. It agrees roadmaps, and grants authority to solution design authorities.
- **In a solution design authority**, the principal architect is accountable for decisions, as long as they align with a roadmap agreed at the TDA, follow the [architecture principles](https://defra.github.io/architecture/principles/architecture-principles/) and work within the [guardrails](https://defra.github.io/architecture/guardrails/).

A decision that would not align with the agreed roadmap, or would go outside the guardrails, goes to the TDA.

### Delivery partners and SDAs

Partner architects often present to and contribute to SDAs. The decision, though, sits with the principal architect accountable for the SDA. Partners should expect their designs to be assessed against these guardrails and should record decisions as ADRs in Defra repositories.

### Terms of reference outline

- **Scope:** services, products and business capabilities covered
- **Membership:** principal architect (chair), architects from the group, a security architect, a data architect, platform representative; product and delivery leads as needed
- **Delegated authority:** decisions it may make, with reference to this page
- **Escalation:** to the TDA, following [triage](https://defra.github.io/architecture/governance/triage/)
- **Cadence:** as needed, with a maximum 5-working-day turnaround for decisions
- **Transparency:** ADR log location; quarterly summary to the TDA

## Technology Governance Board (TGB)

- **Page**: <https://defra.github.io/architecture/governance/tgb/>
- **Status**: draft

The TGB sets Defra's technology direction. It approves strategies, standards and guardrails, and the investment that shapes Defra's technology estate.

### Purpose

The TGB ensures Defra's digital, data and technology estate supports departmental outcomes, is secure and sustainable, and represents value for money. It is where Defra decides **what** good looks like; the [TDA](https://defra.github.io/architecture/governance/tda/) and [solution design authorities](https://defra.github.io/architecture/governance/solution-design-authorities/) make sure it happens.

### What the TGB decides

- Digital, data and technology strategies and roadmaps
- Architecture principles and **Must** [guardrails](https://defra.github.io/architecture/guardrails/)
- Adoption, change or retirement of strategic platforms and [technology capabilities](https://defra.github.io/architecture/handrail/technology-capabilities/)
- Changes to level 1 [business capabilities](https://defra.github.io/architecture/handrail/business-capabilities/)
- Technology aspects of significant investment cases
- Escalations from the TDA, including risks outside Defra's appetite

### What the TGB does not do

It does not review individual service designs. Those are delegated to the TDA and solution design authorities.

### Membership

| Role | Responsibility |
| --- | --- |
| Chief Digital and Information Officer (chair) | Accountable for decisions |
| Chief Technology Officer / Chief Architect | Architecture direction; owner of the guardrails |
| Chief Information Security Officer | Security risk |
| Chief Data Officer | Data strategy and standards |
| Heads of digital delivery and platforms | Delivery and operational impact |
| Arm's length body technology leads | Group-wide alignment |
| Commercial and finance representatives | Commercial and investment implications |

### How it works

- **Meets monthly**, with papers circulated a week in advance.
- Items normally arrive via the **TDA**, which provides a recommendation.
- Decisions, and the reasons for them, are recorded and published here where they are not sensitive.

### Bringing an item to the TGB

Talk to the architecture team first. Most items need a short paper covering: the decision needed, options considered, recommendation, impact on the guardrails and handrail, cost, risk and the TDA's view.

## Architecture decision records

- **Page**: <https://defra.github.io/architecture/governance/architecture-decision-records/>

An architecture decision record (ADR) captures one significant decision, its context and its consequences. ADRs are how we make governance light: a decision that is written down well rarely needs a meeting.

### What to record

Record a decision when it:

- is hard or expensive to reverse
- departs from a guardrail or service pattern
- affects other teams, services or users
- chooses between real options (technology, pattern, supplier, hosting)
- someone in a year's time will ask "why did they do it this way?"

You do not need an ADR for routine implementation choices.

### Where to keep them

Where an ADR lives depends on who makes the decision.

| Decision | Made by | Where it is kept |
| --- | --- | --- |
| A decision about one service or product | The team, or its solution design authority (SDA) | In the service repository, in `docs/adr/` |
| A decision that affects other teams, departs from a guardrail or sets direction for Defra | The [Technical Design Authority (TDA)](https://defra.github.io/architecture/governance/tda/) or the [Technology Governance Board (TGB)](https://defra.github.io/architecture/governance/tgb/) | In the architecture decision register, a SharePoint list on the Defra architecture SharePoint site |

#### Team decisions: in your repository

Keep ADRs as Markdown in your service repository, in `docs/adr/`, numbered in order (`0001-use-defra-id-for-sign-in.md`). They then live with the code, are reviewed through pull requests and are public by default ([GR-OPEN-01](https://defra.github.io/architecture/guardrails/open-source/#gr-open-01)).

#### Enterprise decisions: in the architecture decision register

Decisions taken by the TDA and TGB are recorded in the architecture decision register, in the Defra Microsoft 365 tenancy. Keeping them there means they are under Defra's records management, can include information that should not be public, and do not depend on access to any one repository.

> **To be confirmed**
>
> **TODO:** the address of the architecture decision register on the Defra architecture SharePoint site, who can read it, and who owns it.

### Raise a decision for review

If your decision needs the TDA or TGB, send it to them by email. You do not need a GitHub account or access to the SharePoint site.

1. Write the decision using the [ADR template](https://defra.github.io/architecture/governance/templates/adr/), with status **Proposed**. For a TDA item, also complete the [TDA submission template](https://defra.github.io/architecture/governance/templates/tda-submission/).
2. Email it to [StrategicEnterpriseArchitecture@defra.gov.uk](mailto:StrategicEnterpriseArchitecture@defra.gov.uk), with "ADR:" and the decision title as the subject.
3. An automated flow adds it to the register as **Proposed** and tells the architecture team.
4. An architect triages it: it goes to the TDA, to the TGB, or back to your team or SDA if it does not need either.
5. When the decision is made, the register is updated to **Accepted** or **Rejected**, with the date and any conditions, and you are told the outcome. Copy the outcome into your own repository's ADR if you keep one.

> **To be confirmed**
>
> **TODO:** the Power Automate flow that adds emailed decisions to the register, who owns it, and how long triage takes.

```mermaid
flowchart LR
    accTitle: How a decision reaches the architecture decision register
    accDescr: A team emails a proposed ADR. An automated flow adds it to the register as proposed. An architect triages it to the TDA, the TGB or back to the team. The register records the decision as accepted or rejected and the team is told.
    A["Team emails a proposed ADR"] --> B["Flow adds it to the register: Proposed"]
    B --> C{"Architect triages"}
    C -->|"needs the TDA"| D["TDA review"]
    C -->|"needs the TGB"| E["TGB review"]
    C -->|"team or SDA can decide"| F["Back to the team"]
    D --> G["Register updated: Accepted or Rejected"]
    E --> G
    G --> H["Team told the outcome"]
```

This site does not hold a copy of the register. Decisions about this site itself are in [decisions about this site](https://defra.github.io/architecture/adr/).

### How to write a good ADR

- **One decision per record.** Short is good - a page is usually enough.
- **Make the context clear** for someone who was not in the room.
- **Show real options**, including the strategic option from the [handrail](https://defra.github.io/architecture/handrail/technology-capabilities/).
- **Reference guardrail and capability ids** (for example `GR-HOST-01`, `BC05`) and technology capabilities by name so decisions can be searched across Defra.
- **Be honest about consequences**, including the downsides.
- **Never edit an accepted ADR's decision.** Supersede it with a new one and link the two.

### Template

Copy the [ADR template](https://defra.github.io/architecture/governance/templates/adr/).

### Lifecycle

An ADR starts as **Proposed**. It becomes **Accepted** when the team, SDA or TDA agrees it, or **Rejected**. An accepted ADR is later **Superseded** by a newer ADR, or **Deprecated** when it no longer applies.

```mermaid
stateDiagram-v2
    accTitle: Architecture decision record lifecycle
    accDescr: An ADR is proposed, then accepted or rejected. An accepted ADR can later be superseded or deprecated.
    direction LR
    [*] --> Proposed
    Proposed --> Accepted: agreed by team / SDA / TDA
    Proposed --> Rejected
    Accepted --> Superseded: replaced by a newer ADR
    Accepted --> Deprecated: no longer relevant
```

## Exception request template

- **Page**: <https://defra.github.io/architecture/governance/templates/exception-request/>

Use when you cannot meet a **Must** guardrail. See [exceptions to guardrails](https://defra.github.io/architecture/governance/exceptions/).

```markdown
# Exception request: <guardrail id> for <service>

| | |
| --- | --- |
| Guardrail | e.g. GR-HOST-01 Use Defra's strategic delivery platform by default |
| Service / product | |
| Requested by | |
| SDA view | Supports / Does not support / Not consulted |
| Duration requested | Until YYYY-MM-DD (maximum 12 months) |

## What we propose instead

## Why the guardrail cannot be met

User, business, technical, commercial or timing reasons. If cost, give the
estimated cost of meeting the guardrail.

## Risks and mitigations

| Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- |

## Route back to the guardrail

What would need to change for the service to meet the guardrail, and when.

## Related

- ADR:
- Threat model:
- Security risk record (if a security control is affected):
```

## TDA submission template

- **Page**: <https://defra.github.io/architecture/governance/templates/tda-submission/>

Send to the [Technical Design Authority](https://defra.github.io/architecture/governance/tda/) at least 5 working days before the meeting. Aim for no more than five pages.

```markdown
# TDA submission: <title>

| | |
| --- | --- |
| Team / programme | |
| Presenter(s) | |
| Delivery partner (if any) | |
| Phase | Discovery / Alpha / Beta / Live |
| SDA consulted | Yes / No - name |
| What you need from the TDA | Decision / Advice / Exception |

## 1. Summary

Two or three sentences: what you are doing, why, and what you need.

## 2. Problem and outcomes

- User and business need
- Business capabilities affected (e.g. BC06 Enforce compliance)
- How success will be measured

## 3. Why the TDA?

Novel / cross-cutting / exception to a Must guardrail / technology capability gap / escalated by SDA

## 4. Options considered

Include the strategic options from the technology capability catalogue and why
they do or do not fit.

## 5. Proposed design

- Context diagram
- Container diagram
- Key integrations and data flows
- Technology capabilities used (level 2, e.g. Security & Compliance, Enabling Platforms)

## 6. Guardrails

| Guardrail | Met? | Notes |
| --- | --- | --- |
| GR-HOST-01 | Yes / No / Partly | |

## 7. Risks

Including security (link to current threat model) and data protection (DPIA status).

## 8. Decisions and ADRs

Links to relevant ADRs.
```

## Business capabilities

- **Page**: <https://defra.github.io/architecture/handrail/business-capabilities/>
- **Data**: <https://github.com/DEFRA/architecture/blob/main/capabilities/business-capabilities.yaml>

Business capabilities describe <strong>what</strong> Defra does - not how, not who, and not with which system. They are the stable backbone that strategy, investment and technology hang from.

Level 1 capabilities are agreed; level 2 capabilities are a draft.

| ID | Capability | Type | Level 2 (draft) |
|---|---|---|---|
| BC01 | Act as a custodian of the environment and ecosystems | core | Monitor environmental condition; Protect and recover species and habitats; Manage land, water, air and marine resources; Designate and manage protected sites; Manage flood and coastal erosion risk; Manage natural capital and biodiversity net gain |
| BC02 | Conduct research and analyse evidence | core | Commission and conduct research; Collect and curate evidence; Analyse, model and forecast; Publish official statistics; Horizon scan for emerging risks |
| BC03 | Create policy and legislation | core | Develop and appraise policy options; Consult and gather views; Draft and maintain legislation; Negotiate international agreements; Evaluate policy impact |
| BC04 | Engage with citizens and organisations | core | Provide information and guidance; Manage customer and stakeholder relationships; Handle enquiries, complaints and information requests; Run campaigns and communications; Gather and act on feedback |
| BC05 | Issue licences and permits | core | Determine eligibility and requirements; Assess and determine applications; Issue licences, permits and certificates; Vary, renew, suspend and revoke; Maintain public registers |
| BC06 | Enforce compliance | core | Plan risk-based regulation; Inspect, sample and audit; Gather intelligence and investigate; Take enforcement action; Manage appeals and sanctions |
| BC07 | Administer funds and grants | core | Design schemes; Manage applications and agreements; Verify claims; Make payments; Recover payments and manage irregularities; Evaluate scheme outcomes |
| BC08 | Respond to incidents and crises | core | Plan and exercise for emergencies; Detect and assess incidents; Coordinate response; Contain and control; Recover and learn lessons |
| BC09 | Operate and deploy assets | core | Plan and invest in assets; Build and commission assets; Operate assets; Inspect and maintain assets; Dispose of assets |
| BC10 | Set organisational direction | supporting | Set strategy and priorities; Manage portfolio and investment; Manage performance and risk; Govern and assure; Design the operating model |
| BC11 | Provide shared services | supporting | Manage people; Manage finance; Manage commercial and procurement; Provide digital, data and technology services; Manage estates and facilities; Manage information and records |

### BC01 Act as a custodian of the environment and ecosystems

Understand, protect, restore and enhance the natural environment - land, water, air, seas, habitats and species - for current and future generations.

**Outcomes**: Thriving plants and wildlife; Clean air and clean and plentiful water; Reduced risk from environmental hazards

### BC02 Conduct research and analyse evidence

Build and use the scientific, economic and social evidence base that underpins policy, regulation and operational decisions.

**Outcomes**: Decisions grounded in robust evidence; Trusted official statistics

### BC03 Create policy and legislation

Develop, consult on, implement and evaluate policy, legislation and regulation, including international and trade agreements.

**Outcomes**: Effective, proportionate policy and regulation; Policy informed by those it affects

### BC04 Engage with citizens and organisations

Inform, advise, listen to and build relationships with the public, farmers, businesses, partners and other stakeholders.

**Outcomes**: Users can find what they need and do what they need to do; Strong relationships with the sectors we work with

### BC05 Issue licences and permits

Decide whether and on what terms people and organisations can carry out regulated activities, and keep registers of what has been permitted.

**Outcomes**: Regulated activity happens safely and lawfully; Fast, predictable decisions for applicants

### BC06 Enforce compliance

Check that people and organisations meet their obligations and take proportionate action when they do not.

**Outcomes**: High levels of compliance; Harm prevented, and stopped quickly when it happens

### BC07 Administer funds and grants

Design and run schemes that pay public money for public goods, from application to payment, verification and recovery.

**Outcomes**: Public money delivers environmental and economic outcomes; Payments are accurate, on time and protected from fraud

### BC08 Respond to incidents and crises

Prepare for, detect, respond to and recover from emergencies such as animal and plant disease outbreaks, floods, droughts and pollution.

**Outcomes**: Faster detection and containment; Reduced harm to people, animals, plants and the environment

### BC09 Operate and deploy assets

Plan, build, operate, maintain and dispose of physical assets such as flood defences, laboratories, vessels, land and estate.

**Outcomes**: Assets are available and perform when needed; Whole-life value for money

### BC10 Set organisational direction

Set strategy and priorities, allocate investment, manage performance and risk, and govern the department and its arm's length bodies.

**Outcomes**: Clear priorities and accountable delivery; Investment aligned to outcomes

### BC11 Provide shared services

Provide the people, finance, commercial, digital, data and technology, estates, legal and information services the rest of Defra relies on.

**Outcomes**: Efficient, consistent corporate services; Staff have the tools and support to do their jobs

## Technology capabilities

- **Page**: <https://defra.github.io/architecture/handrail/technology-capabilities/>
- **Data**: <https://github.com/DEFRA/architecture/blob/main/capabilities/technology-capabilities.yaml>

Technology capabilities describe what technology must do to enable Defra's business capabilities. Defra's model is aligned to Technology Business Management (TBM): 6 level 1 areas, each with its level 2 capabilities.

Use technology capabilities to:

- find the capabilities a service needs before choosing products, platforms or suppliers
- check whether Defra already provides a capability before building or buying something new
- find strengths, gaps and investment priorities for strategies and roadmaps
- discuss technology choices in the same language across teams and organisations

Technology capabilities describe what technology must do. [Guardrails](https://defra.github.io/architecture/guardrails/) describe how we expect it to be done.

| Level 1 | Level 2 |
|---|---|
| Business | Product Management; Sales & Marketing; Customer Service; Manufacturing & Delivery |
| Shared & Corporate | Corporate Communication Services; Finance; Health, Safety, and Environmental Services; Legal; Property & Facility Services; Risk, Audit & Compliance Services; Sustainability & ESG; Vendor and Procurement Services; Workforce |
| Workplace | Connectivity; Client Computing; Communication & Collaboration |
| Artificial Intelligence | Agentic; Generative; Interpretive; Predictive |
| Delivery | Development; Enabling Platforms; Operations; Security & Compliance; Strategy & Planning; Support; Geospatial Solutions (Defra Customisation); Scientific Data & Laboratory Solutions (Defra Customisation) |
| Infrastructure | Compute; Data Centre; Data; Network; Storage |

The full technology capability catalogue, with definitions, ownership and lifecycle status, is on Defra's SharePoint and open to Defra staff only.

## Licence

Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
