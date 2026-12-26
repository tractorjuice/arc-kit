# ArcKit 2026 Year in Review: The Open-Source Enterprise Architecture Toolkit in Releases, Articles and Numbers

**ArcKit is a free, open-source enterprise architecture toolkit that runs inside an AI coding assistant and writes the governance documents an architecture review asks for: requirements, risk registers, business cases, design reviews and compliance assessments. In 2026 it went from version 0.10 to 6.30, from 40 commands to 236, and from 13 GitHub stars to more than 2,300. This is the year in releases, articles and numbers.**

**Where the numbers come from:** ArcKit collects no usage data, so every figure here comes from something public or something I can count: GitHub's own counts for the repository, Medium's statistics for the articles, and a weekly scan of public GitHub for projects that use ArcKit. The counts were taken on 26 December 2026 unless another date is given.

*Mark Craddock*

---

## What is ArcKit?

[ArcKit](https://arckit.org/) is a set of slash commands for AI coding assistants, including Claude Code, Codex CLI, Gemini CLI and GitHub Copilot. You describe your project, run a command such as `/arckit:requirements` or `/arckit:risk`, and ArcKit writes the document into your repository from a template, with document control and links back to the stakeholders, principles and requirements it builds on. Every document is an AI-assisted draft for your team to review, and the decisions stay with you.

It's MIT licensed. You need one of the supported assistants; Claude Code needs a paid Claude plan. Your project details go to the assistant's provider, and nothing is sent to ArcKit.

## ArcKit in 2026, by the numbers

- **223 releases**, from 0.10.0 on 21 January to 6.30.0 on 25 December.
- **236 commands**: 76 in the core plugin and 160 in 22 optional overlays, which you install only if you need them. ArcKit 1.0 had 40 commands on 28 January.
- **Eight AI assistants and agent platforms**: Claude Code, Codex CLI, Gemini CLI, OpenCode CLI, GitHub Copilot, Paperclip, Mistral Vibe and Kimi Code CLI, with an experimental plugin for Google Antigravity. In January it supported three.
- **2,302 GitHub stars** on 26 December, up from 13 at the start of the year, and 292 forks.
- **843 pull requests merged** this year, 66 of them from 17 people outside the project, and 316 issues opened.
- **67 articles** on arckit.org.
- **205 narrated films** on [ArcKit's YouTube channel](https://www.youtube.com/@arckitorg) by 14 November, most of them one per command, plus a beginners' guide. The narration is an AI voice.
- **30 public repositories using ArcKit** on 21 December, from ArcKit's weekly scan of public GitHub: 21 hold ArcKit documents and nine have it set up, and six of the 30 belong to organisations. Another 311 public repositories mention it. The full list is on [ArcKit on GitHub](https://arckit.org/on-github.html).

Most of the year's stars came in one month. In April ArcKit appeared on GitHub's trending list ([the April article](https://arckit.org/share/2026-04-19-arckit-trending-on-github.html) tells the story), and 1,549 people starred it that month, more than in the whole of the rest of the year.

## January to March: ArcKit 1.0 and more assistants

- **ArcKit 1.0 (28 January)** shipped 40 commands for UK government work: the Technology Code of Practice, the Service Standard, Secure by Design, the AI Playbook, the Algorithmic Transparency Recording Standard and JSP 936, with the Green Book for business cases and the Orange Book for risk. It ran in Claude Code, Codex CLI and Gemini CLI.
- **ArcKit 2.0 (7 February)** let you customise any template while keeping your changes across updates, and added the Architecture Strategy and a Trello export of your backlog.
- **ArcKit 4.0 (8 March)** gave Codex CLI and Gemini CLI first-class support. [Version 4.1.1](https://arckit.org/share/2026-03-11-v411-copilot-vendor-scoring-impact.html) added GitHub Copilot, vendor scoring and an impact check that shows what a change touches.
- **The document map (March)** showed how your documents connect. [Read the article](https://arckit.org/share/2026-03-12-document-map-medium.html).
- **The Wardley Mapping suite (4.3.0, 16 March)** added four commands beside the Wardley Map itself: value chains, doctrine, climate and gameplay. [Read the article](https://arckit.org/share/2026-03-16-wardley-suite-strategic-mapping.html).
- **Government code discovery (March)** let you search more than 24,500 UK government repositories for code to reuse before you build. [Read the article](https://arckit.org/share/2026-03-23-government-code-discovery-commands.html).

## April: trending on GitHub, and overlays for Europe and the UAE

- **UK funding research (April)** finds grants for public sector projects. [Read the article](https://arckit.org/share/2026-04-07-v464-grants-command-funding-research.html).
- **EU and French regulation (4.7, 19 April)** added 18 commands, for the GDPR, the AI Act, NIS2, DORA and French government standards. [Read the article](https://arckit.org/share/2026-04-19-v470-eu-french-regulatory.html).
- **Austria (4.8)** followed the next day. [Read the article](https://arckit.org/share/2026-04-20-v480-austrian-overlay.html).
- **Wardley Maps render from plain text (4.9, 21 April)** on your project site and anywhere else that shows Mermaid diagrams, GitHub included. [Read the article](https://arckit.org/share/2026-04-22-v490-wardley-mapping-support.html).
- **UAE federal (4.10, 30 April)** added 12 commands. [Read the article](https://arckit.org/share/2026-04-30-uae-overlay-launch.html).

## May and June: install only what you need

- **The build harness (4.13, 3 May)** builds a full set of architecture documents in one Claude Code session. [Read the article](https://arckit.org/share/2026-05-03-build-harness-parallel-architecture-generation.html).
- **ArcKit 5.0 (18 May)** split the overlays into their own plugins, so you install only the ones you use. [Read the article](https://arckit.org/share/2026-05-18-arckit-v5-plugin-split.html).
- **More overlays**: [US federal civilian](https://arckit.org/share/2026-05-24-v510-us-federal-civilian-overlay.html) (5.1), then the first two sector overlays, for [UK payments](https://arckit.org/share/2026-05-27-v530-uk-finance-payments-overlay.html) (5.3) and [NHS clinical safety](https://arckit.org/share/2026-05-28-v540-uk-nhs-clinical-safety-overlay.html) (5.4).
- **Procurement market intelligence (5.9, 2 June)** draws on real UK contract award data. [Read the article](https://arckit.org/share/2026-06-02-uk-tenders-procurement-intelligence.html).
- **The G-Cloud supplier overlay (June)** helps a supplier write a G-Cloud bid. [Read the article](https://arckit.org/share/2026-06-10-arckit-uk-gcloud-supplier-overlay.html).
- **Mistral Vibe (5.14, 17 June)** became a supported assistant. [Read the article](https://arckit.org/share/2026-06-17-arckit-vibe-extension.html).
- **ArcKit 6.0 (30 June)** put the core plugin and every overlay into one Claude Code marketplace, and the [AI Agent Architecture overlay](https://arckit.org/share/2026-06-30-arckit-agent-architecture.html) arrived the same day.

## July to September: methods, and what the harness checks

- **TOGAF ADM (1 July)** made the method a governed workflow. [Read the article](https://arckit.org/share/2026-07-01-arckit-togaf-adm.html).
- **Four new plugins and 25 new commands (6.11, August)**: a Netherlands public sector overlay, an EU Cloud Sovereignty assessment, Open Knowledge Format import and export, and Kimi Code CLI joined the supported assistants. [Read the article](https://arckit.org/share/2026-08-19-arckit-v611-new-plugins.html).
- **Open Agile Architecture (1 September)** became a plugin of its own. [Read the article](https://arckit.org/share/2026-09-01-arckit-oaa-standalone-plugin.html).
- **What the harness enforces, asks and measures (6.14, 3 September)**: which rules ArcKit holds in code, which it only asks of the AI, and how it now measures the second kind. [Read the article](https://arckit.org/share/2026-09-03-arckit-v6-14-enforce-ask-measure.html).
- **Who uses ArcKit? (23 September)**: a form for telling me how you use it, named or anonymous. [Read the article](https://arckit.org/share/2026-09-23-show-your-working.html).

## October to December: reviews, research and department standards

- **ArcKit Awareness (14 October)**, the first [ArcKit certification](https://arckit.org/certification/) level, is a free 10-question online quiz. The free Foundation level follows in January 2027.
- **Legacy IT (6.19, 2 November)**: assess a system against the UK government's definition of legacy IT. [Read the article](https://arckit.org/share/2026-11-02-arckit-v6-19-is-it-legacy.html).
- **Tender evaluation (6.20, 7 November)** keeps instructions hidden in a bid away from the part that scores it. The scores are a draft for your evaluation panel. [Read the article](https://arckit.org/share/2026-11-07-arckit-v6-20-a-bid-cant-mark-its-own-homework.html).
- **High-level design review (6.21, 9 November)**: three AI reviewers read the design with none of the session's draft findings. They don't replace your design authority. [Read the article](https://arckit.org/share/2026-11-09-arckit-v6-21-a-second-look.html).
- **Research that reports the evidence (6.22, 12 November)**, with published G-Cloud prices. [Read the article](https://arckit.org/share/2026-11-12-arckit-v6-22-research-reports-evidence.html).
- **Food safety for small caterers (6.23 and 6.26, November)**: an experimental overlay, not legal advice, for completing your Safer Food, Better Business pack and your allergen matrix. Read the articles on [SFBB](https://arckit.org/share/2026-11-19-arckit-v6-23-safer-food-better-business-sfbb-for-caterers.html) and the [allergen matrix](https://arckit.org/share/2026-11-30-arckit-v6-26-allergen-matrix-for-caterers.html).
- **Google Antigravity (6.25, 22 November)**: an experimental plugin with 190 Agent Skills. [Read the article](https://arckit.org/share/2026-11-22-arckit-v6-25-google-antigravity-plugin-agent-skills.html).
- **Three department overlays (December)**, each built from the department's public guidance. They're unofficial: the departments didn't make, check or endorse them. [Home Office engineering standards](https://arckit.org/share/2026-12-11-arckit-v6-27-home-office-engineering-standards-segas.html) and [Defra's architecture guardrails](https://arckit.org/share/2026-12-11-arckit-v6-27-defra-architecture-guardrails-ai-toolkit.html) (6.27), and the [Ministry of Justice Technical Design Authority](https://arckit.org/share/2026-12-14-arckit-v6-28-ministry-of-justice-technical-design-authority-tda.html) (6.28).
- **AI agents (6.30, 25 December)**: the AI Agent Architecture overlay now records who each agent acts for and what it may do before a person approves, finds agents nobody registered, and plans for losing control of one. [Read the changelog](https://github.com/tractorjuice/arc-kit/blob/main/CHANGELOG.md#6300--2026-12-25).

## The most-read articles of 2026

These are Medium's lifetime figures on 5 December 2026 for the articles also published on arckit.org:

1. [How ArcKit Is Quietly Destroying a Billion-Pound Consulting Business](https://arckit.org/share/2026-04-20-consulting-deliverable-is-dead.html) (April): 3,800 views, 2,400 reads.
2. [Building ClaudeClaw: Autonomous Agents on Claude Code](https://arckit.org/share/2026-03-18-building-claudeclaw-autonomous-agents-on-claude-code.html) (March): 3,800 views, 1,700 reads.
3. [Five patterns to steal from anthropics/financial-services](https://arckit.org/share/2026-05-06-anthropics-financial-services-architecture-lesson.html) (May): 2,900 views, 1,400 reads.
4. [Why an EA Toolkit is Trending on GitHub in 2026](https://arckit.org/share/2026-04-19-arckit-trending-on-github.html) (April): 2,100 views, 1,000 reads.
5. [From ArcKit to McKinsey-Style Infographics in an Afternoon](https://arckit.org/share/2026-04-27-mckinsey-decks-from-arckit.html) (April): 1,700 views, 904 reads.
6. [Your Architecture Documents Are Connected](https://arckit.org/share/2026-03-12-document-map-medium.html) (March): 990 views, 463 reads.

Every article is listed on [arckit.org/articles.html](https://arckit.org/articles.html).

## Who built it

I build ArcKit with Claude Code, and a good part of it comes from other people. This year 17 people outside the project had pull requests merged, and the [contributors page](https://arckit.org/contributors.html) credits 26 people for code, overlays, bug reports and feature requests. Among them:

- **Overlays:** @thomas-jardinet for the EU and French commands, @gtonic for Austria, @royster70 for Australia, @terrygzhou for TOGAF ADM and AI Agent Architecture, @trednets for the Netherlands' NORA and GEMMA commands, and @chrisns for the legacy IT assessment.
- **Specifications:** @pacharanero, whose `SAFETY.md` spec the NHS clinical safety overlay follows.
- **Reports and requests:** @johnfelipe, with nearly 100 issues since February and 21 merged pull requests, many from using ArcKit in Spanish and on Windows.
- **First code this month:** @adembilge, @cleoanka, @Moaz-Khur and @riteshyadav33302111-cell.

Thank you to everyone who starred, forked, filed an issue, sent a fix or wrote about ArcKit this year.

## Try ArcKit

In Claude Code:

```text
claude plugin marketplace add tractorjuice/arckit-claude
claude plugin install arckit@arckit-claude
```

Then run `/arckit:start`. The [getting started guide](https://arckit.org/guide/start.html) covers the other assistants.

---

*ArcKit is MIT licensed and maintained at [github.com/tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit). Every release is in the [changelog](https://github.com/tractorjuice/arc-kit/blob/main/CHANGELOG.md).*

<!-- arckit:community-block -->
## Join the ArcKit Community

- **Discord** - real-time conversation, help with commands, and what people are building: [discord.gg/HsA4Y3hQ4](https://discord.gg/HsA4Y3hQ4)
- **LinkedIn Group** - announcements, case studies, and longer-form discussion: [linkedin.com/groups/17641034](https://www.linkedin.com/groups/17641034/)
- **GitHub** - code, issues, and contributions: [github.com/tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit)
