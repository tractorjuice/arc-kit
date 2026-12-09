# Defra Architecture: DDTS Doctrine and Strategic Architecture Principles

The 7 points of the DDTS doctrine (status `draft`) and Defra's 8 Strategic Architecture Principles (status `endorsed`), each copied whole. The doctrine sits above the principles; the guardrails make both practical.

- **Source**: Defra architecture, built from <https://github.com/DEFRA/architecture> at commit `b3036ceb2` (full SHA `b3036ceb2695e15b50d9600cf850d7cd3de6635d`, 2026-10-14).
- **Built by**: `scripts/uk-defra/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
- **Not a Defra document**: ArcKit's community Defra overlay copies this text; Defra did not make, check or endorse the overlay.

> **Doctrine status**: This is the CDIO's initial draft. It will be refined, challenged and improved with colleagues across DDTS over the coming months.

## Index

| ID | Name | Kind |
|---|---|---|
| DDTS-01 | Platforms before projects. Built as products. | Doctrine |
| DDTS-02 | Standards and guardrails before exceptions. | Doctrine |
| DDTS-03 | Reuse before buy. | Doctrine |
| DDTS-04 | Data is an enterprise asset. | Doctrine |
| DDTS-05 | Assume AI until proven otherwise. | Doctrine |
| DDTS-06 | Outcomes and services over organisational structures. | Doctrine |
| DDTS-07 | Digital first where appropriate. | Doctrine |
| GR-PRIN-01 | Delivery-focused architecture | Principle |
| GR-PRIN-02 | Design for users | Principle |
| GR-PRIN-03 | Maximise value, minimise waste | Principle |
| GR-PRIN-04 | Clean data, clear decisions | Principle |
| GR-PRIN-05 | Connect and collaborate | Principle |
| GR-PRIN-06 | Secure today, safe tomorrow | Principle |
| GR-PRIN-07 | Empower to innovate | Principle |
| GR-PRIN-08 | Right tools, right place | Principle |

## DDTS doctrine

- **Page**: <https://defra.github.io/architecture/principles/doctrine/>

Seven non-negotiables set by the Chief Digital and Information Officer for Defra's Digital, Data and Technology Services (DDTS). They give everyone a common way of thinking and a consistent basis for decisions, so people can decide well without escalating every choice.

> **Why doctrine, not principles**
>
> Principles are often interpreted as advisory; a doctrine is different. It provides a common way of thinking and a consistent basis for decision-making. It helps people make good decisions without needing to escalate every choice, while ensuring we move in the same direction as a function.

The doctrine sits above the [architecture principles](https://defra.github.io/architecture/principles/architecture-principles/) and the [guardrails](https://defra.github.io/architecture/guardrails/). The principles explain how architecture applies the doctrine; the guardrails make it practical for delivery teams. See [how they fit together](https://defra.github.io/architecture/principles/).

### DDTS-01

**Doctrine**: Platforms before projects. Built as products.

We will increasingly invest in reusable platforms and long-lived products rather than creating one-off solutions for individual programmes. This will let us scale delivery, reduce duplication and improve consistency across Defra.

**For example:** instead of every programme commissioning its own technology solution, we build reusable capabilities on the Core Delivery Platform that can be used many times.

**Where this shows up:** [GR-PRIN-01 Delivery-focused architecture](https://defra.github.io/architecture/principles/architecture-principles/#gr-prin-01), [GR-PRIN-03 Maximise value, minimise waste](https://defra.github.io/architecture/principles/architecture-principles/#gr-prin-03), [GR-HOST-01 Use Defra's strategic delivery platform](https://defra.github.io/architecture/guardrails/hosting-and-platforms/#gr-host-01), [technology capabilities](https://defra.github.io/architecture/handrail/technology-capabilities/).

**Applied by**: GR-PRIN-01, GR-PRIN-03

### DDTS-02

**Doctrine**: Standards and guardrails before exceptions.

Standards exist to help us move faster, reduce risk and improve interoperability. Exceptions will always be possible where justified, but they should be the exception rather than the starting point.

**For example:** teams use Defra's approved identity, security and hosting patterns by default, and only seek exceptions where there is a clear business need.

**Where this shows up:** the [guardrails](https://defra.github.io/architecture/guardrails/), [exceptions to guardrails](https://defra.github.io/architecture/governance/exceptions/), [GR-IAM-01](https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-01), [GR-SEC-01](https://defra.github.io/architecture/guardrails/security/#gr-sec-01), [GR-HOST-01](https://defra.github.io/architecture/guardrails/hosting-and-platforms/#gr-host-01).

**Applied by**: GR-PRIN-01, GR-PRIN-06

### DDTS-03

**Doctrine**: Reuse before buy.

Before procuring new technology, we first ask whether an existing capability, platform or service can meet the need. This reduces complexity, improves value for money and creates a more coherent technology landscape.

**For example:** before buying a new workflow tool, we first ask whether an existing platform already provides that capability.

**Where this shows up:** [GR-PRIN-03 Maximise value, minimise waste](https://defra.github.io/architecture/principles/architecture-principles/#gr-prin-03), [GR-TECH-01 Look for something to reuse first](https://defra.github.io/architecture/guardrails/choosing-technology/#gr-tech-01), [technology capabilities](https://defra.github.io/architecture/handrail/technology-capabilities/).

**Applied by**: GR-PRIN-03

### DDTS-04

**Doctrine**: Data is an enterprise asset.

Data belongs to the organisation, not to individual systems, teams or programmes. We manage data as a strategic asset that can be reused securely to improve services, decisions and outcomes.

**For example:** we do not ask colleagues or citizens for the same information more than once if we already hold it and can use it appropriately and lawfully.

**Where this shows up:** [GR-PRIN-04 Clean data, clear decisions](https://defra.github.io/architecture/principles/architecture-principles/#gr-prin-04), [GR-DATA-01 Every data set has an owner](https://defra.github.io/architecture/guardrails/data/#gr-data-01), [GR-DATA-04 Collect once, share safely](https://defra.github.io/architecture/guardrails/data/#gr-data-04), [Defra on a page](https://defra.github.io/architecture/data/defra-on-a-page/).

**Applied by**: GR-PRIN-04, GR-PRIN-05

### DDTS-05

**Doctrine**: Assume AI until proven otherwise.

When tackling a problem or designing a service, we actively consider whether AI can improve quality, productivity, user experience or outcomes. This does not mean using AI everywhere. It means being deliberate about exploring the opportunity before dismissing it.

**For example:** when designing a new process, we first consider whether AI could automate repetitive tasks, improve decision-making or enhance the user experience, before defaulting to a traditional approach.

**Where this shows up:** [GR-PRIN-07 Empower to innovate](https://defra.github.io/architecture/principles/architecture-principles/#gr-prin-07), [GR-AI-01 Consider AI first](https://defra.github.io/architecture/guardrails/ai/#gr-ai-01), [artificial intelligence guardrails](https://defra.github.io/architecture/guardrails/ai/).

**Applied by**: GR-PRIN-07, GR-PRIN-04

### DDTS-06

**Doctrine**: Outcomes and services over organisational structures.

Citizens and colleagues experience services, not organisational charts. We organise our thinking around outcomes, user needs and end-to-end services rather than internal boundaries.

**For example:** when improving a service, we focus on the end-to-end experience for the user, even if that needs several teams to work across organisational boundaries.

**Where this shows up:** [GR-PRIN-02 Design for users](https://defra.github.io/architecture/principles/architecture-principles/#gr-prin-02), [business capabilities](https://defra.github.io/architecture/handrail/business-capabilities/), which are deliberately independent of organisation structure.

**Applied by**: GR-PRIN-02, GR-PRIN-05

### DDTS-07

**Doctrine**: Digital first where appropriate.

We challenge manual and paper-based processes by default, and design digital services that are simpler, faster and easier to use.

**For example:** when redesigning a process, we start by asking how it could work digitally, rather than replicating existing manual steps online.

**Where this shows up:** [GR-PRIN-02 Design for users](https://defra.github.io/architecture/principles/architecture-principles/#gr-prin-02), [front end and accessibility](https://defra.github.io/architecture/guardrails/front-end-and-accessibility/), the [Defra Digital Service Manual](https://digital.defra.gov.uk/service-manual).

**Applied by**: GR-PRIN-02, GR-PRIN-08

## Strategic Architecture Principles

- **Page**: <https://defra.github.io/architecture/principles/architecture-principles/>

Defra's eight Strategic Architecture Principles. They make decisions consistent, reduce complexity and stop change fragmenting across services. Use them to govern technology change across Defra so that it supports Defra's strategic goals.

The principles apply the [DDTS doctrine](https://defra.github.io/architecture/principles/doctrine/) to technology change, and every guardrail puts one or more of them into practice - see [how they fit together](https://defra.github.io/architecture/principles/). When a guardrail does not give you a direct answer, ask: *which option best fits these principles?*

### GR-PRIN-01: Delivery-focused architecture

**Principle** Architecture is a service to delivery teams. Architecture principles will support seamless delivery pipelines, enabling rapid, low-risk releases.

**Rationale:** The core purpose of these principles is to support Defra's ability to deliver value continuously and reliably. Without delivery-focused principles, architecture can become a bottleneck rather than a business enabler. Streamlining change with predictable, low-risk releases improves user satisfaction and business responsiveness.

**How to follow it:**

- Keep architectural governance lightweight and built into delivery workflows - automated guardrails over manual reviews.
- Give timely, context-aware guidance aligned with product and delivery cadences.
- Design services for observability so teams can learn quickly and roll back when needed.
- Invest in automation and standardised environments.
- Keep services loosely coupled to allow incremental changes and isolated deployments.

**See also:** [governance](https://defra.github.io/architecture/governance/), the [decision check](https://defra.github.io/architecture/governance/decision-check/), [software development](https://defra.github.io/architecture/guardrails/software-development/), [hosting and platforms](https://defra.github.io/architecture/guardrails/hosting-and-platforms/), [observability and operations](https://defra.github.io/architecture/guardrails/observability-and-operations/).

**Guardrail pages that apply it**: [Choosing technology](https://defra.github.io/architecture/guardrails/choosing-technology/); [Hosting and platforms](https://defra.github.io/architecture/guardrails/hosting-and-platforms/); [Observability and operations](https://defra.github.io/architecture/guardrails/observability-and-operations/); [Products and platforms](https://defra.github.io/architecture/guardrails/products-and-platforms/); [Software development](https://defra.github.io/architecture/guardrails/software-development/)

### GR-PRIN-02: Design for users

**Principle** Create intuitive, accessible, user-friendly and consistent solutions that simplify access and improve user experience.

**Rationale:** Technology should serve the needs of the people using it. Services that are not accessible or fail to meet users' needs introduce friction, reduce adoption and create inequality. Designing with empathy, grounded in research and aligned with accessibility standards, makes solutions inclusive, usable and effective. Use user-centred design methods from inception through delivery.

**How to follow it:**

- Use the common user interface standards and design templates agreed across Defra group, based on government (GDS) standards.
- Design every solution around the customer, colleague and partner experience, to meet agreed service levels.
- Assess off-the-shelf systems against Defra user interface standards to maximise compliance.
- Reuse existing processes for similar user-facing tasks across Defra and its arm's length bodies - issuing permits, managing customer cases - so they feel familiar to users.

**See also:** [front end and accessibility](https://defra.github.io/architecture/guardrails/front-end-and-accessibility/), [identity and access](https://defra.github.io/architecture/guardrails/identity-and-access/), the [Defra Digital Service Manual](https://digital.defra.gov.uk/service-manual).

**Guardrail pages that apply it**: [Digital first and end-to-end services](https://defra.github.io/architecture/guardrails/digital-first/); [Front end and accessibility](https://defra.github.io/architecture/guardrails/front-end-and-accessibility/)

### GR-PRIN-03: Maximise value, minimise waste

**Principle** Focus on delivering greater value to customers and citizens through reuse of common capabilities and effective technology management.

**Rationale:** Architecture should guide Defra towards the most value with the least effort and risk. Reusing existing, compliant capabilities reduces duplication, gets services live faster and keeps them consistent and compliant. Minimising waste - of time, budget, technology and effort - supports strategic alignment, efficiency and sustainability. Architecture should help teams "build less and deliver more".

**How to follow it:**

- Evaluate and prioritise reuse of existing platforms, APIs, components and services before starting custom development.
- Maintain an up-to-date catalogue of approved, reusable capabilities - see [technology capabilities](https://defra.github.io/architecture/handrail/technology-capabilities/).
- Make the health, compliance and ownership of reusable components visible, so teams can make informed reuse decisions.
- Include cost-benefit analysis in architectural decisions to find high-impact, low-effort options.
- Discourage one-off solutions and use patterns that minimise technical debt.
- Include reuse checks in architecture reviews, and require justification for duplicating a capability.

**See also:** [choosing technology](https://defra.github.io/architecture/guardrails/choosing-technology/), the [handrail](https://defra.github.io/architecture/handrail/), [hosting and platforms](https://defra.github.io/architecture/guardrails/hosting-and-platforms/), [open source](https://defra.github.io/architecture/guardrails/open-source/), [sustainability](https://defra.github.io/architecture/guardrails/sustainability/).

**Guardrail pages that apply it**: [Choosing technology](https://defra.github.io/architecture/guardrails/choosing-technology/); [Hosting and platforms](https://defra.github.io/architecture/guardrails/hosting-and-platforms/); [Open source and working in the open](https://defra.github.io/architecture/guardrails/open-source/); [Products and platforms](https://defra.github.io/architecture/guardrails/products-and-platforms/); [Software development](https://defra.github.io/architecture/guardrails/software-development/); [Sustainability](https://defra.github.io/architecture/guardrails/sustainability/)

### GR-PRIN-04: Clean data, clear decisions

**Principle** Ensure data is clean, accurate, consistent, timely and accessible, using AI to enhance data quality, integration and insights.

**Rationale:** High-quality data is the foundation of good decisions and operational excellence. Inaccurate or unavailable data undermines trust, leads to poor outcomes and increases risk. Services must protect data integrity and accessibility so insight and action can be timely. AI and automation can improve data quality, streamline integration and generate deeper insight.

**How to follow it:**

- Set clear ownership, accountability and policies to maintain data quality standards.
- Automate detecting and correcting data errors at ingestion and throughout the data lifecycle.
- Align data definitions and formats across services and platforms.
- Design for timely data updates and low-latency access.
- Use AI for anomaly detection, predictive data quality, intelligent integration and richer analytics.
- Provide secure, scalable data platforms and APIs for easy, governed access.
- Treat data quality as a prerequisite for analytical and operational decisions.

**See also:** [data guardrails](https://defra.github.io/architecture/guardrails/data/), [Defra on a page](https://defra.github.io/architecture/data/defra-on-a-page/), [data standards](https://defra.github.io/architecture/data/data-standards/), [artificial intelligence](https://defra.github.io/architecture/guardrails/ai/).

**Guardrail pages that apply it**: [Artificial intelligence](https://defra.github.io/architecture/guardrails/ai/); [Data](https://defra.github.io/architecture/guardrails/data/)

### GR-PRIN-05: Connect and collaborate

**Principle** Create a flexible, connected and interoperable ecosystem through integration, automation and AI, to give streamlined user journeys and seamless data flows.

**Rationale:** Defra relies on a network of systems, services and partner organisations. Services designed in isolation fragment journeys and duplicate effort. Services must be interoperable - able to exchange data, trigger actions and adapt across systems - using APIs, integration patterns, automation and orchestration, so Defra can scale and evolve as needs change.

**How to follow it:**

- Expose well-documented, secure, reusable APIs by default.
- Consider how each service fits into wider workflows, data flows and [business capabilities](https://defra.github.io/architecture/handrail/business-capabilities/).
- Use industry standards to maximise compatibility and future-proofing.
- Invest in a robust integration platform for real-time and batch processing.
- Support event-driven architecture and intelligent automation.
- Enable single sign-on and consistent identity management across services.
- Share clean, consistent, context-rich data while respecting privacy, ethics and compliance.

**See also:** [APIs and integration](https://defra.github.io/architecture/guardrails/apis-and-integration/), [identity and access](https://defra.github.io/architecture/guardrails/identity-and-access/), [data guardrails](https://defra.github.io/architecture/guardrails/data/).

**Guardrail pages that apply it**: [APIs and integration](https://defra.github.io/architecture/guardrails/apis-and-integration/); [Identity and access](https://defra.github.io/architecture/guardrails/identity-and-access/)

### GR-PRIN-06: Secure today, safe tomorrow

**Principle** Implement robust security measures to protect data and systems and maintain a secure environment.

**Rationale:** Security must be part of the architecture, not an afterthought. As threats become more sophisticated, building security in from the outset protects users, safeguards data and keeps Defra compliant. Secure-by-design approaches reduce vulnerabilities early, cut the cost of rework and build trust.

**How to follow it:**

- Manage security in proportion to risk - for example, balancing data security with the need to share data.
- Follow the Defra group Security (DgS) strategy and recommendations.
- Use role-based access control to manage access to system functions and data.

**See also:** [security guardrails](https://defra.github.io/architecture/guardrails/security/), [Secure by Design in Defra](https://defra.github.io/architecture/security/secure-by-design/), [threat modelling](https://defra.github.io/architecture/security/threat-modelling/).

**Guardrail pages that apply it**: [Identity and access](https://defra.github.io/architecture/guardrails/identity-and-access/); [Security](https://defra.github.io/architecture/guardrails/security/)

### GR-PRIN-07: Empower to innovate

**Principle** Give the business the knowledge and tools to use its creativity to deliver innovative change.

**Rationale:** Innovation keeps Defra resilient and adaptive. It only happens when it is enabled by intentional structures, culture and support: people need the right tools, spaces to experiment and the knowledge to decide well. Architecture should guide technology exploration, lower barriers to experimentation and build innovation into delivery.

**How to follow it:**

- Provide reusable frameworks, playbooks and technology sandboxes for low-friction experimentation.
- Use lightweight governance and automated controls so teams can explore safely within defined boundaries.
- Promote communities of practice, design patterns and internal case studies.
- Encourage experimentation with emerging technologies (such as AI, low-code and digital twins) through pilots.
- Provide non-production environments where teams can test bold ideas safely.
- Bring architects, technologists and business units together to act on innovation opportunities aligned to outcomes.
- Track innovation by value, scalability and learning - not just technical novelty.

**See also:** [artificial intelligence](https://defra.github.io/architecture/guardrails/ai/), the [decision check](https://defra.github.io/architecture/governance/decision-check/), [open source and working in the open](https://defra.github.io/architecture/guardrails/open-source/).

**Guardrail pages that apply it**: [Artificial intelligence](https://defra.github.io/architecture/guardrails/ai/); [Open source and working in the open](https://defra.github.io/architecture/guardrails/open-source/)

### GR-PRIN-08: Right tools, right place

**Principle** Equip staff with the tools and devices they need to communicate and operate effectively in all conditions.

**Rationale:** One-size-fits-all solutions fail people working in laboratories, in the field or in remote areas with limited connectivity. Architecture must support flexible, secure, context-aware device strategies - rugged hardware, offline working, reliable connectivity - so staff can work productively and safely anywhere. Fit-for-purpose equipment directly affects service quality, resilience and user satisfaction.

**How to follow it:**

- Guide the procurement and support of devices suited to the user's context - rugged tablets for fieldwork, secure laptops for remote access, specialist laboratory equipment.
- Support offline-first working and resilient syncing where connectivity is unreliable or absent.
- Provide portable connectivity, mobile data access and satellite support where infrastructure is lacking.
- Extend security policies and controls to every device type and location, with remote updates, encryption and endpoint protection.
- Design IT support for diverse contexts: self-service, remote diagnostics and on-site support.
- Keep devices easy to replace or upgrade as needs change.

**See also:** [front end and accessibility](https://defra.github.io/architecture/guardrails/front-end-and-accessibility/#gr-fe-05) (low bandwidth), [field work and inspection](https://defra.github.io/architecture/handrail/technology-capabilities/#manufacturing-and-delivery), [staff identity](https://defra.github.io/architecture/guardrails/identity-and-access/#gr-iam-02).

---

<small>Source: Defra Strategic Architecture Principles, owned by the Strategic Architecture team. Changes to these principles are approved by the [Technology Governance Board](https://defra.github.io/architecture/governance/tgb/).</small>

**Guardrail pages that apply it**: [Field working and devices](https://defra.github.io/architecture/guardrails/field-working-and-devices/); [Front end and accessibility](https://defra.github.io/architecture/guardrails/front-end-and-accessibility/)

## Licence

Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
