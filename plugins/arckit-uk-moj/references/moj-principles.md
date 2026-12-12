# Ministry of Justice: Principles

<!-- markdownlint-disable MD024 MD026 MD036 -->

The principles in the MoJ's technical guidance: 10 development principles, 15 frontend development principles, 6 interoperability best practice, 5 software engineering guiding principles, 7 principles of responsible ai. The architecture principles the TDA checks a proposal against are the Architectural Alignment items in `moj-tda-guidance.md` (`MOJ-ARCH-01` to `MOJ-ARCH-07`).

- **Source**: MoJ technical guidance, built from <https://github.com/ministryofjustice/technical-guidance> at commit `14442f39d` (full SHA `14442f39dce4f66e4942559efdc52ad11dcc5f23`, 2026-10-30).
- **Built by**: `scripts/uk-moj/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: MIT, Crown Copyright (Ministry of Justice). The notice is at the end of this file.
- **Not an MoJ document**: ArcKit's community Ministry of Justice overlay copies this text; the Ministry of Justice did not make, check or endorse the overlay.
- **Identifiers**: the principle numbers (`MOJ-DEV-01`, `MOJ-FE-01`, `MOJ-INT-01`, `MOJ-ENG-01`, `MOJ-AI-01`) are ArcKit's, in page order. The MoJ does not number its principles. `MOJ-AI-01` to `MOJ-AI-07` are also the first seven items of `moj-ai-governance.md`.

## Index

| ID | Principle | Set |
|---|---|---|
| MOJ-DEV-01 | Share the knowledge | Development Principles |
| MOJ-DEV-02 | Code should be correct, clear, concise - in that order | Development Principles |
| MOJ-DEV-03 | Optimize for change | Development Principles |
| MOJ-DEV-04 | Something simple which exists is better than a perfect solution which doesn't exist yet | Development Principles |
| MOJ-DEV-05 | Everything fails, all of the time | Development Principles |
| MOJ-DEV-06 | Other developers are users too - treat them with respect | Development Principles |
| MOJ-DEV-07 | Think smaller | Development Principles |
| MOJ-DEV-08 | Names have power. Use them wisely | Development Principles |
| MOJ-DEV-09 | Composition over inheritance | Development Principles |
| MOJ-DEV-10 | Any attempt to predict the future is likely to be wrong | Development Principles |
| MOJ-FE-01 | Follow Government Service Design Manual | Frontend Development Principles |
| MOJ-FE-02 | Make your service accessible | Frontend Development Principles |
| MOJ-FE-03 | Make it easy to change your code for copy and translation | Frontend Development Principles |
| MOJ-FE-04 | Support as many browsers as possible | Frontend Development Principles |
| MOJ-FE-05 | Use responsive design | Frontend Development Principles |
| MOJ-FE-06 | Use progressive enhancement | Frontend Development Principles |
| MOJ-FE-07 | Don’t optimise prematurely | Frontend Development Principles |
| MOJ-FE-08 | Work with your team | Frontend Development Principles |
| MOJ-FE-09 | Don’t make too many assumptions on user behaviour | Frontend Development Principles |
| MOJ-FE-10 | Be conservative in your choice of technology (frameworks, build tools, languages) | Frontend Development Principles |
| MOJ-FE-11 | Beware of single-page apps | Frontend Development Principles |
| MOJ-FE-12 | Write unit tests | Frontend Development Principles |
| MOJ-FE-13 | Write functional tests | Frontend Development Principles |
| MOJ-FE-14 | Use the right tools | Frontend Development Principles |
| MOJ-FE-15 | Implement SEO and semantic markup | Frontend Development Principles |
| MOJ-INT-01 | Design for the interface, not the implementation | Interoperability best practice |
| MOJ-INT-02 | Embrace hypermedia | Interoperability best practice |
| MOJ-INT-03 | Security as a standard | Interoperability best practice |
| MOJ-INT-04 | Event-driven architecture and asynchronous standards | Interoperability best practice |
| MOJ-INT-05 | UK government interoperability standard | Interoperability best practice |
| MOJ-INT-06 | Infrastructure as code – reproducing the environment | Interoperability best practice |
| MOJ-ENG-01 | Consistency | Software engineering guiding principles |
| MOJ-ENG-02 | Readability | Software engineering guiding principles |
| MOJ-ENG-03 | Sustainability | Software engineering guiding principles |
| MOJ-ENG-04 | Security | Software engineering guiding principles |
| MOJ-ENG-05 | Performance | Software engineering guiding principles |
| MOJ-AI-01 | Lawfulness and public benefit | Principles of responsible AI |
| MOJ-AI-02 | Human in the loop | Principles of responsible AI |
| MOJ-AI-03 | Fairness and non-discrimination | Principles of responsible AI |
| MOJ-AI-04 | Transparency | Principles of responsible AI |
| MOJ-AI-05 | Privacy and security | Principles of responsible AI |
| MOJ-AI-06 | Reliability and safety | Principles of responsible AI |
| MOJ-AI-07 | Continuous monitoring | Principles of responsible AI |

## Development Principles

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/development-principles>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/principles/development-principles.html.md.erb>
- **Last reviewed**: 2024-11-28
- **Review every**: 3 months
- **Owner channel**: #operations-engineering-alerts

These principles are stated in no particular order, and are *always* open to debate.
All development is a trade-off between competing pressures, these principles are
meant to help you decide which trade-offs are acceptable.

They are guidance, not The Law - there will always be edge cases, but you should
expect to be challenged if you go your own way. The principles are to guide future
and current development - use your judgement, but in general only rewrite existing
code if you really have to.

### MOJ-DEV-01: Share the knowledge

If you have knowledge which is unique to you, it is your responsibility to share it.

We follow '[github flow](https://docs.github.com/en/get-started/quickstart/github-flow)', to keep branches small and short-lived, and ensure knowledge is shared.
If you produce something reusable, package it (e.g. with [PyPI](https://pypi.org) or [rubygems](https://rubygems.org)) & share it with others on [MoJ Reuseables](https://github.com/ministryofjustice/moj-reusables). The repository is archived but can be unarchived to add new items by contacting the operations-engineering team on their slack channel #ask-operations-engineering.

All non-throwaway code should be reviewed - no-one is 100% right, 100% of the time... Be aware that 'throwaway' code has a nasty habit of sticking around.

### MOJ-DEV-02: Code should be correct, clear, concise - in that order

Correct means provably correct - with tests. All fixes & new features should include tests to prevent regressions.

Choose clarity over cleverness - avoid monkey-patching and meta-programming unless you have a very good reason not to.

Don't Repeat Yourself - The '[Rule of Three](https://en.wikipedia.org/wiki/Rule_of_three_(computer_programming))' is a good approach to managing duplication. Less code is usually better - but not at the expense of clarity.

### MOJ-DEV-03: Optimize for change

Don't try to solve every conceivable problem up-front, instead focus on making your code easy to change when needed.

Don't prematurely optimize - choose clarity over performance, unless there is a serious performance issue that needs to be addressed.

### MOJ-DEV-04: Something simple which exists is better than a perfect solution which doesn't exist yet

We learn best from putting real things in front of real users, not trying to achieve perfection in isolation.
There is no substitute for a real user clicking through a user journey in a real application. Get it done, get it in front of people, and learn early.

Don't over-engineer. Follow the principle of Least Surprise. Choose process
concurrency over threading & let the O/S handle it, unless there is good reason.
When you do use threading, use language abstractions to help. Don't roll your
own crypto. Handle exceptions at the app level, no lower, etc.

### MOJ-DEV-05: Everything fails, all of the time

Accept this and [code defensively](https://en.wikipedia.org/wiki/Defensive_programming) when calling other services.

Every HTTP call could error or hang - handle failures appropriately and fail fast. Don't let long-running external
calls impact your user experience.

### MOJ-DEV-06: Other developers are users too - treat them with respect

If you have to explain how your code works, then your code is not clear enough.
Comments are for explaining **why** something is needed, not how it works.

Commit messages should follow [GDS guidance](https://github.com/alphagov/styleguides/blob/master/git.md)
No-one cares how clever you are - it's far more important to work well with your team.

APIs are interfaces too - Like any other interface, APIs need designing and iterating for usability.

Don't pollute the global namespace.

### MOJ-DEV-07: Think smaller

Stick to the Single Responsibility Principle - keep view templates, controllers and model classes as simple
as possible. Keep methods short. Concepts and patterns which may help with this: Null Object pattern,
Facade pattern, Form Objects, Sandi Metz's '[Rules for Developers](https://robots.thoughtbot.com/sandi-metz-rules-for-developers)'.

A solution composed of many small simple things is usually better than one big complex thing.

### MOJ-DEV-08: Names have power. Use them wisely

Don't be cute or jokey when naming things. Names convey meaning - well-named functions & variables can
remove the need for a comment. Avoid meaningless names like `obj` / `result` / `foo`.

Use single-letter variables only where the letter represents a well-known mathematical property
(e.g. e = mc^2), or where their meaning is otherwise clear.

See [Naming things](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/naming-things).

### MOJ-DEV-09: Composition over inheritance

It's tempting to build an inheritance tree of objects extending others and redefining methods where needed -
but that often just creates tech debt for the future. Choose 'has-a' relationships over 'is-a' - e.g. a
Car has-a Motor, rather than Car is-a MotorVehicle.

### MOJ-DEV-10: Any attempt to predict the future is likely to be wrong

This includes estimates of work - if they are to be used for assigning budget or predicting delivery dates,
they should always come with a level of confidence, or a best/worst case range (e.g. "between x and y days"
or "maybe x days, but I'm only 50% confident of that").

The larger the chunk of work you're estimating, the more inaccurate you will be - so if it doesn't fit into
a single sprint, break it down until it does.

### Language-specific principles

The page's principles for one language, unnumbered: they apply only where a service uses that language.

#### Ruby-specific principles

##### Handle exceptions in Ruby at application level, not component level

**Note**: This differs slightly from the Python principle in wording and philosophy.

Don't swallow exceptions in your libraries, let them propagate up to the application.
It's usually only there that sufficient context exists to decide upon the appropriate action.

Exceptions are for the unexpected & unhandleable, not flow control.

Always put specific exception types in rescue statements (unless you have good reason not to).

##### Use meta-programming with extreme caution

Unless done very carefully, meta-programming makes code harder to read, debug, and understand.
It also creates performance issues through purging method caches, etc. Just because you can meta-program
in Ruby, doesn't mean you should  - there's nearly always a better way.

#### Python-specific principles

##### Handle exceptions in Python at application level, not component level

**Note**:This differs slightly from the related Ruby-specific principle in wording and philosophy.

Don't swallow unexpected open type or base type exceptions in your libraries, let them propagate up
to the application. It's usually only there that sufficient context exists to decide upon the
appropriate action. Always specify an exception type in a try/except unless there is a good reason not to.

##### PEP 8

Always try to follow [pep8 code style](https://www.python.org/dev/peps/pep-0008/) and
consider the [Zen of Python](https://www.python.org/dev/peps/pep-0020/).

## Frontend Development Principles

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/frontend-development-principles>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/principles/frontend-development-principles.html.md.erb>
- **Last reviewed**: 2026-02-20
- **Review every**: 1 months
- **Owner channel**: #operations-engineering-alerts

This document lists some principles that developers at MOJ are strongly
encouraged to follow when implementing a service’s frontend. These principles
aren’t mandatory, but you should be able to provide a good argument if you
choose to depart from them.

These principles are in addition to [MoJ Development Principles](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/development-principles)

### MOJ-FE-01: Follow Government Service Design Manual

The most important set of recommendations you really should follow is from the [Government Service Design Manual](https://www.gov.uk/service-manual), not only because the service
you’re designing will be assessed against it 3 times before going Live, but also
because it covers the broad principles and is generally right. What follows are
MOJ-specific recommendations.

### MOJ-FE-02: Make your service accessible

In the UK, the [Public Sector Bodies Accessibility Regulations](https://www.gov.uk/guidance/accessibility-requirements-for-public-sector-websites-and-apps) mean we are legally required to make sure our digital services meet level AA of the latest version of the [Web Content Accessibility Guidelines](https://www.w3.org/TR/WCAG22/).

You should make efforts to ensure what you are designing and developing is accessible as you go, rather than waiting until the end to think about and test for accessibility.

Some things you can do as a designer or developer include:

- Using the [GOV.UK design system components](https://design-system.service.gov.uk/) as much as possible. These have all been carefully built and tested to be as accessible as possible.
- Using automated accessibility testing tools. These tools can help you catch 20-30% of accessibility issues early. The rest require manual testing by people. Links to popular options are provided in the further resources section.
- Ensuring all of your colours provide good colour contrast.
- Providing a descriptive page title on each page.
- Using logical heading structures.
- Writing meaningful link texts.
- Ensuring images have appropriate alt text.
- Making sure you can access all parts of your service just using the keyboard alone.
- Making sure the site accommodates browser zooming up to 400% without any loss of content or functionality.

Further details on these points can be found in this guide to [content accessibility](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/content-accessibility.aspx?csf=1&web=1&e=xcZDJE).

If you feel comfortable, you should try testing your service using some of the assistive technologies built-into your computer. Testing with a screen reader is a good way to check for issues that might affect other assistive technologies as well.

These resources will help you get started with screen reader testing:

- [Desktop Screen Readers Survival Guide - Basic Keyboard Shortcuts](https://dequeuniversity.com/screenreaders/survival-guide)
- [Desktop Screen Readers Forms Guide](https://dequeuniversity.com/screenreaders/forms-guide)

#### MoJ Digital Accessibility Team

The MoJ has an in-house digital accessibility team that can support you with your accessibility needs. They provide consultancy, training and run an accessibility champions network. These services can be used at no cost to your team. They can also help you arrange a full accessibility audit using our approved external supplier. There is normally a cost for that service.

- [Digital Accessibility Team - what we do](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/digital-accessibility-team-what-we-do.aspx?csf=1&web=1&e=gBFvQA)
- [Accessibility consultancy service](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/accessibility-consultancy-service.aspx?csf=1&web=1&e=ddI9hd)
- [Accessibility training courses](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/accessibility-training-courses.aspx?csf=1&web=1&e=NUjm99)
- [Accessibility training recordings](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/accessibility-training-webinar-recordings.aspx?csf=1&web=1&e=IbZtVr)
- [Accessibility Champions Network at MoJ](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/accessibility-champions-network.aspx)
- [Get an accessibility audit](https://justiceuk.sharepoint.com/sites/knowthething/SitePages/Get-an-accessibility-audit.aspx)

#### Further resources

- [What you need to know about the new version of the Web Content Accessibility Guidelines (WCAG)](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/what-you-need-to-know-about-the-new-version-of-the-web-content-accessibility-guidelines.aspx?csf=1&web=1&e=78BjiZ)
- [What projects and service teams need to do about accessibility](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/what-projects-service-teams-do-about-accessibility.aspx?csf=1&web=1&e=fYSxdN)
- [How to test for accessibility](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/how-to-test-for-accessibilty.aspx?csf=1&web=1&e=Jvscyw)
- [Write an accessibility statement](https://justiceuk.sharepoint.com/:u:/r/sites/knowthething/SitePages/write-accessibility-statement.aspx?csf=1&web=1&e=CVSpHD)
- [Axe accessibility testing tool](https://www.deque.com/axe/)
- [Pa11y accessibility testing tool](https://pa11y.org/)
- [Accessibility Insights accessibility testing tool](https://accessibilityinsights.io/)
- [WAVE accessibility testing tool](https://wave.webaim.org/)

### MOJ-FE-03: Make it easy to change your code for copy and translation

All the user-facing text in your application should be in the same place in the
code, typically in templates. This includes conditional content and error
messages. It makes this easier for a content designer to check and modify the
application’s copy. Also make sure your service is easy to translate in another
language.

### MOJ-FE-04: Support as many browsers as possible

Your site is expected to work on all the browsers listed in the [Verified Browsers](https://www.gov.uk/service-manual/user-centred-design/browsers-and-devices.html) page in the service manual, but try to include as many browsers as
possible on top of that list. A browser with 0.1% market share accounts for
50,000 visitors a month on GOV.UK. Avoid [browser sniffing](https://www.sitepoint.com/why-browser-sniffing-stinks/). Instead, use
feature detection. That will also result in your site being forwards compatible.

### MOJ-FE-05: Use responsive design

Make the content of your pages flow nicely with any screen size: use media
queries, prefer relative units and use fluid grid layouts. Get some help from
your team’s visual designer if you’re not sure what a page should look like at
a specific resolution.

### MOJ-FE-06: Use progressive enhancement

Design pages with the lowest common denominator of browser functionality in mind
 (ie, HTML4, no JavaScript, no CSS), then build styling and behaviour on top.
 Make sure that any scripting or styling you add isn’t essential to the use of
 the service.

### MOJ-FE-07: Don’t optimise prematurely

Optimising web pages for speed can lead to very complex code that breaks
fundamental principles like separation of style and content. Only optimise if
you have evidence that current front-end performance is detrimental to the use
of the service

### MOJ-FE-08: Work with your team

You should establish a close relationship with your team’s visual designer and
content designer. Things can get waterfally when you expect things to happen in
order: designer designs designs, content designer provides copy, you implement.
That doesn’t work. Constant feedback and interactions work much more efficiently.

You should make sure your designer provides multiple designs, or at least checks
the various layouts you will implement for small screens, no JS, etc.

### MOJ-FE-09: Don’t make too many assumptions on user behaviour

You are not the user. You can only make assumptions on how your site will be used by its intended audience. Often they’ll be wrong. If you’re not convinced, go to a user-testing session and you’ll understand.

Listen to the user researcher in your team, they know more than you. Analytics also provides insight on site usage, but they don’t replace watching people use your service.

### MOJ-FE-10: Be conservative in your choice of technology (frameworks, build tools, languages)

There are many many possible technologies, tools or libraries you may be familiar
with, or interested in trying out. Eg, SASS, Grunt, CoffeeScript, TypeScript,
EcmaScript 6, Polymer, etc. Keep in mind that your code should still be
maintainable long after you’ve left. You have to be confident that the
technology you want to use is likely to still be around a few years into the
future: whether devs will be familiar with it or will have heard of it, whether
documentation will still exist, and new versions are backwards compatible, etc.
If in doubt, ask the community. jQuery, Grunt and SASS are currently widely used
across departments and are considered OK.

### MOJ-FE-11: Beware of single-page apps

It’s very difficult to design single-page apps (**SPA**) that are accessible,
browser-independent, offer the benefit of progressive enhancement, and are
search-engine friendly. That’s why they’re rare in Government. Before deciding
to implement one you need to be absolutely sure that all your users will be able
to use the service whatever their device. Most often SPAs will be implemented
for internal services for which the lowest-common technology is somehow high
enough to allow them.

### MOJ-FE-12: Write unit tests

For fine-grained inputs-results tests of your JS functions, especially ones that
don’t have side-effects like modifying the DOM ([example from Send money to a
prisoner](https://github.com/ministryofjustice/money-to-prisoners-send-money/blob/master/mtp_send_money/apps/send_money/tests/test_functional.py#L121)). In general there won’t be much
“pure” JS code in your app, so there won’t be many of these.

### MOJ-FE-13: Write functional tests

Functional tests replicate user journeys. Cover all possible journeys, not just
the happy path.

- There should be many of them and they should be run every code change.
- They should be expressed in an easy-to-read form (Eg. [Money to prisoners](https://github.com/ministryofjustice/money-to-prisoners-cashbook/blob/master/mtp_cashbook/apps/cashbook/tests/test_functional.py#L260), [Prison visits](https://github.com/ministryofjustice/prison-visits/blob/master/spec/features/unexpected_journey_spec.rb#L56))
- You should preferably use your back-end test harness (eg, rspec, unittest) so
that all the application’s tests are in the same place. Most support browser-based
tests using webdriver.
- Don’t just check the text contents of a page, but also check the computed CSS
(eg. [Money to prisoners](https://github.com/ministryofjustice/money-to-prisoners-cashbook/blob/master/mtp_cashbook/apps/cashbook/tests/test_functional.py#L108)).

BDD (using [cucumber](https://cucumber.io/) or any other human-readable way to
write tests) will only work if your team has the right workflow for it. Unless
you have someone else (ideally your product manager) committed to writing the
tests and checking that they pass, you’ll waste time writing code to translate
your tests into code, instead of writing it directly.

**Visual tests**: automatically generating screenshots from a user journey script, and comparing with reference images. Ideal, but hard. You’ll have to regenerate your reference images every time the design changes, ideally from images supplied from your designer and not from your own implementation.

### MOJ-FE-14: Use the right tools

When writing your code, you’ll be checking your results and debugging them in
your favourite browser. Make sure you also check on the most common browsers.
You may find that one type of browser is best for debugging, but don’t forget to check
Chrome, Edge, Safari or Firefox as often as possible. Tools like [BrowserStack](https://www.browserstack.com/) let you test across multiple environments, and [virtual machines](https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/device-mode/testing-other-browsers) can help you verify behaviour in older browser versions.

### MOJ-FE-15: Implement SEO and semantic markup

Apart from internal sites and ones that are on service.gov.uk (which should block
web spiders), you should make your pages easy for robots to understand. Following
the service standards gives you the basics of SEO, but sometimes is makes sense to
do more, like using semantic markup so that search engines are able to find things like a court’s opening time, an address. [Schema.org](https://schema.org/) is currently gaining in popularity and is worth looking into.

## Interoperability - the sovereignty of shared language

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/interoperability>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/principles/interoperability.html.md.erb>
- **Last reviewed**: 2026-08-24
- **Review every**: 6 months
- **Owner channel**: #developer-experience-alerts

The page is an essay on interoperability; its section "Interoperability best practice in 2026" holds the practices, numbered here. The rest of the page follows them.

### MOJ-INT-01: Design for the interface, not the implementation

An API is a **contract**, not an implementation detail. It should be designed as if the implementation behind it were entirely opaque and entirely replaceable, because eventually it will be.

This principle’s ethical dimension is to commit to future maintainers, integrators, and systems that the interface will remain stable even as the internals evolve. Implementation involves complying with the points listed below.

Version your APIs explicitly and maintain backwards compatibility within a major version. When breaking changes are unavoidable, provide transition periods that dependent systems can adapt without crisis.

Document using OpenAPI 3.x specifications maintained in version control alongside the code. Documentation should be treated as a first-class deliverable rather than an afterthought generated post-hoc by automated tooling.

Design error responses with the same rigour applied to success cases. [RFC 9457 (Problem Details for HTTP APIs)](https://www.rfc-editor.org/info/rfc9457/) provides a standard format that reduces the interpretive burden on consuming systems.

Avoid exposing internal implementation details through the API surface. These include database primary keys, internal service names, or implementation-specific status codes that couple consumers to accidental rather than essential characteristics.

### MOJ-INT-02: Embrace hypermedia

When applying the **HATEOAS** (Hypermedia as the Engine of Application State) constraint within REST, API responses should include links to related resources and available actions.

This helps clients to navigate the API dynamically rather than hard-coding URL structures.

Implementation should be actioned where the complexity is warranted.

### MOJ-INT-03: Security as a standard

The [NCSC's Securing HTTP-based APIs](https://www.ncsc.gov.uk/collection/securing-http-based-apis) collection, updated in April 2025, provides detailed guidance on authentication, threat modelling, testing and API lifecycle security that should be mandatory reading for teams building public-facing services.

- [OAuth 2.0](https://auth0.com/intro-to-iam/what-is-oauth-2) with Proof Key for Code Exchange (**PKCE**) for public clients
- mutual TLS for service-to-service communication (where the sensitivity of the data warrants it)
- rate limiting and abuse detection as standard rather than optional hardening

The [PCI DSS v4.0.1](https://www.pcisecuritystandards.org/document_library/?category=pcidss) (January 2025) mandates encryption, access control, network segmentation for any system handling payment card data.

### MOJ-INT-04: Event-driven architecture and asynchronous standards

Modern distributed systems are event-driven to an extent that synchronous request-response patterns cannot adequately capture.

The [AsyncAPI](https://www.asyncapi.com/en) specification language for event-driven interfaces supports Kafka, MQTT, WebSockets and other asynchronous transports. It recognises the limits of REST for systems where the producer of an event should not wait for its consumers to acknowledge receipt.

- document your event schemas
- version your message formats
- Kafka topics are asynchronous APIs and should be given the same attention as a public REST API

### MOJ-INT-05: UK government interoperability standard

The UK government's [Open Standards principles](https://www.gov.uk/government/publications/open-standards-principles/open-standards-principles) mandate the specification of open standards in IT requirements unless there is a clear reason which requires government APIs be made available.

IT projects should be flexible and avoid vendor lock-in. Smaller, component-based projects achieve this by using open standards. Larger, higher-risk projects achieve this by using mature open standards with broad market support.

The [TCoP](https://www.gov.uk/guidance/the-technology-code-of-practice) embeds this as a requirement, not a recommendation. The practical implementation of this principle requires genuine enforcement.

Procurement language, evaluation criteria and contract structures should test for interoperability rather than accepting partial implementations, proprietary extensions, or tightly coupled integrations that create hidden ‘lock-in'.

Supplier due diligence must include architecture review - a claim of REST compliance that conceals non-compliant bespoke authentication schemes and non-standard pagination.

### MOJ-INT-06: Infrastructure as code – reproducing the environment

Interoperability should be easily reproduced where it is applied. A system that behaves differently across environments, development, staging, production, is not interoperable with itself, let alone with others.

Infrastructure as code (**IaC**) defines and manages infrastructure through version-controlled configuration rather than manual provisioning. As a discipline, it makes consistent, auditable, reproducible environments possible.

[UK Export Finance](https://www.ukexportfinance.gov.uk/) recently modernised its API management infrastructure using IaC principles, demonstrating the concrete benefits.

- reduced operating costs
- faster deployment times
- improved governance through standardised request bodies and responses
- enhanced security through automated configuration management

### The rest of the page

#### Legacy architecture – the “Tower of Babel”

In the biblical story of the Tower of Babel, a deity (alarmed by humanity’s sheer ambition and capability for unified purpose) decides to sabotage their means of communication by making different groups speak different languages.

It’s a parable that any senior engineer attempting to reconcile the output of a bespoke SOAP endpoint with a JSON-native microservice will recognise.

**Interoperability** is software engineering's answer to the post-Babel situation. It takes systems designed in different times, by different organisations, for different purposes, and under different assumptions, and initiates collaboration between them.

Open standards are the grammar of that collaboration - not imposed, but a negotiated consensus which facilitates mutual understanding.

>Interoperability is not a technical nicety. It is the infrastructure upon which trust (between institutions, citizens and the state, the present and the future) is  built.

This document is neither a style guide nor a glossary. It is an attempt to think seriously about what interoperability means now, given the proliferation of AI agents and the increasing overlap of digital and physical spaces.

How do you build systems that do not become islands, fiefdoms, or completely dependent on a single supplier?

#### The meaning of 'open'

##### Open source and open standards – a real distinction

**Open source** and **open standards** are not synonyms, although they are related in certain contexts.

Open source is a **practice** - the release of source code under terms permitting modification and redistribution.

Open standards are **specifications** - formal, publicly available documents that define how systems should behave at their interfaces, independently of how any implementation chooses to realise that behaviour internally.

An open standard may be implemented in proprietary software, but a piece of open-source software may implement no standards of any interoperability value whatsoever.

The European Commission's [European Interoperability Framework (**EIF**)](https://interoperable-europe.ec.europa.eu/collection/iopeu-monitoring/european-interoperability-framework-detail) specifies that open standards should be available freely or for minimal cost to enable usage, copying and distribution while minimising discrimination.

The UK government's [Open Standards principles](https://www.gov.uk/government/publications/open-standards-principles/open-standards-principles) define the following criteria

- collaboration among interested parties rather than individual suppliers
- transparent decision-making reviewed by subject matter experts
- royalty-free licensing irrevocable under normal conditions
- compatibility with both open source and proprietary licensed solutions

These are not isolated instances. When the state of Massachusetts drafted its open standards policy, it described specifications readily accessible to the public, developed through an open community process and ratified by a standards organisation.

The words 'open community process' are particularly important as standards developed within a restricted environment (like Slack workspaces) cannot be considered open in any meaningful sense.

##### The governance imperative

The political economy of standardisation is more complicated than it might first appear. Open standards may employ licence terms designed to protect against the “embrace and extend gambit”, where an organisation adopts a standard and then extends it with proprietary features.

This can lead to a situation where full implementation is dependent on a specific product.

Standards-developing organisations such as the [Organization for the Advancement of Structured Information Standards (**OASIS**)](https://www.oasis-open.org/), the [Internet Engineer Task Force (**IETF**)](https://www.ietf.org/) and the [International Organization for Standardization (**ISO**)](https://www.iso.org/home.html) exist partly to police this tendency.

Request for Comments (**RFC**) documents and formal processes represent the engineering profession's collective attempt to guard against enclosure.

>The "embrace-and-extend gambit" is the digital enclosure movement. The conversion of shared infrastructure into private rent.

#### Open standards - the current landscape

##### API standards

RESTful APIs (documented via [OpenAPI](https://swagger.io/)) remain the foundation for many web-facing system integrations, in large part due to the dominance of English as a global business language.

The UK government's Technology Code of Practice [(**TCoP**)](https://www.gov.uk/guidance/the-technology-code-of-practice) mandates that RESTful APIs follow Open API standards, use clear HTTP methods and provide pagination, filtering and rate limiting.

[GDS API standards](https://www.gov.uk/guidance/gds-api-technical-and-data-standards) have also been used by public sector bodies to create their own guidance and specify HTTPS/TLS 1.3 as a minimum, (with TLS 1.2 only permitted in exceptional circumstances).

REST's dominance, however, has become contested by emerging architectural patterns that reflect the genuine complexity of modern distributed systems.

Google's [Remote Procedure Call framework (**gRPC**)](https://grpc.io/) uses HTTP/2 as transport and protocol buffers as its message format. It provides low-latency, high-performance communication for microservices architectures and can lower cumulative costs/effects over using JSON-over-HTTP.

[AsyncAPI](https://www.asyncapi.com/en) has a similar architecture to OpenAPI and gives event-driven architectures, the Kafka topics, MQTT brokers and WebSocket connections that constitute the nervous system of real-time platforms.

##### GraphQL

[GraphQL](https://graphql.org/) offers client-defined bespoke queries of a precision and expressivity that REST's resource model cannot easily replicate.

However, adopting GraphQL generates its own interoperability challenges, as a schema is inherently specific to its implementation (while a REST API's alignment with HTTP semantics is not).

Schema federation (stitching multiple GraphQL services into a coherent whole) must then be used to maintain coherence across a distributed graph (which can easily fragment).

##### Model context protocol

The widespread adoption of [Model Context Protocol (**MCP**)](https://modelcontextprotocol.io) has possibly been the most consequential recent development in open standards.

MCP supports a standardised method for AI agents and large language models (**LLM**) to discover and connect to external data sources and tools.

AI capabilities act as MCP clients and request data and functionality from MCP servers that describe their capabilities in machine-readable form.

The UK government's guidance on AI-ready datasets cites MCP and agentic workflows as a modern approach to data interoperability.

The significance of MCP is more than just technical. It represents a bid to prevent the fragmentation of the AI tooling landscape along proprietary lines - to establish a common language for human-AI-system interaction before the ecosystem divides into incompatible dialects.

Whether it succeeds will depend less on the quality of the specification, than on the political economy of adoption.

#### Layers of the interoperability stack

##### Technical interoperability

Technical interoperability concerns the transport protocols, the data formats, the message structures that enable systems to exchange bits successfully at the most basic level.

- HTTPS with proper TLS configuration
- JSON or XML with agreed schemas
- OAuth 2.0 and OpenID Connect for authentication and authorisation*

*This combination can create genuinely portable, pluggable application ecosystems. A good example from the healthcare sector is the [SMART on FHIR specification](https://docs.smarthealthit.org/).

The principle of statelessness in RESTful design requires that every request contains all information necessary for its processing, with no further context required.

Statelessness is both a technical constraint and an academic discipline. Systems communicating across organisational and temporal boundaries cannot assume shared state, shared memory, or shared understanding. Each request is its own complete proposition.

##### Semantic interoperability

Achieving technical interoperability is, in a sense, easy. Two systems can exchange JSON messages if they are correctly formatted.

Semantic interoperability requires agreement not just on format but on meaning, on what the data denotes, how it should be interpreted and what inferences may legitimately be drawn from it.

The strongest interoperability workflows should aim to preserve not merely geometry or raw data but assemblies, material definitions, metadata tags and behavioural rules (the full semantic content of the artefact, not merely its surface representation).

In the healthcare domain, the Fast Healthcare Interoperability Resources standard [**HL7 FHIR**](https://fhir.hl7.org/fhir/index.html) is being adopted widely because it is open-access, well-documented and built upon well-established technologies (including RESTful APIs, XML, and JSON). This makes it accessible to developers without being healthcare IT specialists.

FHIR profiles and implementation guides add a further layer of semantic precision by marrying the base standard with established terminologies such as [SNOMED CT](https://standards.nhs.uk/published-standards/snomed-ct) (an international standard for clinical terminology) and [LOINC](https://loinc.org/) (the international standard for identifying health observations, measurements, and documents).

##### Organisational interoperability

No standard survives contact with organisational reality without modification.

Interoperability between systems is, in the end, interoperability between the organisations that build and maintain those systems.

The UK government's experience with cross-departmental data integration offers instructive examples: a DSIT team attempting to align privacy notices across multiple departments found that the process consumed more than a year before AI-based analysis of consultation data could even begin.

This was not due to technical complexity but to the difficulty of cross-organisational coordination.

>A standard without governance is a map without roads. An API without organisational alignment is a telephone with no one on the other end.

#### Interoperability best practice in 2026

The six practices in this section are `MOJ-INT-01` to `MOJ-INT-06` above.

#### The political economy of interoperability - why good standards fail

Most interoperability failures are not technical, but political, economic and organisational in origin.

A technically impeccable standard requires vendors with the incentive to implement it fully.

A government digital transformation programme that mandates open standards but lacks the technical capacity to assess compliance will produce documents rather than outcomes.

The incentive structures of the technology industry are not, in their natural state, aligned with interoperability. Lock-in is profitable; compatibility is often not.

96% of codebases now contain open-source components and 77% originate from open source (a genuine structural shift) but it does not automatically produce interoperability.

Open-source components may implement proprietary protocols, yet open standards may be implemented incompletely or idiosyncratically.

>Every act of genuine interoperability is a small political victory: a refusal to allow the private to subsume the commons.

The engineer's role in this landscape is not merely technical. It is political in the most constructive sense, and includes

- advocacy for architectures that resist enclosure
- an insistence on documenting interfaces as public contracts
- the willingness to invest in the unglamorous work of standards compliance
- accruing dividends slowly and diffusely rather than immediately and visibly

#### Conclusion - the "interoperable utopia"

The "interoperable utopia" could be described as the idea of a seamless, frictionless, vendor-neutral digital common space. Every system speaks fluently to every other, data moves naturally across organisational boundaries, citizens only provide their information once and it flows to wherever it is legitimately required.

It may be an idea that hasn’t been fully realised, but it can still be useful.

An engineer builds an API to the [OpenAPI specification](https://swagger.io), documents it with genuine care, versions it with contractual rigour, implements [OAuth 2.0](https://auth0.com/intro-to-iam/what-is-oauth-2) correctly rather than inventively, exposes events via [AsyncAPI](https://www.asyncapi.com/en) and registers tools for AI agents via [MCP](https://modelcontextprotocol.io).

This engineer is moving the system, incrementally but materially, to realise it’s full potential.

An engineer who does the opposite (hard-codes URLs, exposes database internals through the API surface, deploys without documentation, couples consumers to implementation details without any thought to the ongoing maintenance of the system) is moving in the other direction.

The decision to adopt open standards is a decision about who owns the future of a system: a single vendor, or the community of its users.

The decision to document interfaces publicly is a decision about transparency and accountability.

The decision to build for interoperability is a decision about whether the work one is doing is genuinely in service of the people who will ultimately depend upon it.

These are not small decisions. They compound over time and their consequences are felt not just by the engineers but by citizens, patients, civil servants, and future developers who will live with what we have already built.

#### Key standards and reference documents

[OpenAPI Specification 3.x, foundation for RESTful API documentation and tooling](https://swagger.io)

[AsyncAPI 3.0, specification language for event-driven and asynchronous interfaces](https://www.asyncapi.com/en)

[Model Context Protocol (**MCP**), open standard for AI agent and LLM tool integration](https://modelcontextprotocol.io)

[gRPC / Protocol Buffers, high-performance RPC for microservices inter-communication](https://grpc.io/)

[RFC 9457 Problem Details for HTTP APIs](https://www.rfc-editor.org/info/rfc9457/)

[OAuth 2.0 / OpenID Connect, authentication and authorisation for API security](https://auth0.com/intro-to-iam/what-is-oauth-2)

[HL7 FHIR UK Core v4.0.0, semantic interoperability standard for health data exchange](https://fhir.hl7.org/fhir/index.html)

[UK Government Open Standards principles (Cabinet Office), mandatory procurement policy](https://www.gov.uk/government/publications/open-standards-principles/open-standards-principles)

[NCSC Securing HTTP-based APIs Collection (April 2025), security baseline for UK public sector](https://www.ncsc.gov.uk/collection/securing-http-based-apis)

[GDS Technology Code of Practice, overarching framework for government digital services](https://www.gov.uk/guidance/the-technology-code-of-practice)

[PCI DSS v4.0.1 (January 2025), security requirements for payment-handling APIs](https://www.pcisecuritystandards.org/document_library/?category=pcidss)

[European Interoperability Framework (EIF)](https://interoperable-europe.ec.europa.eu/collection/iopeu-monitoring/european-interoperability-framework-detail)

[Organization for the Advancement of Structured Information Standards (**OASIS**)](https://www.oasis-open.org/)

## Justice Digital software engineering standards: Guiding principles

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/justice-digital-software-engineering-standards>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/justice-digital-software-engineering-standards.html.md.erb>
- **Last reviewed**: 2026-03-11
- **Review every**: 6 months

### MOJ-ENG-01: Consistency

uniform practices across projects using standardised frameworks, libraries and coding styles

### MOJ-ENG-02: Readability

code should be self-explanatory

### MOJ-ENG-03: Sustainability

design for future changes

### MOJ-ENG-04: Security

protect data systems from vulnerabilities and apply secure coding from the start

### MOJ-ENG-05: Performance

optimize for efficiency without sacrificing clarity

## Engineering AI Governance Framework: Principles of responsible AI

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/ai-governance-framework>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/governance/ai-governance-framework.html.md.erb>
- **Last reviewed**: 2025-12-12
- **Review every**: 3 months
- **Owner channel**: #tda-and-solution-surgery

The Ministry of Justice (MOJ) is committed to using Artificial Intelligence (AI) in an ethical, trustworthy and transparent way that supports our public service mission. To provide clear guidance for the practical implementation of AI and AI tooling across MOJ engineering projects, we have created this ramework, which builds on the existing [AI and Data Strategy Framework](https://mojdigital.blog.gov.uk/2025/06/05/principles-to-practice-launching-the-ministry-of-justice-ai-and-data-science-ethics-framework/) and [AI Action Plan for Justice](https://www.gov.uk/government/publications/ai-action-plan-for-justice). It provides practical principles to guide our use of AI and, mechanisms for governance and oversight within engineering. It does not replace legal compliance as the MOJ remains accountable for the reliability, quality, and safety of its services (regardless of AI involvement).

This framework must be used to guide all AI initiatives, including AI systems, models and tooling.

In this framework, the term AI tools refer to an AI enabled engineering tool, such as GitHub Copilot. AI systems is used as a catch term to cover any bespoke solution built in-house that integrates a form of AI. An AI model refers specific models like large language models or machine learning models.

When developing or utilising AI models directly, the [MOJ Data Science and AI ethics framework](https://justiceuk.sharepoint.com/sites/MoJAIDataEthicsHub/SitePages/Home.aspx?csf=1&web=1&e=anTPYF&CID=097adc46-d51f-4140-90a9-9792b4a83d15) should be consulted. Further information including learning resources can be found on the [AI Data Science Ethics Hub sharepoint site](https://justiceuk.sharepoint.com/sites/MoJAIDataEthicsHub/SitePages/Home.aspx?csf=1&web=1&e=anTPYF&CID=097adc46-d51f-4140-90a9-9792b4a83d15) (non-public facing). Testing requirements are specified on the government [AI Testing and Assurance Framework](https://testing-ai-standards.github.io/cross-gov-ai-testing-framework/) site.

### MOJ-AI-01: Lawfulness and public benefit

Use of AI must be within the law and regulations (data protection, equality, human rights) and align with the MOJ’s public service mission.

### MOJ-AI-02: Human in the loop

Clear responsibility should be assigned for the outcomes of AI systems and tooling throughout the development, deployment and use. A named person must be identified as accountable for an AI model’s performance, decisions and compliance.

### MOJ-AI-03: Fairness and non-discrimination

AI-based decisions must not disadvantage individuals or groups on the basis of protected characteristics. Build in human checks of datasets and algorithms to detect and mitigate bias.

### MOJ-AI-04: Transparency

Internal documentation about each AI system, tool and model (including its design, purpose and limitations) should be maintained and readily available for review.

### MOJ-AI-05: Privacy and security

There must be no ingestion of personal data or sensitive security data by AI unless the AI system has been reviewed and approved by the Technical Design Authority.

### MOJ-AI-06: Reliability and safety

Ensure AI systems and models are well-developed, thoroughly tested, and resilient before deployment and throughout use. This includes verification that outputs are accurate and error rates are within acceptable bounds. AI systems should fail safely, defaulting to human control when encountering conditions outside their scope. Please see the [AI ethics framework](https://justiceuk.sharepoint.com/sites/MoJAIDataEthicsHub/SitePages/Home.aspx?csf=1&web=1&e=anTPYF&CID=097adc46-d51f-4140-90a9-9792b4a83d15) and [AI testing guide](https://testing-ai-standards.github.io/cross-gov-ai-testing-framework/) for further details in this.

### MOJ-AI-07: Continuous monitoring

Perform regular audits and performance reviews to verify that all AI systems, models and tooling maintain compliance with these principles throughout their operational life.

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
