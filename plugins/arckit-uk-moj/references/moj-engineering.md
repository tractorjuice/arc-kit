# Ministry of Justice: Engineering Standards

<!-- markdownlint-disable MD004 MD010 MD024 MD026 MD036 MD040 MD049 -->

The pages a repository is checked against: the Justice Digital software engineering standards and front end engineering standards; versioning, ownership and updates; licensing; naming; and the Developer Portal's Dependabot and accessibility guidelines. Each page is copied whole.

- **Source**: MoJ technical guidance, built from <https://github.com/ministryofjustice/technical-guidance> at commit `14442f39d` (full SHA `14442f39dce4f66e4942559efdc52ad11dcc5f23`, 2026-10-30).
- **Source**: MoJ Developer Portal, built from <https://github.com/ministryofjustice/ministry-of-justice-developer-portal> at commit `549d2c0f4` (full SHA `549d2c0f42e7af0ece4248696bacfd92800c483a`, 2026-11-10).
- **Built by**: `scripts/uk-moj/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: MIT, Crown Copyright (Ministry of Justice). The notice is at the end of this file.
- **Not an MoJ document**: ArcKit's community Ministry of Justice overlay copies this text; the Ministry of Justice did not make, check or endorse the overlay.
- **Identifiers**: the item numbers are ArcKit's, in page order: `MOJ-SWE` software engineering standards, `MOJ-FEE` front end engineering standards, `MOJ-VOU` versioning, ownership and updates, `MOJ-LIC` licensing, `MOJ-NAME` naming, `MOJ-DEP` Dependabot and `MOJ-A11Y` accessibility. The MoJ numbers none of them. A heading with no number (an introduction, the MoJ's own resources, advice on how a team works together) is copied but not assessed. The software engineering standards' guiding principles are `MOJ-ENG-01` to `MOJ-ENG-05` in `moj-principles.md`.

## Index

| ID | Item | Page |
|---|---|---|
| MOJ-SWE-01 | General | Justice Digital software engineering standards |
| MOJ-SWE-02 | Version control | Justice Digital software engineering standards |
| MOJ-SWE-03 | Branching | Justice Digital software engineering standards |
| MOJ-SWE-04 | Commit messages | Justice Digital software engineering standards |
| MOJ-SWE-05 | Commit reviews | Justice Digital software engineering standards |
| MOJ-SWE-06 | Design standards | Justice Digital software engineering standards |
| MOJ-SWE-07 | Testing standards | Justice Digital software engineering standards |
| MOJ-SWE-08 | Security standards | Justice Digital software engineering standards |
| MOJ-SWE-09 | Deployment & CI/CD | Justice Digital software engineering standards |
| MOJ-SWE-10 | Compliance and governance | Justice Digital software engineering standards |
| MOJ-SWE-11 | Change management | Justice Digital software engineering standards |
| MOJ-FEE-01 | Technology stack | Justice Digital Front End Engineering Standards |
| MOJ-FEE-02 | Coding standards (HTML, CSS) | Justice Digital Front End Engineering Standards |
| MOJ-FEE-03 | HTML | Justice Digital Front End Engineering Standards |
| MOJ-FEE-04 | CSS/SCSS | Justice Digital Front End Engineering Standards |
| MOJ-FEE-05 | JavaScript/TypeScript | Justice Digital Front End Engineering Standards |
| MOJ-FEE-06 | Error handling and user feedback | Justice Digital Front End Engineering Standards |
| MOJ-FEE-07 | Accessibility guidelines | Justice Digital Front End Engineering Standards |
| MOJ-FEE-08 | Performance Optimisation | Justice Digital Front End Engineering Standards |
| MOJ-FEE-09 | Responsive Design | Justice Digital Front End Engineering Standards |
| MOJ-FEE-10 | Testing | Justice Digital Front End Engineering Standards |
| MOJ-FEE-11 | Security considerations | Justice Digital Front End Engineering Standards |
| MOJ-FEE-12 | Make it easy to change code for copy and translation | Justice Digital Front End Engineering Standards |
| MOJ-FEE-13 | Support as many browsers as possible | Justice Digital Front End Engineering Standards |
| MOJ-FEE-14 | Use responsive design | Justice Digital Front End Engineering Standards |
| MOJ-FEE-15 | Use progressive enhancement | Justice Digital Front End Engineering Standards |
| MOJ-FEE-16 | Be conservative in your choice of technology | Justice Digital Front End Engineering Standards |
| MOJ-FEE-17 | Be aware of single page apps | Justice Digital Front End Engineering Standards |
| MOJ-FEE-18 | Write unit tests | Justice Digital Front End Engineering Standards |
| MOJ-FEE-19 | Write functional tests | Justice Digital Front End Engineering Standards |
| MOJ-FEE-20 | Implement SEO and semantic markup | Justice Digital Front End Engineering Standards |
| MOJ-FEE-21 | Version control and CI/CD | Justice Digital Front End Engineering Standards |
| MOJ-FEE-22 | Documentation | Justice Digital Front End Engineering Standards |
| MOJ-VOU-01 | Versioning | Versioning, ownership, updates |
| MOJ-VOU-02 | Ownership | Versioning, ownership, updates |
| MOJ-VOU-03 | Updates | Versioning, ownership, updates |
| MOJ-VOU-04 | GitHub Actions | Versioning, ownership, updates |
| MOJ-LIC-01 | Each repository should include a licence file | Licensing software or code |
| MOJ-LIC-02 | Use the correct copyright notice | Licensing software or code |
| MOJ-LIC-03 | Reusing or incorporating others' work | Licensing software or code |
| MOJ-NAME-01 | Principles | Naming things |
| MOJ-DEP-01 | Ensure a basic `.github/dependabot.yml` exists your repository (inherited from your template or new file). | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-02 | Configure entries for all relevant package ecosystems | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-03 | Enable Dependabot security updates in repository settings | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-04 | Set appropriate cooldown values (use the recommended defaults mentioned below) | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-05 | Add labels and reviewers to ensure PRs are visible to the right people | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-06 | Establish a team process for triaging and merging Dependabot PRs | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-07 | Consider grouping strategies to reduce PR noise | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-08 | **All teams** should enable Dependabot on their repositories | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-09 | **Repository maintainers** are responsible for triaging and merging Dependabot PRs in a timely manner | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-10 | **Security updates** should be addressed within **48 hours** where possible | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-11 | **Version updates** should be reviewed at least **weekly** | Dependabot Configuration and Usage Guidelines |
| MOJ-DEP-12 | Teams should assign a **rota or DRI (Directly Responsible Individual)** for Dependabot PR management to prevent a backlog | Dependabot Configuration and Usage Guidelines |
| MOJ-A11Y-01 | Test with automated tools - use axe, WAVE, or Lighthouse. These catch around 30% of issues. | Accessibility requirements |
| MOJ-A11Y-02 | Test manually - keyboard navigation, screen reader testing (NVDA, VoiceOver), zoom to 400%. | Accessibility requirements |
| MOJ-A11Y-03 | Test with users - include disabled users in your research. | Accessibility requirements |
| MOJ-A11Y-04 | Publish an accessibility statement - required by law. Use the GOV.UK template. | Accessibility requirements |

## Justice Digital software engineering standards

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/justice-digital-software-engineering-standards>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/justice-digital-software-engineering-standards.html.md.erb>
- **Last reviewed**: 2026-03-11
- **Review every**: 6 months

### Introduction

#### Purpose

This document defines standards and best practices for software engineering in Justice Digital. It provides teams with methods, processes and approaches to software engineering.

The objective of the document is to facilitate consistency, quality and sustainability across projects.

#### Scope

Applies to all development teams, covering coding, design, testing, security and deployment practices.

#### Benefits

- improved code quality and readability
- easier maintenance and scalability
- enhanced security and compliance
- streamlined collaboration across teams
- reduced technical debt
- facilitates onboarding new developers

### Guiding principles

**Consistency** - uniform practices across projects using standardised frameworks, libraries and coding styles

**Readability** - code should be self-explanatory

**Sustainability** - design for future changes

**Security** - protect data systems from vulnerabilities and apply secure coding from the start

**Performance** - optimize for efficiency without sacrificing clarity

### Coding standards

#### MOJ-SWE-01: General

- follow language-specific style guides (e.g., PEP8 for Python, Google Java style guide)
- use meaningful names for variables, classes and methods
- maximum line length 120 characters
- avoid hard-coded values; use configuration files or constants
- use camelCase for variables and PascalCase for classes
- comment only where necessary (preference for self explanatory code)

#### MOJ-SWE-02: Version control

GitHub should be used for all projects.

##### MOJ-SWE-03: Branching

- **main** for production-ready code
- develop for integration
- create feature branches with the syntax feature **/featureName**

##### MOJ-SWE-04: Commit messages

- use imperative mood (example - **add logging for API calls**)
- include issue/ticket reference (if applicable)
- format: type(scope): description (example - **feat(auth): add JWT authentication**)
- include ticket/issue reference (if applicable)

##### MOJ-SWE-05: Commit reviews

**Mandatory** before merging to main. Use tools like GitHub Pull Requests or Azure DevOps.

**Checklist**:

- code readability
- test coverage
- security considerations

### MOJ-SWE-06: Design standards

Apply **SOLID principles** for object-oriented design.

- single responsibility
- open/closed
- Liskov Substitution Principle (**LSP**)
- interface segregation
- dependency inversion

Use **design patterns** where appropriate, such as Factory, Observer.

- document architecture using UML diagrams for complex systems

APIs should include clear specifications and versioning.

- RESTful design
- use OpenAPI/Swagger for documentation
- version APIs (e.g., /v1/users)
- document architecture using UML diagrams for complex systems

### MOJ-SWE-07: Testing standards

- confirm unit test coverage requirements for critical modules with technical lead
- use automated testing frameworks (for example JUnit, PyTest)
- integration tests for all major workflows, validate interactions between components
- code reviews for tests, ensure meaningful test cases and assertions
- code reviews mandatory before merging to main

### MOJ-SWE-08: Security standards

- validate all relevant inputs (server side and client side) to prevent injection attacks
- parameterised queries to prevent SQL injections
- encrypt sensitive data at rest and in transit (AES 256 for storage, TLS for transmission)
- implement secure authentication, such as OAuth 2.0, JWT
- regularly update dependencies to patch vulnerabilities
- regular vulnerability scans using tools like OWASP or SonarQube

### MOJ-SWE-09: Deployment & CI/CD

- use automated builds and tests on every commit
- CI/CD pipelines – Azure DevOps, GitHub actions
- CI with automated tests on every commit
- CD for staging environments
- maintain environment-specific configuration files securely
- deploy to staging before production
- maintain environment specific configuration securely (Azure Key Vault)

### MOJ-SWE-10: Compliance and governance

- apply GDPR for data privacy
- follow ISO/IEC 27001 for information security
- maintain audit logs for critical operations
- regular internal audits and code quality checks

### Tools and resources

**IDE**: Visual Studio Code, IntelliJ IDEA

**Linters**: ESLint, Pylint

**Static Analysis**: SonarQube

**Documentation**: Confluence, Markdown in repositories

**Project management**: JIRA

### MOJ-SWE-11: Change management

- proposed changes reviewed by project manager (in the first instance)
- document versioning using semantic versioning - begin with v1.0.0
- publish updates in internal knowledge base

## Justice Digital Front End Engineering Standards

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/justice-digital-front-end-engineering-standards>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/justice-digital-front-end-engineering-standards.html.md.erb>
- **Last reviewed**: 2026-03-02
- **Review every**: 6 months

### Introduction

#### Purpose

This document defines the standards and best practices for front end software engineering within Justice Digital.

The framework aims to provide teams with methods, processes and approaches to software engineering and facilitate consistency, quality and maintainability across projects.

#### Scope

All front-end projects (web apps, SPAs, mobile web).

#### Benefits

- improved code quality and readability
- easier maintenance and scalability
- enhanced security and compliance
- streamlined collaboration across teams
- reduced technical debt
- facilitates onboarding new developers

### MOJ-FEE-01: Technology stack

- approved frameworks/libraries: React, Angular, Vue
- CSS methodologies: BEM, CSS Modules, Tailwind
- state management: Redux, Zustand
- build tools: Webpack, Vite
- recommended IDE extensions
- ccode formatting tools
- performance monitoring tools (Lighthouse)

### MOJ-FEE-02: Coding standards (HTML, CSS)

Proper HTML and CSS practices ensure maintainable and accessible interfaces.

Key guidelines

- use semantic HTML tags for better SEO and accessibility
- keep CSS modular and organised using methodologies like BEM
- avoid inline styles; use external stylesheets or CSS-in-JS
- minimise use of important and maintain specificity hierarchy

#### MOJ-FEE-03: HTML

- use semantic tags for structure
- include accessibility attributes (ARIA roles)

```html
<header>
<nav aria-label='Main Navigation'> 
<ul>
<li><a href='/home'>Home</a></li> 
</ul>
</nav>
</header>
```

#### MOJ-FEE-04: CSS/SCSS

- follow BEM naming convention
- avoid inline styles

```css
.button--primary {
   background-color: #007bff;
   color: #fff;
}
```

#### MOJ-FEE-05: JavaScript/TypeScript

JavaScript is critical for interactivity.

Best practices

- follow ES6+ syntax and features for cleaner code
- use linters like ESLint to enforce coding standards
- avoid global variables; use modules or closures
- use ES6+ features
- enforce strict typing with TypeScript

```javascript
const greet = (name: string): string => {
   return `Hello, ${name}`;
};
```

### MOJ-FEE-06: Error handling and user feedback

Accessibility expectations for error handling and user feedback should be defined using the latest [Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/) (**WCAG**).

The [GOV.UK Design System](https://design-system.service.gov.uk/) gives detailed examples of error states which can be applied to all coding languages.

MOJ services must meet these expectations across all technology stacks.

### Government service manual

An important set of recommendations to follow is the [Government Service Manual](https://www.gov.uk/service-manual). The service you’re designing will be assessed against it three times before going live. It also covers the broad principles and is generally right.

### MOJ-FEE-07: Accessibility guidelines

Accessibility ensures inclusivity for all users.

[Public Sector Bodies Accessibility Regulations](https://www.gov.uk/guidance/accessibility-requirements-for-public-sector-websites-and-apps) make it a legal requirement to ensure our digital services meet level AA of the
[Web Content Accessibility Guidelines (**WCAG**)](https://www.w3.org/TR/WCAG22/).

Designing and developing as you go is preferable to waiting until the end of development to think about and test for accessibility.

Key practices

- follow the latest WCAG (2.2) standards for colour contrast and text size
- provide alt text for images and ARIA roles for dynamic elements
- ensure keyboard navigation and focus management
- test with screen readers and accessibility tools

Use the [GOV.UK Design System](https://design-system.service.gov.uk/) components as much as possible. These have all been carefully built and tested to maximise accessibility requirements.

Use automated accessibility testing tools. These tools can help you catch 20-30% of accessibility issues early. The rest will require manual testing. Links to popular options are provided in **Further resources** at the end of this section.

Other items to consider

- ensure all your colours provide good contrast
- provide a descriptive page title on each page
- use logical heading structures
- write meaningful link texts
- ensure images have appropriate alt text
- ensure access all parts of your service just using the keyboard alone
- ensure the site accommodates browser zooming up to 400% (without any loss of content or functionality)

Further details on these points can be found in the [digital accessibility guidance](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/Digital-Accessibility.aspx) page.

During the test phase, consider the following points

- test the service using assistive technologies built into your computer
- test with a screen reader to check for issues that might affect other assistive technologies

When you start screen reader testing, use these desktop screen reader pages for reference.

[Desktop Screen Readers Survival Guide - Basic Keyboard Shortcuts](https://dequeuniversity.com/screenreaders/survival-guide)
[Desktop Screen Readers Forms Guide](https://dequeuniversity.com/screenreaders/forms-guide)

#### MOJ digital accessibility team

The MoJ has an in-house [Digital Accessibility team](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/digital-accessibility-team-what-we-do.aspx?csf=1&web=1&e=gBFvQA) that can support you with your accessibility requirements in these areas

- [consultancy](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/accessibility-consultancy-service.aspx?csf=1&web=1&e=ddI9hd)
- [training courses](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/accessibility-training-courses.aspx?csf=1&web=1&e=NUjm99&CID=47af2268-1bf0-4f2b-8d63-85790c5fa4a1)
- [training recordings](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/accessibility-training-webinar-recordings.aspx?csf=1&web=1&e=IbZtVr&CID=d545d24c-b836-44de-baa6-b5d73ab70694)
- [accessibility champions network](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/accessibility-champions-network.aspx)

They can also help you arrange a full [accessibility audit](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/Get-an-accessibility-audit.aspx) using our approved external supplier. You will normally need to pay for an external audit.

#### Further resources

[WCAG - What you need to know](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/what-you-need-to-know-about-the-web-content-accessibility-guidelines.aspx)

[What projects and service teams need to do about accessibility](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/what-projects-service-teams-do-about-accessibility.aspx?csf=1&web=1&e=fYSxdN&CID=b286ca85-63a3-4322-8357-6bbe13171593)

[How to test for accessibility](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/how-to-test-for-accessibilty.aspx?csf=1&web=1&e=Jvscyw&CID=b1c2ab92-e90f-4943-bf91-d781a7a961d2)

[Write an accessibility statement](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/write-accessibility-statement.aspx?csf=1&web=1&e=CVSpHD&CID=8892da3f-9cbb-45b5-a26f-3ad82ff3a562)

[Axe accessibility testing tool](https://www.deque.com/axe/)

[Pa11y accessibility testing tool](https://pa11y.org/)

[Accessibility Insights accessibility testing tool](https://accessibilityinsights.io/)

[WAVE accessibility testing tool](https://wave.webaim.org/)

### MOJ-FEE-08: Performance Optimisation

Optimising performance improves user experience.

Best practices

- minimise and bundle CSS and JavaScript files
- use lazy loading for images and components
- implement caching strategies and use CDNs
- optimise images and use modern formats such as WebP
- minimise DOM reflows
- implement lazy loading for images and components
- use code splitting and tree shaking

### MOJ-FEE-09: Responsive Design

Responsive design ensures compatibility across devices.

Guidelines

- use fluid grids and flexible layouts
- apply media queries for different screen sizes
- test on multiple devices and browsers
- consider mobile first design approach

### MOJ-FEE-10: Testing

Testing ensures reliability and quality.

Best practices

- write unit tests for components using frameworks like Jest
- perform end-to-end tests with tools like Cypress
- use automated testing in CI/CD pipelines
- conduct usability testing for real-world scenario

### MOJ-FEE-11: Security considerations

Security is crucial for front-end applications.

- validate and sanitise user inputs to prevent XSS and CSRF attacks
- void exposing sensitive data in client-side code
- implement HTTPS and secure cookies
- regularly update dependencies to patch vulnerabilities
- validate user input
- secure API calls with HTTPS and authentication (see note on API secrets below)

**Important**: API Secrets use information like API keys, tokens, passwords, cryptographic keys, TLS certificates and IPsec credentials to secure API calls. You should **never** publish API secrets used for authentication in a repository.

### MOJ-FEE-12: Make it easy to change code for copy and translation

All the user-facing text in your application (including conditional content and error messages) should be in the same place in the code, typically in templates. This makes it easier for a content designer to check and modify the application’s copy.

Make sure your service is easy to translate into another language.

### MOJ-FEE-13: Support as many browsers as possible

Your site is expected to work on all the browsers listed in the service manual [verified browsers](https://www.gov.uk/service-manual/technology/designing-for-different-browsers-and-devices) page. Try to include as many browsers as possible on top of that list.

A browser with 0.1% market share accounts for 50,000 visitors a month on GOV.UK. Avoid [browser sniffing](https://www.sitepoint.com/why-browser-sniffing-stinks/) and use feature detection instead. That will also result in your site being forwards compatible.

### MOJ-FEE-14: Use responsive design

Make the content of your pages flow with any screen size: use media queries, fluid grid layouts and (preferably) relative units.

Get help from your team’s visual designer if you’re not sure what a page should look like at a specific resolution.

### MOJ-FEE-15: Use progressive enhancement

Design pages with the lowest acceptable level of browser functionality in mind (for example HTML4, no JavaScript, no CSS), then build styling and behaviour on top.

Make sure any scripting or styling you add isn’t essential to the use of the service.

### Don’t optimise prematurely

Optimising web pages for speed can lead to very complex code and break fundamental principles like separation of style and content.

Only optimise if you have evidence that current front-end performance is detrimental to the use of the service.

### Work with your team

Establish a close relationship with your designers. Activities can become similar to waterfall when you expect things to happen in order; for example, content designers provide copy and you implement. Regular feedback and interactions work more effectively.

Make sure your designer provides multiple designs, or at least checks the various layouts you will implement.

### Don’t make too many assumptions about user behaviour

You are not the user. You can only make assumptions on how your site will be used by its intended audience.  Consider attending a user-testing session and you’ll understand.

Listen to the user researcher in your team, they know more than you. Analytics also provides insight on site usage but doesn't replace watching people use your service.

### MOJ-FEE-16: Be conservative in your choice of technology

There are many possible technologies, tools or libraries you may be familiar with, or interested in trying out. Examples include SASS, Grunt, CoffeeScript, TypeScript, EcmaScript 6, and Polymer. Keep in mind that your code should still be maintainable long after you’ve left.

You have to be confident the technology you want to use is likely to still be around a few years into the future. Consider if it will be familiar to developers, if documentation will still be available and if new versions are backwards compatible.

If in doubt, ask the community. SASS, jQuery and Grunt are currently widely used across departments and are considered OK.

### MOJ-FEE-17: Be aware of single page apps

It’s very difficult to design accessible, browser-independent single-page apps (**SPA**) that are search-engine friendly and offer the benefit of progressive enhancement. That’s why they’re rare in Government.

Before deciding to implement one you need to be sure all your users will be able to use the service whatever their device.

Most often SPAs will be implemented for internal services for which the lowest-common technology is somehow high enough to allow them.

### MOJ-FEE-18: Write unit tests

Fine-grained inputs-results tests of your JS functions should be subject to unit tests, especially if they don’t have side-effects like modifying the DOM.

[Send money to a prisoner](https://github.com/ministryofjustice/money-to-prisoners-send-money/blob/main/mtp_send_money/apps/send_money/tests/test_functional.py) is a good example to follow. If there isn't a lot of “pure” JS code in your app, there won't be many tests required.

Examples of test products include

- unit tests for components using Jest
- end-to-end tests using Cypress

### MOJ-FEE-19: Write functional tests

Tests should replicate user journeys. Cover all possible journeys (not just the happy path) and run the tests every code change. They should be expressed in an easy-to-read form.

Good examples to follow would be [money to prisoners](https://github.com/ministryofjustice/money-to-prisoners-cashbook/blob/main/mtp_cashbook/apps/cashbook/tests/test_functional.py#L260) and [prison visits](https://github.com/ministryofjustice/prison-visits/blob/master/spec/features/unexpected_journey_spec.rb#L56).

You should preferably use your back-end test harness (rspec, unittest) to ensure all the application’s tests are in the same place. Most support browser-based tests will run using webdriver.

Check the text contents and the computed CSS of a page. [Money to prisoners](https://github.com/ministryofjustice/money-to-prisoners-cashbook/blob/main/mtp_cashbook/apps/cashbook/tests/test_functional.py#L108_) is a good example to follow.

Using **BDD** (Behaviour Driven Development) principles to write tests (using [cucumber](https://cucumber.io/) or any other human-readable method) will only work if your team has the right workflow.

Unless you have someone else (ideally your product manager) committed to writing tests and checking they pass, you’ll waste time writing code to translate your tests into code, instead of writing it directly.

Visual tests (like automatically generating screenshots from a user journey script and comparing with reference images) are ideal, but hard. You’ll have to regenerate the reference images every time the design changes, ideally with images supplied by your designer and not your own implementation.

### Use the right tools

When writing your code, you’ll be checking your results and debugging them in a browser. Make sure you check on the most common browsers. You may find Firefox best for debugging, but don’t forget to check Chrome as often as possible.

Use [browsersync](https://browsersync.io/) to try multiple browsers at once and use [virtual machines for old browsers](https://learn.microsoft.com/en-us/microsoft-edge/devtools/device-mode/testing-other-browsers).

### MOJ-FEE-20: Implement SEO and semantic markup

Apart from internal sites and those listed on [service.gov.uk](https://www.gov.uk/) (which should block web spiders), you should make your pages easy for robots to understand.

Following the service standards gives you the basics of SEO, but sometimes it makes sense to do more. Using semantic markup will enable search engines to find things like a court’s opening time, an address. [Schema.org](https://schema.org/) is currently gaining in popularity and is worth investigating.

### MOJ-FEE-21: Version control and CI/CD

- use a Git branching strategy (like GitFlow)
- enforce pull request reviews
- include linting and testing in CI pipeline

### MOJ-FEE-22: Documentation

- component-level documentation
- use Storybook for UI components
- provide API integration guides

## Versioning, ownership, updates

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/versioning-ownership-updates>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/versioning-ownership-updates.html.md.erb>
- **Last reviewed**: 2026-10-29
- **Review every**: 6 months

### Introduction

This document has been created as a guide to versioning, ownership and updates for software development teams within the Ministry of Justice (**MOJ**) and includes guidance and best practice.

Software development can best be described as a “journey” rather than a “destination”. The team needs to be able to update code to ensure it continues to function correctly.

GitHub has resources to help you manage updates, and links are included in the document.

### MOJ-VOU-01: Versioning

**Versioning** is a process used by software development teams to keep track of any changes made to software.

The unique state of the software at a specific point in time is called a **version**.

The **version** number is the unique identifier for each version. Version numbers record when specific changes were made, which helps when performing a rollback to a previous version if the software doesn’t function as it should.

Development at MOJ uses a semantic versioning system with a string in three parts - major, minor and patch. When an update is completed the relevant part of the string is incremented by 1.

**major**.**minor**.**patch**

Major updates introduce a significant change in software architecture, functionality or both. These new features often break backward compatibility, where previous code versions no longer function without the change being deployed.

**1.0.0	> 2.0.0**

Minor updates add new features or improve existing features without breaking backward compatibility or changing the software architecture.

**2.0.0 > 2.1.0**

Patches are minor changes which fix bugs, security vulnerabilities or other issues. There are no changes to software features or functionality.

**2.1.0 > 2.1.1**

**Versioning best practice**

- avoid unnecessary breaking changes in minor/patch releases
- reserve major version deployments for breaking changes
- deprecate versions gradually, and inform consumers when necessary
- provide migration guides to help consumers understand changes (when necessary) and update their code

To create a point of reference for each version, you can add **tags**. Tags should include annotations with information to verify the change.

GitHub documentation contains more details on

- [working with releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)
- [viewing releases and tags in a repository](https://docs.github.com/en/repositories/releasing-projects-on-github/viewing-your-repositorys-releases-and-tags)
- [signing tags](https://docs.github.com/en/authentication/managing-commit-signature-verification/signing-tags)

Keep a full summary of each version’s changes in a **changelog**.

GitHub doesn’t have a specific changelog format but there are some fuctions which can help to support one.

[Release](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) functions can capture version history.

A [commit history](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/viewing-commit-history) is also available.

**Changelog best practice**

- maintain a CHANGELOG.md file in the repository
- use GitHub releases to help populate the information for each version

### MOJ-VOU-02: Ownership

GitHub has a hierarchy of roles to help define repository access for users within an organisation. If a user does not need to write code for a repository, for example, they can be granted read-only access.

Full information on [managing repository roles](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization) is available in GitHub’s online documentation.

An owner is

- an [individual user](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/managing-an-individuals-access-to-an-organization-repository)
- or [team](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/managing-team-access-to-an-organization-repository))

responsible for managing the code in a repository.

**Ownership best practice**

- create and use a [CODEOWNERS.md](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners) file in the repository
- document ownership in further locations if it’s required (README.md file, architectural decision records)

### MOJ-VOU-03: Updates

Managing software updates is a critical process in the development lifecycle. Dependencies and vulnerabilities can appear over time in code which has not been adapted to accommodate changes (operational or technical).

**Update management best practice**

- develop incrementally and continuously (updates deployed and integrated when ready)
- avoid deploying multiple updates at once
- confirm a priority level, as some updates (security fixes) will have greater importance

To help manage code updates in GitHub, [Dependabot](https://docs.github.com/en/enterprise-cloud@latest/code-security/tutorials/secure-your-dependencies/dependabot-quickstart) checks for any conflict in dependencies and security vulnerabilities, generating automatic pull requests for any updates required by deploying the new version. The [MOJ developer portal](https://developer-portal.service.justice.gov.uk/) contains guidance on [using Dependabot in MOJ repositories](https://developer-portal.service.justice.gov.uk/guidelines/dependabot-guidelines).

### MOJ-VOU-04: GitHub Actions

[GitHub Actions](https://docs.github.com/en/actions) documentation contains instructions on supporting versioning and updates, including

- automated update management
- scanning updates for vulnerabilities
- using a CI/CD pipeline for testing and deploying updates

**GitHub Actions best practice**

When full Secure Hash Algorithm (**SHA**) commits are pinned to the version of each action, updates are defined according to the expected version.

This secures against supply chain attacks by preventing malware from entering the system.

## Licensing software or code

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/licencing-software-or-code>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/licencing-software-or-code.html.md.erb>
- **Last reviewed**: 2024-11-28
- **Review every**: 3 months
- **Owner channel**: #operations-engineering-alerts

Everything we produce or use, whether open or closed, should have an
appropriate licence applied (as [indicated by the service
manual][service manual licencing]). Without a licence, others (even
within the MOJ) have no way of knowing for sure if they can use it, or
how.

At the MOJ, we use the [MIT License](https://choosealicense.com/licenses/mit/).

[service manual licencing]: https://www.gov.uk/service-manual/technology/making-source-code-open-and-reusable#licensing-your-code

### Applying the MIT License to our work

#### MOJ-LIC-01: Each repository should include a licence file

This should be called `LICENCE` or `LICENCE.md`.

"License" is the U.S. English spelling. We prefer the use of "Licence", which is the U.K. English spelling, however either is acceptable. GitHub will still show licence details for the British English spelling.

Make sure the license content is included in full, including the title
"The MIT License", so that readers are quickly able to see what licence
is being used.

#### MOJ-LIC-02: Use the correct copyright notice

The Copyright is Crown Copyright; you can put "Ministry of Justice" in
brackets. For example:

```
Copyright (c) 2017 Crown Copyright (Ministry of Justice)
```

The year should be the year the code was first published. Where the
code is continually updated with significant changes, the year can be
shown as a period from first to most recent update (e.g. 2015-2017).

#### Example

This is an [example of our licence](https://github.com/ministryofjustice/template-repository/blob/main/LICENSE).

### MOJ-LIC-03: Reusing or incorporating others' work

If a repository or package you want to reuse or build on doesn't have a
licence, we can't be sure we legally have the right to use it in the
way we want.

When adapting an existing project, or incorporating code from one, you
should provide proper attribution to the source in your licence.
There's a good [guide to proper copyright and licence
attribution](https://make.wordpress.org/themes/2014/07/08/proper-copyrightlicense-attribution-for-themes/)
from the WordPress Theme Review Team.

[This repository's licence file](https://github.com/ministryofjustice/technical-guidance/blob/main/LICENSE)
is a good example of how to attribute incorporated works' licences.

## Naming things

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/naming-things>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/naming-things.html.md.erb>
- **Last reviewed**: 2024-11-28
- **Review every**: 3 months
- **Owner channel**: #operations-engineering-alerts

### User needs

Users should to be able to infer a basic understanding of what a given
thing does from its name.

### MOJ-NAME-01: Principles

Names should be self-descriptive – you should be able to infer a basic
understanding of what something does from its name.

Avoid naming things using puns, uncommon acronyms, version numbers, or
with a brand. All of these make it difficult for others to understand
what the thing does. Puns and acronyms (unless they're very widely
understood outside government, like API) probably won't be understood
by anyone coming to your thing later. Version numbers and brand names
(including names of parts of government) are likely to change over time
as the thing adapts to changing user needs and policies.

If your service is an instance of a well-known type of system (like an
intranet or help desk), it is appropriate to include the name of the
government body it's associated with so people can understand the
context it applies to. Where possible, avoid exposing that name to
people (usually citizens or organisations outside government) who
shouldn't have to understand how government is structured to do what
they're trying to do.

Ensure you use the same name consistently whenever you're referring to
the same thing. For example, in most cases the name of an application's
GitHub repository should match its hostname. Similarly, the team
responsible for an application should probably be called something
related to the application and its GitHub repositories.

#### Examples

These applications are well named as they communicate their purpose
reasonably clearly:

- Help with Fees
- Send Money to a Prisoner
- Claim for Crown Court Defence (but not as CCCD)
- MOJ Intranet
- Peoplefinder

The names of these applications are ambiguous and possibly confusing:

- PVB2 (actually the 3rd version of Prison Visits Booking)
- DOMIS (Dummy NOMIS)
- Mojular
- CLA
- Sirius
- Common Platform

### Other resources

The service manual has [good guidance for naming
services](https://www.gov.uk/service-manual/design/naming-your-service),
a lot of which will also be relevant when naming applications or
packages.

## Dependabot Configuration and Usage Guidelines

- **Page**: <https://developer-portal.service.justice.gov.uk/guidelines/dependabot-guidelines>
- **Source file**: <https://github.com/ministryofjustice/ministry-of-justice-developer-portal/blob/main/content/guidelines/dependabot-guidelines.mdx>
- **Last reviewed**: 2026-02-01
- **Review every**: 6 months
- **Owner**: Cloud Platform team
- **Status**: a Developer Portal guideline; the portal is in alpha

ArcKit numbers the quickstart checklist's lines (`MOJ-DEP-01` to `MOJ-DEP-07`), leaving out the two that ask a person to read something, and the team responsibilities (`MOJ-DEP-08` to `MOJ-DEP-12`):

| ID | Item |
|---|---|
| MOJ-DEP-01 | Ensure a basic `.github/dependabot.yml` exists your repository (inherited from your template or new file). |
| MOJ-DEP-02 | Configure entries for all relevant package ecosystems |
| MOJ-DEP-03 | Enable Dependabot security updates in repository settings |
| MOJ-DEP-04 | Set appropriate cooldown values (use the recommended defaults mentioned below) |
| MOJ-DEP-05 | Add labels and reviewers to ensure PRs are visible to the right people |
| MOJ-DEP-06 | Establish a team process for triaging and merging Dependabot PRs |
| MOJ-DEP-07 | Consider grouping strategies to reduce PR noise |
| MOJ-DEP-08 | **All teams** should enable Dependabot on their repositories |
| MOJ-DEP-09 | **Repository maintainers** are responsible for triaging and merging Dependabot PRs in a timely manner |
| MOJ-DEP-10 | **Security updates** should be addressed within **48 hours** where possible |
| MOJ-DEP-11 | **Version updates** should be reviewed at least **weekly** |
| MOJ-DEP-12 | Teams should assign a **rota or DRI (Directly Responsible Individual)** for Dependabot PR management to prevent a backlog |

> [!NOTE]
> Help us improve! This page is still in draft form. If something looks off or you have feedback, please get in touch via
> our [Contact Us](https://developer-portal.service.justice.gov.uk/contact-us/) page.

### Overview

This document provides guidance for configuring and safely managing Dependabot across Ministry of Justice repositories.
It aims to reduce PR noise, improve security posture and ensure teams manage dependency updates in a controlled and consistent way.

---

### Why Use Dependabot?

- **Security**: Automatically receive alerts and pull requests for known vulnerabilities in dependencies
- **Maintainability**: Keep dependencies up to date to reduce technical debt
- **Consistency**: Standardised configuration ensures all teams follow the same approach
- **Compliance**: Supports organisational policy for timely patching of third-party libraries

---

### Standard Configuration

#### Recommended `dependabot.yml`

Place this file at `.github/dependabot.yml` in your repository:

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "daily"
    cooldown:
      default-days: 3
      semver-major-days: 14
      semver-minor-days: 7
      semver-patch-days: 3
    open-pull-requests-limit: 10
    reviewers:
      - "your-team-name"
    labels:
      - "dependencies"
    commit-message:
      prefix: "chore"
      include: "scope"
```

Adapt the `package-ecosystem` and `directory` fields to match your project. See [Supported Ecosystems](#supported-ecosystems) below.

#### Multi-ecosystem Example

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "daily"
    cooldown:
      default-days: 0
      semver-major-days: 14
      semver-minor-days: 7
      semver-patch-days: 3
    labels:
      - "dependencies"
      - "npm"

  - package-ecosystem: "docker"
    directory: "/"
    schedule:
      interval: "daily"
    labels:
      - "dependencies"
      - "docker"

  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "daily"
    labels:
      - "dependencies"
      - "github-actions"
```

---

### Quickstart checklist for Adopting Dependabot

- [ ] Ensure a basic `.github/dependabot.yml` exists your repository (inherited from your template or new file).
- [ ] Have a quick perusal over the [official docs](https://docs.github.com/en/code-security/dependabot)
- [ ] Configure entries for all relevant package ecosystems
- [ ] Enable Dependabot security updates in repository settings
- [ ] Review below guidance to avoid any common pitfalls
- [ ] Set appropriate cooldown values (use the recommended defaults mentioned below)
- [ ] Add labels and reviewers to ensure PRs are visible to the right people
- [ ] Establish a team process for triaging and merging Dependabot PRs
- [ ] Consider grouping strategies to reduce PR noise

---

### Security vs Version Updates

Dependabot handles two distinct types of updates:

#### Security Updates (Alerts)

- Triggered automatically when a vulnerability is disclosed (via GitHub Advisory Database)
- **These bypass cooldown settings**, security PRs are always raised immediately
- Should be triaged and merged promptly
- Enable **Dependabot security updates** in your repository settings under _Settings → Code security and analysis_

#### Version Updates

- Configured via `dependabot.yml` as described above
- Subject to cooldown and scheduling rules
- Focused on keeping dependencies current, not just secure
- Lower urgency than security updates

> [!TIP]
> It's worth enabling both security updates _and_ version updates. Security updates catch known vulnerabilities, version updates help prevent
> dependencies from drifting so far that upgrades become painful.

---

### Configuration Options Explained

#### Schedule

`daily` is the recommended default for MoJ repositories. Longer intervals reduce the frequency at which version update PRs are generated,
which compounds dependency drift and delays awareness of newly available patches.

> [!NOTE]
> Schedule only affects version updates. Security alerts always bypass the schedule and are raised immediately regardless of this setting.
> That said, a less frequent schedule does increase the lag between a vulnerability being patched upstream and Dependabot raising a version update PR,
> particularly relevant for dependencies not yet covered by the GitHub Advisory Database.

| Interval  | Guidance                                                                                                                                                    |
|-----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `daily`   | **Recommended default.** Use for all repositories.                                                                                                          |
| `weekly`  | For purely development stage repositories only where daily checks add no practical value.                                                                   |
| `monthly` | **Strongly discouraged.** A 30-day check window is incompatible with the 48-hour security response target. Do not use for any actively maintained ecosystem.|

For application dependencies, a non-`daily` schedule is really only appropriate when the repository is not yet a live product and exists solely in a
development environment with no external exposure. Even then, `weekly` is a reasonable upper limit and `monthly` is best avoided.
Once a service moves toward production, switching back to `daily` is highly recommended.

> [!TIP]
> If PR volume feels unmanageable, [cooldown settings](#cooldown-strategy) and [grouping](#grouping-related-updates) are the right tools.
> They reduce noise without reducing visibility. Changing the schedule interval means potentially missing updates for longer.

#### Cooldown Strategy

The cooldown feature prevents Dependabot from immediately raising PRs for every new release, reducing noise while still keeping dependencies current.

| Cooldown Setting       | Days | Rationale                                                                                                   |
|------------------------|------|-------------------------------------------------------------------------------------------------------------|
| `default-days`         | 0    | No delay by default, security updates are raised immediately.                                               |
| `semver-major-days`    | 14   | Major versions may contain breaking changes; allow time for community feedback and changelogs to stabilise. |
| `semver-minor-days`    | 7    | Minor versions are generally backwards-compatible but benefit from a short stabilisation period.            |
| `semver-patch-days`    | 3    | Patches are low-risk but a brief delay helps avoid churn from rapid successive releases.                    |

#### PR Limits

`open-pull-requests-limit` caps the number of concurrent open Dependabot version update PRs. It is a throttle on remediation throughput,
not on vulnerability discovery, lowering it does not reduce how many outdated or vulnerable dependencies you have,
it only delays when PRs are raised for them.

> [!WARNING]
> When the limit is reached, Dependabot stops opening new version update PRs entirely until existing ones are merged or closed.
> Security alerts are subject to a separate internal limit of 10 and are unaffected, but any version update PRs that would have surfaced a
> vulnerable dependency before an advisory is published will be silently queued.

##### Risk Trade-off

| Setting      | Risk                                                                                                                          |
|--------------|-------------------------------------------------------------------------------------------------------------------------------|
| **Too high** | Reviewer overload: PRs pile up, triage discipline breaks down and important updates get lost in the backlog                   |
| **Too low**  | Remediation is silently delayed: new vulnerabilities may go unnoticed longer if the queue is full when Dependabot next checks |

##### MoJ Recommendations

`open-pull-requests-limit` is set **per `package-ecosystem` entry**, not globally. A repository with `npm`, `docker` and `github-actions` each
at the default limit of 10 can have up to 30 open Dependabot PRs at once. Factor this in when deciding limits across multiple ecosystems.

| Ecosystem Type                                                                    | Recommended Limit per Entry                                                            |
|-----------------------------------------------------------------------------------|----------------------------------------------------------------------------------------|
| Application ecosystems (`npm`, `pip`, `bundler`, etc.)                            | **10** (default): high release cadence warrants full visibility                        |
| Infrastructure / low-cadence ecosystems (`docker`, `terraform`, `github-actions`) | **5–10**: fewer releases; lower limit is sufficient without risk of silencing updates  |
| Monorepo with multiple directories per ecosystem                                  | **15–20**: each directory generates its own PRs within the same ecosystem entry        |

As a rule of thumb: if your total open PR count across all ecosystems regularly exceeds what your team can triage in a week,
then use other tools rather than reducing the limit. Lowering the limit silently queues updates rather than making them visible.

> [!TIP]
> Keeping ecosystem entries at **5 or above** is advisable. If the current volume feels unmanageable, improving triage cadence,
> [grouping](#grouping-related-updates), or adjusting [cooldown settings](#cooldown-strategy) tend to be more sustainable solutions than lowering the limit.

---

### Supported Ecosystems

Configure a separate entry under `updates` for each ecosystem used in your project:

| Ecosystem         | `package-ecosystem` value | Common directory |
|-------------------|---------------------------|------------------|
| npm / Yarn        | `npm`                     | `/`              |
| Bundler (Ruby)    | `bundler`                 | `/`              |
| pip (Python)      | `pip`                     | `/`              |
| Docker            | `docker`                  | `/`              |
| GitHub Actions    | `github-actions`          | `/`              |
| Terraform         | `terraform`               | `/`              |
| NuGet (.NET)      | `nuget`                   | `/`              |
| Go modules        | `gomod`                   | `/`              |
| Composer (PHP)    | `composer`                | `/`              |

#### Configuring `directory` Carefully

> [!WARNING]
> `directory` is exclusive, not a starting point. Setting `directory: "/xyz"` means Dependabot **only** scans that path.
> Any dependency manifests outside it will receive neither version updates nor security update PRs.

This is one of the highest-impact, lowest-visibility risks in Dependabot configuration. It is particularly dangerous in:

- **Monorepos**: multiple `package.json`, `requirements.txt`, or `pom.xml` files across services; only the configured path is scanned
- **Infrastructure directories**: `/.github/workflows`, `/terraform`, `/docker` are frequently omitted and receive no coverage unless explicitly configured
- **Polyglot repositories**: different ecosystems in different subdirectories each require their own entry

The practical effect is that Dependabot appears enabled, but large portions of the repository may be unmonitored.
It's worth double-checking that all dependency locations are covered.

**For repositories with dependencies in multiple locations, add an entry per directory:**

```yaml
updates:
  - package-ecosystem: "npm"
    directory: "/"
  - package-ecosystem: "npm"
    directory: "/services/api"
  - package-ecosystem: "npm"
    directory: "/services/web"
```

Limiting `directory` scope can make sense for gradual rollout on large legacy repositories, experimental sub-projects, or vendored third-party code.
In those cases, documenting the omission with a review date and treating it similarly to an `ignore` rule helps keep the gap visible and intentional.

> [!IMPORTANT]
> If the number of configured directories is fewer than the number of directories containing dependency manifests, it's worth treating that as a gap
> to address and documenting the reason.

---

### How to Manage Dependabot PRs

#### Triage Process

1. **Review the changelog and diff**: Understand what changed in the dependency
2. **Check the version type** using [Semantic Versioning](https://semver.org/):
   - **Patch** (e.g. 1.0.0 → 1.0.1): Bug fixes. Generally safe to merge after CI passes.
   - **Minor** (e.g. 1.0.0 → 1.1.0): New features, backwards-compatible. Review changelog, merge after CI passes.
   - **Major** (e.g. 1.0.0 → 2.0.0): Breaking changes possible. Requires careful review, testing and potentially code changes.
3. **Ensure CI passes**: All automated tests and checks must be green before merging
4. **Perform smoke testing** for major updates: Verify core functionality is not broken ([What is smoke testing?](https://testlio.com/blog/smoke-testing-qa/))

#### Merging Strategy

| Update Type     | Action                                                                                       |
|-----------------|----------------------------------------------------------------------------------------------|
| Security patch  | Merge as soon as CI passes. Treat as high priority.                                          |
| Patch           | Merge promptly after CI passes. Low risk.                                                    |
| Minor           | Review changelog. Merge after CI passes and brief review.                                    |
| Major           | Review changelog thoroughly. Test in a staging/preview environment. May require code changes.|

#### Handling Noisy or Unwanted PRs

> [!CAUTION]
> Suppressing Dependabot PRs reduces security visibility. `ignore`, `allow` and similar rules work best when they're rare, deliberate and temporary.
> [Grouping](#grouping-related-updates) and cooldown settings are usually a better first step for managing PR volume.

##### When Ignoring an Update May Be Temporarily Justified

The vast majority of Dependabot PRs should be reviewed and merged. Ignoring or closing without merging is only warranted in a small number of scenarios:

| Scenario                                           | Justification                                                                                                                                    | Action                                                                                     |
|----------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------|
| **Confirmed breaking incompatibility**             | A version has been tested and breaks the application in a documented way; a fix is actively in progress.                                         | Ignore the specific breaking version range only. Remove the rule once the fix is in place. |
| **Internal fork or vendored package**              | You maintain a patched fork of a dependency; upstream updates would silently overwrite your security fixes.                                      | Ignore the package until the fork is reconciled or upstreamed.                             |
| **Active migration in progress**                   | The package is being replaced, raising PRs for the old package adds noise with no security benefit.                                              | Ignore the deprecated package for the duration of the migration only.                      |
| **Rapid release churn with no security relevance** | A package releases multiple patch versions within days (e.g. documentation or CI fixes). Use cooldown settings first, `ignore` is a last resort. | Ignore a narrow version range briefly while churn settles. Remove within days.             |

**Updates that are best not ignored:**

> [!CAUTION]
>
> - Any update raised as a **security alert** bypass cooldown by design and silencing them removes an important signal
> - Updates assumed to be low-risk but exploitability assessments can change over time
> - For major version updates, the cooldown and triage process is a more reliable way to manage the effort involved

##### How to Use `ignore` Safely

When `ignore` is genuinely needed, including a comment with the justification and a target removal date makes future audits much easier.
Rules without context tend to outlive their usefulness.

```yaml
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "daily"
    ignore:
      # REASON: v3.x breaks our custom session handling middleware (see issue #412).
      # Migration tracked in issue #415. Remove this rule once #415 is merged.
      # REVIEW BY: 2026-06-01
      - dependency-name: "express-session"
        versions: [">=3.0.0"]

      # REASON: Migrating away from 'request' to 'axios' (tracked in issue #389).
      # No security benefit in updating the package being replaced.
      # REVIEW BY: 2026-05-15
      - dependency-name: "request"
        versions: [">=3.0.0"]
```

##### PR comment based ignore and unignore

For one-off dismissals on a specific PR without modifying `dependabot.yml`, use PR comments:

| Command                                 | Effect                                         |
|-----------------------------------------|------------------------------------------------|
| `@dependabot ignore this major version` | Ignores this major version only                |
| `@dependabot ignore this minor version` | Ignores this minor version only                |
| `@dependabot ignore this dependency`    | Ignores all future updates (**use sparingly**) |

To reverse a PR comment dismissal, comment on any open or closed Dependabot PR for that package:

| Command                                   | Effect                                 |
|-------------------------------------------|----------------------------------------|
| `@dependabot unignore this major version` | Resumes updates for this major version |
| `@dependabot unignore this minor version` | Resumes updates for this minor version |
| `@dependabot unignore this dependency`    | Resumes all updates for the dependency |

Prefer PR comment dismissals over `dependabot.yml` entries for short-lived or one-off cases, as they are easier to audit and reverse via `unignore`.
See the [full list of Dependabot PR comment commands](https://docs.github.com/en/enterprise-server@3.19/code-security/reference/supply-chain-security/dependabot-pull-request-comment-commands#commands-for-grouped-version-updates).

##### Avoiding `allow` and When It May Be Acceptable

> [!WARNING]
> Using `allow` inverts Dependabot's default behaviour into an opt-in model.
> Any dependency not matched by an `allow` rule will receive **no** security update PRs.
> It's worth having a documented reason before reaching for it.

The default Dependabot behaviour is updating all dependencies which is the most secure posture. `allow` inverts this into an opt-in model,
meaning newly added dependencies are silently excluded from updates until the allowlist is manually updated.

The only scenarios where `allow` may be acceptable at MoJ are:

- **Gradual adoption on a legacy repository**: A repo with a large number of severely outdated dependencies may be impractical to onboard all at
once. An explicit allowlist of a small, manageable set of packages can help teams build the practice incrementally, provided there is a tracked
plan to expand coverage and remove the restriction.
- **Compliance or change-controlled environments**: Where policy requires an auditable, explicit record of which third-party components are
actively maintained, `allow` makes that boundary visible in config-as-code. Prefer `dependency-type`-based rules (e.g. `direct`) over named
allowlists, as named lists require active maintenance whenever new dependencies are added.

In both cases, including a comment with a justification and a target removal or review date makes future audits much easier:

```yaml
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "daily"
    allow:
      # REASON: Gradual Dependabot adoption starting with direct production deps only.
      # Expand to include all dependency types once backlog is cleared.
      # REVIEW BY: 2026-08-01
      - dependency-type: "production"
```

It's a good idea to review `allow` rules at the same time as `ignore` rules as both represent deliberate gaps in update coverage.

---

### Grouping Related Updates

Grouping combines multiple dependency updates into a single PR, reducing review burden. Used well, it improves efficiency. Used poorly, it can
obscure which dependency fixes a vulnerability and make PRs harder to reason about in terms of responsibility and isolation for tests.

#### Security Impact

| Aspect      | Detail                                                                                                                                |
|-------------|---------------------------------------------------------------------------------------------------------------------------------------|
| **Benefit** | Fewer PRs to review, easier to batch low-risk updates                                                                                 |
| **Risk**    | A group PR can bury a security fix alongside unrelated changes, making it harder to identify, triage promptly, or revert in isolation |

> **Note**: Dependabot will not group security updates with non-security updates by default. However, if a grouped version update PR happens to
include a dependency with a known vulnerability, that vulnerability fix is not treated with the same urgency as a standalone security alert.
Keep groups small and predictable.

#### Anti-pattern: One Giant Group

Avoid grouping all dependencies together. It creates large, difficult-to-review PRs, makes changelogs hard to interpret and increases the
risk of a security fix being delayed or missed.

```yaml
# ❌ Avoid, this obscures changes, hard to revert individual updates
groups:
  all-dependencies:
    patterns:
      - "*"
```

#### Recommended Grouping Strategy

Group by **purpose and risk level**, keeping groups small and predictable:

- **By dependency type**: separate production from development dependencies; production changes warrant closer scrutiny
- **By tooling family**: linting, testing and build tools change together and are low-risk to group
- **By semver level**: keep major updates out of groups; they require individual review

```yaml
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "daily"
    groups:
      # Low-risk: dev tooling only, patch and minor updates
      linting:
        dependency-type: "development"
        patterns:
          - "eslint*"
          - "prettier*"
        update-types:
          - "minor"
          - "patch"

      # Low-risk: test tooling, patch and minor updates
      testing:
        dependency-type: "development"
        patterns:
          - "jest*"
          - "@testing-library/*"
        update-types:
          - "minor"
          - "patch"

      # Moderate-risk: all other dev dependencies, patch only
      dev-dependencies:
        dependency-type: "development"
        update-types:
          - "patch"

      # ⚠️ Production dependencies are NOT grouped here, those need to be reviewed individually
```

#### MoJ Grouping Guidance

- **Production dependencies are best reviewed individually**: grouping them increases the chance of a security fix getting lost in a batch PR.
- **Major version updates are worth keeping separate**: they often need individual changelog review and may require code changes.
- **Dependencies with open security alerts are best kept out of groups**: their fix PR is easier to track, prioritise and revert when it stands alone.
- Keep group names descriptive so PR titles are immediately meaningful to reviewers.

---

### Versioning Strategy

The `versioning-strategy` option controls how Dependabot edits your manifest files when raising a version update PR. It is
supported by most application ecosystems (`npm`, `pip`, `bundler`, `cargo`, `composer`, etc.) but not infrastructure ecosystems like Docker or Terraform.

The default behaviour (`auto`) is appropriate for the vast majority of repositories and should not be changed without a specific reason.

| Strategy                | Behaviour                                                                                                 | Use Case                                                                        |
|-------------------------|-----------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------|
| `auto`                  | Differentiates between apps and libraries; increases minimum version for apps, widens range for libraries | **Default. Use for all repositories unless there is a specific reason not to.** |
| `increase`              | Always increases the minimum version requirement to match the new version                                 | Apps where you want to prevent accidental downgrades                            |
| `increase-if-necessary` | Leaves the requirement unchanged if it already satisfies the new version                                  | Libraries with broad version ranges                                             |
| `widen`                 | Widens the allowed range to include both old and new versions                                             | Libraries where consumers need flexibility                                      |
| `lockfile-only`         | Only updates the lockfile; never changes the manifest                                                     | **Strongly discouraged see below**                                              |

#### Avoid `lockfile-only`

> [!WARNING] `lockfile-only` carries significant security risk and is best avoided in MoJ repositories.

With `lockfile-only`, Dependabot updates the resolved version in the lockfile but never changes the version constraint in the
manifest (e.g. `package.json`).
This means:

- The manifest continues to allow the old, potentially vulnerable version range
- Any developer running a fresh install without a lockfile (e.g. in CI, a new environment, or after a lockfile conflict resolution) may resolve to a
vulnerable version
- The security fix is fragile and it exists only in the lockfile and can be silently lost

The only scenario where `lockfile-only` may be acceptable is as a **short-term, explicitly tracked tactical decision** during a complex dependency
resolution problem, with a tracked issue to remove it. Treating it as a permanent configuration is best avoided.

If the concern is avoiding manifest churn, use `increase-if-necessary` instead, it only updates the manifest when the existing constraint
would not satisfy the new version.

---

### Private Registries and Credentials

Dependabot supports a top-level `registries` block in `dependabot.yml`, allowing it to authenticate with private package registries (e.g. GitHub Packages,
AWS CodeArtifact, Artifactory) when fetching dependencies.

#### Why Centralise Registry Configuration

Per-repo registry credentials are a common source of configuration drift and credential leakage. Centralising registry config at the organisation level:

- Reduces duplication and the risk of credentials being hardcoded inconsistently across repositories
- Ensures all repositories authenticate to the same trusted sources
- Makes it easier to rotate credentials in a single place rather than across dozens of repos

#### Use OIDC Where Possible

GitHub supports **OIDC (OpenID Connect) authentication for Dependabot**, which removes the need for long-lived static credentials (e.g. PATs or passwords)
entirely.
With OIDC, Dependabot requests short-lived tokens at runtime, scoped to the operation, with no secret stored in the repository or organisation settings.

> \[!TIP] Prefer OIDC authentication for any registry that supports it. Static credentials (tokens, passwords) must be stored as
> [Dependabot secrets](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/configuring-access-to-private-registries-for-dependabot#storing-credentials-for-dependabot-to-use)
> , never hardcoded in `dependabot.yml`.

#### Example: Private npm Registry with a Token Secret

```yaml
version: 2
registries:
  npm-internal:
    type: npm-registry
    url: https://npm.pkg.github.com
    # Store the token in Settings → Secrets → Dependabot secrets, not inline
    token: ${{ secrets.DEPENDABOT_NPM_TOKEN }}

updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "daily"
    registries:
      - npm-internal
```

If your organisation uses a centralised registry configuration managed at org level, individual repositories should reference org-level Dependabot
secrets rather than creating per-repo duplicates. Audit registry entries and rotate secrets on the same cadence as other service credentials.

---

### Good Practices: Pull Request Metadata

Configuring pull request metadata correctly is one of the highest-leverage things an organisation can do with Dependabot.
It determines whether PRs are visible, triaged promptly and reviewed by the right people.

#### Labels

Dependabot always adds a `dependencies` label and an ecosystem label (e.g. `npm`, `github-actions`) by default.
It also adds `major`, `minor`, or `patch` labels if those labels exist in the repository.

Retaining the `dependencies` and ecosystem labels is important. Creating `major`, `minor` and `patch` labels is also recommended,
they enable filtering and automation that makes triaging much easier. Additional labels can be configured per ecosystem:

```yaml
labels:
  - "dependencies"
  - "security-update"
```

Labels integrate cleanly with GitHub Actions workflows, project boards and metrics pipelines, making them the primary mechanism for routing and prioritising
Dependabot PRs at scale.

#### Assignees

Dependabot PRs have no assignees by default. Individual assignees can be added in `dependabot.yml`, but teams cannot be assigned this way.
At scale, relying on individual assignees tends to create gaps. It increases PR abandonment risk and doesn't adapt well to team changes.
Assignees work well for documented security on-call rotations, for everything else, CODEOWNERS is a more robust option.

#### Reviewers: Use CODEOWNERS

> [!IMPORTANT]
> GitHub removed the `reviewers:` option from `dependabot.yml` in 2025. CODEOWNERS is now the way to assign reviewers to Dependabot PRs.

Having a valid `CODEOWNERS` file with team-based ownership (rather than individual usernames where possible) helps ensure Dependabot PRs:

- Trigger required reviews automatically
- Follow the same review path as human-authored PRs
- Integrate correctly with branch protection rules

Without CODEOWNERS, Dependabot PRs have no required reviewers and can be merged without appropriate oversight, this has both compliance and
security implications worth bearing in mind.

---

### Team Responsibilities

- **All teams** should enable Dependabot on their repositories
- **Repository maintainers** are responsible for triaging and merging Dependabot PRs in a timely manner
- **Security updates** should be addressed within **48 hours** where possible
- **Version updates** should be reviewed at least **weekly**
- Teams should assign a **rota or DRI (Directly Responsible Individual)** for Dependabot PR management to prevent a backlog

---

### Further Reading

- [GitHub Dependabot Documentation](https://docs.github.com/en/code-security/dependabot)
- [Dependabot Configuration Options](https://docs.github.com/en/code-security/dependabot/dependabot-version-updates/configuration-options-for-the-dependabot.yml-file)
- [Semantic Versioning (semver.org)](https://semver.org/)

## Accessibility requirements

- **Page**: <https://developer-portal.service.justice.gov.uk/guidelines/accessibility-requirements>
- **Source file**: <https://github.com/ministryofjustice/ministry-of-justice-developer-portal/blob/main/content/guidelines/accessibility-requirements.mdx>
- **Last reviewed**: 2026-02-10
- **Review every**: 3 months
- **Owner**: Frontend Community
- **Status**: a Developer Portal guideline; the portal is in alpha

ArcKit numbers the four steps under "What you need to do" (`MOJ-A11Y-01` to `MOJ-A11Y-04`).

### Legal requirements

All public-facing government services must meet WCAG 2.2 Level AA. This is a legal requirement under the Public Sector Bodies Accessibility Regulations 2018.

#### What you need to do

1. Test with automated tools - use axe, WAVE, or Lighthouse. These catch around 30% of issues.
2. Test manually - keyboard navigation, screen reader testing (NVDA, VoiceOver), zoom to 400%.
3. Test with users - include disabled users in your research.
4. Publish an accessibility statement - required by law. Use the GOV.UK template.

#### Common issues

* Missing alt text on images
* Poor colour contrast (use GOV.UK Design System colours)
* Forms without proper labels
* Missing skip links
* Focus not visible on interactive elements

#### GOV.UK Design System

Using the GOV.UK Design System and Frontend gives you a strong accessibility baseline. The components have been extensively tested with assistive technologies.

#### Resources

* <https://www.gov.uk/guidance/accessibility-requirements-for-public-sector-websites-and-apps>
* <https://www.w3.org/WAI/WCAG22/quickref/>
* </products/moj-design-system/system>

## Licence

The text quoted in this file comes from <https://github.com/ministryofjustice/technical-guidance>, published under the MIT licence. Its notice is reproduced as that licence requires:

> MIT License
>
> Copyright (c) 2020-2022 Crown Copyright (Ministry of Justice)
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

The text quoted in this file comes from <https://github.com/ministryofjustice/ministry-of-justice-developer-portal>, published under the MIT licence. Its notice is reproduced as that licence requires:

> MIT License
>
> Copyright (c) 2025 Crown Copyright (Ministry of Justice)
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
