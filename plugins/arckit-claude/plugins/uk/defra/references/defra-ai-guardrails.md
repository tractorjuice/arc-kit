# Defra Architecture Guardrails: Artificial Intelligence

11 guardrails. 3 are Must and 8 Should. Each is copied whole, with the metadata Defra keeps for it: the phases it applies in, the roles who lead it, the evidence it expects in each phase and the Service Standard, Technology Code of Practice and Secure by Design points it supports. Defra marks these guardrails `draft`.

- **Source**: Defra architecture, built from <https://github.com/DEFRA/architecture> at commit `b3036ceb2` (full SHA `b3036ceb2695e15b50d9600cf850d7cd3de6635d`, 2026-10-14).
- **Built by**: `scripts/uk-defra/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
- **Not a Defra document**: ArcKit's community Defra overlay copies this text; Defra did not make, check or endorse the overlay.

- **Page**: <https://defra.github.io/architecture/guardrails/ai/>
- **Applicability**: tbc
- **Principles it applies**: GR-PRIN-07, GR-PRIN-04

AI can help Defra do more with less - from classifying species in images to drafting responses. These guardrails help teams use it safely, lawfully and transparently.

Applies the DDTS doctrine [assume AI until proven otherwise](https://defra.github.io/architecture/principles/doctrine/#ddts-05), and builds on the [AI Playbook for the UK Government](https://www.gov.uk/government/publications/ai-playbook-for-the-uk-government).

For practical guidance - which tools teams use, what data you can put into them, keeping data safe, working with AI agents and reporting an AI incident - use the [AI digital toolkit](https://digital.defra.gov.uk/ai-toolkit) in the Defra Digital Service Manual, run by the AI Capability and Enablement (AICE) team. Contact details for AICE are on the toolkit's home page. These guardrails set the architecture boundaries; the toolkit tells you how. Technology capability [Artificial intelligence and machine learning](https://defra.github.io/architecture/handrail/technology-capabilities/#artificial-intelligence).

## Index

| ID | Guardrail | Level | Phases | Lead roles |
|---|---|---|---|---|
| GR-AI-01 | Consider AI first | Should | discovery, alpha | product-manager, service-designer |
| GR-AI-02 | Use approved AI services and tenancies | Must | discovery, alpha, beta, live | technical-architect, security-architect |
| GR-AI-03 | Keep a human accountable | Must | alpha, beta, live | service-designer, user-researcher |
| GR-AI-04 | Be transparent | Must | beta, live | content-designer, interaction-designer |
| GR-AI-05 | Evaluate, monitor and threat model | Should | alpha, beta, live | data-architect, security-architect |
| GR-AI-06 | Talk to the TDA about novel use | Should | discovery, alpha | technical-architect |
| GR-AI-07 | Suppliers use AI coding assistants openly and safely | Should | alpha, beta, live | delivery-manager, developer |
| GR-AI-08 | Give agents the least privilege they need | Should | alpha, beta, live | technical-architect, security-architect |
| GR-AI-09 | Get human approval for consequential actions | Should | alpha, beta, live | service-designer, technical-architect |
| GR-AI-10 | Keep an audit trail of what agents do | Should | beta, live | developer, security-architect |
| GR-AI-11 | Defend agents against prompt injection | Should | alpha, beta, live | security-architect, developer |

## Agentic AI

AI agents do more than answer questions: they plan steps and take actions through tools, such as updating records, sending messages or calling APIs. That makes them useful, and it makes mistakes and attacks more costly. For how to build agents in Defra - identity, connecting tools, evaluations and tracing, and which platforms are ready - see [working with AI agents](https://digital.defra.gov.uk/ai-toolkit/guidance/working-with-agents) in the AI digital toolkit, and talk to AICE before you choose a platform. These draft guardrails come from the [guardrail backlog](https://defra.github.io/architecture/about/roadmap/#guardrail-backlog) and apply on top of [GR-AI-02](https://defra.github.io/architecture/guardrails/ai/#gr-ai-02) to [GR-AI-06](https://defra.github.io/architecture/guardrails/ai/#gr-ai-06).

## GR-AI-01 Consider AI first

**Should** When designing a service or process, actively explore whether AI can improve quality, productivity, user experience or outcomes before choosing a traditional approach, and record the reasoning either way.

**Why:** the DDTS doctrine says [assume AI until proven otherwise](https://defra.github.io/architecture/principles/doctrine/#ddts-05). That does not mean AI everywhere; it means deliberately considering the opportunity before dismissing it.

**How to meet it:** in discovery and alpha, look for repetitive tasks, triage, summarising, classification or decision support that AI could help with. Note in your ADR what you considered and why you did or did not use AI.

**In the AI digital toolkit:** start with [check if AI is right for your idea](https://digital.defra.gov.uk/ai-toolkit/triage/question-1), five questions about the problem, users, data, benefits and what you have tried.

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | product-manager, service-designer |
| Evidence | ADR recording the AI options considered and why they were or were not used |
| Automated check | manual |
| Service Standard points | 11 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-01>

## GR-AI-02 Use approved AI services and tenancies

**Must** Services you build run their AI in Defra's cloud tenancies or under approved enterprise agreements. When anyone uses an AI tool, they put Defra data into it only as the [using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) rules in the AI digital toolkit allow - for example, never OFFICIAL-SENSITIVE or personal data in a public consumer tool.

**In the AI digital toolkit:** [choosing a tool](https://digital.defra.gov.uk/ai-toolkit/guidance/choosing-a-tool) and [keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | discovery, alpha, beta, live |
| Lead roles | technical-architect, security-architect |
| Evidence | List of the AI services the service uses and the Defra tenancy or enterprise agreement each runs under |
| Automated check | manual |
| Service Standard points | 9 |
| Technology Code of Practice points | 6, 7 |
| Secure by Design principles | 2 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Any AI services you are exploring identified, with the Defra tenancy or enterprise agreement they would run under |
| alpha | AI services chosen for the design, each confirmed as running in a Defra tenancy or under an approved agreement |
| beta | The AI services in the built service run only in approved tenancies, shown in the hosting design and configuration |
| live | List of AI services in use, reviewed when services or agreements change |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-02>

## GR-AI-03 Keep a human accountable

**Must** Decisions with legal or significant effects on people or organisations - such as licensing, enforcement or payments - have meaningful human oversight, and the ability to challenge.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | service-designer, user-researcher |
| Evidence | Design of the human oversight and challenge route, tested with users |
| Automated check | manual |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Design of the human oversight and challenge route for decisions with significant effects, tested with users in prototypes |
| beta | Human review and challenge built into the service and tested with users and staff |
| live | Records of human review, challenges raised and their outcomes, reviewed regularly |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-03>

## GR-AI-04 Be transparent

**Must** Publish an [Algorithmic Transparency Recording Standard](https://www.gov.uk/government/collections/algorithmic-transparency-recording-standard-hub) record for algorithmic tools that meet its scope, and tell users when they are interacting with AI.

| Field | Value |
|---|---|
| Level | Must |
| Status | draft |
| Phases | beta, live |
| Lead roles | content-designer, interaction-designer |
| Evidence | Link to the published Algorithmic Transparency Recording Standard record and the AI notice shown to users |
| Automated check | manual |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Draft Algorithmic Transparency Recording Standard record, and the notice telling users about AI tested with them |
| live | Link to the published Algorithmic Transparency Recording Standard record, kept current |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-04>

## GR-AI-05 Evaluate, monitor and threat model

**Should** Evaluate models for accuracy, bias and safety before release, monitor them in live, and include AI-specific threats (prompt injection, data leakage, model abuse) in your [threat model](https://defra.github.io/architecture/security/threat-modelling/).

> **Cross-government AI tools**
>
> OCTO's [AI technology enablement](https://architecture.cddo.cabinetoffice.gov.uk/psai-tech/index.html) resources include an AI risk management toolkit, an AI assurance questionnaire, the public sector AI governance operating model and a service assessment questions navigator. Use them to evidence [GR-AI-03](https://defra.github.io/architecture/guardrails/ai/#gr-ai-03), [GR-AI-04](https://defra.github.io/architecture/guardrails/ai/#gr-ai-04) and [GR-AI-05](https://defra.github.io/architecture/guardrails/ai/#gr-ai-05).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | data-architect, security-architect |
| Evidence | Model evaluation results for accuracy, bias and safety, live monitoring, and a threat model that covers AI-specific threats |
| Automated check | manual |
| Service Standard points | 9 |
| Secure by Design principles | 3, 9 |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Evaluation plan for accuracy, bias and safety, and AI-specific threats in the threat model |
| beta | Evaluation results for accuracy, bias and safety before release, and mitigations for AI threats tested |
| live | Monitoring of model performance and drift in live, with evaluation repeated when the model or data changes |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-05>

## GR-AI-06 Talk to the TDA about novel use

**Should** Novel uses of AI, and any use of generative AI in decision making, are reviewed by the [Technical Design Authority](https://defra.github.io/architecture/governance/tda/).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | discovery, alpha |
| Lead roles | technical-architect |
| Evidence | Technical Design Authority review outcome recorded in the ADR |
| Automated check | manual |
| Since version | 0.1.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| discovery | Novel or generative AI use in decision making identified, and a conversation with the Technical Design Authority booked |
| alpha | Technical Design Authority review outcome recorded in the ADR |
| significant-change | Technical Design Authority review of any new AI use introduced by the change |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-06>

## GR-AI-07 Suppliers use AI coding assistants openly and safely

**Should** Delivery partners who use AI coding assistants on Defra work agree which tools they use with Defra, use them only under terms that meet [GR-AI-02](https://defra.github.io/architecture/guardrails/ai/#gr-ai-02), have a person review every change before it is merged, and say in pull requests or delivery reports where AI did significant work.

**Why:** AI coding assistants can speed up delivery, but they can also leak code, secrets or data to a third party, bring in code with unclear licences, and produce plausible but wrong code. Defra owns the code it pays for and must be able to trust it.

**How to meet it:**

- Follow [choosing a tool](https://digital.defra.gov.uk/ai-toolkit/guidance/choosing-a-tool) and [using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) in the AI digital toolkit: what matters is the data you put in, and privacy settings must be on.
- Tell the Defra engagement lead which tools you use at [mobilisation](https://defra.github.io/architecture/partners/mobilisation/), and record them in the repository.
- Follow [AI security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) in the AI digital toolkit: AI-written code clears the same Defra security gates as any other code.
- Never put secrets into prompts.
- Review AI-generated code with the same care as any other code ([GR-DEV-03](https://defra.github.io/architecture/guardrails/software-development/#gr-dev-03)), including licences of any suggested code.

This guardrail is a **draft** proposal. Comment on it by [opening an issue](https://github.com/DEFRA/architecture/issues).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | delivery-manager, developer |
| Evidence | Supplier's agreed list of AI coding assistants and how each runs within Defra-approved terms, the review process for generated code, and disclosure in pull requests or delivery reports |
| Automated check | manual |
| Secure by Design principles | 2, 10 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-07>

## GR-AI-08 Give agents the least privilege they need

**Should** AI agents act under their own identity, with access only to the tools, data and actions their task needs, and never with a person's full permissions.

**Why:** an agent can be tricked, or can be wrong. Limiting what it can reach limits the damage ([GR-IAM-03](https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-03)).

**How to meet it:** list each agent's tools and permissions, grant them to a workload identity for the agent, and review them as you would a privileged user's.

**In the AI digital toolkit:** [working with AI agents](https://digital.defra.gov.uk/ai-toolkit/guidance/working-with-agents).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | technical-architect, security-architect |
| Evidence | List of each agent's tools and permissions, granted to the agent's own identity and reviewed |
| Automated check | manual |
| Secure by Design principles | 7 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Each agent's tools and permissions listed in the design, with a workload identity for the agent |
| beta | Agent permissions configured as designed and tested, including that the agent cannot reach tools it should not |
| live | Agent permissions reviewed regularly, as for a privileged user |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-08>

## GR-AI-09 Get human approval for consequential actions

**Should** An agent does not take an action with legal, financial or significant effects on people, or one that cannot easily be undone, without approval from an accountable person.

**Why:** [GR-AI-03](https://defra.github.io/architecture/guardrails/ai/#gr-ai-03) keeps a human accountable for decisions. Agents act faster than people can notice, so approval has to be designed in, not assumed.

**How to meet it:** classify the agent's actions in alpha. Enforce approval in the tool layer, not only in the prompt, and test that the agent cannot bypass it.

**In the AI digital toolkit:** [working with AI agents](https://digital.defra.gov.uk/ai-toolkit/guidance/working-with-agents).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | service-designer, technical-architect |
| Evidence | Design showing which agent actions need human approval, and tests proving they cannot happen without it |
| Automated check | manual |
| Secure by Design principles | 4 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Agent actions classified, and the actions that need human approval identified in the design |
| beta | Approval enforced in the tool layer, with tests showing the agent cannot act without it |
| live | Approval records reviewed, and the classification updated when the agent gains new tools |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-09>

## GR-AI-10 Keep an audit trail of what agents do

**Should** Record what each agent was asked, what it read, which tools it called with what inputs, who approved what, and the outcome - and send security-relevant events to security monitoring.

**Why:** without a full record, nobody can explain, challenge or reverse what an agent did.

**How to meet it:** log at the tool layer with correlation ids ([GR-OPS-02](https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-02)), and keep records for as long as the decisions they support.

**In the AI digital toolkit:** [working with AI agents](https://digital.defra.gov.uk/ai-toolkit/guidance/working-with-agents).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | beta, live |
| Lead roles | developer, security-architect |
| Evidence | Audit records of agent inputs, tool calls, approvals and outcomes, sent to security monitoring |
| Automated check | manual |
| Secure by Design principles | 5 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| beta | Audit records of agent inputs, tool calls, approvals and outcomes produced and sent to security monitoring |
| live | Audit records retained and reviewed, and used to investigate any problem |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-10>

## GR-AI-11 Defend agents against prompt injection

**Should** Treat everything an agent reads - documents, emails, web pages, tool results - as untrusted input that may try to change its instructions, and design controls that hold even if it does.

**Why:** prompt injection is the most common way to make an agent misuse its tools or leak data.

**How to meet it:** include injection through every input in your [threat model](https://defra.github.io/architecture/security/threat-modelling/) ([GR-AI-05](https://defra.github.io/architecture/guardrails/ai/#gr-ai-05)), separate untrusted content from instructions, restrict tools as in GR-AI-08 and require approval as in GR-AI-09.

**In the AI digital toolkit:** [working with AI agents](https://digital.defra.gov.uk/ai-toolkit/guidance/working-with-agents).

| Field | Value |
|---|---|
| Level | Should |
| Status | draft |
| Phases | alpha, beta, live |
| Lead roles | security-architect, developer |
| Evidence | Threat model covering prompt injection through every input the agent reads, with tested mitigations |
| Automated check | manual |
| Secure by Design principles | 3, 8 |
| Since version | 0.2.0 |
| Last reviewed | 2026-10-01 |

**Evidence by phase**:

| Phase | Evidence |
|---|---|
| alpha | Threat model covering prompt injection through every input the agent reads |
| beta | Prompt injection mitigations tested, including attempts to misuse tools and leak data |
| live | Prompt injection defences re-tested when inputs, tools or models change |

- **Page**: <https://defra.github.io/architecture/guardrails/ai/#gr-ai-11>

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

## Guardrails these cite

Other Defra guardrails named in the AI guardrails, with their statement. The full text is on their pages.

### GR-IAM-03 Authorise on least privilege

**Must** Users, services and pipelines get only the permissions they need, granted through roles or groups, and reviewed regularly.

- **Page**: <https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-03>

### GR-OPS-02 Log in a structured, safe way

**Should** Use structured (JSON) logs with correlation identifiers across service boundaries. Never log secrets, tokens or unnecessary personal data.

- **Page**: <https://defra.github.io/architecture/guardrails/observability-and-operations/#gr-ops-02>

### GR-DEV-03 Protect the main branch

**Should** Main branches are protected: changes arrive through pull requests with at least one review and passing automated checks.

- **Page**: <https://defra.github.io/architecture/guardrails/software-development/#gr-dev-03>

## Licence

Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
