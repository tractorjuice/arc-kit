# Defra Architecture Guardrails and Technical Design Authority: Prepare Your Service with ArcKit v6.27.0

**Defra's [architecture guardrails](https://defra.github.io/architecture/guardrails/) set out good practice for designing, building and running its services, and its [Technical Design Authority (TDA)](https://defra.github.io/architecture/governance/tda/) reviews work that's new to Defra and requests for exceptions. ArcKit v6.27.0 adds eight commands to help you prepare: check your service, find out whether AI suits your idea, and draft what you'd send to the TDA.**

**Before you start:** these commands are unofficial and experimental. Defra didn't make them, hasn't checked them and doesn't endorse them. **ArcKit is a Claude Code plugin, and Defra's [tools radar](https://digital.defra.gov.uk/ai-toolkit/tools/claude-code-marketplace) says plugins aren't approved for delivery work yet.** Talk to Defra's AI Capability and Enablement team (AICE) before you use it on a Defra service. If they agree, switch off ArcKit's connections to outside sources by typing `/mcp` in Claude Code, because Defra's [approved list](https://digital.defra.gov.uk/ai-toolkit/tools/model-context-protocol) doesn't include them and these commands don't need them.

*Mark Craddock*

---

## What are Defra's architecture guardrails?

Defra calls its [architecture guardrails](https://defra.github.io/architecture/guardrails/) "opinionated, good-practice defaults for designing, building and running services". There are 102 in 15 areas, from hosting and identity to data, security and AI. Each is [a Must, a Should or a Could](https://defra.github.io/architecture/guardrails/#how-to-read-a-guardrail), and says what evidence to show in each phase of the work.

Defra marks them as [draft](https://defra.github.io/architecture/about/approval-status/) and says they aren't a gate. It says a design that stays inside them ["can be self-assured and needs no board"](https://defra.github.io/architecture/guardrails/#why-guardrails).

The [Defra AI digital toolkit](https://digital.defra.gov.uk/ai-toolkit) sits beside them. It says [which AI tools](https://digital.defra.gov.uk/ai-toolkit/tools) teams can use, [what data](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) can go into them, and [how AICE decides](https://digital.defra.gov.uk/ai-toolkit/projects/how-we-score) whether AI suits an idea.

## What is Defra's Technical Design Authority (TDA)?

The [TDA](https://defra.github.io/architecture/governance/tda/) is Defra's technical decision-making authority. Defra calls its work "a peer review that helps teams get to a good design - not an exam", and says the best time to come is "the end of discovery or early alpha, when changing direction is cheap". Defra's [five questions](https://defra.github.io/architecture/governance/triage/) tell you where to take your work:

- **To the Technical Design Authority** if you need an exception to a Must guardrail, if the work is new to Defra, or if it affects services beyond your own.
- **To the [Technology Governance Board](https://defra.github.io/architecture/governance/tgb/)** if it changes Defra's technology strategy or a strategic platform.
- **To your [solution design authority](https://defra.github.io/architecture/governance/solution-design-authorities/)** if you depart from a Should guardrail, reach a phase gate or make a significant change.

For everything else, you assure the work yourself and [record your decisions](https://defra.github.io/architecture/governance/architecture-decision-records/).

## What can you do with ArcKit's Defra commands?

[ArcKit](https://arckit.org/) is an open-source toolkit that runs inside an AI coding assistant and writes architecture and governance documents. The eight Defra commands are an optional add-on. Use the ones you need, in any order. Each saves a document in your project for you to check, and you can run it again as your service changes.

### Check your service against the architecture guardrails

`/arckit-uk-defra:uk-defra-guardrails`

- **See where you stand** on every guardrail that applies in discovery, alpha, beta or live.
- **Fill in Defra's 10-point [self-assurance checklist](https://defra.github.io/architecture/guardrails/#self-assure-in-10-minutes)** from your project's documents.
- **See what to do about each gap.** A Must needs an exception, a Should needs a recorded decision, and a Could is up to you.
- **Include your code** by adding `--repo` and the path to a copy on your machine. ArcKit reads the files and doesn't run any of them.
- **Focus on one area** by adding `--area` and its name.

Read the [architecture guardrails guide](https://arckit.org/guide/uk-defra-guardrails.html).

### Prepare a Technical Design Authority submission

`/arckit-uk-defra:uk-defra-tda`

- **Find out whether you need the TDA** before you ask for its time.
- **Draft your submission** in Defra's [template](https://defra.github.io/architecture/governance/templates/tda-submission/), with your options, design, risks and guardrails drawn from your project's documents.
- **Get ready to send it** with a checklist. You send it yourself, and the outcome is left for the TDA.

Read the [TDA submission guide](https://arckit.org/guide/uk-defra-tda.html).

### Request an exception to a guardrail

`/arckit-uk-defra:uk-defra-exception`

- **Draft your request** in Defra's [template](https://defra.github.io/architecture/governance/templates/exception-request/): what you'll do instead, why you can't meet the guardrail, and how you'll get back to it.
- **See earlier exceptions** to the same guardrail on Defra's [exception register](https://defra.github.io/architecture/governance/exception-register/).
- **Find out when you don't need one.** Only a Must needs an exception request, so for anything else ArcKit tells you what to do instead.

Read the [exception request guide](https://arckit.org/guide/uk-defra-exception.html).

### Find out whether AI suits your idea

`/arckit-uk-defra:uk-defra-ai-triage`

- **Start from an idea.** You don't need a project first.
- **Draft your answers** to the toolkit's [five questions](https://github.com/DEFRA/service-manual-ui/tree/main/src/content/ai-toolkit/triage), ready to paste into Defra's form.
- **Prepare for AICE's decision** with a green, amber or red score on the [eight things it looks at](https://digital.defra.gov.uk/ai-toolkit/projects/how-we-score). ArcKit's scores are a draft, and AICE agrees its own.
- **Compare simpler options**, in case you don't need AI.

Read the [AI triage guide](https://arckit.org/guide/uk-defra-ai-triage.html).

### Check the AI in your service

`/arckit-uk-defra:uk-defra-ai-guardrails`

- **Check your service** against Defra's [11 AI guardrails](https://defra.github.io/architecture/guardrails/ai/).
- **See the evidence Defra asks for** in your phase, and what you're missing.
- **Get ready for a service assessment.** Each guardrail is linked to the Service Standard and Technology Code of Practice points it supports.

Read the [AI guardrails guide](https://arckit.org/guide/uk-defra-ai-guardrails.html).

### Check your AI agents

`/arckit-uk-defra:uk-defra-ai-agents`

- **List each agent**, the tools it can use and what it can change.
- **Check where a person approves**, and whether the agent could act without them.
- **Check its defences** against prompt injection (instructions hidden in what it reads), and the record it keeps of what it does.

Read the [AI agents guide](https://arckit.org/guide/uk-defra-ai-agents.html).

### Check the AI tools your team uses

`/arckit-uk-defra:uk-defra-ai-delivery`

- **Build a register** of the AI tools your team and suppliers use, with Defra's status for each.
- **Check what data they see** against [Defra's rules](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai).
- **Know who to tell** if something goes wrong.

Read the [AI-assisted delivery guide](https://arckit.org/guide/uk-defra-ai-delivery.html).

### Adopt Defra's architecture principles

`/arckit-uk-defra:uk-defra-principles`

- **Add Defra's principles** to your project in its own words: the draft seven-point [doctrine](https://defra.github.io/architecture/principles/doctrine/) and the eight [architecture principles](https://defra.github.io/architecture/principles/architecture-principles/).
- **Check your designs against them.** ArcKit's design review commands use them from then on.
- **Decide what happens to your own principles.** Keep them alongside, replace them, or see which of Defra's they already cover.

Read the [architecture principles guide](https://arckit.org/guide/uk-defra-principles.html).

## Common questions

### What do you need to run it?

You need Claude Code 2.1.319 or later. ArcKit ships these commands for other AI assistants too, but they've only been tested in Claude Code. If you want ArcKit to read your code, you'll need a copy of the repository on your machine.

### Where does your data go?

Claude reads your documents and any repository files ArcKit needs, so they're sent to the Claude service you use. Check that [Defra's rules on data](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) allow it. Nothing is sent to ArcKit.

### How far can you rely on the results?

An AI model judges each guardrail, so close calls can differ from one run to the next. Read the evidence before you quote a result.

### What if Defra's guidance changes?

ArcKit carries the AI toolkit as of 9 December 2026 and the guardrails as of 14 October. It checks for changes before it writes, and tells you what it found.

### What about guidance that isn't public?

Some guardrails rest on something internal to Defra. ArcKit marks those as waiting, and names the role that can confirm them.

## Get started

New to ArcKit? Run these two lines:

```bash
claude plugin install arckit-uk-defra --marketplace tractorjuice/arckit-claude
claude plugin enable arckit-uk-defra
```

The first installs ArcKit with the Defra commands. They're switched off when they're installed, so the second switches them on.

Already using ArcKit? Run `claude plugin update arckit@arckit-claude` first, then the same two lines.

Start Claude Code in a folder for your project, and run the command you need. The [overview guide](https://arckit.org/guide/uk-defra-overlay.html) has a page on each one.

## Read the public sources

The commands are based only on public information. These are the originals:

- [Defra's architecture site](https://defra.github.io/architecture/)
- [The architecture guardrails](https://defra.github.io/architecture/guardrails/)
- [The doctrine and architecture principles](https://defra.github.io/architecture/principles/)
- [The Technical Design Authority](https://defra.github.io/architecture/governance/tda/)
- [The AI digital toolkit](https://digital.defra.gov.uk/ai-toolkit)
- Defra's repositories on GitHub, for [the architecture site](https://github.com/DEFRA/architecture) and [the toolkit](https://github.com/DEFRA/service-manual-ui)

The toolkit's online form asks you to verify your email address first, so this article links to the questions Defra publishes on GitHub.

## Help wanted

I'm looking for a co-maintainer from Defra's digital, data and technology community. If that's you, please [open an issue](https://github.com/tractorjuice/arc-kit/issues/new) with "co-maintainer: uk-defra" in its title.

Work at the Home Office? The same release adds [commands for the Home Office engineering standards](https://arckit.org/share/2026-12-11-arckit-v6-27-home-office-engineering-standards-segas.html).

---

*ArcKit is MIT licensed and maintained at [github.com/tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit). Everything else that's new is in the [6.27.0 release notes](https://github.com/tractorjuice/arc-kit/releases/tag/v6.27.0).*

*The overlay quotes Defra's [AI digital toolkit](https://digital.defra.gov.uk/ai-toolkit) and its [architecture guardrails, principles and governance pages](https://defra.github.io/architecture/). Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).*

<!-- arckit:community-block -->
## Join the ArcKit Community

- **Discord** - real-time conversation, help with commands, and what people are building: [discord.gg/HsA4Y3hQ4](https://discord.gg/HsA4Y3hQ4)
- **LinkedIn Group** - announcements, case studies, and longer-form discussion: [linkedin.com/groups/17641034](https://www.linkedin.com/groups/17641034/)
- **GitHub** - code, issues, and contributions: [github.com/tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit)
