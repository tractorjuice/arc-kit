# Home Office Engineering Standards (SEGAS): Check Your Product with ArcKit v6.27.0

**The [Home Office engineering standards](https://engineering.homeoffice.gov.uk/standards/), known as SEGAS, say what its engineering teams must do when they build and run software. ArcKit v6.27.0 adds seven commands to help you meet them: check your product, see what's missing and plan what to fix first.**

**Before you start:** these commands are unofficial and experimental. The Home Office didn't make them, hasn't checked them and doesn't endorse them. Each document they write is an AI-assisted draft for an experienced engineer to review, not a Home Office assurance decision. The [Use AI standard](https://engineering.homeoffice.gov.uk/standards/use-ai/) says teams must only use AI tools approved on the Home Office's Technology Register, so check that yours are on it before you use ArcKit for Home Office work.

*Mark Craddock*

---

## What are the Home Office engineering standards?

The Home Office publishes its [Engineering Guidance and Standards](https://engineering.homeoffice.gov.uk/) for anyone to read. On 11 December 2026 there were three parts:

- **[19 principles](https://engineering.homeoffice.gov.uk/principles/)** guide how engineering teams make decisions.
- **[19 standards](https://engineering.homeoffice.gov.uk/standards/)** say what a team must do. Each one has a SEGAS number.
- **[12 patterns](https://engineering.homeoffice.gov.uk/patterns/)** are recommended ways to solve common problems.

Two of the standards are about writing standards and principles. The other 17 set 94 requirements for a product, covering [documentation](https://engineering.homeoffice.gov.uk/standards/minimal-documentation-set-for-a-product/), [secrets](https://engineering.homeoffice.gov.uk/standards/managing-secrets/), [dependencies](https://engineering.homeoffice.gov.uk/standards/managing-security-software-dependencies/), [accessibility](https://engineering.homeoffice.gov.uk/standards/accessibility/), [testing](https://engineering.homeoffice.gov.uk/standards/test-pyramid/), [reliability](https://engineering.homeoffice.gov.uk/standards/service-reliability/), [APIs](https://engineering.homeoffice.gov.uk/standards/designing-and-maintaining-an-api/), [AI](https://engineering.homeoffice.gov.uk/standards/use-ai/) and more.

## What can you do with ArcKit's Home Office commands?

[ArcKit](https://arckit.org/) is an open-source toolkit that runs inside an AI coding assistant and writes architecture and governance documents. The seven Home Office commands are an optional add-on. Use the ones you need, in any order. Each saves a document in your project, and you can run it again as your product changes.

### Check your product against the SEGAS standards

`/arckit-uk-homeoffice:uk-ho-segas`

- **See where you stand** on every requirement that applies to your product.
- **Check the evidence** ArcKit found for each result.
- **Plan the work.** Every gap comes with an action and the role that should own it.
- **Include your code** by adding `--repo` and the path to a copy on your machine. ArcKit reads the files and the git history, and doesn't run any of it.
- **Focus on one area** by adding `--scope`, for security, reliability, APIs, quality or AI.

Read the [SEGAS assessment guide](https://arckit.org/guide/uk-ho-segas.html).

### Adopt the Home Office engineering principles

`/arckit-uk-homeoffice:uk-ho-principles`

- **Add all 19 principles** to your project, in the Home Office's own words.
- **Check your designs against them.** ArcKit's design review commands use them from then on.
- **Decide what happens to your own principles.** Keep them alongside, replace them, or see which Home Office principles they already cover.

Read the [engineering principles guide](https://arckit.org/guide/uk-ho-principles.html).

### Get your product documentation in order

`/arckit-uk-homeoffice:uk-ho-product-docs`

- **Build one index** of your product's documentation, so a new engineer knows where to start. It can link to pages you keep in a wiki.
- **Find what's missing** from the Home Office's [minimal documentation set](https://engineering.homeoffice.gov.uk/standards/minimal-documentation-set-for-a-product/), such as architecture views, a decision log or runbooks.
- **See how to fill each gap**, with the ArcKit command or the person who can help.

Read the [product documentation guide](https://arckit.org/guide/uk-ho-product-docs.html).

### Review your API design and documentation

`/arckit-uk-homeoffice:uk-ho-api`

- **Check every API** against the 17 requirements for [designing](https://engineering.homeoffice.gov.uk/standards/designing-and-maintaining-an-api/) and [documenting](https://engineering.homeoffice.gov.uk/standards/documenting-an-api/) one.
- **Review the specification**, whether it's OpenAPI, AsyncAPI, GraphQL or protobuf. ArcKit reads the file and never calls the API.
- **Find the gaps** in authentication, input checks, error messages, rate limits and versioning.

Read the [API review guide](https://arckit.org/guide/uk-ho-api.html).

### Plan service reliability and DORA metrics

`/arckit-uk-homeoffice:uk-ho-reliability`

- **Draft your service level objectives**, and see which ones still need agreeing.
- **Plan load, stress and soak tests** from your expected peak.
- **Check your design copes when something fails**, from a database to a whole data centre.
- **Plan how to measure the four [DORA metrics](https://engineering.homeoffice.gov.uk/standards/collect-dora-metrics/):** change lead time, deployment frequency, change fail percentage and failed deployment recovery time.

Read the [service reliability guide](https://arckit.org/guide/uk-ho-reliability.html).

### Write a test strategy

`/arckit-uk-homeoffice:uk-ho-test-strategy`

- **Draft a test strategy** around the Home Office's [test pyramid](https://engineering.homeoffice.gov.uk/standards/test-pyramid/) and [developer testing](https://engineering.homeoffice.gov.uk/standards/developer-testing/) standards.
- **See which of your requirements have no tests.**
- **Plan what comes before a release:** your quality goals, your test environments and what a change must pass to move on.

Read the [test strategy guide](https://arckit.org/guide/uk-ho-test-strategy.html).

### Check how your team builds with AI

`/arckit-uk-homeoffice:uk-ho-ai-engineering`

- **List the AI tools your team uses**, and which approvals you still need to confirm.
- **Check how you work** against the 10 requirements of the [Use AI standard](https://engineering.homeoffice.gov.uk/standards/use-ai/), including who reviews the AI's work and what data it sees.
- **Capture the risks**, ready for your risk register.

Read the [AI-assisted engineering guide](https://arckit.org/guide/uk-ho-ai-engineering.html).

## Common questions

### What do you need to run it?

You need Claude Code 2.1.319 or later. ArcKit ships these commands for other AI assistants too, but they've only been tested in Claude Code. If you want ArcKit to read your code, you'll need a copy of the repository on your machine.

### Where does your data go?

Claude reads your documents and any repository files ArcKit needs, so they're sent to the Claude service you use. Check that their classification allows it. Nothing is sent to ArcKit.

### How far can you rely on the results?

An AI model judges each requirement, so close calls can differ from one run to the next. Read the evidence before you quote a result. **Not evidenced** means ArcKit couldn't find proof either way, so you may still meet the requirement.

### What if a standard changes?

ArcKit carries the standards as [published on 4 December 2026](https://github.com/UKHomeOffice/engineering-guidance-and-standards/tree/2c279e2ca). Before it assesses a product, it checks the Home Office's live list and tells you about any standard that has changed.

### What about guidance that isn't public?

Some standards point to documents that aren't on the public site. ArcKit marks those as waiting, and names the role that can confirm them.

## Get started

New to ArcKit? Run these two lines:

```bash
claude plugin install arckit-uk-homeoffice --marketplace tractorjuice/arckit-claude
claude plugin enable arckit-uk-homeoffice
```

The first installs ArcKit with the Home Office commands. They're switched off when they're installed, so the second switches them on.

Already using ArcKit? Run `claude plugin update arckit@arckit-claude` first, then the same two lines.

Start Claude Code in a folder for your project, and run the command you need. The [overview guide](https://arckit.org/guide/uk-homeoffice-engineering-overlay.html) has a page on each one.

## Read the public sources

The commands are based only on public information. These are the originals:

- [Home Office Engineering Guidance and Standards](https://engineering.homeoffice.gov.uk/)
- [The engineering principles](https://engineering.homeoffice.gov.uk/principles/)
- [The SEGAS standards](https://engineering.homeoffice.gov.uk/standards/)
- [The patterns](https://engineering.homeoffice.gov.uk/patterns/)
- [The Home Office's repository for the site on GitHub](https://github.com/UKHomeOffice/engineering-guidance-and-standards)

## Help wanted

I'm looking for a co-maintainer from the Home Office engineering community. If that's you, please [open an issue](https://github.com/tractorjuice/arc-kit/issues/new) with "co-maintainer: uk-homeoffice" in its title.

Work at Defra? The same release adds [commands for Defra's architecture guardrails and AI toolkit](https://arckit.org/share/2026-12-11-arckit-v6-27-defra-architecture-guardrails-ai-toolkit.html).

---

*ArcKit is MIT licensed and maintained at [github.com/tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit). Everything else that's new is in the [6.27.0 release notes](https://github.com/tractorjuice/arc-kit/releases/tag/v6.27.0).*

*The overlay quotes the Home Office's [Engineering Guidance and Standards](https://engineering.homeoffice.gov.uk/), © Crown copyright (Home Office). Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The repository the site is built from is under the [MIT licence](https://github.com/UKHomeOffice/engineering-guidance-and-standards/blob/main/LICENCE).*

<!-- arckit:community-block -->
## Join the ArcKit Community

- **Discord** - real-time conversation, help with commands, and what people are building: [discord.gg/HsA4Y3hQ4](https://discord.gg/HsA4Y3hQ4)
- **LinkedIn Group** - announcements, case studies, and longer-form discussion: [linkedin.com/groups/17641034](https://www.linkedin.com/groups/17641034/)
- **GitHub** - code, issues, and contributions: [github.com/tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit)
