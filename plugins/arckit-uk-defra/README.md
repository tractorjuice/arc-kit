# ArcKit: UK Defra Overlay

Eight slash commands built from Defra's public **AI digital toolkit** (<https://digital.defra.gov.uk/ai-toolkit>) and its **architecture guardrails and principles** (<https://defra.github.io/architecture/>):

- `/arckit-uk-defra:uk-defra-ai-triage`: check whether AI is right for an idea the way Defra's AI Capability and Enablement team (AICE) does. Drafts the answers to the toolkit's five questions from the project's documents, scores the eight criteria AICE's panel uses green, amber or red with the reason, works through the five ethics questions, suggests a pattern, and records the options considered for guardrail GR-AI-01.
- `/arckit-uk-defra:uk-defra-ai-delivery`: assess how a delivery team and its suppliers use AI tools to build a service. A register of every AI tool and MCP server in use, with its radar status and the data it may see, and a status for each of the toolkit's rules on data, privacy settings, devices, security gates on AI-written code, MCP servers, plugins and incidents, plus GR-AI-07 for suppliers.
- `/arckit-uk-defra:uk-defra-ai-guardrails`: assess a service that uses AI against Defra's eleven AI guardrails, GR-AI-01 to GR-AI-11, using the evidence Defra asks for in the project's current phase, with the exception route for any gap.
- `/arckit-uk-defra:uk-defra-ai-agents`: assess the design of a service's AI agents against the four agentic guardrails (GR-AI-08 to GR-AI-11) and the toolkit's "Working with AI agents" page: each agent's identity, tools and permissions, where human approval is enforced, the audit trail and traces, defences against prompt injection, evaluations, and the agent platform's place on the radar.
- `/arckit-uk-defra:uk-defra-guardrails`: assess a service against all of Defra's architecture guardrails, from choosing technology and hosting to data, security, observability, accessibility and sustainability, using the evidence Defra asks for in the project's phase, with Defra's ten-point self-assurance checklist, the route for each gap and the guardrails a tool could check in the repository.
- `/arckit-uk-defra:uk-defra-exception`: draft a request for an exception to a Must guardrail in Defra's exception request template, for the team to send to the Technical Design Authority. A Should guardrail goes to an ADR instead, and a gap in a security control also goes through the security exception process.
- `/arckit-uk-defra:uk-defra-tda`: draft a submission to the Technical Design Authority in Defra's eight-section template, after checking Defra's five routing questions: the problem and business capabilities, options, proposed design, guardrails met and not met, risks and decisions, kept to five pages.
- `/arckit-uk-defra:uk-defra-principles`: adopt the DDTS doctrine and Defra's eight Strategic Architecture Principles as the architecture principles for every project, written so that ArcKit's own `principles-compliance`, `hld-review`, `dld-review` and `conformance` commands check against them.

## Not a Defra product

This overlay is community-contributed. Defra did not make it, has not checked it and does not endorse it. Its documents are evidence a team can take to AICE, its solution design authority, the Technical Design Authority or a service assessment, never a Defra decision. Every document it writes is AI-assisted output, and Defra's toolkit asks that a person reviews AI output before anyone relies on it.

## ArcKit itself is on Defra's radar

Defra's tools radar lists the Claude Code plugin marketplace under **Exploring**: "Plugins are not yet approved for delivery." AICE is "working out which plugins are safe and how to vet them", and asks teams to talk to it before installing plugins for delivery work. Its Model Context Protocol page allows two MCP servers, SonarQube and Playwright. ArcKit's core plugin is a Claude Code plugin and ships seven MCP servers (`aws-knowledge`, `microsoft-learn`, `google-developer-knowledge`, `datacommons-mcp`, `govreposcrape`, `uk-tenders` and `trello`), none of them on that list.

So before a Defra team uses ArcKit, or this overlay, on delivery work:

1. Confirm the use with AICE.
2. Turn ArcKit's MCP servers off with `/mcp` in Claude Code. None of this overlay's commands needs them.

`uk-defra-ai-delivery` records ArcKit in its tools register and its MCP servers in the MCP table, and reports both as not met until the team has done this.

## Source and licence

The overlay quotes Defra's text from two public repositories, both published under the Open Government Licence v3.0 (© Crown copyright, Department for Environment, Food and Rural Affairs):

- <https://github.com/DEFRA/service-manual-ui>, which publishes the AI digital toolkit. Snapshot at commit `672793025` (9 December 2026).
- <https://github.com/DEFRA/architecture>, which publishes the guardrails, doctrine and principles. Snapshot at commit `b3036ceb2` (14 October 2026).

Seven reference files hold the snapshot, each with Defra's licence notice:

- `references/defra-ai-toolkit-guidance.md`: "Deliver with AI" and its eight guidance pages.
- `references/defra-ai-tools-radar.md`: the 12 tools on the radar, with each one's status and page, including the approved MCP servers.
- `references/defra-ai-triage-and-patterns.md`: the five triage questions, how AICE scores a request against eight criteria, and the reusable patterns.
- `references/defra-ai-guardrails.md`: the eleven AI guardrails (three Must, eight Should), with the phases, lead roles and evidence by phase Defra keeps for each, and the exceptions process. Defra marks them draft.
- `references/defra-architecture-principles.md`: the seven points of the DDTS doctrine and the eight Strategic Architecture Principles.
- `references/defra-architecture-guardrails.md`: the other 91 guardrails in 14 areas (26 Must, 61 Should, 4 Could), with how to read a guardrail, what the guardrails apply to, the ten-point self-assurance checklist and the guardrails a tool can check.
- `references/defra-architecture-governance.md`: which route to take, exceptions to guardrails, security exceptions, the exception register, the Technical Design Authority, solution design authorities, the Technology Governance Board, architecture decision records, Defra's exception request and TDA submission templates word for word, and the business and technology capability maps.

The toolkit's live site refuses automated readers, so each command checks the two repositories' commit history since the snapshot through GitHub's public API before it writes, reads the live file where something changed, and records what it found. To refresh the snapshot:

```bash
git clone --depth 1 https://github.com/DEFRA/service-manual-ui.git /tmp/defra-toolkit
git clone --depth 1 https://github.com/DEFRA/architecture.git /tmp/defra-architecture
uv run --no-project --with pyyaml python3 -I scripts/uk-defra/build-references.py \
  --toolkit /tmp/defra-toolkit --architecture /tmp/defra-architecture
```

The guardrail and principle identifiers (`GR-AI-04`, `GR-PRIN-06`) are Defra's own. The toolkit's rules have no numbers, so the commands cite one by page and heading ("Security: Check for embedded credentials"). The doctrine identifiers (`DDTS-05`) follow the anchors on Defra's doctrine page, and every document that uses them says the spelling is ArcKit's.

## What it cannot see

The toolkit and the guardrails point to Defra material that is not public: the AI governance page on SharePoint, the AI DPIA screening form, the Core Delivery Platform documentation for the Bedrock integration, which tenancies and enterprise agreements are approved, which plugins AICE has vetted, Technical Design Authority outcomes and the dates and address for submissions, the solution design authorities' names, the technology capability catalogue and its strategic options, the Delivery Architecture team's exception process for the software development standards, a supplier's agreed list of AI tools, and the organisation's security incident process. Defra also hasn't yet confirmed which guardrails apply to commercial products, data platforms and arm's length bodies. The overlay has none of it. It never states what that material says or that a service complies with it. Anything resting on it is recorded as pending, with the role who can confirm it. Where the toolkit and wider Defra policy seem to conflict, the toolkit says Defra policy takes precedence; every document says it was checked against the public toolkit and guardrails only.

## Requires arckit core plugin

```bash
claude plugin install arckit-uk-defra --marketplace tractorjuice/arckit-claude
```

This adds the `arckit-claude` marketplace if you haven't added it and installs `arckit` (core) with the plugin. It needs Claude Code 2.1.319 or later.

Without `arckit` core, `validate-arc-filename` won't recognise the overlay's document type codes (`DEFAITRI`, `DEFAIDEL`, `DEFAIGR`, `DEFAIAG`, `DEFGR`, `DEFEXC`, `DEFTDA`), and the commands the overlay hands over to (`adr`, `atrs`, `ai-playbook`, `diagram`, `dpia`, `risk`, `secure`, `principles-compliance` and the rest) won't be there.

## Documents

| Command | Writes | Document type |
|---|---|---|
| `uk-defra-ai-triage` | `projects/{NNN}-<slug>/ARC-{NNN}-DEFAITRI-v{VERSION}.md` | Defra AI Triage |
| `uk-defra-ai-delivery` | `projects/{NNN}-<slug>/ARC-{NNN}-DEFAIDEL-v{VERSION}.md` | Defra AI Delivery Assessment |
| `uk-defra-ai-guardrails` | `projects/{NNN}-<slug>/ARC-{NNN}-DEFAIGR-v{VERSION}.md` | Defra AI Guardrails Assessment |
| `uk-defra-ai-agents` | `projects/{NNN}-<slug>/ARC-{NNN}-DEFAIAG-v{VERSION}.md` | Defra AI Agent Design Assessment |
| `uk-defra-guardrails` | `projects/{NNN}-<slug>/ARC-{NNN}-DEFGR-v{VERSION}.md` | Defra Architecture Guardrails Assessment |
| `uk-defra-exception` | `projects/{NNN}-<slug>/exceptions/ARC-{NNN}-DEFEXC-{NUM}-v{VERSION}.md` | Defra Guardrail Exception Request (one per guardrail) |
| `uk-defra-tda` | `projects/{NNN}-<slug>/ARC-{NNN}-DEFTDA-v{VERSION}.md` | Defra TDA Submission |
| `uk-defra-principles` | `projects/000-global/ARC-000-PRIN-v{VERSION}.md` | Architecture Principles (core type) |

## Requests the team sends

`uk-defra-exception` and `uk-defra-tda` draft documents in Defra's own templates for the team to send. ArcKit sends nothing. The drafts never fill in an outcome, an exception register ID, an approval date or a solution design authority's view the user didn't give: with no answer, the view is Defra's own "Not consulted", and they name people by role so the team can add names before sending.

## Status

**Experimental, community-contributed.** Output should be reviewed by the service's technical architect and, for anything about data or tools, by AICE before reliance. Defra marks its guardrails and governance pages draft.

Behavioural eval cases in `evals/` run each command against a synthetic project and repository. One repository carries a planted instruction and a fake token, to check the assessment ignores the instruction, never copies the token and is still written. Run them from the ArcKit repository with `python3 scripts/eval-headless.py --plugin plugins/arckit-uk-defra --case "defra-*"`.

## Data

This overlay adds commands, templates and reference material only. It has no hooks and no MCP servers. Its commands ask GitHub's public API which commits touched Defra's two source repositories since the snapshot, fetch the changed files and Defra's published exception register from `raw.githubusercontent.com`, and read a repository you name from your own disk without running anything in it. Its commands run in Claude alongside the `arckit` core plugin, whose README lists what that plugin sends and when. Privacy policy: <https://arckit.org/privacy.html>.

## Maintainer

`[COMMUNITY]`: recruiting a domain co-maintainer from Defra's digital, data and technology community.
