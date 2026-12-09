# Home Office Engineering Principles

<!-- markdownlint-disable MD026 MD040 MD049 -->

Source: <https://engineering.homeoffice.gov.uk/principles/>, built from <https://github.com/UKHomeOffice/engineering-guidance-and-standards> at commit `2c279e2ca` (2026-12-04).

19 principles. The Home Office says principles guide the behaviour and decisions of engineering teams; unlike its standards they carry no MUST requirements. Each entry keeps the Home Office's own description, the first paragraph of its rationale (with the list it introduces when it ends in a colon), and its applications and implications. The page link has the rest.

Principle numbers (`HOP-01`) are ArcKit's, in alphabetical order of title; the Home Office does not number its principles.

## Index

| No. | Principle | Last updated |
|---|---|---|
| HOP-01 | [Automate to eliminate manual steps](https://engineering.homeoffice.gov.uk/principles/automate-to-eliminate-manual-steps/) | 2026-02-13 |
| HOP-02 | [Be collaborative](https://engineering.homeoffice.gov.uk/principles/be-collaborative/) | 2023-06-22 |
| HOP-03 | [Continuously maintain and evolve](https://engineering.homeoffice.gov.uk/principles/continuously-maintain-and-evolve/) | 2025-03-07 |
| HOP-04 | [Deploy little and often](https://engineering.homeoffice.gov.uk/principles/deploy-little-and-often/) | 2024-09-26 |
| HOP-05 | [Design for success](https://engineering.homeoffice.gov.uk/principles/design-for-success/) | 2023-06-09 |
| HOP-06 | [Design from evidence](https://engineering.homeoffice.gov.uk/principles/design-from-evidence/) | 2023-08-09 |
| HOP-07 | [End to end product ownership](https://engineering.homeoffice.gov.uk/principles/end-to-end-product-ownership/) | 2023-08-25 |
| HOP-08 | [Keep it simple](https://engineering.homeoffice.gov.uk/principles/keep-it-simple/) | 2025-01-08 |
| HOP-09 | [Monitor and measure proactively](https://engineering.homeoffice.gov.uk/principles/monitor-and-measure/) | 2023-07-28 |
| HOP-10 | [Proportionate security](https://engineering.homeoffice.gov.uk/principles/proportionate-security/) | 2023-07-13 |
| HOP-11 | [Provide a good engineering experience](https://engineering.homeoffice.gov.uk/principles/provide-good-engineering-experience/) | 2023-07-26 |
| HOP-12 | [Quality assurance and testing](https://engineering.homeoffice.gov.uk/principles/quality-assurance-and-testing/) | 2025-07-25 |
| HOP-13 | [Secure by design](https://engineering.homeoffice.gov.uk/principles/secure-by-design/) | 2025-08-27 |
| HOP-14 | [Security is everyone's responsibility](https://engineering.homeoffice.gov.uk/principles/security-is-everyones-responsibility/) | 2025-08-27 |
| HOP-15 | [Use AI tools in Home Office Digital product teams](https://engineering.homeoffice.gov.uk/principles/use-ai-tools/) | 2026-05-18 |
| HOP-16 | [Well managed code](https://engineering.homeoffice.gov.uk/principles/well-managed-code/) | 2023-07-14 |
| HOP-17 | [Work in the open](https://engineering.homeoffice.gov.uk/principles/work-in-the-open/) | 2023-07-13 |
| HOP-18 | [Write maintainable, reusable and evolutionary code](https://engineering.homeoffice.gov.uk/principles/write-maintainable-reusable-and-evolutionary-code/) | 2023-07-25 |
| HOP-19 | [Zero trust](https://engineering.homeoffice.gov.uk/principles/zero-trust/) | 2023-07-13 |

## HOP-01: Automate to eliminate manual steps

- **Page**: <https://engineering.homeoffice.gov.uk/principles/automate-to-eliminate-manual-steps/>
- **Last updated**: 2026-02-13
- **Tags**: Automation, Ways of working, Operations, SRE, Quality engineering, Build, release and deploy

**Description**: Manual processes increase operational cost, introduce human error and slow teams down. Designing for automation from the outset results in more reliable, maintainable and scalable systems. This principle encourages teams to minimise toil by removing manual steps in the design, build and operation of services, tooling and platforms.

**Rationale**: Services often reach live service without the necessary administration tooling, creating avoidable burdens on engineers. This results in time-consuming manual work, higher error rates and increased long‑term costs.

**Applications and implications**:

- Applications: Automate repeatable operational tasks wherever possible.
- Applications: Consider operational cost and required automation early in architecture and design, not after go‑live.
- Applications: Ensure new services include necessary administration or operational tooling as part of initial delivery.
- Applications: Apply automation consistently across external‑facing services, internal tooling, infrastructure and platforms.
- Applications: Evaluate automation maturity when onboarding services from third‑party suppliers.
- Applications: Refer to SRE *Eliminating Toil* guidance when identifying suitable automation candidates.
- Implications: Teams may need to make upfront investments in automation to reduce longer‑term operational costs.
- Implications: Some services may require improved tooling or refactoring to minimise manual administration.
- Implications: Automation should be treated as a core requirement, not an optional enhancement.

## HOP-02: Be collaborative

- **Page**: <https://engineering.homeoffice.gov.uk/principles/be-collaborative/>
- **Last updated**: 2023-06-22
- **Tags**: Software design, Ways of working

**Description**: Engineers should collaborate widely with other teams and professions, as well as closely with their immediate colleagues.

**Rationale**: Collaboration helps us to have a more joined up approach, to break down silos and build cross-functional relationships. It allows us to learn from each other rather than repeat each other's mistakes.

**Applications and implications**:

- Work together closely in your team to iterate your design and code - pair programming can be good for this
- Use code reviews as an opportunity to transfer knowledge, build capability and strengthen solutions, not just as quality control
- Actively seek differing perspectives. Share ideas not only within your team or business area but with other professions too, for example with show and tells
- Choose communication channels that encourage your team to work together. This might be frequent ceremonies and sessions, or it might be asynchronous messages - everyone is different, try to find a balance that works best for your colleagues
- Create and take opportunities to work with other teams to build shared and reusable things when it would be beneficial to do so

## HOP-03: Continuously maintain and evolve

- **Page**: <https://engineering.homeoffice.gov.uk/principles/continuously-maintain-and-evolve/>
- **Last updated**: 2025-03-07
- **Tags**: Ways of working, Infrastructure, Dependencies, Security, SRE
- **Related on the Home Office site**: [Write maintainable, reusable and evolutionary code](https://engineering.homeoffice.gov.uk/principles/write-maintainable-reusable-and-evolutionary-code/); [Well managed code](https://engineering.homeoffice.gov.uk/principles/well-managed-code/); [GOV.UK Service Standard - Iterate and improve frequently](https://www.gov.uk/service-manual/service-standard/point-8-iterate-and-improve-frequently)

**Description**: Building great products isn't just about writing good code initially - it's about continuously maintaining and evolving them. Regularly update codebases, dependencies, pipelines, infrastructure, and processes to ensure they remain secure, performant, and aligned with current standards. Avoid allowing systems to stagnate by scheduling maintenance and improvements as a regular part of the delivery lifecycle.

**Rationale**: Outdated systems are harder to support and integrate with modern components, leading to increased technical debt over time. Regular updates are essential to reduce exposure to known vulnerabilities, enhancing the security of the system. Keeping tools and libraries up to date also sustains efficiency by leveraging improved performance and new features. Neglecting regular maintenance often results in costly big bang upgrades, making continuous updates a more cost-effective approach.

**Applications and implications**:

- Schedule time dedicated to updating dependencies, refactoring code, and maintaining pipelines. This proactive approach ensures that systems remain current and reduces the risk of accumulating technical debt
- Continuously observe and assess updates in the technology ecosystem, such as new library versions or framework releases. Staying informed enables timely adoption of improvements and ensures compatibility with external systems
- Regularly review the [Home Office Engineering Guidance and Standards](https://engineering.homeoffice.gov.uk/) to ensure that products remaining aligned with standards and best practices
- Automatically detect outdated dependencies and facilitate testing processes. Automation streamlines maintenance tasks, minimises human error, and accelerates the integration of necessary updates
- Incorporate planned and measurable maintenance activities into team roadmaps. By formally recognising maintenance as a critical component of the development lifecycle, teams can allocate resources effectively and maintain system integrity over time

## HOP-04: Deploy little and often

- **Page**: <https://engineering.homeoffice.gov.uk/principles/deploy-little-and-often/>
- **Last updated**: 2024-09-26
- **Tags**: Build, release and deploy, Ways of working, Deployment, CI/CD, Quality engineering
- **Related on the Home Office site**: [Selecting a deployment strategy](https://engineering.homeoffice.gov.uk/patterns/selecting-a-deployment-strategy/); [Make small changes](https://engineering.homeoffice.gov.uk/patterns/make-small-changes/)

**Description**: Deploying little and often is the practice of regularly deploying small changes, to production if possible, to avoid long intervals between deployments.

**Rationale**: Deploying little and often reduces lead time from change request to release, for both new features and bug fixes. This enables users to see changes faster and provide feedback.

**Applications and implications**:

- This principle is reliant on good quality tests which validate the release before it gets to production. These tests reinforce the confidence in our builds so that we can deploy often. Adding automated test coverage for example can greatly improve a team's likelihood of achieving this principle.
- We have CI/CD pipelines that are quick and efficient, automating repetitive tasks so that we can deploy little and often
- We must be aware of how frequent releases affect users, and consider whether it is applicable in each use case. For example, where a breaking change is introduced, or an in-progress operation would be affected
- Deployment strategies should be considered where appropriate. For example, feature flags can be used to allow deployments to occur without releasing new functionality to all users at once. See [Selecting a deployment strategy](https://engineering.homeoffice.gov.uk/patterns/selecting-a-deployment-strategy/) for more detail

## HOP-05: Design for success

- **Page**: <https://engineering.homeoffice.gov.uk/principles/design-for-success/>
- **Last updated**: 2023-06-09
- **Tags**: Software design

**Description**: Systems and applications should be designed so that they can be efficiently maintained, developed and deliver their intended value for users. Use success criteria to measure your designs against user needs, business and governance direction, and non-functional requirements such as reliability and security.

**Rationale**: A clear understanding and focus on meeting user and business needs is vital for delivering value for money when designing software solutions. Meeting non-functional requirements at the right time (often earlier) reduces the effort and cost of building secure and performant applications.

**Applications and implications**:

- Engage with and understand the needs of your users and stakeholders. Get their feedback regularly to be assured that you are delivering value (for example using user research, using prototyping and fast feedback)
- Actively manage technical debt and design your implementation so the solution is the right size at the right time
- Build or leverage reusable components and patterns where appropriate
- Design for the minimal team - consider existing engineering capabilities when making technology choices (use languages and frameworks that the Home Office or the team already has experience in where appropriate) so that iteration and support are achievable without unnecessary overhead. Remember that developers are users too.
- Pick the times when you need to be innovative or 'get something off the shelf'. Wardley maps help you do that more confidently
- Keep it simple, but think about extensibility - will your design allow for delivery of potential future needs? Can you use a simpler framework that will allow you to deliver more quickly?

## HOP-06: Design from evidence

- **Page**: <https://engineering.homeoffice.gov.uk/principles/design-from-evidence/>
- **Last updated**: 2023-08-09
- **Tags**: Software design, Documentation
- **Related on the Home Office site**: [SEGAS-00008 Accessibility](https://engineering.homeoffice.gov.uk/standards/accessibility/)

**Description**: Evidence-based decisions improve our ability to meet user needs. Without evidence of why we do things and their impact, it is hard to know what problems there are, what features should be implemented and how best to maintain our products.

**Rationale**: Successfully meeting user needs requires a proven understanding of user experience.  We must ensure that the evidence we base our decisions on is up to date, valid and transparent.  This allows us to iterate with short feedback loops and provide value back to our users more quickly.   This applies across the whole lifecycle of a product. Evidence can be drawn from user research and other non-functional elements, for example legal, security, performance and other compliance requirements.

**Applications and implications**:

- Be product centric. Understand user needs and provide evidence for the successful delivery of functionality. User research is a great way to do this, especially as part of short, continuous, agile feedback loops
- All needs and requirements - whether functional or non-functional - should be documented, pointing back to the evidence base and rationale for the requirement
- Tests should be used to provide evidence that requirements have been met. This should be understandable to stakeholders so that they have confidence in the software
- Provide evidence for design decisions in documentation and adhere to the [minimal documentation standard](https://engineering.homeoffice.gov.uk/standards/minimal-documentation-set-for-a-product/) - technical decision logs and other useful design artefacts make assurance, future maintenance and development easier

## HOP-07: End to end product ownership

- **Page**: <https://engineering.homeoffice.gov.uk/principles/end-to-end-product-ownership/>
- **Last updated**: 2023-08-25
- **Tags**: Ways of working

**Description**: Engineering teams will follow a product-centric approach. They will form part of an enduring multidisciplinary team, with full-stack and full-lifecycle ownership, from application build through to the ongoing operation and iteration of services in the 'Live' phase.

**Rationale**: As digital services become more intertwined with our core business we need to be able to quickly adapt our digital products in response to change requests from the business. Following this, the [Home Office DDaT Strategy directs us to be product-centric](https://www.gov.uk/government/publications/home-office-digital-data-and-technology-strategy-2024/home-office-digital-data-and-technology-strategy-2024#be-product-centric), basing our decisions on whether they will help users achieve their goal (outcomes).

**Applications and implications**:

- Think in terms of products instead of projects. Unlike projects, products should be iterated on for the long-term
- Consider [Team Topologies](https://teamtopologies.com/) - align products, teams and architecture to allow sustained delivery of value streams
- Product teams own components, tests, deployment and configuration, infrastructure as code, reliability, processes and documentation

## HOP-08: Keep it simple

- **Page**: <https://engineering.homeoffice.gov.uk/principles/keep-it-simple/>
- **Last updated**: 2025-01-08
- **Tags**: Ways of working, Software design, Maintainability, Reusability
- **Related on the Home Office site**: [Write maintainable, reusable and evolutionary code](https://engineering.homeoffice.gov.uk/principles/write-maintainable-reusable-and-evolutionary-code/)

**Description**: Keeping your code and pipelines simple makes them easier to read, self-documenting and enables incidents to be analysed and resolved faster.

**Rationale**: Code should be legible by a developer at any level. Creating complex and hard to read code makes it more difficult to understand, work on and ultimately fix issues.

**Applications and implications**:

- Simple code enables better asynchronous communication, enabling pull requests to be more easily read and understood.
- To avoid premature optimisation, don't write code until it's needed, whilst considering extensibility where appropriate.
- Follow the theme and practices already established within a project, to help the existing team understand new code more easily.
- Keeping things simple can mean using third party libraries where someone else has already solved a problem, or made something simpler to implement.
- Multiple lines of comments could mean the code is too complicated to understand and should be refactored.
- Following naming conventions for variables and methods helps in self documenting your code.
- Refactoring large functions to break out key logic can improve readability as well as enabling reuse in the future. For further details, the [Write maintainable, reusable and evolutionary code principle](https://engineering.homeoffice.gov.uk/principles/write-maintainable-reusable-and-evolutionary-code/) goes into greater depth.

## HOP-09: Monitor and measure proactively

- **Page**: <https://engineering.homeoffice.gov.uk/principles/monitor-and-measure/>
- **Last updated**: 2023-07-28
- **Tags**: Ways of working, Build, release and deploy, Observability, SRE
- **Related on the Home Office site**: [SEGAS-00011 Infrastructure utilisation monitoring](https://engineering.homeoffice.gov.uk/standards/infrastructure-utilisation-monitoring/)

**Description**: Proactive and effective monitoring is the key to observable systems. Ensure consistent deployment, user experience and delivery across our systems by defining metrics and monitoring according to observability principles, and acting on those insights to instigate improvements.

**Rationale**: > Observability is the ability to measure the internal states of a system by examining its outputs… (it) is important in software development because it gives you greater control over complex systems

**Applications and implications**:

- Implement infrastructure monitoring to determine the health and performance of the containers, environments and managed services your applications run on
- Investigate the behaviour of your application at the service level with Application Performance Monitoring (APM)
- When you can, use Real User Monitoring (RUM) to understand the real experience of users by collecting data from browsers about how your site performs and looks. This helps to isolate issues between the frontend or backend
- Synthetic monitoring allows you to test and measure the experience of your web application by simulating traffic with set test variables
- Log capture, aggregation and viewer tools help you to monitor and, importantly, analyse the logs generated from your applications and infrastructure. This helps troubleshooting and remediation
- Use [DORA metrics](https://cloud.google.com/blog/products/devops-sre/announcing-dora-2021-accelerate-state-of-devops-report) to understand software delivery performance

## HOP-10: Proportionate security

- **Page**: <https://engineering.homeoffice.gov.uk/principles/proportionate-security/>
- **Last updated**: 2023-07-13
- **Tags**: Security, Software design
- **Related on the Home Office site**: [Threat modelling](https://engineering.homeoffice.gov.uk/patterns/threat-modelling/)

**Description**: Proportionate security enables both usable and secure services. Understand the value of the asset you are engineering, and your threat context, and implement security to mitigate specific risks or threats. Work with security teams to make decisions so that controls are being implemented for appropriate reasons.

**Rationale**: At the Home Office we build and operate systems in our own threat landscape, with particular vectors to consider, including motivated, well-funded and well-organised threat actors. These vectors require effective defences. Security features require effort to implement and maintain. Overly restrictive security controls incur unnecessary cost and can drive unintended and unwanted behaviour.

**Applications and implications**:

- Use [threat modelling](https://engineering.homeoffice.gov.uk/patterns/threat-modelling/) techniques to understand the landscape and actors. This will help to identify threats and risks against your architecture holistically, including shared capabilities or services
- Test security features with users to minimise potential negative impacts on user experience
- Consider the cost vs benefit of proposed controls
- Implement and contribute to the Home Office engineering security standards by collaborating with security teams

## HOP-11: Provide a good engineering experience

- **Page**: <https://engineering.homeoffice.gov.uk/principles/provide-good-engineering-experience/>
- **Last updated**: 2023-07-26
- **Tags**: Ways of working

**Description**: At the Home Office, we recognise that the [engineer experience](https://github.blog/2023-06-08-developer-experience-what-is-it-and-why-should-you-care/) is comprised of many different aspects, and that getting those things right allows engineers to produce their best work.  We will invest in the continuous improvement of our engineering experience.

**Rationale**: The Home Office engineering experience is more than tooling and platforms and technology meeting engineers' needs. It is affected by our working relationships, our community, our structures and our culture. Engineers complete work quicker and at higher quality when the tools, environments and teams they work with provide the right capabilities and support. When they don't have those things, work moves more slowly, technical debt is accrued and security can be compromised. We want to reduce day-to-day friction and duplication, to improve productivity.

**Applications and implications**:

- The Home Office's cloud platform engineering should deliver platforms as products that are developed according to tenant projects' needs. Engineers should engage with platforms to provide the feedback needed to continuously improve the developer experience
- Engineers use tools and services, use user research methods to understand and guide how that experience can be improved
- Look at the whole experience for engineers to understand how teams and organisation impact the work that they do, alongside the tools and services they consume
- Build an essential, community-driven body of knowledge for engineers to follow and refer to, making their jobs easier by promoting common patterns and golden paths to achieve their objectives
- Onboard and integrate engineers into an inclusive community, encouraged to develop, and empowered to improve the overall state of engineering at the Home Office
- Strong working relationships with supporting teams, delivery partners, and other professions in a multi-disciplinary environment

## HOP-12: Quality assurance and testing

- **Page**: <https://engineering.homeoffice.gov.uk/principles/quality-assurance-and-testing/>
- **Last updated**: 2025-07-25
- **Tags**: Quality engineering

**Description**: These principles represent the minimum set of considerations for any QAT activity.

**Rationale**: Embedding these principles is part of continuously evolving our professional, technical and quality standards, and helps us to achieve a consistent approach to quality assurance and testing.

**Applications and implications**:

### 1. Establish quality goals for your product that include the quality assurance and testing standards

Use the quality assurance and testing (QAT) standards as a starting point for good practice, but don’t try to apply these as a rigid framework. The best quality approaches will adapt the standards to help meet the needs of the product team whilst remaining consistent with the aims of quality assurance and testing. Make sure that there are clear quality goals established for the product, service or platform, so that you can more easily identify problems or risks. The goals could be in any form but typically include quality standards, acceptance criteria or requirements.

### 2. Implement quality engineering standards throughout the test pyramid

When working with modern tech stacks and architecture, plan to automate tests at all levels of the [test pyramid](https://engineering.homeoffice.gov.uk/standards/test-pyramid/). You should use the test pyramid to inform your approach to testing, weighting your testing effort to optimise the balance between cost and benefit. Component integration and API integration tests should be weighted more than UI driven E2E tests and in that order.

Aim to measure code coverage, both technical and functional, while avoiding duplication of coverage across different levels of the pyramid. The test pyramid within the continuous integration (CI) / continuous delivery (CD) pipeline should include other test types including automated accessibility tests and baseline performance tests.

It may not be possible to follow all quality engineering practices whilst working on legacy systems or older technology – you will need to explore approved tools and processes that enable test automation of user journeys and evaluate them in the context of the return on investment they can bring.

### 3. Update regression tests regularly

Optimise your regression test suite to ensure that no new bugs have been introduced by changes to the system. Your regression suite should be modular, updated following each production release and take a risk-based approach to changes. Automate as much of your regression testing as possible, so tests are run frequently and added to the regression suite when new bugs are found. All quality engineering approaches should be consistent with these standards and DDaT initiatives of technology convergence.

### 4. Test that the product is accessible

Test that your product can be used by everyone who needs to use it. This means checks against standards and with the target users commonly used assistive technologies and browsers. This helps to ensure that people with a range of access needs really can effectively use the product as well as legal compliance. You must also ensure the quality of a published accessibility statement for your product.

### 5. Test that the product is resilient

Ensure that your product is resilient, including contingency, continuity and recovery, so it continues to perform its core functions even when presented with challenges or disruption. Ensure you include operational acceptance testing (OAT) to test functions for recovery from disruptions in your software and test fail-safe capacities which avoid loss of data in case of crashes. Testing must be an integral and ongoing part of the product's contingency, continuity, recovery and resilience (2C2R) approach. If your project uses infrastructure as code to define the underlying infrastructure needed for a project, you must ensure your test pyramid includes automated testing (both static and dynamic testing) of this infrastructure. You should test your system and infrastructure at scale (both horizontal and vertical). You must also test that your system is observable and that it is built to support good DevOps and site reliability engineering (SRE) practices (where applicable).

### 6. Test that the product is secure

Ensure that your product implements and is compliant with secure By design policy via the implementation of the Home Office security testing standard, and the related security testing frameworks set out by the QAT HOST team. You should endeavour to:

- Reduce vulnerabilities: through early identification and remediation of security flaws
- Enhance system security by proactive testing and monitoring
- Improve compliance with alignment to industry best practices and regulatory requirements
- Minimise risk by reduced exposure to cyber threats and data breaches
- Lower cost using proactive security measures that can prevent costly incidents, reduce downtime, ensure efficient use of resources and reducing risk information technology health checks (ITHCs).

### 7. Ensure that your product/project area implements the quality assurance strategy

You must support the design and implementation of 1st Line assurance, in-line with the QA Strategy independently from testing. This will involve:

- Identifying and managing risks and issues early
- Eliminating waste and avoiding rework cost
- Ensuring that quality is everyones' responsibility

Focus on product delivery and outcomes with collaborative working across teams (including third party products/projects) to build in quality early in the lifecycle. Build in quality controls and measure them to ensure that local DDaT policies, standards and wider legal compliance requirements (such as accessibility and legal compliance, e.g. GDPR) are implemented. Actively monitor and measure quality goals and metrics, ensuring corrective actions are in place to address risk areas.

### 8. Include end-to-end integration testing

You should understand how things work when they are integrated with other components and internal or external services. You should however limit the use of end-to-end tests for test coverage in favour of lower order tests like contract and component Integration tests, where the system architecture and tech stack allows for this.

### 9. Employ your knowledge and experience – test the product with real users

Understanding user needs and as much of the context as possible gives you the best chance of meeting them. Whilst many user needs will have been turned into stories you should make sure that the product is tested by users during all delivery phases. You should agree with your stakeholders what level of assurance, test and risk assessment is required to produce an appropriate test approach, which ensures that tests in production are only conducted where they are necessary. Reliance solely on code-based testing will fail because it does not consider the human factor, and your product will likely be used by real people in the end. Quality engineers can use exploratory test techniques based on their knowledge and experience of the product to fully investigate edge cases and help you write new automated tests to ensure that problems aren’t repeated.

### 10. Take useful measurements

You should be taking measurements that help predict failures, improve decision-making, and enhance the quality of the testing process against quality goals. This will help to identify problems or risks. Some measurements will also help you to understand your testing progress and determine the effectiveness of your approach. Measurement is essential in a CI/CD pipeline. The minimum set of measurements will include:

- where bugs are captured, including production
- failed builds or releases
- test efficiency, number of tests and execution time
- functional code coverage of user stories/requirements

Whilst measurements are a guide to overall quality, their collection should not obscure the primary goal of delivering working software.

### 11. Ensure risk management is embedded in your product

You should have a defined risk management approach for your product/project area that involves identifying, evaluating and prioritising risks. You must ensure that risk is built into everyday quality assurance and is not just an additional activity. You must follow local risk management processes, ensuring that entries to local risk registers are accurate using the red/amber/green (RAG) scores and are reviewed regularly. Risks should be regularly discussed with stakeholders (project delivery managers, product owners etc) and principal delivery owners ensuring that they are controlled and mitigating actions are being completed. Where necessary, processes in the QAT risk handbook and QAT risk and assurance policy should be followed to ensure risks are escalated and managed on the correct register.

## HOP-13: Secure by design

- **Page**: <https://engineering.homeoffice.gov.uk/principles/secure-by-design/>
- **Last updated**: 2025-08-27
- **Tags**: Security, Software design, Ways of working
- **Related on the Home Office site**: [Home Office 2030 Digital Strategy](https://www.gov.uk/government/publications/home-office-2030-digital-strategy/home-office-2030-digital-strategy); [Government Security Group (GSG) Secure by Design](https://www.security.gov.uk/policy-and-guidance/secure-by-design/); [Security is everyone's responsibility](https://engineering.homeoffice.gov.uk/principles/security-is-everyones-responsibility/)

**Description**: Delivery teams need to incorporate effective cybersecurity practices when building digital services and technical infrastructure.

**Rationale**: Ensure that security is embedded from the start. Delivery teams should work to reduce vulnerabilities and improve cyber resilience while aligning with internal policy and cross government initiatives such as the [Home Office 2030 Digital Strategy](https://www.gov.uk/government/publications/home-office-2030-digital-strategy/home-office-2030-digital-strategy#secure-our-technology-to-tackle-growing-cyber-security-threats), and the [Government Security Group (GSG) Secure by Design Framework](https://www.security.gov.uk/policy-and-guidance/secure-by-design/).

**Applications and implications**:

- Establish a security culture within the team, where [everyone is responsible for security](https://engineering.homeoffice.gov.uk/principles/security-is-everyones-responsibility/). Engage with security teams early and ensure Home Office Cyber Security (HOCS) guidance is followed.
- Security is embedded early and continuously throughout the software development lifecycle, reducing vulnerabilities and rework
- Use [threat modelling](https://engineering.homeoffice.gov.uk/patterns/threat-modelling/) techniques to understand the landscape and actors. This will help to identify threats and risks against your architecture holistically, including shared capabilities or services
- Apply defence-in-depth with multi-layered proportionate security controls to protect against a range of threats
- Apply secure defaults, [encryption in-transit and at rest](https://engineering.homeoffice.gov.uk/standards/encrypting-data-rest-transit/), enforce the principle of least privilege and [Zero Trust](https://engineering.homeoffice.gov.uk/principles/zero-trust/), and [manage secrets](https://engineering.homeoffice.gov.uk/standards/managing-secrets/) securely
- Follow secure coding standards, conduct [threat modelling](https://engineering.homeoffice.gov.uk/patterns/threat-modelling/), and integrate security checks into code reviews and CI/CD pipelines
- Scan [dependencies](https://engineering.homeoffice.gov.uk/standards/managing-security-software-dependencies/), maintain a clear dependency map, and understand the wider supply chain risk

## HOP-14: Security is everyone's responsibility

- **Page**: <https://engineering.homeoffice.gov.uk/principles/security-is-everyones-responsibility/>
- **Last updated**: 2025-08-27
- **Tags**: Security, Ways of working
- **Related on the Home Office site**: [Secure by design](https://engineering.homeoffice.gov.uk/principles/secure-by-design/); [SEGAS-00009 Signing code commits](https://engineering.homeoffice.gov.uk/standards/signing-code-commits/)

**Description**: All members of the team, not just technical people, should collaborate to consider the security of the application or service they are delivering. Everyone should understand how their own behaviours affect the security of the Home Office.

**Rationale**: At the Home Office we build and operate systems in our own threat landscape, with particular vectors to consider, including motivated, well-funded and well-organised threat actors.

**Applications and implications**:

- Use and implement Multi-Factor Authentication (MFA) wherever proportionate
- Put your security 'hat' on - think like an attacker to assess security
- Seek out continuous professional development and attend relevant training on security
- Keep the whole team involved in discussions on security - all disciplines can have a positive impact on how security is embedded in your services
- Practice sensible personal operational security to mitigate against attacks on Home Office personnel, for example social engineering attacks
- Collaborate with Home Office cyber security teams, and other delivery teams, to understand available security capabilities and share things that might be reused

## HOP-15: Use AI tools in Home Office Digital product teams

- **Page**: <https://engineering.homeoffice.gov.uk/principles/use-ai-tools/>
- **Last updated**: 2026-05-18
- **Tags**: Artificial intelligence (AI), Ways of working

**Description**: When you design and build products in Home Office Digital, you should [use generative AI](https://engineering.homeoffice.gov.uk/standards/use-ai/) to save time, be more efficient and test your code for bugs and errors.

**Rationale**: The main ways Home Office Digital product teams are already using generative AI as coding assistants are to:

- automatically complete code they write manually
- write small pieces of code for specific functions, manually reviewing the code that generative AI helps to create
- work in the style of a product owner, letting generative AI take the developer role and work as an agent to create software
- generate summaries of GitHub pull requests
- create small pieces of content, such as README files

**Applications and implications**:

### Use GitHub Copilot in your code editor

To use GitHub Copilot for Home Office Digital projects, you need:

- a GitHub account that is suitable to use in the Home Office,
- to apply for a Github Copilot License

Find out how to do these things by [reading Home Office Digital documentation](https://homeoffice.enterprise.slack.com/docs/T03TJ3P61/F0B81PEBFDG).

### Ways you can use GitHub Copilot

Engineers across Home Office Digital and the wider Home Office are using GitHub Copilot in many ways, from simple, everyday additions to the way they already work, to experimental projects.

At the moment, most Home Office Digital engineers use GitHub Copilot in their code editor.

Some use cases include using GitHub Copilot to:

- find and fix errors and vulnerabilities in existing code
- trial agentic coding, where an engineer or team gives an AI assistant a code specification, and it is allowed to code on its own
- use documentation as prompts; build Copilot prompts directly from documentation, to help service design and prompts work closely together
- write simple prompts to convert [JSON](https://en.wikipedia.org/wiki/JSON) files into clear data lists
- convert and restructure documentation into interactive websites, complete with AI-generated chapters and sections, as well as suggestions for related topics for a user to read
- use agents to read documentation and train itself on the information it finds, which helps to validate the way users interact with documentation
- use Copilot to review code and feed its review back to an engineer who supervises
- work with a business analyst (BA) to create and iterate wireframes together, rather than an engineer having to send changes to a wireframe back to a business analyst to work on alone
- test Jira cards to find defects and help create actions to fix problems, as well as checking acceptance criteria across all stories in an epic to see how they relate to each other
- write a simple agentic AI tool to connect to Jira and summarise tickets

To find out more suggestions of ways to code with GitHub Copilot, you can:

- read [GitHub’s code suggestions for using it in your code editor](https://docs.github.com/en/copilot/how-tos/get-code-suggestions/get-ide-code-suggestions?tool=vscode)
- visit the [AI.GOV.UK Knowledge Hub](https://ai.gov.uk/knowledge-hub/)
- join the [cross-government AI Knowledgehub site](https://khub.net/welcome?p_p_state=maximized&p_p_mode=view&refererPlid=723528807&_com_liferay_login_web_portlet_LoginPortlet_mvcRenderCommandName=%2Flogin%2Flogin&saveLastPath=false&p_p_id=com_liferay_login_web_portlet_LoginPortlet&p_p_lifecycle=0&_com_liferay_login_web_portlet_LoginPortlet_redirect=%2Fgroup%2Fai-engineering-lab%2Fgroup-home)

## HOP-16: Well managed code

- **Page**: <https://engineering.homeoffice.gov.uk/principles/well-managed-code/>
- **Last updated**: 2023-07-14
- **Tags**: Source management, Ways of working
- **Related on the Home Office site**: [SEGAS-00007 Managing the security of software dependencies](https://engineering.homeoffice.gov.uk/standards/managing-security-software-dependencies/); [SEGAS-00009 Signing code commits](https://engineering.homeoffice.gov.uk/standards/signing-code-commits/)

**Description**: Have consistent and understood approaches within your teams so that you manage code well.

**Rationale**: Well managed code is easier to understand, fix, run, reuse and ultimately, deprecate. Good review and promotion processes improve code quality and make it much easier to manage changes.

**Applications and implications**:

- Make it easy for people to understand your code by practising good git hygiene - write meaningful commit messages, give context to your changes
- Have a well-understood and communicated branching strategy, be prepared for this to change over time
- Define how you protect branches, and review the quality of changes that progress through to production - you can use branch protection rules, and CI/CD to formalise and manage this
- Use Git for version control and use version control widely, for documentation and configuration as well as code
- [Be collaborative](https://engineering.homeoffice.gov.uk/principles/be-collaborative/) and [work in the open](https://engineering.homeoffice.gov.uk/principles/work-in-the-open/) - manage user access to your repositories appropriately, make sure to share your code as openly as you can unless you have a good reason not to
- Provide documentation in your repositories, for example: what the repository contains, what it does, how to run it and how to improve it

## HOP-17: Work in the open

- **Page**: <https://engineering.homeoffice.gov.uk/principles/work-in-the-open/>
- **Last updated**: 2023-07-13
- **Tags**: Ways of working, Source management

**Description**: Work in the open by being transparent and collaborative. Provide maximum access to your work and artefacts, share knowledge and solutions, make collective decisions. Open source your code unless there is a good reason not to.

**Rationale**: The [Home Office DDaT Strategy](https://www.gov.uk/government/publications/home-office-digital-data-and-technology-strategy-2024/home-office-digital-data-and-technology-strategy-2024) advocates working and developing in the open to realise the benefits of shared technology products and to deliver effectively at scale. This is aligned to [point 3 of the Technology Code of Practice](https://www.gov.uk/guidance/be-open-and-use-open-source) and [requirement 12 of the Service Standard](https://www.gov.uk/service-manual/service-standard/point-12-make-new-source-code-open).

**Applications and implications**:

- Make your documentation, artefacts and code easily discoverable for other teams
- Follow [central government guidance on open and closed source code](https://www.gov.uk/service-manual/technology/making-source-code-open-and-reusable), bearing in mind Home Office requirements
- Build more secure applications by reducing reliance on ['security by obscurity'](https://en.wikipedia.org/wiki/Security_through_obscurity)
- Encourage reviews of work by wider communities, and welcome feedback and contributions

## HOP-18: Write maintainable, reusable and evolutionary code

- **Page**: <https://engineering.homeoffice.gov.uk/principles/write-maintainable-reusable-and-evolutionary-code/>
- **Last updated**: 2023-07-25
- **Tags**: Ways of working, Software design, Maintainability, Reusability
- **Related on the Home Office site**: [SEGAS-00013 Developer Testing](https://engineering.homeoffice.gov.uk/standards/developer-testing/); [SEGAS-00007 Managing the security of software dependencies](https://engineering.homeoffice.gov.uk/standards/managing-security-software-dependencies/)

**Description**: When writing code, keep in mind that this should be clean, reusable and descriptive. Reuse existing artefacts before delivering new ones where possible. This can enable code to be easier to understand, and cheaper to maintain, modify and reuse.

**Rationale**: Writing code takes time and effort. Code is read more than it is modified, and modified more than it is written. It is worth spending more time and effort to write code that it is easier to understand and to extend with new functionality.

**Applications and implications**:

- Keep your code as simple and understandable as possible. Start with only the code needed for the task at hand. Use refactoring where needed to separate concerns, facilitate reuse, and improve readability when the need arises
- Have a comprehensive set of regression tests so that you can safely refactor and add new features. If you also practice Test Driven Development (TDD) you get this for free
- Use design patterns when appropriate and avoid using anti-patterns
- Keep code loosely coupled and highly reusable which enables future developments to extend the code more easily
- Remember code can always be refactored, so keep code simple and refactor for new use cases only when they arise
- Prioritise writing readable code. Less code doesn't always mean more efficient/sustainable, is often harder to read and harder to maintain
- Use comments sparingly when they add context or meaning that can't be expressed in the code
- Use methodologies such as SOLID Principles or Functional Programming where appropriate. Keep in mind methods already used within the project

## HOP-19: Zero trust

- **Page**: <https://engineering.homeoffice.gov.uk/principles/zero-trust/>
- **Last updated**: 2023-07-13
- **Tags**: Security, Software design, Observability
- **Related on the Home Office site**: [SEGAS-00010 Encrypting data at rest and in transit](https://engineering.homeoffice.gov.uk/standards/encrypting-data-rest-transit/)

**Description**: Zero trust architecture replaces implicit network-based trust, instead monitoring, authenticating and authorising across all access requests. Don't assume the trustworthiness of users, agents or networks. Build access policies and validation into the layers of interaction across your systems.

**Rationale**: When implemented consistently, Zero trust architectures provide layered defence and greater visibility of behaviour and potential compromise. In large-scale, complex IT estates, where boundaries are numerous and the potential for lateral movement of attackers is increased, layered defence provides resilience and visibility is key to effective response.

**Applications and implications**:

- Encryption of all data at rest and in transit
- Implement access policies for interactions across your systems and components, base these on the principle of least privilege
- Assume requests against services are untrusted, use authentication and authorisation to prove otherwise
- Monitor user and agent activity against expected behaviour and health, and maintain traceability of actions

## Licence

The text quoted in this file comes from the Home Office Engineering Guidance and Standards repository, <https://github.com/UKHomeOffice/engineering-guidance-and-standards>, published under the MIT licence. Its notice is reproduced as that licence requires:

> The MIT License (MIT)
>
> Copyright (c) 2022‒2024 Crown Copyright (Home Office)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
