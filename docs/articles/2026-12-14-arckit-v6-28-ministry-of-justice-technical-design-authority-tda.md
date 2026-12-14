# Ministry of Justice Technical Design Authority (TDA): Prepare Your Submission with ArcKit v6.28.0

**Ministry of Justice (MoJ) project teams send their proposals to the department's [Technical Design Authority](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-architectural-alignment) (TDA) using a submission template, which asks how a proposal meets criteria in three areas: architecture, security and data. ArcKit v6.28.0 adds nine commands to help you prepare. Draft your answers to the template's 17 items, and check your use of AI, your hosting, your code, your APIs and any open source product against the MoJ's guidance. When you're ready to go live, draft your runbook and plan your support out of hours.**

**Before you start:** these commands are unofficial and experimental. The Ministry of Justice didn't make them, hasn't checked them and doesn't endorse them. Each document they write is an AI-assisted draft for your team to review, and the decisions stay with your team and the TDA. The MoJ's [Engineering AI Governance Framework](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/ai-governance-framework) says "As of December 2025, only MOJ-approved AI tools are permitted on MOJ devices", and Claude Code isn't on the list it gives. Check with your area's AI governance champion before you use ArcKit for MoJ work.

*Mark Craddock*

---

## What is the Ministry of Justice Technical Design Authority?

The MoJ publishes its [technical guidance](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance) on its Developer Portal for anyone to read. Its governance section explains what the TDA asks of a proposal. On 13 December 2026 it had:

- **[Architectural alignment](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-architectural-alignment):** seven items, from "Re-use before buy, buy before build" to "Use open standards".
- **[Data alignment](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-data-alignment):** four items, from treating data as an asset to meeting data regulations.
- **[Security alignment](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-security-alignment):** six items, from a security assessment to Secure by Design.

For each item, the guidance explains what it means, why it matters and how a team can meet it, and names the Technology Code of Practice points it covers. Work that uses AI has a further step. The [Engineering AI Governance Framework](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/ai-governance-framework) says it goes to the Solution Surgery first and then to the TDA, which "must sign off the project before it can be launched".

## What can you do with ArcKit's Ministry of Justice commands?

[ArcKit](https://arckit.org/) is an open-source toolkit that runs inside an AI coding assistant and writes architecture and governance documents. The nine MoJ commands are an optional add-on. Use the ones you need. Each saves a document in your project, and you can run it again as your proposal changes.

### Draft your TDA submission

`/arckit-uk-moj:uk-moj-tda`

- **Answer all 17 items** in the architecture, data and security sections, with a few short points for each, ready to copy into the MoJ's own template.
- **See the evidence** behind each answer, and what would close any gap.
- **Show the Technology Code of Practice points** each answer covers.
- **Get ready to present** with a checklist, and a place to record what the TDA decided.
- **Include your code** by adding `--repo` and the path to a copy on your machine. ArcKit reads the files and doesn't run any of it.
- **Build on your other MoJ documents.** Where you've run the hosting, AI governance, engineering, API or open source commands, the answers draw on what they found.

Read the [TDA submission guide](https://arckit.org/guide/uk-moj-tda.html).

### Check your use of AI against the MoJ's framework

`/arckit-uk-moj:uk-moj-ai-governance`

- **Assess an AI system, model or engineering tool** against the framework's seven principles of responsible AI, its accountable roles, its rules for AI tools, and its practices for data, testing, monitoring and documentation. ArcKit's checklist splits these into 27 items.
- **List the AI tools** your team builds with, and any AI service inside your product, against the framework's list of approved tools.
- **Plan the tests** the framework asks for before deployment: performance, fairness, stress and scenario, adversarial, and human review of results.
- **See your route to launch:** the Solution Surgery, the TDA presentation and the TDA's sign-off.

Read the [AI governance guide](https://arckit.org/guide/uk-moj-ai-governance.html).

### Decide where to host your service

`/arckit-uk-moj:uk-moj-hosting`

- **Start from the MoJ's default.** The [hosting standard](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/hosting) says "At MOJ you must use the Cloud Platform to host your service by default, unless you're advised otherwise by a member of the hosting team."
- **See what decides it,** using the portal's guide to [choosing a hosting platform](https://developer-portal.service.justice.gov.uk/guidelines/choosing-hosting): whether your service runs in a container, needs the Public Services Network (PSN) or Amazon EC2, is a legacy service or is a simple static site.
- **Let ArcKit check your code** for a Dockerfile, Helm charts or Terraform, by adding `--repo`.
- **Take a list of questions to the hosting team,** and the evidence for the TDA's "Cloud First" item.

Read the [hosting decision guide](https://arckit.org/guide/uk-moj-hosting.html).

### Adopt the MoJ's principles

`/arckit-uk-moj:uk-moj-principles`

- **Add up to six sets of principles** to your project, in the MoJ's own words: the seven architecture items the TDA asks about, the [10 development principles](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/development-principles), the [15 frontend development principles](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/frontend-development-principles), the [interoperability practices](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/interoperability), the [software engineering guiding principles](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/justice-digital-software-engineering-standards) and the seven principles of responsible AI.
- **Check your designs against them.** ArcKit's design review commands use them from then on.
- **Decide what happens to your own principles.** Keep them alongside, replace them, or see which MoJ principles they already cover.

Read the [principles guide](https://arckit.org/guide/uk-moj-principles.html).

### Check your code against the MoJ's engineering standards

`/arckit-uk-moj:uk-moj-engineering`

- **Check a repository** against the [Justice Digital software engineering standards](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/justice-digital-software-engineering-standards), the [front end engineering standards](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/justice-digital-front-end-engineering-standards), [versioning, ownership and updates](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/versioning-ownership-updates), [licensing](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/licencing-software-or-code), [naming](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/naming-things), and the portal's guidelines on [Dependabot](https://developer-portal.service.justice.gov.uk/guidelines/dependabot-guidelines) and [accessibility](https://developer-portal.service.justice.gov.uk/guidelines/accessibility-requirements). ArcKit's checklist splits these into 57 items.
- **Find every GitHub Action that isn't pinned** to a full commit SHA, with its file and line. The versioning page says pinning "secures against supply chain attacks".
- **Check your licence** is the MIT licence with the Crown Copyright (Ministry of Justice) notice the licensing page asks for.
- **See which of your dependency files Dependabot covers,** folder by folder.
- **Confirm the rest on GitHub.** ArcKit lists the settings only GitHub can show, such as branch protection, for you to check.

Read the [engineering standards guide](https://arckit.org/guide/uk-moj-engineering.html).

### Check your API against the MoJ's API standards

`/arckit-uk-moj:uk-moj-api`

- **Check one API** against the portal's [API design standards](https://developer-portal.service.justice.gov.uk/guidelines/api-design-standards) and the practices on the [interoperability](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/interoperability) page, from your OpenAPI or AsyncAPI specification, your code and your documents.
- **Find credentials in query strings.** The standards say "Never pass credentials in query strings". ArcKit says where one is without copying it.
- **See which error format your API uses.** The standards give their own format and the interoperability page recommends RFC 9457, so ArcKit accepts either and records the question for the guidance owners.
- **Look for an MoJ API you could reuse** in the portal's [Products & Services](https://developer-portal.service.justice.gov.uk/products) catalogue.

Read the [API standards guide](https://arckit.org/guide/uk-moj-api.html).

### Check an open source product before you use it

`/arckit-uk-moj:uk-moj-oss-product`

- **Rate a product** on the five criteria in [Using 3rd-party open source products](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/using-3rd-party-open-source-products): its community, how it handles security issues, community support, independent commercial support, and whether you'd need closed-source extras to run it at scale.
- **Check its licence,** and whether it's approved by the Open Source Initiative.
- **Get facts from the product's own public pages.** ArcKit reads them while the command runs and gives the address and date of each.
- **Work offline if you need to.** With no internet access, ArcKit lists what to check for each criterion, and where.
- **See the risk of each gap.** The page says "If it doesn't meet any one of them, you should understand what risks that presents and consider if that risk is acceptable". Whether to accept it stays with your technical architect and the TDA.

Read the [open source product guide](https://arckit.org/guide/uk-moj-oss-product.html).

### Decide whether you need support out of hours

`/arckit-uk-moj:uk-moj-operations`

- **Weigh up the need.** ArcKit sets the four kinds of issue that [Supporting services out of hours](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/out-of-hours) lists, such as danger to someone's life, against how well your service recovers by itself. The decision stays with your service owner.
- **Check your team can run a rota.** The page says "realistically this means at least six people, ideally eight", or a third party you can train. ArcKit works out each person's share of time on call.
- **Check the rota against the 10 core criteria the page lists,** such as how often each person is on call and whether they're paid for it.
- **Check how incidents reach whoever is on call.** The page says people on call "should never be contacted directly to report issues".
- **Test a planned code freeze** against the six conditions in [Avoid code freezes](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/code-freezes), which says teams "should avoid code freezes whenever possible".

Read the [out-of-hours support guide](https://arckit.org/guide/uk-moj-operations.html).

### Write your runbook

`/arckit-uk-moj:uk-moj-runbook`

- **Draft your runbook** in the format of [Documenting how your service is supported](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/documenting-how-your-service-is-supported): seven fields you must fill and nine optional ones, in the page's order.
- **Use shared contacts only.** The page says a contact "must not be the email address or phone number of an individual on your team". ArcKit uses shared ones and tells you about any personal contact it left out.
- **Keep it clear for whoever is on call.** The page asks for acronyms that "someone who has just been woken up at 3am" would understand, and ArcKit lists the ones it uses.
- **Set the review date when your team has checked it.** Until then, ArcKit marks it as waiting.
- **Get it ready to publish,** with no secrets, internal addresses or personal data in it.

Read the [runbook guide](https://arckit.org/guide/uk-moj-runbook.html).

## Common questions

### Can you use ArcKit for MoJ work?

Ask first. The framework lists four approved tools: Copilot Chat (secure version), Microsoft Copilot 365, ChatGPT Enterprise and GitHub Copilot. Claude Code isn't one of them. ArcKit also comes as a prompt pack for GitHub Copilot, the coding assistant, and these nine commands are in it (ArcKit doesn't run in Copilot Chat or Microsoft Copilot 365), but so far they've only been tested in Claude Code. The framework is reviewed every three months, so your AI governance champion will know the current position. The AI governance command lists the tool running it in its register of AI tools, and says whether it's on the list.

### What do you need to run it?

You need Claude Code 2.1.319 or later, which needs a paid Claude plan. If you want ArcKit to read your code, you'll need a copy of the repository on your machine. The open source command also needs internet access to read the product's pages.

### Where does your data go?

Claude reads your documents and any repository files ArcKit needs, so they're sent to the Claude service you use. The framework says "There must be no ingestion of personal data or sensitive security data by AI unless the AI system has been reviewed and approved by the Technical Design Authority", so keep both out. The commands don't read a document marked OFFICIAL-SENSITIVE or above, or a file that plainly holds personal data. They list it as not read, and read it only if you say the TDA has approved the AI tool for that data. ArcKit also comes with connections to outside research services. These nine commands don't use them, so switch them off with `/mcp` in Claude Code. The open source command also reads the product's own public web pages. Nothing is sent to ArcKit.

### How far can you rely on the results?

An AI model writes each answer, so close calls can differ from one run to the next. The framework says "Users must carefully review AI-generated outputs for accuracy", and that applies here too. Read the evidence before you use an answer. **Not evidenced** means ArcKit couldn't find proof either way, so you may still meet the item.

### What if the guidance changes?

ArcKit carries the MoJ's [technical guidance as published on 30 October 2026](https://github.com/ministryofjustice/technical-guidance/tree/14442f39d) and the [Developer Portal as published on 10 November 2026](https://github.com/ministryofjustice/ministry-of-justice-developer-portal/tree/549d2c0f4). Before it writes, each command checks for changes since then and reads the live page where something has changed. It also tells you when a page is past the review date the MoJ set for it.

### What about material that isn't public?

The guidance points to some documents that aren't public, such as the TDA Submission Template itself and the current list of approved AI tools. ArcKit marks anything that rests on them as waiting, and names the role that can confirm it.

### What if two MoJ pages disagree?

ArcKit quotes both and leaves the question to whoever owns the guidance. For example, the [hosting standard](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/hosting) says an existing legacy service should plan to move to the Modernisation Platform, while the newer [hosting guideline](https://developer-portal.service.justice.gov.uk/guidelines/choosing-hosting) suggests starting there with a plan to move to the Cloud Platform.

## Get started

**The Ministry of Justice commands arrive in ArcKit v6.28.0, which isn't released yet.** Until it is, the lines below won't find them. The [releases page](https://github.com/tractorjuice/arc-kit/releases) shows when it's out.

New to ArcKit? Run these two lines:

```bash
claude plugin install arckit-uk-moj --marketplace tractorjuice/arckit-claude
claude plugin enable arckit-uk-moj
```

The first installs ArcKit with the Ministry of Justice commands. They're switched off when they're installed, so the second switches them on.

Already using ArcKit? Run `claude plugin update arckit@arckit-claude` first, then the same two lines.

Start Claude Code in a folder for your project. Run the principles command once and the hosting command early. Run the AI governance command if your work uses AI, and the open source command before you adopt a product. While you build, run the engineering and API commands. Run the TDA command before you present, and the out-of-hours and runbook commands before you go live. The [overview guide](https://arckit.org/guide/uk-moj-overlay.html) has a page on each one.

## Read the public sources

The commands are based only on public information. These are the originals:

- [Ministry of Justice technical guidance](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance)
- [TDA Submission Template: Architectural Alignment](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-architectural-alignment)
- [TDA Submission Template: Data Alignment](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-data-alignment)
- [TDA Submission Template: Security Alignment](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-security-alignment)
- [Engineering AI Governance Framework](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/ai-governance-framework)
- [How to host services](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/hosting)
- [Choosing a hosting platform](https://developer-portal.service.justice.gov.uk/guidelines/choosing-hosting)
- [The MoJ's principles](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles)
- [Justice Digital software engineering standards](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/justice-digital-software-engineering-standards)
- [Justice Digital front end engineering standards](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/justice-digital-front-end-engineering-standards)
- [Versioning, ownership, updates](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/versioning-ownership-updates)
- [Licensing software or code](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/licencing-software-or-code)
- [Naming things](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/naming-things)
- [Dependabot guidelines](https://developer-portal.service.justice.gov.uk/guidelines/dependabot-guidelines)
- [Accessibility requirements](https://developer-portal.service.justice.gov.uk/guidelines/accessibility-requirements)
- [API design standards](https://developer-portal.service.justice.gov.uk/guidelines/api-design-standards)
- [Using 3rd-party open source products](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/using-3rd-party-open-source-products)
- [Supporting services out of hours](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/out-of-hours)
- [Avoid code freezes](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/code-freezes)
- [Documenting how your service is supported](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/documenting-how-your-service-is-supported)
- [The MoJ's repository for its technical guidance on GitHub](https://github.com/ministryofjustice/technical-guidance)
- [The MoJ's repository for its Developer Portal on GitHub](https://github.com/ministryofjustice/ministry-of-justice-developer-portal)

## Help wanted

I'm looking for a co-maintainer from the Ministry of Justice's digital and technology community. If that's you, please [open an issue](https://github.com/tractorjuice/arc-kit/issues/new) with "co-maintainer: uk-moj" in its title.

Work at the Home Office or Defra? ArcKit has commands for the [Home Office's engineering standards](https://arckit.org/share/2026-12-11-arckit-v6-27-home-office-engineering-standards-segas.html) and for [Defra's architecture guardrails and AI toolkit](https://arckit.org/share/2026-12-11-arckit-v6-27-defra-architecture-guardrails-ai-toolkit.html) too.

---

*ArcKit is MIT licensed and maintained at [github.com/tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit). Everything else that's new is in the [6.28.0 release notes](https://github.com/tractorjuice/arc-kit/releases/tag/v6.28.0).*

*The overlay quotes the Ministry of Justice's [technical guidance](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance) and [Developer Portal](https://developer-portal.service.justice.gov.uk/), © Crown copyright (Ministry of Justice). Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The two repositories the pages are built from are under the MIT licence ([technical guidance](https://github.com/ministryofjustice/technical-guidance/blob/main/LICENSE), [Developer Portal](https://github.com/ministryofjustice/ministry-of-justice-developer-portal/blob/main/LICENSE)).*

<!-- arckit:community-block -->
## Join the ArcKit Community

- **Discord** - real-time conversation, help with commands, and what people are building: [discord.gg/HsA4Y3hQ4](https://discord.gg/HsA4Y3hQ4)
- **LinkedIn Group** - announcements, case studies, and longer-form discussion: [linkedin.com/groups/17641034](https://www.linkedin.com/groups/17641034/)
- **GitHub** - code, issues, and contributions: [github.com/tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit)
