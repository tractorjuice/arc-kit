# Home Office Engineering Patterns

<!-- markdownlint-disable MD026 MD040 MD049 -->

Source: <https://engineering.homeoffice.gov.uk/patterns/>, built from <https://github.com/UKHomeOffice/engineering-guidance-and-standards> at commit `2c279e2ca` (2026-12-04).

12 patterns. The Home Office describes a pattern as a recommended way of solving a problem. Unlike its standards, a pattern sets no MUST requirements, so a team is never assessed against one: an assessment names a pattern as a route to meeting a requirement. Each entry keeps the page's whole text, with its headings moved one level down and the page's own contents list left out.

## Index

| Pattern | Last updated | Tags |
|---|---|---|
| [Catch defects early (shift quality left)](https://engineering.homeoffice.gov.uk/patterns/catch-defects-early/) | 2023-09-08 | Build, release and deploy, Ways of working, Quality engineering |
| [Code reviews](https://engineering.homeoffice.gov.uk/patterns/code-reviews/) | 2025-04-10 | Software design, Ways of working |
| [Docs as code](https://engineering.homeoffice.gov.uk/patterns/docs-as-code/) | 2025-04-25 | Ways of working, Source management, Documentation |
| [Immutable artefacts](https://engineering.homeoffice.gov.uk/patterns/immutable-artefacts/) | 2023-08-03 | Build, release and deploy, Deployment, Artefacts |
| [Make small changes](https://engineering.homeoffice.gov.uk/patterns/make-small-changes/) | 2023-08-09 | Build, release and deploy, Ways of working |
| [Monitoring-as-code (MaC)](https://engineering.homeoffice.gov.uk/patterns/monitoring-as-code/) | 2023-05-31 | Observability, Monitoring, Alerting, SRE |
| [Observability by OpenTelemetry](https://engineering.homeoffice.gov.uk/patterns/observability-by-opentelemetry/) | 2025-06-20 | SRE, Build, release and deploy, Maintainability, Monitoring, Observability, Reliability |
| [Reducing Code Complexity](https://engineering.homeoffice.gov.uk/patterns/reducing-code-complexity/) | 2024-07-23 | Software design, Ways of working, Quality engineering |
| [Securing application logging](https://engineering.homeoffice.gov.uk/patterns/securing-application-logging/) | 2023-08-11 | Logging, Observability, Secure development, SRE, Security, Software design |
| [Selecting a deployment strategy](https://engineering.homeoffice.gov.uk/patterns/selecting-a-deployment-strategy/) | 2023-07-25 | Build, release and deploy, Deployment, CI/CD |
| [Threat modelling](https://engineering.homeoffice.gov.uk/patterns/threat-modelling/) | 2025-08-26 | Secure development, Security, Software design |
| [Write effective documentation](https://engineering.homeoffice.gov.uk/patterns/write-effective-documentation/) | 2024-11-06 | Ways of working, Documentation, Accessibility |

## Catch defects early (shift quality left)

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/catch-defects-early/>
- **Last updated**: 2023-09-08
- **Tags**: Build, release and deploy, Ways of working, Quality engineering

Shifting quality checks to the left of the development process means that teams can identify issues earlier, this is particularly beneficial with automated checks. Catching defects early means that:

- Any defects can be addressed more quickly
- Tighter feedback loop. Allows defects to be fixed while the change context is still fresh in the developer's head
- Reduces development and test effort to deliver a change, as issues can be caught before a formal test phase
- Defects can be caught before they can impact on your users, which will increase your users' confidence in your service
- Reduces the risk of adverse changes entering the product

Overall this allows for faster iteration and improves the quality of your service.

### Solution

All products and systems will have their own context, and teams should prioritise the activities they shift to the left to maximise benefits. This solution list is not exhaustive but provides a good starting point to enable catching defects early.

- Developers should be able to spin up a copy of the environment on their local machine
- Enable developers to test their changes in a local development environment
- Define staging environments, the testing to be done in those environments, and the progression criteria
- Have staging environments that match the production environment as closely as possible
- Test changes in a Continuous Integration pipeline before they reach a staging environment (for example, run unit & functional tests)
- Test changes in staging environments before they reach production (for example, run system-wide and integration tests)

### Considerations

- Be deliberate when moving manual tasks to the left as this can slow down delivery
- Also consider moving other activities to the left, for example secure by design activities
- Moving quality control to the left should not be considered as a substitute to observability in production - use shift right activities to catch defects quickly in production
- Shifting assurance left lets you identify things before they become an issue, but you will also need assurance throughout the development lifecycle. For example vulnerability scanning for dependencies should be considered left and right, to allow for vulnerabilities that arise in production after deployment
- Shifting security considerations left, automating security testing, and implementing policies early improves security integration in the development lifecycle and reduces risk

## Code reviews

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/code-reviews/>
- **Last updated**: 2025-04-10
- **Tags**: Software design, Ways of working

Code reviews are a vital part of the software lifecycle. They can keep code quality to a high standard as well as share knowledge between team members.

### Solution

#### Code reviews should be part of your team's workflow

Time should be allocated as part of your sprint to review code, as it's important to keep high coding standards.

#### Code reviews should be constructive and friendly

When reviewing code, you should focus on the code, not the author. Remember that every developer has different ideas and solutions to problems. Using reasons to explain why something needs changing is much more valuable than expressing your feelings.

#### Point out the good things as well as bad

Positive feedback can help build a positive culture within your team, and it's always nice to hear positive feedback.

#### Have a pull request template

A [pull request template](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository) can help you create a checklist of what to do before/while creating a pull request, it can also be useful for the person reviewing the code. You can find an [example in our engineering guidance and standards repository](https://github.com/UKHomeOffice/engineering-guidance-and-standards/blob/main/.github/PULL_REQUEST_TEMPLATE.md).

#### Support your code reviews with automation

Automate as much as possible to help relieve the code review burden, things like testing and linters can be automated. Tools like ESLint and Prettier can help with this.

### Considerations

#### Some of the things that should be checked for

This is not an exhaustive list, just some recommendations. Your team should have their own standards. A pull request template can help with this by creating a checklist of what to look for.

Does it work as intended?
: Ensuring that code works as intended is a crucial part of the code review process because it verifies functionality, prevents bugs and errors from reaching production, which saves time and resources. It also ensures a smooth and reliable user experience, maintaining user trust and satisfaction.

Is it tested?
: Testing code is important, make sure to check that current tests are passed and make suggestions where further automations would help.

Is it easy to read?
: Readability is important because it makes the code easier to understand, refactor, maintain and debug, ensuring that developers can work on it effectively in the future.

Is the software well designed?
: Checking for things such as good error handling and logging can help developers debugging and provide a better user experience. Making sure the code fits with the rest of the project is also important. Finally checking if they have missed any edge cases or you can see any performance issues or bugs.

Does the code protect against misuse?
: Protecting against security vulnerabilities is crucial, checking for things such as allowing code injection, not validating user inputs or including Personally Identifiable Information (PII) in error messages will help to catch problems early.

Do the changes consider existing code?
: Reusability is important because it enhances efficiency and minimises errors and leads to faster development and makes code easier to maintain. Frameworks, tools and standards within a team can also help a developer reuse functions they provide, make sure to check that code can't make use of these sources. Pay particular attention to this if the code may have been generated by AI which is not aware of shared functions/services etc.

Is the code documented
: Documentation ensures that teams can more easily maintain and develop a codebase further. Checking that you're happy with the level of documentation, especially if you were to work on this code in the future.

Does it follow standards?
: Standards are important to help maintain high quality code, make sure to check that code follows the teams standards, [SEGAS standards](https://engineering.homeoffice.gov.uk/standards/) and the [service manual standards](https://www.gov.uk/service-manual).

Do regular expressions make sense?
: Regular expressions are hard to read and write, double checking these work as expected and think of edge cases that it may not currently cover can help weed out issues early.

## Docs as code

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/docs-as-code/>
- **Last updated**: 2025-04-25
- **Tags**: Ways of working, Source management, Documentation

The Home Office [DDaT Strategy 2024 - Principle 2 - Create shared technology products](https://www.gov.uk/government/publications/home-office-digital-data-and-technology-strategy-2024/home-office-digital-data-and-technology-strategy-2024#create-shared-technology-products) provides direction for improved developer documentation.

> We will implement a docs as code approach to documentation to ensure it develops in tandem with products

Teams should document their services and technology using docs as code wherever possible, preferably with the input of dedicated technical writers.

### Solution

#### Understanding the docs as code approach

The Government Digital Service (GDS) have written a blog post on [why they use a ‘docs as code’ approach for technical documentation](https://technology.blog.gov.uk/2017/08/25/why-we-use-a-docs-as-code-approach-for-technical-documentation/). Docs as code is a philosophy that treats writing documentation in a similar way to code, using familiar tools and workflows, such as:

- Issue Trackers
- Branching and Version Control (Git) - preferably storing documentation files in the same repositories as the source code
- Plain Text Markup (Markdown, reStructuredText, Asciidoc)
- Code Reviews
- Automated Tests

Using a docs as code approach means technical writers follow the same workflows as development teams, allowing better integration for them into product teams. Writers document features as developers complete them, which ensures they are accurate, and allows an extra level of user testing that can directly inform development, rather than identify issues when it is too late. This enables a culture where writers and developers work closely together to continuously maintain documentation, keeping it up to date and ensuring every aspect of a service or application is described for users, reducing the need for them to contact support for help.

A docs as code approach also gives you the following benefits:

- Writers integrate better with development teams
- Developers will often write a first draft of documentation, reducing the time writers spend interviewing developers for technical accuracy
- You can block merging of new features if they do not include documentation, which incentivises developers to write about features while they are fresh
- Allows for easy iteration improvement of content inline with feature changes and feedback

#### Getting started

The Home Office software engineering Ways of Working guild has investigated some different technical products for implementing docs as code approaches. An outline of options is below, this site uses the x-gov Eleventy plugin.

##### Middleman and GDS Tech Docs Template

Links to documentation

- [Middleman](https://middlemanapp.com/)
- [Alpha-gov tech docs template](https://github.com/alphagov/tech-docs-template)

Reviewed
: Yes

Comments
: Ruby based.

  The original GDS sponsored effort to create a gov.uk compliant docs as code pattern.

Example of Home Office documentation using this option

- [SRE monitoring as code](https://ho-cto.github.io/sre-monitoring-as-code/)

##### Eleventy and x-gov Eleventy plugin

Links to documentation

- [Eleventy](https://www.11ty.dev/docs/)
- [X-gov eleventy plugin](https://x-govuk.github.io/posts/govuk-eleventy-plugin/)

Reviewed
: Yes

Comments
: Node.js based.

  A newer offering that also provides gov.uk styling and easy to configure search functionality.

  The [Home Office docs-as-code template](https://github.com/UKHomeOffice/eleventy-docs-as-code-template) is a good starting point for a site with Home Office branding. It uses the base configuration and additional styles applied to this engineering guidance and standards site, resulting in a similar look and feel.

Example of Home Office documentation using this option

- [DECS developer documentation](https://ukhomeoffice.github.io/hocs/get-started/)
- [Developer healthcheck docs](https://ukhomeoffice.github.io/developer-healthcheck-docs/)

## Immutable artefacts

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/immutable-artefacts/>
- **Last updated**: 2023-08-03
- **Tags**: Build, release and deploy, Deployment, Artefacts

An artefact is the deployable unit of code, for instance a Docker image, serverless package, or virtual machine image.

When artefacts are changed, or rebuilt at different stages in a pipeline, this may introduce hidden state, or subtle differences between environments. This makes it hard to understand the behaviour you are observing and undermines confidence that something will continue to work when moved to another environment. This also makes it hard to recover from future incidents, as you will need to rebuild your artefact first, and your build pipeline may be broken.

Immutable artefacts are artefacts that are not modified after they are built. They enable idempotent and repeatable deployment. They help us to know what we are running, and they aid us in accurately and consistently reproducing environments. With proper versioning of your artefacts, you will be able to tie your environments back to a specific commit in your code-base. This helps with:

- Investigating incidents and debugging
- Assurance when promoting code
- Roll-back of failed changes
- Disaster recovery

### Solution

You should follow a '[build once, deploy many](https://www.mikemcgarr.com/blog/build-once-deploy-many.html)' approach. Specifically, you should:

- Build your application only once for each version, and package it into an artefact along with its dependencies
- Store artefacts in a suitable artefact repository with a unique version identifier. Versioning should follow a common pattern, and be automated where possible, for example using [Semantic Versioning](https://semver.org/) or simply the build number.
- Once built, artefacts should not be modified. If you need to make changes, a new artefact should be created with its own unique identifier
- Promote artefacts through each assurance step and environment, and link the results to the artefact to provide an audit record
- Keep configuration out of the artefact. This should be provided using environment variables or similar external methods

## Make small changes

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/make-small-changes/>
- **Last updated**: 2023-08-09
- **Tags**: Build, release and deploy, Ways of working

Make smaller incremental changes in your service, rather than storing up changes and deploying them in bulk. Making lots of small changes has a number of benefits:

- Frequent delivery of change into production increases confidence in the team's ability to deliver value
- Find issues quicker. If something has failed testing, it is more than likely that is due to a recent change
- Makes deployments more predictable and reliable, reducing risk
- When untested failures do occur (even in production), rolling back or fixing is much easier, as only a small part of the system has changed
- Delivers value to users quicker, shortening feedback loops and release cycles in line with a [DevOps culture](https://learn.microsoft.com/en-us/devops/what-is-devops#adopt-a-devops-culture)
- Smaller changes will have less impact (for example) on end users who have to use a GUI/web interface

>**Example**:
>
>To complete a new feature, 10 changes are required. If the changes made in all 10 changes are deployed at once, and a problem occurs, it is difficult to know where the problem was introduced. Whereas, if each change was deployed separately, it is much easier to see where the problem occurred.

### Solution

- Each change should be the smallest possible change, that keeps your default branch in a deployable state
- Every time a change is made, this should be automatically tested, delivered to an artefact repository, and deployed all the way to production, using CI/CD
- Use feature flags when you need to make changes without making them immediately available to users
- Make use of agile change management processes when integrating with live service teams

## Monitoring-as-code (MaC)

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/monitoring-as-code/>
- **Last updated**: 2023-05-31
- **Tags**: Observability, Monitoring, Alerting, SRE

At the Home Office we follow the [GDS Service Manual guidance on how to monitor the status of services](https://www.gov.uk/service-manual/technology/monitoring-the-status-of-your-service) and set performance metrics.

Teams should follow [SRE best practices](https://sre.google/sre-book/table-of-contents/) to manage the reliability of services, by using service level indicators (SLIs), service level objectives (SLOs) and error budgets.

### Solution

The Home Office Monitoring-as-Code (MaC) is a monitoring and alerting framework. It's a Jsonnet Mixin implementation of Service Level Indicators (SLIs), Service Level Objectives (SLOs) and Error Budgets. It uses Prometheus and Grafana, which are open-source monitoring and alerting systems.

Monitoring-as-code allows platform teams to:

- create consistent Grafana dashboards and Prometheus rules across the entire service portfolio
- monitor defined SLOs targets
- measure service reliability

[MaC is an open sourced framework available on Github](https://ho-cto.github.io/sre-monitoring-as-code/).

### Considerations

If you are only charting CPU and memory usage then you won't see the full benefits of this framework, it is better suited to teams that have identified SLI(s) and SLO(s) ahead of time. MaC provides some sensible defaults - it is worth looking through the accompanying [adopting SRE with Service Level Objectives guidance](https://ho-cto.github.io/sre-monitoring-as-code/learn-mac/sre-with-slo/).

## Observability by OpenTelemetry

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/observability-by-opentelemetry/>
- **Last updated**: 2025-06-20
- **Tags**: SRE, Build, release and deploy, Maintainability, Monitoring, Observability, Reliability
- **Related on the Home Office site**: [Service reliability](https://engineering.homeoffice.gov.uk/standards/service-reliability/); [Monitor and measure proactively](https://engineering.homeoffice.gov.uk/principles/monitor-and-measure/); [OpenTelementry](https://opentelemetry.io/)

Observability is essential for understanding how systems behave and perform. As architectures become more distributed, having a common framework with end-to-end visibility becomes critical to maintaining system health, reliability and service levels.

### Solution

OpenTelemetry (OTel) is a framework that standardised how telemetry data (metrics, logs, and traces) are collected and exported to back-end platforms. It provides a consistent instrumentation format across all services and programming languages.

By offering a vendor-neutral approach, OpenTelemetry enables the Home Office to evaluate and switch between monitoring solutions more easily and cost-effectively. It empowers cross-functional teams to maintain reliable, consistent observability across diverse systems.

### Benefits

- Instrument once, send anywhere — Write your telemetry code once and export it to any observability backend.
- Standardised tooling — SDKs are available for most modern languages. Vendors are standardising on publishing observability data for their applications and frameworks using open telemetry standards.
- Unified telemetry — Collect metrics, logs, and traces in a connected, structured format for better insight and correlation.

### Considerations

- For new services, start designing OTel instrumentation early in the development lifecycle. Define clear naming conventions and semantic standards upfront to ensure consistent observability data across your teams and systems.
- For existing services migrating to OTel, adopt a gradual, incremental rollout. This approach helps validate telemetry accuracy and monitor any impact on system performance before completing the full transition.

## Reducing Code Complexity

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/reducing-code-complexity/>
- **Last updated**: 2024-07-23
- **Tags**: Software design, Ways of working, Quality engineering

Complex code can make code difficult to maintain and hard to understand errors. There are various tools that can analyse your code to reduce or bring code complexity to your attention as well as different techniques you can use to help to reduce code complexity.

### Solution

#### Measure code complexity

Measuring code complexity can spot issues early, allowing correction with smaller changes earlier in the Software Lifecycle, as well as highlighting overarching issues such as where code hasn't been reused.

##### Using tools to measure code complexity

Using static code analysis to help you understand where your code is complex can help you reduce complexity within your code. These tools can use different techniques such as Cyclomatic Complexity or Cognitive Complexity. Tools will usually make recommendations at to where you need to make changes (for instance, reusing a function or reducing the lines within a function).

Some examples might be SonarQube or Code Climate.

##### Using pre-commit hooks

Using a git pre-commit hook can also encourage developers to make changes to their code before it gets committed to your repository. Tools such as ESLint for JS can help with this.

#### Reducing code complexity

There are different techniques you can follow to reduce complexity, which should in turn make your code more readable, easier to understand and maintain.

##### Splitting files and functions

Keeping code succinct, easy to manage files and functions makes it easier to maintain with simpler functions and allows for further reuse.

Designing functions to be modular from the outset can also help reduce complexity, as well as enable reuse in the future.

##### Naming conventions

Setting good functions and variable names helps other developers understand what a function or variable represents.

In function names it can also help reduce complexity by describing 'what' the function does, not 'how' it does it.

##### Regularly refactoring code

Using refactoring can help reduce complexity, by splitting functions, reusing components etc.

##### Balance coupling vs DRY

DRY (Don't repeat yourself) is a software development principle that aims to reduce repetitive code by refactoring it into a shared function that can be called wherever needed. This reduces immediate code complexity, but introduces coupling between the pieces of code that call the shared function. Check when merging repeated code that the complexity reduction justifies the maintenance cost of coupling.

##### Documentation

Documentation is important for reducing complexity and providers insights into what code does and how it works. Documentation should include the team's standards and patterns allowing future modification in a consistent style with minimal extra complexity.

Documentation is especially useful for new team members, enabling them to understand the previous structural and architectural decisions made.

### Considerations

- Teams should agree their own standards for code, set some rules and document them. Following this, the same standards can be used across code reviews, rules set in tools (for instance, setting a high complexity allowed, allowing high LOC's etc.).
- Code complexity is form of tech debt, by letting it increase it can make your code harder to maintain over time.
- Code complexity is everyone's responsibility within the team

## Securing application logging

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/securing-application-logging/>
- **Last updated**: 2023-08-11
- **Tags**: Logging, Observability, Secure development, SRE, Security, Software design
- **Related on the Home Office site**: [Managing secrets](https://engineering.homeoffice.gov.uk/standards/managing-secrets/)

It is common to log user information from an application to assist operations or debugging. Some middleware might be configured to log full configuration, data, or request/response objects, which may contain Personally Identifiable Information (PII), authentication tokens or application secrets.

Logging any of these can make information available to people that have access to log aggregation platforms, or log storage, but are not legally allowed to view PII, or should not otherwise have access to that information. User authentication tokens and application secrets can be used to impersonate users and elevate privilege.

[Sensitive Data Exposure](https://owasp.org/www-project-top-ten/2017/A3_2017-Sensitive_Data_Exposure) has been a recognised risk to secure application development historically. Our [managing secrets](https://engineering.homeoffice.gov.uk/standards/managing-secrets/) standard has requirements on ensuring logs do not contain tokens or other secrets.

### Solution

#### Avoid explicitly logging sensitive information

- Personal Identifiable Information (PII) of any kind
- Session tokens or API keys
- Application secrets

#### Avoid accidentally logging sensitive information as part of compound objects or arbitrary transmitted data

- Avoid logging whole objects and prefer logging a selection of explicit fields instead
- Avoid logging full payloads (requests, responses, file uploads, consumed or produced asynchronous messages, etc)
- Consider where logging statements can be removed altogether

#### Take care when using detailed logging to support application debugging

- Ensure detail logs are marked as DEBUG or TRACE level
- Ensure DEBUG or TRACE log level is not enabled in production
- Only enable detailed logging for the period of time needed to carry out debugging
- When possible, restrict detailed logging to application components that are relevant to the issue being debugged

#### Log specific fields

Accidental logging often happens when logging statements serialise a whole object. At a point in time the object might be perfectly safe to log, but further introduction of new fields can introduce leaks later on. Logging specific fields can mitigate this issue.

#### Avoid logging full payloads

Some middleware can log full payloads e.g. HTTP requests, responses, asynchronous messages and more. Especially for inbound payloads, logging anything received means that if the data received contains anything sensitive it will be logged regardless.

Logging full payloads should be avoided. However, logging full payloads can be useful to debug specific issues. When this is the case, full payload logging should:

- be clearly marked as DEBUG or TRACE
- used only in non-production environments
- limited to the application components that are under investigation (e.g. to investigate a web issue, enable HTTP payload logging but not Kafka messages logging)

### Considerations

#### Consider whether logging statements are necessary

Sometimes logging is used for fast-feedback loops when prototyping application functionality, but eventually become redundant, or the application they provide does not provide additional operational or debugging value for an operator searching through logs.

Consider removing logging statements that do not produce value. Often logging is provided to increase confidence in an application's correctness, or to provide data points around edge cases of validation and data processing. Most of these cases can be replaced with unit or integration testing instead, as appropriate.

For cases in which lack of confidence is caused by the data domain being broad and edge cases being unforseeable, consider using property-based testing with tooling such as QuickCheck derivatives.

#### Logging lifecycle

Logs won't only be stored in one place, they will likely be generated and stored initially in the running environment and then flowed through to other log aggregation and analytics storage locations. Understand where they go and the differing retention and access considerations for each part of the lifecycle.

## Selecting a deployment strategy

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/selecting-a-deployment-strategy/>
- **Last updated**: 2023-07-25
- **Tags**: Build, release and deploy, Deployment, CI/CD

A deployment strategy defines the process that takes place when deploying from one version to another. You should select a consistent deployment strategy suitable for team and business needs. This reduces risk and increases repeatability between deployments.

### Solution

Strategies help with your teams and business needs. With a good deployment strategy, the whole team is on the same page, and can work together to get code deployed quicker and more often.

Having a good deployment strategy decreases risk of prolonged downtime which will impact users, having a knock-on impact on the business or the public.

Having a repeatable deployment method encourages consistency between release versions and reduces the potential for human error.

Different deployment strategies may be suitable for different product maturity (e.g. beta/live), however it's important to think about the requirements for live early on, as this can impact system design.

### Considerations

#### Consult with stakeholders to understand the business requirements.

- How business critical is the system and how available does it need to be? For example, some services need to be available 100% of the time, some 99.95%, some 99.0%
- Are there less critical time periods e.g. out of hours, where downtime or reduced performance and availability would be acceptable?
- Are there financial restrictions, e.g. taking into account the additional cost of a deployment?

#### Understand any technical limitations.

- Do you need to align to a database migration strategy or capability?
- Are there integration requirements with other systems - can they be deployed completely independently? Is a solid API versioning strategy in place?
- Can the host infrastructure (e.g. Lambda, Kubernetes, EC2) support the desired deployment strategy?
- Are there any code-specific requirements, e.g. feature flags?

#### Understand team ways of working

- Is feature switching required?
- Is A/B testing required?

### Examples of deployment strategies

- The practice of making staged releases to a small portion of users as a test group. The "canary" group act as an early warning system

- Switch between instances running the current working version, to instances running the new version, using a load balancer

- Gradually replace the instances running an old version of your service with the new version

- The system is shut down, upgraded, then started up again. **This is not suitable to be used for production systems**

#### Canary Deployments

##### When it is used:

- When you want to test changes and get early feedback, potentially rolling back
- When users are easily grouped or a subset of target deployment servers can be identified

##### Considerations

- More difficult to use with vanilla Kubernetes
- Can be problematic when issues are found in the test group, especially with data
- There may potentially be some downtime for the test group depending on the infrastructure setup

#### Blue Green

(or Red/Black or Light/Dark)

##### When it is used:

- Quick to switch your application between versions
- You want every request to be handled by the same version at any one point in time
- Data migrations won't affect the running application (if separate DBs are used on blue & green environments)

##### Considerations

- You have to run 2 versions of the service at one time, which increases cost
- Can require additional setup/maintenance with some types of host infrastructure e.g. Kubernetes

#### Rolling Deployments

##### When it is used:

- When your application has multiple instances (at least 3 recommended)
- When your application can support running different versions side-by-side
- When you can make database changes backwards-compatible
- When you want to make changes available quicker than blue-green deployments

##### Considerations

- No environment isolation between old and new versions which can complicate deployments and increase risk of incompatibility between components
- Session persistence can be a problem if users are directed to nodes that are running different versions
- Data migrations need to be carefully planned to ensure backwards/forwards compatibility with the old and new versions.
- If swapping instances, load needs to be considered

#### Downtime

##### When is it used:

- Significant downtime is acceptable
- Early in development cycle, for example during prototype or alpha phases, where there are less performance considerations
- Legacy (typically single-instance/monolithic) systems which require it
- Lower infrastructure costs
- Easier to make significant changes to database and infrastructure

##### Considerations:

- If there is a problem during upgrade, the system will be unavailable until successfully rolled back
- Ability to make small changes is diminished
- Need for negotiated change windows on production systems
- May need to deploy at unsociable hours

## Threat modelling

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/threat-modelling/>
- **Last updated**: 2025-08-26
- **Tags**: Secure development, Security, Software design
- **Related on the Home Office site**: [Design from evidence](https://engineering.homeoffice.gov.uk/principles/design-from-evidence/)

Effectively understanding and communicating the potential attack vectors for our systems enables the Home Office to develop more secure applications and implement proportionate security controls. Threat modelling is an [approach to identifying threats to a system](https://owasp.org/www-community/Threat_Modeling) so that appropriate security controls can be prioritised for implementation to mitigate risks.

There are a [number of approaches to threat modelling](https://shellsharks.com/threat-modeling) of varying scope and involvement. This pattern suggests a few ways that teams can start to incorporate threat modelling into their activities.

### Solution

Engineering teams should incorporate [collaborative threat modelling with a 'little and often' approach](https://martinfowler.com/articles/agile-threat-modelling.html#TakeACollaborativeApproach). Don't get bogged down with large upfront models, start by applying modelling to any changes to architecture or the introduction of new features.

- In design sessions, use architecture and design diagrams to [ask 4 key questions](https://www.threatmodelingmanifesto.org/)

  1. What are we working on?
  2. What can go wrong?
  3. What are we going to do about it?
  4. Did we do a good enough job?

- [STRIDE is a common approach to use when getting started with threat modelling, focussing on six main categories](https://learn.microsoft.com/en-us/previous-versions/commerce-server/ee823878(v=cs.20)). This is a light framework that helps teams to start thinking about how they identify threats

- OWASP has published a [threat modelling cheatsheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) and other [resources for more structured threat modelling processes](https://owasp.org/www-community/Threat_Modeling). Teams can use these to inform their approaches as they mature

- Once threat modelling has been used to identify potential threats, ensure that mitigation actions are agreed, prioritised and added to backlogs, so that those actions can be progressed and their success tracked

### Considerations

- You do not need to be a security expert to do threat modelling, and the process does not need to be fully comprehensive to bring value, in fact attempting to build the 'perfect' threat model is often counterproductive

- [Security is everyone's responsibility](https://engineering.homeoffice.gov.uk/principles/security-is-everyones-responsibility/). While it is a useful opportunity to engage security colleagues in threat modelling activities, it is not essential. Value is brought from the process when the whole team is involved

- As engineers, our instinct is to focus on the technology. It is ok to be technology driven when doing threat modelling, but don't forget to think about potential threats from people and process

- [Good architecture diagrams](https://www.ncsc.gov.uk/blog-post/drawing-good-architecture-diagrams) really help to make threat modelling a straightforward process. Keep diagrams simple ([C4 modelling](https://c4model.com/) is a good starting point)

## Write effective documentation

- **Page**: <https://engineering.homeoffice.gov.uk/patterns/write-effective-documentation/>
- **Last updated**: 2024-11-06
- **Tags**: Ways of working, Documentation, Accessibility

Technical documentation explains how a product works, and its intended readers can range anywhere from software developers to non-technical users. It can take a number of forms, such as an onboarding guide or API documentation. Typically, technical writers and engineers create this type of documentation.

Well-written documentation can transform the experience for engineers and users. If it is straightforward for readers to understand how to use a product, it improves self-service, so they will not need to contact support for help as often. They can become experts at using a product on their own, reducing the amount of time and money spent on troubleshooting, and improving productivity.

Following this guidance, and the [GOV.UK guidance on how to write well for your audience, including specialists.](https://www.gov.uk/guidance/content-design/writing-for-gov-uk), will help you to write effective and accessible technical documentation for your audience.

### Solution

#### Start with User Needs

"_If you don't know what the user needs are, you won't build (or write) the right thing_" - [Government Design Principles](https://www.gov.uk/guidance/government-design-principles#start-with-user-needs) (parentheses ours)

The key to successful documentation is that it meets the needs of the audience in a way that they understand. Taking a user-centred approach to how you design and write your documentation is a great way to make it effective. Engineers are often users too, identify all of the potential readers of your documentation when assessing user needs.

##### How to do this

- Write down who your users are and consider how technical they are
- Think about what they need to do with the thing you are documenting
- Break your content into conceptual, task based, and reference information
- Use [accessibility personas](https://alphagov.github.io/accessibility-personas/) to help you consider users with access needs
- Get feedback from your users so that you can verify what you write meets the identified needs

##### Examples of user needs

- Example 1
  - **As a** Site Reliability Engineer in a product team
  - **I need** to understand the steps to set up Monitoring as Code (MaC)
  - **So that** I do not need to contact the platform team

- Example 2
  - **As a** System Administrator
  - **I need** to set up access levels for system users
  - **So that** the right people have the correct rights

- Example 3
  - **As a** Support Analyst
  - **I need** to understand what I need to do if something goes wrong
  - **So that** I can get the system back up and running quickly

##### Think about what your users know, not what you know

Avoid making assumptions about your audience's knowledge. Different users need different information. Ask yourself these questions about the users when trying to meet their needs:

- Will they know that acronym or process?
- Do I need to explain the thing?
- Do I need to provide a link to give more information?

#### Make your content accessible and inclusive

Accessibility is the law. You should  [familiarise yourself with the WCAG principles](https://www.gov.uk/service-manual/helping-people-to-use-your-service/understanding-wcag) and the [Home Office Accessibility Standard](https://design.homeoffice.gov.uk/accessibility/standard).

##### Write with a digital audience in mind

A significant majority of technical documentation is consumed as digital content through web browsers. Screens are more physically taxing to read than paper. On average, users only read 20-30% of the words on a web page.

- Front-load your sentences
- Make your bullet points short
- Structure your content to prioritise key information, then the nice to have, then supporting information
- Avoid 'Frequently Asked Questions' sections (FAQs)
- Spell out acronyms in the first instance

##### Make links accessible

See the Home Office accessibility team's guidance to [learn how to write visible and descriptive links that behave in an unsurprising way](https://design.homeoffice.gov.uk/accessibility/links).

Use links to supporting documentation to avoid duplicating content, especially when referring to third-party services. It is easier to maintain if they change their processes. For example: 'See the GitHub documentation for more information on [generating an SSH key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent).'

##### Make images and diagrams accessible

Do not rely on the visual element of pictures to convey meaning, that meaning should be described with text. If you do use images or diagrams, make them simple and clear, and include alt-text so that screen readers can describe them for your readers.

The Home Office Accessibility team have published guidance on [creating accessible images](https://design.homeoffice.gov.uk/accessibility/images).

##### Use inclusive language

The Home Office accessibility team have published guidance on [how to write in a way that is compassionate and respectful](https://design.homeoffice.gov.uk/accessibility/inclusive-language). You should follow this guidance, and also remember that there are antiquated instances of technical terminology that should be deprecated, below are some examples (but the list is not exhaustive).

| Example | Use instead |
|:---|:---|
| Whitelist | Allowlist |
| Blacklist | Denylist or blocklist |
| Master | Primary or main |
| Slave | Secondary |
| Man hours | Person hours or engineer hours |
| Sanity check | Quick check or confidence check |
| Dummy value | Placeholder value |

#### Follow content writing best practices

Complexity is confusing, overwhelming and can waste time. [People with specialist knowledge prefer clear content](https://gds.blog.gov.uk/2014/02/17/guest-post-clarity-is-king-the-evidence-that-reveals-the-desperate-need-to-re-think-the-way-we-write/). Using plain English and carefully structuring your documentation will reduce the cogitive load required to understand your documentation.

Not all complexity can be avoided. If you're producing documentation then there is likely some necessesary complexity arising from the subject of the document. The goal is to ensure that the writing style and structure of the document aid the reader in understanding the subject.

Follow the [GOV.UK guidance on how to write well for your audience, including specialists](https://www.gov.uk/guidance/content-design/writing-for-gov-uk), and pay particular attention to the below.

##### Write in plain English

- Use the active voice and the present tense ([NHS Digital have useful guidance on the active voice](https://digital.nhs.uk/about-nhs-digital/corporate-information-and-documents/our-style-guidelines/content-style-guide/a-to-z-of-writing#active,-passive))
- Look for a simpler word and try to convey meaning with the fewest words possible
- Break up long sentences and paragraphs
- Remove any negative contractions, like 'isn't' or 'don't'
- The [Home Office content style guide](https://design.homeoffice.gov.uk/content-style-guide) extends the [GOV.UK style guide](https://www.gov.uk/guidance/style-guide) for some specific Home Office cases. Use these guides to ensure you use consistent language

##### Structure your documentation

- Check that your title describes the content beneath it
- Use headings and subheadings
- Use bulleted and numbered lists to group and order concepts, breaking up the content where appropriate
- Say in your content who it is for

##### Iterate and improve your content alongside your product or service

- Write 'badly' and then improve
- Have content critique sessions with colleagues
- Pair write your documentation
- Test with your users
- Gather feedback on published content so that you can improve it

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
