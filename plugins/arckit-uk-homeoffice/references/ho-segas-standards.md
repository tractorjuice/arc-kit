# Home Office Engineering Standards (SEGAS)

<!-- markdownlint-disable MD026 MD040 MD049 -->

Source: <https://engineering.homeoffice.gov.uk/standards/>, built from <https://github.com/UKHomeOffice/engineering-guidance-and-standards> at commit `2c279e2ca` (2026-12-04).

19 standards. 2 of them (SEGAS-00001, SEGAS-00002) say how to write a standard or a principle, so they are listed here and never assessed. The other 17 set 94 MUST requirements between them.

Each requirement keeps the Home Office's own title and all the guidance under it, word for word; only the page's opening list of requirement links is left out. Requirement numbers (`SEGAS-00009.2`) are ArcKit's, counted in the page's order, so an assessment can name a requirement in a table; the Home Office does not number them.

Check the live list before relying on this copy: <https://engineering.homeoffice.gov.uk/standards.json> gives every standard's ID, last-updated date and requirement titles. A standard that is missing here, or whose date is later than the one below, has changed since this file was built.

## Index

| ID | Standard | Last updated | Requirements | Assessed |
|---|---|---|---|---|
| SEGAS-00001 | [Writing a standard](https://engineering.homeoffice.gov.uk/standards/writing-a-standard/) | 2023-08-04 | 6 | No (writing guidance) |
| SEGAS-00002 | [Writing a principle](https://engineering.homeoffice.gov.uk/standards/writing-a-principle/) | 2024-11-28 | 6 | No (writing guidance) |
| SEGAS-00003 | [Minimal documentation set for a product](https://engineering.homeoffice.gov.uk/standards/minimal-documentation-set-for-a-product/) | 2024-03-14 | 6 | Yes |
| SEGAS-00004 | [Open source licensing](https://engineering.homeoffice.gov.uk/standards/open-source-licensing/) | 2025-08-27 | 3 | Yes |
| SEGAS-00005 | [Infrastructure as code](https://engineering.homeoffice.gov.uk/standards/infrastructure-as-code/) | 2023-08-03 | 4 | Yes |
| SEGAS-00006 | [Managing secrets](https://engineering.homeoffice.gov.uk/standards/managing-secrets/) | 2023-08-08 | 8 | Yes |
| SEGAS-00007 | [Managing the security of software dependencies](https://engineering.homeoffice.gov.uk/standards/managing-security-software-dependencies/) | 2023-09-08 | 4 | Yes |
| SEGAS-00008 | [Accessibility](https://engineering.homeoffice.gov.uk/standards/accessibility/) | 2025-08-13 | 1 | Yes |
| SEGAS-00009 | [Signing code commits](https://engineering.homeoffice.gov.uk/standards/signing-code-commits/) | 2024-11-26 | 2 | Yes |
| SEGAS-00010 | [Encrypting data at rest and in transit](https://engineering.homeoffice.gov.uk/standards/encrypting-data-rest-transit/) | 2023-09-08 | 3 | Yes |
| SEGAS-00011 | [Infrastructure utilisation monitoring](https://engineering.homeoffice.gov.uk/standards/infrastructure-utilisation-monitoring/) | 2023-09-20 | 6 | Yes |
| SEGAS-00012 | [Low code workflow naming](https://engineering.homeoffice.gov.uk/standards/low-code-workflow-naming/) | 2023-11-15 | 6 | Yes |
| SEGAS-00013 | [Developer Testing](https://engineering.homeoffice.gov.uk/standards/developer-testing/) | 2024-01-05 | 6 | Yes |
| SEGAS-00014 | [Service reliability](https://engineering.homeoffice.gov.uk/standards/service-reliability/) | 2024-04-26 | 9 | Yes |
| SEGAS-00015 | [Designing and Maintaining an API](https://engineering.homeoffice.gov.uk/standards/designing-and-maintaining-an-api/) | 2024-10-14 | 10 | Yes |
| SEGAS-00016 | [Documenting an API](https://engineering.homeoffice.gov.uk/standards/documenting-an-api/) | 2025-03-21 | 7 | Yes |
| SEGAS-00017 | [Test pyramid](https://engineering.homeoffice.gov.uk/standards/test-pyramid/) | 2025-10-31 | 5 | Yes |
| SEGAS-00018 | [Collect DORA metrics](https://engineering.homeoffice.gov.uk/standards/collect-dora-metrics/) | 2025-11-14 | 4 | Yes |
| SEGAS-00020 | [Use AI](https://engineering.homeoffice.gov.uk/standards/use-ai/) | 2026-03-20 | 10 | Yes |

## SEGAS-00001: Writing a standard

- **Page**: <https://engineering.homeoffice.gov.uk/standards/writing-a-standard/>
- **Last updated**: 2023-08-04
- **Tags**: none

To be effective, standards must explicitly state what is expected of engineering teams. This standard prescribes how all future standards will be written. To ensure standards are easy to understand, unambiguous, and maintainable, they need to follow a consistent format.

### SEGAS-00001.1: A standard MUST have an ID

An unambiguous and unique identifier is needed for each standard. This provides clarity and can be helpful in communication. This must be included as part of the page metadata.

```yaml
layout: standard
order: 1
title: Writing a standard
date: 2024-11-28
id: SEGAS-00001
tags:

  - Example
```

### SEGAS-00001.2: A standard MUST have a title

A short meaningful name is helpful to reference in conversation. Don't include words like 'Standard', 'Principle', 'Pattern' or 'Guidance' where they are redundant. It must be provided in the page metadata which will form the heading on the page.

```yaml
title: Writing a standard
```

The filename must be the kebab-cased title so that the standard's url matches its title. E.g. `writing-a-standard.md`.

### SEGAS-00001.3: A standard MUST have a description

An overview for each standard must be included.  This will add high level information about the collection of requirements that make up the standard. This section will be used as a rationale for the standard as a whole.

It must be no longer than 2 paragraphs and make it very clear whether this standard is relevant to the reader. It will be the first paragraph in the markdown file following the metadata.

### SEGAS-00001.4: A standard MUST have one or more requirements

The requirements are the explicit expectations of the standard. Engineers need to know what to do to meet the standard and will clearly state what MUST apply.

There must be details on the context and justification of each requirement, as this provides clarity and will add the spirit to the letter of the law.

When writing requirements, include a list of requirements after the standard's description, which link to the context, description and any supporting information below. The site builder expects an unordered list of links, each linking to the header for that requirement's section.

### SEGAS-00001.5: A standard MUST have tags

We use tags as a means to link entities in the body of standards. From principles, through standards, to patterns and guidance. Tags should be based on the relevant domain to achieve this.

Do not create tags based on other attributes of your standard, like 'Draft' or'Important'.  All tags must be sentence case i.e. Starts with a capital and the rest lower case. These need to be defined in the page metadata and will be automatically displayed at the top of the page.

```yaml
tags:

  - Source management
  - Security
```

### SEGAS-00001.6: A standard MUST show when it was last updated

Products and services are built to a standard and as time goes by standards evolve. Show the date the standard was last updated. The metadata needs to include the date in YYYY-MM-DD format (see below).

```yaml
date: 2023-12-31
```

## SEGAS-00002: Writing a principle

- **Page**: <https://engineering.homeoffice.gov.uk/standards/writing-a-principle/>
- **Last updated**: 2024-11-28
- **Tags**: none

An engineering principle is a goal or property that is foundational to software engineering at the Home Office. Principles should be used to guide the behaviour of software engineering teams and evaluate their output.

### SEGAS-00002.1: A principle MUST have a title

State the essence of the principle and make it easy to remember. Avoid ambiguous words such as: "support", "open", "consider", and remove unnecessary adjectives and adverbs (fluff). The title must be included as part of the page metadata.

```yaml
layout: principle
order: 1
title: Writing a principle
tags:

  - Example
```

The filename must be the kebab-cased title so that the principle's url matches its title. E.g. `writing-a-principle.md`.

### SEGAS-00002.2: A principle MUST have a description

This description should be no longer than 2 paragraphs. It will be the first paragraph in the markdown file following the metadata. The reader should readily discern the answer to the question: "How does this affect me?".

Succinctly communicate the fundamental principle. It is vital that the description of the principle is unambiguous. Avoid referencing specific technology and platforms, principles will usually span multiple technologies.

### SEGAS-00002.3: A principle MUST have a rationale

State why the principle is important and why it has been adopted. Highlight the technical and business benefits of adhering to the principle. Do not oversimplify or overestimate the merit of the principle.

The reader should readily discern the answer to: "Why do we do this?"

### SEGAS-00002.4: A principle MUST include applications and implications

Highlight ways to apply the principle - approaches, activities and tasks - then elaborate on the value of those things. If there are any known negative implications then you must also clearly state these. This could be a bullet point list.

You do not need to write a complete set of things to do or enumerate on all of the implications. The reader should have a list of helpful examples of "How can we do this, and what happens if we don't?".

### SEGAS-00002.5: A principle MUST have tags

We use tags as a means to link entities in the body of standards. From principles, through standards, to patterns and guidance. Tags should be based on the relevant domain to achieve this.

Do not create tags based on other attributes of your standard, like 'Draft' or 'Important'.  All tags must be sentence case i.e. Starts with a capital and the rest lower case. These need to be defined in the page metadata and will be automatically displayed at the top of the page.

```yaml
tags:

  - Source management
  - Security
```

### SEGAS-00002.6: A principle MUST show when it was last updated

Show the date the principle was last updated. The metadata needs to include the date in YYYY-MM-DD format (see below).

```yaml
date: 2023-12-31
```

## SEGAS-00003: Minimal documentation set for a product

- **Page**: <https://engineering.homeoffice.gov.uk/standards/minimal-documentation-set-for-a-product/>
- **Last updated**: 2024-03-14
- **Tags**: Documentation, Ways of working

A product should be documented to a minimum standard so that new engineers can be easily onboarded, and knowledge is not siloed within the team.

### SEGAS-00003.1: Product documentation MUST include a description of the product and what it is for

The description should provide domain context to an engineer and link to product documentation, including:

- Information about the team
- Key stakeholders
  - Include contacts in case of a technical incident with the product
- Who the [Senior Responsible Owner (SRO)](https://www.gov.uk/government/publications/the-role-of-the-senior-responsible-owner/the-role-of-the-senior-responsible-owner) is
- User research findings
- Product roadmap
- Business analysis findings
- Governance and assurance documentation
  - IT health check reports
  - Security audits
  - Service design package which MUST include the incident management process

### SEGAS-00003.2: Product documentation MUST include key architectural views

The architectural views may contain architecture diagrams, security models, entity-relationship models. The views should allow an engineer to understand how the components interact at a high and low level.

### SEGAS-00003.3: Product documentation MUST include a decision log

A decision log should record key design decisions in context. A pattern should be selected to complement the team ways of working, and may include for example [Architecture Decision Records](https://adr.github.io/).

### SEGAS-00003.4: Product documentation MUST include runbooks for expected tasks

Document any incident support, disaster recovery, and maintenance tasks that are the responsibility of the product team.

Where a task can't be automated, provide a runbook detailing how to carry out that task.

### SEGAS-00003.5: Product documentation MUST include information about observability

Documentation should include details of logging, alerting and monitoring designs, and links to alerting and monitoring dashboards.

### SEGAS-00003.6: Product documentation MUST include build, release and deployment processes

Documentation should enable an engineer to create builds, find artefacts, package releases, deploy services, and manage environments.

## SEGAS-00004: Open source licensing

- **Page**: <https://engineering.homeoffice.gov.uk/standards/open-source-licensing/>
- **Last updated**: 2025-08-27
- **Tags**: Source management

Open source code repositories maintained by the Home Office must be given an appropriate licence, this explains to users the terms under which that code can be used or modified.

### SEGAS-00004.1: Open source repositories MUST contain a licence file

Ensure that there is a LICENCE or LICENCE.md file in the root of your repository. This should be included in the repository as early as possible. The LICENCE file should contain minimal or no other information beyond the licence itself and the copyright notice. See the [LICENCE file for this site](https://github.com/UKHomeOffice/engineering-guidance-and-standards/blob/main/LICENCE) for an example.

### SEGAS-00004.2: Open source repositories MUST have a licence that adheres to the Open Source Definition

At the Home Office, you should in most cases use [the MIT License](https://opensource.org/license/mit/) for open source code.

If the MIT License is not appropriate for your code or project, you can select a different licence, provided it adheres to the Open Source Definition. The Open Source Initiative (OSI) maintains a [list of approved licences that meet the definition](https://opensource.org/licenses/).

#### Open documentation

Where repositories produce websites serving documentation, you should make it clear the documentation is licensed under the [Open Government Licence (OGL)](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). This is in addition to the LICENCE file and should be visible on the website, for example contained in the footer as on this website and the [GOV.UK Design System](https://design-system.service.gov.uk/components/footer/).

### SEGAS-00004.3: Open source repositories MUST state who owns the copyright

The work that civil servants and contractors create for the Home Office is Crown Copyright. To declare this the copyright notice contained in your LICENCE file should read "Copyright (c) 2022 Crown Copyright (Home Office)".

The year should be the year the code was first published. If the code is continually and substantially updated across several years, you can put the years between the first and its most recent update; for example, "2019‒2021".

## SEGAS-00005: Infrastructure as code

- **Page**: <https://engineering.homeoffice.gov.uk/standards/infrastructure-as-code/>
- **Last updated**: 2023-08-03
- **Tags**: Source management, Build, release and deploy, Infrastructure, CI/CD

Infrastructure should be defined as code and treated in the same way as application code. Storing infrastructure definitions in a source code repository protects them as an asset and means we can apply many of our best practices for managing code. This ensures you know how you are running your applications, allows changes to be traced and audited, and allows rolling back to a previous state. Other benefits include:

- Assists testing, peer review and other assurance of changes
- Avoids hidden state, as infrastructure definitions are visible in a repository
- Improves the speed and reliability of disaster recovery processes
- Infrastructure definitions are versioned and stable, and can be consistently promoted across deployment environments using automated CI/CD pipelines

### SEGAS-00005.1: Infrastructure definitions MUST be stored as code

You must store your [Infrastructure as Code (IaC)](https://www.ibm.com/topics/infrastructure-as-code), and store it in a source code repository. Specifically, you should:

- define your cloud resources (e.g. [AWS](https://aws.amazon.com/)) in [Terraform](https://developer.hashicorp.com/terraform)
- define your Kubernetes resources in [k8s YAML](https://kubernetes.io/docs/concepts/overview/working-with-objects/kubernetes-objects/) or [Helm charts](https://helm.sh/).

You should deploy your infrastructure via a Continuous Deployment (CD) pipeline. Avoid making changes through CLI and cloud consoles (e.g. [AWS console](https://aws.amazon.com/console/) or [kubectl](https://kubernetes.io/docs/reference/kubectl/)).

You should aim to ensure consistency across deployment environments, for instance by using the same infrastructure definitions and by managing environment-specific values in separate configuration.

### SEGAS-00005.2: Infrastructure definitions MUST be validated

At a minimum, syntax must be validated, either through a tool-specific checker, or a generic language (e.g. JSON/YAML) linter.

Additional checks should be done wherever possible, such as:

- Security scanning (to check for poor security practices such as hard-coding passwords)
- Dry running (to check validity and test that the required actions can be performed OK)

It is important to validate infrastructure definitions before deployment in order to catch things early. This should be done as early as possible, for instance on a commit to a feature branch.

### SEGAS-00005.3: Secrets MUST NOT be stored in infrastructure definitions

Secrets (for instance passwords, tokens, private keys) must not be stored in infrastructure code, otherwise anyone with access to the code will be able to impersonate the system.

An appropriate secrets management tool must be used, such as Vault, AWS Secrets Manager or Kubernetes secrets (with appropriate [security practices](https://kubernetes.io/docs/concepts/security/secrets-good-practices/)). Your platform engineering team will be able to assist you to locate the right tool.

### SEGAS-00005.4: Source management best practices MUST be followed for infrastructure definitions

As with all code, you should strive to make your infrastructure definitions understandable, and carefully manage any change to that code. You should:

- Use comments where appropriate to make it clear what code does
- Practice good git hygiene, e.g. engineers should be able to understand the change history through good commit messages
- Use branching strategies and pull request processes to ensure change is reviewed and sequenced in a managed way
- Use versioning, and tagging, to help to give a clearer understanding of which code was live at a given point

## SEGAS-00006: Managing secrets

- **Page**: <https://engineering.homeoffice.gov.uk/standards/managing-secrets/>
- **Last updated**: 2023-08-08
- **Tags**: Source management, Build, release and deploy, Secure development

Protecting access credentials and secret keys is essential for securing Home Office development activity. Leaked secrets can enable attackers to access confidential environments and information, and give them intelligence on potential threat vectors. Managing secrets with a defence in depth approach therefore mitigates a wide range of security risks in accordance with our [zero trust principle](https://engineering.homeoffice.gov.uk/principles/zero-trust/).

### SEGAS-00006.1: Secrets MUST be generated in accordance with the Home Office Password Policy

Talk to your Home Office Cyber Security representative to ensure that the secrets you create and use are generated according to the Home Office Password Policy. This will ensure that they are suitable for their use case.

Secrets that are used in production, or other environments containing live data, must be unique. You should not replicate secrets or use the same secrets across environments.

### SEGAS-00006.2: You MUST only store secrets in an approved secret management system

You should not generally be planning on creating or building your own secret management system, your platform team and Home Office Cyber Security (HOCS) contacts will advise on which secret management system to use. Secrets must not be committed into source control, built into artefacts, stored otherwise, or shared via channels that have not been approved.

Using an approved secret management system means that you will inherit compliance with HOCS standards for transit, management, logging and other secret related requirements.

### SEGAS-00006.3: You MUST proactively manage access to secrets

Configure Identity and Access Management (IAM) rules for your secrets management in accordance with the Home Office Cyber Security Account Management Standard.

Use a least privilege access model to ensure that secrets are only available to those people and services that require them, when they require them. Use Role-based Access Controls (RBAC) and consider using quorum authentication, or [Shamir's secret sharing](https://en.wikipedia.org/wiki/Shamir%27s_Secret_Sharing), for the management of fundamental secrets.

Secrets should only be available for a limited but appropriate length of time. Access rules should be reviewed proactively to ensure they are appropriate. Credentials that are no longer required should be revoked.

### SEGAS-00006.4: You MUST implement secret scanning

You must limit the potential leakage of secrets to ensure that secrets are not stored outside of your secret management system. There are a number of different ways to scan for secrets at different stages, and there are agreed tools available that can be configured to meet the need for secret scanning.

- **Pre-commit** secret scanning, for example with IDE plugins. This is a good way to catch problems early but, by nature of being decentralised, should not be relied upon for assurance
- **Pre-receive** scanning, for example with GitHub server-side hooks. When code is pushed to the origin, the hook kicks off scanning server-side. If scanning fails, the push command fails
- **Pipeline** scanning scans source code and dependencies at the stage before they are packaged or built into an artefact
- **Artefact** scanning identifies sensitive information in container images and other artefacts. This can be continuously applied over artefact repositories for ongoing assurance
- **Observability mechanisms** are a potential source of secrets that can be exploited by attackers. Scan logs, alerts and other observability related files

### SEGAS-00006.5: You MUST ensure that secrets are not exported into monitoring systems

Be purposeful with your approach to logging, trace, metrics and alerting. Take care when configuring for observability, for example using code reviews to verify logging statements do not include sensitive information.

### SEGAS-00006.6: You MUST document how secrets are managed

Runbooks and other supporting documentation should enable teams to understand, at minimum, how secrets are stored, generated, managed and used, so that they can diagnose failures and respond to incidents.

### SEGAS-00006.7: You MUST monitor the usage of secrets to identify suspicious behaviour

Ensure that you can track and trace access attempts, both denied and successful. Monitor the behaviour of infrastructure and other resources to have visibility of how they are being utilised. Using approved secret management systems will get you some observability for free.

### SEGAS-00006.8: You MUST have a response plan ready to enact if you have an incident

Preventative measures like secret scanning, key rotation and close secret management are vital. Equally vital is the ability to recover quickly in the case of a leaked secret or other security incident. Define, document and rehearse incident response plans to cover scenarios where secrets are compromised. Be clear which teams need to be involved in an incident, and be confident in key revocation processes. Understand the impacts on your systems when secrets need to be regenerated.

## SEGAS-00007: Managing the security of software dependencies

- **Page**: <https://engineering.homeoffice.gov.uk/standards/managing-security-software-dependencies/>
- **Last updated**: 2023-09-08
- **Tags**: Secure development, Software design, CI/CD, Source management, Build, release and deploy, Security, Dependencies
- **Related on the Home Office site**: [Well managed code](https://engineering.homeoffice.gov.uk/principles/well-managed-code/); [Write maintainable, reusable and evolutionary code](https://engineering.homeoffice.gov.uk/principles/write-maintainable-reusable-and-evolutionary-code/)

The risk of poorly managed software dependencies remains significant across industries, as recognised by continuing [inclusion in the OWASP Top 10 application security risks](https://owasp.org/Top10/A06_2021-Vulnerable_and_Outdated_Components/).

### SEGAS-00007.1: You MUST assess the security of external components before introducing them into software designs

You must understand how well developed and maintained your software components are. The [Open Source Security Foundation (OSSF) has a framework for assessing the security of open source projects](https://github.com/ossf/scorecard#scorecard-checks). You should use the [OSSF Scorecard](https://github.com/ossf/scorecard) as part of your assessment of open source dependencies, and use similar criteria to assess the security of other dependencies. Key questions to answer include:

- Who maintains and supports that component?
- Does that maintenance follow best practices for vulnerability identification, and are vulnerabilities rectified in a timely manner?
- What protections are in place to prevent the incorporation of malicious code into that component?
- Are you able to verify the integrity and provenance of components, to reduce the risk of including modified or malicious components?

Assessment of software components should take in to account nested or transitive dependencies as well as direct dependencies.

### SEGAS-00007.2: You MUST maintain a discoverable dependency tree for your systems

[POMs](https://maven.apache.org/guides/introduction/introduction-to-the-pom.html) and [package.json](https://docs.npmjs.com/cli/v9/configuring-npm/package-json) are examples of files that include the specification of dependencies required to build a piece of software. However they do not always provide a full picture of the dependency tree of a built application, this because they do not always specify precisely which version of a dependency is to be used, and they do not always elaborate on nested dependencies.

Engineers must be able to fully understand which dependencies are running or included in an application, and be able to tie built artefacts to a precise dependency tree and versioned code. Teams should generate Software Bills of Materials (SBOMs) in the build process, and share them with operations teams, so that vulnerabilities in applications can be accurately identified and appropriately remediated.

### SEGAS-00007.3: You MUST proactively identify vulnerabilities in dependencies with scanning and other tools

Teams must identify and then triage vulnerabilities in their code and dependencies, understand and document the risks to the product, and then instigate the appropriate course of action to mitigate them. Scanning tools assist with this by providing checks for known vulnerabilities, and can increase the automation of their mitigation, for example raising pull requests. However, teams should also subscribe to security bulletins for components when scanning tools do not provide sufficient coverage.

Vulnerability scanning should be automated and implemented in multiple locations, as below. Platform teams and Home Office Cyber Security (HOCS) will advise on the appropriate tooling to use in each case.

- Source code scanning should be implemented on source code repositories, for example with Dependabot. This enables the identification of vulnerabilities during development, shifting remediation activities to the left
- In pipelines. Vulnerability scanners like Trivy should be employed to check code and dependencies as they are built, and can also scan containers. This reduces the risk of vulnerabilities being built into artefacts and allows for pipelines to be failed on set criteria
- Vulnerabilities can become known in applications that have previously been successfully built. Regular and continuous scanning of built artefacts allows teams to understand the risks to running systems in higher environments. Discoverable and accurate dependency trees assist with this

### SEGAS-00007.4: You MUST regularly update, replace and remove dependencies

[Vulnerable and outdated components remains an OWASP Top 10 application security risk](https://owasp.org/Top10/A06_2021-Vulnerable_and_Outdated_Components/). Un-patchable systems are a [recognised anti-pattern](https://www.ncsc.gov.uk/whitepaper/security-architecture-anti-patterns#section_8) that prevent or delay the mitigation of those security risks, and introduce further risks to the timely management of technical debt. Teams must be prepared to patch systems at short notice.

Engineering teams must plan and perform updates to their software components. There are a number of things teams should do to enable this on an ongoing basis:

- [Select and define a deployment strategy](https://engineering.homeoffice.gov.uk/patterns/selecting-a-deployment-strategy/) that enables the promotion of patches and dependency changes into production frequently
- Configure pipelines and test suites to allow testing for the compatibility of modified software components
- Monitor and triage the ongoing need to patch, update or change the configuration of components, over the lifecycle of the product
- Employ good software design principles to loosely couple external dependencies where possible, making it easier to replace them if required
- Use package managers and software composition analysis tools to automate patch management and identify unnecessary dependencies that can be removed

## SEGAS-00008: Accessibility

- **Page**: <https://engineering.homeoffice.gov.uk/standards/accessibility/>
- **Last updated**: 2025-08-13
- **Tags**: Software design, Accessibility
- **Related on the Home Office site**: [Design from evidence](https://engineering.homeoffice.gov.uk/principles/design-from-evidence/)

As a public body, the Home Office has a legal responsibility to ensure that the digital services and systems we control are accessible to the widest possible group of people.

### SEGAS-00008.1: Products MUST be developed to meet the Home Office Accessibility Standard

The [Home Office Accessibility Standard is available on the Home Office design system website](https://design.homeoffice.gov.uk/accessibility/standard). Become familiar with the requirements, ensure that they are met, and [engage with the Home Office accessibility team](mailto:accessibility@homeoffice.gov.uk) when developing products.

## SEGAS-00009: Signing code commits

- **Page**: <https://engineering.homeoffice.gov.uk/standards/signing-code-commits/>
- **Last updated**: 2024-11-26
- **Tags**: Source management, Secure development, Ways of working
- **Related on the Home Office site**: [Well managed code](https://engineering.homeoffice.gov.uk/principles/well-managed-code/); [Security is everyone's responsibility](https://engineering.homeoffice.gov.uk/principles/security-is-everyones-responsibility/)

Signing code commits means that each developer has a private/public key pair assigned to them, usually this is generated by the developer on their local machine using a key generation tool. The private key is kept secret on the developers machine and the public key is deployed to their account with the source code management system (e.g. GitHub, GitLab or Bitbucket). When commits are pushed, they are digitally signed using the private key, and then verified by the source code management system. Subsequently, anyone viewing the commit in the repository will be able to cryptographically verify that the commit they are looking at was authored and signed by the developer that committed the change.

### SEGAS-00009.1: All code commits MUST be cryptographically signed by the author of that commit

Guidance on configuring git commit signing with common source code management systems is available as below.

- [Git tools - Signing your work](https://git-scm.com/book/en/v2/Git-Tools-Signing-Your-Work)
- [GitLab - Signed commits](https://docs.gitlab.com/ee/user/project/repository/signed_commits/)
- [GitHub - Signing commits](https://docs.github.com/en/enterprise-cloud@latest/authentication/managing-commit-signature-verification/signing-commits)
- [Bitbucket - Using GPG keys](https://confluence.atlassian.com/bitbucketserver/using-gpg-keys-913477014.html)

### SEGAS-00009.2: All source code repositories MUST require all commits be signed

While commit signing can often be enforced in the global configuration of source code management systems, this is not always implemented. Engineering teams must ensure that all of their repositories are configured to require commits be signed. Guidance on configuration for common source code management systems is available as below.

- [GitHub - requiring commit signing with branch protection rules](https://docs.github.com/en/enterprise-cloud@latest/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches#require-signed-commits) - generally, this should be configured for the main branch at minimum. Dependent on your branching and release strategies it may need to be configured more widely, to ensure that only signed commits are promoted to higher environments
- [Bitbucket - using repository hooks](https://confluence.atlassian.com/bitbucketserver/using-repository-hooks-776639836.html) - Bitbucket has default hooks for verifying committers and commit signatures
- [GitLab - push rules](https://docs.gitlab.com/ee/user/project/repository/push_rules.html#prevent-unintended-consequences) - the 'Reject unsigned commits' rule should be enabled. Be sure to understand how this rule behaves with the GitLab UI and Web IDE

## SEGAS-00010: Encrypting data at rest and in transit

- **Page**: <https://engineering.homeoffice.gov.uk/standards/encrypting-data-rest-transit/>
- **Last updated**: 2023-09-08
- **Tags**: Secure development, Encryption, Security
- **Related on the Home Office site**: [Managing secrets](https://engineering.homeoffice.gov.uk/standards/managing-secrets/); [Zero trust](https://engineering.homeoffice.gov.uk/principles/zero-trust/)

All data in transit or at rest must be encrypted according to the Home Office Cryptography Policy and the Home Office Cryptography Standard. The nature and specification of that encryption is dependent on a number of factors, a risk assessment will identify what controls are required.

### SEGAS-00010.1: Data at rest MUST be encrypted

All data at rest must be encrypted according to the Home Office Cryptography Policy and the Home Office Cryptography Standard.

Different types of data can have different requirements based on its nature. The differences and decisions can be complex, you should seek assistance from the HOCS security architecture team to define what's right for your service.

If your service is using data storage provided by a Home Office platform, a level of encryption might be provided to you transparently. Check in your platform's documentation to know what is provided.

### SEGAS-00010.2: Data in transit MUST be encrypted

Data in transit must be encrypted, and the endpoints of that transit must be authenticated. This must be in accordance with the Home Office Cryptography Policy and the Home Office Cryptography Standard. Obsolete cryptographic protocols for transit should be retired as soon as possible.

Depending on what your service does you might need to use more than one technology or cryptographic protocol. For advice on this you should seek assistance from the HOCS security architecture team.

### SEGAS-00010.3: Cryptographic keys MUST be protected

All encryption of data at rest and in transit requires the use of cryptographic keys. Cryptographic keys are application secrets and must be protected appropriately.

Follow the [Managing secrets standard](https://engineering.homeoffice.gov.uk/standards/managing-secrets/) to ensure that your are using appropriate secret storage and processes.

## SEGAS-00011: Infrastructure utilisation monitoring

- **Page**: <https://engineering.homeoffice.gov.uk/standards/infrastructure-utilisation-monitoring/>
- **Last updated**: 2023-09-20
- **Tags**: Observability, Monitoring, Infrastructure, SRE
- **Related on the Home Office site**: [Monitor and measure proactively](https://engineering.homeoffice.gov.uk/principles/monitor-and-measure/); [Monitoring-as-code](https://engineering.homeoffice.gov.uk/patterns/monitoring-as-code/)

Monitoring infrastructure utilisation enables the increased reliability and performance of Home Office services by improving:

- Automation of infrastructure scaling
- More predictable workloads
- Trend analysis and capacity planning
- Cost optimisation
- Detecting, identifying and remediating issues
- Assuring the reliability of services

### SEGAS-00011.1: Infrastructure MUST be observable relative to defined service level expectations

Infrastructure utilisation should be baselined so that Service Level Objectives (SLOs) can be defined for infrastructure measures. This enables triggers for automated proactive measures.

### SEGAS-00011.2: CPU utilisation MUST be observable

CPU utilisation by applications, services, systems or pods are to be monitored so that effective measures such as scaling out can be triggered in periods of saturation.

### SEGAS-00011.3: Memory utilisation MUST be observable

Memory utilisation by applications, services, systems or pods are to be monitored so that effective measures such as scaling out can be triggered in periods of saturation.

### SEGAS-00011.4: Disk utilisation MUST be observable

Disk utilisation by applications, services, systems or pods are to be monitored so that effective measures such as scaling out can be triggered in periods of saturation.

### SEGAS-00011.5: Network utilisation MUST be observable

Network utilisation by applications, services, systems or pods are to be monitored so that effective measures such as scaling out can be triggered in periods of saturation.

### SEGAS-00011.6: Historical infrastructure monitoring metrics MUST be retained for analysis

In order to allow for trend analysis and capacity planning, infrastructure monitoring metrics must be retained for a time period appropriate to the usage profile of the service.

## SEGAS-00012: Low code workflow naming

- **Page**: <https://engineering.homeoffice.gov.uk/standards/low-code-workflow-naming/>
- **Last updated**: 2023-11-15
- **Tags**: Low code, Software design

Ensuring clean and clear naming in low-code workflow tools helps provide structure and maintainability. This covers a variety of aspects from workflow and action names to scope blocks and error handling. This standard aims to provide generic rules that can be applied across all platforms, however due to the nature of low-code technology and tooling-specific limitations, there may be exceptional circumstances where they cannot be applied.

### SEGAS-00012.1: Naming conventions MUST be consistent

Naming conventions must be applied consistently across a service. Consistency helps ensure maintainability and avoids confusion where multiple conventions are used in the same environment.

### SEGAS-00012.2: Acronyms or uncommon abbreviations MUST be defined in a central or project glossary

Acronyms or abbreviations should only be used where it's not feasible or practical to use the full expansion. They should be defined in a either a central or project glossary accessible to all engineers on the service. Names with unknown acronyms or abbreviations can be meaningless and cause confusion for new engineers working on the service.

### SEGAS-00012.3: Workflow, action step and scope block names MUST be descriptive and convey the purpose or objective

Naming workflows according to their purpose or objective allows engineers to understand the functionality of each workflow at a high level, without having to study the individual steps contained within it. The more functionality a workflow contains, the higher level the name will have to be.

### SEGAS-00012.4: Workflow, action step and scope block names MUST begin with a verb to describe the function, followed by the subject of the verb

The naming of workflows, action steps and scope blocks to begin with a verb, followed by the subject of the verb, ensures clarity on what the component is doing. For example, 'Get case record'; 'Set variable to true'. This makes it easier to understand the purpose without looking at specific low-level logic.

### SEGAS-00012.5: Words in a workflow name MUST be separated by a space where possible

Separating words using spaces makes workflow names more readable. In instances where spaces are not permitted on a platform, dashes or underscores can be used as an alternative.

### SEGAS-00012.6: Scope blocks that are used for error handling MUST be prefixed with the word 'Try' or 'Catch'

Where a scope block is error handled, it should be prefixed with the word 'Try'. Where a scope block provides error handling, it should be prefixed with the word 'Catch'. This allows engineers to see easily, where error handling is applied within a workflow. Other naming standards should still be applied as normal.

## SEGAS-00013: Developer Testing

- **Page**: <https://engineering.homeoffice.gov.uk/standards/developer-testing/>
- **Last updated**: 2024-01-05
- **Tags**: Software design, Ways of working, Quality engineering
- **Related on the Home Office site**: [Write maintainable, reusable and evolutionary code](https://engineering.homeoffice.gov.uk/principles/write-maintainable-reusable-and-evolutionary-code/)

Testing code forms part of the core of developing code. Testing your changes is necessary to gain assurance that they can be deployed safely to production and that the service will still function as expected.

### SEGAS-00013.1: You MUST test early and often

Writing tests early and often in a software development process reduces the amount of time spent debugging. Good tests written early helps improve the overall assurance and design quality of your application.

Test Driven Development (TDD) is a valuable development approach that can help towards achieving this. This development approach encourages you to think ahead on how your requirements can be met by thinking on how your solution can be tested first at unit level. Once a test is written first albeit failing due to non-existing solution, you can implement your solution to pass the test, and then refactor. "Testing early and often" in this case leads to "refactoring early and often", which continuously improves the quality of your application code and design. This is more commonly referred to as the Red, Green, Refactor approach.

### SEGAS-00013.2: You MUST automate tests

Automating tests enables the tests to be run consistently and often. Automated tests can be run as part of a build pipeline, and block the pipeline if they fail. It also means code is tested often, making sure that everything is working as expected.

### SEGAS-00013.3: You MUST make tests repeatable

The ability to repeat the same tests gives confidence that if there is a failure, something has changed to affect that failure. The values that a test rely on shouldn't change based on environments, and tests such as unit tests should not depend on other external factors and dependencies (for example third party APIs) to run.

### SEGAS-00013.4: You MUST have a way of measuring the effectiveness of testing

You need to know whether your test effectiveness has changed over the course of your development and that you haven't had any regressions on your changes. Tracking this effectiveness over time helps to understand the landscape of your testing moving forward.

One way of doing this is through monitoring test coverage. Test coverage helps a team understand the amount of code that is tested within a codebase. Setting a minimum threshold (such as 80%) ensures that any new code is tested. Another example is mutation testing.

### SEGAS-00013.5: Tests MUST have a purpose and explicit result

Tests must indicate why they are failing, showing expected and actual responses and the name of the test.

An example is through making sure pipelines fail when tests fail, and you're able to see more information about why.

A test failing due to a regression often implies that a functionality has been added that contradict existing (and previous expectations), this should be reviewed to understand why this happened and what needs to be done to fix the regression issue. Although the area of concern may be unfamiliar, the information logged along with the test implementation should provide enough context to help with this review - in understanding what is being tested, what has gone wrong, and hence be able to reason about how the issue can be resolved.

### SEGAS-00013.6: You MUST think about the edge cases

Testing for all eventualities helps to write code that can handle errors and exceptions. This should include things like testing for illegal or no arguments, dependencies' edge cases (which can often be simulated through mocking dependencies as appropriate).

## SEGAS-00014: Service reliability

- **Page**: <https://engineering.homeoffice.gov.uk/standards/service-reliability/>
- **Last updated**: 2024-04-26
- **Tags**: Reliability, Infrastructure, SRE

Home Office systems should be able to withstand failures during various circumstances, both expected and unexpected, over a specified period, and in specified environments.

### SEGAS-00014.1: Service reliability MUST be observable relative to defined service level expectations

Reliability expectations should be clear and baselined so that service level objectives (SLOs) can be defined for measures that can keep Home Office services reliable.

### SEGAS-00014.2: Service MUST be tolerant to expected and unexpected failure of a data centre

In the event of an unexpected catastrophic event (flooding, fire, etc.) or an expected event (data centre maintenance), an entire data centre may be lost causing outages of services that are hosted in the affected data centre.

Although rare, services should consider the possibility and guard against such scenarios by spreading applications / services across multiple data centres (e.g. availability zones) either in active/active or active/passive configuration.

### SEGAS-00014.3: Service MUST be tolerant to expected and unexpected failure of physical or virtualised hardware as well as network

In the event of an unexpected event (hardware fault, withdrawal of virtualised hardware e.g. spot instances) or an expected event (maintenance activities) your service may suffer an outage.
Such scenario is more common and your service should guard against such scenarios by operating:

- from multiple data centres
- from multiple physical / virtualised nodes

### SEGAS-00014.4: Service MUST be tolerant to expected and unexpected failure of upstream services such as databases

In the event of an unexpected event (failure of an upstream application, database, etc.) or an expected event (upgrade, maintenance activities, etc.) your service may suffer an outage.
Your service should guard against such scenarios by:

- handling the failure gracefully
- attempting to reconnect
- attempting to retry within reasonable limits of your service

When retrying transactions, particularly when an upstream service was down, avoid flooding the upstream service(s) with requests thus potentially creating a DDoS style attack on the upstream service, potentially causing further upstream service outages. Furthermore, implement a backoff strategy if your transactions allow it.

### SEGAS-00014.5: Service MUST be sized appropriately for normal operations and MUST be able to automatically scale as appropriate based on metrics

The service must be sized appropriately in terms of system resources (CPU, memory, storage, etc.) for normal operating conditions preventing unnecessary resource wastage.

All components of a service can be scaled up or out (or down or in) based on some metric (such as CPU, memory, thread utilisation or some appropriate metric) so as to ensure continued successful operation of the service during expected and unexpected peak or off-peak operating periods.

Ideally, scaling should be based on some metric that is indicative of an application's performance (such as number of busy threads, queue depth) rather than system resources such as CPU and memory. Not scaling based on intelligent metrics could result in situations such as:

- your application has exhausted threads and cannot service any more requests, while CPU and memory utilisation is low
- a messaging queue has filled up, and there are not enough consumers to process messages

Basing scaling policies on system resources should be the fallback option, rather than the main criteria by which you scale.
Allowing for automatic scaling of a service not only enables a service to respond accordingly during peak or off-peak times, but is also a valuable cost saver.

**Services should be continuously reviewed.**

### SEGAS-00014.6: Service MUST be able to handle requests to protect the overall service

The service must be able to apply rate limiting rules to protect itself from being overwhelmed by external and internal clients, preventing such scenarios as DDoS style attacks either intentional or accidental.

Check that services respond accordingly during load and stress testing; usually services should respond with HTTP 503

### SEGAS-00014.7: Service MUST be able to tolerate expected load

Where required based off business requirements, the service can be load, soak or stressed tested to expected normal conditions as defined by the service volumetrics to:

- ensure the application can manage expected load
- identify and remediate performance bottlenecks
- understand trigger points for scaling policies

### SEGAS-00014.8: Service MUST be able to tolerate expected stress

The service must be stressed tested beyond normal load conditions (at least 200% of expected peak load), so as to:

- understand how the application behaves beyond normal conditions, and document any findings
- ensure scaling policies behave as expected, and that normal service can be expected from unexpected load conditions
- identify and remediate performance bottlenecks in the service and upstream / downstream systems and services

This is particularly important as there will be hidden limits that affect scaling capacity, such as limits on upstream systems, cloud accounts, or network throughput on appliances connecting to 3rd parties/POISE.

### SEGAS-00014.9: Service MUST be soak tested

The service must be soak tested to ensure normal operating conditions over time, from low, normal to high load situations, so as to:

- understand how the service behaves over a period of time, and that garbage collection effectively prevents memory and CPU leaks over time
- understand how the service recovers from high load situations and ensure it relinquishes unused resource back to the underlying infrastructure

## SEGAS-00015: Designing and Maintaining an API

- **Page**: <https://engineering.homeoffice.gov.uk/standards/designing-and-maintaining-an-api/>
- **Last updated**: 2024-10-14
- **Tags**: Software design, API Design
- **Related on the Home Office site**: [Minimal documentation set for a product](https://engineering.homeoffice.gov.uk/standards/minimal-documentation-set-for-a-product/); [How to document APIs](https://www.gov.uk/guidance/how-to-document-apis); [Writing API Reference Documentation](https://www.gov.uk/guidance/writing-api-reference-documentation); [Documenting an API](https://engineering.homeoffice.gov.uk/standards/documenting-an-api/)

When designing an API aspects such as naming and versioning will help with not only the maintenance of the API, but also help the consumers of your API.

### SEGAS-00015.1: You MUST include a form of versioning to your API

It is good practice to maintain and keep a good versioning of your API where appropriate, when using versioning it is recommended we follow the [semver standards](https://semver.org).

There are a few [different ways of versioning](https://www.xmatters.com/blog/blog-four-rest-api-versioning-strategies) an API, via the URI path, query parameters or headers. You will also need to decide a versioning strategy, whether that be per endpoint or for the whole API.

You should also consider how a version should be deprecated and communicate this to any consumers.

### SEGAS-00015.2: You MUST return appropriate status codes from each endpoint

Your API endpoints must return the relevant status code for each endpoint, for example a 403 if a user doesn't have access.

It's important that the correct status codes are used as these are recognisable codes and can make it easier to debug for any consumers.

The Mozilla Foundation has a [definitive list of status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status), and what they mean and do.

### SEGAS-00015.3: You MUST use appropriate nouns for resource names

Using appropriate nouns for resource names rather than actions, because nouns describe the data, and can be used hierarchically to allow a consumer to navigate an API more easily. An example may be to use /devices to list all devices and /devices/:id to list the attributes of a particular device.

Although this advice is given on the [RESTful resource naming page](https://restfulapi.net/resource-naming/) it details a recommended approach to help regardless of the type of API (RESTful, GraphQL etc.).

### SEGAS-00015.4: You MUST include some way to observe your API

When maintaining an API we must have a way to make sure that is in good health and there is a way to trace activity.

Application logs that are sent to an aggregation service are recommended for this. Review [the securing application logging pattern](https://engineering.homeoffice.gov.uk/patterns/securing-application-logging/) if your requests or responses could contain sensitive information.

Metrics are also a good way to understand the current state of your API, as developers will be able to track and observe in real time any issues or downtime via alerts that can be set up.

There's some useful info on the [GOV.UK GDS guidance](https://www.gov.uk/guidance/gds-api-technical-and-data-standards#operate-your-api).

### SEGAS-00015.5: You MUST apply security best practices

Considering security will help keep your API secure and up to date, things like updating dependencies, IT health checks and considering what happens to user data will help here. The [security principles and standards](https://engineering.homeoffice.gov.uk/tags/security/) should help you to understand more of what is required.

### SEGAS-00015.6: You MUST validate inputs

Input validation is the process of verifying data entered into the API by other systems or users. The aim is to prevent invalid, malicious or malformed inputs. This increases the security of your API if you check for exploits such as [cross-site scripting (XSS)](https://owasp.org/www-community/attacks/xss/) and [injection attacks](https://owasp.org/www-community/Injection_Theory) among others.

Making sure database queries are also secure from malicious actors by using parameterised queries is also important to make your API secure.

### SEGAS-00015.7: You MUST consider authentication and authorisation

Authentication and authorisation are really important for API, this can mean restricting certain tasks or functions to a limited number of users. A user should have the least privilege possible. Role Based Access Control (RBAC) is an example of how to implement this.

### SEGAS-00015.8: You MUST test your API

You should test your API, there's more information on the developer testing standard.

This helps keep code to a high quality and helps gain assurance that your API is working correctly and can be deployed safely to production.

Using integration tests, checking errors and status codes can help maintain quality within your API and build confidence that all is working as expected.

Load testing is also important to make sure your API handles the projected number of users that your API will handle.

### SEGAS-00015.9: You MUST consider scalability of your API

Knowing how your API scales helps to make sure your API is resilient and can handle peaks of traffic.

A stateless API means that the client is responsible for providing information about authentication etc. In turn, this means an application can then scale easily horizontally, as it doesn't matter which instance a client connects to.

Using techniques such as asynchronous code, multithreading or an event driven approach can help scale an API.

### SEGAS-00015.10: You MUST use an API Specification

Using an API Specification will help define your API endpoints and is widely supported by a large community.

An example is using [OpenAPI (previously Swagger)](https://www.openapis.org/) to help build, maintain and document your API.

## SEGAS-00016: Documenting an API

- **Page**: <https://engineering.homeoffice.gov.uk/standards/documenting-an-api/>
- **Last updated**: 2025-03-21
- **Tags**: Software design, API Design
- **Related on the Home Office site**: [Minimal documentation set for a product](https://engineering.homeoffice.gov.uk/standards/minimal-documentation-set-for-a-product/); [How to document APIs](https://www.gov.uk/guidance/how-to-document-apis); [Writing API Reference Documentation](https://www.gov.uk/guidance/writing-api-reference-documentation); [Designing and Maintaining an API](https://engineering.homeoffice.gov.uk/standards/designing-and-maintaining-an-api/)

Documenting an API is an important part of the software design lifecycle. It helps consumers of your API, the wider community and even your own team understand the purpose of endpoints, what and how they work, inputs and outputs, what the requirements are to access it etc.

### SEGAS-00016.1: You MUST include your API on the relevant registers if your API is public

Listing our APIs contributes to the government community as well as other organisations and wider industry. Listing our APIs here will also help inter-departmental data exchanges, as well as sharing best practice in API development.

Public API's must be on the [UK public sector API Catalogue](https://www.api.gov.uk/ho/#home-office).

### SEGAS-00016.2: You MUST have documentation on requests and responses of all endpoints

Documenting the requests and responses of endpoints makes it easy for consumers to understand what is required and how to use the given responses from an endpoint.

It should include all of the following that apply to a request:

- Request method
- URI query parameters
- Request headers
- Requirements for the request body

For each possible response, including error responses, you should document the following:

- Response status code
- Response headers
- The format of the response body

This can be achieved for a RESTful API by using [OpenAPI (Swagger v3)](https://www.openapis.org/what-is-openapi).

### SEGAS-00016.3: You MUST provide specific feedback in error responses

It's important that response is clear and gives a brief overview of what has happened when called an endpoint. For example. Access Denied or Not Found. Your documentation should also state what each status code represents.

This can make it easier to debug for any consumers.

A response should not include any information about the technologies used or any internal information for example internal server addresses etc.

### SEGAS-00016.4: You MUST document how to connect to your API

You must have documentation in place explaining how you onboard users to your API, if your API requires authorisation or authentication, you must document how to gain access to the API.

If you have multiple versions of your API you need document each supported version.

### SEGAS-00016.5: You MUST document how to raise an issue with your API if your API has external consumers

It's important to document how to raise an issue with your API, this not only helps your consumers with debugging or raising concerns, but enables a feedback loop with your users.

### SEGAS-00016.6: You MUST document information on rate limits

Rate limiting is important to secure your API and consumers may want to query your API often, so documenting the rate limits helps consumers build their software around these limits. These limits may not be set by your application, but instead your WAF etc. but understanding limits help consumers when querying your API.

### SEGAS-00016.7: You MUST document different versions of your API

Documentation is important, especially if you have downstream consumers of your API. This documentation should include a list of changes between versions and ways to migrate to the next version.

If releasing a version with depreciated properties or breaking changes, this should be clearly documented and, if possible include any updated endpoints/parameters etc.

## SEGAS-00017: Test pyramid

- **Page**: <https://engineering.homeoffice.gov.uk/standards/test-pyramid/>
- **Last updated**: 2025-10-31
- **Tags**: Quality engineering

![A diagram of a test pyramid showing bands getting wider from top to bottom: E2E testing, entegration testing, component integration testing,component testing, contract testing, and unit testing](https://engineering.homeoffice.gov.uk/assets/images/test-pyramid.png)

### SEGAS-00017.1: You MUST prioritise early testing

Contract Tests (Lower Order Test):  The base of the pyramid is the widest, representing unit and contract tests.  These are low-level tests that verify the smallest testable parts of an application (units or components) in isolation. They must be fast to write / automate, execute, and provide quick feedback to developers, making them crucial for early bug detection.  A strong base of early testing is essential for a robust and maintainable codebase.

### SEGAS-00017.2: You MUST validate the integration of your components

Component, Component Integration Tests (Middle Order Test): The middle layer consists of component (in isolation) and component integration tests. These tests verify the interactions between different units or components of the system. They ensure that these integrated parts work together correctly. Integration tests are more complex than unit tests but still relatively fast to write and automate and should provide valuable insights into how different parts of the system behave together. Use frameworks and tools that simplify the creation and automation of integration tests, ensuring they remain fast to execute without sacrificing effectiveness.

### SEGAS-00017.3: You MUST automate where practical to do so

Quality Engineers should adopt "shift left" and prioritise automation as early as possible (at the bottom of the Pyramid) to significantly enhance efficiency and speed, improve test coverage and consistency by eliminating human error and ensuring thorough validation. This will increase software reliability and stability through objective and repeatable validation; facilitate early bug detection via shift-left testing; and enable data-driven decision-making.

### SEGAS-00017.4: You MUST avoid large numbers of end-to-end tests

The top of the pyramid is the smallest, representing end-to-end (E2E) tests. These tests validate the entire application flow, simulating real-world user scenarios and verifying that all components work together seamlessly from start to finish. E2E tests are the most complex, fragile (and therefore difficult to automate) and time-consuming to write and execute. Automate E2E tests strategically for only critical user flows and high-risk areas where full system validation is essential, while limiting the scope to a small number of critical scenarios rather than all possible flows to reduce complexity and maintenance costs.

### SEGAS-00017.5: You MUST capture metrics to provide evidence of the efficiency of your tests

Capturing metrics is crucial for evaluating the effectiveness of your tests, especially when considering the test pyramid, which emphasises a large number of unit tests at the base, fewer integration tests in the middle, and even fewer end-to-end tests at the top. These metrics help identify gaps, measure performance, ensure reliability, and optimise resources, ultimately maintaining a balanced and effective test strategy that ensures robust and reliable software. Although not exhaustive - the following should be captured at a minimum across the pyramid:

- defect density
- test execution time
- percentage of unreliable tests
- defect leakage across levels
- automation coverage

## SEGAS-00018: Collect DORA metrics

- **Page**: <https://engineering.homeoffice.gov.uk/standards/collect-dora-metrics/>
- **Last updated**: 2025-11-14
- **Tags**: Build, release and deploy, Infrastructure
- **Related on the Home Office site**: [DORA’s software delivery metrics: the four keys](https://dora.dev/guides/dora-metrics-four-keys/)

Collecting metrics is an important part of any project, metrics can be the first line in seeing any issues and help with reporting of a project's health. DORA (DevOps research and assessment team, part of Google Cloud) metrics have 4 key aspects to them. Change lead time, Deployment frequency, change fail percentage, failed deployment recovery time. The DORA site has a [guide on the DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/).

### SEGAS-00018.1: You MUST collect these metrics

The 4 metrics that must be collected are as follows:

- **Change lead time** - measuring the time it takes for a code commit or change to be successfully deployed to production.
- **Deployment frequency** - measuring how often application changes are deployed to production.
- **Change fail percentage** - measuring the percentage of deployments that cause failures in production, requiring hotfixes or rollbacks.
- **Failed deployment recovery time** - measuring the time it takes to recover from a failed deployment.

To begin to understand the strengths and pitfalls of a project we must collect these metrics first.

### SEGAS-00018.2: You MUST continuously monitor these metrics over time

When we collect the DORA metrics we must have consistent references to check against over time and therefore we must have a procedure in place to constantly capture the metrics.

This is done for the purpose of improving our deployment pipelines and these metrics help us understand the performance impact on the project they are relevant to.

We must then make these metrics accessible to whoever is appropriate to view them.

### SEGAS-00018.3: You MUST understand what these metrics mean for your team

The DORA metrics come from research that indicates that these metrics correllate with team performance. To utilise these well in your own team you need to understand what is contributing negatively or positively to these metrics in context.

For example, if your deployment frequency is low, can you split large features into smaller deployable changes using feature flags? Adopting a principle like "[Deploy Little and Often](https://engineering.homeoffice.gov.uk/principles/deploy-little-and-often/)", are you also keeping your dependencies up to date?

It's ok if some of these metrics are lower than average for your team, as long as you understand why, and you can show that they are not an indication of a performance issue.

### SEGAS-00018.4: You MUST have an action plan/procedure to improve metrics when they drop

While you will be monitoring these metrics, if they do drop to a level of concern, you must be able to react and make the appropriate changes to get back on track.

This can be as simple as flagging an issue and raising the appropriate ticket with the appropriate team to remedy the situation.

An example of this could be that your most recent deployment time has spiked, is there a reason for that? Have there been fundamental structure changes which means all your builds are expected to take slightly longer? Has there been downtime in your deployment pipelines? An action plan would cover this and set out a path to fix the situation.

## SEGAS-00020: Use AI

- **Page**: <https://engineering.homeoffice.gov.uk/standards/use-ai/>
- **Last updated**: 2026-03-20
- **Tags**: Generative AI, Artificial intelligence (AI), Secure development, Ways of working, Developed with assistance from Copilot

Teams should use AI where it improves developer productivity, code quality, accessibility, or service outcomes. AI can be used to support good engineering practices, such as writing documentation, increasing test coverage, refactoring legacy code, and addressing defects.

### SEGAS-00020.1: AI‑assisted outputs MUST be reviewed and approved by a human before reaching production

Teams must ensure any AI-assisted code or outputs are reviewed and approved by suitably qualified and experienced people. This must happen before code reaches production. Usually this would be done through a code review and testing.

Teams will retain full accountability for all AI‑assisted code and outputs. AI tools cannot replace human judgement, understanding, ownership, or responsibility for decisions, designs, or changes made to systems.

Teams need to be confident that they understand what they are running and can assert its security and maintainability.

### SEGAS-00020.2: AI‑assisted changes MUST be traceable through engineering processes

AI‑assisted changes must be marked as such, made visible, and be auditable through standard engineering practices (e.g. commits, pull requests, reviews). Teams should be able to demonstrate how AI‑generated outputs were reviewed, validated, and approved through existing processes.

An example of how this could be done:

In a commit message using a marker such as:

```
Add input validation for email field [AI-assisted]
```

And in a pull request description this states:

```
Parts of this change were generated with the assistance of an AI coding tool and have been reviewed and amended by the author.
```

### SEGAS-00020.3: You MUST test your code

All AI‑assisted changes must be tested in line with existing engineering standards such as the [Developer Testing standard](https://engineering.homeoffice.gov.uk/standards/developer-testing/) and the [QAT principles](https://engineering.homeoffice.gov.uk/principles/quality-assurance-and-testing/) before being merged or deployed. This ensures that AI‑generated code behaves as expected, does not introduce defects or regressions, and continues to meet quality, security and reliability expectations.

### SEGAS-00020.4: You MUST follow the guardrails

You must follow all approved organisational and technical guardrails when using AI tools. Guardrails exist to ensure AI is used safely, securely and responsibly, and to prevent outcomes such as data leakage, insecure code, biased or inappropriate outputs, or erosion of established engineering standards.

AI‑assisted work must comply with Home Office security policies, engineering standards, legal and ethical obligations, and any service or programme‑specific controls that apply. Where guardrails restrict or prohibit certain uses of AI, teams mustn’t bypass or weaken those controls or attempt to do so.

### SEGAS-00020.5: You MUST plan for the worst

You must plan for worst‑case outcomes when using AI tools. This includes assuming that AI‑generated outputs may be incorrect, insecure, biased, misleading, or inappropriate, and that failures may not be obvious at the point they are introduced.

Designs and delivery approaches should account for the impact of AI‑related failures, including how issues will be detected, mitigated, and recovered from. AI use shouldn’t create single points of failure, remove meaningful human oversight, or reduce the ability to respond effectively to defects, security incidents, or misuse.

### SEGAS-00020.6: You MUST ensure that sensitive, personal, classified, or otherwise restricted data is not exposed to AI tools unless explicitly approved

You must ensure that AI tools are used in accordance with Home Office data handling, security, and information assurance policies. Sensitive or restricted information must not be shared with AI tools unless explicit approval has been granted through appropriate governance and assurance processes.

### SEGAS-00020.7: AI‑assisted code MUST meet the same security expectations as human‑written code

All AI‑assisted code must be subject to the same security standards, reviews, and controls as code written without AI assistance. The use of AI shouldn’t reduce the level of security scrutiny applied to any change.

### SEGAS-00020.8: You MUST understand and manage the risks of AI‑introduced dependencies, libraries, or code patterns

You must assess and manage risks introduced by AI‑suggested dependencies, libraries, or implementation patterns in line with the [Managing the security of software dependencies](https://engineering.homeoffice.gov.uk/standards/managing-security-software-dependencies/) standard. This includes considering security vulnerabilities, licensing, maintainability, and alignment with existing architectural and engineering standards.

### SEGAS-00020.9: AI usage MUST evolve in line with updated guidance, standards, and organisational guardrails

Teams must regularly review and adapt their use of AI as guidance, standards, risks, and organisational guardrails change. AI usage should not remain static where expectations or controls have been updated.

### SEGAS-00020.10: You MUST only use approved tools

Teams must only use AI tools that are explicitly approved on the Technology Register by the organisation and configured in line with published guidance. Unapproved AI tools are not to be used for software development activities.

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
