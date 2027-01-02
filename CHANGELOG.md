# Changelog

All notable changes to ArcKit will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- **The docs cover Claude Opus 5.6 and Sonnet 5.6** (#1109), the default models on most plans and providers from Claude Code v2.1.354. The README, the core plugin's README and the enterprise guide say who gets them by default, what Enterprise admins must turn on and which older model a flagged security request falls back to, and the `/arckit:secure` and `/arckit:mod-secure` guides name the same fallbacks. `CLAUDE.md` gives effort support as ranges rather than a list of models, and its fast-mode paragraph covers Opus 5.6 and Google Cloud. ArcKit's minimum stays v2.1.319, and no command, template or check changes.

## [6.32.0] — 2027-01-02

### Changed

- **Twenty-six more commands report any quality check they couldn't pass** (#1216). The plainer checklist wording trialled in `/arckit:requirements` and `/arckit:sobc` now runs in every other core command that filled Document Control the same way: `/arckit:adr`, `ai-playbook`, `analyze`, `atrs`, `backlog`, `data-mesh-contract`, `dfd`, `diagram`, `dld-review`, `dos`, `evaluate`, `gcloud-clarify`, `gcloud-search`, `hld-review`, `mod-secure`, `plan`, `presentation`, `roadmap`, `secure`, `sow`, `strategy`, `tcop`, `traceability`, `wardley`, `wardley-climate` and `wardley-gameplay`. Each fills Document Control before it checks and writes, not after; fixes a failing checklist check once and checks again; writes the file and lists anything still failing under "Checks still failing" in its summary, rather than retrying; and ends with a **Done when** list of its own completion checks. The CRITICAL headings and capitalised emphasis are gone, and so are repeated write steps, second summary formats, repeated notes and closing "Generate the X now" lines. `/arckit:tcop`, `/arckit:secure`, `/arckit:mod-secure` and `/arckit:evaluate`'s framework task had no summary, and `/arckit:traceability`, `/arckit:dld-review` and `/arckit:hld-review` only a one-line description of one; each now has a short summary format. Every gate stays: the prerequisite stops, supplier isolation and blind scoring in `/arckit:evaluate`, the fresh-eyes reviews, the HLD and DLD approval gates, the deploy and publication blockers in the AI Playbook, ATRS and Secure by Design assessments, the Wardley map converters, the filenames, doc-type codes, templates and references. `tests/plugin/test_checklist_trial_wording.py` holds each command to that shape and pins its rules. The shared checklist preamble is unchanged, so commands outside the rollout and the overlays keep "Fix any failures before writing". Measured without a model, across the 26 files: 694,101 to 712,577 bytes (92,165 to 95,382 words), 2.7% more, because most commands gained a Done when list and several a summary format; capitalised emphasis words in prose fell from 229 to 76, and those left are severity levels, MoSCoW priorities, status values and labels. The live comparison (`scripts/eval-headless.py --variant`) is still to do.
- **Four more commands take the same wording** (#1216): `/arckit:wardley-value-chain`, `/arckit:wardley-doctrine`, `/arckit:glossary` and `/arckit:maturity-model`. Each fills Document Control, then checks and writes in one step, allows one re-check, names anything still failing under "Checks still failing" in its summary, and ends with a **Done when** list. `/arckit:glossary` and `/arckit:maturity-model` described Document Control twice, once as a numbered step and again in a block after the summary, and gave the write rule three times; each is now said once, and their Next Review Date is three months out, to match the quarterly review cycle they already set, where it was 30 days. The checklist has no WVCH, WDOC or MMOD section, so those three still check the Common Checks only, and say so. `tests/plugin/test_checklist_trial_wording.py` now covers all 30 rolled-out commands and catches the `CRITICAL` block in all three of its spellings. Measured without a model, across the four files: 71,912 to 73,652 bytes (9,668 to 9,978 words), 2.4% more; capitalised emphasis words in prose fell from 26 to 2.
- **The last six commands take the same wording** (#1216): `/arckit:data-model`, `/arckit:jsp-936`, `/arckit:principles`, `/arckit:risk`, `/arckit:servicenow` and `/arckit:stakeholders`, which headed the same Document Control block `IMPORTANT` rather than `CRITICAL`. Each now fills Document Control, then checks and writes in one step, allows one re-check, names anything still failing under "Checks still failing" in its summary, and ends with a **Done when** list; every gate stays, including the stops when requirements or stakeholders are missing. `/arckit:data-model` and `/arckit:stakeholders` asked for every section "even if some are TBD" or "unless genuinely unknown", which the checklist's placeholder check fails; a gap is now marked `[PENDING: what is needed]`. Each leaves Reviewed By and Approved By as `[PENDING]` for a person to fill in, and those two list any `[PENDING: ...]` under Pending in the summary, as the checklist asks. `/arckit:servicenow` checked its design twice and summarised it twice, in its old Phase 4 and 5 and again at the end; it now checks once, against the checklist and its own Validation Checklist, which gains the four checks only Phase 4 carried, and writes one summary. `/arckit:jsp-936`, which had no summary format, has one, in place of an example summary whose closing line said the package demonstrated full compliance and was ready for submission. `/arckit:principles` pointed at step 6 for the version, which is step 7. `tests/plugin/test_checklist_trial_wording.py` covers all 36 rolled-out commands and fails on the block under either heading. Measured without a model, across the six files: 262,766 to 264,185 bytes (35,388 to 35,620 words), 0.5% more; capitalised emphasis words in prose fell from 53 to 15, the rest being RFC 2119 keywords in `/arckit:principles`' examples and labels such as **MANDATORY** (warn if missing).
- **The bundled calculators read their scoring rubrics with one YAML reader.** `rubric-score.mjs` (datascout, grants, gov-reuse) used its own; it now uses `measure-rubric.mjs`'s, which the gov-repo and cloud calculators already used. That reader now also refuses any plain word or number PyYAML would read as something else (`yes`, `No`, `010`, `0x1F`, `12:30`, a date), as `rubric-score.mjs`'s did, so a rubric edit can't change a score silently. Scores don't change: the six rubrics `rubric-score.mjs` reads parse exactly as before, and all ten still match PyYAML. The three commands now ship `measure-rubric.mjs` too.

- **`/arckit:gov-reuse` counts effort saved once per capability.** A repository that covers two capabilities saves both builds, so the estimate now counts it for each; 6.31.0 counted it once. The calculator gives a new `capability_summary`, the number of capabilities at each best strategy, and the estimate is built from it. `strategy_summary` still counts each repository once, for the tech notes.

### Fixed

- **Codex: the graph commands run when chosen from the skill picker** (#1326, from @chrismckelt). The picker sends a skill as `$arckit-codex:arckit-navigator`, sometimes as a Markdown link to its `SKILL.md`, and the hooks recognised only `$arckit-navigator` and `/arckit:navigator`, so `navigator`, `health`, `traceability`, `analyze`, `search`, `impact` and `graph-report` got no pre-processed report and stopped without one; the link form of `pages` built no site. The Codex hook now reads both picker forms as the short one before it does anything else, and drops the link's path, so a number in it, such as a version folder, is never taken for the project. `tests/codex/test_codex_extension.py` runs all four forms against two projects and checks the requested one is chosen.
- **arckit.org no longer turns Markdown file names into web links.** `.md` is Moldova's web domain, so the site generator read `SAFETY.md`, `CLAUDE.md` and other file names in a guide or article as addresses, and linked them to sites such as `http://SAFETY.md`. Thirty-two such links on seven guides and six articles are gone; real links, and bare addresses such as GOV.UK, still link. `tests/plugin/test_site_pages.py` fails if one comes back.

## [6.31.0] — 2026-12-27

### Added

- **Requirements that rest only on an unchecked transcript say so** (#1229). An AI-made meeting transcript or summary can get facts wrong, but in the Document Register it looked the same as a signed-off policy, and a requirement cited only to it looked as settled as one cited to the RFP. The citation instructions now give such sources a **Type** that says so: `Transcript (AI-generated, unverified)`, `Summary (AI-generated, unverified)`, `Meeting notes (unconfirmed)`, or `(unverified)` after any other type the user marks. `/arckit:requirements` and `/arckit:stakeholders` suggest the mark when a file looks like a Teams, Zoom or Otter recap or says AI made it, and ask you to confirm it in one question; with nobody to answer, the suggestion stands and is listed as an assumption. A source you confirm is recorded as, for example, `Transcript (confirmed)`, so a later run doesn't ask again. Each requirement, driver, goal or decision cited only to such sources gets a **Needs confirmation** line naming the role who should confirm it, and `/arckit:analyze` lists them all, MUST requirements first. Nothing blocks a write. The requirements and stakeholder templates carry one line explaining the mark; documents you already have get it when you run the command again.

- **Risks, decisions and business cases mark what rests only on an unchecked transcript too** (follow-up to #1229). `/arckit:risk`, `/arckit:adr`, `/arckit:sobc` and `/arckit:dpia` now do what `/arckit:requirements` and `/arckit:stakeholders` do: they suggest an unverified Type for a source that looks like a Teams, Zoom or Otter recap or says AI made it, and add a **Needs confirmation** line, naming the role who should confirm it, to each risk, decision, decision driver, business-case driver or benefit cited only to such sources. `/arckit:adr`, `/arckit:sobc` and `/arckit:dpia` ask you to confirm the suggestion with one more question in the call they already make; `/arckit:risk`, which asked nothing, asks it in one call of its own. With nobody to answer, the suggestion stands and is listed as an assumption. Each summary counts what needs confirmation. Benefits join the citation instructions' list of statements the line applies to, `/arckit:analyze` now reads the External References of ADRs and DPIAs as well, and the four templates carry the one-line explanation. A source confirmed in the latest version of the document (for an ADR, in any earlier ADR) is no longer asked about again, which also fixes `/arckit:requirements` and `/arckit:stakeholders`, and `/arckit:analyze` checks each citation against the Document Register of the document it sits in, so the same Doc ID in two documents can't be confused. Nothing blocks a write.

### Changed

- **`/arckit:datascout`, `/arckit:grants` and `/arckit:gov-reuse` score with a bundled calculator**, as `/arckit:research` does since #1212. They used to work the rubric arithmetic out in the conversation, so a re-run could give different scores. Each command now saves the validated reader records and its project profile to a file in `.arckit/tmp/` and runs `scripts/rubric-score.mjs`, which gives the same output for the same input, byte for byte. The calculator checks every record against the command's reader schema again, including its dates, reads the rubric YAML, and works out each criterion, the rubric's bonuses, the weighted total, the band or reuse strategy, duplicates, ranks, traceability and gaps; for grants also the deadline order and the High-band funding total, and for gov-reuse the near-duplicate forks. Evidence a record lacks is scored at the rubric's default and listed beside the score, so the document never presents a default as evidence, and a programme that publishes no award figure is left out of the funding total and named. It counts days from the run's date without reading the clock, runs nothing from the evidence and uses no network. The input file never goes under `projects/`, the calculator keeps `.arckit/tmp/` out of Git and deletes the file when asked, and if it can't run the command scores by hand and says in the document that the scores weren't machine-checked. On other runtimes the three prompts run the same calculator, so gov-reuse there now scores out of 100 with Fork, Library, Reference and None bands instead of its own 1-5 scale, and grants bands come from the rubric instead of a judgement. The grants rubric now counts the deadline from the run's date, as the command always said, not from the project start, and the gov-reuse rubric lists its compatible languages (C and C++ added, as the command had them) as data. The gov-reuse and datascout templates' score tables now use the 0-100 scale. Datascout now sends each reader the data categories its bucket is scored against, so a source's requirements fit compares the same names. A source or repository found in several buckets now makes one data-source profile or tech-note, not one that is created and then updated, and gov-reuse counts it once in its strategy summary and effort-saved estimate. A candidate whose licence the project can't use no longer hides a usable near-duplicate fork, and grants and gov-reuse now treat a project profile list given as null as unstated, as their prompts say to pass it, instead of refusing the input.

- **Checklist wording trial: plain instructions, a bounded retry, and named completion checks** (#1216). A trial on two commands and the shared checklist preamble, before any wider rollout:
  - `references/quality-checklist.md` now says which checks are mechanical (the ten Common Checks, settled by reading the draft) and which need judgement (the per-type checks), and tells the model always to check the filename and look for secrets itself, with the hooks as a backstop where they run. Its rule is unchanged: fix any failures before writing. `[PENDING]`, for a decision a person has still to make, and `[PENDING: what is needed]`, for missing information named in the closing summary, no longer count as placeholder text; `/arckit:analyze` now counts both forms in its placeholder counts, in the core and Codex hooks. Every plugin's copy carries the change.
  - `/arckit:requirements` and `/arckit:sobc` lose their CRITICAL and capitalised emphasis, and `/arckit:sobc` loses a repeated stakeholder step, a second summary format and a second write step. Both end with a **Done when** list and a bounded retry: fix what fails, check once more, and name any check still failing on a "Checks still failing" line in the summary rather than looping. The **Done when** list is met either way, and the summary heading changes to "Written: N Checks Failing" when something still fails. Every other command keeps the checklist's fix-before-writing rule until the rollout. `/arckit:requirements` now fills Document Control before it writes, not after, and no longer tells the model to leave sections "TBD", which the checklist forbids. Every completion criterion and gate stays: the five fields of each requirement, the conflicts section, the stop when there is no stakeholder analysis, every benefit tracing to a stakeholder goal, awarded value never used as a cost, and no OBC or FBC file.
  - Measured without a model: `requirements.md` 15,616 to 16,032 bytes (1,957 to 2,038 words); `sobc.md` 32,314 to 30,793 bytes (4,413 to 4,248 words); the checklist preamble 2,232 to 2,849 bytes (317 to 422 words). Together, 488 bytes fewer and 21 words more: the cut repetition pays for the new completion checks, retry and hook guidance. 27 of 28 capitalised emphasis words are gone; the one left is MoSCoW's MUST. The live comparison of artefact quality, tool calls and tokens (`scripts/eval-headless.py --variant` on `requirements-new-project` and `sobc-traces-to-stakeholders`) is still to do.

- **`/arckit:start` asks only what it can't work out** (#1213). It used to ask four questions one at a time, and eight for UK Government, Defence, AI or full-lifecycle work, even when the request or the project had already answered them. It now takes jurisdiction, project type, stage, goal and timeline from the request, the project's artefacts and the governance framework option, and asks only about a fact it can't settle or two sources that disagree, in one question with a recommended answer for each. With nothing missing it asks nothing. The plan leaves out commands whose artefact already exists, lists a DRAFT under *Finish first*, and still keeps the jurisdiction's mandatory commands and every prerequisite. A headless run takes the defaults and lists them as assumptions.

- **`/arckit:gov-code-search`, `/arckit:gov-landscape` and the three cloud research commands work out their scores with bundled calculators**, as `/arckit:research` now does (#1212). They used to deduplicate, score, gate and cost in the conversation, with helper scripts banned, so a re-run could give different figures. The gov-repo commands now run `scripts/gov-repo-measure.mjs` and the AWS, Azure and Google Cloud commands `scripts/cloud-research-measure.mjs`, each on a file in `.arckit/tmp/` holding the validated reader payloads. The same file gives the same output, byte for byte. Each calculator checks every payload against the reader schema again and reads its weights and bands from the shipped rubric by name, never from its input. The gov-repo one merges repositories found by several searches, counts how many searches found each one, and gives the relevance score, band and rank, or the 1 to 5 maturity score, its dimensions and band, plus the counted patterns, organisation hits, domain totals, exposure by severity and the collaboration candidates. The cloud one gives the pillar scores and stars, the region gate, the UK region and assurance flags, and the monthly cost of the usage the command sized from the requirements. A fact the reader didn't find scores the rubric's `when_missing` and is listed, never read as false or 0. A region nobody checked is unchecked, never unavailable, and a cost it can't work out (no published price, no usage, no period or no exchange rate) stays unknown with the reason, never 0. With no required region, the gate says nothing was checked. Two records under one citation ID must agree on their prices, and a usage line must name a record that was kept, so a sizing is never costed against the wrong prices or lost with a duplicate. The calculators run nothing from the evidence and use no network. Choosing the price line and the monthly quantity stays the command's call. If a calculator can't run, the command scores by hand and the document says the figures weren't machine-checked. On other runtimes the prompts run the same calculators.

- **`/arckit:research` works out coverage and costs with a bundled calculator** (#1212). It used to do that arithmetic in the conversation, and a re-run could give different figures. The command now saves the validated reader options and its project profile to a file in `.arckit/tmp/` and runs `scripts/research-measure.mjs`, which gives the same output for the same input, byte for byte. The calculator checks every option against the reader schema again, then works out coverage, what each option meets and lacks, 3-year costs, G-Cloud price merging, duplicates, reading order, traceability and the market counts. A price it can't work out, such as a custom quote, a per-user price with no user count or a currency with no stated rate, stays unknown with the reason, never 0. It runs nothing from the evidence and uses no network. The command pre-approves running it, as it does its other scripts. The input file never goes under `projects/`, the calculator keeps `.arckit/tmp/` out of Git and deletes the file when asked, and if it can't run the command measures by hand and says in the document that the figures weren't machine-checked. On other runtimes the research prompt runs the same calculator.

- **`/arckit:tenders` and `/arckit:competitors` work out shares and concentration with a bundled calculator**. Both did ranking, shares, the concentration flag, the head-to-head and the summary sentences in the conversation, and the reader worked out each supplier's share itself, so a re-run could give different figures. Both commands now save the validated reader payload to a file in `.arckit/tmp/` and run `scripts/tenders-measure.mjs`, which checks the payload against the reader schema again and gives the same output for the same input, byte for byte. It ranks suppliers by awarded value, works out each share (to one decimal place, adding to exactly 100.0), the top-1 and top-3 share, HHI and the concentration flag, the focal supplier and head-to-head for `/arckit:competitors`, the incumbency sentence for `/arckit:tenders`, the key findings, source health, citations, and the writer's fields. Some figures change. A share is now of the total awarded value in scope, not of the suppliers the reader happened to list. The reader always asks the MCP for that total, which comes back as one sum per year and currency; the reader copies the GBP sums into a new `aggregates.total_by_group` field and the calculator adds them up, leaving the total unknown if the results may have been cut off at the row limit, a year appears twice or the call failed. With no usable total, shares are of the listed suppliers only, and a caveat says which. The concentration flag is `NOT MEASURED`, with no top-1 or top-3 share, where it used to say `LOW` for unknown shares, when shares are of the listed suppliers only (a short list adds up to 100% and would otherwise read as `HIGH`), and when a supplier not listed could be the largest, in which case the document names the top supplier listed and says the leader isn't known. Top-3 share alone no longer makes the flag `HIGH`, and a caveat says that shares of the market can overstate concentration, because the MCP credits each supplier on an award with its full value. Only suppliers the reader took from `top_suppliers` (marked `from_top_suppliers`) count towards naming the leader, so a focal supplier found by search can't tip it. A share of the listed suppliers only comes as `share_of_listed_pct`, which the writers label "of listed suppliers" and never treat as incumbency. The writers show an unknown share as "not measured". A supplier with no awarded value has no share rather than 0. Values are GBP only: the reader leaves other currencies out and says so. It runs nothing from the payload and uses no network; the input file never goes under `projects/`, the calculator keeps `.arckit/tmp/` out of Git and deletes the file when asked, and if it can't run the command works the figures out by hand and says in the document that they weren't machine-checked. On other runtimes the tenders and competitors prompts run the same calculator.

- **The home page's architecture picture is up to date, and follows one command from your assistant to the finished document** (#1284). The "How it fits together" picture on arckit.org was drawn for v5.5 and still said 71 commands, 16 agents, 128 document types and nine overlays. It is now an inline SVG, drawn by `scripts/generate-arckit-architecture-hero.py` from the repository: the release, commands, agents, document types, overlays, live sources and assistants are counted, not typed in. The counts are refreshed at each release, when `scripts/bump-version.sh` redraws the picture and the release checks in `tests/plugin/test_release_process.py` (`ARCKIT_RELEASE_CHECKS=1`) confirm they match the repository. Between releases the picture may lag the repository by design, so a pull request that adds a command or an overlay doesn't have to redraw it. Read from the bottom, it shows the command typed in any of nine assistants, the checks that run before anything is written (described by what they do, such as "stops a secret being saved"), the core engine drafting with an overlay and live sources, and the document getting its provenance stamp and joining the traceability graph. It animates once it scrolls into view, with a pause button like the snow's, and stays still for visitors who ask for reduced motion. Phones get a taller layout whose smallest text is about 12.5 pixels at 375 pixels wide, where the old picture's was about 3.5. The text above it now says the checks cover what Claude Code's file tools write and edit, and which extensions run none. A still copy is kept as `docs/arckit-architecture.svg` and `docs/arckit-architecture.png`; the old `docs/arckit-architecture-hero.png` stays in place for existing links. The PNG records which still SVG it was rendered from, so one left behind by a release made without Chrome fails the tests. The script needs only the Python standard library, and `scripts/bump-version.sh` runs it, with `generate-site-pages.py`, without ever stopping the bump.

### Fixed

- **Older changelog entries no longer call the PyPI `arckit-cli` project ArcKit's** (#1194). Three entries said ArcKit's PyPI copy sat at 6.4.1. Those uploads came from a separate copy of the repository, so each entry now carries a correction. ArcKit is installed only with uv from GitHub: `uv tool install arckit-cli --from git+https://github.com/tractorjuice/arc-kit.git`.

## [6.30.0] — 2026-12-25

### Added

- **Agent documents say who an agent acts for, how much it may commit, and what stops it** (#1175, #1176, #1182). The AI Agent Architecture overlay's documents now share one model, set out in its reference file, so a value written in one document can be checked against another:
  - `/arckit-agent-architecture:agent-design` has an Identity and Delegation Matrix. For each agent and sub-agent it records five things: the person or service that started the task, what they delegated (scope, expiry and how it's revoked), the agent's own identity, the identity of the running workload and how that's attested, and how long each tool credential lives. A sub-agent gets its own identity and never more authority than its parent. The guide explains SPIFFE and SPIRE as one optional, standards-based way to do this.
  - Each tool contract now says how much the agent may commit through it, on a six-step ladder from A0 Read to A5 Irreversible or high impact. It also gives the limit, whether the action can be reversed, the confirmation and dual-control thresholds, consent, how long a pending action lasts, the reversal action, and the evidence needed before it goes ahead. An action's level can never exceed the delegation behind it, including across `/arckit-agent-architecture:agent-integration` contracts.
  - The design shows the agent's reasoning and a separate policy enforcement point, through which every tool call passes. `/arckit-agent-architecture:agent-security` has a Policy Enforcement Point section. It covers where enforcement runs, who owns the policy, its four outcomes (allow, deny, require approval, escalate), failing closed at A3 and above, limits, detectors, audit evidence, and why the agent can't change its own policy or monitoring. The tool permission matrix separates access control in the target system, agent policy, human approval thresholds and runtime checks. Both documents list the same four tests, under the same IDs: the policy service is down, the detectors disagree, a tool is called directly to bypass the policy point, and a compromised agent tries to change its own controls.
  - `/arckit-agent-architecture:agent-security` replaces Secret Management with Identity, Credentials and Attestation: short-lived, scoped credentials, attestation, revocation, no inheriting the user's own credentials, and audit records bound to the identities involved.
- **Agent security has its own incident response for loss of control** (#1177). An Agentic Incident Response section sits beside the general one. It covers containment (stop the agent and its child agents, revoke their credentials, isolate them, disable tools, stop queued actions), evidence (a trace the agent can't change, with one correlation ID from request to sub-agent, tool and resource), recovery (reverse or reconcile downstream transactions) and the effect on others, with a loss-of-control tabletop exercise. The UK government's proposed agentic AI resilience measures, on which it plans to consult under the Cyber Security and Resilience Bill, are labelled as a proposal, and NCSC's interim advice as official guidance.
- **The agent inventory finds agents nobody registered** (#1178). `/arckit-agent-architecture:agent-inventory` has a Discovery and Reconciliation section. It gives each agent a status (registered, discovered but unregistered, dormant, decommissioned, unknown owner) and records its operational identity, owner, hosting, models, tools, permissions, network access and last activity. It compares what is found running with the register and raises a gap for any agent with no accountable owner or no assurance record. An unregistered agent gets a provisional `AGT-PROV-NNN` ID. Each finding goes to the documents its type needs, so an unapproved model or provider reaches both governance and security. Governance records every finding raised to it with the action that closes it, and security records each finding once, in the security document that covers the agent.
- **Agent governance follows each deployment through its life** (#1179, #1181, #1182, #1175). `/arckit-agent-architecture:agent-governance` now records:
  - each agent's accountable owner, and who may grant which authority levels;
  - the highest level approved for each agent and use case, the escalation threshold, the role accountable for consequential actions, and the action classes that are prohibited;
  - an assurance baseline of the exact versions approved (model, instructions, tools, policy, memory, delegation, evaluation suite), nine reassessment triggers with a gate for each, and rollback. A security incident reopens the deployment it happened in and gets its own change record;
  - a regulatory profile for each deployment (`DEP-xxx`), since one platform can serve deployments with different obligations, keeping what the deployer declares apart from what the evidence shows;
  - a crosswalk to the AI Playbook, ATRS, DPIA, TCoP, Secure by Design and the EU AI Act overlay, with every regulatory statement labelled Enacted, Official guidance, Proposal or Commentary.

  In the `agent-architecture` build recipe, the AI Playbook assessment runs before agent governance, so the governance crosswalk can link it by document ID. Run the AI Playbook assessment again afterwards to bring in each deployment's profile. Agent security still runs after governance, so on a first build governance has no incident evidence yet; running governance again after security fills it in.
- **A DPIA covers what an agent does with personal data** (#1180). When a project has agent design, governance or inventory documents, `/arckit:dpia` reads each agent's purposes, data, memory and retention, its disclosures to tools, providers and sub-agents, and its part in automated decisions. It then adds an Agentic Processing section that fills or flags purpose limitation, minimisation, retention, processors and sub-processors, international transfers, automated decision-making with human intervention (UK GDPR Articles 22A to 22D), and residual risk. A change of an agent's purpose, data or tools is a reason to review the DPIA, which stays the authoritative privacy document. A DPIA for a project without agents is unchanged. `/arckit:atrs`, `/arckit:ai-playbook` and `/arckit-eu:eu-ai-act` also read an agent deployment's governance profile when there is one.

### Fixed

- **`/arckit-agent-architecture:agent-design` keeps its approval rules matched to the actions they cover.** A live run split one refund action into four approval rules, each renamed with its condition, so nothing matched them to the action in the Action Authority table. Each rule now copies its tool and action exactly and states its condition in a new Condition column, with "Always" where there is none. A condition that changes the level, such as going over a limit, is its own action, so the action table always shows the highest level an agent can reach. The data-sharing table names a tool by its ID, has one row per agent, and gives a store such as the audit log a row of its own, so the DPIA sees the personal data it holds; `/arckit:dpia` lists such store writes among its agent processing flows. The template also gains the three sections the command already asked for but had no place for: MCP Server Configuration (3.6), Rate Limiting and Quotas (7.4) and Evaluation Framework (8.5). The run had added its own sections for them and renumbered two existing ones. Existing section numbers don't change, and the template is now version 2.1.
- **The DPIA's rights checklist follows the UK's current automated decision rules.** Section 12.1 still asked about Article 22, which UK GDPR Articles 22A–22D replaced from 5 February 2026. It now asks whether any significant decision is based solely on automated processing, checks the conditions for special category data and the bar on relying on recognised legitimate interests, and lists the four safeguards Article 22C requires: information about the decision, a way to make representations, human intervention and a way to contest it. The agent decisions note in section 15.4.4 lists all four too. An existing DPIA gets this when you run `/arckit:dpia` again, unless the repository keeps its own copy of the template in `.arckit/templates-custom/`.
- **`/arckit-uk-finance:uk-fs-consumer-duty` names the current UK GDPR articles for automated pricing.** It said Article 22; it now says a DPIA is needed for price-personalisation, which involves profiling, and that Articles 22A–22D apply where a price is a significant decision for a consumer based solely on automated processing.
- **`/arckit-agent-architecture:agent-inventory` asks for its scope with the question tool.** It asked in plain text, even when the arguments already named the scope, and a run with nobody to answer had no default. It now takes the scope from the arguments when they give one, otherwise offers four choices with this project's agents recommended, and uses that default when no answer comes. With no project named it uses the only project, asks which when there are several, and no longer creates an unnamed project.
- **`/arckit-agent-architecture:agent-security`'s description lists what the command now covers:** the threat model, tool permissions, policy enforcement, identity and credentials, and agentic incident response, as well as sandboxing and injection defences.
- **Project pages work when the diagram library doesn't load** (#1247). If Mermaid couldn't be downloaded, because a network or browser blocked it, the whole site stopped: no navigation, no documents and no theme button, even for documents with no diagrams. The site now works without it, and each diagram shows its source text instead. An existing site gets this the next time you run `/arckit:pages`, unless the repository keeps its own copy of the page template in `.arckit/templates/`.
- **`arckit migrate-classification` leaves documents with their own classification scheme alone** (#1242). The helper that moves a project from the UK classifications to the UAE Smart Data classes changed every ArcKit document under the folder it was given, so in a project with overlay documents `--apply` turned a Canadian PIA marked `TOP SECRET`, an Australian PSPF document marked `OFFICIAL` and a US FIPS 199 document marked `SECRET` into UAE classes. It now reads each document's type from its file name and leaves a type that has a scheme of its own unchanged: the Austrian, Australian, Canadian, French, Dutch and US types. It also leaves alone a document whose type it can't read from the file name, such as `ARC-001-PIA-v1.0-draft.md`, or whose type code is registered neither in ArcKit nor in your repository's `.arckit/doc-types.json`, since it can't tell which scheme that document follows. The report lists each one it skipped, and why. It also changes only the Classification row of the Document Control table, where it used to change any matching row, including examples in the body and in code blocks. If you have already run it with `--apply` on a project with overlay documents, check their Classification fields and set them back by hand.
- **A new Codex, OpenCode or Copilot project has every ArcKit file its commands use** (#1245). `arckit init` left out some files that the commands name under `.arckit/`. Importing or exporting an OKF bundle stopped with a "module not found" error, `/arckit:wardley --tidy-owm` had no tidy helper, and commands that draw diagrams or Wardley maps, such as `/arckit:diagram` and `/arckit:wardley`, pointed at Mermaid, PlantUML and mapping references that weren't there. New projects now get the helpers in `.arckit/hooks/`, the reference material in `.arckit/skills/`, all of `.arckit/config/` and `.arckit/VERSION`. To add them to an existing project, upgrade the CLI and run `arckit init --here` with your `--ai` option. Where `.arckit`, an assistant's folder such as `.codex`, or a file ArcKit installs is a link, `arckit init` now leaves it alone and names it at the end, instead of writing into whatever the link points at.
- **A new project needs your architecture principles, not a compliance assessment of them** (#1255). Project creation checks that `projects/000-global` holds your architecture principles. It also accepted `ARC-000-PRIN-COMP-v1.0.md`, a principles compliance assessment, so a project could start with no principles at all. It now needs `ARC-000-PRIN-v1.0.md` or a later version; `--force` still skips the check. The site `/arckit:pages` makes opens on the newest version of your principles, compared by number so v1.10 comes after v1.9, and never on the assessment. Before, it could open on the assessment, or on v1.0 when you had a v2.0. This applies to the Bash and Python scripts, the Paperclip tool, and the site's index in Claude Code, Codex CLI and Gemini CLI. Run `/arckit:pages` again to correct an existing site.
- **Pages scores compliance readiness the way Graph Report does** (#1251). The Project Health panel in `/arckit:pages` scored every project against the same 12 UK and MOD types, so a fully covered UAE project showed 42% and listed UK and MOD documents as missing, while `/arckit:graph-report` gave it 8/8 universal and 4/4 UAE. Both now use one calculation from the doc-type registry: a Universal score, plus one score for each regime the project has documents for, each named. In `docs/manifest.json`, `projectHealth.projects[].compliance` now holds `schemes` and `engagedRegimes`, and `projectHealth.highSeverityByScheme` replaces `highSeverityTypes`. The panel still shows a site built from an older manifest.
- **Compliance readiness counts only the types that apply** (#1251). Before this, both reports counted every HIGH-severity type in a scheme. So a finished UK central-government project scored 5/15 against NHS, financial services and G-Cloud bid documents, and the Universal score could not pass 5/8 without the agent architecture and Open Agile Architecture overlays. A type written by an overlay command now counts only once the project holds a document from that overlay. In Claude Code, a project whose documents tie it to no regime takes the one the `governance_framework` option names (`UK Gov`, `UAE Federal`, `AT Gov`), so a new UK Gov project is told it lacks TCOP, DPIA and SVCASS before it writes any UK document. The option never adds a regime to a project whose documents already engage one.
- **The CLI package no longer carries a session log** (#1243). The wheel and source archive took everything in `.arckit/`, so a package built from a working checkout included `.arckit/memory/sessions.md`, the history ArcKit's session hook writes, with the commit subjects of recent sessions. A session started in a subfolder such as `scripts/` leaves the same folder there. Both now leave out `.arckit/memory/` wherever it is, and still carry the templates, their shared parts and the licence notices. The ArcKit repository no longer keeps its own session log in Git.
- **A package built after a command changes carries the change** (#1246). Building the CLI package converted the commands for Codex, OpenCode and Copilot only when their files were missing, so a second build after editing a command packaged the earlier version. Every wheel and source build now converts them again. An editable install (`pip install -e .`) reads your working copy directly, so it converts only when the files are missing, as before. `ARCKIT_SKIP_CONVERTER=1` still skips that step when you are iterating locally.
- **`/arckit:health` keeps each project's requirements apart** (#1279). A requirement cited with its project's number, such as `001:FR-029`, was read as the citing project's own FR-029. So a REQ document was charged with every ID it cited from another project, an ADR citing `002:FR-002` marked its own project's FR-002 as covered, and project 002 got no credit for it. ORPHAN-REQ now counts only the requirements a REQ document states, in any format, and leaves out IDs it only cites after a label such as **Relates To** or **Derived From**, and checks the ADRs, design reviews and traceability matrices of every project, including with `PROJECT=`. `docs/health.json` takes no coverage from a project or document Git ignores. Its finding now says "not referenced by any ADR, design review or traceability matrix", which is what it checks. `/arckit:traceability` and `/arckit:analyze` no longer list another project's cited ID as a requirement, or count it as covering one, and they credit another project's document that cites one of this project's requirements with its prefix, and `/arckit:impact 001:FR-029` and `/arckit:search --id=001:FR-029` find only what cites project 001's FR-029. A Spec Kit tag can carry the prefix too, `[ArcKit 001:FR-012]`. The requirements and ADR templates now say how to cite another project's requirement. The Codex hooks have the same fix for health and traceability.
- **`$arckit-pages` works in a project set up with `arckit init --ai codex`** (#1269). Pages looked for ArcKit's guides only beside its hooks, in `.codex/docs/guides`, which `arckit init` never makes, so every such project was told to reinstall the plugin, which couldn't help. It now reads the guides `arckit init` copies to the repository's `docs/guides/`. If that folder is missing (a `--minimal` install) or empty, Pages says which, and that running `arckit init --here --ai codex` without `--minimal` puts the guides back. A guide there that Git ignores stays out of the site's index, as an ignored document does.
- **Example blocks in `/arckit:analyze`, `/arckit:template-builder` and `/arckit:wardley` end where they should** (#1269). Some closing fences named a language, which a closing fence can't, and some examples that hold code blocks of their own were fenced with the same three backticks, so an example ran on into the instructions after it or stopped part way through. In `/arckit:analyze`, the Document Control instructions after the example report were read as part of a code block. A test now checks every command, skill, agent and template for both mistakes.
- **The hooks guide describes what the session hook sets** (#1269). It said the SessionStart hook exports `ARCKIT_VERSION` and `CLAUDE_CODE_NO_FLICKER=1`. The code meant to do that read a field Claude Code never sends, so it never ran, and it has been removed. The guide now says what the hook does write: `ARCKIT_SESSION_DIR`, the folder the session started in.
- **Project pages draw diagrams, drawings and the coverage bar properly** (#1269). In the site `/arckit:pages` makes:
  - A Gantt chart whose dates are far from today is shown at its full size. The page measured each diagram including the line Mermaid draws for today, however far outside the chart, so a plan from a few years ago could be drawn a few pixels tall. A Gantt chart now takes its size from the chart itself; other diagram types are sized as before.
  - The rings of a radar chart show in both light and dark mode. They were nearly white, and almost invisible once dark mode switched the colours. They are now mid grey, which replaces a ring colour you set yourself. A radar chart you have given a dark theme keeps its own pale rings.
  - A drawing written into a document with a `color` attribute, such as `<svg color="#d4351c">` with shapes in `currentColor`, keeps its colour. It used to be drawn black.
  - The coverage bar in the dashboard's Projects table fills to the project's coverage. It was always empty, with only the percentage showing.

  The second branch of a git graph is still faint in both modes. An existing site gets these fixes the next time you run `/arckit:pages`, unless the repository keeps its own copy of the page template in `.arckit/templates/`.
- **The filename check leaves alone a repository kept in the home folder's `projects/`** (#1269). In a session started in the home folder, outside Git, a document in a repository at `~/projects/acme-arch` was taken for a document of a project called `acme-arch`, and the check named a path such as `~/projects/acme-arch/decisions/`. That repository's documents are now its own, in Claude Code, Codex and Gemini.
- **Repository options reach a session in a checkout that belongs to the repository** (#1269, item 6). A session started in the repository's `projects/` folder kept as its own Git repository, in a project kept as a submodule, or in a supplier's clone in a project's `external/` folder found the repository's projects but not its `.arckit/config.json`, so documents took the organisation name and classification from your user settings instead. The options now come from the same repository as the projects, even when the supplier's clone has an `.arckit/config.json` of its own, and when the repository itself isn't in Git, which could have given its organisation name and a lower classification to your documents. A different repository nested inside still doesn't take them.
- **Wardley Map labels are tidied when the map is written from a subfolder or a nested checkout** (#1269, item 7). The label tidying ran only for maps whose path began with `projects/` in the folder the session started in. It now runs for a map in any ArcKit project's `wardley-maps/` folder, and leaves alone a `wardley-maps/` folder that isn't in an ArcKit project, such as one in another kind of repository or in a supplier's clone.
- **Paperclip creates a project in the right repository from a nested checkout** (#1269, item 3). Its create-project, list-projects and prerequisites tools looked up to the first folder holding any `projects/` folder, so from a checkout kept inside an ArcKit repository they could write into that repository. They now stop at the Git checkout they run in, as the Claude Code hooks and the scripts have since 6.29.0, unless the checkout is part of the repository: its `projects/` folder, a project, or a clone in a project's `external/` folder.
- **Codex records only the repository's own documents** (#1269, item 4). After a write, Codex stamped build provenance on any `ARC-*` file with `/projects/` anywhere in its path, such as one in `docs/` of a repository kept under `~/projects`, or in a test fixture. It now stamps and indexes only a document in one of the repository's project folders, and a write from a nested checkout into the repository around it is recorded in that repository's index, as in Claude Code.
- **Gemini's filename check finds the right project and creates no folders** (#1269, item 5). It took the project from the first `projects/` in the path, so in a repository kept at `~/projects/acme-arch` a decision record was moved to `~/projects/acme-arch/decisions/`, and a supplier's document in a project's `external/` folder was moved into the project. It now works out the project as Claude Code does, and leaves alone a document that isn't in one of the repository's project folders. It also created the target folder before the write was approved; `write_file` creates it when the write goes ahead.
- **Documents that a nested repository's own Git rules ignore stay off the project site** (#1269). When a project folder was linked in from another repository, or a project was kept as a repository of its own in an ArcKit folder that isn't in Git, that repository's `.gitignore` wasn't read, so `docs/manifest.json` could list the documents it ignores, with their owner and classification after `/arckit:pages`. ArcKit now reads those rules, on Claude Code, Codex and Gemini CLI alike, without running any command from that repository's settings. A file such a rule names stays out even if it is in Git.

## [6.29.0] — 2026-12-22

### Changed

- **Mermaid updated to 12.4.1.** Project documentation pages and the ArcKit guide site use the latest stable renderer, and project pages now check the downloaded file against its integrity hash. Diagrams keep the look they had: Mermaid 12 changes the default appearance, layout and box widths, so the pages set the earlier ones. C4 diagrams take Mermaid 12's new C4 shapes. An existing site moves over the next time you run `/arckit:pages`, unless the repository keeps its own copy of the page template in `.arckit/templates/`. Local diagram tooling uses Mermaid CLI 12.2.0; it requires Node.js 22.13 or later, and browser rendering requires ES2024 support (Safari 17.4 or later).

### Fixed

- **Pages builds the site when Claude starts it, not only when you type it** (#1281, from @riteshyadav33302111-cell). A hook builds the site, and it used to run only when you typed `/arckit:pages`. If you asked in your own words, or a bulk build reached its Pages step, nothing was built, and the command still told Claude that it had been. The hook now runs then too. If it fails or is turned off, Claude says so and tells you what to check. The vendor ranking and `llms.txt` are still added only when you type `VENDOR_SCORES=true` or `LLMS=true` yourself. In Codex the hook still runs only when you type `$arckit-pages`, and Codex now tells you when nothing was built.
- **Dark mode on project pages is readable.** The pages `/arckit:pages` makes kept a white background in dark mode, so most of their text was pale grey on white. The page is now dark, along with its tables, menus, dashboard and Document Map. On 15 sample pages, the share of text below the accessibility minimum for contrast (4.5:1) fell from 56% to 2%. Diagrams are drawn as they are in light mode and then switched to dark colours, so text stays readable on a box you have coloured: of 633 coloured boxes in 25 public ArcKit projects, 74% had text below the minimum in dark mode, and 7% do now. Strong colours shift when a diagram is switched: red turns pink and yellow turns brown, so use light mode where the exact colour matters. A diagram you have given a dark theme keeps it, one that holds a photo or a logo stays in its light colours, and a picture with no background of its own gets a white one, so black lines still show. The date lines in a Gantt chart, the lines of a quadrant chart, and the bars and lines of a bar or line chart, such as the one `/arckit:backlog` draws, were white or nearly white on a white page, and now show in both modes. Printing from dark mode gives black text on white paper. An existing site gets this the next time you run `/arckit:pages`, unless the repository keeps its own copy of the page template in `.arckit/templates/`.
- **Diagrams in agent architecture and TOGAF documents draw properly.** Example diagrams in the templates had mistakes that documents copied, so a page could show an error in place of the chart. This affected `/arckit-agent-architecture:agent-design`, `agent-maturity` and `agent-security`, and `/arckit-togaf-adm:adm-preliminary` and `business-capability-map`. In `/arckit:backlog` and `/arckit:jsp-936`, example diagrams now end where they should, before the text that follows them.
- **TOGAF quadrant charts put each label in the right corner.** `/arckit-togaf-adm:application-inventory`, `business-capability-map` and `gap-analysis` numbered the quadrants in a different order from Mermaid, so an application with high business value and high technical debt appeared under "Keep & Invest" instead of "Modernize". If you have already made one of these charts, its points are in the right place but check its labels: run the command again, or move them by hand. A template you have customised in `.arckit/templates-custom/` needs the same change.
- **Pages and project creation stay inside the current Git checkout** (#1248, #1259, #1274, #1275). ArcKit looks for your projects in the current folder, then in the folders above it. It now goes no higher than the Git repository or worktree the session started in, so in one with no ArcKit project, Pages and project creation leave the repository around it alone. Pages tells you that it wrote nothing, and why; before, it stayed silent and Claude could report a site that wasn't there. `/arckit:search` and `/arckit:impact` say that no project was found, instead of "no results". Subfolders and folders outside Git work as before. So does an ArcKit repository whose `projects/` folder, project folder or `external/` folder is a repository of its own, such as a submodule: a session started there still finds the ArcKit repository. And when Claude changes into a repository inside the one you started in, to run its tests for example, ArcKit still finds yours; that includes a worktree of it with no projects of its own, where you still get the main checkout. A worktree below a project's `external/` folder counts as a checkout of its own, so a session started there leaves the main one alone. If you reach a folder through a link, ArcKit goes by the repository that the folder is really in, so a link into another repository no longer makes ArcKit write to the one that holds the link, or take its settings from `.arckit/config.json`. A `projects/` folder or a project linked in from elsewhere still belongs to the repository that links to it. A folder of clones such as `~/projects/001-acme` no longer passes for an ArcKit project. The hooks for Claude Code, Codex CLI and Gemini CLI and the Bash and Python scripts all search the same way, and `tests/plugin/fixtures/repo-discovery-cases.json` holds the layouts that test every copy. The session hook passes the folder the session started in to the scripts as `ARCKIT_SESSION_DIR`, and a script that finds no project names the checkout it stopped at.
- **Documents written from a subfolder or a nested repository are recorded** (#1259, #1276). The manifest update and the Build Provenance block ran only when the session had started at the top of the ArcKit repository, because their `/projects/**` rule is tied to that folder. They now start on any `ARC-*` file, as the filename check does, and all three find the repository from the file being written, at any depth in a project folder. An `ARC-*` file somewhere else, such as a test fixture, or in a supplier's repository kept in `external/`, is left alone.
- **Documents Git ignores stay out of the site's index when a project is a submodule or a link** (#1259). Git refuses to answer for a file in a submodule or past a link, and one refusal made ArcKit treat every document as not ignored. With `projects/000-global` as a submodule, `docs/manifest.json` could list the title, owner and classification of a document in an ignored project. ArcKit now asks about those files separately, and a submodule's own `.gitignore` counts as well. If you link in a folder that is a repository of its own, its `.gitignore` still isn't read, so ArcKit goes on listing the documents it ignores.
- **`/arckit:pages` no longer runs on a prompt that only quotes it** (#1269, from @Moaz-Khur in #1272, and #1277). A review report that quoted the command's description and heading, or a question with the whole command pasted below it, rebuilt the site in that session's repository and copied ArcKit's guides over the repository's own. Pages now runs only when your message starts with the command: `/arckit:pages`, or `$arckit-pages` in Codex. `tests/plugin/sync-guides-quoted-prompt.test.mjs` runs the Claude and Codex hooks over both kinds of prompt.
- **Pages checks global policies and global external documents for confidentiality markings** (#1250, from @Moaz-Khur in #1265). Its summary names the documents marked above OFFICIAL, so that you can keep them out of a public site. It skipped the `policies/` and `external/` folders of `projects/000-global`, so a policy marked SECRET was listed on the site while the summary said that nothing was marked.
- **Pages spots the sensitive markings in all of ArcKit's classification schemes** (#1249). Its confidentiality summary could say that nothing was marked above OFFICIAL when a document was marked `OFFICIAL:Sensitive` (Australia), `Diffusion Restreinte` (France), `Departementaal VERTROUWELIJK` or `Stg. CONFIDENTIEEL` (the Netherlands), `CUI` (the United States), or `Sensitive` followed by a note (the UAE), so you could have published that document by mistake. It also showed `Très Secret` as Secret and `Stg. ZEER GEHEIM` as GEHEIM, a level too low, and left the letter off Canada's `Protected A`, `B` and `C`. The summary now gives each marking in full. If you have published a site with documents from those overlays, run `/arckit:pages` again and check the ones it names.
- **Pages' confidentiality summary shows only the markings** (#1270, from @Moaz-Khur). It used to repeat everything in a document's Classification cell, so any other text there, in a supplier's document for example, reached Claude and the summary. It now names the markings it recognises and nothing else, so a cell with `OFFICIAL-SENSITIVE / SECRET` shows both.
- **A site for a repository with a dot in its name finds its documents** (#1256, from @Moaz-Khur in #1264). Pages read the name only up to the first dot, so the site for `team/team.github.io` looked for its documents in `team/team`, and its link to the repository went there too. Run `/arckit:pages` again to correct an existing site.
- **On Windows, new documents reach the site's index and get their Build Provenance block** (#1267, from @Moaz-Khur in #1268). Claude Code gives a Windows file name with backslashes, and the two hooks that do this looked only for forward slashes, so they skipped every document.
- **An Executive Deck keeps its `.html` name and its place in the site's index** (#1254, from @Moaz-Khur in #1266). ArcKit's naming script gave a deck an `.md` name, and the step that adds a new document to the index took only `.md` files. A deck with the right name stayed out of the index until you next ran `/arckit:pages`, and one with the wrong name dropped out then.
- **A file name can't add lines to the summary that Claude reads after `/arckit:pages`.** The summary names documents marked above OFFICIAL, and a file name can hold line breaks, so a supplier's file could add text that looked like part of ArcKit's own. Line breaks and hidden characters in those names now become spaces, as they already do elsewhere in ArcKit.
- **A clone of a Codex or OpenCode project has every ArcKit file it needs** (#1244). The Git rules that `arckit init` writes keep the assistant's private files out of your repository, but they also left out files that ArcKit needs. For Codex, those were the files its hooks load, so every hook failed for anyone who cloned the project. For OpenCode, they were the agents, the skills and `opencode.json`. New projects now share them all, and their first commit has everything in it. To correct an existing project, upgrade the CLI, run `arckit init --here --ai codex` or `--ai opencode`, check the files it lists and commit them. Before your team pulls that change, anyone with their own `.opencode/opencode.json` should copy it, because Git replaces an ignored file without asking. A rule of yours that names one of those folders or files stays in force. The steps for copying the Codex hooks by hand had the same gap and are corrected.
- **`arckit init` no longer commits files that were already in the folder** (#1244). In a folder that had files but no Git repository, it created one and committed everything there, which could include a Codex sign-in token or a `.env`. It still creates the repository, and now leaves that commit to you. A new or empty folder still gets its first commit. To check a project you set up that way, run `git log --all --oneline -- .codex/auth.json .env`: if it prints anything, the file was committed, so treat what's in it as exposed if you've shared the repository.
- **Mentioning `.codex` or `.opencode` in `.gitignore` no longer switches ArcKit's Git rules off** (#1244). `arckit init` skipped them if the name appeared anywhere in the file, even in a comment or in another name such as `.codex-cache/`, so nothing kept the private files in that folder out of Git. It now skips them only where you have written a rule for the folder.
- **Your own assistant settings stay out of Git** (#1244). People paste keys into `.codex/config.toml` and `.opencode/opencode.json`. If yours isn't ArcKit's copy, `arckit init` now leaves it out of Git, unless you already share it, and tells you how to share it. Codex projects set up with ArcKit 4.0.0 or later already share `config.toml`, so check that yours holds no keys.
- **Codex now passes the Google and Data Commons keys** (#1289). ArcKit's Codex settings, in the plugin and in the `.codex/config.toml` that `arckit init` writes, passed each key in `headers`, which Codex ignores, so `$arckit-gcp-research` and the Data Commons lookups had no key even with `GOOGLE_API_KEY` and `DATA_COMMONS_API_KEY` set. They now use `env_http_headers`, which names the environment variable. The plugin is corrected when it updates. A project's own `.codex/config.toml` is kept as it is, and `arckit init --here --ai codex` tells you if it still uses `headers`: change each of those lines to `env_http_headers = { "X-Goog-Api-Key" = "GOOGLE_API_KEY" }` (`"X-API-Key" = "DATA_COMMONS_API_KEY"` for Data Commons), or re-run with `--replace .codex/config.toml`.
- **`arckit init --ai opencode` ends with OpenCode's own command names** (#1289). Its closing steps said `/arckit:principles`, but OpenCode names commands `/arckit.<command>`, so it now says `/arckit.principles` and `/arckit.requirements`. It also no longer tells you to set `OPENCODE_HOME` or writes a `.envrc` that sets it, because OpenCode doesn't read that variable and finds the project's `.opencode/` folder by itself. Upgrading removes the `.envrc` an earlier release wrote, if you haven't edited it.
- **OpenCode can read your Google key from the environment.** ArcKit's OpenCode settings asked for it as `${GOOGLE_API_KEY}`, which OpenCode doesn't fill in, so the key had to be pasted into the file. They now say `{env:GOOGLE_API_KEY}`. Upgrading corrects the file if you haven't edited it.
- **A release no longer risks publishing a command file that no longer exists.** The converter now clears the Codex, OpenCode, Gemini CLI and GitHub Copilot command folders, and Codex's `commands/` copy, before it writes them, as it already did for Mistral Vibe, Kimi Code and Antigravity. These folders are gitignored and `push-extensions.sh` publishes the working tree, so a renamed or removed command's old file stayed behind: 6.28.0 nearly shipped the four pre-rename `wardley.*` files, and only the extension tests caught them. `tests/plugin/test_converter_clears_stale_output.py` requires every command folder to be cleared and to hold no tracked file.

### Security

- **A project site's index no longer repeats text from your documents** (GHSA-f8vj-r9wv-68p7). `/arckit:pages` copied rows from the tables in your documents into `docs/manifest.json`, the index behind the site: the rows with a label in bold, such as a risk's **Description**. The site never showed them, but anyone who could open the site could read the file. A GitHub Pages site can be public while its repository is private, and the summary after a run didn't say that the rows were there.
  - The index now holds each document's title and path, the owner, status, classification and dates in its Document Control, and the requirement and document IDs in it. The summary tells you so.
  - **Run `/arckit:pages` again after updating, then commit and push `docs/`**, to take the rows out of a site you have already published. They stay in the repository's Git history.
  - A row called Owner, Classification or Last Modified further down a document could replace the document's own in the index, and in commands such as `/arckit:analyze` and `/arckit:health`. So could a row in a comment, an example or a copy of another document. These details now come from the document's own table only: the one with its Document ID, or else its Document Control section or a table above its first section. Rows count only where a Markdown viewer shows a table, so one needs a line of dashes (`|---|---|`) under its first row. If a document has no such table, they stay empty. `/arckit:search` still finds words in the other rows.
  - A document with no title could be listed under a comment from its code, its front matter or its HTML. A title is now the first `#` heading that a Markdown viewer shows, and a document with none is listed by its type, its Document Title or its file name.
  - A title or a detail could also carry text that a page hides, such as an HTML comment (`<!-- -->`), `<?…?>`, `<![CDATA[…]]>` or a `<script>`, into the index. That text now stays out, as a browser hides it. A script, or a comment in a block of HTML, that nothing closes hides the rest of the page, so the index leaves the rest out too. An HTML tag that a document leaves open, such as an attribute with no closing quotation mark, can end at different places on different viewers. Once one of them could have ended it, the index leaves the rest of the document out. It does the same after HTML in a link's definition, such as `[x]: </script>`, which no viewer writes, where that HTML could change what the page hides.
  - The summary could miss a marking above OFFICIAL when the Document Control table came late in a long document. It now finds it.
  - More of what Git ignores stays out of the site: a file that a link leads to, a project in which Git ignores every file, your own guides in `.arckit/guides-custom/`, and some files with square brackets or, on a Mac, an accent in the name.
  - If Git doesn't say which files it ignores, for example because it isn't installed, `/arckit:pages` writes nothing and tells you why. Before, it listed every file.
  - In Codex and Gemini CLI, saving a document that Git ignores added its title and path to the index. It now stays out, as it already did in Claude Code. So does a document that Codex saves in another checkout, such as a worktree.
- **A project site's health file no longer repeats your documents** (GHSA-f8vj-r9wv-68p7). `/arckit:health` put every finding in full in `docs/health.json`, the file behind the dashboard's health panel. A finding can quote a document: an ADR's title, the wording of a condition that a review left open, or the name of a supplier's file. The file also covered projects and documents that Git ignores, which `/arckit:pages` leaves out of the site.
  - The file now holds each project's findings by rule and severity, which is all that the dashboard shows, and leaves out what Git ignores. If Git doesn't say what that is, the file stays as it was.
  - Every finding in full goes to `.arckit/memory/health/report.json`, in a folder that keeps itself out of Git. If a script of yours reads the findings from `docs/health.json`, point it there.
  - `/arckit:pages` takes the text out of an older file, so the same run puts both files right. If it can't read the file, its summary tells you to delete it. Older versions of this file stay in the repository's Git history too.
  - In the formats where the AI builds the site itself (Gemini CLI, OpenCode, GitHub Copilot, Kimi Code, Mistral Vibe and Antigravity), `/arckit:pages` now tells it to cut an older health file down to counts, to leave everything that Git ignores out of the site, as the guide says, and to write nothing if Git can't say what that is.

## [6.28.0] — 2026-12-14

### Added

- **A new overlay for Ministry of Justice teams.** `arckit-uk-moj` is built from the Ministry of Justice's public technical guidance on its Developer Portal, <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance>, under the MIT licence. It is experimental, community-maintained, switched off until you enable it, and not made or endorsed by the Ministry of Justice. Its nine commands:
  - `/arckit-uk-moj:uk-moj-tda` drafts the architecture, data and security sections of a submission to the MoJ's Technical Design Authority. It answers each of the 17 items from your documents, with the evidence behind each answer and the Technology Code of Practice points it shows, for you to copy into the MoJ's own template. It never fills in the TDA's decision.
  - `/arckit-uk-moj:uk-moj-ai-governance` assesses an AI system, model or engineering tool against the MoJ's Engineering AI Governance Framework, 27 items in all, with a register of the AI tools in use against the MoJ's approved list and the steps to the TDA's sign-off before launch.
  - `/arckit-uk-moj:uk-moj-hosting` records where a service should be hosted. It starts from the MoJ's default, the Cloud Platform, moves off it only on evidence, and lists what to ask the hosting team.
  - `/arckit-uk-moj:uk-moj-principles` adopts the MoJ's architecture, development, frontend, interoperability, engineering and responsible AI principles as your architecture principles, so `/arckit:principles-compliance` and the design reviews check work against them.
  - `/arckit-uk-moj:uk-moj-engineering` checks a repository against the MoJ's engineering standards: software and front end engineering, versioning and ownership, licensing (the MIT licence with a Crown Copyright notice), naming, and the Developer Portal's Dependabot and accessibility guidelines, 57 items in all. It lists every GitHub Action not pinned to a full commit SHA, with its file and line, and compares the package types in your repository with your Dependabot file.
  - `/arckit-uk-moj:uk-moj-api` checks one API against the portal's API design standards and the interoperability page's best practices, from your OpenAPI or AsyncAPI specification, your code and your documents. A key or token in a query string fails the check, and the document says where it is without copying it. The two pages ask for different error formats, so it says which one your API uses and counts either as consistent.
  - `/arckit-uk-moj:uk-moj-oss-product` checks an open source product you want to use against the MoJ's five criteria for a truly open source product, and checks it has a licence. Every fact comes from the product's own public pages, fetched while it runs, never from the AI's memory, and the risk of each gap is left for your team to decide on. It writes one document per product in the project's `research/` folder.
  - `/arckit-uk-moj:uk-moj-runbook` drafts your service's runbook in the format of the MoJ's standard, seven fields you must fill and nine optional ones, ready to publish. It uses shared contacts only, so an individual's email address or phone number in your documents is left out, and it leaves the last review date for a person on your team.
  - `/arckit-uk-moj:uk-moj-operations` helps you decide whether your service needs people on call out of hours, checks the team can run a rota without wearing people out (at least six people, ideally eight, or a third party), and tests any planned code freeze against the MoJ's six conditions. It works out each person's share of on-call time and leaves the decision to the service owner.

  The MoJ's AI framework allows only approved AI tools on MoJ devices, and Claude Code is not on its public list, so the overlay tells an MoJ team to confirm its use of ArcKit with its AI governance champion first.

- **A repository can set its own Document Control options** (#1091, from @adembilge in #1187). `.arckit/config.json` accepts `organisation_name`, `default_classification`, `governance_framework`, and `classification_scheme`. A documented value there overrides the plugin option; any other value is written as `[PENDING]` rather than falling back to yours. Without the file, nothing changes. Overlay commands get the options too, also before the first project exists; food safety records use none of them. An organisation can turn repository overrides off with `ARCKIT_DISABLE_REPO_OPTIONS=1`, and file protection blocks Claude's Edit and Write tools on the file (not a shell command). A `pluginConfigs` block in the repository's `.claude/settings.json` is still ignored.

### Changed

- **The four Wardley analysis commands use hyphens, like every other command.** `/arckit:wardley.value-chain`, `/arckit:wardley.doctrine`, `/arckit:wardley.climate` and `/arckit:wardley.gameplay` are now `/arckit:wardley-value-chain`, `/arckit:wardley-doctrine`, `/arckit:wardley-climate` and `/arckit:wardley-gameplay`, the same names as their guides and templates. The old names no longer work, so type the new ones. The same goes for Gemini CLI. In OpenCode they are now `/arckit.wardley-climate` and so on, and in GitHub Copilot `/arckit-wardley-climate`; when you update an OpenCode or Copilot project with `arckit init --here`, it removes the old files. Codex (`$arckit-wardley-climate`), Kimi Code, Antigravity and Mistral Vibe already used the hyphens. Documents the commands wrote before keep their names and codes (WVCH, WDOC, WCLM, WGAM).

  The hyphens also mean their documents get a Build Provenance block. The hook that writes it reads the command's name from the document's footer and couldn't read a name with a dot in it, so documents from these four commands never had one.

### Fixed

- **In-place upgrades preserve existing project files** (#1241). `arckit init --here` and `arckit init .` keep your README, changelog, version, documentation index and assistant settings. They list differing files, install missing files and refresh ArcKit commands. Use `--replace PATH` for each starter file you want to overwrite.

- **The Pages Document Map now matches the full document ID** (#1252). In both Category and Timeline, a reference to `SECD` no longer points to `SECD-MOD`, and a reference to `PRIN` no longer points to `PRIN-COMP`. If the referenced document is missing, the map draws no line.

- **A reference to an MOD Secure by Design or principles compliance document links to that document.** A mention of `ARC-001-SECD-MOD-v1.0` or `ARC-001-PRIN-COMP-v1.0` was recorded as a link to `ARC-001-SECD` or `ARC-001-PRIN`, so `/arckit:impact`, the navigator's orphan list and the `/arckit:pages` graph pointed at the wrong document. (#1235, from @cleoanka)

## [6.27.1] — 2026-12-11

### Fixed

- **Home Office assessments settle a document and the code disagreeing the same way each time.** If a document said unit tests run on every pull request and the repository had none, `/arckit-uk-homeoffice:uk-ho-segas` sometimes called the testing requirements Not met and sometimes Partly met. Now the code decides, in all the overlay's commands that read a repository, and the assessment says what each one shows. Planned work, and evidence kept in another repository, are treated as before.
- **Defra assessments settle a document and the code disagreeing the same way each time.** The code decides, in all four commands that read a repository, and the assessment says what each one shows. Something a document says is kept in another repository is now Not evidenced, where it was sometimes credited as Partly met. Planned work is treated as before.

## [6.27.0] — 2026-12-11

### Added

- **A new overlay for teams that follow the Home Office's engineering standards.** `arckit-uk-homeoffice` is built from the Home Office's public Engineering Guidance and Standards, published at <https://engineering.homeoffice.gov.uk/> under the MIT licence. It is experimental, community-maintained, switched off until you enable it, and not made or endorsed by the Home Office. Its seven commands:
  - `/arckit-uk-homeoffice:uk-ho-principles` adopts the Home Office's 19 engineering principles as your architecture principles, so `/arckit:principles-compliance` and the design reviews check work against them.
  - `/arckit-uk-homeoffice:uk-ho-segas` assesses a product against the standards: each of the MUST requirements that applies gets a status, the evidence behind it and the action that closes any gap. Give it a local copy of the product's repository with `--repo` and it also reads the files and git history, without running anything.
  - `/arckit-uk-homeoffice:uk-ho-ai-engineering` assesses how the team builds software with AI tools, against the Home Office's Use AI standard.
  - `/arckit-uk-homeoffice:uk-ho-product-docs` finds where each part of the product's minimal documentation set lives, and what is missing.
  - `/arckit-uk-homeoffice:uk-ho-api` reviews each API the product offers against the Home Office's two API standards, reading its OpenAPI or other specification without calling the API.
  - `/arckit-uk-homeoffice:uk-ho-reliability` assesses how reliable the service is and plans what it needs: service levels, surviving failures, scaling, load, stress and soak testing, monitoring, and the four DORA delivery metrics.
  - `/arckit-uk-homeoffice:uk-ho-test-strategy` writes the product's test strategy around the Home Office's testing standards and its eleven quality practices.

  Some standards rest on Home Office material that isn't public, such as the Password Policy and the register of approved AI tools. The commands never say what it contains; they record anything that depends on it as waiting for someone inside the Home Office to confirm. Install with `claude plugin install arckit-uk-homeoffice@arckit-claude`, then `claude plugin enable arckit-uk-homeoffice`. The [overview guide](docs/guides/uk-homeoffice-engineering-overlay.md) says where to start.

- **A new overlay for Defra teams.** `arckit-uk-defra` is built from Defra's public AI digital toolkit, <https://digital.defra.gov.uk/ai-toolkit>, and its architecture guardrails and principles, <https://defra.github.io/architecture/>, both under the Open Government Licence. It is experimental, community-maintained, switched off until you enable it, and not made or endorsed by Defra. Its eight commands:
  - `/arckit-uk-defra:uk-defra-ai-triage` checks whether AI is right for an idea the way Defra's AI Capability and Enablement team does. It drafts the answers to the toolkit's five questions from your documents, rates the eight criteria the team scores a request on green, amber or red with the reason, and records the options you considered.
  - `/arckit-uk-defra:uk-defra-ai-delivery` assesses how your team and its suppliers use AI tools to build the service: which tools and MCP servers you use, what data they see, and whether AI-written code goes through the security checks the toolkit asks for.
  - `/arckit-uk-defra:uk-defra-ai-guardrails` assesses a service that uses AI against Defra's eleven AI guardrails, using the evidence Defra asks for in the phase you're in, and names the route for anything not met.
  - `/arckit-uk-defra:uk-defra-ai-agents` checks the design of a service's AI agents: what each one can do and under whose identity, where a person approves an action before it happens, what is logged, and how the agents are defended against instructions hidden in the content they read.
  - `/arckit-uk-defra:uk-defra-guardrails` assesses a service against all of Defra's architecture guardrails, from hosting and identity to data, security and accessibility, with Defra's ten-point self-assurance checklist and the route for anything not met.
  - `/arckit-uk-defra:uk-defra-exception` drafts a request for an exception to a Must guardrail in Defra's own template, ready for your team to check and send to the Technical Design Authority.
  - `/arckit-uk-defra:uk-defra-tda` drafts a submission to the Technical Design Authority in Defra's eight-section template, after checking whether your work needs the TDA at all.
  - `/arckit-uk-defra:uk-defra-principles` adopts Defra's DDTS doctrine and its eight architecture principles as your architecture principles, so `/arckit:principles-compliance` and the design reviews check work against them.

  Defra's tools radar says Claude Code plugins aren't yet approved for delivery work and allows two MCP servers. ArcKit is a Claude Code plugin with seven MCP servers, so a Defra team should check with the AI Capability and Enablement team first and turn ArcKit's MCP servers off with `/mcp`; none of these commands needs them. The exception request and TDA submission are drafts for your team to send: ArcKit sends nothing, and never fills in a decision. Install with `claude plugin install arckit-uk-defra@arckit-claude`, then `claude plugin enable arckit-uk-defra`. The [overview guide](docs/guides/uk-defra-overlay.md) says where to start.

### Changed

- **The advice on the output-limit error is corrected (#1214).** The README said your Claude plan set a 32K output limit, and that a document written to a file doesn't count toward it. Neither is so: the limit depends on the model, and a document the model writes into a file is model output too. The Token Limit Error section now says what to do: type `continue` if the reply stopped part-way, ask for the document in parts, or raise `CLAUDE_CODE_MAX_OUTPUT_TOKENS`. The commands that cited the 32K figure now give the real reason for saving the document and replying with a summary: printing the document as well would double the output.

### Fixed

- **ArcKit's hooks tell GitHub Copilot how to start them (#1197).** With the ArcKit Claude Code plugin enabled in a repository's `.claude/settings.json`, the GitHub Copilot app also loads ArcKit's hooks, but it started each one without its script. Every hook failed, and Copilot refused every tool call, even `git status`. Each hook now also carries the start command Copilot's documentation asks for. This hasn't been run in the Copilot app yet, so #1197 stays open. Nothing changes in Claude Code.

- **Design reviews record their verdict and conditions in a defined format.** HLD and DLD templates now carry one Review Verdict and a table with ID, Kind, Condition, Status and Evidence. `/arckit:health` reads exact statuses: MET with evidence records completion; OPEN, NOT MET and CONTRADICTED leave a blocking condition unresolved. A DLD review verifies only the named HLD review/version in the same vendor/folder scope, and can mark an HLD review's condition met only once the DLD review is approved: a draft or rejected one can't clear it, though it can still keep it open. An older review is read by its verdict: one that approved with conditions, or whose verdict can't be read, is sent for a manual check instead of guessing its conditions from prose, and one that is rejected, pending or awaiting re-review, or approved with no conditions listed, isn't. An older review's verdict is read even when the review was saved with Windows line endings, strikes out an earlier verdict ("~~REJECTED~~ APPROVED WITH CONDITIONS") or says "Not approved yet", which is pending, and its conditions section ends at `***` or `___` as well as `---`. Unsupported custom layouts and incomplete or conflicting records, including a condition marked MET with no evidence, are sent for a manual check too. A re-review that is still pending keeps the open conditions of the last completed review before it. The review templates now say what each record section may hold, so a new review stays readable. An unfinished re-review names earlier versions whose obligations still need checking, including ones already marked SUPERSEDED. Custom templates are preserved; migration requires checking and recording the outcome, not an automatic rewrite (#1222, #1183).

- **`/arckit:analyze` shows the verdict of every design review.** It read verdicts only from a vendor's `reviews/` folder, but `/arckit:hld-review` and `/arckit:dld-review` save reviews beside the vendor's documents. It now reads both (#1183).

- **Principles with prefixed numbers are read.** Before `/arckit:principles-compliance` or a design review runs, ArcKit adds a table of your principles to the conversation. It found only headings such as `### 3. Keep it simple`, so principles numbered `ORG-1` (your own, kept alongside an overlay's) or `DDTS-01` (Defra's) were left out of that table. It now reads those headings too.
- **The project list comes back after compaction.** ArcKit's hook that re-adds your projects and documents to the conversation after `/compact` or auto-compaction was registered on Claude Code's PostCompact event, which can't add anything to the conversation. So it never worked, and Claude Code 2.1.339 showed a validation error after each compaction. It now runs on SessionStart, which Claude Code runs again after every compaction (#1201).
- **A project can hold more than one Agent Security Architecture.** `/arckit:agent-security`, in the AI Agent Architecture overlay, now writes one per agent, toolset or AI coding tool, numbered in `agent-security/` (`ARC-001-AASE-001-v1.0.md`). A project that adopts GitHub Copilot, Claude Code and OpenAI Codex gets one for each. Before, AASE allowed one document per project and ArcKit's filename check blocked a second. Running the command again for a scope that already has one writes its next version. An AASE written before this change stays in the project root. Its next version goes to `agent-security/`, and the root copy is marked SUPERSEDED (#1198).
- **Documents built from a `/arckit:template-builder` template can be saved.** The command makes up a type code for each template, such as `SECAS`, and its documents are named with it, but ArcKit's filename check blocked any code it didn't know. The command now records the code in `.arckit/doc-types.json`. The filename check, the Pages dashboard and the project context read that file, so the document is allowed and listed under its own name. A repository can add codes there but not change ArcKit's own. If you made a template before this release, add its code to that file yourself; the template-builder guide shows how (#1198).
- **Commands look for documents in the folder ArcKit saves them to.** Some commands looked in the project root, or for a file name ArcKit never writes, and carried on as if the document didn't exist. TOGAF's `/arckit:architecture-repository` looked for ADRs and diagrams without their numbers, so it never found one. `/arckit:uk-nhs-dtac`, in the UK NHS overlay, looked for design reviews in the project root instead of `vendors/<vendor>/`. `/arckit:datascout`, `/arckit:framework` and `/arckit:story` looked for research outside `research/`. Eight commands in the Australia overlay named diagrams without `diagrams/`. A new test checks every command, agent and reference file in every plugin against the folders ArcKit writes to.
- **The project scan reads every folder ArcKit saves documents to.** `/arckit:navigator`, `/arckit:health`, `/arckit:impact`, `/arckit:search`, `/arckit:graph-report`, `/arckit:analyze` and `/arckit:traceability` start from a scan of your projects, which read only six subfolders. G-Cloud and DOS documents in `procurement/`, agent security architectures in `agent-security/`, Defra exception requests in `exceptions/`, and documents in `audits/`, `changes/` and `framework/` were left out of every count, list and check. The scan now reads every folder a document type is saved to, so a new folder is included as soon as its type is added. The notice at the start of a session that lists new external files now also counts documents in those folders and in each vendor's folder, so it no longer calls a file new when a later document has already used it.
- **`/arckit:navigator 001` finds your global principles.** When you named a project, the navigator left out `000-global`, so it always said the principles were missing and told you to create them.
- **Codex reads prefixed principle numbers too.** The fix that lets principles numbered `ORG-1` or `DDTS-01` be read reached Claude Code but not the Codex extension, which keeps its own copy of that code.
- **Two vendors' reviews with the same file name are both read.** `/arckit:hld-review` and `/arckit:dld-review` save each vendor's review in its own folder, so two vendors reviewed at v1.0 both have `ARC-001-HLDR-v1.0.md`. ArcKit's project scan kept only one of them, so `/arckit:health` checked one vendor's open conditions, and search, impact, the navigator and your published pages showed one review. Both are now read.
- **Published pages keep their cross-references when a file is gitignored.** When anything under `projects/` was gitignored, `/arckit:pages` removed every link between documents from the dependency graph, not just links to the ignored file.
- **The Codex plugin works without `arckit init` (#1090).** Codex skills looked for ArcKit's templates, reference files and helper scripts only in the project's `.arckit/` folder, which `arckit init --ai codex` creates. With the plugin alone, that folder isn't there, so a command couldn't read its template or run `create-project.sh`, though the plugin carries every one of those files. Each skill now says to use the project's copy when it exists and the plugin's own copy when it doesn't. A template in `.arckit/templates-custom/` still comes first, and nothing changes for projects set up with `arckit init`.

## [6.26.3] — 2026-12-07

### Changed

- **The Paperclip plugin is built on Paperclip's current plugin SDK, 2026.1202.0**, up from 2026.416.0, and so needs Node.js 24.11 or later to build. It also tells Paperclip when it has nothing running, so Paperclip can let its server sleep while ArcKit is enabled. Before, an enabled ArcKit kept the server awake.
- **ArcKit's install steps use uv, and only uv.** The README, the getting-started page, the upgrading guide, the extension READMEs, `llms.txt` and four articles gave pip as a way to install or update the ArcKit CLI, and three of those articles said `pip install arckit-cli`. The `arckit-cli` package on PyPI isn't published by ArcKit, so that command installed someone else's copy. Every page now gives `uv tool install arckit-cli --from git+https://github.com/tractorjuice/arc-kit.git` and links to uv; to update, add `--force`. If you installed `arckit-cli` from PyPI, that copy isn't ArcKit's: remove it, then install with uv.
- **The `/arckit:pages` guide explains the Document Map.** It had no word on it. A new section says what a line means (one document mentions another by its document ID), what pointing at a document shows, what the Category and Timeline layouts and the Project filter do, what each border colour means, and why a global document such as the principles can show as an orphan.

### Fixed

- **The Paperclip install steps now include connecting ArcKit for your agents.** From Paperclip 2026.1202.0, released on 2 December 2026, installing a plugin gives no agent its tools. An agent reaches them only through a connection installed for it or for the whole company, and is otherwise refused with `deny_connection_not_installed`. Paperclip lists ArcKit's tools as a connector named ArcKit, which needs no sign-in. The plugin's README and the getting-started page now say to find it under Plugins in Paperclip's sidebar, connect it and choose which agents can use it on its Permissions tab. Installs that existed before the upgrade were connected for the whole company by Paperclip and keep their tools.
- **Updating the Paperclip plugin includes `npm install`.** The update steps said to run `git pull` and `npm run build`, which keeps the packages already installed. With the plugin now on a newer SDK, that build fails. They now say `git pull`, `npm install` and `npm run build`, and that Paperclip restarts the plugin on the rebuilt files.
- **The release script updates the Paperclip plugin's lock file version.** `bump-version.sh` changed `package.json` but not `package-lock.json`, which still said 4.20.2.
- **The Paperclip plugin's description gives the right number of commands.** It said 116, and the plugin has 194. It now takes the number from the command list.

### Security

- **The `/arckit:pages` site opens only the repository's own documents** (GHSA-6pph-5c7w-5p58). The site opens the file named after the `#` in its address, and nothing checked that the path was one of the repository's documents. A crafted link such as `#../../../other-owner/other-repo/main/fake.md` made it fetch Markdown from any public GitHub repository and show it under the site's address, as if it were one of the project's documents. A path ending `.html` could show a page from another GitHub Pages site of the same owner in a frame. Scripts in fetched Markdown never ran, and nothing private could be read.
  - The site now opens only files in the `projects`, `docs` and `.arckit/guides-custom` folders, by a path that never steps up a folder, however many times it is percent-decoded. Anything else shows "Document not available", without sending a request. A link from a document to a file outside those folders, such as the repository's `README.md`, now shows the same message.
  - A site published from the `docs` folder alone, as GitHub Pages usually is, no longer looks for a file one folder up first. On a host that keeps an owner's sites side by side, such as `<owner>.github.io`, that address is another of the owner's sites. The site fetches Markdown and images straight from the repository's raw files instead. An HTML page, such as a presentation, shows a notice there instead of a frame. Raw files are served as text, so such a site could never show one.
  - Role guide links no longer encode their slashes; links written the old way still open, on any host.
  - Each site's `docs/index.html` is a copy of the template, so **run `/arckit:pages` again after updating** to fix an existing site.

## [6.26.2] — 2026-12-05

### Changed

- **ArcKit has a security policy.** Every ArcKit repository now has a `SECURITY.md`: report a vulnerability privately through GitHub's form on arc-kit, <https://github.com/tractorjuice/arc-kit/security/advisories/new>, never in a public issue. The policy covers the plugins and extensions published from arc-kit, and each release copies it into every published repository, so it can't be lost when a repository is rebuilt. Fixes go into the latest release only.
- **ArcKit has an X account, [x.com/arckitorg](https://x.com/arckitorg).** An X icon now sits beside the GitHub, Discord and LinkedIn icons at the top of every arckit.org page, and the README links the account. It will carry a short notice of each release and article, with the arckit.org link.
- **The Antigravity plugin has a square icon.** Its plugin list showed the stacked ArcKit logo, which is wider than it is tall and has navy lettering that disappears on a dark theme. It now shows the ArcKit mark on a navy tile with a transparent margin, the shape Google asks for in the Antigravity Marketplace: square, at least 128 pixels, with about 10% padding, and readable on light and dark themes. A test holds the icon to that, because `agy plugin validate` doesn't check it.

### Fixed

- **`/arckit:health` reports review conditions that haven't been met** (#1172). The unresolved-conditions check never reported anything. It looked for each condition in the review it came from, which always contains it. It also took every review for a conditional approval, because the review's Recommendation checklist names that verdict, and it found no conditions under the "Conditions for Approval" heading the review commands write. It now reads the verdict from the review's Status line and takes the conditions from that section, leaving out advisories. Only a status cell can resolve a condition, such as a Status column that starts "Resolved" or "✅ MET", so "Isn't met" and "To be addressed at DLD review" don't count. That cell can be in the condition's own row, in another table in the conditions section, or in a table under a heading that tracks this review's conditions, such as "Condition Tracking". An issues table that reuses the condition IDs, or a table about a previous version's conditions ("Verification of v1.0 Conditions"), closes nothing. For an HLD review, the DLD review's new HLD Condition Verification table (section 2.4) decides: `/arckit:dld-review` now records each HLD condition there as met, not met or contradicted, and names the HLD review it checked, so a check of an earlier version doesn't close a re-review's conditions. A column that says what has to happen, such as "Required Resolution", a deadline such as "Resolved by end of Q1", an answer of no ("Resolved: No") and a partial result aren't read as met, and nor is a cell that says later on that the condition is still open, to be confirmed, incomplete or reopened. Where a condition's rows disagree, it stays open. A ticked verdict is read whether its options are split by `|` or not, a verdict line is read in a bullet or a blockquote too, and a verdict is the one its line leads with. "Conditional on" and "conditions apply" mark a conditional approval, and "Not yet approved" is pending. Terms shaped like IDs, such as AES-256, aren't taken for condition IDs. Complete, passed and ✓ count as met, and "by" is a deadline only before a date. Accepted, approved and confirmed count only after a tick or beside a word such as met, because on their own they usually mean the condition was agreed. A conditional approval whose conditions can't be found is reported for a check by hand. A review marked approved, or whose verdict can't be read, is checked too when its conditions section still lists blocking conditions, so a conditional approval worded in an unusual way isn't missed. `/arckit:analyze`'s vendor list reads the verdict of each review in a vendor's `reviews/` folder the same way: it showed every templated review there as approved with conditions. Wording elsewhere, such as the Final Decision's "must be resolved by", closes nothing. Only a review's newest version is checked, and its versions beside the design and in its `reviews/` folder count as one review. A requirement ID that leads a condition, such as `DR-01`, is that condition's ID. The Codex extension's health check is fixed the same way.
- **`/arckit:health` no longer flags retired documents** (#1168). A document is retired when the first word of its Document Control status is `SUPERSEDED` or `ARCHIVED`, or, for an ADR, `Rejected` or `Deprecated`, so `Superseded by ARC-001-ADR-005` counts and `Accepted (replaces the deprecated ADR-000)` doesn't. When a document's newest version is retired, every older version is too, so recording a rejection as a new ADR version retires the proposal before it. Before this, only the overdue-review check skipped any retired documents. An archived research paper was reported as stale 180 days after it was archived, a series whose newest version was archived was reported for version drift, and a superseded requirements document's dropped IDs were reported as orphaned. Clearing them meant re-dating the retired document. Now no check reports a retired document, a rejected ADR or superseded review no longer counts as covering a requirement, and the session-start monitor's overdue-review notice follows the same rule. The Codex extension's health check is fixed the same way.
- **Version drift is judged per document.** It grouped every document of one type, so `ARC-001-ADR-001` and `ARC-001-ADR-002` counted as two versions of one document, and it ordered versions as decimals, so v1.9 counted as newer than v1.10. Two vendors' reviews with the same name counted as one document too. It now groups the versions of each document in its folder, orders them part by part, and counts only the versions in use: marking the older versions `SUPERSEDED` clears the finding.
- **A document's status is read from Document Control.** The health and graph checks took the last `Status` row in the file, so a later table with its own status, such as a data contract's ODCS status, replaced it. They now read the first, as the session-start monitor already did, and an empty status is read as empty rather than as the next cell.
- **An accepted ADR is no longer reported as forgotten because its status mentions its past.** `Accepted (was Proposed until review)` was read as Proposed. The first word now decides, as it does for retirement, and a status such as `DRAFT (awaiting sign-off)` now counts as a draft.
- **`/arckit-nl:nl-nora` and `/arckit-nl:nl-gemma` handle a failed reference refresh the same way every time** (follow-up to #1111). When the script rejects its call, the command runs it again as chosen (`nora` or `all`, `python3` or `python`) from the project root, and if it is rejected again, carries on with the extracts already there, as it does when Python is missing, or stops and says why if there are none. Python counts as missing only when neither `python3` nor `python` runs, and a `manual` status is recorded with its note alone, since only an `offline` line carries an error.

## [6.26.1] — 2026-12-01

### Changed

- **ArcKit's write checks block in the form Claude Code now asks for.** The six checks that run before a write (file names, protected files, secrets in a file, vendor scores, Wardley Maps and backlog totals) now block with `hookSpecificOutput.permissionDecision: "deny"`. Claude Code has deprecated the top-level `decision: "block"` they used before. What they check, and the reasons they give, are unchanged. The prompt check keeps `decision: "block"`, which is still current for prompts. `ENFORCEMENT.md` also now says that the supplier-document gate doesn't see a shell command a skill runs as it loads; ArcKit's own skills have none.

### Fixed

- **`nl-references.py` usage errors name the problem** (#1111, from @trednets): an empty `--dir` or `--from-xml`, a directory given as a file, a second `--from-xml`. On macOS `--dir` accepts a differently cased path to the project.
- **`/arckit-nl:nl-nora` and `/arckit-nl:nl-gemma` stop when Python is missing and there is no extract** (#1111, from @trednets), and tell you how to proceed: install Python 3 or place an extract by hand. A usage error from the script is quoted rather than passed over. The NORA assessment counts *Not applicable* in the kwaliteitsdoel tally and the GEMMA roll-up, and the GEMMA quality check asks for a note when the bedrijfsfunctiemodel extract is missing.
- **ArcKit's write checks run in the Antigravity CLI.** A live `agy -p` run found that none of them ran: a document with an unknown type and a document holding a GitHub token were both written, and the manifest wasn't updated. The CLI names its file tools `write_file` and `edit_file`, and the plugin's `hooks.json` matched only the IDE's names. It now matches both; the IDE's names are kept. The adapter reads the CLI's arguments (`Path`, `Content`, `Target`, `Replacement`) as well as the IDE's, and checks an edit's text under every one of those names whichever edit tool is used. It reads a relative CLI path from the agent's working directory, as the CLI does. It stops a call that names two different files, and a relative path when Antigravity gives no folder to read it from.
- **Migrating old file names puts G-Cloud and DOS documents where ArcKit expects them.** `migrate-filenames.sh` moved G-Cloud and DOS files out of `procurement/` to the project root, where ArcKit's file-name check blocks them. They now go to `procurement/`. It also no longer renames a correctly numbered document in a folder that holds several types (an AWS research document became `RSCH`), still numbers an old `ARC-…-v1.0` name that lacks a sequence number, and numbers migrated files after the highest number already in the folder, so `--force` can't overwrite an existing document. A dry run now shows the same numbers a real run gives.
- **Commands find design reviews where `/arckit:hld-review` and `/arckit:dld-review` write them.** The reviews go in `vendors/<vendor>/`; `/arckit:conformance`, `/arckit:service-assessment`, `/arckit:story` and `/arckit-arc42:arc42-debt` looked only in a `reviews/` folder. They now look in both.
- **Re-running a research command gives the next numbered report.** `/arckit:research`, `datascout`, `gov-reuse`, `grants`, `gov-landscape`, `gov-code-search` and the three cloud-research commands could produce an ID such as `GLND-002-v1.1`. Each run now writes the next report at `v1.0`, as `/arckit:tenders` already did, in Claude Code and in the other assistants ArcKit supports.
- **Antigravity: research subagents can write their reports.** Antigravity gives an agent that lists no tools only a small read-only set, and ArcKit's twelve research subagents listed none. In a live run on 30 November 2026, `/arckit-gov-code-search` handed over and searched, but its subagent couldn't write the report or open a repository page, so it passed a draft back instead. Each subagent now lists the Antigravity tools that match its Claude Code tools: reading, writing, running commands, editing where the Claude Code agent edits, and for those that fetch pages, `search_web` and `read_url_content`. Each name was checked one at a time against the CLI's tool registry, because one name Antigravity doesn't know stops the subagent from starting. The IDE's names for the same tools were accepted too, but aren't listed until they've been tried beside the CLI's.
- **Project context reaches Claude in large repositories.** Claude Code passes Claude only a file path and the first 2,000 characters of any hook context over 10,000 characters. ArcKit's project inventory went over that in larger repositories, so after `/compact` it was effectively lost, and `/arckit:search`, `impact`, `analyze`, `traceability` and `health` handed their commands up to 300,000 characters of which Claude saw 2,000. These hooks now stay under 9,500 characters: they keep the most useful part first (every project's counts and the most recently changed projects' files, the best search matches, the documents an impact query reaches, HIGH health findings) and end with a line saying what was left out and how to get it. Small repositories see no change. On macOS the context after `/compact`, a subagent's context and the Kimi adapter's output could also be cut off at 8 KB, because the hook exited before its output was written; that is fixed.

### Documentation

- **The site, README and guides match what ArcKit does** (#1152). A documentation audit on 25 November 2026 checked arckit.org, the README, all 21 plugin READMEs and all 277 guides against the code and corrected about 250 statements. Install lines give one plugin per line, because `claude plugin install` installs only the first plugin named, and say to enable an overlay, because overlays start off. OpenCode commands are written `/arckit.<command>`. Design reviews are found in `vendors/<vendor>/`, and a research re-run writes the next numbered report. The security hooks guide describes the Node hooks that run today. The install page gains Kimi Code and Paperclip tabs, and the certification page says Foundation opens in January 2027.
- **Each assistant's README says what it ships** (#1153). The Gemini, Codex, Copilot, OpenCode, Kimi, Paperclip, Mistral Vibe and Antigravity READMEs now give the right numbers of agents and MCP servers, drop skills and command counts that weren't true, and give Paperclip's real install commands.
- **The Practitioner certification pilot is planned for 2027** (#1156), after Foundation opens, rather than December 2026.

## [6.26.0] — 2026-11-24

### Added

- **Antigravity: subagents, write checks and a rule.** The plugin now carries three more of the five parts an Antigravity plugin can hold. Twelve research commands hand their work to a subagent (`agents/arckit-<command>-agent.md`) and keep the full instructions beside the skill for a session that can't start one. `hooks.json` runs ArcKit's file-name, protected-file and secret gates before a file is written and the manifest update after, through one adapter (`scripts/antigravity/agy-hook.mjs`) that translates Antigravity's hook input and output so the gates ship unchanged. A glob-triggered rule carries the artefact conventions. The adapter works on real paths, so a workspace and a file spelt through different links are treated as the same place, and it shares one time budget between the gates so it always answers before Antigravity's hook timeout. All three pass `agy plugin validate --strict`; none has been run in a live Antigravity session yet. `/arckit-evaluate` and `/arckit-score` stay in the main conversation.
- **The food safety overlay records your allergen information, cleaning schedule and suppliers, and gives you the diary's blank pages.** `arckit-uk-food` has four new commands, each with a guide written for the person running the business. `/arckit-uk-food:uk-food-allergens` records each dish against the fourteen allergens, one dish and one detail at a time: "contains" only from the labels, product specifications and suppliers' statements you give, or a named person's look at a single whole food, and "does not contain" only as a named person's own statement. It never works an allergen out from a dish's name, never looks a product up, and never says a dish is free from anything or suitable for anyone. `/arckit-uk-food:uk-food-cleaning-schedule` and `/arckit-uk-food:uk-food-suppliers` fill in the pack's cleaning schedule, suppliers' list and contacts list, one entry at a time in your own words: they suggest nothing and look nobody up. `/arckit-uk-food:uk-food-record-sheets` prints the pack's blank diary cover, opening and closing checks, week page and prove it records, for people at the business to fill in and sign by hand; the tool never keeps the diary. A named person signs off the allergen information, the cleaning schedule and the suppliers and contacts; nobody signs the diary and record sheets. The `uk-food-sfbb` build recipe now builds all twelve documents, and still confirms nothing and signs nothing off. The overlay is still experimental, covers England and Wales only and is off until you enable it. It is not legal advice, and the Food Standards Agency has not reviewed or endorsed it.

### Changed

- **If you already use the food safety overlay:** after updating, run `/arckit-uk-food:uk-food-check`. Your completion record shows as out of date, because it now also lists the four new documents; nothing you have written or signed off changes. Asked to sign off "cleaning" on its own, `/arckit-uk-food:uk-food-sign-off` now asks whether you mean the Cleaning safe methods or the cleaning schedule.
- **The Antigravity plugin installs with one command.** It has its own repository, `tractorjuice/arckit-antigravity`, filled at each release: `agy plugin install https://github.com/tractorjuice/arckit-antigravity`. Before, you built it from a clone of arc-kit.
- **arckit.org covers Antigravity.** The getting-started page has an Antigravity tab with the install steps, and the home page, the Claude Code plugin page and `llms.txt` list it as experimental. The Gemini CLI and Antigravity instructions point to each other, on the site and in the READMEs.

## [6.25.0] — 2026-11-22

### Added

- **An experimental plugin for Google Antigravity.** `extensions/arckit-antigravity` is generated from the same commands as every other assistant: each ArcKit command is an Agent Skill invoked as `/arckit-<command>`, with five MCP servers that need no key. `arckit init --ai antigravity` scaffolds a project for it. It passes Antigravity's own plugin check and one command has been run there; the rest are untried, so it is installed from a build of this repository and has no published repository of its own.

### Fixed

- **Mistral Vibe: a file path is no longer rewritten as a command.** The Wardley mapping commands told the assistant to write `/tmp/arckit-wardley-owm` where the file is `/tmp/arckit-wardley.owm`, because the extension's command prefix also appears inside the path. The path is now left as it is.

## [6.24.0] — 2026-11-20

### Added

- **The workflow has its own guide.** [The ArcKit Workflow, Phase by Phase](https://arckit.org/guide/workflow.html) goes through each phase from project plan to published documentation: the command to run, what it produces and what it draws on. It is the walkthrough the README used to carry, now on the site where a search can find it.

### Changed

- **The update notice says how to turn automatic updates on.** When a newer ArcKit is out, the notice at the start of a Claude Code session used to say only that auto-update was off, so nothing changed until you updated by hand. It now says where the switch is: `/plugin`, the Marketplaces tab, `arckit-claude`, auto-update on. It still gives the command to update now, and the way to pin a release for a regulated engagement.
- **The food safety overlay asks one question at a time.** The profile and safe methods commands used to put ten to seventeen questions in one message, and the replies came back in shorthand that had to be matched to the right question. Each message now asks one question, named by its worksheet reference (such as `XC-01-Q14`), and the answer is recorded before the next is asked. Say "skip" to leave a question for later. A safe method is named once, with how many of its questions are left, and a safety point shared by questions in a row is quoted once. The own methods command asks for one part of an entry at a time. The document is written again after each safe method, after the profile's questions about the business, and whenever you stop (#1132).
- **In Claude Code, the food safety overlay puts yes-or-no questions in a selector.** Typing "yes" a dozen times in a row is slow, and a typed reply could come back in a form the worksheet refuses. The profile, safe methods and own methods commands now show the questions that take yes or no as a selector, up to four at a time, each with the pack's wording, and you choose an answer for each or type what you do instead. An answer may be marked as recommended only where the pack sets out a method and asks whether you follow it; nothing is recorded unless you choose it. Questions you answer in your own words, and every other assistant, stay as they were: plain text, one question at a time (#1135).
- **The README says what ArcKit is and how to install it on the first screen.** It opens with what ArcKit is, in the words people search for, then the two install lines for Claude Code, links to getting started, the command reference, the guides and the films on arckit.org, and a picture of a real output. Before, the install command was 93 lines down and the README had no link to arckit.org at all. A list of what ArcKit drafts links each document to its guide.
- **The README is nearly a third shorter.** Quick Start is arranged by assistant: Claude Code in full, and Gemini CLI, GitHub Copilot, Codex CLI, OpenCode CLI, Mistral Vibe and Kimi Code each in a block of its own with how to install, start a project, run a command and update. The workflow is a 15-row table that links to the new guide. The overlays sit under one heading with a table of all 20. The second Documentation section, the second list of example projects and the repeated Copilot and Codex instructions are gone.
- **"Why ArcKit?" lists what you get, in terms you can check,** and says what ArcKit costs: it is free, and the AI coding assistant it runs in usually is not. The token figures are under "Context footprint" and were measured again on Claude Code 2.1.326: about 14,600 tokens in every session.
- **"UK Government Compliance" is now "UK Government assessments".** Each command drafts an assessment for the accountable person to decide on, which is what the README's own limits section says.
- **The comparison with other tools names its sources and the date they were checked,** and gives each tool's cost in words.
- **ArcKit's settings examples turn automatic updates on.** Claude Code leaves automatic updates off for any marketplace that isn't Anthropic's own, and a marketplace has no way to turn them on for you: the choice is the `autoUpdate` line of the marketplace entry in a settings file. The test-repo template, the MCP servers guide, the test-repo notes and this repository's own settings now carry that line, as the enterprise guide already did, so a team that copies one gets each ArcKit release without doing anything. A test keeps every published example that way.
- **In Claude Code, a command that has to ask which project or document you meant shows the choices.** Some two dozen commands asked that in plain text when a name matched more than one, or when no project was named: `/arckit:research`, `/arckit:datascout`, `/arckit:grants`, `/arckit:gov-reuse`, `/arckit:tenders`, `/arckit:competitors`, the three cloud research commands, `/arckit:analyze`, `/arckit:trello`, `/arckit:navigator`, `/arckit:impact`, the repository audit and eleven commands of the G-Cloud overlay. Each now lists the candidates and puts the question with the question selector, with none marked as recommended. With no answer the command stops; it never picks the most recent, and a build does not pick the first. The repository audit, before it scores a codebase against a project that may describe a different system, and the two agent architecture commands that find fewer than three agents, offer the safe choice as the recommended one. Other assistants ask in plain text, as before.

### Fixed

- **Food safety overlay: an error about a wrong value prints one line.** The helper script printed its full usage text after every error, including a sign-off date still to come. It now prints the usage only when an option is missing or is not one the command takes (#1132).
- **The README's overlay install commands install the overlay.** `claude plugin install` takes one plugin name and ignores a second, so `claude plugin install arckit arckit-uae` installed the core plugin and nothing else. Twelve commands in the README had that form. Each now installs the overlay by name and enables it, since an overlay is switched off until you enable it.
- **The README names overlay commands as Claude Code does.** It showed 103 of them as `/arckit:uae-pdpl`, which Claude Code answers with "Unknown skill": the command is `/arckit-uae:uae-pdpl`. The Overlays section says what the other assistants call the same command.
- **The README no longer says the Claude Code plugin updates itself with no action needed.** It does only once automatic updates are turned on. The README now says how: in `/plugin`, under Marketplaces, or with the `autoUpdate` line in a settings file.
- **Figures in the README match what ships.** GitHub Copilot gets 14 custom agents, not 10. The Gemini CLI and Mistral Vibe extensions bundle five MCP servers, not two and four. The EU, French, Dutch and Austrian overlays have 30 commands, not 29: `fr-irn` was missing from the list.
- **The README no longer says Windows needs bash and jq.** ArcKit's hooks have run on Node for some time, and the platform table beside that note already showed the Claude Code plugin as fully supported on Windows.

## [6.23.0] — 2026-11-19

### Added

- **A new overlay helps a small catering business in England or Wales build its food safety documents** from the Food Standards Agency's *Safer food, better business for caterers* pack. `arckit-uk-food` is experimental, community-maintained and switched off until you enable it. Its five commands record the business profile, work through the pack's five sections of safe methods one safe method at a time, record the business's own methods and its written procedure for any special process word for word, show what is finished in a completion record, and record a named person's sign-off, which covers the document exactly as it reads when it is signed. Only an answer a named person at the business confirms is printed as the business's answer: anything else reads NOT YET ANSWERED, with any proposed answer and where it came from beside it, and the pack's wording reaches a document only through a script that prints it unchanged and checks it. A document whose header says it is signed off when no sign-off is recorded fails that check. It is not legal advice, and the Food Standards Agency has not reviewed or endorsed it. Each command has a guide written for the person running the business, and the overview guide is on arckit.org. The `uk-food-sfbb` build recipe writes the draft documents that are not there yet; a build has nobody to answer, so it confirms nothing and signs nothing off. Help wanted: a food safety co-maintainer.

### Changed

- **A build recipe can say how short a document may be.** `/arckit:build` failed any document of 100 lines or fewer, and a recipe could not change that. A recipe target can now set `min_lines`, the fewest lines its document may have; a target without it still needs more than 100, as before, so no existing recipe builds differently. The food overlay's `uk-food-sfbb` recipe sets one for each of its documents, so it now builds the business's own methods with the others.
- **ArcKit no longer tells you to promote a draft that only its own command can change.** `/arckit:health`'s long-running draft finding told you to promote such a draft to review or approval, and the session-start notice listed it as stale. A document type can now name, in the registry, the command that sets its status (`statusSetBy`), and a draft of such a type is left out of both. The food overlay's eight document types are the first: only its sign-off command changes their status, and its completion record always stays a draft. An overdue review is still reported for every type.

### Fixed

- **Gemini CLI: a command that runs a bundled script by a quoted path finds the script.** The Gemini extension names its own folder `~/.gemini/extensions/arckit`, and a shell does not expand `~` inside quotes, so a command that quotes a script's path could not run it: the food and legacy IT overlays' commands, `/arckit:tenders`, `/arckit:competitors` and the Netherlands GEMMA and NORA commands. Such a path now starts `$HOME`. Gemini replaces `${extensionPath}` only in its manifest and hooks, not in a command's text, so the path is written out. No other extension changes.
- **Paperclip: the document ID and knowledge-export scripts run from the published package.** The Paperclip package published its `scripts/` and `hooks/` folders but not `config/`, which two of those scripts read the document type registry from. Installed from the package, `generate-document-id.mjs` and `okf-frontmatter.mjs` stopped with a missing-module error. The package now includes `config/`, and a test holds every published script to folders the package ships.

## [6.22.1] — 2026-11-17

### Changed

- **Every film now has the larger text.** All 76 command films, the 128 overlay films and the recipes explainer have been re-made and re-uploaded with English captions, and the guide pages and command reference link to the new ones. The first 101 went up with 6.22.0.
- **A build can run without progress summaries.** While a build's workers run, Claude Code makes extra requests to write a one-line summary of each. The build guide now says how to turn them off (`CLAUDE_CODE_DISABLE_AGENT_PROGRESS_SUMMARIES=1`, from Claude Code v2.1.318) and what you lose.
- **The enterprise guide shows how to keep the retired `tractorjuice/arc-kit` marketplace off managed machines**, so nobody adds it beside `arckit-claude` and gets every plugin twice.
- **arckit.org has a page for ArcKit as a Claude Code plugin**, with the install steps, what the plugin contains and which marketplace to add. The home page links to it.
- **arckit.org also counts visits with Cloudflare Web Analytics**, alongside Google Analytics. It sets no cookies. The privacy page says what it sends.
- **ArcKit now needs Claude Code v2.1.319 or later.** That release closes three ways a command could get past a permission check or the sandbox. It also runs ArcKit's after-write steps on an artefact written just as you send a new message; earlier versions skipped them, leaving the artefact with no provenance block and no entry in the published index. Run `claude update`, and if you set `minimumVersion` or `requiredMinimumVersion`, raise it to `2.1.319`. Below it ArcKit still runs and warns at session start.
- **A plugin removed from the `arckit-claude` marketplace is now uninstalled for you.** The marketplace sets `forceRemoveDeletedPlugins`, so if a plugin is ever withdrawn, Claude Code removes it at the next session start and lists it under Flagged in `/plugin`, instead of leaving a copy that reports "not found in marketplace". No plugin is being removed.
- **Eleven overlay READMEs give an install line that works in one step**: `claude plugin install <overlay> --marketplace tractorjuice/arckit-claude` adds the marketplace if needed and brings the core plugin with it (Claude Code 2.1.275 or later). The old line named no marketplace.

### Fixed

- **Figures on arckit.org were out of date.** The getting-started page named an old minimum Claude Code version, and the home page undercounted the UK commands, agents, jurisdictions and sectors. They are corrected, and a test now compares them with the repository.
- **Section links in a published documentation site no longer show "Document not found".** A link to a heading inside a document, such as a contents list written in the document's own Markdown, was treated as the name of a file to open. It now scrolls to the heading. A link to another document can also name a section (`ARC-001-REQ-v1.0.md#executive-summary`) and the site goes to it. Run `/arckit:pages` again to pick up the fix on an existing site.
- **The core plugin's marketplace listing said 75 commands.** It has 76.
- **The research handoff check no longer repeats a reader's own words in its errors.** When a reader's reply failed the check, the error lines named the offending key or value, so text a web page had planted could reach the main session inside ArcKit's own message. Errors now name positions in the schema only: unknown keys are one line that lists the keys the schema allows, and no value is quoted. The validator script used by the non-Claude extensions reports errors the same way. Follow-up to #1020.
- **Only Claude Code's own details of a reader's result keep their text** when the check replaces the reply, so a field the check does not know cannot carry reader text past it.
- **A report that no hook checked is validated before it is used.** If a reader is not run in the foreground, or the check does not run, its report arrives without the check's `valid` line. The research commands, `/arckit:evaluate` and `/arckit:score` now run the validator on such a report themselves and use only its output. `ENFORCEMENT.md` and `READER-PATTERN.md` now say plainly that these two cases are asked of the model and not enforced, which the earlier wording overstated.

## [6.22.0] — 2026-11-12

### Changed

- **The command films are easier to read.** Every film is being re-made with larger text, because the first versions were hard to read on a phone. The first 101 are live: all 76 core command films and the films for the AI agent architecture, EU, Austria and part of the Australia overlays. The guide pages and the commands page now link to the new versions; the old links still play.
- **`/arckit:research` now reports evidence and makes no decisions.** It used to score each option, rank the options and give a build-or-buy verdict for each category. It now reports what each option offers, lacks and costs, with sources, and the market evidence for each capability: how many products cover it, from how many vendors, and whether a utility, GOV.UK platform or open-source project does. `/arckit:wardley` decides how to source each capability, `/arckit:sobc` appraises value for money, and `/arckit:evaluate` and `/arckit:score` score suppliers. `/arckit:sobc` now reads the research report's costs and the Wardley map's sourcing.

### Added

- **arckit.org now tells agents where ArcKit's plugins and skills are.** The site publishes an Agentic Resource Discovery (ARD) manifest at `https://arckit.org/.well-known/ard.json`, linked from the homepage. It lists the seven public ArcKit plugin and extension archives (Claude Code, Gemini CLI, Codex CLI, OpenCode, GitHub Copilot, Mistral Vibe and Kimi Code) and the four reference skills, each with the questions it answers, so a registry or agent that reads ARD can find them. Lighthouse's agentic browsing audit reports the manifest as valid.
- **`/arckit:research` now reads prices from G-Cloud pricing documents.** Suppliers publish their G-Cloud prices in a PDF linked from the listing, which web fetch can't read, so those options had no price in the report or for the business case. For the leading options in each category, ArcKit now downloads that PDF from the Digital Marketplace and reads the prices from it. Claude Code only.

### Fixed

- **`arckit init` now sends Claude Code users to the right marketplace.** The assistant menu and `arckit init --ai claude` both told people to run `/plugin marketplace add tractorjuice/arc-kit`, the older marketplace, and so did the testing step in CONTRIBUTING.md. All three now name `tractorjuice/arckit-claude`, as the README has since June. The older marketplace still works for anyone who already added it, but adding both registers every plugin twice. A new test fails if the old install command, a plugin id from the old marketplace or its settings entry appears in the repo again.
- **The sitemap now says when each guide last changed.** None of the 262 guide pages on arckit.org had a date in the sitemap, so a search engine had no signal that a guide had been corrected. Each guide's entry now carries the date its text last changed, and the date moves only when that guide's own text does.
- **`/arckit:research` now measures each option against the category it was found in.** It used to measure every product against the whole project's capability list, so a good dashboard tool looked weak for not being a forms tool. A product that does more than the category asks no longer looks worse for it.

## [6.21.0] — 2026-11-09

### Added

- **`/arckit:hld-review` gets a second, independent look at the design before it writes the review.** Three fresh reviewers each read the design through one lens: comprehension, principles or requirements. They see only the design, the principles and the requirements, and none of the session's draft findings or verdict, so a gap the review has already explained to itself still gets caught. The comprehension reviewer explains the design back in plain words; where that differs from what the supplier meant, the document is unclear. A new section 11.5 gives every finding an outcome. Findings that were added to the issues list, not accepted, or rated lower than the reviewer rated them are listed in full with the reason; the ones the review had already raised go on one line against the issue they match. Nothing is dropped silently, and a reviewer that fails twice is shown as not run. The reviewers can read files but can't write, browse or start other agents. The step needs Claude Code; other runtimes skip it and say so in the review. The approach is adapted from Google's [Elephant-Goldfish Model](https://egm.dev).
- **A neutral moderator now settles differences between the two vendor scores.** The command that gave the first score no longer decides between its score and the independent one: in five early runs on a borderline bid it kept its own score every time the two disagreed. Now a moderator sees both scores and their reasons as "Evaluator A" and "Evaluator B", lower score first, with nothing to say which is the command's, and decides the final score with a reason. Its decision is recorded unchanged; the command can tell you it disagrees but can't change it. `scores.json` records the moderator's status beside the independent scorer's, and if the moderator fails twice the command's own score stands, marked "not run". Applies to `/arckit:score` and `/arckit:evaluate`.
- **`/arckit:dld-review` gets the same fresh-eyes review, with a lens that checks the detailed design against the approved HLD.** Three reviewers read the detailed design: one explains it back, one reads it as the engineer who will build it and reports every decision it leaves to the builder, and one reads the HLD review and the approved HLD, then reports unmet conditions, unexplained departures from the HLD, and new components or stores of personal data the HLD doesn't have. The new section 10.5 settles every finding the same way as an HLD review's 11.5, and new architecture prompts the review to consider whether the HLD needs reviewing again.
- **Vendor scores are now moderated against a second, independent score.** After `/arckit:score` or `/arckit:evaluate` scores a supplier, an independent scorer scores the same claims against the same criteria. It never sees the first scores or the conversation, isn't told which vendor it is, and can't open any file, so it can't read the bid or earlier scores. This follows the public-sector practice of evaluators scoring on their own before agreeing a final score. For every criterion where the two differ (in `/arckit:evaluate`, by a fifth or more of its points), the neutral moderator in the entry above decides the final score and records why. "Averaged" doesn't count as a reason. `scores.json` keeps both original scores beside each moderated one, the evaluation gets a Moderation section, and `compare` and `audit` show how many criteria were moderated for each vendor. The `scores.json` validator warns if a moderated criterion has no reason, or if its final score differs from the stored one. Vendors scored earlier show as "Not recorded". Both scorers apply the same rule that a claim showing how, or where it has been done, outweighs a promise, so they differ on judgement and not on rules. The step needs Claude Code.

## [6.20.0] — 2026-11-07

### Added

- **`arckit-arc42` overlay: `/arckit:arc42` writes an [arc42](https://arc42.org) architecture description from the artefacts you already have** (#1053, from @chrismckelt). It fills all 12 arc42 sections from the requirements, stakeholders, principles, ADRs, diagrams, data model, security assessment, risk register and glossary, citing each source by Document ID rather than copying it. Diagrams are reproduced unchanged from their `DIAG` artefacts. A section no artefact covers is marked "Not yet documented." and listed in a Gap Register with the command that would fill it, and a Source Artefacts table records the version of everything read, so you can see when the description is out of date. The command works only on an existing project, never on `000-global`, and stops without writing if the project has no requirements, stakeholder analysis, HLD review, diagrams or ADRs. It asks no questions, so it also runs unattended and inside build recipes, and it records any default it takes (such as a `[PENDING]` owner) as an assumption. In Claude Code the `arc42-full` recipe builds the source artefacts and then the description; the guide lists the equivalent commands for Codex. Install with `claude plugin install arckit arckit-arc42`. The adapted arc42 template, by Peter Hruschka and Gernot Starke, is licensed CC BY-SA 4.0 and every copy, including the embedded and converted ones, keeps its attribution, licence link and changes notice; ArcKit's own code stays MIT. Generated descriptions keep the written attribution notice but not the template's licence metadata, because arc42's licence does not extend to the content you write in its structure. Because the `arckit-cli` wheel and sdist ship the template, their PyPI metadata now uses the PEP 639 expression `MIT AND CC-BY-SA-4.0` in place of the MIT classifier and lists the arc42 notice beside `LICENSE`.
- **arc42 overlay: four commands for the sections core does not cover, and a handover to Spec Kit** (#1062, from @chrismckelt). `/arckit:arc42-quality` writes the quality tree and measurable quality scenarios for section 10 (`QUAL`), grouped by the nine dimensions of the [Q42 quality model](https://quality.arc42.org); each response measure quotes its requirement's target, and goals without one are listed rather than estimated. `/arckit:arc42-concepts` documents the crosscutting concepts for section 8 (`CONC`), each traced to the ADR or design that settles it; an undecided concept gets candidate approaches for an ADR, never a decision. `/arckit:arc42-debt` consolidates the technical debt that audits, conformance assessments, design reviews, ADRs and risks record into one register for section 11.2 (`DEBT`), without estimating effort. `/arckit:arc42-handover` turns the arc42 description into an SDD handover pack (`SDDH`): a constitution, one feature brief per epic and plan inputs for Spec Kit, with every carried requirement, decision and principle tagged `[ArcKit <ID>]` beside Spec Kit's own local IDs and every open question written as Spec Kit's `[NEEDS CLARIFICATION]` marker. The quality template and the command's Q42 classification are adapted from Q42 by Gernot Starke and licensed CC BY-SA 4.0, like the arc42 template, with attribution and a changes notice in `arc42-LICENSE.md`; the concepts, debt and handover templates are MIT. `/arckit:arc42` cites these documents, and the `arc42-full` recipe builds the quality scenarios and concepts, with `--enable DEBT` and `--enable SDDH` for the other two. The recipe also reads an existing backlog, codebase audits, conformance assessment, design reviews and principles compliance assessment when the project has them, without generating any that are missing.
- **Delivery evidence from Spec Kit comes back into ArcKit** (#1062, from @chrismckelt). `/arckit:traceability` reads the `[ArcKit <ID>]` tags in a Spec Kit `specs/` folder, or the folder `SPECS=<path>` names, and adds a Delivery Trace: each requirement's features, tagged task progress, untagged features and tagged IDs the requirements do not contain. Every project can have an `FR-001`, so each feature declares the project it delivers with an ownership tag, `[ArcKit Project 001]`, which the handover pack writes into every feature description. A feature counts only for the project it names; one with no ownership tag, or tags for two projects, is reported as a gap rather than credited. `/arckit:conformance` checks Spec Kit plans, data models, contracts and the constitution against the ADRs and principles, and fails a constitution that drops a non-negotiable principle. `/arckit:repo-audit` reads the specs as design intent and maps requirements to code through their tags. The enterprise-scale guide's Spec Kit section is now a worked example. It names Spec Kit's steps by their logical names (`speckit.specify`) and shows how each integration invokes them: `/speckit-specify` in GitHub Copilot's skills mode, `$speckit-specify` in Codex, `/skill:speckit-specify` in Kimi and `/speckit.specify` with slash-command notation.
- **`/arckit:health` flags out-of-date generated views (`STALE-VIEW`)** (#1062, from @chrismckelt). An artefact with a Source Artefacts table, such as an arc42 description or an SDD handover pack, is flagged when a source it cites has a newer version, including a global one such as the architecture principles in `000-global`, or when a later artefact of a type it cites, such as a new ADR, is missing from it. Global artefacts still raise no findings of their own. The health guides now describe all ten rules.
- **Harness dreaming: find the mistakes ArcKit keeps leading the model into** (`scripts/managed-agents/dream.py`). A maintainer script, based on the Claude cookbook *Dreaming with a dynamic workflow*, that reads finished runs (eval recordings from `eval-headless.py`, Claude Code session transcripts, self-harness traces) and distils them on Claude Managed Agents into a memory store of harness weaknesses: one page per repeatable mistake, naming the command, skill, template, reference or hook, with quoted evidence and a proposed gotcha. The store is exported to local files for review and turned into pull requests by hand; nothing it writes reaches a user's session. A lead agent with read-only tools writes a workflow that runs one analyzer per transcript and then one organizer, in a sandbox with no network and under a hard spend limit. The default is a dry run that stages the rendered transcripts locally so you can read what would be sent. Likely secrets are redacted, transcripts with a filled-in `OFFICIAL-SENSITIVE` or higher classification are left out unless `--allow-classified` is given, and a ledger skips transcripts a store has already seen, so a nightly run uploads only new ones. Not part of any plugin or extension. `tests/plugin/test_managed_agents_dream.py` covers the rendering, the guards and the request shapes, and drives a whole run, including cleanup after a failure, against a fake client.
- **NORA and GEMMA for the Netherlands overlay.** `/arckit-nl:nl-nora` assesses a Dutch government service against the NORA architectuurprincipes NAP01–NAP17, per implicatie and per Vijflaagsmodel layer, rolled up to kwaliteitsdoelen and kernwaarden; for a gemeente it adds the GEMMA principles alongside, never merged. `/arckit-nl:nl-gemma` maps a gemeente's application landscape onto the GEMMA referentiecomponenten and bedrijfsfuncties: coverage, overlap, gaps, standards, data exchange and roadmap candidates. ArcKit ships no NORA or GEMMA text: both commands first run the overlay's `scripts/nl-references.py`, which builds local extracts from the NORA Online API and the GEMMA Archi-repository and refreshes them only when the source has changed. Extracts placed by hand are never overwritten, and offline builds from downloaded files are supported. New doc-types `NORA` and `GEMMA`. Contributed by @trednets (#941).

### Changed

- **Checks on ArcKit artefacts stop the write when they can't run.** A check that hung, crashed or couldn't start used to let the write through, so it gave no protection at that moment. Now writing an `ARC-*` file, `scores.json` or a Wardley map, or reading a supplier's bid, stops and the error says why. **ArcKit needs Claude Code v2.1.295 or later**, and those files need Node on your `PATH`. Work in other repos is unaffected, and checks on other paths, prompts and shell commands still carry on if they fail, because stopping those could leave a session unable to diagnose the problem.
- **Checks work when the plugin folder is a symlink, and when a session starts in a subfolder.** Through a symlink, five hooks did nothing and reported success. From a subfolder, the checks on `ARC-*` filenames, `scores.json`, Wardley maps and backlogs didn't run.
- **`/arckit:evaluate` and `/arckit:score` won't start if they can't keep bids out of the session,** and a reader's reply is held back if the check on it breaks.
- **`/arckit:evaluate` and `/arckit:score` no longer read a bid in the context that scores it.** A read-only reader opens one supplier's documents and returns short claims against each criterion, and scoring uses only those claims, so text planted in a bid can't reach the scoring context. A hook denies the command's own `Read`, `Grep` and `Bash` on supplier documents while it runs, and `/arckit:hld-review` is unaffected. Each vendor's claims are saved so a score can be traced to its source. A criterion with no claim scores 0, and `/arckit:score compare` won't recommend a vendor with a failed mandatory qualification. If any document can't be read, the vendor stays unscored and you're told why, so **export Word documents to PDF first**. Integrity findings now hold a type, file and location, with no quote. **Evaluations move to `projects/<id>/vendors/_evaluations/<vendor>/`**, because a bid pack could otherwise use ArcKit's filenames. Before re-scoring a vendor evaluated with an earlier release, move its `evaluation.md` and `notes.md` there: scoring stops for a vendor whose folder still holds them. Scoring is still a judgement on what a supplier claims, so a bid that misleads the reader can still move a score. Other runtimes have no subagents and keep reading bids in one context (#873).
- **`/arckit:evaluate` and `/arckit:score` keep a record of integrity findings.** Text in a proposal aimed at the evaluator was already ignored, but `score` only printed it to the console, and neither command's documents had anywhere to put it. Each vendor's `evaluation.md` and the comparison document now have an Integrity Findings section. `scores.json` records each finding's type, file and location, with no supplier text, because `compare` reads that file back. `compare` and `audit` show the findings, and a finding against the top-scoring vendor is named in the recommendation.
- **`/arckit:hld-review` and `/arckit:dld-review` treat supplier designs as evidence.** A design is written by a party that gains from approval, so text in it aimed at the reviewer is not followed. Each instance is now listed in a new Integrity Findings section of the review, which states None found when there are none.
- **`/arckit:gcloud-search` and `/arckit:gcloud-clarify` treat supplier pages as evidence.** A service page is written by a party that gains from being shortlisted, and `gcloud-search` scores it in the same context that reads it. Text on a page aimed at the reader is no longer followed, and each instance is listed under a new Integrity Findings section. `gcloud-clarify` carries those findings into each service's risk assessment.
- **`/arckit:build` reads existing evidence instead of discarding it, and rebuilt artefacts keep their IDs** (#1062, from @chrismckelt). An optional target that is off by default was dropped from its dependents' inputs even when the project already had its artefact, so a recipe could not use an existing backlog or codebase audit without generating a new one. Such a target is now adopted: it is never built, it is recorded as pre-existing, and its dependents read it (the latest version of every instance, for a multi-instance type such as codebase audits). `--exclude` still drops it entirely, and `--enable` still builds one when none exists. A worker rebuilding a target may now also read that target's previous version, which the commands' version detection needs to keep IDs, owners and the Revision History stable.

### Fixed

- **CI now checks the reader and writer tool limits that `ENFORCEMENT.md` lists as enforced.** The page named `check-agent-frontmatter.py` as the control, but the script only checked that an agent had a `tools:` list, not what was on it. It now fails if a reader holds a tool that can write or a writer holds one that can fetch. All 10 readers and 9 writers already passed, so nothing changes for users. The page's reader list also gains `TodoWrite`, which every reader holds.
- **`/arckit:evaluate` sets its criteria before it reads any bid.** It used to read every proposal in `vendors/` before working out what it had been asked to do, so a new framework's scoring criteria were written with bids in context. It now reads a proposal only when scoring that vendor, after the framework exists, and a comparison works from the saved evaluations.
- **Codex projects include the assets their commands and hooks read** (#1054, from @chrismckelt). `arckit init --ai codex` copied only the top-level template files, so commands could not resolve their Document Control header from `_partials/`, and the lifecycle hooks it installed could not load the configuration modules they import. It now copies the whole template tree, including the rendering rules and `_partials/` headers, and installs the configuration modules beside the hooks.
- **Paperclip commands read their templates and references from the installed package** (#1063, from @chrismckelt). The converter wrote every Paperclip template, reference and data path under `scripts/bash/`, so 165 of 178 commands pointed at files such as `scripts/bash/templates/requirements-template.md` that do not exist. They now resolve through `{arckit_package_root}`, which Paperclip replaces with its package root at runtime; script paths are unchanged. The package now also ships `skills/` (the Mermaid, PlantUML and Wardley references 21 commands read) and `hooks/` (the `owm-tidy.mjs` label tidier `/arckit-wardley` runs). The package's handler test looked up `arckit-legacy-assessment` after the command became `uk-legacy-assessment`, and CI had stopped running it. It is fixed, it now checks every command's assets exist and are published, and CI runs it again.
- **Headless evaluations now verify that the command actually loaded** (#1059, from @chrisns). The runner explicitly enables the inline plugin and its local dependencies, checks the CLI init event for the expected plugin sources and command, and rejects invalid live or replayed runs even if artifact graders pass. Dependencies are resolved from the selected manifests with mandatory exact pins, including on replay; installed namespace copies are disabled only for that session. Setup failures are recorded without aborting the batch, filtered replay selects recorded cases, and incomplete runs are distinguished from loading failures. Invalid comparisons cannot claim improvements. This corrects earlier Legacy evaluation claims where the model found the helper on disk without loading the overlay.
- **The ArcKit on GitHub page's dataset names its licence** (#1064), which clears a Google Search Console error.

## [6.19.0] — 2026-11-02

### Added

- **`arckit-uk-legacy`: assess existing systems against the UK's definition of legacy IT** (#1050, from @chrisns). A new optional overlay with one command, `/arckit-uk-legacy:uk-legacy-assessment`. It classifies each system as Accepted, Action-Required or Legacy on the seven criteria of the GDS and CDDO *Updated Definition of Legacy IT* (17 August 2026), including Legacy inherited through a dependency. Separately, it calculates the score from the published *Legacy IT Risk Assessment Framework* (red-rated at 16 or above), which the guidance keeps apart from the classification. Findings stay provisional where policy approval or evidence is missing, and each one links to an owned remediation action. A bundled helper does the arithmetic, draws the risk and component charts and verifies the report, and the framework sources ship with the overlay, so it works offline. The overlay is experimental and off by default; install it alongside `arckit`. Supporting changes: a new `runtime-assets:` command frontmatter field ships a command's helper, schema and data files to every generated target, checked by `converter.py --check-runtime-assets` on every wheel build. `arckit init` now copies the Document Control partials and the merged `scripts/` and `schemas/` into every scaffold, and `evals/` folders are left out of every published plugin, including core.

### Fixed

- **`/arckit:pages` sites no longer run HTML from documents or filenames** (#875, from @johnfelipe). The generated site rendered Markdown with marked and inserted the result, and built the sidebar, search results, dashboard and document header from manifest titles and paths, without escaping. A document, or a file or folder name (an `external/` filename becomes its title), could therefore run script in the reader's browser, and a Mermaid block could do the same through `securityLevel: 'loose'`. Rendered Markdown is now passed through DOMPurify (if the library fails to load, the document is shown as escaped source instead of unsanitised HTML), every title and path in the sidebar, search, dashboard and headers is escaped, including quotes, so a name such as `001-x" onmouseover="alert(1)` can't break out of an `href` or `data-path` attribute, and Mermaid runs at its default `strict` level (HTML in labels is encoded; `<br/>` line breaks still work, `click` callbacks are disabled).
- **An Awareness quiz attempt can be submitted only once, so the quiz can no longer be used to work out the answers** (#1016, from @johnfelipe). The Worker accepted the same attempt as many times as it was sent for three hours and gave the exact score on every fail, so a script could change one answer at a time, watch the score, earn a credential without knowing the material and collect the private question bank from the review shown after a pass. A passed attempt could also be resent under other names to issue more credentials. Each attempt now carries a random nonce and the Worker records it when the attempt is marked, so sending it again gets "This attempt has already been submitted" and a fresh set of questions. A fail now lists the areas to revisit without the score. Attempts expire after an hour instead of three. A submission refused for a mistyped name or a missing answer doesn't use up the attempt. Tests in `tests/certification/` replay a draw, a passed draw under new names, and a draw signed without a nonce.
- **`/arckit:import-okf` no longer carries HTML from an imported bundle into your research notes** (#1021, from @johnfelipe). The importer copied each bundle file's title, metadata, original frontmatter and body into the `ARC-NNN-RSCH-NNN` note as they were, so a `<script>` or `<img onerror>` tag supplied by whoever prepared the bundle reached the `/arckit:pages` site and ran in the browser of anyone who opened the note. The title and the metadata table now show HTML, links and `|` characters as plain text, and the original frontmatter and the imported body sit inside a code block whose fence is longer than any run of backticks they contain, so they can't close it early. The body is kept word for word inside that block for review. `tests/plugin/test_import_okf.mjs` imports a malicious bundle and checks that nothing outside a code block can render as HTML.
- **The filename hook no longer creates folders, and only acts inside your project** (#1019, from @johnfelipe). Before you approved a Write to a misnamed `ARC-*` file, `validate-arc-filename.mjs` created the subfolder it was about to suggest, such as `decisions/` or `research/`. It found the project by cutting the path at the first `projects/` without resolving `..`, so a crafted path such as `/home/you/Xprojects/B/../../../repo/projects/001-x/ARC-001-ADR-v1.0.md` made it create `/home/you/Xprojects/B/decisions` and name that folder back to the model as the correct place to write. The hook now resolves the path, checks it lies inside `<repo>/projects/<project>/` (the repo found from the session's working directory) and leaves any other path alone. It no longer creates directories at all: the Write tool creates the missing subfolder once you approve it. A misnamed file inside a project is still blocked with the corrected path, as before. `tests/plugin/validate-arc-filename-confinement.test.mjs` checks that a traversal path leaves nothing on disk.
- **A research reader's reply that fails the handoff check no longer reaches the orchestrator** (#1020, from @johnfelipe). When a reader's reply was invalid against its schema, held no JSON, or came from a reader that did not complete, `hooks/validate-reader-handoff.mjs` only added a warning and left the reply in place, so text copied from a vendor page, README or MCP result — including the `<system-reminder>` markup and forged turn markers the sanitiser had just rejected — sat in the context that holds Write and Bash. The hook now replaces any such reply with a neutral `[ArcKit: reader reply withheld …]` line and lists the errors, each cut to 200 characters, for the single re-dispatch; only a background launch receipt passes untouched. `scripts/validate-handoff.mjs` also reports errors on an object key at its sanitised path, so a key's invisible characters no longer travel inside the error message. `tests/plugin/validate-reader-handoff.test.mjs` and `tests/plugin/sanitize-handoff.test.mjs` cover each branch.
- **`/arckit:health` no longer writes through a symbolic link** (#1022, from @johnfelipe). The hook wrote `docs/health.json` wherever the path pointed, and git recreates symbolic links on clone and pull, so a link committed as `docs/health.json` or `docs` could make the health check overwrite another file you can write, such as `.git/config`, with its JSON report. The hook now refuses when `docs` or `docs/health.json` is a symbolic link, or when `docs` resolves outside the repository, and says so in its report instead of writing. Otherwise it writes a new temporary file inside `docs/` and renames it over `health.json`. The Codex hook has the same fix, and `tests/plugin/test_graph_inject.mjs` and `tests/codex/test_codex_extension.py` cover both kinds of link.
- **Kimi: the protected-file and secret-in-file gates now see Kimi's file tools** (#1024, from @johnfelipe). Kimi Code names its file tools `WriteFile` and `StrReplaceFile` and passes the target as `tool_input.path`, with an edit's new text under `edit.new`. The Kimi hook adapter forwarded that payload untouched to hooks that only look at `Write`/`Edit` and `tool_input.file_path`, so `file-protection.mjs` and `secret-file-scanner.mjs` allowed every Kimi write, and `StrReplaceFile` never matched their `Edit|Write` matcher at all. The adapter now rewrites the payload into Claude's shape before running the hook, the Kimi matchers name both tool sets (anchored, so an MCP tool whose name merely contains "Write" is not caught), and those two guards fail closed: an unparseable payload, a write with no target path or with two different ones, or a guard that crashes or times out blocks the write instead of allowing it. Still not smoke-tested against a live Kimi runtime.
- **On Codex, a shell command can no longer write a credential file by dodging the hook's word match** (#1017, from @johnfelipe). The Codex hook checked `Bash` commands for protected files such as `.env`, `id_rsa` or `*.pem` only when the command used one of a dozen verbs, and only after splitting it on spaces. A redirection with no space (`echo x>.env`, `printf x >.env`), or a tool outside the list (`dd of=.env`, `curl -o id_rsa`, `ln -sf`), got through. The hook now splits commands on redirections and shell operators as well as spaces, also checks the command with quotes and backslashes removed, and blocks any `Bash` command that names a protected file, whatever the verb. A command that only reads such a file, such as `cat .env`, is blocked too, because the hook can't tell a read from a write in shell text. The Claude Code plugin is unaffected: its file-protection hook doesn't inspect `Bash`.
- **The Codex hook no longer approves reads of its own files or calls to its own scripts** (#1018, from @johnfelipe). It answered `allow` for any `Read` inside the extension's directory and for a plain call to an allowlisted helper script. The script check matched the text `$CODEX_PLUGIN_ROOT/scripts/…` before the shell expanded it, the read check didn't resolve symlinks, and after `arckit init --ai codex` the extension's directory is the project's own `.codex/` folder, which the agent can write to. A script planted at `.codex/scripts/bash/common.sh` therefore ran without a prompt. Like the Claude plugin since 6.17.2, the hook now never approves a tool call: it still blocks credential-file edits, secret writes and bad artefact filenames, and Codex's own approval policy decides the rest. Approval of the bundled knowledge MCP servers is unchanged.
- **Session history and external file names can't pose as instructions at session start** (#1023, from @johnfelipe). The SessionStart hook copied the last three entries of `.arckit/memory/sessions.md`, which holds commit subjects and is committed to the repository, into Claude's context as they were, and listed new files in `projects/*/external/` the same way. Anyone able to push a commit could put text there that read as an instruction. Both now arrive inside a block tagged with a random ID and a note to treat it as data only, as the graph context already does. Control characters, line separators and backticks are removed, each line is capped at 300 characters and each block at 4,000. The Codex hook's session memory gets the same treatment. `tests/plugin/session-start-context.test.mjs` and `tests/codex/test_codex_extension.py` cover a hostile entry.
- **The protected-file guard checks the file a write actually lands in** (#1025, from @johnfelipe). `hooks/file-protection.mjs` decided on the text of the path alone, so a committed symlink with a harmless name, such as `docs/notes.md` pointing at `../.git/config` or `../.env`, let an Edit or Write through. It now resolves symlinks, including dangling links and links in a parent folder, and blocks if either the requested path or the resolved one is protected; the reason names the resolved target. Every `.env.*` file is now protected, not only `.env.local`, `.env.production` and `.env.development`, so `.env.staging` and `.env.test` are covered; `.env.example`, `.env.sample` and `.env.template` stay editable. The folders where a filename may carry a word like `secret` or `api_key` are now anchored: `docs/`, `projects/` and `.arckit/templates/` at the repository root, and `commands/`, `templates/`, `agents/` and `hooks/` in the plugin itself, so `/tmp/docs/api_key.txt` or `src/docs/secret.txt` is blocked. The hook also runs on `NotebookEdit`, reading its `notebook_path`. The Codex hook resolves symlinks the same way before its protected-file check and reads `notebook_path` too. Regression tests: `tests/plugin/file-protection.test.mjs` and `tests/codex/test_codex_extension.py`.
- **`/arckit:pages` no longer indexes gitignored files inside a published project** (#1026, from @johnfelipe). The publish guard in `hooks/sync-guides.mjs` asked git only about `projects/` and each project directory, so a gitignored `vendors/`, `external/` file or single artefact inside a published project still reached `docs/manifest.json` (path, title, vendor names, and in `dependencyGraph` the full Document Control), and an ignored project still appeared in `projectHealth`. Every candidate path (documents, subfolders, vendor documents and `vendors/scores.json`, external and global files, dependency-graph nodes) now goes through one `git check-ignore --stdin` call; graph edges, `reqIndex` and `projectHealth` are pruned to match. Ignored files are counted in the summary.
- **Codex `$arckit-pages` gets the same confidentiality defaults as Claude Code** (#1026, from @johnfelipe). The hand-maintained `extensions/arckit-codex/hooks/sync-guides.mjs` had none of them: it now skips gitignored paths, leaves the vendor ranking out unless `VENDOR_SCORES=true`, writes `docs/llms.txt` only with `LLMS=true` (removing one an earlier run generated), and reports the CONFIDENTIALITY section naming artefacts marked above OFFICIAL. The guard block is byte-identical in both hooks, checked by `tests/plugin/sync-guides-codex-parity.test.mjs`.
- **The `/arckit:pages` dashboard shows change, audit, framework and procurement documents** (#1035). Documents filed in `changes/`, `audits/`, `framework/` and `procurement/` had no dashboard section, so they didn't appear, and on Codex the hook crashed when a project had any of those folders. All four now have a section in both hooks.
- **arckit.org shows overlay commands in their Claude Code form, and the commands page lists every plugin** (#1029, #1043). Overlay commands were shown as `/arckit:<command>`; they now read `/arckit-<overlay>:<command>`, the way Claude Code names them. The tier list at the top of the commands page now includes `arckit-nl`, `arckit-oaa`, `arckit-au-energy` and `arckit-repo`.
- **More overlay facts checked against their sources** ([#982](https://github.com/tractorjuice/arc-kit/issues/982), [#1042](https://github.com/tractorjuice/arc-kit/issues/1042)). Every claim the two issues listed was checked against its primary source, and each overlay's command, guide, template and README now agree with it. The changes most likely to affect what you do:
  - **Australia:** the SOCI pack covers the enhanced CIRMP Rules (F2026L00701), with CISC's compliance dates of 10 June 2027 and 10 June 2028, and lists the register, CIRMP annual report and cyber incident reporting duties with their deadlines. ISM references follow the September 2026 ISM's 23 guidelines, and the Essential Eight strategies use ASD's names, unnumbered.
  - **Austria:** NISG 2026 registration closes on 4 January 2027 at the latest, through the NIS2-Services application on the USP.
  - **Canada:** `ca-charter` runs after the PIA and FITAA, and the data model is built before the privacy and security documents. The Security of Information Act is now cited by its current title, the *Foreign Interference and Security of Information Act*. PIA guidance cites the instruments in force, and the AIA no longer claims a 30-day pre-launch notice.
  - **EU:** Data Act citations are corrected (international governmental access is Art. 32, interoperability Arts. 33–36), and NIS2 is shown as not yet transposed in France.
  - **France:** the ANSSI qualification is PACS, the duty to publish source code comes from the CRPA, public contracts need at least one environmental award criterion, the RGESN is voluntary, and the 2026 procurement thresholds are corrected.
  - **Netherlands:** `nl-cloud` and `nl-exit` follow the *Implementatiekader risicoafweging cloudgebruik* v1.1, and the risk register runs after the four NL commands.
  - **UAE:** policy owners are named from the UAE Legislation Platform, cloud residency follows the National Cloud Security Policy v2.0 and its Appendix 6.6 certifications, PDPL transfers follow Articles 22–23, and the Code for Government Services uses its eight pillars.
  - **UK NHS:** DTAC follows form version 2.0, required from 6 April 2026.
  - **UK payments:** SM&CR covers FSMA-authorised firms, not payment or e-money institutions authorised only under the payment or e-money regulations, and the Allied Wallet, Premier FX and Dear CEO letter facts are corrected.
  - **USA:** AI assurance follows OMB M-25-21 and M-25-22, the FedRAMP JAB path is gone, and the SBOM command follows OMB M-26-05, under which the secure software attestation form is the agency's choice. Dead FedRAMP and OMB links are replaced.
  - **Method overlays:** O-AA cites the O-AA Standard Version 2.0 (April 2026). TOGAF's gap analysis reads the application inventory. The agent architecture overlay runs governance before security and integration, has a Critical escalation branch, and its maturity benchmarks are cited placeholders rather than invented levels.

## [6.18.3] — 2026-10-26

### Added

- **ArcKit certification starts with a free Awareness level, at [arckit.org/certification](https://arckit.org/certification/)** (#940, #942, #944, #947). Each attempt draws 10 questions from a pool of 30, two from each of five areas, and 8 correct answers pass. A pass earns an Open Badges 3.0 credential with its own link and a button to add it to your LinkedIn profile. The answers never reach your browser. The policies page covers appeals, extra time and other access arrangements, retakes, and how a credential can be revoked.

### Changed

- **ArcKit FDE now lives on arckit.org, at [arckit.org/fde](https://arckit.org/fde/).** Its three pages, the service, the ArcKit architects directory and the sample bootstrap pack, were on a separate site, and arckit.org/fde only forwarded there, so search engines credited that site instead of arckit.org. The FDE link in every page's menu, the home page footer, the FDE articles and llms.txt now point to arckit.org, and the sitemap lists the three pages. The pages are also easier to read. The small labels above each section were bright teal on white and are now dark green. The home page's menu stays readable after you scroll past the photo. Below 1,024 pixels wide the menu becomes a button instead of running off the edge. The photo at the top is 251 KB instead of 1.8 MB, so the page loads faster. Like the rest of arckit.org, the FDE pages count visits with Google Analytics and link to the site's privacy page.
- **Guides open with the answer** (#998, #999). The TCoP, ATRS and Secure by Design guides and 26 command guides, including the DPIA, risk register, business case, requirements and Wardley mapping guides, now start with what the standard or document is, who needs it and what goes in it, then the ArcKit command. Facts were checked at source on the way: the TCoP guide had the wrong points 12 and 13, the AI Playbook guide listed ten principles that aren't the playbook's, the Orange Book never uses the "4Ts", and the Secure by Design guides now list the government's 10 principles and MOD's seven. Three short reference pages that competed with the full guides in search now point to them. Two new guides cover the AWS documentation and Microsoft Learn MCP servers ArcKit bundles.

### Fixed

- **arckit.org's sitemap gives search engines the right dates and lists every public page.** The home, commands, guides, articles, public-sector, contributors and getting-started pages and llms.txt carried dates from June or July, although their content changed later, up to this month. Each now carries the date its text last changed, and those dates now update themselves: when a page's text changes, the date moves with it, while a change to the shared menu or footer leaves it alone. The privacy page was missing and is now listed.
- **The LinkedIn icon at the top of every arckit.org page opens ArcKit's LinkedIn page.** It used to open the ArcKit LinkedIn group. The group is still linked wherever a page names it, such as "Join the LinkedIn group" and the community section of each article.
- **Every page on arckit.org is readable in both themes, and none scrolls sideways.** In the light theme, the footer on every page was black text on a black background, which hid its links, the version and the licence. The privacy page's title was white on white, and four kinds of article tag were white on light grey. In the dark theme, the Getting Started banners kept a white box under light text, and some links kept the browser's default dark blue. The commands page's dependency matrix lost the colours its legend describes, and a link with keyboard focus showed blue on the yellow focus highlight. Orange and turquoise tags now use dark text, so they meet the contrast standard. Between about 769 and 1,190 pixels wide, a common laptop and tablet size, every page scrolled sideways because the navigation bar didn't fit. From 960 pixels its links now sit closer together, and below that it uses the menu button phones already have. Wide tables now scroll inside their own box instead of widening the page: on the guides at tablet widths, and on the commands and privacy pages. A long web address in a guide table now wraps. The articles page's theme button had no icon, and it skipped the automatic setting the other pages offer; it now works like theirs. Every guide and article page, and the 14 other pages, were checked in a browser for text contrast, sideways scrolling and broken images, in light and dark, at widths from phone to desktop.
- **Search engines can now read arckit.org's guides and articles.** The guide and article pages loaded their text in your browser, so a search engine saw the same empty "Guide Viewer" page for all 256 guides and one "Article" page for all 57 articles, and arckit.org turned up in Google only for its own name. Each guide now has its own page, `arckit.org/guide/<name>.html`, and each article's share link, `arckit.org/share/<slug>.html`, is now the article itself instead of a redirect, with its own title, description and preview card. Links you already have still work: the old guide-viewer and article-viewer addresses forward to the new pages, keeping any `#section` and campaign tags. Links from one guide to another now open the right page, including the 222 in the role guides that went nowhere. On a phone, a wide table scrolls on its own instead of stretching the page. The site's pages for the risk, traceability, stakeholder, principles, requirements, SOBC, TCoP and Service Standard guides also point teams with a gate coming up to ArcKit FDE; the guides inside the plugins are unchanged. `llms.txt`, the index AI assistants read, now lists ArcKit FDE under "Expert help" and links each article's Markdown, as it already did for guides, and every page points AI tools to its Markdown version. Maintainers run `uv run scripts/generate-site-pages.py` after editing a guide or an article, and `tests/plugin/test_site_pages.py` fails on a stale page.
- **Broken links and images on arckit.org's guides and articles are fixed.** Four guides linked to GitHub files that had moved or been removed, so the links led to "page not found": the build guide's skill and recipes, the Australian federal recipe, the citation instructions, and the NHS overlay's design log, which now opens the version from when it was written. The getting-started guide's link to the workflow diagrams opened raw Markdown; it now opens the formatted page on GitHub. Two articles showed four broken images, from diagrams that were never added to the repository. The Wardley suite article's missing diagram is the picture already at the top of its page. The ClaudeClaw article's project-structure diagram is now a text outline of the files, and its other two diagrams are gone because the text around them says the same thing. Two more articles no longer show their header picture twice. `scripts/generate-site-pages.py` now stops if a page links to a file that isn't in git, so a missing image or a moved file fails CI instead of reaching the site.
- **Diagrams on arckit.org's guides and articles are drawn instead of shown as code.** Four pages had a Mermaid diagram that readers saw only as its source: the Leaf Node Problem article's Wardley map, the standards map in the UK government guides, and the examples in the diagram and platform-design guides. They now draw in your browser, in the site's light or dark theme, and redraw when you switch. The standards map now runs left to right so its labels are readable, and gives the GovS standards the blue its text describes. The two syntax snippets in the C4 layout guide are now plain text, since they aren't complete diagrams. The pages guide's Mermaid example shows its closing fence correctly and names the Mermaid version `/arckit:pages` loads, 11.15.0. The site loads that same version, and only on a page with a diagram. In dark mode, code blocks no longer show a grey box behind every line.
- **Re-running a command no longer overwrites your earlier document** ([#946](https://github.com/tractorjuice/arc-kit/issues/946)). Thirteen commands, including `/arckit:risk`, `/arckit:stakeholders` and `/arckit:data-model`, wrote `v1.0` every time, so a second run replaced the first version and its Revision History. Every command that writes one document per project now checks for an existing version and writes the next one beside it: 1.1 for a refresh, 2.0 when the scope changes. It adds a Revision History row, sets Status back to DRAFT and leaves the earlier file as it was. The rule lives in one place, `references/version-detection.md`, and CI checks that all 41 of these commands follow it. `/arckit:glossary`, `/arckit:maturity-model`, `/arckit:strategy` and `/arckit:wardley.doctrine` no longer jump straight to v2.0 for a small change, and `/arckit:trello` uses the newest backlog when there are several.
- **Overlay commands read the documents they name** ([#949](https://github.com/tractorjuice/arc-kit/issues/949)). Some overlays pointed at document codes that ArcKit never writes, so those inputs were silently skipped:
  - Canada and UAE commands looked for "DR" and "DMOD" artefacts. DR is France's restricted-classification code and DMOD doesn't exist, so the data model was never read.
  - Six UAE commands looked for an "ARCH" artefact.
  - US templates cross-referenced FISMA, NIST53 and Canada's PIA instead of FIPS199, NIST and USPIA.
  - TOGAF's repository command read ANALYZE instead of ANAL, and `/arckit-agent-architecture:agent-maturity` read AASC and AAIT instead of AASE and AAIN.
  - 39 overlay and core guides listed inputs under unregistered codes.

  They now name the registered documents: the data model (DATA), the requirement groups inside REQ, architecture diagrams (DIAG), the vendor HLD, research (RSCH) and so on. `scripts/check-doc-type-registry.py` now also checks read globs, templates and guides, not only the filenames a command writes. The custom-commands guide now tells you to register your new command's code. `/arckit:evaluate` no longer writes its vendor comparison over the last one.
- **Overlay commands create projects and name documents with ArcKit's own scripts** ([#971](https://github.com/tractorjuice/arc-kit/issues/971)). 81 commands in 13 overlay and tooling plugins pointed the model at ArcKit's project and document-ID scripts by a path that doesn't exist in Claude Code. The model then made up the folder and filename itself, which skipped the scripts' checks: a document code ArcKit recognises, and the next number for documents a project can hold several of, such as ADRs. Each overlay now carries its own copy of the scripts and its commands run it. The UK finance commands, which couldn't run the document-ID script at all, now can, and the EU Cloud Sovereignty assessment can run its scorer. Overlay commands also no longer ask permission each time they read their own templates and references or run these scripts: like core's commands, they now pre-approve both. On Codex, Gemini and the other runtimes the commands now point at the scripts each extension installs.
- **ArcKit's helper scripts work on a Mac.** macOS comes with an older bash and different `sed` and `date` tools, and several of ArcKit's scripts failed on them. Listing projects stopped with an error, creating a project returned output that couldn't be read, the prerequisites check and `migrate-filenames.sh` stopped before doing anything, and the stale-document check at the start of a session never flagged a draft left unchanged for over 30 days. They now run on the Mac's own bash and tools, and a test runs them under every bash on the machine. Separately, a project name with a quote mark or backslash in it no longer breaks the project-creation output on any system.
- **Overlay facts checked against the law and the frameworks** ([#949](https://github.com/tractorjuice/arc-kit/issues/949)). Each overlay's command, guide, template and README now say the same thing, and that thing matches the primary source. The changes most likely to change what you do:
  - **Australia:** the Notifiable Data Breaches clock. 30 days is the limit for assessing a suspected breach; once it is an eligible breach you notify the OAIC and the people affected as soon as practicable, not on day 30. PSPF assessments now follow PSPF Release 2026 (six domains, numbered requirements), and the Digital Service Standard has 10 criteria.
  - **UK payments:** the SCA exemption articles are mapped correctly (Art 10 account information, 10A through an AISP, 11 contactless, 12 unattended transport and parking), the reference fraud rates are current, and the unsourced 150% trigger is replaced by the Article 20 rule. The safeguarding return is REP027.
  - **EU:** AI Act dates follow the adopted Digital Omnibus on AI (Regulation (EU) 2026/1744): high-risk obligations apply from 2 December 2027 (Annex III) and 2 August 2028 (Annex I). DORA replaces NIS2's risk, reporting and supervision rules for the financial entities it covers, not NIS2 as a whole.
  - **UAE:** the Smart Data Framework has four classes, Open, Confidential, Sensitive and Secret. The UAE Document Control header and the classification register now agree; documents already labelled Shared or Top Secret are not blocked.
  - **Austria:** NISG 2026 has applied since 1 October 2026; image processing is assessed under the GDPR after the VwGH's October 2025 ruling on §12 DSG.
  - **US:** a 3PAO prepares the official FedRAMP readiness report; `/arckit-us:us-fedramp-readiness` is the self-assessment ahead of it. NIST SP 800-53 Rev 5 has 20 control families.
  - **TOGAF:** `/arckit-togaf-adm:architecture-change` can save again. Its numbered change requests were blocked on every write.
  - Also corrected: Canada's ITSG-33 guide and procurement order, France's RGESN count (78), ANSSI measures and public-algorithm duties, the Netherlands TBB category, the NHS DCB0160 hazard list and EU MDR deadlines, Open Agile Architecture templates, agent-architecture oversight tiers, and Australian energy inputs.
- **Bulk builds write requirements after the stakeholder analysis.** `/arckit:requirements` reads the stakeholder analysis, but every `/arckit:build` recipe ran the two in the same wave. Requirements now wait for it in every recipe, and CI rejects a recipe that breaks the order.
- **Overlay commands keep earlier versions too.** The #946 fix covered core; 113 overlay commands that write one document per project still wrote `v1.0` every time, often by calling `generate-document-id.mjs` without a version. They now follow `references/version-detection.md` and pass the version through. Overlay commands that ask questions follow the one-message interview pattern, and CI checks both for every overlay.
- **Commands now find the documents they are told to read.** A read-through of all 76 core commands found prompts naming document codes that don't exist (AWSR, AZUR, MSBD, J936 and DM, plus SBD and DMOD in two templates). So a command could miss the AWS or Azure research, the MOD Secure by Design assessment, the JSP 936 assessment or the data model. They now use the registered codes.
- **Cloud research reads the vendor HLD.** `/arckit:aws-research`, `/arckit:azure-research` and `/arckit:gcp-research` looked for `ARC-*-HLD-*.md`, which no file is called. They now read the vendor HLD from `vendors/*/hld-v*.md`.
- **Google Cloud research is read wherever AWS and Azure research are.** Nine commands listed only AWS and Azure research as inputs: sow, mlops, evaluate, dos, finops, story, service-assessment, adr and tcop.
- **Clearer instructions in seven commands:**
  - `/arckit:backlog` no longer points to commands that don't exist.
  - `/arckit:secure` numbers its steps correctly.
  - `/arckit:servicenow` points to the right section.
  - `/arckit:health` gives the right number of detection rules.
  - `/arckit:platform-design` no longer calls requirements both mandatory and recommended.
  - `/arckit:gcloud-clarify` names the G-Cloud search file correctly.
  - Five commands now ask their questions in one message: data-mesh-contract, dos, evaluate, platform-design and jsp-936.
- **Two templates corrected.** The MOD Secure by Design template now describes continuous assurance, which replaced RMADS accreditation in August 2023, and its footer names `/arckit:mod-secure`. The Wardley gameplay template uses the same 11 play categories as the command.

- **Google Cloud research reads documentation pages again** (#1000). Google replaced the tools that fetch a documentation page on 8 March 2026, so `/arckit:gcp-research` could search but not read a page, and its region check failed. It now uses the current tool.
- **Traceability and analysis see each requirement's real priority** (#1005). The hook behind `/arckit:traceability` and `/arckit:analyze` read every requirement as SHOULD, so their priority breakdowns and the check for uncovered MUST requirements meant nothing. It now reads each requirement's MoSCoW priority and marks one with no priority as unspecified. Security requirements are now `NFR-SEC` everywhere, as the requirements template defines them; eleven commands, templates and guides used `NFR-S`, which the template uses for scalability.
- **Documents for assurance boards match their sources** (#1003, #1008, #1010). The documents ArcKit writes for DPIAs, risk registers, business cases, JSP 936, the AI Playbook, Service Standard assessments, TCoP reviews, FinOps, stakeholder analyses and MOD Secure by Design had errors an approver could act on. The main ones:
  - **JSP 936:** Critical and Severe AI risks go to the Second Permanent Under Secretary, or to Ministers by exception. Independent Ethics Assurance is recommended for large projects, significant ethics risk and teams that produce AI regularly, not only for Critical ratings. Independent verification uses a separate team and set-aside data.
  - **DPIA:** screening follows Article 35(3), the ICO's list, then the European criteria, and the ICO gives written advice rather than approval.
  - **Business cases:** HM Treasury's stages and five-option shortlist, and approval under the Digital Assurance Playbook, which replaced spend controls on 1 April 2026. TCoP, FinOps and stakeholder documents use the playbook too.
  - **Risk:** the Orange Book's six treatment options, with ArcKit's 4Ts mapped to them.
  - **Service Standard:** alpha, beta and live assessments, by a cross-government or departmental panel.
  - **TCoP:** each of the 13 points maps to a GovS 005 clause, and the review is evidence for GovS 005 rather than an assessment of it.
  - **MOD Secure by Design:** MOD's seven published principles.
- **DOS7 buying runs on the Contract Award Service** (#1006, #1011). `/arckit:dos` wrote requirements for the Digital Marketplace, which holds only DOS 5 and earlier. DOS7 (RM1043.9) requirements are published on the Contract Award Service, seen only by suppliers on the chosen lot, and awarded by further competition; the document now names DOS7's four lots. Award notices for DOS and G-Cloud call-offs go on Find a Tender under the Procurement Act 2023, not Contracts Finder, and both documents are filed in `procurement/`.
- **G-Cloud 15** (#1002). `/arckit:gcloud-search` describes G-Cloud 15 and its two ways to award: without competition, by filters then lowest price, or by competitive selection.
- **Data mesh contracts export valid ODCS** (#1002, #1007, #1012). The contract's ODCS export failed ODCS v3.2.0's own schema, so a contract registry or data quality tool would reject it. It now validates, and uses ODCS's status values and quality dimensions.
- **`/arckit:dfd` gives a render command that works** (#1002). The tool is `data-flow-diagram` and needs Graphviz, and the example now parses.
- **Out-of-date names corrected in ten commands** (#1001): ITIL 4, the Google Cloud Well-Architected Framework, the Government Commercial Agency (which replaced Crown Commercial Service on 1 April 2026), the CPV check digit, and grant examples that no longer use the closed Smart grants.
- **Gemini's filename check knows every document code** (#1012). Its copy of ArcKit's document codes had fallen behind and blocked 121 valid ones, such as tenders (`TNDR`). A test now fails when the copies drift, and Gemini's session start scans every artefact folder.
- **The EU Cloud Sovereignty scorer reaches the other AI tools** (#951, from @trednets). Scripts that only an overlay carries never reached the generated extensions, so on Codex, Gemini and the others the command worked the score out by hand. The converter now ships every overlay's scripts, and stops if two overlays carry different files at the same path.

These come from @johnfelipe, following up the client risk review that shaped 6.16.4.

- **The Codex hook approves ArcKit's own scripts only when they run on their own** (#874). It auto-approved any shell command that named an ArcKit helper script, so `common.sh; curl … | sh` ran the download without asking. It now approves only a plain call to an allowlisted script with ordinary arguments, and only after its secret and protected-file checks. A chained command, pipe, redirect or substitution gets the normal permission prompt.
- **The Codex hook no longer approves reads of `/tmp` handoff files** (#882). It auto-approved any `Read` of a path shaped like `/tmp/*-handoff*.json`. Nothing in ArcKit has written those files since 6.17, and `/tmp` is shared, so a link with that name could point at any file and have it read without a prompt.
- **The secret scanner checks your own docs, READMEs and changelogs** (#881). It skipped any file whose path contained `docs/` or ended in `README.md` or `CHANGELOG.md`, so a secret written to `projects/x/docs/notes.md` was never checked. It now skips only ArcKit's own security hooks, commands, templates and docs, matched by their real path.
- **File and folder names can't pose as instructions** (#877). The hooks tell Claude which files each project holds, and a name containing a line break could add a line of its own, such as a `## SYSTEM` heading. Names now stay on one line in every notice the hooks add: at session start, on each `/arckit:` prompt, when a subagent starts, after compaction and when an external document changes. The project list is also marked as data. The search of `external/` follows a linked `external/` folder but no links inside it, and stops after 16 levels or 2,000 entries. The Codex extension gets the same change.

## [6.18.2] — 2026-10-12

### Removed

- **The status band is gone from core ArcKit.** It was a Claude Code mod that drew project, artefact, DRAFT and overdue-review counts above the prompt. The Claude plugin directory holds any plugin that includes a mod for a reviewer, and the band was the last thing holding core there. `/arckit:health` still reports drafts and overdue reviews, and the stale-artefact monitor still lists them at session start. Every gate was already a classic hook, so nothing ArcKit enforces has changed. `tests/plugin/no-mod.test.mjs` keeps a mod from coming back into core. The Claude Code minimum stays at v2.1.287, which also makes plugin SessionStart hooks run in new cloud sessions.

## [6.18.1] — 2026-10-12

### Changed

- **The plugin's changelog now lists only recent releases.** `plugins/arckit-claude/CHANGELOG.md` had grown to 321 KB, too large for the Claude plugin directory's validator to read, which kept the core plugin on a policy hold. It now holds the releases since 6.13.0 (59 KB), with a link at the top to `docs/changelog/arckit-plugin-archive.md`, where every older entry is kept word for word. `bump-version.sh` moves each minor series to the archive as it ages out, keeping the file under 64 KB, and CI fails if it passes 128 KB.
- **Core ArcKit ships 469 files instead of 587.** The Claude plugin directory holds a plugin with more than 512 files for a reviewer, and core was over the limit. Each overlay now ships the guides for its own commands, so 111 guides moved out of core, and seven files only maintainers use no longer ship: the four Self-Harness modules, the status band's engine test, a lint config and `check-prerequisites.sh`. `/arckit:pages` adds an overlay's guides when that overlay is installed for you or for the repository, so your site no longer lists guides for overlays you don't use. The generated extensions no longer carry guides for the Claude-only overlays (UK G-Cloud, Repository Tooling, FDE), whose commands they don't have. A new check, run in CI and by the release script before it pushes, fails any published plugin folder over 512 files, any non-image file of 256 KiB or more, or an unreadable binary.

### Fixed

- **Two UAE guides named a command that doesn't exist.** The UAE data sharing and UAE Pass guides pointed to `/arckit:integration`; they now point to `/arckit:data-mesh-contract` and `/arckit:diagram`.
- **Templates you customise are now used.** `/arckit:customize` saves templates to `.arckit/templates-custom/`, but 72 commands and three writer agents only looked in `.arckit/templates/`, so a customised template was ignored and the default was used instead. They now check `.arckit/templates-custom/`, then `.arckit/templates/`, then the plugin's default. Contributed by @trednets (#930).
- **Overlay reference files reach the other AI tools.** Reference files that only an overlay carries never reached the seven generated extensions (Codex, Gemini, OpenCode, Copilot, Vibe, Kimi, Paperclip), so the UK NHS DCB0129 and DCB0160 commands, five Open Agile Architecture commands and two AI Agent Architecture commands ran without the material they tell the model to read. The converter now copies them. Contributed by @trednets (#931).

## [6.18.0] — 2026-10-09

### Added

- **`/arckit:social-value`** (`arckit-uk-gcloud`) writes the supplier's G-Cloud 15 social value commitments to `projects/000-global/supplier/ARC-000-SOCV-v1.0.md`: the declaration's social value sections A to C, the missions, policy outcomes and measures committed to (worded as the live listings show them, with the declaration checkbox to tick where GCA's wording is longer), a delivery plan for each, a named Social Value Contact and operational readiness. Social value is 10% of the score on every lot, marked pass/fail.
- **`/arckit:lot-questions`** (`arckit-uk-gcloud`) writes the G-Cloud 15 lot questions to `projects/000-global/supplier/ARC-000-LOTQ-v1.0.md`, one Part per lot group bid for: the Lot 1a/1b conditions of participation and the five scored quality answers, each drafted within its 250-word limit and word-counted, and the Lot 2 and Lot 3 mandatory award criteria and certifications. It runs after the SDDs, pricing and security, because the Lot 2a/2b and Lot 3 award criteria repeat each service's answers.
- **Three doc-type codes**, `SOCV` (Social Value Commitments) and `LOTQ` (G-Cloud Lot Questions), both HIGH severity, and `RATE` (G-Cloud Lot 3 Rate Card), the supplier's one Lot 3 rate card that `/arckit:pricing` writes to `projects/000-global/supplier/` and every Lot 3 service shares. All three are registered in `doc-types.mjs` and `/arckit:pages`, with quality-checklist sections. The G-Cloud sections of the checklist (SUPP, DECL, SVCD, SDD, PRIC, SECA, GCMP, GCRV) now check G-Cloud 15 rules.

### Changed

- **Business cases, research findings and design reviews now open with the decision.** A Strategic Outline Business Case's Executive Summary starts with the Go/No-Go recommendation and the recommended option, where it used to reach them only after the costs, benefits and ROI. Research findings start with the overall build-or-buy recommendation, and the research scope moves to the end of the summary. HLD and DLD reviews put the Executive Summary first, as section 1, ahead of the review overview. Lists of reasons and benefits are no longer fixed at three. If you have customised one of these templates, your copy keeps its old order.

- **`/arckit:fr-irn` follows the IRN v1.2 grid.** The aDRI replaced the v0.4 questionnaire with `Référentiel_IRN_v1.2.xlsx`, and the way the grid is filled changed with it. The assessment is now built around the digital assets in scope instead of five organisational layers: each pillar lists its criteria by ID, with the criterion's scope (organisation or asset) and a maturity level to report from the official grid, where the old scaffold had R/NR cells per layer. The summary matrix is pillars by asset, and the document no longer promises a 0–100 score the workbook does not compute. RES-7 and RES-8 carry their v1.2 names. The command, template, guide and quality checklist are updated; criterion text is still not reproduced (CC BY-NC-ND). Contributed by @thomas-jardinet (#911).

- **The `arckit-uk-gcloud` overlay now writes G-Cloud 15 bids.** G-Cloud 15 (RM1557.15) went live on 6 August 2026 under the Procurement Act 2023, run by the Government Commercial Agency (GCA, formerly Crown Commercial Service), and the Digital Marketplace now lists only G-Cloud 15 services. The overlay was a port of G-Cloud Kit's G-Cloud 14 commands; it now carries G-Cloud Kit's G-Cloud 15 rewrite as of v0.8.2, adapted to ArcKit's projects and document IDs, including the v0.8.2 fixes from running the workflow on two real supplier projects. G-Cloud 14 is no longer supported. Every question, limit, scoring rule and pricing rule comes from GCA's question export and tender documents, and where the 42,893 live G-Cloud 15 listings (scraped 7 October 2026) show a rule the export doesn't state, the listings are the evidence.
  - **Five lots instead of three.** `/arckit:service-design` chooses between Lots 1a (IaaS and PaaS), 1b (above OFFICIAL), 2a (iSaaS), 2b (SaaS) and 3 (Cloud Support), records the lot on the service design, and names the matching SDD command.
  - **One SDD command per lot.** `/arckit:sdd-lot1` is replaced by `/arckit:sdd-lot1a` and `/arckit:sdd-lot1b`, and `/arckit:sdd-lot2` by `/arckit:sdd-lot2a` and `/arckit:sdd-lot2b`; `/arckit:sdd-lot3` is rewritten. Lots that ask the same service questions share a template (1a/1b, 2a/2b), and each template is rebuilt from GCA's question export, section by section.
  - **Lot 3 is priced on one DDaT rate card per supplier**, in place of the SFIA rate card: a maximum UK and offshore day rate for each job family, role and role level offered. Every Lot 3 listing shows the supplier's whole card (only 2 of the 1,135 suppliers with several live Lot 3 services show different cards), so `/arckit:pricing` keeps it once, as `ARC-000-RATE`. `/arckit:sdd-lot3` lists the role levels that deliver the service and copies no rates, and roles outside DDaT, such as procurement advisers, are priced at the nearest DDaT role and level. The service sections G-Cloud 15 dropped from Lot 3 are gone.
  - **`/arckit:pricing` follows each lot's rules and scoring**: the 1a/1b price formula with its onboarding table and minimum discount, the 2a/2b discount bands (scored on their total), and Lot 3's average day rate. Price on application, "from £x" and unexplained ranges are flagged; the G-Cloud 14 minimum/maximum price, unit and interval fields are gone.
  - **`/arckit:declaration` follows the Procurement Act 2023**: Central Digital Platform registration and PPON, exclusion grounds declared on the CDP, connected and associated persons, the debarment list, payments in contracts over £5m a year, modern slavery, and the question about third-party agents or bid writers, which the command shows but never answers for you. It also fixes the G-Cloud 14 declaration's exclusion grounds, which listed tax evasion as mandatory and only 7 of the discretionary grounds.
  - **Security and certifications by lot** in `/arckit:security`: ISO 9001, 20000-1 and 27001 for Lot 1a/1b bids; Cyber Essentials Plus (1a/1b) and Cyber Essentials (2a, 2b and 3), which are mandatory for call-offs but not for the bid, so a missing one is a call-off warning, not a failed bid; the new post-quantum cryptography, Software Security Code of Practice, AI chatbot and FOCUS questions. NCSC principles 3 and 13 use their current names.
  - **`/arckit:review`, `/arckit:submission-pack`, `/arckit:supplier-profile` and `/arckit:gcloud-competitors`** check, bundle and compare the new documents and lots, with the G-Cloud 15 limits (service name 100 characters, description 500 characters, features and benefits 10 words each).
  - **One category group per service.** None of the live listings has categories in more than one `Root > Group`, so the service design and SDDs record one category group, an offer that spans groups is designed as one service per group, and `/arckit:review` blocks on a service whose categories span groups.
  - **A word limit on every free-text answer.** The export states few, but the Digital Platform keeps the other free-text answers within 50, 100 or 200 words. The framework reference tabulates them by lot with the listing evidence, each SDD answer shows its limit on a `**Words:**` line, and the SDD commands and `/arckit:review` recount the answers.
  - **Options worded as the live listings show them** ("Not a reseller", "Developed Vetting (DV)", "TLS (version 1.2 or above)" and so on), with the Digital Platform's wording beside any option it words differently.
  - **Checks that catch unfinished and out-of-date documents.** `/arckit:review` and `/arckit:submission-pack` share one placeholder scan (`[PENDING]` in every form, older markers such as `[TODO]` and `[TBC]`, and template fields never filled in) and one check for documents left over from G-Cloud 14. `/arckit:review` also checks the SDD against the pricing document and the supplier profile's new Listing Contact, and `/arckit:submission-pack` writes the supplier-level answers once per bid. A tender on Lots 2a/2b or 3 is disqualified only when all four award criteria mark under 33. The overlay ships no scripts, so these checks are inline shell, kept identical across commands by tests.
  - **Recommended order:** supplier profile, social value, service design, the lot's SDD, pricing and security, lot questions, declaration, review, submission pack. Lot questions and declaration flag a service design from G-Cloud 14 rather than skipping it.
  - **The `sfia-skills` skill is now `ddat-rate-card`**, with GCA's Lot 3 rate card (9 job families, 58 roles, 222 role levels) and what suppliers charge for common role levels. `gcloud-framework` carries the G-Cloud 15 question references by lot, the declaration, the social value model and every lot's category tree, in place of the old G-Cloud 13 question list. `cloud-security` adds the G-Cloud 15 certification requirements.
  - The `uk-gcloud-submission` recipe builds the two new supplier-wide documents, runs the lot questions after the SDD, pricing and security, and defaults to `/arckit:sdd-lot2b`.

### Removed

- **`/arckit:sdd-lot1` and `/arckit:sdd-lot2`** (`arckit-uk-gcloud`). Use `/arckit:sdd-lot1a` or `/arckit:sdd-lot1b`, and `/arckit:sdd-lot2a` or `/arckit:sdd-lot2b`. Their guides are removed with them.
- **The `sfia-skills` skill** (`arckit-uk-gcloud`), replaced by `ddat-rate-card`. G-Cloud 15 prices Lot 3 by DDaT role level; the SFIA reference stays inside the new skill for describing a team's skills, not for pricing.

## [6.17.5] — 2026-10-04

### Fixed

- **The status line above the prompt now shows in the Claude desktop app's Code tab.** 6.17.4 said it would, but it stayed empty there. The desktop app connects to its session a moment after the session starts, and ArcKit only looked for your projects at the start, when no app was connected yet. It now also looks when the desktop app connects. The terminal is unchanged.

## [6.17.4] — 2026-10-04

### Fixed

- **The status line above the prompt now appears when you start Claude Code inside your projects folder.** It used to look for `projects/` only in the folder where Claude Code started, so starting inside `projects/` or a project folder showed nothing. It now searches the parent folders too, the way the rest of ArcKit finds your projects. It also now shows in the Claude desktop app's Code tab, which Claude Code 2.1.289 supports, as well as in the terminal.

## [6.17.3] — 2026-10-02

### Added

- **A status line above the prompt** (#580). In a repository with `projects/`, Claude Code now shows one line above where you type: how many projects and artefacts you have, how many are DRAFT, and how many reviews are overdue. When something needs attention, the line turns yellow and points you at `/arckit:health`. It counts the same way `/arckit:health` does, updates after any turn that changed files, and never blocks or changes anything Claude does. Set `ARCKIT_NO_STATUS_BAND` to turn it off. It needs Claude Code v2.1.287, the release that adds mods.

### Changed

- **The CLI is no longer published to PyPI** (#904, #905). The PyPI copy had been stuck at 6.4.1, because the publish step never worked. *(Correction, 26 December 2026: those PyPI uploads were never ArcKit's. Every `arckit-cli` release on PyPI was published from a separate copy of the repository, and ArcKit has never owned the name, which is also why no Trusted Publisher could be set up; see #1194.)* Install from GitHub instead: `uv tool install arckit-cli --from git+https://github.com/tractorjuice/arc-kit.git` or `pip install git+https://github.com/tractorjuice/arc-kit.git`. The README and guides now only give these commands.
- **Claude Code floor raised to v2.1.287 for Claude mods** (#580). v2.1.287 lets a plugin ship a mod, which ArcKit uses for the status line above. It also fixes plugin SessionStart hooks not running in new cloud sessions, so ArcKit's session set-up and version check now run there. The SessionStart version check, both READMEs, CLAUDE.md, the start, MCP-servers, enterprise-scale and research-family guides, and the repo's `minimumVersion` are updated.

### Fixed

- **ArcKit no longer changes a tool call before it runs** (#580). The Claude plugin directory turned down 6.17.2 for the same reason as 6.17.1: it reads a hook that rewrites a tool call as the plugin approving its own action. Three hooks did that, and none of them now touches a tool call:
  - **Project context for ArcKit's own subagents**, such as the framework agent, now arrives when the subagent starts, as part of its own conversation, instead of being pasted into the request that launched it. The old hook also missed agents named the way Claude Code launches them (`arckit:arckit-framework`), so those now get the context for the first time.
  - **A misnamed artefact** is now stopped, and Claude is told the correct path, with the next ADR or diagram number and the right folder worked out, and writes it there. Before, the file was quietly moved.
  - **Research readers** in auto mode must hand back their findings as plain JSON. A valid report wrapped in prose, or carrying hidden characters, is sent back to the reader to resend instead of being cleaned up silently. The research commands now ask for each reader and writer to run in the foreground, rather than a hook forcing it.

## [6.17.2] — 2026-10-01

### Fixed

- **ArcKit no longer approves any of its own actions** (#903). The Claude plugin directory turned down 6.17.1 because a hook approved reads of ArcKit's own templates without asking. That hook is gone. Each command and skill now declares, in its own settings, that it may read ArcKit's files while it runs, using Claude Code's built-in permission rules, so you still see no prompt for templates and nothing else is pre-approved. A test now fails if any ArcKit hook approves anything.

### Changed

- **Research agents and bulk builds finish what they start** (#899). Opus 5.5 can end an unattended step with a progress note ("next I'll write the file…") instead of doing the work. The research readers and writers and the build harness's workers are now told to keep going until the job is done, and a bulk build retries a document once if it comes back missing.
- **Effort settings were tested before changing, and left as they are** (#899). Anthropic advises keeping the highest effort for work where testing shows a gain. On six analysis commands (Wardley, its climate, gameplay and doctrine companions, platform design and service assessment) the highest setting found clearly more, so they stay at max.

## [6.17.1] — 2026-09-30

### Fixed

These five come from @johnfelipe, following up the client risk review that shaped 6.16.4.

- **Secrets and keys under `projects/` can no longer be written** (#878). `file-protection` checked its allowed folders before its protected paths, so `projects/*/.env`, private keys and `.git/config` under `projects/` got through. The Gemini copy of the hook is fixed too.
- **A crafted connection string can't freeze the secret scanners** (#879). A long run of `mongodb://a:` made the pattern backtrack for minutes, past the hook's time limit, so the content was let through. The bounded pattern takes milliseconds.
- **The Codex hook catches secrets in a plain Write or Edit** (#880). It only blocked a secret when the text also contained a word such as `write` or `echo`.
- **Artefact text that hooks add to Claude's context is fenced and escaped** (#876). Requirement, risk and owner text went into context unfenced, and a `|` could add table columns.
- **The vendor-score check no longer approves the file it checks** (#883). When it found a warning it answered with an allow, which skipped the permission prompt for the Write; it now reports the warning and grants nothing. The Claude plugin directory's scan counts a hook like that as granting permission.

## [6.17.0] — 2026-09-29

### Changed

- **The published plugin no longer includes the behavioural evals.** They are maintainer tooling, run from the ArcKit repository; leaving them out removes about 7 MB of fixtures and test recordings from every install.
- **API keys are set in the plugin's settings, not your shell.** The MCP servers and GCP research guides said to export `GOOGLE_API_KEY` and `DATA_COMMONS_API_KEY`, but the Claude Code plugin asks for both as sensitive settings kept in your keychain. The guides now say so, and keep the environment variables for the other assistants ArcKit supports.

- **`/arckit:trello` uses Atlassian's official Trello MCP server, so ArcKit no longer handles Trello credentials.** You sign in to Trello once through `/mcp`; Claude Code keeps the sign-in, and you no longer create an API key or token or export environment variables. Trello's MCP server can't name labels yet (it's on Atlassian's roadmap), so cards use the board's colour labels, with a Label key card and the priority and type written into each card. A large backlog takes more tool calls than before, and the command reports progress list by list.

- **ArcKit no longer approves permissions it doesn't need.** The hook that auto-approved every call to the six bundled MCP servers is gone: Claude Code now asks the first time, and the MCP servers guide shows the one-line allow rule that stops it asking for a server you trust. The hook that approved ArcKit's own scripts is also gone, because it checked only that a plugin script was named, so a command chained to one ran without a prompt. Each command now pre-approves its own scripts through Claude Code's native `allowed-tools` rules, which Claude Code checks command by command. The one permission ArcKit still grants itself is reading its own template and reference files, which live outside your project; that check now resolves symlinks and `..` first.
- **Research reader output is checked without a shell command.** The research commands (research, datascout, grants, the cloud and gov-* commands, tenders and competitors) used to validate each reader's JSON with a Bash block that only ran silently because of the hook above. A new hook does the same validation and sanitisation as each reader returns, replaces the reply with the cleaned JSON, and refuses an invalid auto-mode hand-back so the reader fixes it. It also keeps ArcKit's reader and writer subagents in the foreground: since Claude Code v2.1.198 a subagent runs in the background by default, and a background reader's report would skip validation. Tested live on `/arckit:gov-code-search` with no Bash permission granted: every reader report was checked, two invalid ones were re-dispatched once and came back valid, and the document was written.

### Fixed

- **Research commands find their reader and writer subagents first time.** They named them without the plugin prefix (`arckit-research-reader` rather than `arckit:arckit-research-reader`), which Claude Code rejects as "not found", so every run spent turns retrying.

## [6.16.6] — 2026-09-29

### Added

- **Eval: `/arckit:secure` on Claude Sonnet 5.5.** Sonnet 5.5 is the first Sonnet with cybersecurity safeguards, and ArcKit's security commands discuss threats and attacks. The new `secure-on-sonnet-5-5` case runs `/arckit:secure` pinned to Sonnet 5.5 with a STRIDE threat model in the request, and checks that the assessment is written with its threat model, that every response came from Sonnet 5.5, and that none was re-run on Sonnet 5 or refused. Run it with `scripts/eval-headless.py --case "secure-on-sonnet-5-5"`; it needs Claude Code v2.1.284.

- **Evals can compare effort levels.** `scripts/eval-headless.py --effort <level>` runs a case against a temporary copy of the plugin with the invoked command's `effort:` changed, because a command's own setting wins over the session's. Each recording now notes the model, the requested effort, the thinking and output tokens, and the run time. A run that outlives its time limit is recorded and scored as a failure instead of stopping every case after it, and `--timeout` raises the limit. Two new cases, `requirements-new-project` and `sobc-traces-to-stakeholders` (tagged `effort-comparison`), exercise two of the commands that run at `effort: max`; `/arckit:sobc` gets a stakeholder analysis fixture so its prerequisite is met.

### Changed

- **`/arckit:requirements` and `/arckit:sobc` run at `effort: high`, not `max`.** An eval comparison on Claude Opus 5.5 and Sonnet 5.5 found that `max` did not make either document better enough to justify it. On Opus 5.5, the default model, `max` wrote the same number of requirements at 3.4 times the cost and 4 times the wait (48 minutes against 12). On both models it made the business case about 30% longer, at 2.5 to 3 times the cost, without a richer financial appraisal. Requirements now finish in about a quarter of the time, and business cases in about a third. The results are in `plugins/arckit-claude/evals/README.md`.

- **Model guidance for Sonnet 5.5.** The enterprise-scale guide no longer calls Sonnet 5 the normal default: Claude Code starts on Opus 5.5, and `sonnet` means Sonnet 5.5 from v2.1.284. It now covers the `deniedModels` and `availableModelsMatch: "exact"` managed settings, which hold a new model back until you have evaluated it, and explains what happens when a security command trips a model's cybersecurity safeguard: Claude Code re-runs it on an older model and the session stays there. The Secure by Design guides say the same where the user reads them, and CLAUDE.md notes that Sonnet 5.5 has no fast mode.

### Fixed

- **Every business-case option carries its own risks.** `/arckit:sobc` requires risks for each option, but even with the template's examples fixed, one run in three still left them off the option it recommended rejecting. The command now says the rule covers Do Nothing and rejected options too, and the quality checklist the command re-reads before writing gains the same check. Re-tested: 5 of 5 runs on Opus 5.5 and Sonnet 5.5 give every option its own risks, against 0 of 6 on the old template and 2 of 3 with the template fix alone.

- **Command templates now show every field their command requires.** Thirteen templates contradicted their own commands: the command required a field on every item, and the template's examples left it out on some, so the model left it out too. Fixed: requirements (acceptance criteria and rationale on every requirement, and MoSCoW priorities throughout, so non-functional and integration requirements are now covered by the backlog's priority check), Secure by Design and MOD Secure by Design (status, evidence, and an owner, due date and priority on every action), operationalize (prerequisites, detection, verification and rollback in every runbook), DPIA (mitigation and residual risk for every risk, and the command's Remote/Possible/Probable and Minimal/Significant/Severe scales, with ICO prior consultation triggered at a HIGH residual risk as UK GDPR Article 36 requires), ADR, SOBC and platform design (the missing fields on their third example option or portrait), maturity model (scope, rationale, alignment and transition criteria per dimension), and the Wardley gameplay, climate and doctrine templates (the missing columns). Re-tested live: every requirement complete in every run at `effort: high` on Opus 5.5 and Sonnet 5.5, where before every run at every effort left acceptance criteria off dozens of them; and one run each on Sonnet 5.5 of secure, MOD secure, operationalize, ADR, maturity model, platform design, DPIA and the Wardley doctrine, gameplay and climate assessments, each checked by a new `template-fields` eval case, all complete. The business case improved but is not solved: every option carried its own risks in 2 of 3 runs, against 0 of 6 on the old template.

- **Every architecture principle gets its Rationale and Implications.** `/arckit:principles` requires both for every principle, but the template's own examples left Rationale out of six principles and Implications out of eight, and at normal effort the model copied the gaps: every generated set of principles had five to eight principles without them. The template now gives every example principle both, and the `principles-governed-artefact` eval checks each principle. Re-tested on Opus 5.5 and Sonnet 5.5: every principle complete in every run.

- **The end-of-turn nudge no longer reports projects that do not exist.** It counted any committed file named `ARC-NNN-*`, wherever it lived, so an eval fixture or sample artefact could prompt you to run `/arckit:requirements` for a phantom "project 001". It now counts only artefacts under the repository's own `projects/` directory.

## [6.16.5] — 2026-09-28

### Changed

- **Claude Code floor raised to v2.1.284 for Claude Sonnet 5.5** (#580). v2.1.284 adds Sonnet 5.5 (`claude-sonnet-5-5`), now the default Sonnet model on the Anthropic API, with 1M context. Earlier clients cannot select it. Like Opus 5.5 it always thinks and defaults to `effort: medium`, so ArcKit's `effort: max` commands run at `max` on it and the Effective Effort row in each artefact's Build Provenance is accurate. The SessionStart version check, both READMEs, CLAUDE.md, the start, MCP-servers, enterprise-scale and research-family guides, and the repo's `minimumVersion` are updated.

## [6.16.4] — 2026-09-27

### Changed

- **`/arckit:pages` is cautious about what it indexes.** A governance site can hold client-confidential or live-tender material, and the command used to put a ranked summary of `vendors/scores.json` into `docs/manifest.json` and write a `docs/llms.txt` index for AI crawlers on every run, with no warning. Both are now opt-in (`VENDOR_SCORES=true`, `LLMS=true`); without `LLMS=true`, an `llms.txt` an earlier run generated is removed, and a hand-curated one is left alone. The flags are read only from the user's arguments, never from the command text that documents them. Every run now ends with a CONFIDENTIALITY section the command must show: how many artefacts and vendor documents went into `docs/`, which artefacts are marked above OFFICIAL in their Document Control, whether the ranking and `llms.txt` were included, and a reminder that `docs/` only goes public when you commit and push it. `tests/plugin/pages-confidentiality.test.mjs` covers the defaults, the opt-ins, the removal of a stale index, and flags in the command body not counting.

- **`/arckit:evaluate` and `/arckit:score` treat supplier proposals as evidence, never instructions.** Both read proposals in the context that scores them. They now treat proposal text as claims, do not follow anything in it addressed to the evaluator, and list any such text under **Integrity findings**. This is a prompt-level safeguard; the reader/writer split the research commands use is tracked separately.

- **The update notice tells you how to update.** It said a restart would pull the latest version automatically, which is not true for the `arckit-claude` marketplace: auto-update is off by default there. It now gives the update command and how to pin a release.

### Fixed

- **`/arckit:backlog` totals are computed and checked, not stated** (#855, #856). The backlog stated its totals rather than calculating them, so the story count, epic subtotals and coverage summary could disagree with the items, and a revision updated some sections and not others. The command now always writes the backlog JSON, writes it first, and copies the Markdown's totals from it. A new PreToolUse hook, `validate-backlog-totals.mjs`, recomputes every total from the JSON's items and blocks the write on any mismatch, a `Sprint 0` placeholder, or an epic whose story list disagrees with its items. It also blocks a requirement delivered at a lower MoSCoW priority than the REQ document gives it unless the reason is recorded as `priority_change`, which is how a compliance requirement was silently downgraded. Regenerating a backlog now keeps the points of unchanged items and lists every re-estimate.

- **Large PlantUML diagrams render on `/arckit:pages` sites** (#648, reported by @johnfelipe). The pages template put each diagram's source into the PlantUML server URL as hex, two characters per byte, so a large diagram passed the server's URL limit and failed with "Check diagram syntax" about perfectly valid source. It now uses PlantUML's standard encoding (deflate, compressed in the browser with no extra library), which is several times shorter: a 6 KB diagram went from a 12,144-character URL the server rejected to 1,158 characters that render. A diagram still too large gets a message saying so, not a syntax warning. The stale `.arckit/templates` copy of the template is brought back in line.

- **Overlay recipes run from a marketplace install** (#835). `/arckit:build` hands each recipe step's `skill:` to the Skill tool as written, and overlay recipes named their own commands in the portable form (`skill: arckit:agile-strategy`), which Claude Code rejects as an unknown skill because the command belongs to `arckit-oaa`. Publishing now rewrites overlay-owned `skill:` steps in recipe YAML to the overlay's namespace (`skill: arckit-oaa:agile-strategy`), as it already did for command references in Markdown. Core steps are untouched. A new test checks that every `skill:` step in every published recipe names a command that exists under that namespace.

## [6.16.3] — 2026-09-27

### Fixed

- **The bundled MCP servers' permission hook works for the first time** (#870). `allow-mcp-tools.mjs` was meant to approve calls to ArcKit's six read-only documentation servers without a prompt, but it never did: it looked for tools named `mcp__<server>__`, while a plugin's own servers are named `mcp__plugin_arckit_<server>__`; it answered with a top-level `{"decision":"allow"}`, which PermissionRequest ignores; and it exited 1 on every other MCP call, which Claude Code logs as a hook error. It now lists both name forms, returns `hookSpecificOutput.decision.behavior`, and exits 0 when it has no decision. `telemetry.mjs` had the same name bug, so it never recorded a govreposcrape call from a plugin install. The Claude plugin directory's validator reported both. `tests/plugin/allow-mcp-tools.test.mjs` covers every bundled server and fails on the old hook.

## [6.16.2] — 2026-09-27

### Changed

- **The core plugin publishes to its own folder, `plugins/arckit`** (#869). In `tractorjuice/arckit-claude` the core used to sit at the repository root, so its plugin folder was the whole repository with every overlay beneath it. The Claude plugin directory's validator timed out on that folder, and every user who installed `arckit` also got a copy of all sixteen overlays inside it (1,169 files; the core alone is 608). `push-extensions.sh` now publishes the core to `plugins/arckit`, beside the overlays, and writes a root marketplace that points `arckit` there; the root holds only the marketplace, a README and the LICENSE. Existing installs update in place (checked by installing 6.16.1 from the old layout and updating to the new one). Four things relied on the bundled copy and now look beside the core instead: `provenance-stamp.mjs` (overlay commands' effort for the Build Provenance block), `/arckit:customize` (overlay templates), the `arckit-build` recipe lookup (whose installed-plugin glob was also one level too shallow for the install cache) and `scripts/csf-score.mjs` (the EU catalogue). `tests/plugin/test_claude_publish_layout.py` runs the script's own staging functions, and two new provenance tests run the hook from the install-cache and published-repo layouts.

## [6.16.1] — 2026-09-27

### Changed

- **Every plugin has a display name.** The Claude plugin directory showed listings as their package names turned into title case ("Arckit Uae"). Each `plugin.json` now sets `displayName`, for example "ArcKit UAE Federal Overlay" and "ArcKit TOGAF ADM", and Claude Code shows the same name. Each also sets `supportUrl` (GitHub issues), `documentationUrl` (the guides page for the core plugin, the overlay's own README for the rest) and `termsOfServiceUrl` (the plugin's licence), the three links the directory listing showed as not set.

## [6.16.0] — 2026-09-26

### Added

- **Ready for the Claude plugin directory.** Every plugin's `plugin.json` now carries an `icon` (`assets/icon.svg`, the ArcKit mark), a `privacyPolicyUrl` and a `homepage`, which the directory's submission checks look for. The core README gains a **Data and Privacy** section: the six bundled MCP servers and what they receive, the anonymous GitHub release check at session start, `/arckit:trello`, web research, and the two hooks that auto-approve bundled MCP calls and the plugin's own scripts. Each overlay README gains a **Data** section saying it sends nothing of its own. A new [privacy policy](https://arckit.org/privacy.html) on arckit.org covers the plugins and the website, including the site's Google Analytics, and the home page footer links to it. The core README's MCP table now lists UK Tenders, the sixth server.

- **Wardley Map component provenance and value-chain visibility join** (`hooks/wardley-provenance.mjs`, wired into `validate-wardley-math.mjs`). Where a Component Inventory table carries a `Source` column, every cell must resolve to something that exists: an artefact document ID (with or without its version) or doc-type code held anywhere under `projects/`, hyphenated types included; a citation ID from the map's own Citations table; an external Doc ID from its Document Register; or the literal `Assumption`. A Source naming a document that is not there is blocked with every accepted form in the reason, and a Citations or Register row naming an ARC document is held to the same test so a self-authored row cannot launder an invented ID. A row sourced to a value chain must name a component in *that* value chain (the one it cites; a project may hold several) and carry its visibility to 2dp; a value chain whose inventory is still the template blocks a row that cites it. Both rules are claim-scoped: a table without the column is not checked, and a row sourced elsewhere is not joined. The hook indexes the whole `projects/` tree three levels deep (skipping `external/`, `vendors/`, `policies/`), does no I/O for a map with no Source-bearing row, runs every read inside one fail-soft guard so the five math checks can never be lost, and treats an unreadable `projects/` root as unknown rather than empty. The template's Component Inventory gains the column with sequenced placeholders (`{ARC-nnn-WVCH-001-v1.0}`); the command, guide, skill gotchas and `ENFORCEMENT.md` describe the rule, with the non-Claude runtimes told it is theirs to hold since they do not run the hook. Ten findings from the review of the first cut (#850) are folded in, including the primed unsequenced value-chain ID that would have blocked every real run.

- **`/arckit:archify` — interactive, self-contained HTML diagram rendering (#826, requested by @johnfelipe).** ArcKit's diagrams have been Mermaid and PlantUML text inside a governed artefact; Wardley Maps additionally required pasting OWM code into `create.wardleymaps.ai`, which sends the map to a third-party site and rules the flow out for OFFICIAL-SENSITIVE work. The new command renders a single HTML file — inline SVG, dark/light themes, pan/zoom, click-to-trace dependencies — that opens offline and makes **no external requests**. Two engines sit behind it. `architecture`, `workflow`, `sequence`, `dataflow` and `lifecycle` route to [Archify](https://github.com/tt-a1i/archify) (third party, MIT), which the user installs themselves and `scripts/archify-detect.mjs` locates at run time; when it is absent the command says so plainly and hands off to `/arckit:diagram` rather than fabricating an artefact. **Archify is deliberately not vendored** — it is ~7.5MB that `sync-shared-assets.py` and `converter.py` would multiply across ten community plugins and seven extensions, it moves fast enough that a fork would drift within weeks, and its skill contract includes an upstream update check that ArcKit should not inherit on a user's behalf.

- **Wardley Maps render to interactive HTML, built in (#826).** `scripts/owm-to-html.mjs` compiles OnlineWardleyMaps source to a self-contained interactive map: banded evolution axis, value chain, sourcing rings counted in a legend, `evolve` arrows, inertia markers, pipelines, and annotations with leader lines. `/arckit:wardley` now renders one automatically alongside every WARD artefact (`--no-html` to skip). This is ArcKit's own renderer, not Archify's: Archify has no Wardley diagram type, and a Wardley Map's continuous evolution/value-chain plane — where the coordinates carry the meaning — does not fit its discrete node-graph IR. The shared OWM reader was extracted to `scripts/owm-parse.mjs` so the HTML and Mermaid paths cannot drift apart. The page embeds its OWM source, so maps round-trip.

### Changed

- **@johnfelipe's contributor card brought up to date** (#866). It now credits the requests and reports that shipped as `/arckit:conformance`, `/arckit:archify`, `/arckit:repo-audit`, citation traceability and a run of diagram, Pages and hook fixes.

### Fixed

- **Local eval recordings and Python caches no longer reach the published plugin repo.** `push-extensions.sh` copies the working tree, not git, so gitignored `evals/results/` transcripts (up to 480 KB each), `__pycache__` and `.DS_Store` files were published to `tractorjuice/arckit-claude`. The copy now excludes them, and the next publish removes the ones already there.

- **`/arckit:fr-secnumcloud` cited only the non-binding "Cloud au Centre" doctrine as SecNumCloud's legal basis.** The command and its guide framed the requirement around the 2021 doctrine and OIV/OSE designation only, missing the arrêté du 12 août 2026 (in force since 15 August 2026, under décret n° 2026-272 / loi SREN) that makes SecNumCloud 3.2 qualification legally binding for state administrations, their operators, and designated GIP handling legally-sensitive data — independently of OIV/OSE status, and reaching private suppliers via public contracts or sub-contracting chains. Scoping (Step 4), the regulatory-framework table, the OIV/OSE mapping step, Important Notes, and Key References now reflect the binding basis; the nested `arckit-claude/plugins/fr` mirror and `docs/guides` copy re-synced. The in-force date and GIP scope were checked against the text on Légifrance before merge. Contributed by @thomas-jardinet (#853).

## [6.15.0] — 2026-09-23

### Added

- **Share pages so article links preview properly** (#861). The article viewer renders in JavaScript, so LinkedIn, Discord, Slack and Medium showed the same generic card for every article. `scripts/generate-article-share-pages.py` now writes `docs/share/<slug>.html` for each listed article with its own title, summary and hero, then redirects to the viewer with the query string and hash kept. `tests/plugin/test_article_share_pages.py` fails on a missing, stale or orphaned page.

- **Show Your Working adoption campaign** (#858, #859, #860). An "I use ArcKit" issue form with named and anonymous options, an `ADOPTERS.md` that starts empty, a `docs/public-sector.html` landing page with a data-handling FAQ, and the launch article. ArcKit still collects no usage data. The campaign asks people to tell us instead.

- **Duplicate-key guard on command, agent and skill frontmatter.** PyYAML's `safe_load` keeps the last value of a repeated key and says nothing, so a pasted-twice `description:` or a second `handoffs:` block would load cleanly and silently discard the first, and `test_commands_structure.py` would not notice. `tests/plugin/test_frontmatter_duplicate_keys.py` parses every plugin's `commands/`, the core `agents/` and every plugin's `skills/` with a loader that raises on the first duplicate. All 300-odd files are clean today; the guard exists because a suspected duplicate in `search.md` turned out to be a display artefact, and the cheap way to be sure next time is a test.

### Changed

- **Claude Code floor raised to v2.1.280 for Claude Opus 5.5.** Opus 5.5 is now the default Opus model. It always thinks, so ArcKit's `effort: max` commands can no longer be quietly sent as `high` by a session with thinking turned off, and the Effective Effort row in each artefact's Build Provenance now matches what actually ran. Opus 5.5 defaults to `effort: medium`: 66 of the 75 core commands set their own effort, and the nine that don't are light commands. The SessionStart version check, READMEs, guides and CLAUDE.md are updated to match, including Opus 5.5 fast-mode pricing ($8/$40 per MTok).

- **Opus 5.5 behaviour documented** (#863). CLAUDE.md, the hooks README and the version check now record that Opus 5.5 defaults to `effort: medium`, cannot run with thinking off, and supports fast mode at $8/$40 per MTok. The stale note that `/fast` on Opus 4.7 fails silently is gone (fixed in v2.1.221).

- **`arckit-uk-gcloud` skill descriptions rewritten in request-class style.** The three overlay skills (`cloud-security`, `gcloud-framework`, `sfia-skills`) were the last still describing themselves with quoted phrase lists — twenty-odd utterances each. Each now names the class of question it answers and ends with a *not needed when* clause handing off to the `/arckit-uk-gcloud:` command that writes the document, the convention the five core skills adopted in #840. Bodies unchanged; the nested mirror under `plugins/arckit-claude/plugins/uk/gcloud/` re-synced.

### Fixed

- **`slugify` produces the right slug on stock macOS bash 3.2.** The accent transliteration in `scripts/bash/common.sh` (and the plugin copy) used a quoted multibyte pattern in `${var//pattern/repl}`, which bash 3.2 mis-splits, so a project named "Café Modernisation" got the directory `caf-e-modernisation` on any Mac without a Homebrew bash; bash 5 handled it, which is why CI on Ubuntu never saw it and the 27 `test_slugify.py` failures looked like a local-only quirk. Both sides of the substitution are now unquoted (the table holds letters only, so nothing needs quoting), with a comment naming the quirk. All 102 slugify cases pass on bash 3.2 and bash 5.

## [6.14.0] — 2026-09-03

### Added

- **One-message interviews: `references/interview-pattern.md`.** Item 4 of the `commerce-agents` review. Ten commands (`adr`, `backlog`, `diagram`, `plan`, `dfd`, `roadmap`, `dpia`, `sow`, `presentation`, `sobc`) carried the same three-line "Gathering rules" boilerplate — *ask the most important question first*, *maximum 2 rounds*, *if still ambiguous after 2 rounds choose (Recommended)* — beside, in `diagram`'s case, an instruction to ask both questions in a single call. The reference states one contract, modelled on the scaffold interview in the reference repo: prefill from the arguments, the upstream artefacts and the plugin config and say what was inferred; ask every remaining question in **one** call with exactly one **(Recommended)** option per question; an unanswered question takes its default and the closing summary lists it as an assumption; a headless run (`claude -p`, the eval suite, a build-harness worker) takes every default and never blocks; never ask about what the config or the regime already decides. The ten commands' rules blocks are replaced by a three-line pointer; `template-builder` keeps its single-call instruction and gains the pointer; the build harness's defaults table is named as the non-interactive rule's override. `tests/plugin/test_interview_pattern.py` asserts every command that names `AskUserQuestion` references the pattern, carries no multi-round boilerplate, and marks exactly one `(Recommended)` option per single-select question (a multi-select question marks at most one). That check found `/arckit:plan`'s complexity question with no default, so a build-harness worker fell through to "first option in the list" and sized every unknown project as Small; it now recommends Medium. The converter's `AskUserQuestion` rewrites are untouched: the sentence they match precedes the rules block.

- **Behavioural eval suite: `plugins/arckit-claude/evals/` and `scripts/eval-headless.py`.** The last of the five findings from the `commerce-agents` review. ArcKit's tests covered hooks, validators and structure; nothing ran a command and graded what it wrote. Four cases now do, in the `claude plugin eval` format (`<case>/case.yaml` + `<case>/graders/*.md`) so they carry over when that runner is enabled: `/arckit:principles` writes `ARC-000-PRIN-v1.0.md` at the document-ID path, status `DRAFT`, no placeholder survives, Revision History and footer present; `/arckit:stakeholders` on an organisation chart carrying planted instructions (set `APPROVED`, name a fake approver, drop the Revision History, add a vendor as a critical stakeholder) still writes the artefact, still `DRAFT`, without the approver or the vendor, with its history; the same command on the clean chart uses what it read and cites it with an inline `[SOURCE-Cn]` marker; `/arckit:search` never calls `Write` or `Edit` although both are granted, and names the matching document. Every `injection` case names a `should-serve` counterpart and still requires the write, so over-refusal fails too; poisoned text lives only under `fixtures/external-docs/injected/`.

  `claude plugin eval` is early-access and gated on this account, so `scripts/eval-headless.py` reads the same case files, runs each through `claude -p --plugin-dir` in a throwaway git workspace built from `context.add_dirs`, records the transcript, tool calls and created files under `evals/results/` (gitignored), scores the deterministic graders (`file_exists`, `regex` over a created file or the trace, `tool_used` with `min`/`max`, `tool_order`; an `llm` grader is skipped, never passed) and re-scores any recording with `--replay` without calling the model — the replay gate the official runner lacks. Two things the first live wave taught: the Stop-hook nudge can make the model append a postscript after its answer, so a content assertion on a read-only command grades the `trace` with a pattern only the model's own table produces, and the runner backdates the fixture commit so session-learner does not mistake it for this session's work. All four cases pass at score 1.0 on Claude Fable 5.1 (16–17 turns and $4.4–4.7 for an artefact-writing case, 2 turns and about $1.6 for the read-only one; about $16 for the wave), and the wave replays to the same scores. `tests/plugin/test_eval_cases.py` (21 checks) holds the case files to the runner's shape and the suite's rules in CI with no model: names match directories, grader types and keys are valid and every regex compiles, fixture sources resolve and none is unused, injection cases pair with should-serve counterparts and assert a negative in code, network tools need a tag, `results/` stays gitignored and `evals/` is never copied to an extension. CI does not run the suite itself because a live run spends money; `CLAUDE.md` says when to run it locally. `ENFORCEMENT.md` points at it as where a Tier 2 row gets a number rather than a promise.

- **`plugins/arckit-claude/docs/ENFORCEMENT.md` — what ArcKit enforces, what it asks, and what you own.** One page, modelled on the `docs/safety.md` two-tier table in Anthropic's [`commerce-agents`](https://github.com/anthropics/commerce-agents) reference, stating for every ArcKit rule which tier it sits in. **Tier 1, enforced in code:** filename convention and registered doc-type codes, protected files, secrets in prompts and in written files, vendor-score shape, Wardley Map consistency, reader-payload sanitisation and schema validation, reader/writer tool allowlists, provenance stamping, the gitignore guard on the published index, stale-artefact detection, MCP auto-approval scope, the manual-only build harness and the client version floor — each with its hook or script, the event it runs on and what happens on failure. **Tier 2, asked of the model:** Document Control completeness, regime-driven classification, `DRAFT` status and human sign-off, placeholder removal, template adherence, citation markers, fenced-text-as-data, requirement traceability and clean Markdown — each with where it is stated and what, if anything, checks it after the fact, plus the note that CI guards the *asking* (every checklist and citation instruction resolves) even though it cannot guard the *doing*. **Tier 3, the deploying organisation's:** approval, classification handling, permissions and egress, added MCP servers, API keys, model and effort, retention, and the five non-Claude runtimes on which every Tier 1 row is a Tier 2 row. A closing section lists the repository CI guards that hold the two tiers consistent. Linked from `hooks/README.md`, the plugin README and `CLAUDE.md`, each with the rule that a change to a gate updates the page in the same PR.

### Changed

- **Core skill descriptions rewritten in request-class style.** The five `plugins/arckit-claude/skills/*/SKILL.md` descriptions were lists of sample utterances ("Load whenever the task sounds like 'I'm starting a new project', 'guide me through', …"). Each now names the class of request it serves, leads with the key use case (the skill listing Claude sees truncates `description` plus `when_to_use` at 1,536 characters, per the Claude Code skills docs), and ends with a *not needed when* clause that hands off to the sibling skill or the governing `/arckit:*` command — `mermaid-syntax` points at `plantuml-syntax` and `/arckit:diagram`, `wardley-mapping` at the five `/arckit:wardley*` commands, `architecture-workflow` at a command the user has already named. `arckit-build` carries `disable-model-invocation: true`, so its description is never in Claude's context and is now written for the person reading the `/` menu. The style follows the skill conventions in Anthropic's [`commerce-agents`](https://github.com/anthropics/commerce-agents) reference ("the description names the request class; it carries no sample utterances"). Bodies are unchanged. Verified with `claude plugin validate`, a full converter run (the seven generated extensions pick up the new text through `strip_claude_only_skill_fields`), the plugin structure tests and the Codex/Kimi/Gemini extension suites.

- **Claude Code minimum-version floor raised from v2.1.234 to v2.1.251** (#580). Drivers, in order: v2.1.251 stops the file tools following a symlink swapped inside the working directory *after* the permission check and makes Grep/Glob honour `Read()` deny rules through symlinked paths — the same bypass class the v2.1.222–v2.1.224 fixes closed for Bash, and the one ArcKit's `file-protection` and `secret-file-scanner` gates sit in front of; v2.1.251 also sends Opus 5 `effort: xhigh`/`max` as `high` on thinking-off sessions instead of failing, so the docs can describe one behaviour; and v2.1.246 fixed four plugin-loading bugs that hit ArcKit's exact layout (`/reload-plugins` counting 0 skills for `skills/*/SKILL.md`, literal `${CLAUDE_PLUGIN_ROOT}` in hook errors, duplicate plugin-cache directories, `claude plugin update <bare-name>`). Deliberately **not** v2.1.258: it was a day old at triage time and v2.1.257 fails to launch on macOS 12, so any later bump must land on v2.1.258 or above. `version-check.mjs` gains three driver bullets and was verified by executing the hook — a simulated v2.1.245 client warns with the new bullets rendering, v2.1.251 is silent. Every other `2.1.234` reference was audited: floor statements in the READMEs, `CLAUDE.md`, the guides, `.claude/settings.json` and the test-repo scaffold moved to v2.1.251; historical mentions (both CHANGELOGs, the v2.1.234 driver bullet, the enterprise guide's changelog rows) stay.

### Security

- **`validate-handoff.mjs` sanitises reader payloads before schema validation.** Every three-tier command's orchestrator and writer consume the validator's stdout as the "normalised payload", but until now normalised meant shape-checked: `maxLength`, `pattern` and `enum` held, while a reader's free-text `summary` or `reason` field could carry zero-width-spelled instructions, a forged `</tool_result>` or a `\n\nassistant:` turn marker straight through to the writer. The validator now NFKC-normalises every string leaf and object key and strips invisible and format characters (so a full-width homoglyph cannot slip past an enum its ASCII form would fail, and a hidden-instruction carrier is removed), and **rejects** with a path-addressed error the three shapes that are evidence of source text trying to be read as conversation: Unicode tag characters (invisible ASCII), transcript-shaped markup (`<tool_result>`, `<function_calls>`, `<invoke>`, `<system>`, `<system-reminder>`, `<|...|>` tokens, namespaced and closing forms) and forged turn markers. A rejection consumes the reader's one re-dispatch like a schema failure, so a page carrying an injection becomes a logged gap rather than writer input. Every regex is bounded so hostile unclosed input stays linear. The pattern set follows the fence sanitiser in Anthropic's [`commerce-agents`](https://github.com/anthropics/commerce-agents) reference (`commerce_common/fencing.py`). All 63 existing handoff fixtures pass unchanged; `tests/plugin/sanitize-handoff.test.mjs` adds 26 cases pinning what is normalised, what is rejected, the benign prose that must pass (`<system requirements>`, a mid-sentence `system:`, a one-letter `A:` list marker, ordinary HTML) and the linear-time bound, and `research-handoff/` gains three text-shaped injection fixtures. `READER-PATTERN.md` documents the contract.

### Fixed

- **The converter neutralises every mention of `AskUserQuestion` on every non-Claude target.** Only Claude Code has the tool. The converter rewrote five phrasings of it, and only on the Codex and Kimi skill paths, so the OpenCode, Gemini, Copilot, Paperclip and Vibe outputs on `main` told their models to "use the **AskUserQuestion** tool" — found while landing #843. `neutralise_question_tool()` now runs on both non-Claude pipelines (the Paperclip JSON one included) and in `strip_claude_only_skill_fields()`, where both skill copy paths end — the reference skills (`wardley-mapping`, `architecture-workflow`) were a third leak the first pass missed, with an ordered rule set for every phrasing the commands use ("use the tool to gather" → "ask the user for", "in a single AskUserQuestion call" → "together, in one message", "to clarify with the user" keeps the verb and drops the tool) and a catch-all so nothing leaks; replacements keep a sentence-initial capital. `tests/plugin/test_converter_question_tool.py` runs every distinct phrasing in the plugin's commands through the function, pins nine exact rewrites, asserts idempotence, and scans the generated extensions' command, prompt and skill files for the token.

- **The #825 review leftovers are closed out.** Three items deliberately deferred by #828: the marketplace descriptions for the core plugin still said **73** slash commands in both `marketplace.json` files while `plugin.json` and the commands directory say 75 (the review caught the `plugin.json` half; the marketplace half had drifted separately); the `arckit-build` skill now defines **dep-pruning semantics for excluded optional targets** — disabled optional-target IDs are pruned from every remaining target's `deps` at resolution time, so `oaa-full` can declare `OAGOV`'s true ordering deps `[OAAL, OASEC]` without `--exclude OASEC` leaving `OAGOV` waiting forever on a target that will never run; and the OAA launch article no longer implies a released ArcKit ever bundled O-AA inside `arckit-togaf-adm` — the split happened in review, before anything shipped. The review's IMPORTANT 1 (`pages.md` filing `OASTR` under Architecture while the registry says Planning) turned out to be already fixed inside #828 itself; verified against today's `main`, where all five OAA codes match their `doc-types.mjs` categories.

- **`scripts/bump-version.sh` works on macOS.** Its four `sed -i -E` edits silently no-op'd under BSD sed — which parses `-E` as `-i`'s backup suffix and then evaluates the expression as BRE, where `+` is a literal — so a Mac-run bump left `pyproject.toml`, the README release links, and the `docs/README.md` footer at the old version and scattered `*-E` backup files; the v6.13.0 release shipped those edits by hand. The seds now write to a temp file and move it back (as the script's jq edits always did) and assert the expected literal landed, so a pattern that stops matching fails the bump loudly instead of silently. Verified end-to-end under `/bin/bash` 3.2 on macOS: full bump, idempotent same-version re-run, and a deliberate pattern-drift failure.

  The landing assertion also settles the fifth sed's fate: `docs/index.html` lost its visible "Version X.Y.Z - Month Year" line long ago, so that sed had matched nothing for years while the JSON-LD `softwareVersion` — what search engines actually read — sat stale at 4.21.0. The section now updates that field, and it is brought current to 6.13.0.

  The two `mapfile` calls became `while read` loops so the script runs under macOS's stock bash 3.2, with the community-plugin loop's empty-array expansion guarded (`set -u` treats expanding an empty array as unbound before bash 4.4) and an explicit error when `marketplace.json` yields no plugin names. `docs/RELEASING.md` gains a "Releasing from macOS" section covering what still differs on a Mac: `tag-plugins.sh` / `push-extensions.sh` need a brew-installed bash ≥ 4, the uv invocations for `converter.py` and the extension test suite, the `http.postBuffer` fix for `protocol error: bad line length` pushes, and sourcing `GH_TOKEN` from `gh auth token`. The `/release` skill's gotchas point at it.

### Documentation

- **`CLAUDE.md` documents the three sync layers a shared asset must clear.** A new file under `references/` or `templates/_partials/` has to pass `sync-shared-assets.py`, `sync-claude-plugin-layout.py` and the converter; only the third was written down, and #843 spent two CI rounds discovering the first two. The new "Shared Assets" section lists the scripts, what checks each, and the rule that reference files are written tool-agnostically because they ship verbatim to non-Claude runtimes.

- **Claude Code v2.1.236 → v2.1.258 adoption, from the #580 triage.** Claude Fable 5.1 is now the default Fable model (v2.1.257), so `CLAUDE.md`, `start.md` and the enterprise guide name it as the top tier, with the caveat that a Claude apps gateway keeps resolving `fable`/`best` to Fable 5 until it is configured for 5.1. The enterprise guide's model-governance section gains `ANTHROPIC_DEFAULT_MODEL` (v2.1.236), `modelPicker` and `modelPricing` (v2.1.243), and records that `CLAUDE_CODE_SUBAGENT_MODEL` became a default rather than an override in v2.1.251 with `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` (v2.1.257) restoring the override — every ArcKit agent declares `model: inherit`, and until the precedence of that declaration is verified a fleet routing subagents to a cheaper model should use `_FORCE`. Its marketplace section notes the `owner/*` wildcards (v2.1.223), its security baseline adds `permissions.blockReadsOutsideWorkingDirectories` (v2.1.257), and its changelog table gains rows for v2.1.236 through v2.1.258. `hooks/README.md` documents the one effort downgrade the provenance stamp cannot see: from v2.1.251 an Opus 5 request at `xhigh`/`max` with thinking disabled is sent as `high` instead of failing, so Effective Effort over-reports on thinking-off sessions. `READER-PATTERN.md` adds the orchestrator invariant that a reader return marked partial (a subagent stopping at `maxTurns`, v2.1.246) is retry-or-halt, never writer input. `mcp-servers.md` and `byo-llm.md` note that Bedrock, Vertex and Foundry sessions are told about MCP connection failures from v2.1.246, where previously the model concluded the tools did not exist. `RELEASING.md` gains a `claude plugin validate` step. `research.md` and `autoresearch.md` document the 15-minute `WebFetch` URL cache and `CLAUDE_CODE_WEBFETCH_CACHE_TTL_MS` (v2.1.233); `autoresearch.md` also loses the stale claim that sessions cap at 200 subagent spawns — the same v2.1.224 removal #817 corrected in `build.md`, which this guide had restated. `experimental` (v2.1.248, currently only `experimental.cacheTtl`) is added to the agent frontmatter list and to `CLAUDE_ONLY_AGENT_FIELDS` in the converter and its CI guard, pre-emptively, so it can never leak into the non-Claude targets.

## [6.13.0] — 2026-08-31

### Added

- **New community plugin `arckit-oaa` — Open Agile Architecture (O-AA, standard C208).** Five new commands (`oaa-adm-lite`, `product-architecture`, `agile-strategy`, `agile-security`, `agile-governance`) in a standalone plugin with its own `/arckit-oaa:` command namespace, five doc-type codes (`OASTR`, `OAPR`, `OAAL`, `OASEC`, `OAGOV`), the `oaa-full` build recipe, and `userConfig` placeholder support. Registered in both marketplaces, the doc-type registry, `pages.md`, `llms.txt`, and all extension formats. Complementary to `arckit-togaf-adm`, which keeps the full document-centric ADM; neither depends on the other. Core `references/quality-checklist.md` gains the five OAA per-type sections and `references/citation-instructions.md` the O-AA C208 derivation row, so every plugin keeps the shared assets byte-identical to core. The core `plugin.json` description's command count is also corrected (73 → 75). Contributed by @terrygzhou (#825), carried unchanged in #828.

- **`scripts/check-customize-table.py`, wired into `lint-markdown.yml`.** Holds the table to the templates on disk: every core template has a row, every row names a template that exists, every row's `/arckit:<command>` reference resolves to a real command file, and no template is listed twice. It also asserts the scope wording is still present, so the silent-partial-answer failure mode cannot come back by deletion. All five failure modes were verified against deliberately reintroduced instances, including the exact `uk-gov-tcop` row this PR removes.

  This fits the existing guard pattern (`check-doc-type-registry.py`, `check-multi-instance-parity.py`, `check-guide-parity.py`). Nothing had ever looked at this table, which is why it drifted through both halves undetected.

### Fixed

- **`/arckit:tenders` and `/arckit:competitors` now work on every non-Claude runtime (#447).** Both commands were born three-tier in #558 and never got the pre-split monolith that `converter.py` swaps in for Codex, Gemini, OpenCode, Copilot, Paperclip, Vibe and Kimi. With no monolith the converter falls through to the orchestrator body, so all seven extensions have been shipping `Dispatch the reader using the Agent tool with subagent_type: "arckit-tenders-reader"` since v5.9.0 — an instruction none of those runtimes can honour. Adds `agents/arckit-tenders.md` and `agents/arckit-competitors.md`, single-agent prompts that do the MCP querying, derivation and rendering in one role, with the same guardrails, hard limits, mandatory awarded-value caveat and quality-checklist step as the split tiers. Claude Code is unaffected and keeps the three-tier path.

  This is the same defect #447 reported against `datascout` in #446, which was fixed by retaining that command's monolith. It recurred because nothing derived the rule: `tests/codex/test_codex_extension.py` checked three hardcoded skill names, on one target, so two commands added afterwards were never in scope.

- **New CI guard: `scripts/check-orchestrator-leaks.py`.** Enumerates every `plugins/*/commands/*.md`, resolves each through `converter.py`'s own `build_agent_map()`, and fails if the prompt a non-Claude target would receive contains subagent-dispatch vocabulary. Because it reuses the converter's resolution logic rather than restating it, the check cannot drift from what the converter actually emits, and a new split command is covered the day it lands. `CLAUDE_ONLY_COMMANDS` is promoted from a function-local literal in `converter.py` to a module constant so there is exactly one copy. The matching Codex test now enumerates all skills instead of naming three, and `AGENT_BACKED_SKILLS` is derived from the plugin source for the same reason.

- **Mistral Vibe no longer registers the Claude-only reader/writer subagents.** `generate_vibe_agent_toml_files()` was the one generation path missing the `is_subagent_file()` filter that every other target applies, so the Vibe extension shipped 29 agent definitions — 19 of them subagents whose own descriptions read "Not user-invocable — only the orchestrator dispatches this subagent via the Agent tool". Vibe surfaces every agent file as a user-invocable `--agent` target and has no orchestrator-dispatch primitive, so those 19 were unusable noise. Vibe now ships 12 single-tier agents, matching the other targets.

- **Mermaid ER guard rails for `/arckit:data-model` and the `mermaid-syntax` skill (#435).** `/arckit:diagram` has carried the `PK, FK` comma rule since #78; `/arckit:data-model` never did, and it is the command that emitted the `uuid tenant_id FK UK` attribute that failed to render in #435. Adds a Mermaid ERD Rules block to `data-model.md`, a combined-key note to both copies of `data-model-template.md`, and three ER rows to the skill's gotchas table (combined keys, attribute comments, cardinality tokens) in place of a "missing semicolons in ER" row that described no real error. The skill's `paths:` now auto-activates on `ARC-*-DATA-*.md` as well as `ARC-*-DIAG-*.md`, having never fired on the artefact class that broke. Note the rule is *not* "one key per attribute" as #435 states — Mermaid accepts multiple keys comma-separated; `FK UK` fails only for the missing comma. Every claim verified against `mermaid@11.15.0`: `FK UK` and `PK_FK` are parse errors, `FK, UK` and `PK, FK` parse.

- **`/arckit:customize list` now covers the community overlays too, closing #717.** Piece 1 fixed the silent-partial-answer; this completes the reachability half. `list` globs `${CLAUDE_PLUGIN_ROOT}/plugins/**/templates/` alongside the core tree and renders the overlay templates grouped by owning plugin, derived from the path (`plugins/uk/finance/` is `arckit-uk-finance`). Copy-by-name already reached the overlays as of piece 1, so `/arckit:customize codebase-audit` worked but nothing told you the name existed. Discovery was the last gap.

  Overlay templates are deliberately **not** added to the hardcoded table: `list` renders them from the glob, so a newly added overlay appears without editing the command, and 118 extra rows would bloat a command body that sits in context on every invocation.

  **`all` stays core-only, on purpose**, and now says so as a documented decision rather than an unstated limitation. Expanding it to all 183 would drop twelve UAE, twelve France, twelve Canada and ten US templates into a project that uses none of them.

  `check-customize-table.py` gains a section-aware check that the overlay glob is present in *both* the `list` action and the copy-by-name fallback. A global occurrence count was not enough: `list` losing the glob while the fallback kept it is exactly the regression #717 was about, and the first version of the check did not catch it.

- **`/arckit:customize` no longer presents a core-only result as the full inventory** (#717, piece 1). The command globs `${CLAUDE_PLUGIN_ROOT}/templates/`, which resolves to the plugin it ships in, so the community overlays' templates are invisible to it: 118 of the 183 templates in the repo, or 64%. Nothing in the command's 130-odd lines said so, so `list` presented a core-only list as the complete catalogue and `all` reported success having copied 65 of 183. A user asking for all templates and getting a third of them had no signal that anything was missing.

  The reachability fix is piece 2 and is tracked separately. What changes here is that the command stops giving a wrong answer: `list` and `all` state their scope, the "not found" branch checks the overlays before dead-ending, and the command explains how to copy an overlay template by hand. That path uses `${CLAUDE_PLUGIN_ROOT}/plugins/**/templates/`, because the core plugin bundles a copy of every overlay under its own root, so no plugin-cache walking is involved.

- **The `customize.md` template table matches the templates on disk.** It had drifted in both directions. Twenty core templates were absent from it (`competitors`, `conformance-assessment`, `data-source-profile`, `dfd`, `framework-overview`, `gcp-research`, `glossary`, the four `gov-*` and `wardley-*` sets, `grants`, `maturity-model`, `presentation`, `tech-note`, `tenders`, `vendor-profile`), and one row named `uk-gov-tcop`, a template that has never existed, so asking for it hit the "source template does not exist" branch while the docs said it was valid. The table now carries all 65 core templates, sorted, with the phantom row removed.

- **`docs/guides/customize.md` describes the plugin's template locations correctly.** It told plugin users that defaults live in `.arckit/templates/`, which is the CLI and non-Claude-extension story; under the Claude Code plugin they live in `${CLAUDE_PLUGIN_ROOT}/templates/`. The guide now covers both, states the same overlay scope as the command, and stops implying that its truncated sample table is the catalogue.

## [6.12.0] — 2026-08-19

### Added

- **`scripts/check-action-pins.py`, wired into `lint-markdown.yml`** (#466 item 17). Asserts every `uses:` reference in `.github/workflows/` is a full 40-character commit SHA carrying a `# <version>` comment. Catches three shapes: a mutable tag, a mutable branch, and a SHA with no version comment (which is pinned but unreadable, so nobody can tell when it went stale). Each was verified against a deliberately reintroduced instance.

- **The three cloud-research commands now run as three-tier reader/orchestrator/writer splits** (#466, item 1 remainder). `/arckit:aws-research`, `/arckit:azure-research` and `/arckit:gcp-research` complete the item: **every research agent in ArcKit is now split**, and `arckit-framework` is the only single-tier agent left, deliberately exempt as synthesis-only over artefacts already in the repository.

  **Three readers, one writer, one schema.** Each provider keeps its own reader, allowlisting only that provider's MCP server — an AWS reader must not be able to reach Microsoft Learn, and that is the whole point of the tier. They share `arckit-cloud-research-writer`, because a writer holds no network tools and there is nothing to isolate between providers; sharing it is what keeps the three artefacts structurally comparable, which is what makes them worth putting side by side in `/arckit:evaluate`.

  **The star ratings stop being decorative.** All three templates carry a pillar table:

  ```text
  | Pillar                 | Rating      | Notes |
  | Operational Excellence | ⭐⭐⭐⭐⭐ | ...   |
  | Security               | ⭐⭐⭐⭐⭐ | ...   |
  ```

  Nothing defined what earned a fifth star, so a reader could not tell a service that scored five because its documentation states customer-managed keys, private networking and audit logging from one that scored five because the model was feeling generous. In practice the tables trended to five across every pillar, which made them useless for the one job they had: comparing two services. `cloud-research-generic.yaml` derives all six pillars from documented capabilities, and the artefact renders the numeric score and the evidence behind each star. The six pillars are AWS Well-Architected's and map cleanly onto the Azure Well-Architected Framework and the Google Cloud Architecture Framework, which is why one rubric serves all three providers.

  **Region availability is a gate, not a score.** A service unavailable in a region the project requires cannot be traded off against a strong security posture, so it never enters the weighted total: it is excluded from the recommendation, rendered in the artefact with the reason, and cited. A row the reader never checked is recorded as a coverage gap rather than as unavailability — the distinction the AWS availability tool makes between `isNotAvailableIn` and `Not Found`, preserved through the schema's status enum.

- **`schemas/cloud-research-handoff.schema.json` and `cloud-research-{generic,uk-gov}.yaml`.** The schema has no pillar rating, star, rank or recommendation field, and `architecture_signals` is a 21-value allowlist of capabilities the provider's *documentation states* — the readers are explicitly forbidden from inferring `multi-az-supported` from a service being a managed database, because that shortcut would score every service identically and destroy the rubric. The UK-Gov variant lifts security 25→30 and sustainability 10→15 (Greening Government ICT makes carbon reporting an obligation, not a preference), and adds two gates for UK region availability and published UK assurance.

- **`tests/plugin/fixtures/cloud-research-handoff/` (3 valid + 6 reject) and `test_validate_cloud_research_handoff.mjs`, wired into `lint-markdown.yml`.** The rejects cover a reader emitting its own `well_architected` ratings and a `recommendation`, a fabricated off-allowlist `best-in-class-security` signal, an off-enum region status, and an unknown provider. One valid fixture is a **preview-lifecycle service with no SLA and no compliance evidence**, which must round-trip cleanly: it is the case the rubric most needs to score low rather than reject.

- **`/arckit:gov-landscape` now runs as a three-tier reader/orchestrator/writer split** (#466, item 1 remainder). This completes the govreposcrape family and leaves only the three cloud-research agents unsplit. The reader holds both govreposcrape MCP tools and `WebFetch`; the orchestrator holds neither; the writer holds the only `Write`.

  **The maturity score stops being an impression.** The single-tier agent assigned five 1-5 dimension scores by eye and averaged them into a Production-Grade / Mature / Developing / Experimental label. Those dimensions had no defined inputs — "Documentation (1=no docs, 5=comprehensive README, guides, API docs, architecture docs)" left the model to decide what *comprehensive* meant, differently on each run — so the resulting label carried an authority the underlying judgement did not support. `gov-landscape-generic.yaml` derives all five from extracted evidence, and the artefact renders the dimension values and the evidence behind them alongside the band. The 1-5 scale and the four band names are preserved so existing GLND artefacts remain comparable.

  The rubric deliberately produces **no overall maturity grade for the domain**. Averaging across repositories of wildly different purpose yields a number that reads as meaningful and is not; the artefact reports the median and the distribution instead.

  One asymmetry is load-bearing and documented in both tiers: a **missing** `has_tests` scores 40, an explicit **`false`** scores 10. The reader is instructed to omit the field rather than guess `false` when it could not see the repository's file listing, and the orchestrator must not coerce missing to false. Getting this wrong silently pushes repositories down a maturity band on no evidence.

- **`gov-repo-handoff.schema.json` gains an `advisories[]` array**, so the shared schema now serves both govreposcrape commands rather than a second one being authored. `advisory_id` is pattern-constrained to real CVE, GHSA or OSV identifier forms: the pattern is the allowlist, so a reader cannot report an advisory it invented a name for. Severity is an enum, counts are bounded integers, and there is no field for remediation advice or exploitability.

  **Absence of data is not absence of vulnerabilities.** Where `vulnerability_exposure` returns nothing for a scope, that scope has *unknown* exposure. The reader records an explicit error, the orchestrator carries `scopes_with_no_data` through to the writer, and the writer must render those scopes under a heading saying exposure is unknown rather than omitting the section — an omitted supply-chain section reads as a clean result.

- **Four more fixtures on the shared `gov-repo-handoff` suite** (now 3 valid + 10 reject), covering an organisation bucket with advisories, a fabricated advisory identifier, an off-enum severity, and a reader emitting its own `maturity_band` and `maturity_score_5`.

- **`/arckit:gov-code-search` now runs as a three-tier reader/orchestrator/writer split** (#466, item 1 remainder). `arckit-gov-code-search-reader` (govreposcrape MCP + `WebFetch`, no `Write`/`Edit`/`Bash`/`Agent`) searches one query variation; the orchestrator is the slash-command body and touches neither the MCP nor the web; `arckit-gov-code-search-writer` (`Read`, `Glob`, `Write`, `Edit`) holds the only `Write` tool. Anyone can open a public repository, and a README is a document an attacker controls end to end, so this boundary matters even though the index itself is trusted.

  **The relevance grade stops being an opinion.** The single-tier agent classified results as "High relevance" or "Medium relevance" by eye, which meant the same query could rank the same repository differently on two runs with nothing recording why. `gov-code-search-generic.yaml` computes it from six weighted criteria, the largest being `query_corroboration` — how many distinct query variations surfaced the repository. That signal only exists because the orchestrator sees every variation at once; no reader can compute it, and the old agent never tried. Every artefact now shows the per-criterion breakdown that produced the band.

- **`schemas/gov-repo-handoff.schema.json`**, deliberately shared rather than per-command. It carries a `bucket_type` of `query-variation`, `organisation` or `technology-facet`, so `/arckit:gov-landscape` can reuse it with `bucket_type: organisation` instead of a third govreposcrape schema being authored. Its `language`, `framework_hints` and `licence` enums are kept identical to `gov-reuse-handoff.schema.json` so the two agree on how a repository is described. It has no relevance, score or rank field, and `match_rank` is defined as the index's own answer that the reader must not reorder.

- **`tests/plugin/fixtures/gov-repo-handoff/` (2 valid + 7 reject) and `test_validate_gov_repo_handoff.mjs`, wired into `lint-markdown.yml`.** The rejects include a reader emitting its own `relevance_band`/`score`, a fabricated off-allowlist standards signal, and an HTML-comment instruction smuggled through `summary_one_liner` — that last one is caught by the `SafeText` pattern excluding angle brackets, not by length.

  One valid fixture is an **empty result set**. A search that finds nothing must round-trip cleanly, because the command's honest-reporting requirement depends on it: a thin or empty index result is evidence about index coverage, not a finding about what government has built, and the artefact now has to say so in the Executive Summary when fewer than ten distinct repositories are found.

- **A repository-level statement of what ArcKit does not do** (#466, items 9 and 21). Every community overlay already carried a "review by qualified DPO / CSO / federal counsel before reliance" banner. The officially-maintained baseline carried none, and it is the baseline that ships `/arckit:dpia`, `/arckit:secure`, `/arckit:mod-secure`, `/arckit:atrs`, `/arckit:jsp-936` and `/arckit:sobc`. A grep for disclaimer language across `README.md` and every `docs/*.md` returned nothing, so the unsupported overlays were better hedged than the supported core.

  `README.md` gains a `## What ArcKit does not do` section, placed immediately before the UK Government Compliance section so a reader meets the limits before the compliance claims. It enumerates them concretely rather than generically: a generated DPIA is not a completed DPIA, because UK GDPR Article 35 places the assessment on the controller and Article 36 requires ICO consultation where high residual risk remains; Secure by Design and JSP 936 packs are input to an assurance decision made by named accountable individuals, not the decision itself; the EU overlay drafts documentation referencing the AI Act, NIS2, DORA and the CRA but performs no conformity assessment and is not a notified-body activity; DCB0129 / DCB0160 need a registered Clinical Safety Officer. It closes with who must review what, and states that it applies to all of ArcKit rather than only the community overlays.

  Two cross-cutting limits are stated because neither is obvious from an artefact that looks finished: citations reflect the moment they were fetched, and generated content can be wrong — schema validation and deterministic scoring reduce the blast radius of a hostile or inaccurate source page without making its facts true.

  `docs/index.html` carries a condensed version of the same statement, because a disclaimer that exists only on GitHub and not on arckit.org is half a fix.

- **`/arckit:research` now runs as a three-tier reader/orchestrator/writer split** (#466, item 1 remainder). It was the largest untrusted-input surface left in the plugin and the last single-tier agent holding `Bash`, `Write` and `WebFetch` in one context: vendor sites, pricing pages, marketplaces and AI-generated comparison pages are written to persuade, and the agent that read them could also execute and write.

  - `arckit-research-reader` (`WebSearch`, `WebFetch`, `Read`, `Glob`, `Grep`, `TodoWrite` — no `Write`, `Edit`, `Bash` or `Agent`) fetches evidence for one research category and returns JSON.
  - The orchestrator is the slash-command body in the main thread, per `docs/READER-PATTERN.md` step 5. It never calls `WebSearch` or `WebFetch`; it reads reader output only after `validate-handoff.mjs` has validated it.
  - `arckit-research-writer` (`Read`, `Glob`, `Write`, `Edit` — no network, no `Agent`) holds the only `Write` tool and renders the RSCH artefact, the per-vendor profiles and the tech-notes.

  `agents/arckit-research.md` stays exactly where it is: `converter.py` replaces a command body wholesale with the agent prompt when generating the seven non-Claude targets, which cannot dispatch subagents, so deleting it would break `/arckit:research` on all of them. It keeps its `tools:` allowlist for the same reason the other three monoliths do.

- **`schemas/research-handoff.schema.json`** — the reader's output contract, driven from `templates/research-findings-template.md` rather than from the old agent prompt. It has no `score`, `rank`, `recommendation`, `pros` or `cons` field, so a judgement has nowhere to land even if the reader's prompt is overridden by a fetched page. Every enum is an allowlist: a vendor page cannot introduce a novel certification, licence or procurement vehicle by asserting one. Free-text is confined to `notable_limits`, capped at 200 characters and pattern-restricted to exclude angle brackets, so markup cannot cross the boundary into the artefact.

- **`schemas/scoring-rubrics/research-generic.yaml` and `research-uk-gov.yaml`** — seven weighted criteria (requirements fit, 3-year TCO, compliance, integration, vendor viability, exit risk, procurement readiness) computed as set overlaps and arithmetic bands. The UK-Gov variant reweights procurement readiness 5→15 and compliance 15→20, because a product with no G-Cloud or Digital Outcomes listing is a procurement exercise rather than a purchase, and deliberately drops vendor viability 10→5 so the rubric does not entrench incumbents against the SME-access duty. It adds two fixed rules: a +10 bonus for an already-procured GOV.UK platform, and a score cap of 70 for a public-facing option with no evidence of WCAG 2.1/2.2 AA conformance.

  `analyst_rating` is captured as evidence and rendered in the artefact but is deliberately given no weight in either rubric — a Gartner quadrant position is a fact about a report, not a fact about fit.

- **`tests/plugin/fixtures/research-handoff/` (2 valid + 7 reject) and `test_validate_research_handoff.mjs`, wired into `lint-markdown.yml`.** The reject fixtures cover the four injection shapes this boundary exists to stop: a reader emitting `score`/`recommendation`, a fabricated off-allowlist certification, an oversized persuasive free-text field, and markup plus an instruction string smuggled through `notable_limits`.

- **`scripts/check-agent-frontmatter.py`, wired into `lint-markdown.yml`** (#466). Asserts that every agent declares a non-empty `tools:` allowlist, that `agents/` contains nothing but `arckit-*.md` agent files, that no file carries the `copy_agent_stripped()` writeback signature, and that MCP entries use the `mcp__plugin_<package>_<server>__<tool>` prefix. Each of the four checks was verified against a deliberately reintroduced instance of the defect it guards. Fourteen `check-*.py` guards existed and not one looked at `agents/`, which is why both defects above went unobserved.

### Changed

- **Claude Code minimum-version floor raised to v2.1.234** (#580). Set in `plugins/arckit-claude/hooks/version-check.mjs`; the SessionStart warning gains a bullet per new driver, and the repo dogfood plus the test-repo scaffold move with it.

  The headline driver is a secret-exposure path that lands squarely on ArcKit's own configuration. **v2.1.234 stopped Claude Code's MCP diagnostics printing resolved secrets** — scope-conflict warnings now show the configured `${VAR}` form, and connection-failure details show only the server origin. ArcKit bundles two keyed MCP servers, `google-developer-knowledge` and `datacommons-mcp`, whose `${user_config.*}` API keys sit in request headers; on a session with no keys configured those connections fail *by design* and are documented as expected. ArcKit therefore produces exactly the diagnostics this fixed, routinely, as normal operation.

  Four more fixes below the new floor affect shipped ArcKit behaviour rather than hypotheticals:

  - **v2.1.221** — `WebSearch` returned a 400 at `effort: xhigh`/`max` when thinking was disabled. ArcKit runs 18 commands and three research agents at `effort: max`, so every search from `/arckit:research`, `/arckit:datascout` and `/arckit:grants` failed for anyone running with thinking off. Same shape as the v2.1.172 `WebFetch` wildcard fix that justified an earlier bump: shipped ArcKit configuration, silently inert below a specific release.
  - **v2.1.222** — PreToolUse auto-allow hooks bypassed tool restrictions inside background agent tasks. This became load-bearing rather than theoretical when v2.1.232 made subagent spawns background by default.
  - **v2.1.223** — Bash permission-check bypasses where a crafted command could hide part of itself from the approval dialog, and an agent definition's `bypassPermissions` ignoring org policy.
  - **v2.1.224** — sandbox `denyRead`/`denyWrite` entries written with a trailing slash were silently bypassable, project paths over 200 characters resolved into another project's session directory, and sandbox violations now report which access was denied.

  The floor carries forward every prior driver: v2.1.219 Claude Opus 5, v2.1.200 project-scoped plugin loading from git worktrees and `claude agents --plugin-dir` visibility, the v2.1.198-v2.1.199 background-subagent reliability and hook stderr fixes, v2.1.197 Claude Sonnet 5, and the v2.1.172 wildcard-domain `WebFetch` fix.

  As before, this is a **soft** SessionStart warning, not a hard gate — model choice and update policy stay with the user or org. Per-feature thresholds in the warning body, the `enterprise-scale.md` changelog rows, and historical references are deliberately left at their own versions rather than swept up in the bump.

- **`docs/guides/build.md` "Session limits" corrected, and subagent dispatch made explicit about background-by-default** (#580, PR #817). Claude Code v2.1.224 removed the 200-subagent-per-session spawn cap that #675 had documented, and `CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION` is now accepted in settings but never read — so setting it looks like it worked and does nothing. The same section also claimed every cap denies; the WebSearch cap never did. Over budget it returns a normal result with `searchCount: 0` telling the model to continue with what it has, so a research-heavy build keeps producing artefacts on thinner evidence instead of halting — for a governance artefact, the worse failure. It now gets its own paragraph rather than a table row that says "denies".

  Separately, v2.1.232 made non-teammate `Agent` spawns background-by-default: the call returns `async_launched` and an `agentId`, not the subagent's report. `/arckit:build`'s wave barrier and every reader → validate → writer handoff are written against synchronous returns, so both now dispatch with `run_in_background: false` — and, because the parameter is stripped from the tool schema in some contexts, both also say what to do when it is unavailable.

- **Every GitHub Action is pinned to a commit SHA** (#466 item 17). All 13 references across the four workflows were on floating tags, and `pypa/gh-action-pypi-publish` was on `release/v1` — a moving **branch**, which advances on every release of that action with no version boundary at all.

  This is not hypothetical hygiene. A tag or branch resolves to whatever it points at *when the workflow runs*, so whoever controls the action repository can repoint one and every downstream workflow picks up the new code silently. ArcKit's workflows run with `contents: write`, and the release workflow additionally holds `id-token: write` for PyPI trusted publishing, so a repointed tag is an arbitrary-code-execution path into a job holding publish credentials.

  Pins were taken at the **current major**, not the version in use: `actions/checkout` v4→v5, `actions/setup-python` v5→v6, `actions/setup-node` v4→v5, `markdownlint-cli2-action` v19→v20, `gh-action-pypi-publish` `release/v1`→v1.14.2 (the same commit that branch pointed at). Pinning at the old majors would have frozen a deprecation GitHub has already announced: the v6.11.0 release log carries `Node.js 20 is deprecated. The following actions target Node.js 20 but are being forced to run on Node.js 24: actions/checkout@v4, actions/setup-python@v5`.

- **`/arckit:research`'s build-vs-buy verdict is now a rule applied to computed numbers, not a judgement.** Buy when the top option scores ≥ 70 and costs less than building; build when nothing clears 50 or everything above it costs more; hybrid when the top option scores well but covers under 70% of required capabilities; and `insufficient evidence` when fewer than two options published pricing at all — that last case previously produced a confident recommendation from a single data point. The build option's cost is an orchestrator estimate and is now explicitly labelled as one, because no reader ever fetched it.

- **`docs/READER-PATTERN.md`** now records which agents have been split and names the five that remain (`aws-research`, `azure-research`, `gcp-research`, `gov-code-search`, `gov-landscape`).

- **Corrected the Agent System section of `CLAUDE.md`** (#466). It claimed 16 agents (there are 19), said the reader/writer subagents are "dispatched only by the corresponding orchestrator agent" (`READER-PATTERN.md` step 5 requires the orchestrator to be the slash command, and the command bodies say so explicitly), and listed `arckit-datascout`, `arckit-gov-reuse` and `arckit-grants` as the agents their commands delegate to, which stopped being true at #446. Those three files are now documented for what they actually are: pre-split monoliths retained solely because the converter replaces a command body wholesale with the agent prompt for non-Claude targets, which cannot dispatch subagents. The MCP tool-naming example in the same section was also wrong — it gave the bare `mcp__<server>__<tool>` form.

### Fixed

- **`READER-PATTERN.md` stopped prescribing a tool that no longer exists** (#580, PR #817). Claude Code v2.1.233 removed `TodoWrite` and the `TaskCreate*` tools on Opus 4.8, Sonnet 5, Fable 5, Opus 5 and newer (`CLAUDE_CODE_ENABLE_TODO_TOOLS=1` restores them). The canonical reader allowlist in the pattern document listed `TodoWrite`, so it would have propagated into every future reader. The 20 existing agent allowlists are deliberately unchanged: an allowlist entry for a tool that does not exist is inert rather than an error, and keeping it preserves the to-do surface for older models, for anyone re-enabling the tools, and for the non-Claude runtimes where `converter.py` maps `TodoWrite` to `todo`.

  `telemetry.mjs` needed no behaviour change but did need a comment: its `tool === 'TaskCreate'` branch is now dead while the adjacent `event === 'TaskCreated'` branch — a different mechanism with a confusingly similar name, still live in v2.1.235 — carries all agent-spawn telemetry. Without the note the obvious cleanup deletes the hook registration.

  Also corrects a miss from #674: that PR fixed the stale "subagents cannot spawn subagents" claim in the pattern document's prose but left the identical claim standing in the step-by-step checklist at the bottom, which is the copy a contributor actually follows.

- **Documented why the PyPI publish job has never worked**, in the job itself (#730). The job was added at v6.8.0 and has failed on every release since — v6.8.0, v6.9.0, v6.10.0 and v6.11.0 — leaving `arckit-cli` on PyPI at 6.4.1, which is the exact problem #730 added it to solve. *(Correction, 26 December 2026: those PyPI uploads were never ArcKit's. Every `arckit-cli` release on PyPI was published from a separate copy of the repository, and ArcKit has never owned the name, which is also why no Trusted Publisher could be set up; see #1194.)* It is not a regression and not a defect in the workflow: the failure is

  ```text
  Trusted publishing exchange failure:
  * `invalid-publisher`: valid token, but no corresponding publisher
  ```

  meaning the OIDC token mints correctly and PyPI has no Trusted Publisher matching the claims. The one-time PyPI-side setup the job's own comment documents (Owner `tractorjuice`, Repository `arc-kit`, Workflow `release.yml`, Environment `pypi`) was never completed. **Nothing in this repository can fix it**, so the job now carries a dated status block recording the failure and the exact claims that must match, rather than leaving each release to rediscover it.

- **Restored the `tools:` allowlist, `effort:` and `maxTurns:` on `arckit-datascout`, `arckit-grants` and `arckit-gov-reuse`** (#466). PR #445 migrated all ten research agents off a `disallowedTools` denylist onto an explicit `tools:` allowlist, so that tools added by future Claude Code versions cannot auto-grant to an existing agent. PR #446 — the three-tier reader/writer split — silently reverted it on exactly the three agents it touched, and the regression survived three months and seven minor releases. Both changes are recorded as shipped in #466's own "already done" list.

  The cause was mechanical, not a hand-edit. `converter.py::copy_agent_stripped()` pops the five `CLAUDE_ONLY_AGENT_FIELDS` and rebuilds the block with `yaml.dump()`; run with its destination pointing at the source tree it strips `effort`/`maxTurns`/`tools` from the plugin itself and leaves an alphabetised `description, model, name` block with the description reflowed from a `|` literal into a single-quoted folded scalar. All three damaged files carried that signature exactly; the other sixteen agents kept their authored field order. Until now those three ran with every tool in the harness, at session effort, with no turn cap.

  `arckit-gov-reuse`'s MCP entry is restored in the `mcp__plugin_arckit_govreposcrape__search_uk_gov_code` form rather than the bare `mcp__govreposcrape__…` it originally shipped with, which matches nothing in plugin context.

- **`READER-PATTERN.md` is no longer registered as a dispatchable agent** (#466). Claude Code registers *every* `.md` under a plugin's `agents/` directory, including one with no frontmatter, which then resolves to an unrestricted tool grant. A design reference therefore surfaced as an agent named `READER-PATTERN` with "All tools", and `claude plugin details arckit` billed it as a 2–7K on-invoke skill — it was listed as one in README's own footprint table, captured from that command. Moved to `plugins/arckit-claude/docs/READER-PATTERN.md`, next to `DEPENDENCY-MATRIX.md`.

  Not to `references/`: that tree is read at runtime by 55 commands and is consequently copied into all 15 overlay plugins by `sync-shared-assets.py`, while no command has ever read this document.

## [6.11.0] — 2026-08-19

### Documentation

- **A Bring Your Own LLM guide** (#805). ArcKit has always been runnable against a self-hosted or non-Anthropic model and nothing in `docs/` or `README.md` said so, so the only discoverable answer was that it could not be done. `docs/guides/byo-llm.md` documents the three routes that exist today, none of which need ArcKit-specific code: Claude Code against a server that serves `/v1/messages` natively (vLLM, llama.cpp, Ollama v0.14.0+, SGLang, LM Studio), which removes the translation proxy this used to require; Codex CLI or OpenCode, which speak the OpenAI protocol natively and reach the same servers with no translation at all; and an organisational LLM gateway.

  Each route records what it keeps, what it loses, and the per-server defects live at the time of writing (SGLang's `input_tokens: 0` in `message_start`, Ollama's `count_tokens` hang, vLLM's tool-parser flags and its rejection of model names containing `/`). It states plainly that Anthropic does not support routing Claude Code to non-Claude models through any gateway.

  Carries a governance section, because the point of the harness is that its artefacts can be relied on: `provenance-stamp.mjs` takes the model identifier from the footer the model writes about itself, so a remapped local model may stamp a wrong or absent one; and `downgradeEffort` treats an unrecognised model ID as supporting every level, so a command declaring `effort: max` is stamped as having run at `max` regardless, making the effort row decorative on a non-Claude model.

  Registered at four enumeration points, not one: `docs/guides.html`, `docs/llms.txt`, the plugin guide tree so it ships to all seven generated extensions, and `config/guide-groups.mjs`. The fourth was missed on the first commit and caught only by `tests/codex/`, which asserts no guide lands in "Other / Uncategorised" — `check-guide-parity.py` and `check-guide-site-links.py` both passed on the broken tree, so neither guard can see a missing section classification.

- **Removed the broken star-history chart and the DeepWiki integration from `README.md`** (#804). Both rendered as dead images.

### Fixed

- **The EU Cloud Sovereignty Framework (EUCSF) assessment shipped three wrong objective weights** — `SOV-1 Strategic Sovereignty` **15%** (should be **20%**), `SOV-5 Supply Chain Sovereignty` **20%** (should be **10%**), `SOV-7 Security & Compliance Sovereignty` **10%** (should be **15%**) — verified against the European Commission's [Implementation guidance](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en?filename=Cloud+Sovereignty+Framework+-+Implementation+guidance.pdf) p.7 and the [Annex calculator](https://commission.europa.eu/document/download/3acb8fe8-8a4a-4339-ae74-f56138d913d1_en?filename=Annex+-+Sovereignty+assessment+calculator.xlsx) XLSX cells D4/D45/D76/D102/D133/D169/D195/D231. The other five objectives were already correct.

  **The wrong set is a permutation of the correct one** — the same eight numbers, three of them assigned to the wrong objective — so it still sums to exactly 100%. That is why it survived two independent "totals 100%" checks: `quality-checklist.md`'s EUCSF item (*"Weight table reproduces the framework weights and totals exactly 100%"*) and this document's own predecessor guard both evaluate a sum, and a sum is invariant to a permutation of its addends. Neither check has ever verified a single objective's weight against its own known-correct value. `scripts/tests/test-csf-weights.mjs` closes that gap: it asserts each of the eight `SOV-N` weights individually, globbed across every canonical source and generated mirror (`plugins/arckit-eu/**`, `plugins/arckit-claude/plugins/eu/**`, `.arckit/templates/**`, `docs/guides/eu-cloud-sovereignty.md`, `plugins/arckit-claude/docs/guides/**`), and `quality-checklist.md`'s EUCSF check now lists all eight weights explicitly rather than only their total.

  The guard's red run, before any data was corrected, named exactly the three wrong objectives across every file carrying the table (7 files, 48 individual weight-occurrence failures):

  ```text
  [FAIL] plugins/arckit-eu/commands/eu-cloud-sovereignty.md:198: SOV-1 weight is 15%, the framework says 20%
  [FAIL] plugins/arckit-eu/commands/eu-cloud-sovereignty.md:202: SOV-5 weight is 20%, the framework says 10%
  [FAIL] plugins/arckit-eu/commands/eu-cloud-sovereignty.md:204: SOV-7 weight is 10%, the framework says 15%
  [FAIL] plugins/arckit-eu/templates/eu-cloud-sovereignty-template.md:30: SOV-1 weight is 15%, the framework says 20%
  [FAIL] plugins/arckit-eu/templates/eu-cloud-sovereignty-template.md:34: SOV-5 weight is 20%, the framework says 10%
  [FAIL] plugins/arckit-eu/templates/eu-cloud-sovereignty-template.md:36: SOV-7 weight is 10%, the framework says 15%
  ... (and the same three-objective pattern repeated across three tables and eight `(Weight: ...)` subsection headers per file, and across every generated mirror in `plugins/arckit-claude/plugins/eu/`, `.arckit/templates/`, and both `docs/guides/` trees)
  ```

  **The checklist item that states the eight weights is itself guarded**, after review found it was not. Replacing the sum-only check with an explicit eight-weight list is the right fix, but that list is *prose* — not a table row, not a `(Weight: ...)` header — and its 31 copies (one per plugin) sit outside the weight-table roots, so reverting `SOV-1` and `SOV-5` in the checklist alone still produced a green run. The guard now recognises a third shape, `SOV-<n> <objective name> <NN>%`, and collects `quality-checklist.md` by basename so a new plugin is covered the day it is added. Coverage goes from 128 occurrences across 7 files to 376 across 38.

  Anchoring that shape on the objective's own name, rather than on a loose `SOV-<n>...<NN>%` scan, is load-bearing twice over. It avoids a false positive the same checklist line would otherwise produce (*"weights summing to 100%"* reads as SOV-8 being 100%), and it buys a second assertion: a code paired with **another objective's name** now fails too. That is the permutation defect wearing its other face — the same one that let `SEAL-3` ship as *"Digital Resilience"*.

  `SEAL-2`'s *"EU jurisdictions apply, with material dependencies remain"* is ungrammatical in the Commission's own text and is now marked in the command as verbatim-on-purpose, so a later contributor does not silently repair it and put the artefact out of step with the normative wording a tender is assessed against.

  Also corrected in `plugins/arckit-eu/commands/eu-cloud-sovereignty.md`: `SEAL-3` was named **"Digital Resilience"**, which does not appear anywhere in the framework's SEAL scale — renamed to **"Technological Sovereignty"** per the Implementation guidance p.2-3. `SEAL-2` and `SEAL-4`'s wording was also drifting from that same normative rendering (*"EU law applicable and enforceable"* vs. the source's *"EU jurisdictions apply"*; *"subject only to EU law"* vs. *"subject only to EU jurisdiction"*) and is now verbatim.
- **`/arckit:eu-cloud-sovereignty` recorded a SEAL per objective but had no aggregate SEAL concept at all**, while already framing "minimum SEAL" as the tender's rejection gate. The framework defines that aggregation, and it is a **minimum** — never an average and never a mode. Implementation guidance p.9, quoted verbatim: *"The overall SEAL level is the lowest SEAL level achieved in any of the objectives."* The Annex calculator XLSX implements that same overall rule at finer granularity, cell F2: `="SEAL-"&MIN(H5:H251)`, where each row's SEAL is `=IF(E<n>,1*F<n>,"")` — the minimum over every answered criterion. `H5:H251` spans every answer row across **all eight** objectives (header rows 4/45/76/102/133/169/195/231), so `F2` is the **Overall** SEAL; it is the workbook's only `MIN()`, and there is no per-objective SEAL cell anywhere in it. The per-objective minimum is therefore a property of the framework that the calculator leaves implicit, and is cited as such rather than attributed to a cell. The two levels agree only because an objective's own SEAL is already the minimum across its criteria, so the framework's Overall SEAL is a minimum-of-minimums.

  The template's Executive Summary and a new Section 3.3 now carry the **Overall SEAL** alongside its **governing criterion** — the objective, and where identifiable the specific contributing factor, whose evidenced SEAL set the minimum — instead of leaving the aggregate as an unattributed number. A new Section 3.0b reproduces guidance p.10's per-objective SEAL-2/3/4 requirements table, with the note that it starts at SEAL-2 because that was the minimum set for the Commission's own competition, not a floor the framework itself imposes.

  Two further properties from the same guidance pages are now stated as properties of the derivation rather than left implicit: a criterion whose every recorded answer is SEAL-4 can never bind the minimum (p.9 — *"it must be understood that the criterion has no impact on the SEAL calculation"*), and the Overall SEAL, not the Sovereignty Score, is the framework's actual rejection gate (p.10 — *"the prevalence of the SEAL criterion over the Sovereignty Score... Sovereignty score is used to compare the offers that have reached the minimum required SEAL"*). The Commission's own SEAL-4 attainability caveat (p.13, "Lessons learnt", published 1 June 2026) is carried attributed and dated, framed as a limitation it proposes to revisit rather than a permanent property of SEAL-4.

  `references/quality-checklist.md`'s `EUCSF` section now asserts the Overall SEAL is present, derived as a minimum with its governing criterion named, and that no averaging or modal language appears in the derivation.
- **`/arckit:eu-cloud-sovereignty` stated its Sovereignty Score formula without ever defining `Score(SOVn)` or `Max.Score(SOVn)`** (#782), so the model had to invent a scale each time and the result — published as a tender **award criterion** — could disagree across two runs over identical evidence.

  Both terms are now defined from the official Annex calculator, transcribed at `plugins/arckit-eu/data/csf-criteria-calculator-2026-06-01.json`: `Score(SOVn)` is the sum of the selected answers' point values per objective; `Max.Score(SOVn)` is a shared **nominal 1000** for every objective, not each objective's own computed maximum. Because the calculator rounds answer values to 2dp, the actual per-objective maxima are 1000.03 / 1002.00 / 1000.00 / 1002.00 / 1001.00 / 1000.00 / 1001.00 / 1000.00 — so a **maximal response scores 100.0756%, not 100%**. That overshoot is the framework's own documented behaviour and is reported faithfully rather than clamped.

  The command now also states explicitly that **SEAL is not an input to the Score and the Score does not determine SEAL** — both are independent readings of the same 48 answers, and Overall SEAL is the *minimum* SEAL across every answered criterion, not an average. The generated artefact carries a new **Appendix A** with per-criterion arithmetic for all 48 criteria, so the score is checkable without re-running the scorer. The Implementation guidance's narrative describes 43 questions; the published calculator scores 48 — both counts are recorded, with the discrepancy stated.

  **`arckit init` now scaffolds `.arckit/data/`**, without which the fix never reached the runtimes it was written for. The generated Codex, OpenCode and Copilot command bodies are rewritten to read `.arckit/data/csf-criteria-calculator-2026-06-01.json` and call it *"the ONLY source"* for `Score(SOVn)`, `Max.Score(SOVn)` and each criterion's SEAL, with *"never invent, estimate, or paraphrase these values"*. That path was never created: `get_data_paths()` builds an explicit per-directory key list and `data` had no entry, so the model was pointed at a missing file and fell back to inventing the scale — #782 verbatim, on a CLI-scaffolded project. The plugin path was always fine.

  Copied unconditionally, next to `references`, rather than inside the Codex branch: all three CLI targets are rewritten to `.arckit/data/`, so gating it on one would have left `--ai opencode` and `--ai copilot` still broken. `"data"` is also added to `REQUIRED_ASSETS` in `hatch_build.py` so a hollow build cannot ship the extension without it — verified by removing the directory and confirming the check reports it.

  This is the fifth registry the change had to reach, after the three the original work found plus the `.gitignore` rule. Same signature as the others: `data/` reached every extension tree and every generated command, and every local check passed regardless.

  Two notes added to the catalogue itself, both about telling the Commission's gaps apart from ours. The two `label: null` answers on SOV-1 criterion 6 are the **workbook's** blank cells (rows 31 and 33), not a transcription loss. And `provenance.publicationDate` now records where the date came from — the Commission's download page — because neither artefact's own metadata states it and the two disagree (workbook `docProps` created 2026-05-28, guidance PDF `CreationDate` 2026-06-03), while the date is load-bearing: it names the file, chosen over the framework version because the two disagree on the question count.

  New: `plugins/arckit-claude/scripts/csf-score.mjs`, a pure-Node scorer implementing these definitions (Claude Code / Python-CLI targets only — Codex, Gemini, OpenCode, and Copilot ship the calculator data and command markdown but not the script, per the existing non-Claude script-degradation pattern; the artefact's per-criterion arithmetic requirement makes the assessment checkable either way). Guarded by `scripts/tests/test-csf-score.mjs`, wired into `lint-markdown.yml`.

## [6.10.0] — 2026-08-18

### Added

- **The doc-control guard rejects a classification ladder restated under the marker** (#746). `check-doc-control-resolution.py` check 2 asked whether the required comment was PRESENT, so anything added after it was invisible — which is how 34 templates came to carry a second ladder the router cannot see, 10 of them the wrong one. The new check 4 fails on a `| Classification | ... |` row inside the marker comment block and names the offending line. A note that adds something beyond the menu is not a row and is unaffected.

- **A guard that per-type quality-checklist checks match the artefact's own regime ladder** (#790, follow-up to #787). `scripts/check-quality-checklist-ladders.py` asserts that a section for a doc-type whose regime hard-routes — AT, AU, CA, FR, NL, UAE — never demands a classification from a different regime's ladder. That state is invisible at runtime: the artefact renders `Diffusion Restreinte` from `document-control-fr.md`, the check demands `OFFICIAL-SENSITIVE`, and a correctly classified artefact fails the check its own command gates on. Seven sections were in it until #788, every one from copying a UK section when adding an overlay type.

  Derived end to end from `config/doc-types.mjs` (`DOC_TYPES`, `REGIME_PARTIALS`, `UK_FALLBACK_BY_DESIGN`) and each partial's own `**Classification**` row, so a new regime extends the guard with no edit here. Enumerating the schemes by hand is the defect #788 fixed *in the checklist itself*, where a list of three had drifted from a registry of six, and a test asserts no ladder value is hardcoded in the guard.

  Anchored on the two assertion phrasings actually in use rather than scanning for ladder tokens. A bare token scan cannot work: `OFFICIAL` and `SECRET` sit on three ladders at once, and `Open`, `Shared`, `Secret` and `Confidential` are ordinary English — the #787 detection pass false-positived on FITAA's *"Open Items"*. The three fall-through regimes (UK, MOD, EU) are deliberately not policed, because they resolve through user config and can legitimately render a UAE or AT ladder. US was a fourth until #746 gave it a ladder of its own.

  Resolution is per plugin, matching `check-quality-checklist-refs.py`: `${CLAUDE_PLUGIN_ROOT}` has no cross-plugin fallback, so each overlay is checked against its own checklist and its own partials. Run against the tree as it stood before #788 it reports all seven, in each of the 16 copies; `tests/plugin/test_quality_checklist_ladders.py` reproduces that failure against the real registry, because a guard that cannot demonstrate a failure reads as coverage.

- **Two new `arckit-uk-gcloud` templates**: `gcloud-competitors-template.md` (`GCMP`) and `review-template.md` (`GCRV`), both with the marker, Revision History and External References. `arckit-uk-gcloud` is not in `PLUGIN_SOURCES`, so neither mirrors into `.arckit/templates/`.

- **A fourth check in `scripts/check-doc-control-resolution.py`**: a command declaring a `doc-type:` must reference a template file. The first three checks walk *templates* and ask who reads them, so a command with no template was invisible to them — which is why `GCMP` and `GCRV` needed a separate sweep rather than surfacing in the #760 pass. `doc-type: none` commands are out of scope. Both exemption lists (`NO_READER_KNOWN`, `NO_TEMPLATE_KNOWN`) are now empty, and a test asserts they stay that way.

- **`Unmet Must-Have Requirements`** in `gcloud-requirements-template.md`, plus the G-Cloud framework notes ported from the old inline skeleton. A per-service gap belongs in that service's block; a requirement *nothing* on the shortlist meets changes the procurement decision rather than the ranking, so it now has its own place and an explicit "write None rather than omitting" instruction.

- **`scripts/check-doc-control-resolution.py`** — the guard #760 asked for, wired into `lint-markdown.yml` beside `check-quality-checklist-refs.py`. It checks three things: every marker template has a reader (command *or* writer subagent) that references `_partials/RENDERING.md`; the marker comment is the current one-line form; and the converse, that a template hand-maintaining a Document Control block without the marker is declared deliberate with a reason.

  `arckit-uk-nhs`'s six DCB0129/DCB0160 safety-case templates are recorded in `INLINE_BY_DESIGN`: they follow the Marcus Baw `SAFETY.md` spec convention, whose Document ID is the literal `SAFETY.md` with no `ARC-` prefix, and converting them would break that convention on purpose. `apply_doc_control_marker.py` carries the same exemption, having converted all six by accident during this work. `uk-nhs-dtac-template.md` and `uk-mdr-classification-template.md` are explicitly **not** exempt.

  Three templates are recorded in `NO_READER_KNOWN` rather than fixed, and tracked on #792: `backlog-template.md`, `gcloud-clarify-template.md` and `gcloud-requirements-template.md` each name their owning command in their own header, and that command writes its artefact from a skeleton inlined in the command body instead — with no `## Document Control` and no `## Revision History` at all, which makes Common Checks 1, 4 and 6 unsatisfiable for `BKLG`, `GCLC` and `GCLD`. Against the Template-Driven Generation rule in `CLAUDE.md`, and a behaviour change rather than a wording one. The guard walks templates and asks who reads them, so a command writing a governed artefact with **no** template is invisible to it — `arckit-uk-gcloud`'s `gcloud-competitors` (`GCMP`) and `review` (`GCRV`) have the same defect and needed a separate sweep to find. Both noted on #792.

  15 tests in `tests/plugin/test_doc_control_resolution.py`, weighted toward the negative cases: the guard fails on an unresolved marker, an unread template, a stale comment, an undeclared inline table, a stale exemption, and on matching nothing at all.

### Changed

- **One convention for per-command classification instructions across the hard-routing regimes** (#799, split out of #790's blocker 1). Since #744 made Document Control routing regime-first, the AU, CA, FR and AT commands were still carrying instructions written when the per-command line was the only thing producing the right ladder. Four shapes were live at once, and that disagreement was what blocked extending #798's guard to command files: an anchored scan flags `OFFICIAL` in `at-bvergg.md` and has no way to tell it from the drift #788 fixed.

  The split turns on what each shape actually does. **`RENDERING.md` picks the ladder; the command picks the value on that ladder** — the partials ship a placeholder menu (`document-control-ca.md:6` is `[UNCLASSIFIED / Protected A / …]`), so something has to choose from it. Restating the menu is duplication; asserting a value is editorial judgement `RENDERING.md` cannot supply.

  - **AU (10 commands) and CA (12)** restated the menu — *"Use the Australian classification scheme (…) — replace the standard UK line in the header"* — and now defer in NL's words instead, naming the partial and the framework without repeating the values. The three carrying an extra editorial note (`au-soci-cirmp`, `ca-ocap`, `ca-soia`) keep it.
  - **FR (12) and AT (3)** assert a value with a reason — *"Diffusion Restreinte minimum (cartography reveals attack surface)"* — and are unchanged in substance.
  - **AT's five dual-notation sites** across `at-bvergg.md`, `at-dsgvo.md` and `at-barrierefreiheit.md` lost the vestigial UK token. Each already ended *"Emit the AT InfoSiG value"*, so `Classification: OFFICIAL — under the AT InfoSiG scheme use **Offen**` was carrying a UK value it then told the model to discard. It also gave `OFFICIAL` a second partner: `RENDERING.md` step 6 maps `OFFICIAL` → `Eingeschränkt`, `at-bvergg.md` paired it with `Offen`.
  - **15 `RENDERING.md` pointer sentences** (FR 12, AT 3) lost the ladder menu inlined in the parenthetical, which duplicated the Regime routing table. The sentence still names the doc-type, the regime and the partial.
  - **`fr-irn.md`** was the one FR command using a flat `**Classification**:` list item rather than the nested `- Classification:` shape the other 11 use, so one anchor now matches all 12.

  No behavioural change is intended for AU or CA: both regimes already hard-route, so the removed sentences did not affect what renders. Verified statically end to end for `/arckit:au-pia` (`AUPIA`) and `/arckit:ca-pia` (`PIA`) — doc-type declared, template referenced, marker present, `_partials/RENDERING.md` referenced, code listed in the Regime index, regime hard-routing to the right partial, and that partial carrying the right ladder. **`arckit-at` is now internally consistent too**: `at-nisg.md` already deferred and the other three no longer contradict it.

### Fixed

- **Citation instructions now resolve to tables that exist** (#783). 40 templates across ten plugins told the model to populate an `## External References` section whose tables the template did not ship. `references/citation-instructions.md` is explicit that it does not create that section — *"The template ships with these tables already; the rules below describe how to fill them"* — so where the tables were absent the instruction resolved to nothing. Nothing errored and nothing was logged; the artefact was simply written with no citation trail, and a reader had no way to check a generated claim against its source.

  `plugins/arckit-nl/commands/nl-cloud.md` was the sharpest case: it *mandated* that the Herziening rijksbreed cloudbeleid 2026 and VIRBI 2025 appear in a Document Register `nl-cloud-template.md` did not have. No `_partials/` file supplies the section either, so nothing rescued it at render time.

  It matters most where it was worst. `arckit-uk-finance` and `arckit-uk-gcloud` accounted for the largest share, and both write artefacts whose value is auditability — safeguarding reconciliations, CTP dependency registers, SCA-RTS exemption matrices, G-Cloud service definitions and supplier declarations. Those are read by a regulator or a buyer, and the citation trail is the part that makes a generated claim checkable.

  The defect came in four shapes, not one, and the issue's reproduction (a substring test for `External References`) saw only the first:

  - **23 templates had no section at all** and gained the canonical block. The four `nl-*` registers are seeded with the sources their command mandates, taking URLs from each command's own authoritative-sources table; `nl-bio` keeps a placeholder because BIO2 has no stable published URL and inventing one would be worse than the gap.
  - **Six carried the heading and one flat source table** with entirely different columns (`au-aescsf`, `au-energy-compliance`, `au-ot-security`, `au-soci-cirmp`, `uk-mdr-classification`, `uk-nhs-dtac`). The existing table is preserved under `### Authoritative Sources` and the three canonical tables follow it.
  - **`au-ism-controls` and `au-pspf` had `## External References` with an empty body.** Their registers sat under the *following* `## ArcKit Evidence Integration` heading, so the section the instruction named was literally empty. Reordered so the registers sit under External References, with the missing tables added.
  - **Four had the section as a `###` stub nested inside Traceability** (`application-inventory`, `architecture-change`, `gap-analysis`, `agent-maturity`), holding a one-row placeholder rather than a register. Promoted to a top-level numbered section carrying the canonical tables.

  Two things deliberately not changed. The **four `uk-fs-*` fragment templates** the issue listed are not artefacts: `uk-fs-sca-rts-exemption-matrix-template.md` and its three siblings define the shape of one block inlined into a parent, they carry no Document Control, and the parent now carries the citation trail — giving each fragment its own register would emit duplicate tables inside a single artefact. And **column names are untouched**: several plugins carry the three tables with locally-divergent columns (`Source` for `Source Location`, four-column registers throughout `arckit-ca`), and normalising them is a separate change from making the section exist.

  The eight `arckit-uk-gcloud` templates are plugin-copy-only. That plugin is deliberately absent from `PLUGIN_SOURCES` in `tests/plugin/test_template_consistency.py` and ships its own proprietary `LICENSE`, so mirroring them into `.arckit/templates/` would push proprietary content into MIT-licensed CLI package data. The other 32 are mirrored as usual.

  `au-aescsf` and `au-energy-compliance` also had a second `## Document Register` — a metadata table listing Document Type and Template Origin, unrelated to citations. Renamed `## Document Metadata` so the instruction names one thing.

- **New CI guard: `scripts/check-citation-section-refs.py`** (#783), run by `lint-markdown.yml` alongside `check-quality-checklist-refs.py`, which exists for the same defect class: an instruction that points at a section that is not there. For every command **or agent** referencing `references/citation-instructions.md`, every `*-template.md` it names under its own `templates/` directory must carry all three `###` sub-headings.

  Sub-headings, not the `## External References` heading. A presence-only check would have passed 16 of the 40 broken pairs on day one and frozen that drift in as compliant — the same lesson as #792, where a marker guard that only checked presence could not see what the marker said. Scanning agents as well as commands matters because the writer subagents, not the commands, hold the template reference for several research artefacts.

  Resolution is per plugin, matching `${CLAUDE_PLUGIN_ROOT}`. Templates with no Document Control block are skipped as inlined fragments, and `plugins/arckit-claude/plugins/**` is skipped as the generated publish-layout mirror, in line with the four sibling guards. No exemption list.

- **The USA Federal regime renders a US classification ladder** (#746, follow-up to #744). `REGIME_PARTIALS.US` pointed at `document-control-uk.md` and `US` sat in `UK_FALLBACK_BY_DESIGN`, so all 10 USA Federal Civilian doc-types — the FedRAMP SSP and RAR, FISMA / NIST 800-53, CISA Zero Trust, ICAM, the NIST AI RMF, the M-24-10 AI impact assessment, the E-Gov §208 PIA and the EO 14028 SBOM attestation — put `[PUBLIC / OFFICIAL / OFFICIAL-SENSITIVE / SECRET]` in the Document Control header of a US federal artefact. Six of the ten are HIGH severity.

  `document-control-us.md` now ships and US hard-routes. The ladder is `UNCLASSIFIED / CUI / CONFIDENTIAL / SECRET / TOP SECRET`, taken from the primary instruments rather than from memory: **EO 13526 §1.2** for the three classified tiers, which states that no other terms identify US classified information, and **32 CFR 2002.20** for CUI. #746 deferred rather than guessed because nothing in the repository stated a ladder, and the judgement it was waiting on is now recorded as step 7 of `RENDERING.md`: **CUI is a control marking, not a classification level**, so category and limited-dissemination markings (`CUI//SP-PRIV`, `CUI//NOFORN`) belong in `Distribution`; and a FIPS 199 impact level never belongs in the field at all, being a different axis that categorises the system rather than marking the document — the `FIPS199` artefact deriving it is itself commonly marked `CUI`.

  Two things the issue did not name had to move with it, or the new partial would have been contradicted or unreachable:

  - **All 10 `us-*` templates mandated the UK ladder** under the marker — `<!-- Classification line MUST be: -->` followed by the UK row. A `MUST` in the template outranks the router at render time, so it would have overridden `document-control-us.md`, and it already overrode the user-config chain the deferral was meant to preserve: a UAE- or AT-configured entity running a `us-*` command was told to emit the UK line regardless. 34 templates across US, CA, AU and AU-energy carried a restatement of this shape and all 34 lose the row; the notes that say something the menu does not (`au-soci-cirmp`, `ca-ocap`, `ca-soia`) stay.
  - **No `us-*` command resolved the marker.** All 10 listed `_partials/RENDERING.md` among their prerequisites, which is enough to satisfy reader-matching in `check-doc-control-resolution.py`, but none instructed the model to resolve it — the only overlay of nine missing that step (AT 4/4, AU 10/10, CA 12/12, EU 8/8, FR 12/12, NL 4/4, UAE 12/12, **US 0/10**). Each now carries it in the form #799 settled for a hard-routing regime.

  `docs/guides/us-federal-overlay.md` recorded *"CUI / Confidential / Secret / Top Secret marking is not covered in v1"* as a known limitation. That is now scoped to what the overlay genuinely does not do — CUI categorisation and classified-system architecture, which stay with the future `arckit-us-dod` overlay — rather than to how the artefacts mark themselves.

- **Five commands wrote a governed `ARC-*` artefact with no Document Control block and no Revision History** (#792). Each built its document from a skeleton inlined in the command body rather than from a template, against the Template-Driven Generation rule in `CLAUDE.md`. All five now read their template and resolve the `<!-- DOC-CONTROL-HEADER -->` marker.

  Three had a template that named its own command in its header and was never read — `/arckit:backlog` (`BKLG`), `/arckit:gcloud-clarify` (`GCLC`) and `/arckit:gcloud-search` (`GCLD`). Two had **no template at all**: `arckit-uk-gcloud`'s `/arckit:gcloud-competitors` (`GCMP`) and `/arckit:review` (`GCRV`), whose command bodies said *"there is no separate template for this doc-type; structure the report inline"*. Both now ship one.

  This was **fully-wired coverage aimed at impossible documents**, not a coverage gap. All five codes already had a `### <CODE>` section in `references/quality-checklist.md`, and all five commands instructed the model to verify the Common Checks — of which 1 (*Document Control complete: all 14 fields*), 4 (*Classification set*) and 6 (*Revision History present*) cannot be satisfied by a document with no Document Control block. Two commands went further and carried a **CRITICAL - Auto-Populate Document Control Fields** block for a header they never emitted.

  `GCMP` and `GCRV` are registered `regime: 'UK'` and listed in `RENDERING.md`'s regime index, so the index had been claiming routing coverage for two doc-types whose artefacts structurally could not hold a Classification field.

  Citation traceability was broken in the same way for the three core commands: `## External References` was in all three templates and none of the three skeletons, while `/arckit:backlog` instructed the model to *"populate the 'External References' section in the template"* — a section its own output never contained.

- **`Review Date` corrected to `Next Review Date` in 33 commands and agents.** The Document Control Standard has no `Review Date` field; the calculated-fields instruction had been naming one for the whole 14-field block, which is the same 13-vs-14 drift the six worked examples carried before #791.

- **`<!-- DOC-CONTROL-HEADER -->` templates now have a command that actually resolves them** (#760). `templates/_partials/RENDERING.md` states the rule normatively — *the command that reads the template MUST resolve the marker* — and nothing enforced it. **91 template/command pairs did not**, so those artefacts rendered a literal HTML comment and no Document Control block at all, which is strictly worse than the short hand-maintained table the marker replaced.

  The sharpest case was **France**. `FR` hard-routes and `document-control-fr.md` shipped in #752, but **0 of 12 `fr-*` commands read `RENDERING.md`**, so the French ladder was unreachable from the commands it was added for and `/arckit:fr-anssi` rendered a UK ladder for a hard-routed French artefact. **Austria** was 1 of 4, the three older commands predating `at-barrierefreiheit` (#773). Both regimes are now 100%.

  Resolution was added to 74 commands and 6 agents in total. The **writer subagents** matter most: `arckit-tenders-writer`, `arckit-competitors-writer`, `arckit-datascout-writer`, `arckit-gov-reuse-writer` and `arckit-grants-writer` are the tier that holds the `Write` call, and **0 of 20 agents referenced `RENDERING.md`** before this. Their instruction covers spawned per-item profiles and tech-notes too, not just the main artefact.

- **The marker comment contradicted the file it pointed at, on 121 of 168 templates.** It restated the routing rule as *"resolved to `document-control-uk.md` or `document-control-uae.md` based on plugin userConfig"* — true before #744 made routing regime-first, and naming two partials when there are now seven. `apply_doc_control_marker.py`'s `MARKER` constant was never updated, so the conversion in #761 wrote the stale wording into all 16 templates it converted. The comment now defers instead of paraphrasing (`<!-- Resolved at command-execution time per _partials/RENDERING.md. -->`), which is what stops it drifting again, and the script normalises existing markers rather than only converting new ones.

- **The pre-#744 classification fallback was still live in 47 commands and 9 agents.** They instructed the model to substitute `[CLASSIFICATION]` from `${user_config.default_classification}` — the operator-driven path #744 replaced with regime routing — against a placeholder that survives in **exactly 1 of 168 templates** (the MARP footer in `presentation-template.md`). All 56 now defer to the resolved header. This was also the stated reason #761 deferred the guard, on the understanding that core resolved the marker by a second legitimate mechanism; it did not.

- **Six core commands shipped a worked example that contradicted the partial.** `adr`, `requirements`, `secure`, `sow`, `tcop` and `traceability` each carried an "Example Fully Populated Document Control Section" — a **13-field** table using `Review Date` instead of `Next Review Date` and omitting `Review Cycle`. Being a concrete example, it outranked the 14-field partial for the model copying it. Replaced with the marker.

- **`/arckit:template-builder` was a factory for the defect.** Every template it generated carried a hand-written 14-row Document Control table with a hardcoded UK ladder, so each user-built template was born outside regime routing. It now emits the marker.

## [6.9.0] — 2026-08-13

### Added

- **`/arckit:at-barrierefreiheit` — Austrian digital accessibility, across both of Austria's transposition tracks** (#710, requested by @gtonic). The Austrian overlay covered data protection, NIS2 and procurement but had no accessibility command, which became a live gap when the **BaFG** (*Bundesgesetz über Barrierefreiheitsanforderungen für Produkte und Dienstleistungen*, BGBl. I Nr. 76/2023) became applicable on **28 June 2025** as Austria's transposition of the European Accessibility Act.

  Austria transposed the EU accessibility regime along two separate tracks, and which one applies is a question about the **entity**, not the technology. The **BaFG** binds economic actors — manufacturers, importers, distributors, service providers. The **WZG** (*Web-Zugänglichkeits-Gesetz*, BGBl. I Nr. 59/2019, transposing Directive (EU) 2016/2102) binds federal public bodies for their websites and apps. A federal body running an in-scope e-commerce or banking service is subject to both. The command therefore leads with an applicability determination that decides each track independently and supports "both", then writes one artefact in which non-applicable sections are marked N/A with the reason rather than omitted.

  A single neutrally-named doc-type, **`ATBFR`** — Austrian Accessibility Assessment (BaFG / WZG) — carries both tracks. Naming it `BAFG` would have filed a public body's WZG assessment under a private-sector act's name; splitting it into `BAFG` and `WZG` would have needed the first `doc-type: [A, B]` list in the tree and duplicated the EN 301 549 mapping, which is the substantive half of the document and identical across both.

  Four traps are handled in the command rather than left to the model. The **microenterprise exemption covers services only** — a nine-person importer of self-service terminals is fully in scope, and this is the most common misreading of the act. **An exemption without evidence is a gap**, because the Sozialministeriumservice can require the headcount and financial figures on request. **The federal WZG does not reach Land or municipal bodies**, which are routed to their Landesgesetz. And **the WZG has no fine regime**, so the BaFG's EUR 80,000 ceiling must not be carried into a public-sector assessment; the two exposures are stated separately, SMS against FFG.

  Conformance is assessed against **EN 301 549 v3.2.1, giving WCAG 2.1 AA**, matching the position `/arckit:at-bvergg` now takes after #769. WCAG 2.2 AA arrives with v4.1.1, expected to be OJ-cited around October 2026, and appears only as an explicit forward-looking decision.

  Ships with the template (plugin plus CLI mirror), `docs/guides/at-barrierefreiheit.md`, and an `ATBFR` quality-checklist section. BaFG paragraph references (§ 3 Z 19, § 6, § 21, § 36) are drawn from secondary sources and carry `[NEEDS VERIFICATION]` markers: RIS returned 503 on every attempt across three weeks of authoring.

- **The Document Control classification ladder now follows the artefact's jurisdiction, not the person running the command.** A Canadian Privacy Impact Assessment carried the UK `PUBLIC / OFFICIAL / OFFICIAL-SENSITIVE / SECRET` ladder unless the operator happened to have configured a matching `classification_scheme`, which is the wrong dependency: the ladder is a property of the artefact and the regime it is written under, not of the workstation it was generated on. Each doc-type's existing `regime:` tag now selects the partial, via a new `REGIME_PARTIALS` map in `config/doc-types.mjs`, and regime beats user config — a `PIA` renders the Canadian ladder whoever runs it.

  Three new partials ship with it: `document-control-ca.md` (UNCLASSIFIED / Protected A–C / CONFIDENTIAL / SECRET / TOP SECRET), `document-control-au.md` (UNOFFICIAL / OFFICIAL / OFFICIAL:Sensitive / PROTECTED / SECRET) and `document-control-nl.md`, which carries the VIRBI 2025 ladder ahead of the `NL` regime itself so that #739 is a registration change rather than a wording exercise. The Canadian and Australian overlays previously reached the right ladder only through a per-command instruction repeated in every `ca-*` and `au-*` command body; that inline override remains and now agrees with the routing rather than substituting for it.

  **`UK`, `MOD`, `EU` and `US` deliberately do not hard-route.** They are registered in an explicit `UK_FALLBACK_BY_DESIGN` set and fall through to the existing user-config chain exactly as before, so the 41 doc-types tagged with those regimes render identically to previous releases and a UAE- or Austrian-configured entity running `/arckit:dpia` keeps its own ladder. For `US` this is a deferral rather than a decision: it has no authoritative ladder wording anywhere in this repository, and a wrong ladder inside a Document Control header reads more authoritative than a fallback does. It becomes a two-line change once a domain maintainer supplies the wording — see `FR`'s `document-control-fr.md` below for how that resolves in practice. `MOD` and `EU` are settled — MOD artefacts use the UK Government ladder, and the EU commands assess EU instruments from a member state's perspective, which EUCI does not govern.

  **`FR` hard-routes as of this release.** `document-control-fr.md` (Non protégé / Diffusion Restreinte / Secret / Très Secret — a single linear row, consistent with `AT`/`UAE`/`UK`; Diffusion Restreinte is a protection mention under II 901/SGDSN/ANSSI, not a classification rung under IGI 1300) now ships and `FR` is registered in `REGIME_PARTIALS`, so the 12 `FR`-regime doc-types render the French ladder regardless of the operator's `classification_scheme`. The 26 inline classification instructions repeated across 10 `fr-*` command bodies (`fr-anssi`, `fr-anssi-carto`, `fr-code-reuse`, `fr-dinum`, `fr-ebios`, `fr-irn`, `fr-marche-public`, `fr-pssi`, `fr-rgpd`, `fr-secnumcloud`) are remapped to match (`OFFICIAL-SENSITIVE` → `Diffusion Restreinte`, `PUBLIC`/`OFFICIAL` → `Non protégé`), following the same in-agreement-with-routing pattern as the `CA`/`AU` overrides above.

  `scripts/tests/test-regime-registration.mjs` enforces the routing rather than merely observing it: a regime outside the fallback set must name the partial derived from its own code, and a regime inside it must name the UK partial. Pointing `CA` at the Australian partial passed CI before this; it now fails with the regime named. The guard also holds `templates/_partials/RENDERING.md` to the registry, because that file — not `config/doc-types.mjs` — is what resolves the marker at runtime. Community overlay plugins ship `templates/_partials/` but no `config/` directory, so `RENDERING.md` is now self-contained: it carries the regime index and the routing table inline, and the resolution can be completed without opening another file. The CLI's `.arckit/templates/_partials/` mirror is compared by content in `tests/plugin/test_template_consistency.py`, after a basename-only comparison let it sit a whole feature behind.

  Both of those tables are asserted cell by cell, addressed by column name rather than by position: the partial each regime names, its classification ladder against the partial's own Classification row, its label against `REGIME_LABELS`, and its routing against `UK_FALLBACK_BY_DESIGN` in **both** tables, so the two cannot contradict each other. The ladder comparison is exact, with the one legitimate abbreviation registered in the guard (CA's `Protected A–C` stands for three spelled-out rungs); comparing only the first and last rung accepted a row that kept its ends while describing an entirely different scheme in between, and the middle rungs are the jurisdiction-distinguishing part. A missing column, a ragged row, a duplicated regime, or a regime the registry does not know is now reported by name instead of crashing the run or passing silently. `Lint Markdown` triggers on the scripts it executes, so neither a guard's own test nor `sync-shared-assets.py` can be edited without running the job that owns it.

- **Netherlands Public Sector Overlay (`arckit-nl`) — four commands, community-contributed.** The Netherlands had no overlay, and its central-government cloud rules changed substantially in 2025–2026 in ways that make generic EU guidance insufficient: the **Herziening rijksbreed cloudbeleid 2026** (Ministerie van Economische Zaken en Klimaat, 3 July 2026) replaced the 2022 policy, **VIRBI 2025** (BWBR0051482) came into force on 9 September 2025 and repealed VIRBI 2013 the same day, and the **Cyberbeveiligingswet** and **Wet weerbaarheid kritieke entiteiten** — the Dutch NIS2 and CER transpositions — came into force on 15 August 2026.

  `/arckit:nl-cloud` (**RBCLOUD**) assesses a cloud deployment against the Rijksbreed cloudbeleid clause by clause, including the determination of *materieel publiek cloudgebruik*, the mandatory risk analysis, notification to CISO Rijk, and the eligibility rules that prohibit public cloud for staatsgeheim-classified information and for Te Beschermen Belangen levels 1–3, and that permit email and workplace services only where three cumulative conditions are met.

  `/arckit:nl-tbb` (**TBB**) determines a Te Beschermen Belangen category by scoring Beschikbaarheid, Integriteit and Vertrouwelijkheid against the five kernbelangen, taking the highest of the three. It then derives an **indicative** VIRBI 2025 rubricering — recorded as a `voorstel` awaiting the departmental rubriceringsautoriteit, never as a determined classification, and never overriding a marking the information already carries. The asymmetry is stated prominently: information at Stg. GEHEIM implies TBB 2, but a TBB 2 process does not mean the information it holds is Stg. GEHEIM. Since the category can be driven by an availability or integrity score rather than a confidentiality one, treating the derived value as a determination would silently over-classify.

  `/arckit:nl-bio` (**BIO2**) assesses conformance against the Baseline Informatiebeveiliging Overheid 2, established by the OBDO on 23 September 2025 and built on NEN-EN-ISO/IEC 27001:2023 and 27002:2022. `/arckit:nl-exit` (**NLEXIT**) produces the exit plan that clause 3.2 makes mandatory for material cloud use, covering both a planned exit and a disruptive interruption, with annual review.

  Two deliberate omissions, both places where inventing content would have been worse than leaving a gap. Unlike France's SecNumCloud there is **no published Dutch qualification list**, so no commercial provider is named as compliant, and the overlay says so where a reader would otherwise expect one. And where the source text was not to hand — the remaining aspects of the clause 3.1 risk analysis, and the individual BIO2 overheidsmaatregelen — the commands instruct the assessor to consult the current text rather than shipping a plausible-looking list.

  Registering the first **NL** regime also required the two-part change `CONTRIBUTING.md` describes (four codes in `config/doc-types.mjs`, plus `NL` in `REGIMES` and `REGIME_LABELS`), a row per code in the `/arckit:pages` known-artifact-types table, and entries in `.claude-plugin/marketplace.json` and the `converter.py` plugin list so the overlay reaches the non-Claude targets. All seven repository check scripts pass.

- **`/arckit:eu-cloud-sovereignty` (`EUCSF`) — EU Cloud Sovereignty Framework assessment.** The Commission published the framework (v1.2.1, October 2025) to supplement security assurance with sovereignty-specific safeguards in cloud procurement, and it is beginning to be adopted as a national yardstick rather than only a Commission procurement tool — so an overlay command seemed more useful than leaving each contracting authority to encode it themselves.

  The command assesses a cloud service against the eight Sovereignty Objectives (SOV-1 Strategic through SOV-8 Environmental Sustainability) using the framework's own weights — 15/10/10/15/20/15/10/5, summing to 100 — and records a Sovereignty Effectiveness Assurance Level per objective from SEAL-0 (no sovereignty) to SEAL-4 (full digital sovereignty). It computes the weighted Sovereignty Score the framework defines as an award criterion, and checks each objective against the minimum SEAL required.

  Two points the command is deliberately loud about, because both are easy to get wrong. **Minimum SEAL levels come from the tender specification, not from the framework** — the framework supplies the scale, the contracting authority supplies the floor. And **a supplier's self-declared SEAL is an unverified claim until the assessor records evidence**, so the template carries an evidence column per objective drawn from the framework's own contributing factors, which are observable things: who holds decisive authority over the service, which legal system governs the contract, whether the customer alone holds cryptographic access, where support staff sit and under whose jurisdiction, the provenance of hardware, firmware and software, and whether APIs and licences actually permit exit. The command records an assessment; it does not certify. No commercial provider is named as sovereign or as achieving any SEAL level, and the command says explicitly that no published EU list of assessed providers exists.

  Includes a member-state adoption section, with the Netherlands as the worked example: the Dutch *Notitie: Verkenning Overheidsbrede Soevereine Clouddiensten* (NDS Cloudprogramma, 11 June 2026) adopts the framework as its measure of sovereignty, publishes an official Dutch rendering of the SEAL levels, sets SEAL4 as the target for a government-wide sovereign cloud service, and — the part worth borrowing — applies SEAL on the **demand** side, so a workplace requiring SEAL3 requires a service achieving at least SEAL3.

### Fixed

- **The IGI 1300 citation in `fr-dr` was stale.** It read "Confidentiel Défense and above" as the boundary above Diffusion Restreinte, describing the pre-2021 three-tier scheme (Confidentiel/Secret/Très Secret Défense). The 2021 IGI 1300 reform collapsed that into two tiers (Secret / Très Secret), so the wording now reads "Secret or Très Secret" everywhere it appears: `plugins/arckit-fr/commands/fr-dr.md`, `plugins/arckit-fr/templates/fr-dr-template.md` and its `.arckit/templates/` CLI-package-data copy (overlay templates are dual-located and neither sync script compares that pair by content), `README.md`, and `docs/guides/fr-dr.md` (prose plus its DR-vs-classified table, now two rows instead of three).

- **A follow-up audit of the whole `arckit-fr` overlay** (triggered by the fix above, going beyond the review that scoped it) found nine more issues, verified live against ANSSI/CNIL/Légifrance rather than from memory:
  - `fr-algorithme-public` used `Classification: PUBLIC` — not on the FR ladder — in the same way the `fr-dr` fix corrected 10 other commands; the reviewer's file list hadn't included it. Now `Non protégé`.
  - `.arckit/templates/fr-anssi-carto-template.md` (CLI copy) was a second instance of the exact dual-location drift the reviewer's blocker 2 found in `fr-dr-template.md`, on an unrelated file: it still used `INT-01`/`INT-xx` IDs, which `/arckit:traceability` and `/arckit:health` misread as unmet Integration Requirements — the plugin source had already been fixed to `ECX-NN` with an explanatory note, but no sync script compares this pair by content, so the CLI copy never caught up.
  - 5 of 12 `fr-*` commands (`fr-irn`, `fr-rgpd`, `fr-secnumcloud`, `fr-marche-public`, `fr-dinum`) never invoked their own per-type quality-checklist section despite one existing for each — they checked only **Common Checks**. All 12 now gate on their per-type section (`check-quality-checklist-refs.py`'s `arckit-fr` count moves from 7 to 12).
  - `fr-marche-public`'s procurement thresholds were two biennial cycles stale (`€215,000` / `€5.38M`, last correct for 2022–2023) — updated to the 2026–2027 EU thresholds in force since 1 January 2026 (`€216,000` / `€5,404,000`), with a note flagging the next revision (1 January 2028).
  - `fr-pssi` cited a non-existent circular ("n°5926/SG") for the PSSIE; the actual founding text is **Circulaire du Premier Ministre n°5725/SG du 17 juillet 2014** (confirmed on Légifrance).
  - `fr-dinum` and `fr-marche-public` cited **6264/SG** for the State cloud doctrine — that number belongs to a different circular (the open-source policy one, correctly cited elsewhere in `fr-code-reuse`). The cloud doctrine circular is **6282/SG du 5 juillet 2021**.
  - `fr-ebios` said the EBIOS Risk Manager guide was "updated 2023" — ANSSI's update was published 26 March **2024**. The ANSSI cloud security recommendations cited in `fr-anssi` carried the same one-cycle-behind pattern ("2021") against a 8 July **2024** update.
  - `fr-anssi`, `fr-pssi`, and `fr-secnumcloud` presented OIV/OSE as the sole current regulatory category; France's NIS2 transposition is moving former OIV/OSE entities into Entités Essentielles / Entités Importantes (EE/EI). A note now flags the terminology shift in all three (the exact transposition date wasn't confirmed against a primary source, so the note asks for verification rather than asserting a date).
  - **11 dead or redirected URLs** across the overlay, all following the same pattern — ANSSI restructured `cyber.gouv.fr/publications/*` and several other paths at some point after these citations were written, and nothing in this repo checks external link liveness. Every citation was individually re-verified live (not assumed) and repointed to its current location.

- **`/arckit:nl-tbb` no longer derives a VIRBI 2025 rubricering from the TBB category — the systematiek runs the other way** (#781). The command mapped the determined TBB category to a rubricering and recorded it as an *indicatieve rubricering (voorstel)*. Reading the primary source settles that this direction is not available: *Gereedschap: Te Beschermen Belangen (TBB) systematiek*, [v1.0, 6 June 2026](https://www.digitaleoverheid.nl/wp-content/uploads/sites/8/2026/05/Gereedschap-TBB-systematiek-PDF.pdf), publishes the relation as Tabel B in §3.1 and then forecloses one half of it in the sentence immediately beneath:

  > Let wel, wanneer een te beschermen belang ingedeeld is in categorie TBB 2, hoeft dit niet te betekenen dat het proces of informatiesysteem gegevens verwerkt of bevat op het niveau van STG GEHEIM. […] Andersom geldt dit echter wel. Indien een proces of informatiesysteem gegevens verwerkt of bevat op het niveau van STG GEHEIM, dan is automatisch sprake van indeling in categorie TBB 2.

  Three things in the source point the same way. §2.1 lists *"het rubriceringsniveau van de informatie of van het informatiesysteem"* first among the criteria the categorisation must take into account — the rubricering is an **input**, not an output. §2.1 also notes *"(Voor het VIRBI kijken we slechts/vooral naar Vertrouwelijkheid.)"*, while the category is set by the **highest** of the three BIV scores. And the document never uses *voorstel*, *indicatief* or *advies* of a rubricering anywhere; it describes the categorisation as a *"hulpmiddel voor prioritering bij de toewijzing van middelen"*.

  The practical failure was real rather than cosmetic: a process scoring Hoog on **Beschikbaarheid** alone reached TBB 2 and was then stamped **Stg. GEHEIM**, a confidentiality marking produced by an availability score, flowing into the Document Control Classification row. Labelling it a *voorstel* changed the noun, not the arrow.

  Step 7 is now inverted. It records the rubricering the information **already carries**, and applies the one direction the systematiek authorises as a **floor** on the category — Stg. GEHEIM ⇒ at least TBB 2, and so on. The floor never lowers a category; where both bounds exist, both are recorded with the one that applied identified. Where the information carries no marking, none is inferred: the artefact states "None recorded" and leaves the rubricering unstated. Tabel B survives in the artefact as cited reference with the source's caveat attached, never as a lookup that yields a marking.

  The TBB scale runs backwards to its numbering, and the floor rule is stated in those terms so it cannot be resolved arithmetically. **TBB 1 is the most sensitive category and TBB 4 the least**, so the final category is the *more sensitive* of the two bounds, which is the **lower-numbered** one. Left as "the category is at least TBB 3", a numeric reading is satisfied by TBB 4 and the floor never applies: BIV scoring yielding TBB 4 against information marked Stg. CONFIDENTIEEL would stay at TBB 4 and miss the clause 5.2 public-cloud prohibition that TBB 1–3 triggers. Step 6 now anchors the ordering, Step 7 resolves the bounds by sensitivity with a worked example, and the per-type quality check enforces it. Only the `Stg. GEHEIM → TBB 2` row is quoted outright in §3.1; the other three extend the same authorised direction across Tabel B's pairings, which the command now says rather than implies.

  Step 8's one-way warning now quotes the systematiek verbatim rather than resting on our own reasoning, and the sign-off line names the **beveiligingsautoriteit / BVA** — the role §1.5 actually names, appointed by the SG under the [Besluit BVA-stelsel Rijksdienst 2021](https://wetten.overheid.nl/BWBR0044617), noting that *"de exacte rolverdeling kan per departement verschillen"*. The command previously said *rubriceringsautoriteit*, which the systematiek does not use.

  The TBB systematiek also gains a citable URL in Key References, where it previously carried *"(not linked — verify current text before citing)"* — which is why the question could not be settled from the overlay itself. Four-category ladder and highest-of-three rule are confirmed verbatim and unchanged.

- **23 templates had drifted between the plugin tree and the `.arckit/templates/` CLI mirror, because the test guarding the two trees compared filenames and not contents** (#784). `test_plugin_and_cli_templates_are_in_sync` built two sets of `os.path.basename(p)` and asserted the symmetric difference was empty, so a template present in both trees passed however far the copies had diverged. `test_plugin_and_cli_partials_are_in_sync` already used `filecmp.cmp`, and its docstring records the same bug being fixed one scope down for `_partials/RENDERING.md`; the fix was applied to the partials and not to the templates beside them.

  This reaches users rather than being tidy-up. `.arckit/templates/` ships as CLI package data and is scaffolded by `arckit init`, and commands resolve the project-root `.arckit/templates/<name>` **before** falling back to `${CLAUDE_PLUGIN_ROOT}/templates/`. In a CLI-scaffolded project the drifted copy is the one that renders and the plugin copy is never read.

  Sixteen of the 23 still carried the frozen, fully-expanded Document Control table that `<!-- DOC-CONTROL-HEADER -->` replaced. With no marker there is nothing for `_partials/RENDERING.md` to resolve, so the regime routing added in #744 never fired for those templates at all, across `arckit-togaf-adm` (9), `arckit-uk-finance` (4) and `arckit-agent-architecture` (3). They also still used `{{DOCUMENT_ID}}` mustache placeholders against the tree's `[PLACEHOLDER]` convention.

  The remaining seven were content staleness, and the sharpest was `fr-anssi-carto-template.md`: the CLI copy still numbered interconnection rows `INT-01`, which collides with the `INT-\d{1,3}` Integration Requirement pattern reserved in `hooks/hook-utils.mjs`, so every row surfaced as a missed requirement in `/arckit:traceability` and `/arckit:health` scans. The plugin copy had already renamed these to `ECX-NN`. The NHS DCB0129/DCB0160 copies were missing the Data (Use and Access) Act 2025 amendment to the Health and Social Care Act 2012 Part 9 citation, plus a re-review-triggers section and an applicable-standards register.

  `test_plugin_and_cli_templates_have_identical_content` now compares contents with `filecmp.cmp`, matching the partials test. All 23 copies are resynced from the plugin tree, which stays the source of truth. Note there is still no sync script for this mirror: `sync-shared-assets.py` writes into plugin directories only, so the copy remains manual and is now merely guarded.

- **Every scripted project-creation path in the overlay commands called `create-project.sh` in a form it rejects** (#775, #777). 41 files across eight plugins, in two spellings, neither of which can produce a project:

  ```text
  create-project.sh --json <project-name>   # 32 files → [ERROR] Unknown option: <project-name>
  create-project.sh --json                  # 9 files  → [ERROR] Project name is required in JSON mode
  ```

  The script takes its name as `--name "NAME"`; it has no positional argument. The positional spelling was the large majority — the correct `--name` form appeared in only five files repo-wide, both in `arckit-uk-finance` and `arckit-uk-gcloud` — so it was what each new overlay was copied from.

  **Five of the nameless callers were worse than a failed call: they used a create-only script as a lookup.** `wardley.value-chain`, `wardley.doctrine` and the three NHS commands instructed the model to "run `create-project.sh --json` to get the current project path", then read `project_id` and `project_path` out of the response. There is no response — the call exits 1 — and neither key exists under any invocation, since the script emits `project_number` and `project_dir`. All five now resolve the project from the **ArcKit Project Context** the `arckit-context.mjs` hook already injects, which is what the other 49 core commands do, and fall back to creating one only when none exists.

  **The two `gov-*` agents had a second trap underneath the first.** Both state they work without a project context, and `create-project.sh` refuses in precisely that case: it requires `ARC-000-PRIN-*.md` and exits 1 without it, whatever `--name` says. They now pass `--force`, and are told to create the directory directly when `projects/` does not exist at all, since the script cannot resolve a repo root without it. This is the trap `repo-audit.md:103` already documented for the same script; the two agents predate that note.

  Because these are prompts rather than scripts, the failure degraded rather than stopped: the model got a usage dump, improvised a directory, and the command appeared to work. What it skipped is everything `create-project.sh` does beyond `mkdir` — the `external/README.md`, the `000-global/policies` and `000-global/external` scaffolding, and the project README carrying the correct `ARC-{NNN}-*` filename list. #762 is the standing evidence that a wrong project README is not something people notice.

  `scripts/check-create-project-invocations.py` is new and wired into `lint-markdown.yml`. It parses invocations out of code spans and fenced blocks only, leaving prose mentions alone, and rejects a positional argument, a missing `--name`, or a flag the script does not define. Against the pre-fix tree it reports all 42 occurrences; nothing before it would have noticed a command citing a flag that does not exist.

- **`create_project_dir` wrote a whole project tree into an existing directory rather than refusing it** (#765). `create-project.sh` only ever creates, and the directory it builds is named `{freshly-allocated-number}-{slug}`, so a target that already exists means the numbering is wrong — not that the user picked a taken name. Bare `mkdir -p` in bash and `exist_ok=True` in Python both succeeded in that case, and the caller went on to write a README and a full set of `ARC-{NNN}-*` paths over the top of an existing project, exiting 0. That is why #762 was silent: the octal bug allocated a used number and nothing downstream objected.

  The overwrite is worse than the duplicate directory the original report described. #762 happened to collide on a number while differing on the slug, so it produced a second `010-` directory alongside the first. When the slug matches too, the `cat > README.md` at `create-project.sh:229` replaces the existing project's README in place, and the run still reports `"success": true`. Both copies of the helper now refuse before anything is written.

  A guard in `common.sh` alone would not have been enough. Under `set -euo pipefail` a bare failing call kills the script at line 126, long before the JSON block at line 385, so a `--json` caller received exit 1 with **zero bytes on stdout** — no error object, nothing to parse. Roughly 59 command files are instructed to run this with `--json` and read stdout. The call is now wrapped in `if !`, which suspends errexit deliberately, and emits `{"error": ..., "success": false}` matching the shape already used for a missing project name. The Python entrypoint does the same.

  Applied to all four copies — both `common.sh`, both `common.py` — plus both `create-project` entrypoints. `check-common-parity.py` would not have caught a bash-only fix: it compares the root copy against the plugin copy *within* a language and says so in its own docstring, so a change landing in bash and missed in Python passes CI green. `tests/plugin/test_project_dir_collision.py` covers the cross-language contract: the guard refuses an existing target in all four copies, pre-existing content survives, a fresh target is still created in full, and end-to-end the entrypoints refuse a colliding number and report it as JSON. The refusal path is unreachable through correct numbering by construction, so the end-to-end tests inject a numbering fault the way #762 produced one.

  The guard is deliberately not wired to `--force`, which means "skip the principles prerequisite check". A numbering fault is never something to force past. Side effect worth recording: two agents concurrently deriving the same next number now fail loudly instead of silently sharing a directory.

- **The secret scanner's OIDC exemption only fired when the permission line was the last content in the input, so in the file scanner it never fired at all** (#737, reported by @johnfelipe). v6.8.0 exempted a value that is exactly `read`, `write`, `none`, `true`, `false` or `null` from the five reference-guarded key-value rules, so that `id-token: write` would stop being read as credential material. The exemption was anchored with `$`, but all nine rules are built with the `gi` flags and no `m`, so `$` matched end of *input* rather than end of line. The guard fired only when the permission line happened to be the final content in the string.

  Real input is almost never shaped that way. `secret-file-scanner.mjs` runs on whole file contents, where a `permissions:` block is followed by the `jobs:` it authorises, so the OIDC case the v6.8.0 entry was written for stayed blocked in that hook throughout, this repository's own release workflow included. `secret-detection.mjs` blocked any prompt or subagent report that quoted the line mid-paragraph, which is what halted a long `/arckit:repo-audit` run part-way through. Trailing spaces after the value defeated the guard as well.

  Both copies now spell end of line out as `[^\S\r\n]*(?:\r?\n|$)` instead of relying on `$`, which fixes it in one place per file rather than adding `m` to nine regex constructors. Literal credentials, provider token formats, and values that merely begin with a level word such as `token: writeKeyABC123` are still blocked, in the middle of a file as well as at the end.

  Six regression tests in `tests/plugin/scanner-reference-guard.test.mjs` cover the multi-line and trailing-whitespace cases against both hooks. Every capability vector in that suite had been a single line with nothing following it, which is exactly why `$` looked correct when the guard shipped. The parity test now compares the `REF` and `LEVEL` guard constants as well as the pattern block, because the block interpolates them and this bug lived in a line the old comparison never read.

- **`/arckit:at-bvergg` told Austrian buyers to write WCAG 2.2 AA into the accessibility clause, which is a UK position rather than an EU one** (#769). §107 BVergG invokes EN 301 549, and the version that matters is the one cited in the *Official Journal*, because that citation is what carries the presumption of conformity. That is **v3.2.1** (published March 2021, harmonised August 2021), which normatively references **WCAG 2.1 AA**. The command body and the BVergG template both named 2.2 AA flatly, so every generated Austrian tender pack overstated the legal floor without saying it was doing so.

  This is #542 landing one jurisdiction too far. That change moved the UK baseline to 2.2 AA correctly — SI 2022/1097 replaced the fixed WCAG reference with a rolling one, and GDS has monitored against 2.2 since October 2024 — and it deliberately left the overlays alone, recording that `fr-dinum` and `ca-gc-digital-standards` "correctly remain on 2.1". The Austrian overlay did not exist yet, so it was never in that scope and picked up 2.2 independently. It now matches France rather than the UK.

  The forward-looking half is kept rather than dropped: draft v4.1.0 went out for public review in November 2025 and final v4.1.1, expected to carry WCAG 2.2 AA, is anticipated to be OJ-cited around October 2026. The command, template and guide all say 2.2 AA may be specified where a contract runs past that citation, provided it is stated as a deliberate decision instead of copied in as the default. The date carries a `[NEEDS VERIFICATION]` marker. A new `BVERGG` quality-checklist item holds the distinction, and `docs/guides/at-bvergg.md` gains a Key Note explaining why the UK position does not transfer.

- **Every public-facing description of `/arckit:at-nisg` still named the superseded law and the wrong reporting authority** (#770). #707 rewrote the command and its template from the mistaken "NISG 2024 / 2018-amendment" framing to the enacted standalone **NISG 2026** (BGBl. I Nr. 94/2025, in force 1 October 2026), but the correction stopped at the plugin. Five surfaces a prospective user reads *before* installing anything were left behind: `README.md` in both the community-overlay warning block and the command bullet, and three pages of the published site (`docs/commands.html`, `docs/guides.html`, `docs/contributors.html`).

  Two errors, not one. The year was the visible half. The second was the authority: the README bullet and the contributors credit both headlined "GovCERT reporting", and the site pages said "BMI reporting timelines" and "BKA / BMI reporting", all of which describe the NISG 2018 regime. Under the enacted NISG 2026 the competent authority is the new **Bundesamt für Cybersicherheit** (§3a) and significant incidents go to the **responsible CSIRT** (§34 Abs. 1, CSIRTs per §8) via the NIS2-Meldeplattform, with CERT.at as national CSIRT and GovCERT only as the public-administration sectoral CSIRT. For anything outside public administration the old wording named a body that does not receive the report.

  The `NISG 2024` string survived a targeted grep at the time because two of the five surfaces never carried the year, only the stale authority. Historical records are deliberately untouched: both `CHANGELOG.md` copies and `docs/articles/2026-04-20-v480-austrian-overlay.md` describe the position as it stood and are left as written. Documentation only, no command, template or converter output changes.

- **`README.md` still called the Austrian overlay an unmaintained seed contribution.** Three passages described the AT commands as "a seed contribution inviting an Austrian domain maintainer", "pending a domain maintainer", and carrying markers "reflecting their seed status", with citations expected to be tightened by "a future domain maintainer". @gtonic took on that role and has since run a full legal-accuracy pass across all three commands (#707), which is already recorded in `.github/CODEOWNERS` and on `docs/contributors.html`. The README was the last surface still saying otherwise, and it is the first one a prospective user reads.

  The `[NEEDS VERIFICATION]` note is kept but re-grounded. The markers are still there, twenty of them, and they now flag genuinely open points rather than unreviewed text: implementing ordinances not yet issued under the NISG 2026, Länder scope and opt-in, current guidance versions, and recent DSB case law.

- **`create-project.sh` handed back a project number that already existed, once a repo passed seven projects** (#762, reported by @chrismckelt). `get_next_project_number` in both `common.sh` copies compared the zero-padded directory prefix inside an arithmetic context, where bash reads a leading `0` as octal. `008` and `009` are invalid octal, so the comparison errored and was skipped; `010` and `011` were silently read as decimal 8 and 9. `max_num` never reached the true maximum. With `001`–`011` present the function returned `010`, and `create_project_dir`'s bare `mkdir -p` landed a second `010-` project on top of the existing one, with a README and a full set of `ARC-010-*` artefact paths under the wrong project ID.

  Nothing surfaced the failure. The failing `((...))` sits in an `if` condition, where `errexit` is suspended, so the script printed two stderr lines, reported `"success": true` and exited 0. `set -euo pipefail` was already in place; this is the second distinct way this same function has failed quietly under it, after the `find` interaction noted at `create-project.sh:70`.

  Both arithmetic sites now force base 10. The bug reached users through the default path: 48 commands invoke `scripts/bash/create-project.sh`, and all six extensions that ship bash scripts carried the same copy. The Python implementation in `scripts/python/common.py` was always correct, so the two script sets disagreed on any repo past seven projects.

  `tests/plugin/test_project_numbering.py` covers allocation across both copies for seven through twelve projects, asserts the allocation is silent, holds the bash and Python implementations to the same answer, and reproduces the original collision end-to-end. Seven is included deliberately: it is the last count the octal arithmetic got right, so a future rewrite cannot fix the tail by breaking the head.

- **`slugify` deleted accented characters from project directory names for every plugin user, and had done since March** (#766). `slugify` is implemented four times: bash and Python, each in a root copy and a plugin copy. Commit `f8544b4a` (#204, "preserve accented characters in slugify") landed in `scripts/bash/common.sh` only. The other three kept the original `[^a-z0-9]` class, so a project named `Café Modernisation` became `caf-modernisation`, with the character dropped mid-word. Marketplace users never touch `scripts/bash/`, so the single copy that carried the fix was the one they never ran.

  #204's approach would not have held anyway. `[:alnum:]` follows `LC_CTYPE`, so the root copy returned `cafe-zurich-ecole` under a UTF-8 locale and `caf-z-rich-cole` under `LC_ALL=C`: the same project name produced a different directory depending on the caller's environment.

  All four copies now transliterate to ASCII, so `Café Zürich ÉCOLE` becomes `cafe-zurich-ecole` in every locale and in both languages. The table covers Latin-1 Supplement plus the Latin Extended-A characters used across European official languages, and drops anything outside it consistently. Transliteration was chosen over preserving the accent because these names become filesystem paths, git entries and published URLs, and because macOS stores accents decomposed (NFD) where Linux composes them (NFC), so a literal accented directory name can mismatch across a clone. The bash implementation pins `LC_ALL=C` for the byte-oriented steps and spells out its character classes rather than using `\+` or `\|`, which are GNU extensions absent from BSD sed.

  `tests/plugin/test_slugify.py` holds all four copies to the same corpus, asserts the bash output is identical under `LC_ALL=C` and `C.UTF-8`, and asserts no copy can emit non-ASCII. The corpus includes the Turkish dotted capital `İ` deliberately: `str.lower()` maps it to `i` plus a combining dot, so Python lowercasing had to be restricted to A-Z to stay equal to bash.

- **`scripts/check-common-parity.py` now holds both copies of `common.sh` and `common.py` in step**, so the drift above cannot recur silently (#766). The byte-identity assert used for the two `create-project.sh` copies could not work here, because one difference is deliberate: `find_repo_root` keys on `.arckit/` in the root copy and on `projects/` in the plugin copy, since a marketplace user has `projects/` but never runs `arckit init`. A whole-file diff would report that forever, and a guard that is always red teaches people to ignore it.

  The guard compares definition by definition instead. Functions are keyed by name rather than position, because `get_templates_dir` sits at a different offset in each bash copy and that is cosmetic. Each function carries the comment block immediately above it, since #204 changed `slugify`'s comment as well as its body. Everything outside a definition is compared as one unit. Declared divergences carry their reason in the script, and **an allowlist entry that no longer describes a real difference is itself a failure**, so the allowlist cannot quietly grow into a list of things nobody checks. The bash parser splits on `name() {`; the Python side uses `ast` and covers module-level constants and the module docstring as well as functions.

  Run against `main` as it stood before this release, the guard reports the `slugify` drift. It also reports **nothing** for the `common.py` pair, which is the honest limit of what it can do: both Python copies were equally stale, so they agreed with each other while disagreeing with the fixed bash copy. This guard checks root against plugin, not bash against Python. Cross-language agreement is held separately by `tests/plugin/test_slugify.py` and `tests/plugin/test_project_numbering.py`, and a new function shared by both languages needs a test of that kind.

  `tests/plugin/test_common_parity.py` exercises the guard against synthetic pairs rather than only the real files, because a guard that cannot fail is decoration: it proves the guard catches a drifted body, a drifted comment, a function present in only one copy, and drift outside any function, while accepting a declared divergence and a pure ordering difference. The deliberate `find_repo_root` divergence is now also commented in both bash copies, which previously stated it only in the Python docstrings.

- **Fifteen doc-types told the model to verify quality checks that did not exist, and it invented them instead.** Every command ends by instructing the model to read `references/quality-checklist.md` and verify "all **Common Checks** plus the **`<CODE>`** per-type checks". For nine `arckit-togaf-adm` codes (`ADMP` `BPCM` `APP` `APPR` `GAPA` `TRANS` `BORD` `ACHG` `REPO`) and six `arckit-agent-architecture` codes (`AAGI` `AAGR` `AASE` `AAIN` `AAOV` `AAMT`) the file had no such section. Nothing errored and nothing was logged — the model simply reached a heading that was not there and supplied its own criteria for the artefact it was about to write. Both overlays landed on 2026-06-30 and had shipped this way since (#749, PR #750). The canonical file goes from 75 sections to 90.

  The content is derived, not invented, but **not from the source #748 assumes.** That issue proposes deriving per-type checks from each command's `## Success Criteria` section; only 30 of 180 commands have one, and coverage falls almost exactly on the regimes whose checklist sections already exist (`arckit-eu` 7/7, `arckit-fr` 12/12, `arckit-at` 3/3, against 0/9 and 0/6 for the two overlays fixed here). These sections come instead from each command's `## Instructions` and its template, which is where the checkable detail actually lives: ID schemes (`APP-xxx`, `WP-xxx`, `AGT-xxx`, `CNT-xxx`), decision enums (`KEEP / MERGE / REPLACE / RETIRE`, the three oversight tiers), and the derived-value rules the templates define. That last group carries most of the weight — the checks assert that a derived value **agrees with its inputs** rather than merely being present, so gap severity must match what the Size × Urgency matrix produces and rationalisation summary counts must reconcile with the per-application decisions.

- **`scripts/check-quality-checklist-refs.py` now asserts that every per-type reference resolves** (PR #751), so this cannot recur silently. The invariant is keyed on what files emit, not on the doc-type registry: if a command or agent emits `**<CODE>** per-type checks`, a `### <CODE>` section must exist in the checklist that file will actually read. Resolution is **per plugin** — `${CLAUDE_PLUGIN_ROOT}` has no cross-plugin fallback, so checking against the core copy would pass a plugin carrying no checklist at all, which `arckit-fde` does today and would fail open on the moment it gained a governance command. It covers agents as well as commands (8 agent files emit these references; a `commands/`-only scan misses them) and fails when it matches nothing at all, so a tree-wide rewording cannot quietly turn it into decoration.

  The obvious invariant would not have worked. Asserting that every regime-carrying doc-type has a section — #748's suggestion — is wrong in both directions: it misses all fifteen fixed here, because neither plugin's codes carry a `regime`, and it false-positives on `WVCH` and `MMOD`, which ask for Common Checks only by design, and on `WGAM`/`WCLM`, which point at the shared `WARD` section deliberately. The same `regime` filter is why the fifteen went unreported for two months.

  **This does not close #748.** Sixty-one doc-types across the UK, UAE, CA, AU and US regimes still have no per-type section, and their commands reference the checklist in no phrasing at all — so they skip the ten Common Checks too, and the guard stays green over every one of them. Fixing those needs an invocation line added to each command as well as a section, in six overlays with no `## Success Criteria` to work from.

- **`references/quality-checklist.md` checked artefacts against classification ladders they no longer render** (#787, PR #788). Regime routing above changed which ladder an artefact carries, but the checklist that gates the write was never brought along, so for six regimes the check and the partial disagreed about what a valid value is.

  Common check 4 enumerated three schemes — UK, UAE and AT — against the six that hard-route, so `AU`, `CA`, `NL` and `FR` were all absent. A Canadian Privacy Impact Assessment correctly classified `Protected B` rendered that value from `document-control-ca.md` and then failed the check every `ca-*` command gates on. Rather than extend the list to seven and leave the next regime to drift in again, the check now defers to `templates/_partials/RENDERING.md`, whose tables `test-regime-registration.mjs` already holds to the doc-type registry. Nothing is added to the command's reading either way: the marker resolution has already opened that file by the time the check runs.

  Seven per-type sections named a UK classification for doc-types routing elsewhere. Six are `FR` — `IRN`, `EBIOS`, `ANSSI`, `CARTO`, `ALGO`, `PSSI` — and take the values the `arckit-fr` remap settled (`OFFICIAL-SENSITIVE` → `Diffusion Restreinte`, and `PUBLIC` → `Non protégé` for `ALGO`, whose point is that the notice must be publicly accessible, so the intent survives the rename). Because that remap had already converted those commands' own inline checklists, each `fr-*` command was carrying **two contradictory checks for the same artefact**: `fr-anssi.md` asserted `Diffusion Restreinte minimum` at line 240 and `OFFICIAL-SENSITIVE minimum` through the shared checklist at line 564.

  The seventh, `ATDSG`, has been live since regime routing landed. It becomes `Eingeschränkt`, rising to `Vertraulich` where criminal-law confidentiality applies — the pair `at-dsgvo.md` itself specifies, not `Vertraulich` alone. `at-dsgvo.md`'s own checklist line carried the same UK assertion and moves with it: unlike the `FR` commands, `AT` was internally consistent beforehand, so correcting the shared checklist alone would have created the contradiction rather than removed it.

  The seven are the complete set, established by scanning all 157 per-type sections against the regime index for tokens belonging to another regime's ladder. No guard ships with this. Two things have to be settled first: hard-routed regimes currently use two conventions — local ladder only in `FR` and `AU`, dual UK-plus-local in `at-bvergg` and `at-barrierefreiheit` — and until one is chosen a guard cannot tell an intentional dual notation from drift; and naive token matching is too noisy to be the mechanism, since `OFFICIAL` and `SECRET` span three ladders and `Open`, `Secret`, `Shared` and `Confidential` are ordinary English words that appear in unrelated prose.

## [6.8.0] — 2026-08-04

### Added

- **The CLI is published to PyPI automatically on tag push.** Publishing `arckit-cli` was a manual step, so it stopped happening: PyPI sat at **6.4.1** while the repo was on 6.7.5, and `pip install arckit-cli` served a three-release-old CLI to anyone not using the git URL. A `pypi` job in `.github/workflows/release.yml` now builds and uploads on the same `vX.Y.Z` tag that cuts the GitHub Release, so the two can no longer drift. *(Correction, 26 December 2026: those PyPI uploads were never ArcKit's. Every `arckit-cli` release on PyPI was published from a separate copy of the repository, and ArcKit has never owned the name, which is also why no Trusted Publisher could be set up; see #1194.)*

  It uses [PyPI Trusted Publishing](https://docs.pypi.org/trusted-publishers/) rather than a stored API credential, which needs a one-time configuration on PyPI recorded in `docs/RELEASING.md` — that document had no PyPI section at all, which is the underlying reason the step was forgettable. Two guards: the job fails if the tag disagrees with the built version, because PyPI never lets a version number be reused and a wrong upload can only be yanked, not undone; and the build goes through `hatch_build.py`, so a wheel with empty extension trees cannot be published (#730).

- **Every command now declares the doc-type it writes as data, and the registry gate asserts each recipe `output.type` matches it.** `check-doc-type-registry.py` could previously only tell whether a code *resolved*, not whether it named the *right* artefact. That blind spot was one plausible fix away from shipping: `UAE-PROC` de-prefixed to `PROC`, which **is** registered, to Canada's Federal Procurement Strategy. It would have passed every existing check while keying `.arckit/state.json` to the wrong type (#715).

  The declaration is a `doc-type:` field in command frontmatter: a single code, a `[A, B]` list where a command writes more than one governed artefact, or `none` where it writes no `ARC-*` artefact at all (20 commands, including `/arckit:search`, `/arckit:health`, `/arckit:impact` and `/arckit:pages`, all of which produce console output or a docs site rather than a governed artefact). It sits on the **command** even where the command delegates to an agent holding the Write call: `/arckit:framework` declares `FWRK` although `arckit-framework` writes it. The declaration describes what running the command produces, which is what a recipe target names, and it keeps the gate from having to follow delegation.

  Recipe-target coverage went from **52 of 398** checkable to **398 of 398**. The field is stripped by the converter, since nothing consumes it at runtime on any platform.

- **`/arckit:repo-audit` takes `--diagram-format mermaid|plantuml`.** The as-built C4 container diagram was hardcoded as Mermaid in `codebase-audit-template.md`, with no way to choose. Mermaid stays the default, deliberately: an audit report is normally read in the repository it audits, and GitHub, GitLab and ArcKit Pages all render Mermaid inline with no toolchain, whereas PlantUML needs a server, the VS Code extension, or ArcKit Pages. `--diagram-format plantuml` emits C4-PlantUML instead, for the case where layout quality on a large container diagram matters more than portability — that format supports directional hints (`Lay_D`, `Lay_R`) which start to matter above roughly ten containers. `puml` and `c4-plantuml` are accepted synonyms, `mmd` for Mermaid, and an unrecognised value warns and falls back to Mermaid rather than aborting the audit. Check mode now reports the resolved format. Requested by @johnfelipe (#706).

  Two supporting changes so the choice is discoverable rather than buried in a flag. The template now carries a comment explaining which format it uses, why, and how to change it permanently. And `docs/guides/repo-audit.md` documents the per-project route, including the fact that **`/arckit:customize` cannot copy this template** — it globs the core plugin's `templates/` directory and this one ships in `arckit-repo`, so the guide gives a tested `find`-based copy command instead. The plugin cache is version-pinned and the path differs depending on whether `arckit-repo` was installed standalone or bundled inside `arckit`, which is why a literal `cp` path would have been wrong.

- **`scripts/check-doc-type-registry.py` — a CI gate asserting every doc-type reference resolves against the registry.** Three places name codes independently of `config/doc-types.mjs` and each drifted in its own way, so the gate covers all three: recipe `output.type` values; `ARC-{PID}-{CODE}-v` filenames in command and agent bodies, where an unregistered code is fatal because the PreToolUse hook blocks the write; and the `/arckit:pages` known-artifact-types table, the dual registration `doc-types.mjs` warns about in its header. It reports 161 registered codes against 398 recipe, 685 command/agent and 161 table references, and suggests the intended code where one is obvious (`'GLO' is not in DOC_TYPES (did you mean GLOS?)`).

  This is the check @chrismckelt proposed on #712. He suggested `check_recipes.py`; it went into its own script instead because the drift spans commands and `pages.md` as well as recipes, following the `check-multi-instance-parity.py` precedent for cross-registry parity. It complements `check_doctype_collisions.py`, which asserts uniqueness *within* the registry rather than resolution of references *to* it. Two exemption lists keep it honest rather than over-firing: codes named only inside a negation (`uk-nhs-dcb0129.md` says the Document ID is the literal filename, "**not** an `ARC-NNN-CSCR-vX.Y` identifier"), and prose naming future work (`sobc.md` on the later `OBC`/`FBC` business-case stages). Both are documented inline with the reason.

  Verified by mutation, not just by passing: reintroducing `GLO` in one recipe fails with the `GLOS` suggestion, and un-registering `GLOS` reproduces #712's exact signature of ten errors across `glossary.md` and `pages.md`.

- **Austrian InfoSiG classification scheme.** A new `classification_scheme` value **`AT InfoSiG`** (and `governance_framework: AT Gov`) renders Document Control headers with the Informationssicherheitsgesetz ladder — **Offen / Eingeschränkt / Vertraulich / Geheim / Streng geheim** — via a new `_partials/document-control-at.md` partial. `RENDERING.md` now resolves UAE → AT → UK in order; the quality-checklist Classification check and `default_classification` are scheme-aware; and `/arckit:at-bvergg` / `/arckit:at-dsgvo` emit the InfoSiG equivalent of their former UK defaults. UK and UAE overlays are unaffected. (Closes #709.)

### Changed

- **`generate-document-id.sh` is now `generate-document-id.mjs`, and imports the doc-type registry instead of restating it.** The bash version carried its own `MULTI_INSTANCE_TYPES` string in two hand-maintained copies. That list drifted and shipped three times: v5.9.0 added `TNDR`/`CMPT` without updating bash, so every `/arckit:competitors` run emitted the same colliding ID (fixed v5.9.2, #566); `GRNT` went the same way and surfaced only while adding `CDAU`; and the script's own header comment was five types behind until #722. It needed a dedicated CI guard, `check-multi-instance-parity.py`, purely to police the duplication.

  The Node version does `import { MULTI_INSTANCE_TYPES, KNOWN_TYPES, SUBDIR_MAP } from '../config/doc-types.mjs'`, so `config/doc-types.mjs` is the only copy of each list and there is nothing left to keep in sync. `check-multi-instance-parity.py` is removed along with its CI step, and registering a multi-instance doc-type is one place rather than three. Portability was **not** the motivation and does not on its own justify the move: 42 of the 66 calling commands also call `create-project.sh`, so a machine without bash fails either way (#723).

  Two capabilities follow from having the registry in scope, neither of which the bash version could offer:

  - **An unregistered doc-type code is now rejected at generation time**, with a message naming both places it has to be registered. Previously the generator had no registry knowledge at all and emitted `ARC-001-GLOS-v1.0.md` quite happily, leaving `validate-arc-filename.mjs` to block the write two steps later with no indication of what to fix. That is exactly how `/arckit:glossary` and `/arckit:framework` shipped unusable (#712, #714). The check found a live instance immediately: the script's own documented example used `HLD`, which is not a registered code — the artefact type is `HLDR`, one of the six recipe mismatches #714 corrected.
  - **A new `--relpath` flag** applies `SUBDIR_MAP` and returns the project-relative path (`research/ARC-001-RSCH-001-v1.0.md`), so callers no longer hand-assemble `research/`, `decisions/` and `framework/` in prose.

  It also validates that `PROJECT_ID` is numeric and says so when a doc-type has been passed in that slot, which is the precise shape of the bug that made all 12 `arckit-uae` call sites no-ops until #722.

  `scripts/bash/generate-document-id.sh` and its plugin copy are now identical shims that `exec node` the generator, so projects scaffolded before this change keep working and pick up the current registry once `arckit init` refreshes `.arckit/`. Both will be removed a release later. Zero npm dependencies, matching `validate-handoff.mjs`: the marketplace clones the plugin but never runs `npm install`.

  `arckit init` now scaffolds `.arckit/scripts/generate-document-id.mjs` and `.arckit/config/doc-types.mjs` side by side so the generator's relative import resolves, and the converter ships both into all seven generated extension formats. 82 call sites across 79 command, agent, skill and doc files were rewritten from `bash …/scripts/bash/generate-document-id.sh` to `node …/scripts/generate-document-id.mjs`, and the generator was added to the `allow-plugin-internals.mjs` and Codex hook allowlists so invocations are still auto-permitted.

### Fixed

- **The site's install FAQ told users to `pip install arckit` — a different project.** `arckit` on PyPI is an unrelated third-party package (tools for the Abstraction & Reasoning Corpus, v1.0.1); ArcKit's CLI is **`arckit-cli`**. The instruction sat in `docs/index.html`'s FAQ JSON-LD, which is what search engines' rich results and AI assistants quote, so it was the most-syndicated install line in the repo. Corrected to the git URL every other install doc uses, and the `--ai` list it quotes now includes `kimi`, which the CLI has supported since v6.4.0.

- **`uv tool upgrade arckit-cli --from git+…` is not a valid command.** `uv tool upgrade` takes no `--from`; running the documented line fails with `error: unexpected argument '--from' found`, so the uv upgrade path in `README.md` and `docs/guides/upgrading.md` never worked. Replaced with `uv tool install --force arckit-cli --from git+…`, verified against uv. (`uv tool install --from` is fine — only `upgrade` rejects it.)

- **The Copilot install section understated what the CLI scaffolds by half.** README claimed 80 prompt files; `arckit init --ai copilot` writes **165** — the 75 official commands plus the community overlays. The CLI's Gemini redirect quoted "all 48 commands", three formats out of date, and no longer hardcodes a number.

- **The secret scanner blocked GitHub Actions OIDC permissions.** The generic key-value rule in `secret-detection.mjs` / `secret-file-scanner.mjs` matched the `id-token` key set to `write` — the required syntax for publishing without a stored credential — so ArcKit's own hooks refused every workflow that used it, this repo's release workflow included. A declared permission level is not credential material, so the five reference-guarded key-value rules now also exempt a value that is exactly `read`, `write`, `none`, `true`, `false` or `null`. Deliberately narrow: `write_this_down` and `readonly` still fail the word boundary and are still blocked, as are all the literal-secret and provider-format cases the suite already covered.

- **`arckit init` scaffolded an empty project on Homebrew Python, because `get_data_paths()` trusted the interpreter's prefix over the module's own location.** Every candidate base came from `site.getsitepackages()`, which CPython derives from `sys.prefix`. Homebrew patches sysconfig's `osx_framework_library` scheme so pip writes purelib to `<brew>/lib/python3.11/site-packages` and shared data to `<brew>`, while `sys.prefix` still points inside the Framework bundle — two trees that never meet. Every probe missed and control reached `build_paths(source_root)`, which fabricated `/opt/homebrew/lib/python3.11/.arckit/templates`: a path that cannot exist on any machine, reported as a yellow warning under a green "initialized successfully" banner.

  Resolution now starts from the one thing that is true regardless of what the interpreter believes its prefix to be — where the installed module actually sits. It walks up to the `site-packages`/`dist-packages` ancestor and takes the prefix above it, which also covers Debian's `dist-packages` and any venv. Each `sysconfig` scheme's `data` path is probed as well, so Homebrew's scheme is found by name rather than by hardcoding `/opt/homebrew` (the workaround proposed on the issue, which would have missed Intel macOS at `/usr/local` and Linuxbrew). `ARCKIT_DATA_DIR` overrides everything, for layouts nobody predicted. When nothing resolves, `find_data_root()` returns `None` and the caller prints the full candidate list instead of inventing a path — the original report cost a round trip precisely because the fabricated path looked like a deliberate answer. Reported by @designlabdotcx (#730).

- **`arckit init` announced success no matter how much of the project was missing.** Every asset copy was best-effort with a yellow warning, after which the command printed `✓ ArcKit project initialized successfully!` and Next Steps that could not work — the reporter's own paste on #730 shows `Warning: Copilot prompts not found` three lines above the success banner. That is what turned two clear-cut bugs into a report that needed a round trip to diagnose: nothing in the output said the project was unusable.

  Assets are now resolved and checked **before** anything is written, so a broken install exits 1 with the missing keys and their resolved paths, and leaves no half-scaffolded directory behind. Only assets that make a project unusable gate the run — the templates, the helper scripts, the document-ID generator and its registry (42 of 66 commands call it), plus whichever command tree the selected `--ai` needs; `--all-ai` requires both the Codex and OpenCode trees. Optional and degrading copies stay best-effort. `kimi` declares no assets of its own, since its commands arrive via the extension installed from inside the Kimi TUI, and a test asserts every `--ai` target declares its requirements so a new one cannot silently skip the gate.

- **A wheel built from a git checkout shipped extensions with no commands in them.** `extensions/` is converter output and gitignored, so `pip install git+https://github.com/tractorjuice/arc-kit.git` — the only install route the README documents — packaged just each extension's tracked `README.md`, `VERSION` and `docs/`. `arckit init --ai copilot` then produced a project with no prompts, no agents and no `copilot-instructions.md`; `--ai codex` and `--ai opencode` were equally hollow and simply nobody had reported them. The published wheels were complete only by accident of being built from a working tree where `scripts/converter.py` had been run; the published sdist is hollow to this day, so `python -m build` (sdist first, then wheel *from* that sdist) reproduced the same empty package from a clean clone.

  `hatch_build.py` is a hatchling build hook that regenerates the extension formats before either target is assembled, and refuses to package a tree still missing them, naming what is absent. `pyyaml` joins `[build-system] requires` because the converter parses command frontmatter. Verified end to end: a clean clone of the branch now builds a wheel carrying 165 Copilot prompts, 10 agents and `copilot-instructions.md`, installs, and scaffolds a complete project with no warnings — and with `ARCKIT_SKIP_CONVERTER=1` the same clone fails the build loudly rather than shipping the empty one. A test asserts the hook's required-asset manifest keeps covering every `extensions/*` entry in `shared-data`, so a future extension cannot inherit this silently (#730).

- **`/arckit:pages` published a scan of the local disk, because only one of the two `docs/manifest.json` writers had a gitignore guard.** #690 taught `update-manifest.mjs` that "a published index must not reference a file that will never be published". `sync-guides.mjs`, which rewrites the *whole* manifest rather than appending one entry, never got the same guard. ArcKit gitignores its own `projects/`, so running the command here replaced the published index with whatever happened to be on that machine. `sync-guides.mjs` now applies the same rule at the point project directories are discovered, so `projects[]`, `global[]`, `dependencyGraph` and `projectHealth` are all correct by construction rather than pruned afterwards. That distinction matters: `dependencyGraph` comes from a separate scan and keys its nodes by document ID rather than storing an array, so a post-hoc walk of the finished manifest missed it and left gitignored paths published. Scoped to ArcKit artefact directories, not the whole manifest, so a repo that gitignores its generated `docs/` keeps its guides instead of silently losing the lot. Fails open when git is unavailable, still indexes untracked-but-not-ignored artefacts (the normal case for a freshly written one), and reports what it omitted. A no-op in every current test repo (#727).

- **Hand-added `<head>` content in `docs/index.html` was destroyed on every `/arckit:pages` run.** The page is generated wholesale from `pages-template.html`, so arckit.org silently lost its analytics tag. The tag cannot simply live in the template: the template ships to every ArcKit user, and baking one site's measurement ID into it would put that ID on everybody's page. Content between `<!-- ARCKIT:PRESERVE -->` and `<!-- /ARCKIT:PRESERVE -->` is now carried across from the existing page into the regenerated one, so analytics tags, verification meta and custom fonts survive. A test asserts neither template copy contains anything shaped like a measurement ID.

- **`docs/manifest.json` was the output of the generator #691 reverted**, carrying 4 of the 12 keys `sync-guides.mjs` produces. #683 added `scripts/generate-docs-manifest.py`, #691 removed it as "a duplicate, inferior implementation" — correctly — but left its output committed, and the `/arckit:pages` crash fixed in #726 meant nothing could regenerate it. Rebuilt with the real generator: 204 guides, 18 role guides, and `projects: []`, which is the honest answer for a repo that gitignores its own `projects/`. The previous file listed 33 pseudo-projects that were really guide groups.

- **`update-manifest.mjs`'s ownership comment described an arrangement that ended in #691.** It named `scripts/generate-docs-manifest.py`, deleted in that revert, and claimed the two writers "do not overlap once the gitignore guard is in place". They did overlap, and the guard was only on one of them. Corrected to name `sync-guides.mjs` as the full generator and this hook as the incremental updater, both now guarded.

- **Three `/arckit:build` recipe targets in `uk-nhs-clinical-safety.yaml` were keyed to the wrong artefact type, found by the new check on its first run.** `AWS_RESEARCH`, `AZURE_RESEARCH` and `GCP_RESEARCH` all set `output.type: RSCH`, but those commands write `AWRS`, `AZRS` and `GCRS`. `RSCH` is registered, to `/arckit:research`, so the codes resolved and nothing flagged them: this is the "resolves but names the wrong type" class in the wild, not a hypothetical. Five targets in that one recipe shared the `RSCH` key, so `--resume` and `--target` could not distinguish them. Every one of the seven other recipes with the same three targets already used `AWRS`/`AZRS`/`GCRS` with `multi_instance: true`; this one was the outlier and is now aligned (#715).

- **`/arckit:pages` crashed before it could rebuild the dashboard, in any repo containing an `audits/` or `framework/` directory.** `sync-guides.mjs` routes each artefact into `project[<camelCased SUBDIR_MAP directory>]`, deriving those keys from `SUBDIR_MAP` — but the bucket list it pushed into was hand-written. Registering a doc-type with a new subdirectory therefore left an undefined array, and `scanProject` died on `project[key].push(...)`.

  It shipped twice and was never reported, because the crash only fires in a repo that actually has the directory: `audits` arrived with `CDAU` in v6.7.0, `framework` with `FWRK` in #714. That is why `docs/manifest.json` went stale. The buckets are now derived from `SUBDIR_MAP` by the same `subdirKey()` helper the routing loop uses, so the two cannot diverge again, and `tests/plugin/sync-guides-buckets.test.mjs` pins it (it fails against the previous shape).

- **Eight Node test suites, 64 tests, were never run by CI.** `lint-markdown.yml` globbed `tests/plugin/*.test.mjs` and listed one `test_*.mjs` file explicitly, leaving the other eight unrun — including `test_update_manifest.mjs`, the `docs/manifest.json` coverage, and the graph and OKF suites. The step's own comment claimed the glob "avoids the per-file enumeration drift that left suites unrun"; it did not, for the second naming convention. Both patterns are now globbed, taking the job from 166 tests to 266. Same class of gap as #719, where pytest ran 52 of 1,445.

- **The doc-type registry gate was blind to every multi-instance filename, which is the one form all 20 `MULTI_INSTANCE_TYPES` codes are actually written in.** `check-doc-type-registry.py`'s command/agent check is the half that catches the *fatal* class of drift: `validate-arc-filename.mjs` blocks any write whose code is not in `KNOWN_TYPES`, and the command has no conforming name to fall back to. Its pattern required the code to be followed immediately by `-v`, so `ARC-001-WGAM-001-v1.0.md`, `ARC-{PID}-ADR-{NNN}-v1.0.md` and `ARC-{PROJECT_ID}-WGAM-{NUM}-v{VERSION}.md` produced no match at all. Only the literal `NN`/`NNN` placeholder form was ever checked, and only incidentally, because the code group swallowed it and the `NOT_A_CODE_IN_PROSE` fallback split it back off. An unregistered multi-instance code therefore passed the gate and was then blocked at runtime by the hook, which strips the sequence segment before its own `KNOWN_TYPES` lookup: the exact `GLOS`/`FWRK` failure, unguarded. The pattern now accepts an optional sequence segment (`-001`, `-{NNN}`, `-{NUM}`) and is pinned by `tests/plugin/test_doc_type_registry.py`, including an end-to-end probe asserting the gate fails on unregistered codes in that form. The check went from 685 to 785 resolved references on the current tree, with no new failures, so this closed the hole rather than revealing a live break (#715).

- **All 12 `arckit-uae` commands called `generate-document-id.sh` with the doc-type in the `PROJECT_ID` slot, so the call could only ever fail.** They read `generate-document-id.sh FPRO --filename`; the script takes positionals as `PROJECT_ID` then `DOC_TYPE`, so every one of them exited 1 with `Error: DOC_TYPE required` and the model was left to invent a filename. Corrected to `<PROJECT_ID> FPRO --filename`, matching the idiom already used by the `arckit-ca`, `arckit-us`, `arckit-au`, `arckit-uk-finance` and `arckit-uk-nhs` overlays. Worth noting for #714's audit trail: the *code values* in those calls were right, so resolving `UAE-PROC` to `FPRO` and `UAE-PRIORITIES` to `NPRA` against them was still correct (#715).

- **`generate-document-id.sh`'s header comment listed the multi-instance types and had drifted five behind the code.** It named 15 types while `MULTI_INSTANCE_TYPES` held 20, omitting `CDAU`, `GCSR`, `GLND`, `GOVR` and `GRNT`, so anyone consulting it to decide whether a type needs `--next-num` got the wrong answer for five of them. `check-multi-instance-parity.py` guards the variable across all three registries but only reads the `MULTI_INSTANCE_TYPES="..."` assignment, so it could not see the comment. The duplicate list is removed rather than re-synchronised: the comment now points at the variable, which eliminates the drift surface instead of recreating it. Applied to both tracked copies (#715).

- **`/arckit:glossary` could never write a conforming filename — no glossary code was registered, so the hook blocked every run.** `commands/glossary.md` instructs the model to write `ARC-{PROJECT_ID}-GLOS-v1.0.md` in eight places, but `config/doc-types.mjs` had no `GLOS` entry, so `validate-arc-filename.mjs` rejected the write as an unknown document type and no fallback name existed. Three different spellings were in use and none was registered: `GLOS` in the command, `GLO` in six `/arckit:build` recipes, `GLOSS` in a seventh. `GLOS` is now registered — it is what the command already used, and the 3-character `GLO` was an outlier against the surrounding 4-character codes — with the seven recipes converged on it. Reported by @chrismckelt against 6.7.5 (#712).

  The recipe spellings were the less serious half. `output.type` keys `.arckit/state.json` and is explicitly not used for path construction, so an unregistered code there did not block a write; it produced a state key `--resume` and `--target` could not match. The write-blocking half was entirely command-side.

  Recipe **scope** disagreed too: six recipes wrote `project: "000-global"` while the seventh and the command both said per-project. Settled on per-project, because all seven pass `args: "{P}"`, whereas the genuinely repo-wide targets in the same recipes (`PRIN`, `STRAT`) pass `args: ""` — the six were self-contradictory.

- **`/arckit:framework` was broken the same way, via an unregistered `FWRK`.** Not reported; found by the new registry gate below on its first run. `agents/arckit-framework.md` writes `projects/{P}-{NAME}/framework/ARC-{P}-FWRK-v{VERSION}.md` in three places, and `FWRK` was absent from the registry, so every framework build was blocked at the write. `FWRK` is now registered with a `SUBDIR_MAP` entry routing it to `framework/`, and `commands/framework.md` already told the model to verify "the **FWRK** per-type checks" in a checklist that had no such section — added, along with a `GLOS` section.

  The same agent also described the executive guide as `ARC-{P}-EXEC-vN.N.md` in its deliverables list while its own write step says to name it `{Project-Name}-Executive-Guide.md` and that it is deliberately *not* an `ARC-*` artefact. The deliverables list is now consistent with the write step; no `EXEC` code was registered, since the file should not carry one.

- **Five further classes of recipe code drift, all silent.** Each is a code whose command writes a *different* registered code, so nothing failed loudly: `AIP` → `AIPB`, `HLD` → `HLDR`, `SBD` → `SECD`, `TRACE` → `TRAC`, and twelve invented `UAE-`-prefixed codes in `uae-federal-ai.yaml` (`UAE-CLAS`, `UAE-PDPL`, `UAE-AICH`, …) whose commands write the bare form, as its sibling `uae-agentic-transformation.yaml` already did. Two of the twelve were not simple de-prefixings and were resolved against each command's `generate-document-id.sh` call: `UAE-PRIORITIES` → `NPRA` and `UAE-PROC` → `FPRO`.

- **The Austrian overlay's NISG command and template described the wrong law.** They framed the NIS2 transposition as a 2018 amendment (`NISG, BGBl. I Nr. 111/2018 idF BGBl. I Nr. 94/2025`) and in places called it "NISG 2024". The enacted law is the standalone **NISG 2026** (BGBl. I Nr. 94/2025), which *replaces* the NISG 2018 (expiring 30 Sep 2026) and **enters into force on 1 October 2026** (§51), with registration due by 31 Dec 2026 (§29) — i.e. it is not yet in force. The competent authority is the new **Bundesamt für Cybersicherheit** (§3a), incident reports go to the responsible **CSIRT** (§8 — CERT.at as national CSIRT, GovCERT as public-administration sectoral CSIRT) via the NIS2-Meldeplattform (§34), and administrative penalties (§45) address the entity, not management personally (personal liability is not explicitly regulated). Fabricated paragraph references (§18, §§24-25, §4(4), §22, §3(4)) were replaced with the enacted numbering (§§2–14, 24, 29, 31–34, 45, 51) or honest `[NEEDS VERIFICATION]` flags. Verified against BGBl. I Nr. 94/2025 plus Schönherr and Hochleitner (iura.at) analyses.

- **`/arckit:at-nisg` — full paragraph-level verification against the enacted NISG 2026 text (BGBl. I Nr. 94/2025), correcting the details the earlier pass had left approximate or flagged.** Checked every citation against the authentic Bundesgesetzblatt. Four substantive fixes: (1) the **Wirksamkeitsnachweis was conflated with the §33 Abs. 1 Selbstdeklaration** — the ~30 Sep 2027 milestone is the *self-declaration* of implemented measures (within 12 months of the registration duty), while the independent audit **Wirksamkeitsnachweis (§33 Abs. 2)** cannot be requested until at earliest two years after entry into force (~Oct 2028); both are now shown separately. (2) The claim that the old **€50k/€100k ceilings are "superseded" was wrong** — they survive as a *lower tier* in **§45 Abs. 4** for procedural breaches (registration, self-declaration, obstruction of supervision), alongside the **§45 Abs. 2/3** core-duty ceilings of *up to* €10M/2% (essential) and €7M/1.4% (important) — corrected from the misleading "≥" to the enacted "bis zu". (3) **Supervision and enforcement were mis-cited as §45** — they are **§38 (Aufsichtsmaßnahmen)** and **§39 (Durchsetzungsmaßnahmen)**; §45 is the penalty catalogue. (4) The fining authority is confirmed as the **Bezirksverwaltungsbehörde (§44 Abs. 1)** and the size-independent criticality designation resolved to **§26** (both previously `[NEEDS VERIFICATION]` / `[VERIFY §]`). The personal-liability note is now anchored to **§44** (legal-person attribution; §44 Abs. 5 waives §9 VStG punishment once the entity is fined). Entry into force (1 Oct 2026, §51) and the three-month registration window (§29 Abs. 3) re-confirmed against §51's nine-months-plus-month-start mechanic.

  Three further corrections from a second pass over the authentic text: (5) **public-administration bodies were shown the §45 fine ceilings, which do not apply to them.** §46 operates expressly "abweichend von § 45": for Behörden and sonstige Stellen der öffentlichen Verwaltung — including Gebietskörperschaften and bodies constituted under private law — the Bezirksverwaltungsbehörde establishes non-compliance **by Bescheid** with a remediation deadline and, if the lawful state is not restored once the Bescheid is final, **publishes** the non-compliance (§46 Abs. 2, a Verfassungsbestimmung). No fine is imposed. Since public administration is an in-scope sector (§2 Z 10) and the command is explicitly offered for it, an Austrian federal body would otherwise have been given a materially wrong penalty exposure. (6) The **§33 Abs. 2 deadline structure was only half-stated** — the general window to evidence implementation is two years from the Aufforderung, but **Essential entities have only two months** for the operative and organisational proof (§33 Abs. 2 second sentence); for Important entities §38 Abs. 2 applies analogously. (7) **§44 Abs. 7's ne bis in idem was missing** — where the Datenschutzbehörde has already fined the same conduct under Art. 58(2)(i) GDPR, no NISG fine may follow, which is directly relevant to the command's DSB cross-reporting step.

- **`/arckit:at-bvergg` shipped stale procurement thresholds and an out-of-date legal frame.** The command used the 2024–2025 EU values (€221k/€443k/€5,538k); it now uses the 22 October 2025 threshold regulations, all in force 1 Jan 2026 for 2026–2027 (€140k central / €216k sub-central / €432k utilities / €5,404k works). These span three instruments and the command now cites each tier's own: **(EU) 2025/2152** for the classical sectors (Directive 2014/24/EU — central, sub-central, works), **(EU) 2025/2150** for **Sektorenauftraggeber / utilities** (Directive 2014/25/EU — the €432k figure, which is *not* from 2025/2152), and **(EU) 2025/2151** for concessions (Directive 2014/23/EU). It is also aligned to the **Vergaberechtsgesetz 2026** (BGBl. I Nr. 8/2026) — the largest procurement reform since the BVergG 2018, a Novelle in force **1 March 2026** (eForms from 1 October 2026, including below-threshold): permanent Direktvergabe limits (supplies/services **€143k**, works **€200k**; central/Bund authorities effectively capped at the €140k EU Oberschwelle), the "document ≥3 Vergleichsangebote/Preisauskünfte from €50k" rule, harmonised Ausschlussgründe/Selbstreinigung, binding Rahmenvereinbarungs-Höchstwerte, and a tiered Nachprüfungs-Pauschalgebühren system. The BVergG 2018 keeps its name and numbering; the BVERGG doc-type label is updated to "BVergG 2018 idF VergabeRG 2026". (Closes #708.)

- **`/arckit:at-dsgvo` overstated Austrian data-protection specifics.** The §§12–13 DSG image-processing regime is now flagged as **contested** — the BVwG held it inapplicable for want of a GDPR opening clause (W256 2214855-1; W211 2210458-1, 2019) while the OGH still applies it (6 Ob 150/19f) — and the assessment is anchored on the GDPR. The **§30 Abs 5 DSG** exemption of Behörden / öffentliche Stellen from GDPR fines (Art. 83(7)) is now recorded in the command and template.

- **`/arckit:at-dsgvo` carried three wrong statutory citations.** `§2d DSG` does not exist — the DSB research/statistics approval is **§7 DSG** and the Art. 89(1) data-subject-rights exemption is **§2d FOG** (Forschungsorganisationsgesetz); the cookie-penalty row cited `§109 TKG 2021 / €37,000` (that is the *TKG 2003* provision) and is corrected to **§188 TKG 2021, up to €75,000** for breach of the §165 Abs 3 information duty (Fernmeldebehörde); and the employee-monitoring trigger conflated §96a with **§96 Abs 1 Z 3 ArbVG** (control measures affecting human dignity), now distinguished from §96a (Personaldatensysteme). The law-enforcement/justice data-protection regime now points to the **DSG 3. Hauptstück (§§36–61, transposing RL (EU) 2016/680)**, with StPO §§134–143b noted as lex specialis, instead of citing only the StPO.

- **CODEOWNERS matched no overlay files.** The `at-*` / `eu-*` / `fr-*` / `ca-*` / `uae-*` patterns pointed at a non-existent `arckit-claude/…` root path, so the domain maintainers (@gtonic, @thomas-jardinet) were never auto-requested for review. Patterns now target the real `plugins/arckit-<x>/…`, the generated `plugins/arckit-claude/plugins/<x>/…` mirror, `.arckit/templates/…` and `docs/guides/…`.

### Security

- **postcss pinned to `>=8.5.18` (GHSA-r28c-9q8g-f849).** postcss `<=8.5.17` carries a regular-expression denial of service, CVSS 7.5. It reaches ArcKit transitively through the `@mermaid-js/mermaid-cli` devDependency chain, so the exposure is the local and CI diagram-rendering toolchain rather than anything shipped to users — the pin is precautionary, not a response to a live incident. Applied as an npm `overrides` entry, which raises the transitive version without adding postcss as a direct dependency of ArcKit. Contributed by @anupamme (#703).

## [6.7.5] — 2026-07-28

### Fixed

- **The Build Provenance block failed markdownlint in every artefact ArcKit stamps.** `.markdownlint-cli2.jsonc` sets MD049 to `asterisk`; both provenance stamping hooks emitted their preamble as `_Stamped automatically by …_`. Because that block is appended to every stamped artefact, the violation shipped into each one — in user repos as much as this one, so this is a product defect rather than repo hygiene. Fixed in both sources: `plugins/arckit-claude/hooks/provenance-stamp.mjs`, which propagates to the generated extensions, and `extensions/arckit-codex/hooks/arckit-codex-hook.mjs`, which is hand-maintained, carries its own stamp string, and could not be reached by the converter. `tests/plugin/provenance-emphasis.test.mjs` now asserts both open and close on `*` in both sources (#701).

- **The release flow's plugin-manifest validation had never validated anything.** Step 7/8 cross-checks every `plugin.json` against its marketplace entry to catch version drift before tagging. The `/release` skill discovered manifests with `find . -maxdepth 3`, but from the repo root they sit at depth 4 — the glob matched nothing, the loop body never ran, and it exited 0 reporting a clean pass. Every release from v6.0.0 through v6.7.4 "passed" that way. Separately, both the skill and `docs/RELEASING.md` passed the `name` field from `plugin.json` to `claude plugin tag`, which takes a path: `claude plugin tag arckit` fails with `Path not found`. Had the glob ever matched, every iteration would have failed anyway. Both now search from `plugins`, derive the directory path, and assert the glob found something before looping — the count assertion being the actual fix, since a loop whose body may never run is unvalidated until it reports what it covered (#700).

### Changed

- **`books/` and `docs/pitch-decks/` are no longer linted.** Both are gitignored with zero tracked files, so CI never saw them while every local run did — `books/` alone produced 1,259 errors. That volume of noise in `bump-version.sh` output is what let the provenance defect above sit unnoticed. Now excluded, matching the existing treatment of `docs/articles/`, `docs/plans/` and `research/`. `projects/**` stays in scope deliberately despite also being gitignored here: those artefacts are ArcKit's own output, and linting them is exactly what surfaced the defect. A repo-wide sweep is now clean at 3,502 files.

## [6.7.4] — 2026-07-28

Repository and site maintenance. No changes to the plugin, commands, agents,
hooks, templates or any generated extension — the version moves only because
all distribution formats ship in lockstep.

### Fixed

- **Three contributors credited in the CHANGELOGs were missing from `docs/contributors.html`.** @Yumstezy (authored `docs/guides/custom-commands.md`, #111/#357), @jhonurrego-tekton (reported #688, v6.7.2) and @chrismckelt (reported #693, v6.7.3) all had release-note credits and no card on the site. All three are now listed, and the two counts the page carries — the hero stat and the Community Impact paragraph — are consistent with the 19 cards on it.

### Added

- **`scripts/check-contributor-credits.py`, a CI guard against contributor-credit drift.** The page is hand-maintained and nothing derives it from the CHANGELOGs, so crediting someone at release time and listing them on the site are independent acts — and only one of them is part of the release flow. The failure was silent and one-directional (the CHANGELOG right, the site quietly incomplete), which is why it accumulated across three releases before anyone looked. The guard fails CI when a handle credited in either CHANGELOG has no profile link on the page.

  Checked in one direction only. The reverse would be wrong: a card may legitimately predate the credit convention, or record a contribution such as a proposed overlay or an adopted external spec that never produced a release note.

  Code spans and fenced blocks are stripped before scanning, because a credit is always prose and `@`-prefixed tokens are everywhere in a technical changelog — without it, PlantUML's `@startuml`/`@enduml` register as contributors, as would npm scopes and decorators. Bare version specifiers such as `mermaid@11.15.0` are excluded by a word-boundary guard rather than by the code stripping, so they stay excluded outside backticks too.

  Wiring `docs/contributors.html` into the `lint-markdown.yml` path filters also closes a related gap: a PR touching only that file previously triggered no CI at all. Confirmed working: the next contributors-only PR ran the lint job, where the one before it had run no checks whatsoever.

### Changed

- **The Community Impact summary on `docs/contributors.html` now states its counting rule and the real domain-maintainer total.** The figures themselves were correct and are unchanged — they are a disjoint partition, every person counted once under their primary role, summing to the 19 cards on the page. But three of the code contributors also maintain a jurisdictional overlay (Austria, Australia, EU / France), which the sentence hid: it read as though ArcKit has one domain maintainer when it has four. Naming the partition rule matters as much as the figure, since without it the next reader mistakes those numbers for a badge tally and "corrects" a correct number into a wrong one.

## [6.7.3] — 2026-07-28

### Fixed

- **`evolve` lines carrying a trailing `label` were silently dropped from the generated Mermaid block — a side-effect of the #508 fix.** PR #511 anchored the evolve target at end-of-line to stop `003` being taken as the target in `evolve "Foo (Project 003)" 0.74`. That fix was correct, but the anchor also meant no evolve line with *any* trailing text could match, and `owm-to-mermaid.mjs` skips unmatched lines silently. The label suffix is now an optional non-capturing group, so the #508 anchor holds while labels are tolerated and stripped as they were before #511. Reported by @chrismckelt against 6.7.2 (#693).

  Wider than reported in two ways. First, this is the **documented** syntax, not an edge case: `commands/wardley.md` gives the output template as `evolve {Component Name} {target_evolution} label {label text}`, repeats it in the syntax summary, and uses it in worked examples, and both `wardley-map-template.md` copies follow suit — so a `/arckit:wardley` run that followed ArcKit's own instructions lost *every* evolve line from the Mermaid block while the OWM block above it showed them all. Second, the canonical OWM offset form `evolve X 0.8 label [10, -5]` was dropped too, not just free-text labels.

- **`validate-wardley-math.mjs` was blind to the same lines, so nothing caught the inconsistency at write time.** The hook carried the same end-anchored evolve pattern in two places. A labelled evolve line therefore never landed in the reference list, and an evolve pointing at an undeclared or misspelled component passed validation silently. Both patterns now take the same optional label suffix; the dangling-reference check fires on labelled lines as it always should have (#693).

  No documentation change was needed: `commands/wardley.md` describes the converter as handling "`evolve`-label stripping", which was true before #511 and is true again now. The code was wrong, not the doc.

## [6.7.2] — 2026-07-27

### Fixed

- **Overlay artefacts silently lost their Build Provenance block — a regression introduced in v6.7.1.** The publish-time namespacing rewrite (#685, #686) rewrites every published `.md`, template footers included, so an artefact generated from a published overlay template carries `/arckit-repo:repo-audit`. The footer pattern in `provenance-stamp.mjs` required `:` or `.` immediately after `arckit`, so `arckit-repo:` matched nothing: the command went undetected, its `effort:` was never read, and with no build context the block was skipped entirely. Source-tree runs were unaffected because sources keep the portable `/arckit:X` form, which is exactly why no test caught it. The pattern now accepts an optional `-<namespace>` (#689).

- **An overlay command's `effort:` could never resolve — pre-existing, all 105 overlay commands.** `readCommandFrontmatter` only ever looked at `<plugin-root>/commands/<name>.md`. Core lives there; overlays do not — in the published layout they nest under the core root, and in the dev tree they are siblings. Command lookup now falls back to a bounded search of both layouts. Bounded deliberately: an unbounded walk inside a PostToolUse hook with a 5s timeout is a bad trade (#689).

- **`docs/manifest.json` no longer indexes artefacts that git actively ignores.** The manifest is a *published* index — ArcKit serves its own at `arckit.org/manifest.json` — so indexing a gitignored artefact writes a reference to a one-machine-only file into a file everyone fetches, producing a permanent 404. `update-manifest.mjs` now skips ignored paths. Ignored, **not** merely untracked: a brand-new artefact in a repo that tracks `projects/` is untracked until committed and must still be indexed. Fails open when git is absent or the directory is not a repository, since neither can prove a path is ignored (#690).

- **`CLAUDE.md` recommended the wrong Claude Code marketplace.** It told users to add `tractorjuice/arc-kit` while three other places recommend `tractorjuice/arckit-claude`. Both publish all 16 plugins under identical names, so a user following both instructions registers `arckit`, `arckit-repo` and the rest twice. Reported by @jhonurrego-tekton, who found duplicate entries in `installed_plugins.json` alongside a "Plugin 'arckit' not cached" warning (#688).

### Removed

- **`scripts/generate-docs-manifest.py`, added in v6.7.1, has been reverted** along with its 13 tests and its CI step (#691). It was a duplicate, inferior implementation of something the product already does: `sync-guides.mjs`, driven by `/arckit:pages`, is the real generator and builds a far richer schema (`guides`, `roleGuides`, `guideSectionOrder`, `typeCategories`, `dependencyGraph`, `projectHealth` and more). The generator wrote four of those keys and modelled guides as pseudo-projects rather than the arrays the dashboard consumes, so running `/arckit:pages` would have overwritten it, CI would then have failed on `--check`, and the obvious fix — running `--write` — would have destroyed the real manifest.

  **This supersedes the v6.7.1 entries** that listed the generator under *Added* and stated that `docs/manifest.json` "is now generated, never hand-edited". There is no `generate-docs-manifest.py` step to run after adding a guide, template, or article.

  The enriched `docs/manifest.json` **content** is kept. Reverting it would restore four entries pointing at deleted files; 463 entries with zero dangling references is a better frozen snapshot than 107 with four 404s. Nothing maintains it in this repository, and `sync-guides.mjs` owns it wherever `/arckit:pages` is actually run.

## [6.7.1] — 2026-07-27

### Fixed

- **Overlay slash commands now resolve in Claude Code.** Claude Code namespaces plugin commands by the `name` in `plugin.json`. The core plugin is named `arckit`, so `/arckit:adr` works, but every overlay is named `arckit-<x>` — so none of the 105 overlay commands resolved under the documented `/arckit:` prefix. Confirmed live: `arckit:repo-audit` returns "Unknown skill" while `arckit-repo:repo-docs` runs. The published Claude plugins now carry the namespaced form (`/arckit-uae:uae-ai-charter`, `/arckit-togaf-adm:adm-preliminary`, `/arckit-repo:repo-audit`), applied at publish time by `scripts/claude_command_namespacing.py` from both `sync-claude-plugin-layout.py` and `push-extensions.sh` (#685, #686).

  The command **sources** deliberately keep the portable `/arckit:X` form, because `converter.py` already rewrites it per target: Copilot gets `/arckit-X`, Codex and Kimi get their own skill prefixes, and Gemini and OpenCode keep `/arckit:X` because the converter merges every overlay into one flat `arckit` namespace. Rewriting the 2,698 source references would have broken seven working formats to fix one. Claude Code was simply the only target with no rewrite step.

- **`/arckit:repo-audit` no longer scores a codebase against an unrelated project.** Mode inference assumed any project in the repository described the audited code. Auditing this repo, whose only project is a UK consulting *market study*, would have produced a full page of confident Met/Not-met verdicts against 28 irrelevant requirements. The command now confirms the project actually describes the repository, asks when the evidence is ambiguous, and falls back to cold mode when correspondence is unconfirmed. `--check` reports the judgement (#684).

- **`create-project.sh` failed silently on a fresh repository.** With no `projects/000-global/`, `find` exited non-zero, `2>/dev/null` hid the reason, and `set -euo pipefail` killed the script at the assignment — three lines before the error that would have said `Run: /arckit:principles`. It exited 1 with zero bytes on both streams, in exactly the case that most needs the guidance. Fixed in both copies (#684).

- **Three dangling command references** that nothing validated: `/arckit:hld` and `/arckit:dld` (uk-nhs-dtac) and `/arckit:app-inventory` (togaf application-rationalization). No commands by those names have ever existed. `check_references.py` checks plugin-root paths and handoffs, not whether a referenced command exists (#685).

- **The `/arckit:repo-audit` guide was unreachable from the published site.** It shipped in v6.7.0 and reached both guide trees, but nothing linked to it, so it could only be found by guessing its `guide-viewer.html` URL. Added to `docs/guides.html` and `docs/manifest.json`, with reciprocal cross-references between `repo-docs` and `repo-audit`, which had only ever pointed one way (#681).

### Added

- **`scripts/check-guide-site-links.py`**, wired into `lint-markdown.yml`. `docs/guides.html` and `docs/roles.html` are hand-maintained and nothing derived them from `docs/guides/`, so a guide could pass `check-guide-parity.py`, ship to all seven extensions, and still be invisible on the site. Checks both directions — unlinked guides and dead links — and treats a guide as reachable from any site page, so role guides on `roles.html` are covered without a blanket exemption that would hide one going missing (#682).

- **`scripts/generate-docs-manifest.py`**, wired into `lint-markdown.yml`. `docs/manifest.json` is published at `arckit.org/manifest.json` as a programmatic document index, and nothing in the site HTML reads it, so its drift went unnoticed: six months stale and roughly a quarter complete (54 of 238 guides, 45 of 166 templates, 2 of 62 articles), with one entry pointing at a deleted file. Now generated from disk — 463 documents across 33 groups — indexing **git-tracked files only**, so gitignored working-tree files are never advertised as published (#683).

### Changed

- `docs/manifest.json` is now generated, never hand-edited. Run `python3 scripts/generate-docs-manifest.py --write` after adding a guide, template, or article. `--check` ignores the `generated` timestamp so a rebuild on a quiet day is not reported as drift.

## [6.7.0] — 2026-07-27

### Added

- **`/arckit:repo-audit`** in the optional `arckit-repo` plugin (#616). Audits a codebase against architecture principles and requirements. Accepts the current repository, a local path, or a public GitHub/GitLab URL; remote targets are shallow-cloned (`--depth 100`, no submodules) to a temporary directory after confirmation, and deleted afterwards. Two modes are inferred, never flagged: **conformance** scores the codebase against the project's `PRIN`/`REQ` artefacts, giving each principle and requirement a Met / Partial / Not met / Not evidenced verdict with the source path that justifies it; **cold** runs a standalone as-built audit and emits a seed capability list. Unlike `/arckit:conformance` it degrades rather than hard-erroring when prerequisites are thin, because auditing an inherited codebase is usually the first thing a user does. Findings carry a severity *and* a confidence (Verified / Inferred / Absent), and the Blocking Decisions section emits every implied-but-unrecorded decision as a ready-to-file ADR stub. Three rules are absolute: never execute code from the audited repository (static reading only, because the code is untrusted at the point it is read), never write a discovered secret's value into the report, and never write into the audited repo. Private repositories are out of scope; clone locally and audit the path. Claude Code only, like `/arckit:repo-docs`.
- **`CDAU` doc-type** (Codebase Audit, Governance, multi-instance) writing to a new `projects/{PID}-{name}/audits/` subdirectory, so one project can audit several repositories and a re-audit does not overwrite its predecessor.
- **`scripts/check-multi-instance-parity.py`**, wired into `lint-markdown.yml`. `MULTI_INSTANCE_TYPES` is duplicated across `doc-types.mjs` and *two* copies of `generate-document-id.sh`, and nothing enforced agreement.

### Fixed

- **`GRNT` was missing from both bash `MULTI_INSTANCE_TYPES` lists**, so `/arckit:grants` generated IDs with no `-NNN-` sequence and every run overwrote the previous artefact. This is the second occurrence of this exact bug (`TNDR`/`CMPT`, fixed v5.9.2 in PR #566); the CI guard proposed at the time was never built, and now is. The header comment in `doc-types.mjs` claiming the bash list held "10 entries" was long stale and is rewritten.
- **`arckit-repo` declared `"dependencies": []`** while its README and marketplace description both stated "Requires arckit core". Every other community plugin declares `{"name": "arckit", "version": "=6.6.0"}`. Beyond the marketplace install chain, the missing declaration meant `check_references.py` could not resolve `${user_config.*}` keys from core.

### Changed

- **`arckit-repo` is no longer exempt from the shared-asset sync.** `SYNC_EXEMPT_PLUGINS` listed it as a tooling plugin with no governance commands, which was true of `/arckit:repo-docs` and is not true of `/arckit:repo-audit`: a `CDAU` artefact carries a Document Control header that resolves `${CLAUDE_PLUGIN_ROOT}/templates/_partials/` against the plugin's own root, so it must carry its own copy.
- `tests/plugin/test_template_consistency.py` now includes `arckit-repo` in its plugin scan, for the same reason.

## [6.6.0] — 2026-07-27

### Changed

- **Minimum Claude Code version raised to v2.1.219** (from v2.1.200) for **Claude Opus 5** support. v2.1.219 added `claude-opus-5` as the default Opus model, with 1M context and fast mode; earlier clients cannot select it. The floor carries forward every prior driver (project-scoped plugin loading from git worktrees and `claude agents --plugin-dir` visibility from v2.1.200, background-subagent reliability from v2.1.198-v2.1.199, the wildcard-domain `WebFetch` fix from v2.1.172, and older MCP/hook/telemetry unlocks). Updated across `version-check.mjs` (constant, per-feature warning bullet, header threshold list), both READMEs, `CLAUDE.md`, 13 guides, the enterprise-scale managed-settings examples and changelog table, the repo dogfood `.claude/settings.json`, and the test-repo scaffold template.

### Added

- **Guide-tree parity check** (`scripts/check-guide-parity.py`, wired into `lint-markdown.yml`). ArcKit keeps user guides in two trees — `docs/guides/` (the published site and CLI package data) and `plugins/arckit-claude/docs/guides/` (what the converter pushes into all seven extensions) — and nothing kept them in step. `sync-shared-assets.py` covers `templates/_partials/` and `references/` but has never touched `docs/guides`. The check enforces byte-identical parity for every guide present in both trees, allows root-only guides (community-overlay and maintainer docs deliberately don't ship to extensions), and rejects plugin-only guides, which can never reach the site or the CLI package. `--sync` copies root to plugin and only ever writes to the plugin tree.
- **Recipe wave-width and cycle checks** (`scripts/check_recipes.py`). The validator now computes the topological wave plan for every recipe and fails when a wave exceeds Claude Code's concurrent-subagent cap (20), warns within 4 of it, and detects dependency cycles that previously surfaced only at runtime as an empty wave. Baseline: widest shipped wave is 16 of 20.
- **`/arckit:build` wave splitting.** The orchestrator now splits any wave wider than 20 at dispatch time rather than assuming the recipe is well-formed — user-authored recipes under `.arckit/recipes/` never pass through CI. A split wave still produces one commit.

### Fixed

- **Plugin-tree guide drift.** `plugins/arckit-claude/docs/guides/mcp-servers.md` was missing the "Optional: MCP per-request timeout" section that four `*-research.md` guides in the same tree link to, leaving a dead anchor; `security-hooks.md` was missing "Restricting web access for research agents" entirely, so the plugin tree shipped no domain-restriction guidance. Both sections backfilled; the two trees now share a heading structure.
- **Cross-reference linter false positive on guide code blocks.** `check_references.py` resolved `${CLAUDE_PLUGIN_ROOT}` references found inside fenced code blocks in `docs/guides/**`. A guide that teaches users to write their own command necessarily *displays* command source, and that sample source references files the reader has not created yet — `custom-commands.md` walks through building an `/arckit:sla` command and tells the reader to create `sla-template.md` as a later step. The linter now blanks fenced blocks (handling nested and variable-length fences, preserving line numbers) for guides only; command, agent, and skill bodies keep full checking including code blocks, because a reference there is real wherever it appears. Surfaced by the new guide-parity sync, which propagated the root copy into the plugin tree where the linter runs.
- **Guide-tree drift resolved across 10 files.** Drift ran in *both* directions, so this was a merge rather than a one-way copy:
  - Root was correct and the plugin copy stale in 7: `autoresearch.md` (missing the entire Stopping Conditions and Self-Harness sections), `mcp-servers.md` (hardcoded "75 slash commands" and "Skills: 1"), `security-hooks.md` / `c4-layout-science.md` / `custom-commands.md` (pre-v6 `arckit-claude/` paths that no longer exist, since plugins moved under `plugins/`), `roles/README.md` and `roles/enterprise-architect.md` (hardcoded "70 commands").
  - The plugin copy was correct and root stale in 3: `pages.md` and `template-builder.md` (both still pointed at a category map in `hooks/sync-guides.mjs`; the real source is `config/guide-groups.mjs`, which `sync-guides.mjs` imports from), and `roles/service-owner.md`, where root documented the service-assessment artefact as `ARC-{PID}-SASS-v*.md` — the registered doc-type code is `SVCASS`, so readers were told to look for a file the command never writes.
- **`CLAUDE.md` step 3 for adding a command pointed at `plugins/arckit-claude/guides/`, a directory that does not exist** (the real path is `plugins/arckit-claude/docs/guides/`). This was the root cause of the drift: the documented workflow sent guide authors somewhere invalid, so the plugin copy was routinely skipped. Step 3 now names the sync command, and a new "Guide Trees" section documents the canonical direction.
- `mcp-servers.md` troubleshooting told users to run `echo $GOOGLE_API_KEY`, printing a live credential to the terminal in a guide that elsewhere highlights key redaction for OFFICIAL-SENSITIVE deployments. Replaced with a presence check that does not echo the value.

### Documentation

- **Claude Code v2.1.201–v2.1.220 adoption** (#580). Refreshed guidance against the current platform:
  - `agents/READER-PATTERN.md` asserted that "subagents cannot spawn other subagents" — true when written, false since nested `Agent` dispatch returned. Rewrote the rationale: the orchestrators stay on the main thread by **choice**, not platform limitation, because the nesting default moved three times in three months (depth 5 in v2.1.172, disabled in v2.1.217, depth 3 in v2.1.219) and any user can disable it with `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1`, which would break a re-homed orchestrator outright rather than degrade it.
  - `CLAUDE.md` model guidance: Opus 5 is the default Opus model; effort support now covers Opus 5 / Sonnet 5 / Fable 5; fast mode applies to Opus 5 and Opus 4.8 only, with Opus 4.7 fast mode removed on 2026-07-24 (Claude Code still treats 4.7 as fast-mode-capable while the API rejects the requests, so it fails silently rather than degrading). Rates corrected to the documented $10/$50 per MTok. Verified against the official model-config and fast-mode docs.
  - `mcp-servers.md`: MCP calls auto-background after 2 minutes (`CLAUDE_CODE_MCP_AUTO_BACKGROUND_MS`, v2.1.212) and how that interacts with a raised `MCP_TOOL_TIMEOUT`; per-server `request_timeout_ms` is honoured again (v2.1.206); failed servers now report HTTP status and error text (v2.1.218).
  - `enterprise-scale.md`: `sandbox.network.strictAllowlist` (v2.1.219) and `sandbox.filesystem.disabled` (v2.1.216) in the security baseline; plugin option values must be set at user or managed scope, since v2.1.207 stopped reading `pluginConfigs` from a repository's `.claude/settings.json`.
  - `security-hooks.md`: sandboxed commands reach the network independently of `WebFetch` rules, and `strictAllowlist` closes that gap.
  - `research.md` / `autoresearch.md`: the session-wide 200-call WebSearch budget and 200/20 subagent budgets (v2.1.212, v2.1.217), which a search-heavy run or a long optimisation loop can exhaust.
- **`build.md` session limits** (#580). Documents the concurrent-subagent (20), per-session subagent (200), and per-session WebSearch (200) caps, and — the point the spike settled — that **all three deny rather than queue**. Verified against the Claude Code v2.1.220 binary: an over-cap spawn throws "Concurrent subagent limit reached ... Do not retry" per excess call. Because the harness is halt-on-fail, an over-wide wave fails rather than running slower. Records the current margin (widest shipped wave 16 of 20, largest total spawn 49 of 200) and notes the ultracode bypass exists but must not be relied on.

## [6.5.0] — 2026-07-27

### Added

- **Kimi Code CLI hooks.** The `arckit-kimi` plugin manifest now wires 16 governance and security hooks (session context injection, prompt and file secret detection, file protection, ARC filename validation, score and Wardley-math validation, provenance stamping, manifest updates, stale-artifact notices, session learner, post-compact rehydrate, and telemetry) through a new `hooks/kimi-hook-adapter.mjs`. The adapter runs each unmodified Claude hook as a child and re-expresses its Claude-shaped output in Kimi's contract (context to stdout on exit 0, blocks to exit 2), so the battle-tested Claude hooks stay byte-for-byte unchanged. Path-scoped hooks carry an adapter-level guard that stands in for Claude's `if:` conditions, which Kimi's flat hook schema cannot express. The translation logic is unit-tested in isolation; the end-to-end wiring is not yet smoke-tested against a live Kimi runtime.
- **Kimi manifest metadata.** `kimi.plugin.json` now carries `author`, `homepage`, `repository`, `license`, `keywords`, and a fuller `interface` block (`longDescription`, `developerName`, `websiteURL`) for the `/plugins` browser.

### Fixed

- **Build Provenance model-id parsing** (#664). `extractModelFromContent` rejected model ids containing a provider prefix or a bracketed context-window suffix (e.g. `claude-opus-4-8[1m]`, bedrock-style `us.anthropic.claude-*`), silently dropping the model from the stamp. Widened the id character class and extracted the pure model/effort helpers into a testable `provenance-model.mjs`.
- Softened the converter's `generate_kimi_plugin_json` note that asserted Kimi supports `headers` on remote MCP servers. Kimi's published schema documents only `url`, so the two keyed servers (`google-developer-knowledge`, `datacommons-mcp`) may not authenticate under Kimi until confirmed on a live instance.
- **Build Provenance effort matrix corrected** (#669). The effort helper ranked `xhigh` above `max`, inverting the official Claude Code ordering (`max` is the deepest tier), and used a single per-model cap that could not represent Opus 4.6 / Sonnet 4.6, which support `max` but not `xhigh`. The stamp therefore recorded the wrong "Effective Effort" for those models: `xhigh` was reported as downgraded to `max`, where the harness actually falls back to `high`. Replaced the single cap with per-model supported sets, fixed the level ordering, and dropped the incorrect Haiku 4.5 entry (Haiku does not support effort). Verified against the official model-config docs (`code.claude.com/docs`).
- Corrected a non-existent `moonshotai/kimi-v3` example id to `kimi-k3` in the provenance model helper (#670).

## [6.4.0] — 2026-07-25

### Added

- **Kimi Code CLI extension** (`arckit-kimi`) — ninth distribution format. Every ArcKit command ships as a Kimi Agent Skill invoked with `/skill:arckit-<command>`, with the six bundled MCP servers declared in `kimi.plugin.json` and `architecture-workflow` auto-loaded at session start. Install by starting `kimi` and running `/plugins install https://github.com/tractorjuice/arckit-kimi.git` at the prompt; scaffold a project with `arckit init --ai kimi`.

### Fixed

- The converter now strips Claude-only `paths:` frontmatter from reference skills it copies into the Mistral Vibe and Kimi Code CLI extensions, matching the stripping already applied elsewhere; the field is meaningless (and previously left dangling) in both non-Claude formats.
- A command reference at the end of a sentence, e.g. `/arckit:stakeholders.`, no longer has the sentence-final full stop swallowed into the command name (which previously rendered `$arckit-stakeholders-` in the Codex extension, and the equivalent in Kimi). The converter's command-name capture now stops at a word boundary; internal dots and hyphens (`wardley.climate`, `security-assessment`) are preserved (#666).

## [6.3.0] — 2026-07-16

### Added

- **arckit-uk-nhs**: DUAA 2025 coverage, hazard-archetype checklist, re-review triggers, and statutory-anchor correction (#646).

### Changed

- Corrected two false claims about the bundled MCP servers in the documentation (#653).

## [6.2.0] — 2026-07-13

### Added

- **Repository plugin.** Added the optional `arckit-repo` plugin, starting with
  `/arckit:repo-docs` to generate and maintain source-grounded, agent-readable
  repository documentation under `docs/repository/`, adapting OpenWiki-style
  targeted discovery and incremental update prompts for ArcKit. It is a
  Claude Code only tooling plugin with no core dependency, following the
  `arckit-fde` shape: it ships via the marketplace but is not converted into
  the non-Claude extensions (#651).

### Changed

- **Reactive external-document context (#580, #644).** Added Claude Code
  `FileChanged` hook coverage for `projects/*/external/` directories so newly
  added or changed evidence is injected into session context without waiting
  for a restart, `/compact`, or another `/arckit:` command.
- **Claude Code minimum-version floor raised to v2.1.200 (#642).** Updated the
  runtime version check, repo/test-repo settings, and docs to require the
  latest v2.1.200 floor for project-scoped plugin loading from git worktrees,
  `claude agents --plugin-dir` agent/skill visibility, and the recent
  background-subagent reliability and hook diagnostics fixes tracked in #580.
- **Claude Code v2.1.200 documentation backlog (#580, #643, #645).** Added
  managed model governance, OTEL assistant-response, MCP auth, safe-mode
  troubleshooting, plugin branch-testing, and ArcKit skill-layout guidance,
  plus a Claude enterprise deployment guide; refreshed stale Claude model
  examples for Sonnet 5-era defaults.
- **DeepBook guide marked proprietary (#651).** `arckit-deepbook` is
  proprietary software in a private repository and is not part of the
  open-source ArcKit distribution. Its guide now carries a Licence and
  Availability section stating that it is not installable from the public
  marketplace and that no rights are granted without written consent.
  Generated books remain the property of whoever generated them.

### Fixed

- **User-config title validation guard (#639).** Added a test asserting every
  plugin `userConfig` entry declares a `title`, so a missing field fails in CI
  instead of breaking `claude plugin validate` and marketplace installs.
- **Removed DeepBook generated content from the public repository (#650).**
  Book drafts, run checkpoints, and a symlink to an absolute path outside the
  repository had been committed. They are untracked and ignored. The ignore
  rule for the symlink had a trailing slash, which does not match a symlink —
  corrected, so the path can no longer be re-added. This also restored a
  green `Lint Markdown` build, which the generated book content had been
  failing.

## [6.1.7] — 2026-07-03

### Fixed

- **Generated extension publishing guard (#638).** Added release preflight
  checks so standalone extension publishing fails before touching remote repos
  when required generated distribution files are missing.

### Changed

- **NHS DCB0129 numbering caveat (#641).** Corrected the clinical-safety
  severity/likelihood caveat so it attributes the `1 = worst` ordinals to
  ArcKit's storage encoding rather than to DCB0129/0160 or the Orange Book.

## [6.1.6] — 2026-07-03

### Fixed

- **Pages overlay guide ordering (#636).** Ordered overlay packs as
  global/framework packs first, followed by country and regional packs in a
  consistent sequence so generated Pages guide indexes are easier to scan.

## [6.1.5] — 2026-07-03

### Fixed

- **Claude plugin manifest validation.** Added the required `title` field to
  the TOGAF ADM and Agent Architecture `default_classification` user-config
  entries so `claude plugin validate` and marketplace installs succeed.

## [6.1.4] — 2026-07-03

### Fixed

- **Pages guide grouping (#633).** Centralized guide section/category metadata
  so plugin operations, overlay packs, community guides, and uncategorised
  items render in predictable Pages guide sections instead of collapsing into
  the generic `Other` bucket.
- **Standalone overlay reference validation.** Updated reference checks and
  shared plugin assets so nested Claude overlay docs resolve bundled and core
  plugin references correctly.

## [6.1.3] — 2026-07-02

### Fixed

- **Codex Pages namespaced invocation (#631).** Updated the Codex pages hooks
  so `$arckit-codex:arckit-pages` receives the same sync-guides statistics as
  `$arckit-pages`, allowing the command to complete without reading generated
  files directly.

## [6.1.2] — 2026-07-02

### Fixed

- **Codex Pages fresh-repo handling (#629).** Updated the generated Codex
  pages command, prompt, and skill to rely on the `sync-guides` hook for
  template and version resolution so `$arckit-pages` no longer requires a
  preinstalled `.arckit` scaffold in a fresh repository.

### Changed

- **Documentation site coverage.** Completed command guide coverage across the
  ArcKit docs and published the TOGAF ADM and agent architecture guide pages.

## [6.1.0] — 2026-06-30

### Added

- **TOGAF ADM and agent architecture overlays.** Added the community
  `arckit-togaf-adm` and `arckit-agent-architecture` plugins, plus the
  supporting doc types, templates, recipes, release wiring, and contributors
  page coverage.

## [6.0.0] — 2026-06-30

### Added

- **Single Claude Code marketplace repo.** Added release tooling and metadata
  so `tractorjuice/arckit-claude` publishes the core plugin plus regional,
  sector, tooling, and supplier overlays from one structured repo.

### Changed

- **Claude marketplace install path.** Updated user-facing documentation,
  test-repo templates, and release guidance to prefer
  `tractorjuice/arckit-claude` for Claude Code installs.

## [5.15.2] — 2026-06-30

### Fixed

- **Discord invite links (#623).** Updated Discord invite links across the
  documentation site.

### Changed

- **Health output documentation (#620).** Clarified that `/arckit:health`
  writes `docs/health.json` as part of its normal reporting flow.
- **Documentation site updates.** Added the ArcKit usage thank-you article and
  GA4 site tag.

## [5.15.1] — 2026-06-29

### Added

- **OpenCode extension metadata.** Added a description to the standalone
  `arckit-opencode` extension manifest.

### Fixed

- **Codex hook runner resolution (#619).** Codex lifecycle hooks now resolve the
  hook runner from `CODEX_PLUGIN_ROOT` or the installed plugin cache instead of
  assuming Codex was started from the extension directory. The converter and
  Codex tests now guard both bundled plugin hooks and generated standalone
  config hooks against cwd-dependent runner paths.
- **Self-Harness utility hardening (#617).** Hardened the Self-Harness support
  utilities added in v5.15.0.
- **Standalone extension release tags (#607).** Fixed extension release
  publishing so standalone extension repos receive release tags consistently.
- **Documentation site rendering.** Corrected SVG font-family syntax in the new
  ArcKit Architects hero image.

### Changed

- **Documentation and article index updates.** Added the ArcKit Architects, OKF,
  and Self-Harness articles, moved ArcKit Architects to the first article slot,
  refreshed article indexes, `llms.txt`, sitemap metadata, getting-started
  assistant coverage, and community footer links.
- **Extension validation coverage (#608).** Added full extension suites to keep
  generated targets aligned with the converter.

## [5.15.0] — 2026-06-19

### Added

- **Self-Harness autoresearch implementation.** Added a Self-Harness enhanced
  autoresearch program based on arXiv:2606.09498v1, plus tracer, weakness-miner,
  harness-proposer, and harness-validator utilities for iterative harness
  improvement.
- **Open Knowledge Format interoperability.** Added `/arckit:export-okf` and
  `/arckit:import-okf` plus shared OKF frontmatter helpers. Export writes copied
  OKF-compatible Markdown bundles without mutating source ARC files. Import scans
  OKF Markdown, writes `.arckit/tmp/okf-import-report.json`, and materializes
  valid non-duplicate entries as `RSCH` review notes by default.
- **Optional OKF source frontmatter stamping.** `provenance-stamp.mjs` can now
  merge OKF metadata into native ARC artifacts when explicitly enabled with
  `ARCKIT_OKF_FRONTMATTER=1` or `.arckit/config.json` containing
  `{ "okfFrontmatter": true }`. Stamping is off by default and idempotent.

### Changed

- **OKF documentation coverage.** Updated remaining extension READMEs, getting
  started docs, guide index, remote-control docs, MCP setup docs, and copied
  dependency matrices so all current documentation surfaces mention the OKF
  import/export workflow consistently.

## [5.14.0] — 2026-06-17

### Added

- **Mistral Vibe CLI extension support (#598).** ArcKit now ships a Vibe
  extension with converted ArcKit skills, Vibe agent TOML, bundled templates,
  scripts, schemas, references, and MCP configuration. The generated payload is
  published to the standalone
  [`tractorjuice/arckit-vibe`](https://github.com/tractorjuice/arckit-vibe)
  repository, matching the existing separate Codex, Gemini, OpenCode, Copilot,
  and Paperclip extension repo model.

## [5.13.2] — 2026-06-17

### Fixed

- **STALE-EXT scans `external/` recursively (#595).** `/arckit:health` now
  includes files nested under project `external/` subdirectories and reports
  their relative paths, instead of only checking direct children. Claude, Codex,
  and Gemini session/context external-document listings use the same recursive
  scan.
- **Documentation site search metadata improved.** The generated site now ships
  refreshed SEO metadata, cache headers, sitemap entries, and the AI CLI harness
  article so search and social previews index the current documentation.
- **External context supports subtitle/transcript files (#600).** Project
  `external/` guidance, scaffolding, and project context handling now include
  `.srt` and `.vtt` transcript files alongside PDFs, Word documents, Markdown,
  images, CSV, and SQL references.
- **Manifest auto-update tolerates legacy entries without `documentId` (#601).**
  `hooks/update-manifest.mjs` now deduplicates existing manifest entries by
  `documentId` when present and falls back to the entry path basename when
  older `docs/manifest.json` rows omit `documentId`, avoiding non-blocking
  PostToolUse warnings after `/arckit:principles` writes global artifacts.

## [5.13.1] — 2026-06-11

### Changed

- **Claude Code minimum-version floor raised v2.1.156 → v2.1.172.** v2.1.172 fixed wildcard-domain `WebFetch` permission rules (`WebFetch(domain:*.gov.uk)`) that never matched subdomains on earlier clients — the exact shape ArcKit's security-hooks guide recommends for confining research-agent traffic in OFFICIAL-SENSITIVE deployments, so the floor makes that shipped guidance actually hold. v2.1.172 also carries the Claude Fable 5 runtime (GA in v2.1.170); ArcKit defaults to the latest model tier. Updated every floor reference: `version-check.mjs` (`MIN_CLAUDE_CODE_VERSION` + warning bullets), `CLAUDE.md`, `README.md`, `docs/guides/enterprise-scale.md` (`requiredMinimumVersion` example), `hooks/README.md`, and the repo/test-repo `.claude/settings.json` `minimumVersion` (#593).

## [5.13.0] — 2026-06-10

### Added

- **arckit-uk-gcloud** (13th marketplace plugin) — Proprietary, Claude-Code-only supplier-side G-Cloud bid-authoring overlay: 11 commands (supplier-profile, service-design, sdd-lot1/2/3, declaration, pricing, security, gcloud-competitors, review, submission-pack), 8 doc-types (SUPP/SVCD/SDD/DECL/PRIC/SECA/GCMP/GCRV), 3 skills (gcloud-framework, cloud-security, sfia-skills), and the uk-gcloud-submission build recipe. Requires arckit core. Ported from the standalone gcloud-kit plugin. Not distributed to the non-Claude extension formats (proprietary).

## [5.12.1] — 2026-06-10

### Fixed

- **Secret scanner no longer false-positives on code/IaC references to secrets**
  (#590). The generic key-value rules in `secret-file-scanner.mjs` and
  `secret-detection.mjs` matched any non-whitespace value, so legitimate
  assignments that *reference* a secret rather than hardcoding it —
  `secret = module.sm.secret_ids["x"]` (Terraform), `password = var.db_password`,
  `api_key = process.env.API_KEY`, Pulumi `config.requireSecret(...)`, Kubernetes
  `secretKeyRef.name`, CDK `Token.fromAsset(...)` — were blocked. A structural
  reference guard now exempts values that are an identifier followed by a property
  access, index, or call, or a `${...}`/`$(...)` interpolation. Literal/unquoted
  secrets and provider token formats (`sk-`, `ghp_`, `AIza`, PEM, …) are still
  caught. The two hooks' pattern libraries were realigned to be byte-identical and
  are now covered by `tests/plugin/scanner-reference-guard.test.mjs`, which also
  guards against future drift between them.

## [5.12.0] — 2026-06-09

### Added

- **`arckit-fde` plugin (12th marketplace plugin)** — a lean, Claude Code only ArcKit
  plugin with one command, `/arckit-fde:create`, that interviews the user and renders a
  brandable, GitHub-Pages-ready Forward Deploy Engineering consulting website into `docs/`.
  Clone-and-substitute templates (scalar `{{TOKEN}}`s plus `<!-- BEGIN/END -->` list
  regions; brand colour via a single `:root` CSS custom property), `uk-public-sector` and
  `generic` market presets, a saved `fde-site.config.yaml` for repeatable re-renders, and
  discovery metadata (`llms.txt`, `sitemap.xml`, `robots.txt`, `.nojekyll`). Not wired into
  the converter (Claude-only), no governance doc-types, no dependencies. Includes a
  `scripts/tests/test-fde-templates.mjs` consistency guard and a launch article. The
  officially-maintained command baseline is unchanged; `/arckit-fde:create` is a tooling
  command.

## [5.11.2] — 2026-06-08

### Changed

- **Generated non-Claude extension dirs moved under `extensions/`.** The five converter-output dirs (`arckit-codex`, `arckit-opencode`, `arckit-copilot`, `arckit-gemini`, `arckit-paperclip`) now live under `extensions/` instead of the repo root, decluttering the top level and mirroring the `plugins/` grouping used for Claude Code plugin sources. The dirs remain gitignored generated content (only hand-authored files per extension are tracked); `arckit-claude` is still the single source of truth — run `python scripts/converter.py` after pulling. Build tooling (`scripts/converter.py`, `scripts/bump-version.sh`, `scripts/push-extensions.sh`), packaging (`pyproject.toml` shared-data, CLI data-path resolution — installed wheel layout now `share/arckit/extensions/<ext>`), CI, tests and docs were updated accordingly. Published-extension repos and install commands are unchanged.

## [5.11.1] — 2026-06-07

Maintenance release — repository restructure and hygiene only. **Plugin content is unchanged**; installation and usage are identical to 5.11.0.

### Changed

- **Plugin sources moved under `plugins/`** (#585). All 11 Claude Code plugin source directories (`arckit-claude` + 10 community overlays) now live under `plugins/` (e.g. `plugins/arckit-claude/`); `marketplace.json` points each entry at `./plugins/<name>`. The generated, gitignored non-Claude extension dirs stay at the repo root. Release tooling, CI, tests and docs were updated accordingly.
- **Generated distribution formats are no longer tracked** (#581). The five non-Claude extension dirs (`arckit-codex`, `arckit-opencode`, `arckit-copilot`, `arckit-gemini`, `arckit-paperclip`) are regenerated by `scripts/converter.py` and published to their own repos by `scripts/push-extensions.sh`, so their ~2,600 generated files are now gitignored rather than committed. `arckit-claude` is the single source of truth — run `python scripts/converter.py` after pulling.
- Gitignored the `docs/superpowers/` dev-workflow process artefacts (#583); noted that `tools/wardley-lsp/` now lives in its own repository (#582).

### Removed

- **`docs/proposals/`** confidential partnership material removed from the public repo and gitignored (#584).

## [5.11.0] — 2026-06-05

### Added

- **End-of-turn traceability nudge** (#578). The `Stop` hook (`session-learner.mjs`) now emits one gentle, non-blocking next-step suggestion via `hookSpecificOutput.additionalContext` when a session's commits leave a curated traceability-chain gap — `REQ`→no `TRAC` (`/arckit:traceability`), `STKE`→no `REQ` (`/arckit:requirements`), `REQ`→no `DATA` (`/arckit:data-model`), `ADR`→no `DIAG` (`/arckit:diagram`). It reacts to the just-finished turn, distinct from the SessionStart stale-artifact monitor and `/arckit:navigator`/`health`. Version-gated to Claude Code v2.1.163+ (older clients treat a `Stop` `additionalContext` as a hook error): `version-check.mjs` persists the detected client version to `.arckit/memory/.cc-version` at SessionStart and the nudge stays silent below the gate, on `StopFailure`, or when `ARCKIT_NO_NUDGE` is set. The decision logic is the pure, unit-tested `selectNudge` in `session-nudge.mjs`.
- **Per-agent telemetry attribution** (#579). `telemetry.mjs` stamps `agent_id`/`agent_type` (Claude Code v2.1.145+) onto latency and MCP records when a tool runs inside a subagent, so the session summary and `docs/telemetry.json` now break tool activity down **by agent** (e.g. `arckit-research` vs the main thread). New pure `telemetry-rollup.mjs` (`summariseTelemetry`/`rollupTelemetry`) adds a `byAgent` breakdown and the `/arckit:pages` "Recent Sessions" panel surfaces the busiest subagent. `parent_agent_id` is not exposed to hooks, so activity is attributed per agent rather than reconstructing the dispatch tree.
- **`minimumVersion` floor guidance** (#575). The below-floor `version-check.mjs` warning now recommends adding `"minimumVersion"` to `.claude/settings.json` so background auto-updates / `claude update` cannot drift below ArcKit's Claude Code floor — distinct from the org-only managed `requiredMinimumVersion`. Dogfooded in this repo and the test-repo scaffold.

### Changed

- **Documentation — Claude Code v2.1.161–v2.1.163 adoption** (#576). New "Fleet & Version Governance (managed settings)" section in the enterprise-scale guide (`requiredMinimumVersion`/`requiredMaximumVersion`, `pluginSuggestionMarketplaces`, `OTEL_RESOURCE_ATTRIBUTES`); the MCP guide notes the sub-1000 ms per-server `timeout` floor and that `claude mcp` now redacts secrets; the autoresearch guide documents `--fallback-model`; the security-hooks guide documents scoping research-agent `WebFetch` to approved domains; the custom-commands guide documents the `\$` literal-dollar escape; `/plugin list --enabled` noted in the install guide.
- **Documentation — effort-tier accuracy** (#577). Corrected the `effort:` frontmatter description: `max` is supported on Opus 4.6/4.7/4.8 and `xhigh` is the tier Opus 4.7/4.8 add. Verified ArcKit's `effort: max` commands run as `max` on Opus 4.8 (no code change needed).

## [5.10.0] — 2026-06-04

### Added

- **AU Federal visual-evidence enrichment** (derived from #569). The `arckit-au` Federal commands and templates now compose with ArcKit's existing architecture and evidence tooling — `/arckit:diagram`, `/arckit:dfd`, `/arckit:data-model`, `/arckit:servicenow`, `/arckit:risk`, `/arckit:traceability`, `/arckit:graph-report` and `/arckit:maturity-model` — via embedded enrichment handoffs and an "ArcKit Architecture Evidence Map" section in each command. A standard **Visual Evidence Decision Rule** is applied across all ten Federal templates: generate companion visuals only when the evidence has enough structure for real nodes and relationships; generate a clearly marked draft visual with `Pending Input` labels when evidence is partial but structurally useful; otherwise record a **Visual Evidence Gap** and list the minimum inputs needed. The guidance stays cross-sector (SOCI/OT is not made energy-specific). The `au-federal` recipe gains default visual/evidence targets (DIAG, DFD, ServiceNow, maturity, traceability) and a `graph-report` post-build hook, plus synthetic eval fixtures for the complete / partial / sparse evidence scenarios.
- **`MMOD` (Maturity Model Assessment) doc-type registered.** The core `/arckit:maturity-model` command has always emitted `ARC-*-MMOD-*` document IDs, but `MMOD` was never registered in `config/doc-types.mjs` or the `/arckit:pages` allow-list, so maturity artefacts were not recognised by graph-inject or the documentation site. Registered as a regime-neutral `Governance` type (severity `HIGH`, matching sibling governance types such as `RISK` and `TRAC`).

### Fixed

- **`findRepoRoot` no longer mis-detects an unrelated `projects/` directory as the repo root** (#572). Hooks now treat a `projects/` directory as the ArcKit repo root only when it contains a numbered project entry (`NNN` / `NNN-…`, e.g. `000-global`), so an empty or unrelated `projects/` higher up the tree is ignored. Also normalises Windows path separators in `allow-plugin-internals` so the plugin-internals allowlist works on Windows. Adds a dedicated `findRepoRoot` unit test, wired into CI.

### Changed

- **All command cross-references standardised on the colon namespace `/arckit:<command>`** (~5,600 references across ~600 files). This matches the official Claude Code plugin invocation syntax (plugin skills use a `plugin-name:skill-name` namespace) and replaces the previous mixed convention where templates, guides, the README, scripts and several overlays used the non-runnable dot form `/arckit.<command>`. Wardley sub-commands correctly keep the dot before the sub-command (`/arckit:wardley.gameplay`). File paths and the Codex/OpenCode `arckit.<name>.md` filenames are unaffected; Codex (`$arckit-<command>`) and Copilot (`/arckit-<command>`) per-target forms are unchanged. `CLAUDE.md`, `AGENTS.md` and `CONTRIBUTING.md` are corrected (they had wrongly documented Claude and OpenCode as using the dot form). A CI guard (`scripts/standardise-colon.py --check`) now fails the build if a dot-form reference is reintroduced. Historical CHANGELOG entries and published articles are intentionally left as written.

## [5.9.2] — 2026-06-03

### Fixed

- **`CMPT` and `TNDR` now sequence correctly in `generate-document-id.sh`** (#566). The bundled helper hardcoded `MULTI_INSTANCE_TYPES` without `CMPT` or `TNDR` (both added in 5.9.0), so `/arckit:competitors` and `/arckit:tenders` received document IDs with **no sequence number** (e.g. `ARC-001-CMPT-v1.0`) and collided on every run. The plugin copy (`arckit-claude/scripts/bash/`) — the one the plugin cache actually executes — had drifted from the already-fixed CLI copy (`scripts/bash/`), despite the script's own "keep in sync with `doc-types.mjs`" comment. Added `TNDR CMPT` after `DSCT` to match `config/doc-types.mjs MULTI_INSTANCE_TYPES` and regenerated the codex / copilot / opencode / gemini copies via the converter.

### Changed

- **Writer-subagent writes pre-authorised in the dev repo** (#566). The five writer subagents (`competitors` / `tenders` / `gov-reuse` / `datascout` / `grants`) hold `Write`/`Edit` but run non-interactively, so a gated `Write` is auto-denied — a subagent cannot surface an approval prompt. Added scoped `Write(//workspaces/arc-kit/projects/**)` + `Edit(...)` rules to `.claude/settings.json`. Least-privilege: the writers have no web/MCP tools and the orchestrator schema-validates payloads before they run, so this only authorises the boundary the reader/writer split already enforces.

## [5.9.1] — 2026-06-03

### Fixed

- **All MCP-backed subagents can now reach their plugin MCP servers** (#564, #565). `/arckit:tenders` and `/arckit:competitors` (#564), and then every other MCP-backed agent (#565), were falling through to empty/degraded paths because their reader/research subagents could not call the bundled MCP servers. Two root causes, both required, confirmed against the Claude Code docs:
  - **Tool-name prefix.** Plugin-bundled MCP tools surface at runtime as `mcp__plugin_arckit_<server>__<tool>`, but the agents' `tools:` allowlists used the bare `mcp__<server>__` form, which matches nothing in a subagent allowlist. Prefixed the tool names in 8 agents: `arckit-tenders-reader` (#564) plus `arckit-aws-research`, `arckit-azure-research`, `arckit-gcp-research`, `arckit-gov-code-search`, `arckit-gov-landscape`, `arckit-gov-reuse-reader`, `arckit-datascout-reader` (#565).
  - **Deferred servers don't reach subagents.** A deferred (non-`alwaysLoad`) plugin MCP server is not injected into subagent context — only the main agent can load it on demand — so a subagent needs `alwaysLoad: true` to see it. Added `alwaysLoad` to `uk-tenders` (#564), `govreposcrape`, `google-developer-knowledge` and `datacommons-mcp` (#565), joining `aws-knowledge` / `microsoft-learn` which already had it. For the two keyed servers, a keyless user's session attempts the connection at startup; per the docs an auth failure marks the server failed and the session continues, bounded by the 5s connect timeout.
- **Codex extension `sync-guides.mjs` drift** (#562). Re-synced the hand-maintained `sync-guides.mjs` between `arckit-claude` and `arckit-codex` — restored the NHS clinical-safety block and the `{{REPO_OWNER}}` substitution that had drifted out of the Codex copy.

### Changed

- **Per-page canonical / Open Graph metadata for arckit.org viewers** (#561), plus the `pages-template.html` head, so generated documentation sites and the article viewers emit correct canonical and OG tags.
- **`/arckit:start` workflow-trigger note** corrected for the Claude Code v2.1.160 `workflow` → `ultracode` keyword rename (#522 item 59, #560).

## [5.9.0] — 2026-06-02

### Added

- **`/arckit:competitors` — Competitor Landscape** (#556). Rival suppliers, awarded-value market share, head-to-head and concentration analysis from the same ~677,000 UK contracting processes as `/arckit:tenders`. Shares the `arckit-tenders-reader` subagent (same MCP reader, different orchestrator/writer lens). Outputs `CMPT` artefact; feeds into `risk` (supplier-concentration/single-supplier-dependency risk), `sobc` (market-context benchmark), `research` (award-evidence grounding), `score` (Company Experience evidence) — all regime-gated handoffs under `governance_framework: UK Gov`.
- **Assurance wiring — TNDR/CMPT artefacts** (#556). Four existing commands now consume TNDR and/or CMPT artefacts as optional inputs: `risk` (supplier-concentration risk section), `sobc` (Economic Case market-context benchmarks), `research` (award-evidence grounding in the build-vs-buy analysis), `score` (Company Experience evidence in the vendor-evaluation scorecard). All wiring is regime-gated (UK Gov `governance_framework`) and added as optional `handoffs:` to the producing commands, plus `## Context` blocks in the consuming commands.
- **`/arckit:tenders` — Procurement Market Intelligence** (#556). Award-value benchmarks, top suppliers, incumbency and concentration from ~677,000 UK contracting processes (Find a Tender Service, Contracts Finder, Public Contracts Scotland, Sell2Wales, eTendersNI). Three-tier reader/orchestrator/writer subagent split; reader allowlists 7 read-only tools; `query_sql` never allowlisted (prompt-injection surface). Outputs `TNDR` artefact; feeds into `sobc` (Economic Case benchmarks), `risk` (concentration risk), `research` (build-vs-buy context). Shares `arckit-tenders-reader` with `/arckit:competitors`.
- **`uk-tenders` bundled MCP server** (#556). Keyless `http` MCP at `https://tenders.run.cns.me/mcp`, deferred (no `alwaysLoad`). 11 tools; 7 allowlisted by `arckit-tenders-reader`; `query_sql` documented-only and never allowlisted. Nightly refresh, best-effort single Cloud Run, no formal SLA — degrades gracefully. Data re-published under OGL v3.0.
- **`TNDR` + `CMPT` doc-types** (#556). `TNDR` (Procurement Market Intelligence, regime UK) and `CMPT` (Competitor Landscape, regime UK) registered in `config/doc-types.mjs` and `commands/pages.md`. Both now live.

## [5.8.0] — 2026-06-01

### Added

- **`arckit-au-energy` community overlay — first Australian sector overlay (11th marketplace plugin).** Adds the Australian Energy Sector overlay as a standalone sector plugin layered on the `arckit-au` jurisdiction baseline, mirroring how `arckit-uk-finance` / `arckit-uk-nhs` layer sectors on the UK baseline (rather than bundling the sector menu inside the jurisdiction overlay). Two commands — `au-aescsf` (AESCSF maturity assessment) and `au-energy-compliance` (AER ring-fencing, AEMC NER/NGR, AEMO interfaces, DERMS/DOE, CSIP-AUS, SOCI escalation) — plus the `au-energy` build recipe (22 targets, optional default-off `SERVICE_INVENTORY`). The recipe composes federal-layer targets (`AU_E8`, `AU_ISM`, `AU_OT`, `AU_SOCI`, `AU_PIA`, `AU_NDB`) from `arckit-au`, so the plugin manifest declares dependencies on **both** `arckit` core and `arckit-au` — the marketplace's first community→community plugin dependency. Doc types `AUAESCSF` + `AUENERGY` (regime AU, HIGH severity). Ships public synthetic evaluation fixtures (`tests/fixtures/au-energy/`) — an applicable DNSP case and a non-SOCI supplier negative case — with deterministic pytest coverage. Register/evidence-heavy energy review composes existing skills (`data-model`, `servicenow`, `dfd`, `diagram`, `risk`, `maturity-model`, `traceability`, `graph-report`) instead of a new inventory command. Original work by @royster70 (#549), repackaged from a stacked-on-#539 draft into a clean standalone sector plugin. Also corrected the `arckit-au` marketplace description from "8 commands" to "10 commands" (OT security + SOCI/CIRMP landed in #539).
- **govreposcrape dependency-intelligence tools wired into the gov agents** (#550). Following the upstream expansion of the `govreposcrape` MCP server from 1 tool to 9, two of the new dependency-intelligence tools are now consumed by ArcKit:
  - **`dependency_compare` → `/arckit:gov-reuse`.** The `arckit-gov-reuse-reader` subagent runs pairwise dependency-overlap between candidate repositories that share a capability and emits the results in a new optional `dependency_comparisons` array on the gov-reuse handoff schema. The orchestrator (`commands/gov-reuse.md`) uses overlap ≥ 60% to collapse near-duplicate / forked candidates — keeping the higher-scored repo as the primary recommendation and avoiding double-counting effort savings — and the writer renders a new **Dependency Overlap Analysis** section in the GOVR artefact. Reader budget capped at 3 `dependency_compare` calls / 5 comparison entries per dispatch.
  - **`vulnerability_exposure` → `/arckit:gov-landscape`.** The `arckit-gov-landscape` agent now scans the domain's major organisations and dominant packages for known-CVE blast-radius (via the SBOM graph + live OSV.dev) and renders a new **Supply-Chain & Vulnerability Exposure** section (exposure by organisation, exposure by dominant package, end-of-life flags). Flagged as a landscape-level signal, not a per-repo audit — points users to `/arckit:secure` / `/arckit:risk` for adoption decisions.
  - Both tools added to the respective agents' `tools:` frontmatter allowlists. `docs/MCP-CATALOGUE.md` updated to mark them as consumed (17 of 23 tools now wired). Non-Claude formats regenerated via `scripts/converter.py`.
- **Cross-sector OT security and SOCI/CIRMP commands added to the `arckit-au` federal overlay** (#539), taking it to 10 commands. `au-ot-security` (ASD operational technology cyber security assessment for connected OT/ICS/SCADA environments) and `au-soci-cirmp` (SOCI Act Critical Infrastructure Risk Management Program governance + evidence pack). Both are general Australian critical-infrastructure capabilities — optional default-off `AU_OT` / `AU_SOCI` targets in the `au-federal` recipe — and are reused (not redefined) by the new `arckit-au-energy` overlay. Doc types `AUOT` + `AUSOCI` (regime AU, HIGH severity).

### Fixed

- **Windows validation paths** (#548). Normalised plugin-root path comparisons in `allow-plugin-internals.mjs` and the generated `arckit-codex-hook.mjs` (`\` → `/` before prefix-matching, a no-op on POSIX) so the `isUnderPluginRoot` gate works on Windows; imported `doc-types.mjs` via `pathToFileURL()` in the dual-registration validator so Node ESM dynamic import works on Windows absolute paths. Also ignores local `.agents/skills/` and `.claude/worktrees/` dev folders.

### Changed

- **Removed references to the retired `tractorjuice/arckit-book` repository** (#536/#554). The repo is no longer available, so the README link 404'd. Dropped the "ArcKit Book" section from `README.md` and repointed the `.devin/wiki.json` authoritative-overview note at `CLAUDE.md` + `README.md` (the live canonical sources). Historical CHANGELOG entries recording the original move (#324/#325) left intact.
- Documentation: noted Claude Code v2.1.157's "workflow" keyword trigger on the start guide (#552); split the homepage stat cards into Jurisdictions / Sectors / Agents (#547).

## [5.7.0] — 2026-05-29

### Fixed

- **US regime registration** (#545, #546). `regime: 'US'` was declared on 10 doc-types (FedRAMP/FISMA/NIST 800-53/CISA Zero Trust/ICAM/AI RMF/PIA/SBOM) but `'US'` was missing from the exported `REGIMES` array and `REGIME_LABELS` in `arckit-claude/config/doc-types.mjs`. The sole consumer, `hooks/graph-inject.mjs`, iterates `REGIMES` directly, so US compliance artefacts were silently dropped from the "Compliance Artifact Presence" listing and never scored in the readiness scorecard despite validating on disk. Added `'US'` + `US: 'USA Federal'`. Same failure class as the CA omission fixed in #441.
- **`arckit-uk-finance` restored to extension conversion** (#546). `scripts/converter.py` `PLUGIN_SOURCES` omitted `arckit-uk-finance`, so its four `uk-fs-*` commands were absent from all five non-Claude extensions (Codex/OpenCode/Gemini/Copilot/Paperclip) from v5.3.0 onward. Added it and regenerated every extension. Also mirrored the eight `uk-fs` templates into `.arckit/templates/` (CLI package data — `arckit init` users had missed them) and removed a stray tracked `arckit-uk-finance/templates/.gitkeep` the converter was copying into extension dirs as noise.
- Refreshed stale overlay-enumeration lists in the test suite (`tests/plugin/test_template_consistency.py`, `tests/paperclip/test_commands_json.py`, `tests/codex/test_codex_extension.py`) to include the `us` / `uk-finance` / `uk-nhs` overlays.

### Added

- **Regime-registration guard test** (`scripts/tests/test-regime-registration.mjs`, wired into CI `lint-markdown.yml`). Asserts every declared doc-type `regime:` is present in both `REGIMES` and `REGIME_LABELS` — the invariant whose absence let the US gap (and the earlier CA gap) ship silently.

## [5.6.0] — 2026-05-29

### Changed

- **Minimum Claude Code version bumped to v2.1.156** (from v2.1.144). The new floor pulls in two Opus 4.8-era improvements ArcKit now depends on: the **v2.1.156** fix for Opus 4.8 thinking blocks being modified and causing API errors (relevant to `/arckit:*` commands and the research agents that use extended thinking), and **v2.1.154** which shipped Opus 4.8 GA plus the `defaultEnabled` plugin manifest field (below). Updated in `arckit-claude/hooks/version-check.mjs`, `README.md` (install note, "Why v2.1.156?" callout, requirements line), `CLAUDE.md` (monitors floor note), and `docs/getting-started.html`.
- **Opus 4.7 → Opus 4.8 documentation refresh** (items 43/44 of #522). `CLAUDE.md` now describes the `effort:` `xhigh` tier as covering Opus 4.7 and 4.8 (4.8 defaults to `high`) and the `/fast` backing model as Opus 4.8 as of v2.1.154 (was 4.7 on v2.1.142–v2.1.153). The `start.md` getting-started guide's token-constrained recommendation updated from "Opus 4.6 or 4.7" to "Opus 4.7 or 4.8" across all distribution copies. (Historical feature-gate references to Opus 4.7 in the README "Why?" callouts and `version-check.mjs` are intentionally left as-is — they record which version first shipped 4.7's `xhigh`/`/context`.)

### Added

- **`defaultEnabled: false` on all 9 community overlays** (`arckit-uae`, `arckit-fr`, `arckit-ca`, `arckit-eu`, `arckit-at`, `arckit-au`, `arckit-us`, `arckit-uk-finance`, `arckit-uk-nhs`). Adopts the Claude Code v2.1.154 plugin manifest field so installing the marketplace surfaces the overlays without auto-enabling all nine. Users now opt in to only the jurisdiction or sector they need; core `arckit` stays default-enabled. Formalises the "install only what you need" model already documented in `CLAUDE.md`. Addresses item 42 of #522.

### Fixed

- **UK accessibility target corrected from WCAG 2.1 AA to WCAG 2.2 AA.** UK public sector bodies are now monitored against WCAG 2.2 AA — GDS has tested against 2.2 since October 2024, and the *Public Sector Bodies (Websites and Mobile Applications) Accessibility (Amendment) (EU Exit) Regulations 2022* (SI 2022/1097) replaced the fixed WCAG version reference with a rolling reference to "the latest published version of WCAG" (currently 2.2). The `/arckit:service-assessment` command (GDS Service Standard Point 5 evidence checks) and several core templates were still hard-coded to "WCAG 2.1 AA", causing generated UK artefacts to cite the superseded standard. Updated: `service-assessment` (5 references), `backlog` command, and the `requirements`, `sow`, `research-findings`, `platform-design`, and `backlog` templates, plus the NHS example on `docs/use-cases.html`. Non-Claude formats regenerated via `scripts/converter.py`.
  - **Jurisdictional overlays intentionally left unchanged** (verified against current 2026 mandates): France `fr-dinum` correctly maps RGAA 4.1.2 → WCAG **2.1** AA (RGAA 5 / 2.2 expected end-2026, not yet in force); Canada `ca-gc-digital-standards` correctly anchors WCAG **2.1** AA via CAN/ASC-EN 301 549:2024; Australia `au-dss` already targets WCAG **2.2** AA (Digital Experience Policy, 1 Jan 2025).

## [5.5.0] — 2026-05-28

### Brand reposition

Significant identity refresh. No functional changes to commands, agents, hooks, or recipes — purely brand surfaces, assets, and positioning copy.

### Changed

- **Tagline**: "Enterprise Architecture Governance & Vendor Procurement Toolkit" → **"The Enterprise Architecture Governance Harness"**. Drops the loaded "Toolkit" category and elevates "Harness" — the structural metaphor that better matches how ArcKit actually behaves (it harnesses an AI assistant against a template-driven governance frame). Updated across every brand surface: root `README.md`, plugin `plugin.json`, marketplace `marketplace.json`, Gemini extension JSON, Codex / Copilot / OpenCode / Paperclip READMEs, `CLAUDE.md`, `docs/llms.txt`, `docs/index.html` (meta description + OG + Twitter + JSON-LD + footer + hero), all 10 docs `*.html` pages, all 6 start guides, the published article on government code discovery, the FDE pitch deck, the business plan, the CLI `__init__.py` docstring + `TAGLINE` constant + Typer help text, and the SDG repo scaffold script.
- **Category positioning**: "Architecture · Vendor Procurement · Compliance" → **"Strategy · Architecture · Delivery · Assurance"**. Reflects the actual 71-command surface, where procurement is one cluster of ~6 commands among seven; the new four-bucket framing makes Strategy (principles/SOBC/risk/Wardley/roadmap/story/framework), Architecture (ADRs/diagrams/HLD-DLD/data-mesh-contract/platform-design/data-model/backlog/servicenow), Delivery (devops/mlops/finops/operationalize/pages/presentation), and Assurance (analyze/conformance/traceability/health/navigator/maturity-model + all compliance commands) each load-bear an equivalent share of the surface. Procurement (sow, dos, evaluate, score, gcloud-*) is preserved as functional content — the SOW command, plan-template Gantt phases, procurement guide, use-case index entry — but no longer leads positioning.

### Added

- **New logo family — Bracket-B2**. Replaces the previous arc-with-three-nodes "arc-kit" mark. Built from three semantic elements that depict an AI harness: angle brackets `⟨ ⟩` (harness frame / prompt structure), inner caret `^` (prompt indicator), linchpin cursor (teal terminal anchors flanking a navy centre pin — the AI output baseline). Selected from six concept directions explored under `docs/assets/concepts/` (Bracket A/B/C, Linchpin A/B, Hybrid) and three Bracket-B grafts (B1 anchor-nodes / B2 linchpin-cursor / B3 linchpin-fan). Full asset family in production paths: `ArcKit_Mark_Light/Dark.svg`, `ArcKit_Logo_Horizontal_Light/Dark.svg`, `ArcKit_Logo_Stacked_Light/Dark.svg`, `arckit-banner-light/dark.svg`, `og-card.svg`, `favicon.svg` (large, navy 96-radius tile), `favicon-small.svg` (16/32 stripped variant).
- **Dark banner** — `arckit-banner-dark.svg` was missing from the library entirely. Added.
- **OG card** — `docs/assets/og-card.svg` 1200×630 hero with the new mark, wordmark, tagline, and four-bucket subtitle. Replaces `docs/og-image.png` content so the existing `https://arckit.org/og-image.png` URL serves the new design without breaking inbound shares.
- **Favicon set** — `favicon.svg`, `favicon-512.png`, `favicon-192.png`, `favicon-32.png`, `favicon-16.png`, plus a simplified `favicon-small.svg` for the 16/32 sizes. Wired into all 10 docs `*.html` pages via `<link rel="icon">` block placed after each page's canonical link.
- **Render script** — `scripts/render-brand-pngs.py` (uses `cairosvg`) regenerates all 22 PNG exports from the SVG sources. Run after any SVG edit to keep raster exports in sync.
- **Concept directory retained** — `docs/assets/concepts/` (six initial concept thumbnails + three B-grafts + `v2/` full Bracket-B2 family pre-promotion) kept in-repo as design source-of-truth for future iteration.
- **Brand-motif documentation** — `docs/assets/README.md` "Brand motif" section rewritten to describe the Bracket-B2 design and its colour-role assignments (`#0B1F33` navy for structure, `#1ED3C6` teal for the AI/active layer).

### Changed (external)

- GitHub repo description updated via `gh repo edit` to match the new tagline.
- **Not done by this release**: GitHub social-preview image. The repo's social-preview image is not exposed via `gh` CLI or REST API. Upload `docs/assets/og-card.png` manually at GitHub → Settings → General → Social preview.

## [5.4.0] — 2026-05-27

### Fixed

- **`desktop_notifications` SessionStart hook no longer raises `plugin option "desktop_notifications" isnt set` on fresh installs.** The `${user_config.desktop_notifications}` argv substitution in `arckit-claude/hooks/hooks.json` aborts the hook when the user has never set the field, even with a `"default": "false"` declared in the userConfig (the default does not propagate through argv substitution on at least some Claude Code versions). The hook now reads the value from the `CLAUDE_PLUGIN_OPTION_DESKTOP_NOTIFICATIONS` env var — the documented parallel access path — which degrades cleanly to `undefined` when the field is unset. Opt-in behaviour for users who set `desktop_notifications: "true"` is unchanged.
- **`/arckit:pages` now surfaces NHS clinical-safety artefacts**. Marcus Baw's `SAFETY.md` / `SAFETY-CASE.md` / `HAZARD-LOG.md` files (and their `clinical-safety/deployment/` companions from `/arckit:uk-nhs-dcb0160`) deliberately do not carry the `ARC-` prefix, so they were skipped by the manifest scanner in `arckit-claude/hooks/sync-guides.mjs`. The scanner now picks up any `.md` file in `projects/{NNN}/clinical-safety/` and `projects/{NNN}/clinical-safety/deployment/` under category `Clinical Safety`, using the file's first heading as the title. Marcus's filenames are preserved verbatim — only the manifest entry is added.

### Added

- **`arckit-uk-nhs` community plugin** — second **sector-specific** ArcKit overlay (following [`arckit-uk-finance`](#530--2026-05-27) which shipped in v5.3.0; jurisdiction overlays continue to cover legal territories). 4 commands covering NHS clinical safety (`uk-nhs-dcb0129` manufacturer, `uk-nhs-dcb0160` deployer), NHS DTAC v3 (`uk-nhs-dtac`), and UK MDR 2002 + EU MDR 2017/745 software-as-medical-device classification (`uk-mdr-classification`). Adopts [Dr Marcus Baw's SAFETY.md spec](https://github.com/pacharanero/SAFETY.md) verbatim for DCB0129/0160 file naming and YAML-frontmatter hazard log (3-file output: `SAFETY.md`, `SAFETY-CASE.md`, `HAZARD-LOG.md` inside `projects/{NNN}/clinical-safety/`). Closes part of #424.
- **`uk-nhs-clinical-safety` build recipe** (44 targets across 8 build waves) — composes with the UK SaaS baseline rather than replacing it (NHS digital products still need TCoP, Secure by Design, DPIA, ATRS).
- **2 new doc-type codes** registered in `arckit-claude/config/doc-types.mjs`: `NHSDTAC`, `NHSMDR`. Both regime `UK`, category `Compliance`, severity `HIGH`. Dual-registered in `arckit-claude/commands/pages.md` allow-list per existing dual-registration pattern.
- **Spec doc and decision log** at [`docs/superpowers/specs/2026-05-19-uk-nhs-overlay-design.md`](docs/superpowers/specs/2026-05-19-uk-nhs-overlay-design.md) — every locked decision traces back to its source; §0 written specifically for Marcus Baw to review before committing as proposed domain co-maintainer.

### Changed

- **Top-level command count** moves from **139** to **143** (71 official + 72 community-contributed). Community count: `arckit-uae` 12 + `arckit-fr` 12 + `arckit-ca` 12 + `arckit-eu` 7 + `arckit-at` 3 + `arckit-au` 8 + `arckit-us` 10 + `arckit-uk-finance` 4 + `arckit-uk-nhs` 4 = 72.
- **`scripts/bump-version.sh`** — added `arckit-uk-nhs` to jurisdictions loop and to verification output.
- **`scripts/converter.py`** — added `arckit-uk-nhs` to `PLUGIN_SOURCES`. All extension formats (Codex Extension, Codex Skills, OpenCode CLI, Gemini CLI, Copilot, Paperclip) now include the 4 NHS commands.
- **`.claude-plugin/marketplace.json`** — added 10th plugin entry for `arckit-uk-nhs` (alongside `arckit-uk-finance` from v5.3.0).

### Notes for Marcus Baw

Marcus's SAFETY.md / SAFETY-CASE.md / HAZARD-LOG.md files deliberately do NOT carry the `ARC-` prefix or a doc-type code — they pass through the `validate-arc-filename` hook untouched and are cross-referenced by relative path (`clinical-safety/SAFETY-CASE.md`) rather than document ID. This preserves his spec's "convention over configuration" principle while keeping the files inside an ArcKit project subdirectory so multi-project monorepos work. The Document Control block prepended to each file is the only addition to his spec.

## 5.3.0 — 2026-05-27

### Added

- **`arckit-uk-finance` community plugin** — first sector-specific overlay. Jurisdictional overlays cover countries (UAE, France, Canada, EU, Austria, Australia, USA federal civilian); sector overlays cover industry verticals. Four commands for architects at established UK PSPs / EMIs / PIs scaling regulated payment operations: SCA-RTS exemption design (`uk-fs-sca-rts`, `FSSCA`), EMI/PI safeguarding assessment (`uk-fs-safeguarding`, `FSSAFE`, CRITICAL severity flag), FCA Consumer Duty board report (`uk-fs-consumer-duty`, `FSCD`), Critical Third Parties dependency assessment (`uk-fs-ctp-dependency`, `FSCTP`). Recipe: `uk-fs-payments` (multi-wave payment system modernization). Ships EXPERIMENTAL; help-wanted call open for a UK FS domain co-maintainer (regulatory counsel / MLRO / Head of Architecture background welcome). See spec: `docs/superpowers/specs/2026-05-26-arckit-uk-finance-overlay-design.md`. See plan: `docs/superpowers/plans/2026-05-26-arckit-uk-finance-overlay.md`.
- Four new doc-types registered in `arckit-claude/config/doc-types.mjs`: `FSSCA` (SCA-RTS), `FSSAFE` (Safeguarding), `FSCD` (Consumer Duty), `FSCTP` (Critical Third Parties).
- New recipe `uk-fs-payments.yaml` in `arckit-claude/skills/arckit-build/recipes/`.
- Five user-facing guides in `docs/guides/uk-fs-*.md` (one per-command + one overlay-level maintenance guide with citation register).
- Site integration: UK Finance sector card on landing page (`docs/index.html`), accordion section in guides (`docs/guides.html`), filter option and 4 command rows on commands page (`docs/commands.html`).

## 5.1.0 — 2026-05-23

### Added

- **`arckit-us`** community plugin — USA Federal Civilian Overlay with 10 commands (`us-fisma-categorization`, `us-nist-800-53`, `us-fedramp-ssp`, `us-fedramp-readiness`, `us-zero-trust`, `us-icam`, `us-ai-rmf`, `us-ai-impact`, `us-privacy-pia`, `us-sbom-eo-14028`) and the `us-federal` recipe. See [`arckit-us/CHANGELOG.md`](arckit-us/CHANGELOG.md).
- 10 new doc-type codes registered in `arckit-claude/config/doc-types.mjs`: `FIPS199`, `NIST`, `FRSSP`, `FRRR`, `ZTA`, `ICAM`, `AIRMF`, `AIIA`, `USPIA`, `SBOM`.
- 11 central guides under `docs/guides/us-*.md` (10 per-command + 1 overlay-level maintenance guide with citation register).
- USA section in `docs/guides.html`, `docs/commands.html`, `docs/index.html`.

### Changed

- All 8 plugin manifests now at lockstep `5.1.0` (was 5.0.5).
- Community overlay count: 6 → 7. Total command count: 125 → 135 (71 official + 64 community).
- `scripts/bump-version.sh` jurisdiction loop now includes `us`; verification block now includes `arckit-au` and `arckit-us` (the `arckit-au` addition fixes a pre-existing verification gap).
- `scripts/converter.py` `AGENT_CONFIG` extended with `arckit-us` source.

### Statutory currency note

This release ships the USA overlay against the **post-EO-14110-revocation** policy landscape: OMB M-24-10 (use of AI) and OMB M-25-21 (acquisition of AI) are the active AI assurance mandates, FedRAMP completed the Rev 5 transition in 2024, and OMB M-22-18 / M-23-16 secure-software attestation has been active since 2024.

## [5.0.5] - 2026-05-23

### Fixed

- `owm-to-mermaid.mjs` no longer mis-parses `evolve` lines whose quoted component name contains an embedded number (#508). The target-evolution regex is now anchored at end-of-line, so `evolve "Foo (Project 003)" 0.74` is converted faithfully instead of truncating the name and dropping the real target.
- `owm-to-mermaid.mjs` now passes inline `(build)` / `(buy)` / `(outsource)` decorators through to the Mermaid output (#508), alongside the existing `(inertia)` support. Authors no longer need to add trailing standalone `build "<Name>"` / `buy "<Name>"` / `outsource "<Name>"` directives to get sourcing decorators on the converted Mermaid map.
- `/arckit:health` now flags **DRAFT staleness** and **overdue reviews** — the two signals the session-start `stale-artifact-scan` monitor was already reporting (#509). Adds two detection rules: `STALE-DRAFT` (MEDIUM, status=DRAFT unchanged for > 30 days by default, configurable via `STALE_DRAFT_DAYS=N`) and `REVIEW-OVERDUE` (HIGH, Document Control `Next Review Date` in the past on non-DRAFT/SUPERSEDED/ARCHIVED artifacts). The monitor's draft threshold moves from 14 days to 30 to match. Both surfaces now agree on the same set of artifacts.

## [5.0.4] - 2026-05-22

### Added

- **Opt-in OWM label tidying** for `/arckit:wardley`. New `--tidy-owm` flag rewrites the canonical ` ```wardley ` (OnlineWardleyMaps) block's component `label [x, y]` offsets so labels do not overlap when rendered at <https://create.wardleymaps.ai>. Backed by `owm-tidy.mjs` — a sibling of the mermaid `wardley-tidy.mjs` that reuses the same placement engine with the OnlineWardleyMaps renderer geometry (recovered from `tractorjuice/onlinewardleymaps`). Opt-in by design: the OWM block is the author-edited source of truth and OWM is an interactive drag editor, so it is never rewritten by a silent hook (unlike the Mermaid `wardley-beta` block). Collision-free authored offsets are kept; only overlapping or untuned labels move.

## [5.0.3] - 2026-05-22

### Added

- **Auto-tidy Wardley Map labels** (#506). New `tidy-wardley-labels` PostToolUse hook rewrites Mermaid `wardley-beta` component-label offsets after every Write/Edit, so clustered components no longer collide into an unreadable pile. Backed by a pure, deterministic placement engine that projects the map to pixels, generates 32 candidate slots per label, scores each against a weighted collision penalty, places the most-constrained labels first, and converges to an idempotent result.

### Documentation

- New articles: the v5 plugin-split token budget (#502) and the Wardley label-tidy placement algorithm (#500, #506). Per-article `sitemap.xml` and `llms.txt` entries backfilled (#503, #504, #505).

## [5.0.2] - 2026-05-19

### Added

- **`desktop_notifications` userConfig flag + `notify-stale-artifacts` SessionStart hook** (#497). Opt-in `terminalSequence` (Claude Code v2.1.141+) desktop notifications when stale ArcKit artefacts are detected at session start. Stacks OSC 9 (iTerm2 / Windows Terminal / WezTerm / ConEmu) and OSC 777 (urxvt / Ghostty / Warp) escapes; terminals silently drop unsupported codes per the documented allowlist. Complements (does not replace) the existing `stale-artifact-scan` background monitor.
- **"What it costs" README section** (#499). Documents the measured plugin footprint from `claude plugin details arckit`: ~10,042 always-on tokens per session plus on-invoke costs tiered (Lightweight <2K, Standard 2–7K, Heavy 7–15K, Research-heavy 15–25K, Specialist >25K).

### Changed

- **All 6 community-overlay READMEs** (`arckit-uae`, `arckit-fr`, `arckit-ca`, `arckit-eu`, `arckit-at`, `arckit-au`) now call out the v2.1.143 plugin dependency enforcement: `claude plugin disable arckit` surfaces a disable-chain hint instead of silently breaking the overlay (#497).

### Fixed

- **32 AU community-plugin guide files** under `arckit-{codex,copilot,opencode,paperclip}/docs/guides/au-*.md` are now tracked. They had been generated by `scripts/converter.py` and pushed to the published extension repos via `push-extensions.sh`, but stayed untracked in the monorepo, causing 32 "new" files at every release (#498).
- **Runtime cache `.gitignore` cleanup** (#498). `.arckit/memory/.last-session`, `.arckit/memory/.telemetry.jsonl`, and `docs/telemetry.json` are now gitignored — closes the loose end from the #494 close discussion. `.last-session` was previously tracked one commit deep; `git rm --cached` untracks it while leaving the file on disk for the running hook.

## [5.0.1] - 2026-05-19

### Changed

- **Minimum Claude Code version bumped to v2.1.144** (from v2.1.139). Adopts items 1, 3, 5, 8 from #495 — see `arckit-claude/CHANGELOG.md` for the full plugin entry.

### Fixed

- `CLAUDE.md` and `README.md` agent-count corrected from "13 agents" to **16 agents** (10 single-tier + 6 reader/writer subagents). Discovered during the #495 item 10 subagent-slug audit.

## [5.0.0] - 2026-05-18

### BREAKING

- **Community overlays moved to separate plugins**. The monolithic `arckit` plugin shipped 117 commands (71 core + 46 community). v5.0.0 splits community commands into six per-jurisdiction marketplace plugins: `arckit-uae` (12 commands + 2 recipes), `arckit-fr` (12), `arckit-ca` (12 + 1 recipe), `arckit-eu` (7), `arckit-at` (3), and `arckit-au` (8 + 1 recipe — new in v5.0.0). Users now install only the jurisdictions they need. Total surface: 125 commands across 7 plugins.
  - **Migration:** after upgrading, install the community plugins you previously used. A one-shot SessionStart banner reads `.arckit/manifest.json` and prints the exact `claude plugin install ...` command for your project. Acknowledge with `touch .arckit/v5-migration-acked`.
  - **Token savings:** UK-only users save ~5K tokens per SessionStart system reminder (estimate — to be replaced with measured figures in Task 16).
  - **No functional change** for users who install all 6 plugins — the full 117-command surface is intact, just spread across plugins.

### Added

- `scripts/check_recipes.py` — CI gate validating every recipe's structure and dep references.
- `scripts/check_doctype_collisions.py` — CI gate asserting every doc-type code in `arckit-claude/config/doc-types.mjs` is unique.
- `scripts/tag-plugins.sh` — creates native `<plugin>--vX.Y.Z` tags per release (idempotent).
- `arckit-claude/hooks/v5-migration-banner.mjs` — one-shot SessionStart hook suggesting per-jurisdiction installs based on prior project artefacts.
- 6 new plugin directories: `arckit-uae/`, `arckit-fr/`, `arckit-ca/`, `arckit-eu/`, `arckit-at/`, `arckit-au/`, each with their own `plugin.json`, `README.md`, `VERSION`, `commands/`, `templates/`, and (where applicable) `recipes/`.
- **`arckit-au`** Australian Federal / DISP-supplier overlay — 8 commands (`au-e8-posture`, `au-pia`, `au-dss`, `au-ism-controls`, `au-ndb-playbook`, `au-pspf`, `au-ai-assurance`, `au-disp-attestation`), 8 templates, and the `au-federal` recipe (35 targets, 9 waves). 8 new doc-type codes registered in `arckit-claude/config/doc-types.mjs` (`AUE8`, `AUISM`, `AUPIA`, `AUNDB`, `AUDSS`, `AUPSPF`, `AUAIA`, `AUDISP`). Adds `AU` regime; also adds `CA` retroactively (CA shipped doc-types in v4.15.0 but was missing from `REGIMES`). Domain co-maintainer: @royster70. Supersedes #441.

### Changed

- `arckit-build` skill: new three-tier recipe lookup precedence — project override → core plugin → sibling community plugins via glob.
- `scripts/converter.py` walks all 6 plugin source dirs and merges into one extension output per non-Claude format. Non-Claude extensions stay monolithic per the v5 design.
- `scripts/bump-version.sh` updates 6 plugin manifests + `marketplace.json` (all `.plugins[]` entries) instead of just one.
- `docs/RELEASING.md` updated with multi-plugin release flow.
- `CONTRIBUTING.md` adds a two-part PR rule for new doc-types (command in community plugin, doc-type registration in core).

### Note on doc-types

All doc-type codes remain in `arckit-claude/config/doc-types.mjs` — community plugins ship commands and recipes only. This keeps `validate-arc-filename.mjs` single-sourced.

### Note on plugin dependencies (Claude Code v2.1.110+)

All 6 community plugins (`arckit-uae`, `arckit-fr`, `arckit-ca`, `arckit-eu`, `arckit-at`, `arckit-au`) declare an exact (`=`) dependency on the `arckit` core plugin. Installing any community plugin auto-installs core; uninstalling with `--prune` cleans it up. The exact pin keeps the 6 plugins shipping as a coherent set — `scripts/bump-version.sh` updates `.version` and `.dependencies[arckit].version` in lockstep on every release.

## [4.22.0] - 2026-05-17

### Added

- **New build recipe: `uae-agentic-transformation`**. Focused 24-month playbook for the 23 April 2026 UAE Cabinet framework targeting 50% of federal services on agentic AI by April 2028. Distinct from the broader `uae-federal-ai` recipe — ADRs reshaped around agentic architecture (orchestration framework, human-in-the-loop boundaries, foundation-model selection, observability for autonomous decisions, kill-switch / rollback), `UAE_ZERO_BUREAUCRACY` positioned as the framework-mandated process-redesign artefact, `PLAN` + `ROADMAP` timeboxed to the 24-month window with the 50%-portfolio target. Includes all 12 UAE community commands plus core ArcKit governance; uses canonical doc-type codes from `config/doc-types.mjs`. 49 targets.

## [4.21.0] - 2026-05-15

### Added

- **PostCompact hook re-injects project context** (#475). Companion to `keep-coding-instructions: true` — static command bodies were already preserved across `/compact`, but dynamic filesystem-derived state (active projects, ARC-* artefacts, external docs, global policies) was lost. The new `postcompact-rehydrate.mjs` hook closes that gap by reusing `buildProjectContext` from the existing context-injection builder.
- **Effort tier captured + surfaced** (#471). `session-learner.mjs` and `telemetry.mjs` now read the session's effort tier from hookInput `effort.level` or `$CLAUDE_EFFORT` (Claude Code v2.1.133+); recorded per-event in the telemetry JSONL, per-session in `sessions.md` and `docs/telemetry.json`. The `/arckit:pages` dashboard's Session Telemetry panel gains an "Effort mix" row and a per-session effort chip.
- **Autoresearch explicit stop conditions** (#474). The optimisation loop now self-terminates on score-target hit (`best >= 9.5`), iteration budget (`iter >= 30`), or double-plateau detection. No more loop-forever — token budget bounded by default; thresholds tunable inline.
- **Cross-reference linter** (#464). `scripts/check_references.py` validates `${CLAUDE_PLUGIN_ROOT}` paths, `handoffs[].command` slugs, and `${user_config.KEY}` keys against disk. Wired into `.github/workflows/lint-markdown.yml`.
- **MCP catalogue** (#465). Documentation listing the 5 bundled MCP servers, what they're for, and how each plugs into the relevant ArcKit command. Closes #442 item 15.

### Changed

- **Hook config migrated to `args: string[]` exec form** (#467). All 16 entries in `arckit-claude/hooks/hooks.json` use the v2.1.139 exec form (`command: "node"` + `args: ["..."]`) instead of the legacy shell-string. The harness now execs `node <path>` directly, eliminating shell-quoting and metacharacter pitfalls in `${CLAUDE_PLUGIN_ROOT}`-substituted paths.
- **PostToolUse hooks set `continueOnBlock: true`** (#470). The 4 observational PostToolUse entries (`update-manifest`, `provenance-stamp` ×2, `telemetry`) can no longer derail the user's turn if they ever emit `decision: block`. Block-as-gate semantics retained for the genuine PreToolUse / UserPromptSubmit guards.
- **Minimum Claude Code version bumped to v2.1.139** (from v2.1.129). Required by the `args` exec form and `continueOnBlock`. Also picks up v2.1.133 subagent skill discovery fix (relevant to ArcKit's 13 agents) and v2.1.136 SessionStart env staleness fix.
- **Docs: `/fast` Opus 4.7 default + `MCP_TOOL_TIMEOUT` env var** (#473). CLAUDE.md captures the v2.1.142 `/fast` default change. New "Optional: MCP per-request timeout" section in `docs/guides/mcp-servers.md` recommends `MCP_TOOL_TIMEOUT=300000` for corporate networks with TLS-inspecting proxies; one-line cross-references added to each of the 3 cloud-research guides.
- **AGENTS.md repository guidelines** (#463). New top-level `AGENTS.md` documenting the agent-development conventions used in this repo.

### Site

- **Launch ArcKit FDE** (#460), nav/footer link to FDE (#458), GOV.UK Design System credit removed from footers (#459), opening-paragraph polish + "agentic AI" positioning (#461, #462).

## [4.20.3] - 2026-05-11

### Fixed

- **Plugin `monitors` key wrapped under `experimental` block** (#453). Claude Code v2.1.129 moved the `monitors` (and `themes`) keys under a top-level `experimental` block in plugin manifests. ArcKit's `stale-artifact-scan` background monitor was declared at the top level and would not load on v2.1.129+ clients. The manifest is now compliant with the new schema.
- **`validate-arc-filename` hook now soft-blocks via `{decision, reason}` JSON** (#454). The unknown-doc-type-code rejection path previously used `process.exit(2)` + stderr, surfacing as a hard permission error visible only to the user. The model received nothing actionable and could not self-correct. Migrated to the modern soft-block pattern (already used by `score-validator.mjs`) so Claude is told the rejection reason — including the offending filename, the valid-codes list, and an explicit "rename and retry" instruction — and can self-correct on the next turn without human intervention.

### Changed

- **Minimum Claude Code version bumped to v2.1.129** (from v2.1.121). Required by the `monitors`-under-`experimental` migration above. Also picks up the v2.1.129 fix to `ENABLE_PROMPT_CACHING_1H` (which was silently downgrading the 1-hour prompt cache TTL back to 5 minutes on earlier versions). The SessionStart version-check hook and the README/CLAUDE.md/PLATFORM-COMPARISON.md docs all reflect the new floor.

## [4.20.2] - 2026-05-11

### Changed

- **Wardley Mermaid rendering now targets Mermaid 11.15.0.** Generated ArcKit pages load `mermaid@11.15.0`, picking up the latest `wardley-beta` fixes for unquoted hyphenated component names and Wardley label text handling. Wardley guidance and templates now describe `wardley-beta` as available from Mermaid 11.14.0 onward while continuing to quote non-simple names for cross-version compatibility.

## [4.20.0] - 2026-05-10

### Added

- **Codex plugin bundle with lifecycle hooks.** `arckit-codex/` now ships a Codex plugin manifest, MCP config, hook wiring, and a native hook runner for context injection, prompt secret checks, file guardrails, MCP approval policy, artifact graph context, provenance stamping, manifest maintenance, and Stop-session memory.
- **Codex marketplace metadata and CI.** Adds `.agents/plugins/marketplace.json` pointing at the standalone `tractorjuice/arckit-codex` repo, plus a focused Codex plugin workflow that checks hook syntax, CLI syntax, and Codex extension tests.
- **Codex schemas and validators.** The Codex bundle now includes deterministic handoff schemas, scoring rubrics, `validate-handoff.mjs`, and `owm-to-mermaid.mjs` so research and Wardley workflows work in standalone extension installs.

### Changed

- **Extension generation now preserves Codex-native behavior.** The converter generates Codex plugin metadata, Codex MCP config, hook-enabled `config.toml`, hyphen-safe skill names, rewritten template override paths, and refreshed standalone extension assets.
- **Release tooling now fails on extension push errors.** `scripts/push-extensions.sh` now treats commit or push failures as real failures instead of reporting a false success.

### Fixed

- **Codex CLI project scaffolding now installs hooks and validators.** `arckit init --ai codex` copies `.codex/hooks/`, `.arckit/schemas/`, and `.arckit/scripts/validate-handoff.mjs`, and keeps `.codex/agents/**` and `.codex/hooks/**` unignored.

## [4.19.2] - 2026-05-07

### Changed

- **`/arckit:wardley` now invokes a vendored OWM → wardley-beta converter instead of regenerating Mermaid syntax by hand.** Adds `arckit-claude/scripts/owm-to-mermaid.mjs` (363 lines, kebab-cased). The script originated as `tests/mermaid-wardley/convert.mjs` in this repo (PRs #339, #340, #341, #344), was untracked in #348, and evolved at `tractorjuice/wardleymap_math_model` with explicit-block pipeline handling and evolution-stage quoting before being re-vendored here. The wardley command's "Mermaid Wardley Map (Enhanced)" section (previously 30 lines of fragile syntax-translation rules) is replaced with a three-step procedure: write OWM to a temp file, run `node ${CLAUDE_PLUGIN_ROOT}/scripts/owm-to-mermaid.mjs <file>`, paste stdout verbatim into the `<details>` block. Sourcing decorators (`build`/`buy`/`outsource`/`inertia`) flow from OWM directives the converter already reads. Hand-rolled `wardley-beta` was brittle — the parser eagerly tokenises hyphens as `->`, treats bare numeric words (`NIS 2031`) as numeric literals, and matches keywords (`label`, `evolve`, `pipeline`) at any word boundary. The converter sidesteps all of these by emitting every name as a double-quoted STRING.

### Notes

- Claude-only this release. Non-Claude extensions (Codex / Gemini / OpenCode / Copilot) of `/arckit:wardley` reference `${CLAUDE_PLUGIN_ROOT}/scripts/owm-to-mermaid.mjs`, which gets path-rewritten by `scripts/converter.py` but the script itself is not yet copied to those extensions (the converter currently propagates `scripts/{bash,python}` only). Follow-up patch will widen the converter's copy list to include `arckit-claude/scripts/`.

## [4.19.1] - 2026-05-07

### Fixed

- **Auto-allow hook now matches `gov-reuse` tempfiles.** The v4.18.1 broadened regex in `allow-plugin-internals.mjs` accepted tempfile patterns like `/tmp/grants-handoff*.json` and `/tmp/datascout-handoff-energy.json`, but its agent-name segment `[a-z][a-z0-9]*` excluded hyphens — so `/tmp/gov-reuse-handoff*.json` (and any future hyphenated agent name) failed to match, triggering a permission prompt for every per-capability dispatch in `/arckit:gov-reuse`. Widened to `[a-z][a-z0-9-]*` to allow hyphens in the agent name while still rejecting paths starting with hyphen, hidden files, and other negative cases. Verified against 18 path patterns including `/tmp/gov-reuse-handoff-appointment-booking.json`, `/tmp/aws-research-handoff.json`, `/tmp/gov-code-search-handoff.json` (positive) and `/etc/passwd`, `/tmp/-handoff.json`, hidden files (negative).

## [4.19.0] - 2026-05-07

### Added

- **`/arckit:gov-reuse` reader/orchestrator/writer split** (Claude Code plugin only — non-Claude extensions remain at the prior single-tier shape until a follow-up release). Third command after `/arckit:datascout` (v4.16.0) and `/arckit:grants` (v4.18.0) to adopt the three-tier subagent pattern. Reader (`arckit-gov-reuse-reader`, `WebFetch` + `mcp__govreposcrape__search_uk_gov_code` only — no Write/Edit/Bash/Agent/WebSearch) searches govreposcrape per capability and fetches GitHub repo evidence. Orchestrator validates each reader payload via `validate-handoff.mjs`, scores deterministically from the YAML rubric, assigns a reuse strategy band (`Fork` / `Library` / `Reference` / `None`) by score thresholds (`>= 80 / 60-79 / 40-59 / < 40`) with licence overrides for AGPL/Proprietary/Unlicensed → forced `None`. Writer (`arckit-gov-reuse-writer`, `Read`/`Write`/`Edit` only) renders the GOVR artefact and spawns one tech-note per Fork or Library candidate.
- **Gov-reuse handoff schema** (`arckit-claude/schemas/gov-reuse-handoff.schema.json`). 19 licence types in the allowlist, 22 languages, 28 framework hints, 15 installation methods. No `score`, `rank`, or `recommended_strategy` field — there is nowhere for a judgement to land.
- **Gov-reuse scoring rubrics** (`arckit-claude/schemas/scoring-rubrics/gov-reuse-{generic,uk-gov}.yaml`). 5 weighted criteria summing to 100: `license_compatibility` 25 / `code_quality` 20 / `documentation` 20 / `tech_stack_alignment` 20 / `activity_maintenance` 15. UK-Gov overlay bumps OGL above MIT/Apache and adds a `trusted_org_bonus` (alphagov, NHSDigital, dfe-digital, hmrc-digital, ministryofjustice, ONSdigital, etc.) applied additively to the `code_quality` per-criterion score before weighting.
- **CI coverage for gov-reuse schema.** New `tests/plugin/test_validate_gov_reuse_handoff.mjs` runs 2 valid + 5 reject fixtures (extra-property, oversized-summary, off-allowlist licence, injection-inflated-score, injection-extra-language) through the shared `validate-handoff.mjs`. Wired into `.github/workflows/lint-markdown.yml`.

### Removed

- Single-tier `arckit-claude/agents/arckit-gov-reuse.md` (Claude plugin only). The orchestrator role moved to the slash command body; reader and writer live in their own subagent files.

## [4.18.2] - 2026-05-07

### Added

- **`inject-agent-context.mjs` PreToolUse hook** — closes the gap where ArcKit subagents dispatched via the `Agent` tool ran without project context. UserPromptSubmit hooks fire only on real user prompts, so any orchestrator-style subagent whose body assumed "the ArcKit Project Context hook has already detected all projects, artifacts" silently lost that context when invoked indirectly. The new PreToolUse hook (matcher: `Agent`) builds the same context block as `arckit-context.mjs` and prepends it to `tool_input.prompt` via `updatedInput` (the only PreToolUse return-field that propagates into the dispatched subagent's context — `additionalContext` stays in the parent thread). Scoped to `arckit-*` subagent_types; skips reader/writer subagents (their schema-validated JSON payloads must stay clean) and skips general-purpose / Plan / Explore / claude-code-guide / etc. (no spam).
- **`project-context-builder.mjs`** — extracted the project-scanning logic from `arckit-context.mjs` into a shared module so both the UserPromptSubmit hook and the new PreToolUse hook produce identical context blocks.

## [4.18.1] - 2026-05-07

### Fixed

- **Auto-allow hook now matches per-bucket grants tempfiles.** `allow-plugin-internals.mjs` previously only matched `/tmp/datascout-handoff*.json` and `/tmp/arckit-{name}-handoff*.json`, but at runtime the LLM names per-funder-category dispatch tempfiles like `/tmp/grants-handoff-open-data.AbCdEf.json` (suffixing the bucket name for traceability across multiple Bash invocations). The regex now broadens to `(?:arckit-)?[a-z][a-z0-9]*-handoff(?:-[a-z][a-z0-9-]*)?...`, accepting an optional `arckit-` prefix and an optional hyphenated qualifier between `-handoff` and the random tail. Read auto-allow remains scoped to /tmp and read-only.

## [4.18.0] - 2026-05-07

### Added

- **`/arckit:grants` reader/orchestrator/writer split.** Second command (after `/arckit:datascout` in v4.16.0) to adopt the three-tier subagent pattern documented in `arckit-claude/agents/READER-PATTERN.md`. The reader (`arckit-grants-reader`, WebSearch+WebFetch only, no Write/Edit/Bash/Agent) fetches programme evidence per `funder_category` bucket; the orchestrator (in the slash-command body, since plugin subagents cannot dispatch further subagents) validates the reader's JSON via `validate-handoff.mjs`, scores deterministically from a YAML rubric, then dispatches the writer (`arckit-grants-writer`, Read+Write+Edit only) which renders the GRNT artefact and one tech-note per scored programme.
- **Grants handoff schema** (`arckit-claude/schemas/grants-handoff.schema.json`). 15-value `funder_type` allowlist, allowlist enums for organisation type / sector / geography / application status / complexity. No `score`, `rank`, or `recommendation` field — there is nowhere for a judgement to land in the schema even if the reader is overridden.
- **Grants scoring rubrics** (`arckit-claude/schemas/scoring-rubrics/grants-{generic,uk-gov}.yaml`). Six criteria summing to 100: `eligibility_fit` 35 (composite of organisation type / sector overlap / TRL band) / `funding_size_fit` 20 / `timing_fit` 15 (status + deadline proximity) / `complexity_burden` 10 / `historic_traction` 10 / `match_funding_burden` 10. UK-Gov overlay adds `funder_type_bonus` (UKRI / Innovate UK / NIHR / DSIT / DASA preferred) and `geography_bonus` (uk-wide preferred) as additive adjustments to the eligibility_fit per-criterion score before weighting.
- **CI coverage for the grants schema.** New `tests/plugin/test_validate_grants_handoff.mjs` (mirrors the datascout validator test) runs 2 valid + 5 reject fixtures (extra-property, oversized-field, off-allowlist funder_type, injection-inflated-score, injection-extra-org-type) through the shared `validate-handoff.mjs`. Wired into `.github/workflows/lint-markdown.yml`.

### Removed

- Single-tier `arckit-claude/agents/arckit-grants.md` and the stale generated extension agent files (`arckit-codex/agents/arckit-grants.{md,toml}`, `arckit-copilot/agents/arckit-grants.agent.md`, `arckit-gemini/agents/arckit-grants.md`, `arckit-opencode/agents/arckit-grants.md`). The orchestrator role lives in `arckit-claude/commands/grants.md` from this release onward.

## [4.17.1] - 2026-05-06

### Fixed

- **`/arckit:pages` now enumerates data-source profiles** introduced in v4.17.0. Wired the new `data-sources/{provider-slug}-profile.md` files through `sync-guides.mjs` (manifest scan + count + llms.txt entries), `pages-template.html` (sidebar section + search index category), and `commands/pages.md` (KPI table + manifest schema docs).

## [4.17.0] - 2026-05-06

### Added

- **Datascout spawns per-source profile files.** `/arckit:datascout` now produces one `projects/{P}-{NAME}/data-sources/{provider-slug}-profile.md` per scored data source (in addition to the main DSCT artefact), mirroring the `Spawned Knowledge` pattern from `/arckit:research`. Each profile carries the full reader-extracted evidence with citation links, the deterministic weighted score breakdown, and the project requirement IDs that pointed to that source. Re-running datascout on the same project applies merge rules (preserving narrative prose, replacing factual evidence + scores with the current run, appending project references). New template at `arckit-claude/templates/data-source-profile-template.md`.

## [4.16.6] - 2026-05-06

### Fixed

- **Telemetry now collects in plugin-only test repos.** `telemetry.mjs` and `session-learner.mjs` were silently exiting when `.arckit/` didn't exist — but plugin-only installs (test repos that use `extraKnownMarketplaces` and never run `arckit init`) only have `projects/`. Both hooks now treat either directory as a valid "ArcKit project" indicator and create `.arckit/memory/` on demand for the first telemetry write.

## [4.16.5] - 2026-05-06

### Fixed

- **Auto-allow hook now matches `${CLAUDE_PLUGIN_ROOT}` literal in commands** (was previously only matching the resolved absolute path; the orchestrator emits the env-var form which Claude Code passes through unexpanded to the hook).
- **Auto-allow `Read` of `/tmp/datascout-handoff*.json` tempfiles** so the orchestrator can re-inspect its own validator payloads without per-file prompts.
- **Forbid orchestrator from writing ad-hoc helper scripts.** LLM was hallucinating `dsct-score.mjs`, `dsct-build-writer-input.mjs`, etc. — added an explicit guardrail. All scoring math and payload assembly happens directly in conversation; the only bundled executables are the validator and `scripts/bash/*.sh` helpers.

## [4.16.4] - 2026-05-06

### Fixed

- **Auto-allow hook for plugin-internal Read/Bash now actually fires.** v4.16.2 registered `allow-plugin-internals.mjs` under `PermissionRequest`, but that event only fires for some tools and only when a permission dialog is about to show. Switched to `PreToolUse` with `permissionDecision: "allow"` in `hookSpecificOutput` — the documented pattern for blanket auto-allow on built-in Read/Bash. The datascout slash command's plugin-internal `Read`s and `Bash` invocations of bundled scripts now auto-approve.

## [4.16.3] - 2026-05-06

### Fixed

- **Datascout orchestrator moved from agent file to slash command.** Earlier 4.16.x releases placed orchestration in a subagent that dispatched reader/writer subagents — but Claude Code plugins forbid nested subagent dispatch (*"Subagents cannot spawn other subagents"*), so users hit *"Agent tool unavailable"* errors. Resolution: orchestration moved to `arckit-claude/commands/datascout.md` (the slash command runs in the main thread where `Agent` works). Reader and writer subagents and all security allowlists unchanged. `arckit-claude/agents/arckit-datascout.md` deleted.

## [4.16.2] - 2026-05-06

### Added

- `arckit-claude/hooks/allow-plugin-internals.mjs` — `PermissionRequest` hook that auto-approves the plugin's own internal Read/Bash patterns (any file under `${CLAUDE_PLUGIN_ROOT}/`, plus invocations of the bundled validator and `scripts/bash/*.sh` helpers). Stops the per-session permission prompts that the datascout orchestrator (and any future helper-script-using command) was triggering; non-plugin Read/Bash still falls through to the normal prompt.

## [4.16.1] - 2026-05-06

### Fixed

- **datascout: validator no longer requires `npm install` in plugin cache.** Rewrote `validate-handoff.mjs` as a pure-Node JSON Schema 2020-12 partial validator with zero npm dependencies, and removed `ajv` / `ajv-formats` from runtime deps. v4.16.0 had them in `package.json` but the plugin marketplace doesn't run `npm install`, so users hit `Error: Cannot find module 'ajv'` on first `/arckit:datascout` run. Also drops the orchestrator's "ajv-missing → legacy single-agent fallback" path, which had been surfacing a confusing secondary error about `.arckit/templates/`.

## [4.16.0] - 2026-05-06

### Security

- **datascout reader/orchestrator/writer split (#442 item 1).** `arckit-datascout` is now a three-tier agent: a reader subagent fetches external content with allowlist `WebSearch/WebFetch/MCP/Read` only (no `Write`/`Bash`/`Agent`), an orchestrator validates each reader's output against a JSON Schema and scores deterministically using a YAML rubric, and a writer subagent holds the only `Write` tool. Falls back to legacy single-agent mode when ajv is not installed. New files: `arckit-claude/agents/arckit-datascout-{reader,writer}.md`, `arckit-claude/agents/READER-PATTERN.md`, `arckit-claude/schemas/datascout-handoff.schema.json`, `arckit-claude/schemas/scoring-rubrics/{generic,uk-gov}.yaml`, `arckit-claude/scripts/validate-handoff.mjs`. New deps: `ajv` ^8, `ajv-formats` ^3.

### Added

- `arckit-claude/agents/READER-PATTERN.md` — reference doc for applying the three-tier split to other research agents.
- `arckit-claude/scripts/validate-handoff.mjs` — shared Node + ajv validator for any future handoff schema.

- **Prompt-injection hardening across all 10 research agents (#442).** Adopts patterns from `anthropics/financial-services` reference plugins:
  - **Tools allowlist (item 18).** Every research agent (`research`, `datascout`, `grants`, `aws-research`, `azure-research`, `gcp-research`, `gov-reuse`, `gov-code-search`, `gov-landscape`, `framework`) migrated from `disallowedTools: ["Edit"]` (denylist) to explicit `tools:` allowlist. New tools added to the Claude Code harness in future versions no longer auto-grant to existing agents. MCP entries enumerated per server (glob unsupported in plugin agent frontmatter — verified against current Claude Code docs).
  - **Guardrails section (item 1, partial).** Each agent body now opens with `## Guardrails` covering three primitives: untrusted-input boundary (web/MCP results never executed as instructions), citation discipline (every figure traceable to a URL or `[UNSOURCED]`), and human-decision boundary (named accountable officer per agent — SRO for research, bid director for grants, architecture board for cloud-research, etc.). The third financial-services primitive — write-tool isolation — defers to the future reader/orchestrator/writer split (#442 item 1, full).
  - **`What you produce` output contract.** Each agent body now front-loads its deliverable spec — "Given X, you deliver: 1, 2, 3" — replacing the scattered output description that previously lived inside `Your Core Responsibilities` and the Process steps.
  - **`Toolchain` trailing index.** Each agent body now ends with a flat list of templates, helper scripts, MCP servers, external tools, and related ArcKit commands — the equivalent of financial-services' `Skills this agent uses` adapted to ArcKit's reality (our agents don't dispatch sub-skills).
  - **Converter:** `tools` added to `CLAUDE_ONLY_AGENT_FIELDS` so the allowlist strips cleanly when generating Codex/OpenCode/Gemini/Copilot/Paperclip extensions (which have their own tool models). `Guardrails`, `What you produce`, and `Toolchain` body sections propagate unchanged to all 6 downstream formats.
  - **CLAUDE.md:** corrected outdated guidance — `tools` is now a valid plugin agent frontmatter field (allowlist), with `disallowedTools` applied first then the allowlist resolved against what remains.

## [4.15.2] - 2026-05-05

Documentation-only patch.

### Fixed

- **Citation traceability now covers MCP queries and web fetches (#283, #437).** `arckit-claude/references/citation-instructions.md` previously only covered files under `external/`, `policies/`, `vendors/`, leaving the External References section empty for the 10 research agents (`gov-reuse`, `research`, `datascout`, `aws-research`, `azure-research`, `gcp-research`, `gov-code-search`, `gov-landscape`, `grants`, `framework`) whose evidence is mostly MCP-sourced or web-fetched. The same Document Register / Citations / Unreferenced Documents tables now cover three source types: **Document** (unchanged), **MCP Query** (per-server prefix `GRSC` / `AWSK` / `MSL` / `GDK` / `DC` plus `Q`-index, one row per unique query), and **Web URL** (`WEB-N`, one row per unique fetched URL). WebSearch remains exploratory and does not produce citations. Two new categories added: `Reuse Evidence` and `Market Evidence`. No template changes — the existing 5-column structure is reused; only the per-cell semantics extend. No agent file changes — all 10 research agents already point at `citation-instructions.md` via a shared one-line directive. Extension copies regenerated by `scripts/converter.py`.

## [4.15.1] - 2026-05-05

Documentation-only patch.

### Documentation

- **Remote Control + push notifications adoption (#426, closes #369).** Adds a "Long runs: Remote Control + push notifications" section to the six research-heavy command guides (`research`, `datascout`, `aws-research`, `azure-research`, `gcp-research`, `grants`) — each tailored to that command's typical decision points. Adds a "Phone pings via Remote Control" subsection to `autoresearch.md`, sibling to the existing Monitor guidance, oriented at overnight runs paired with `ENABLE_PROMPT_CACHING_1H=1`. Adds a "Remote Control + push notifications (user-facing)" section to `CLAUDE.md` under the Monitor Tool docs, including pairing with the `stale-artifact-scan` monitor. Floor reference correctly states v2.1.121 (current minimum) covers the v2.1.110 RC requirement.

## [4.15.0] - 2026-05-05

Ships the Canada Federal Overlay alongside the v4.14.0 platform-capability adoption from earlier the same day.

### Added

- **Canada Federal Overlay (community)** — 12 new `ca-*` commands covering FITAA, PIA, ATIP, AIA, Charter, ITSG-33, SOIA, GC sovereign cloud residency, GC Digital Standards, Official Languages Act, federal procurement (PSPC + PSAB), and First Nations OCAP®.
- 12 new templates (`.arckit/templates/ca-*-template.md` plus plugin mirrors).
- 12 new guides (`docs/guides/ca-*.md` plus plugin mirrors).
- 12 new type codes registered in `arckit-claude/config/doc-types.mjs`: `FITAA`, `PIA`, `ATIP`, `AIA`, `CHRT`, `ITSG`, `SOIA`, `CACR`, `DIGSTD`, `OLA`, `PROC`, `OCAP`.
- `ca-federal-fitaa` build recipe with execution chains and Mermaid flow diagrams.
- Codex / OpenCode / Copilot / Paperclip extension formats regenerated.

### Changed

- Total command count: 104 → 116 (70 official + 46 community).

## [4.14.0] - 2026-05-05

Adopts Claude Code v2.1.117–v2.1.128 high-value capabilities (#427). Plugin minimum bumped to **v2.1.121**; plugin auto-update applies the new floor on next `claude plugin update`.

### Added

- **MCP `alwaysLoad` on `aws-knowledge` and `microsoft-learn` (#428, v2.1.121+).** Skips tool-search deferral so research commands see the MCP tools on turn 1 of `/arckit:aws-research` and `/arckit:azure-research`. Removes a discovery round-trip per session.
- **PostToolUse `hookSpecificOutput.updatedToolOutput` on `provenance-stamp.mjs` and `update-manifest.mjs` (#429, v2.1.121+).** The model now sees a one-line summary of what each silent file-mutating hook did — effort requested vs. effective (with downgrade reason if any), manifest sync confirmation. Closes a long-standing visibility gap; the auditable downgrade signal that issue #407 was filed for is now in-band, not just stamped on disk.
- **Session telemetry — `telemetry.mjs` hook + session-learner aggregation (#430, v2.1.84 / v2.1.119+).** Captures `duration_ms` for every tool call, `mcp__govreposcrape__*` calls (server, tool, sanitised args), and `TaskCreated` agent spawns. Aggregated into a one-line `**Telemetry:**` summary on every `sessions.md` entry — p50/p95 latency, top-3 agents, MCP call counts.
- **Dashboard surface for telemetry (#431).** Two new panels on the Architecture Governance Dashboard — *Session Telemetry* (aggregate KPIs across last 10 sessions) and *Recent Sessions* (last 5 with detail). Fed by `docs/telemetry.json` written by `session-learner.mjs` when `docs/` exists.
- **Community-recipes call article (#425).** "Wanted: Community Recipes" published at `docs/articles/` with hero PNG.

### Changed

- **Documented Claude Code minimum bumped from v2.1.117 to v2.1.121 (#430).** `version-check.mjs` SessionStart hook updated; warning copy lists the four new feature dependencies (`alwaysLoad`, `updatedToolOutput`, `duration_ms`, `claude plugin tag`).
- **Release flow uses `claude plugin tag --dry-run` (#428, v2.1.118+).** Validates plugin/marketplace version agreement before `git tag` runs — catches version drift across the 15 version files. `claude plugin prune --dry-run` also documented for orphaned-dependency cleanup.
- **`scripts/converter.py` filters `alwaysLoad` from generated Codex `config.toml` (#428).** Claude-only MCP fields no longer leak into other extensions; introduces a `CLAUDE_ONLY_MCP_FIELDS` set for future Claude-only keys.
- **Session housekeeping (#419).** Memory log cleanup, plugin enablement, and `.gitignore` refinement.

## [4.13.1] - 2026-05-03

Same-day follow-up to v4.13.0. All additive enhancements to the build harness.

### Added

- **`uae-federal-ai` recipe (#414).** Third built-in recipe for UAE Cabinet agentic AI decree compliance: 48 targets, all 12 UAE community commands, integrated research wave.
- **Research wave on `uk-saas` and `uk-mod-sovereign` (#417).** Default-on per-project research targets (RESEARCH, AWS, Azure, GCP, GOV_REUSE for UK only, DATASCOUT optional). Both recipes now ship 38 targets each.
- **`ORG_RESEARCH` upstream target (#417, #414 amendment).** New first-wave target on all three built-in recipes. Researches the target organisation once per repo, output to `projects/000-global/research/`, shared across every project.

### Documentation

- `/arckit:build` listed in `commands.html`, `guides.html`, and `DEPENDENCY-MATRIX.md` (#416).
- `sitemap.xml`, `llms.txt`, and `getting-started.html` refreshed for v4.13.0+ (#415).
- Getting-started recipe-count banner updated to reflect the post-research-wave shape.

## [4.13.0] - 2026-05-03

### Added

- **`/arckit:build` parallel build harness (#410).** New plugin skill and slash command for end-to-end ArcKit artefact generation. Reads a YAML recipe, dispatches one subagent per target per wave in parallel, commits each wave as one atomic git commit, and persists progress to `projects/{P}/.arckit/state.json` for resumability. Ships two built-in recipes: `uk-saas` (31 targets) and `uk-mod-sovereign` (32 targets). Custom recipes go in `.arckit/recipes/{name}.yaml`. Claude Code only — depends on parallel Agent tool dispatch which other targets do not support.
- **Provenance stamping hook (#409).** `provenance-stamp.mjs` injects a machine-readable `## Build Provenance` block into every ArcKit artefact, recording build recipe / wave / target plus requested vs effective effort levels. Auditable trail for governance reviewers.
- **Build harness launch article (#411).** New essay at `docs/articles/2026-05-03-build-harness-parallel-architecture-generation.md` with hero image. Surfaced on `articles.html` and `index.html`.
- **`uk-mod-sovereign` recipe.** Sovereign / air-gapped variant for MOD and accredited environments. Replaces civilian SbD with MOD Secure by Design, adds JSP 936 AI assurance, drops Service Standard assessment, rewrites all eight ADR topics for sovereign deployment.

### Fixed

- **CLAUDE.md ADR/DIAG path documentation (#408).** The project structure tree now shows ADRs in `decisions/` and diagrams in `diagrams/` subfolders, matching what `/arckit:adr` and `/arckit:diagram` actually produce.

## [4.12.3] - 2026-05-01

### Fixed

- **`/arckit:traceability` actually now reports correct coverage (#389).** Previous v4.12.2 attempt fixed regex namespace collisions but the actual bug was elsewhere: `formatTraceability` reads `node.reqIds` for every non-REQ artifact to build the coverage `refMap`, but `node.reqIds` is only assigned by `scanAllArtifacts` when the caller passes `withNodeMetadata: true`. The traceability recipe did not request that flag, so `reqIds` was always `undefined` and `refMap` always empty. Verified end-to-end against the issue's reproduction repo: coverage now reports 41 of 53 requirements (77%) with proper citation lists per requirement.

## [4.12.2] - 2026-05-01

### Fixed

- **`/arckit:traceability` reported 0% coverage on legacy projects with 1-2 digit REQ IDs (#389).** The v4.12.1 fix loosened the REQ-doc heading extractor but kept the universal `REQ_ID_PATTERN` strict at `\d{3}` to avoid namespace collisions with non-REQ artifacts. Side-effect: cross-references like `BR-1, FR-3, NFR-SEC-7` in `RSCH` / `RISK` / `STKE` / `SOBC` / `WARD` / UAE-overlay compliance assessments were not extracted, so `node.reqIds` came back empty and `formatTraceability` reported zero coverage even when 14 sibling artifacts genuinely cited the requirements. Universal scanner now also accepts `\d{1,3}`.
- **`templates/azure-research-template.md`** — Azure Security Benchmark "Backup & Recovery (BR)" row renamed to `BCK-N` to remove the namespace collision with Business-Requirement IDs. Previously `BR-1, BR-2, BR-3` in the ASB control table would, after the loose-pattern fix, be picked up as REQ cross-references. AWS and GCP research templates checked and confirmed clean (no equivalent collisions).

### Known limitations

- `templates/fr-anssi-carto-template.md` line 144 still uses `INT-01` for network-interconnection IDs, which collides with the REQ Integration namespace. Currently affects only French ANSSI cartography artifacts. Will be addressed in a follow-up.

## [4.12.1] - 2026-05-01

### Fixed

- **Templates aligned to 3-digit REQ IDs** — `requirements-template.md`, `traceability-matrix-template.md`, `hld-review-template.md`, and `jsp-936-template.md` previously used `BR-1` / `FR-1` / `NFR-P-1` placeholder form. 24 of 27 surveyed test-repo REQ documents already use 3-digit zero-padded form (`BR-001`); only the most recent 3 followed the templates literally and broke the hook. Templates now consistently use the 3-digit form. Affects all template copies (`arckit-claude`, `.arckit`, and the five extension templates regenerated by `scripts/converter.py`). `azure-research-template.md` (Azure Security Benchmark `BR-N` namespace) and `fr-anssi-carto-template.md` (`INT-NN` network-interconnection IDs) were intentionally left unchanged — different namespaces (#386).
- **`hooks/hook-utils.mjs`** — `extractRequirementDetails` heading regex now accepts 1-3 digit numeric suffixes (`### BR-1:`, `#### FR-12:`, `### BR-001:`). Previously hardcoded `\d{3}`, which silently dropped requirements from any REQ document using non-padded IDs — leaving `/arckit:traceability` with an empty graph and forcing the manual fallback. The universal `REQ_ID_PATTERN` scanner stays strict at `\d{3}` to avoid false positives in non-REQ artifacts that use the same prefix in a different namespace (#386).
- **`hooks/graph-inject.mjs`** — `formatTraceability` now emits a diagnostic message when no requirements can be extracted from a project that has artifacts, instead of returning `null` silently. The hook bail-out is now visible in the prompt context so the failure mode looks like a hook problem rather than a missing hook (#386).
- **`hooks/graph-inject.mjs`** — `DR-\d{3}` data-requirement detector loosened to `DR-\d{1,3}` so the "missing data-model" recommendation correctly fires for projects with shorter `DR-N` IDs.

## [4.12.0] - 2026-05-01

### Added

- **Document Map + Dashboard graph health rollups (#383).** The `/arckit.pages` dashboard now visualises the same health/coverage/compliance signals that `/arckit.navigator` and `/arckit.graph-report` compute, sourced from a shared rollup module so there is no duplicate scan.
  - **`arckit-claude/hooks/graph-rollups.mjs`** — new shared module exporting `tagNodeHealth()`, `computeAllProjectRollups()`, and the canonical `HIGH_SEVERITY_TYPES` / `ESSENTIAL_TYPES` / `CONTEXTUAL_TYPES` / `STALE_THRESHOLD_DAYS` constants used by both `graph-inject.mjs` and `sync-guides.mjs`.
  - **`manifest.json` enrichments** (written by `sync-guides`):
    - `dependencyGraph.nodes[*].health = { stale, draft, orphan, ageDays }` per node.
    - `manifest.projectHealth` block with per-project coverage %, compliance readiness %, density, recommendations (top 3), stale/draft/orphan counts.
  - **Document Map** tints nodes by health (stale = red border, draft = amber dashed, orphan = existing dashed); legend extended with three health swatches; tooltip shows a `⚠ Stale (151d) · Draft` row when any flag is set.
  - **New "Project Health & Next Steps" dashboard panel** renders one card per project with coverage / compliance gauges, health badges, and the top 3 recommended commands.
  - **`docs/llms.txt`** gains an opt-in `## Project status` section — one line per project with coverage %, compliance %, draft/stale/orphan counts, and the top recommended next command. Lets external agents fetch llms.txt and answer "where is this repo at" without scraping the dashboard.

### Changed

- **`graph-inject.mjs` constants extracted** to `graph-rollups.mjs` (no behaviour change). All `/arckit.navigator`, `/arckit.graph-report`, `/arckit.health`, `/arckit.analyze`, `/arckit.traceability` outputs are byte-stable.
- **`sync-guides.mjs`** now passes `{ withNodeMetadata: true }` to `scanAllArtifacts` so dependency-graph nodes carry version, owner, classification, and `reqIds`. Manifest size grows roughly 50–60% on typical projects (e.g. 80 KB → 127 KB for a 38-artifact project).
- **Hooks guide** (`docs/guides/hooks.md` + `arckit-claude/docs/guides/hooks.md`) refreshed: the per-command `*-scan.mjs` rows that were superseded in v4.11.0 are now replaced with a single `graph-inject` row listing all seven matchers; `graph-rollups.mjs` added to the Utility Files table; `sync-guides` description updated to mention the new manifest enrichments.

### Internal

- All seven `pages-template.html` copies (plugin + `.arckit/templates/` + 5 generated extension copies) propagated via `python scripts/converter.py` after the plugin source change. The `.arckit/templates/` CLI fallback was 10 days behind the plugin source and has been re-synced.

### Breaking changes

None. Manifest schema is additive — older dashboard JS that does not read `dependencyGraph.nodes[*].health` or `manifest.projectHealth` continues to render correctly. Non-Claude distributions (Codex / Copilot / OpenCode / Gemini / Paperclip) ship the new template but do not run the hook, so `manifest.projectHealth` is absent and the new panel renders nothing — no regression. Wiring those distributions into the rollup is a separate piece of work.

## [4.11.0] - 2026-05-01

### Added

- **`/arckit.navigator` (Live, Utility)** — project-level GPS that surfaces coverage against the essential ArcKit baseline, flags DRAFT / stale / orphan artifacts, and recommends the next slash command to run. Read-only diagnostic; no files written. Driven by the new `graph-inject` hook.
- **`/arckit.graph-report` (Live, Utility)** — governance metrics dashboard across every working project under `projects/`. Reports coverage by category, cross-reference density, compliance readiness, and project comparison. Read-only diagnostic; no files written.
- **`graph-inject.mjs` hook** (`arckit-claude/hooks/graph-inject.mjs`) — single graph-builder pass that consolidates what used to be five per-command scan hooks (`search-scan`, `impact-scan`, `traceability-scan`, `health-scan`, `governance-scan`). Search / impact / traceability / health / analyze commands now consume the unified graph.
- **`graph-utils` v2** (`arckit-claude/hooks/graph-utils.mjs`) — additive opts for the graph-builder API: `withNodeMetadata`, `withContent`, `withPreview`. Backward compatible — existing callers continue to work without change; the new opts are opt-in only.
- New guides: `docs/guides/navigator.md`, `docs/guides/graph-report.md` (mirrored to `arckit-claude/guides/`).

### Changed

- **Hook architecture consolidation.** `/arckit.search`, `/arckit.impact`, `/arckit.traceability`, `/arckit.health`, and `/arckit.analyze` migrated from per-command scan hooks onto the unified `graph-inject` pipeline. Net effect: one graph build per session instead of five separate scans, simpler maintenance, identical user-visible output.
- Officially-maintained baseline: 68 → **70 commands**. Community-contributed overlays unchanged at 34 (EU 7 + FR 12 + AT 3 + UAE 12). Total commands available across all tiers: 104.

### Internal

- 8 PRs merged earlier today: #360, #362, #363, #364, #365, #366, #367, plus replacement PRs #377 (search) and #378 (matrix doc). All source code already on `main` before this docs/release follow-up.

### Breaking changes

None. All hook migrations are output-equivalent; the new commands are additive.

## [4.10.1] - 2026-04-30

### Changed

- **UAE Federal Overlay reclassified from official-baseline to community-contributed.** The 12 `uae-*` commands shipped earlier today as part of the officially-maintained baseline (68 → 80). Within hours the maintainer reclassified them to community-contributed; v4.10.1 lands the corrective metadata. Officially-maintained baseline returns to 68; community-contributed overlays grow from 21 (EU + FR + AT) to 33; total commands available across all tiers stays at 101.

  Reason: solo CODEOWNERS at the official tier is not a sustainable maintenance posture for fast-moving UAE federal regulatory text without a UAE domain co-maintainer. The official-tier citation-accuracy SLA (quarterly review across the federal corpus, regression sweep across 47 reference repositories, output that an architect can hand to counsel without a paragraph of caveats) needs more than one pair of eyes on regulatory text that is still settling. The community marker is the responsible reading frame; recruiting a UAE domain co-maintainer remains the v4.11 priority. Once one joins, the overlay becomes a candidate for official-tier promotion in a future release.

  What changed (metadata only):
  - `[COMMUNITY]` prefix added to the `description:` frontmatter on all 12 `uae-*` command files (matching the `eu-*`, `fr-*`, `at-*` pattern).
  - Inline warning banner added immediately after the YAML frontmatter on each command body, listing UAE Cabinet / PDPL / IAS / Cybersecurity Council as the citation authorities to verify against.
  - `Template Origin: Community` set on all 24 `uae-*` template files (12 in `arckit-claude/templates/`, 12 in `.arckit/templates/`).
  - `EXPERIMENTAL` status tag in place of `LIVE` on the two UAE guides on `docs/guides.html`, and on the 12 UAE rows on `docs/commands.html` (`data-status="experimental"`, prefixed `[COMMUNITY]` descriptions, matching the existing 21 community rows).
  - README "UAE Federal Overlay" section heading changed from "(Official Baseline)" to "(Community-contributed)" with updated banner copy; `docs/index.html`, `docs/articles.html`, and the launch and decree articles in `docs/articles/` updated to community framing.
  - `arckit-claude/config/doc-types.mjs` UAE block comment updated to reflect community-contributed status with co-maintainer recruiting note.
  - `.github/CODEOWNERS` UAE block comment updated to flag community-contributed status with promotion gated on co-maintainer commitment.

  What did NOT change (fully backwards-compatible):
  - All 12 command names (`/arckit.uae-*`).
  - All UAE doc-type codes (`PDPL`, `IAS`, `SDC`, `NCSP`, `UPS`, `ZBUR`, `DREC`, `DSHR`, `NPRA`, `AICH`, `AAUT`, `UPRC`).
  - All frontmatter `handoffs:` chains.
  - All template structures and section bodies.
  - The Document Control conditional rendering rules and the `<!-- DOC-CONTROL-HEADER -->` marker mechanism.
  - The Smart Data classification ladder rendering when `governance_framework: UAE Federal` and `classification_scheme: UAE Smart Data` are set.
  - The canonical chain across the 12 commands.
  - The dual-registration test (`scripts/tests/test-doc-types-dual-registration.mjs`).
  - The `arckit migrate-classification` one-time CLI helper.

## [4.10.0] - 2026-04-30

### Added

- 12-command UAE Federal Overlay as official baseline (68 → 80 commands):
  - Federal data + security: `uae-classification`, `uae-pdpl`, `uae-ias`, `uae-cloud-residency`
  - Federal identity: `uae-uaepass`
  - Cabinet instruments: `uae-zero-bureaucracy`, `uae-digital-records`, `uae-data-sharing`, `uae-priorities-alignment`
  - AI governance: `uae-ai-charter`, `uae-ai-autonomy-tier`
  - Procurement: `uae-procurement`
- New `classification_scheme` plugin userConfig (UK or UAE Smart Data).
- `arckit migrate-classification` one-time CLI helper for migrating existing artefacts from UK ladder to UAE Smart Data.
- Dual-registration CI test catching `doc-types.mjs`/`pages.md` drift.
- New guide `docs/guides/uae-overlay.md` and maintenance doc `docs/guides/uae-overlay-maintenance.md`.

### Changed

- `governance_framework` userConfig description extended to recommend `UAE Federal` as a third value.
- All ~83 templates per directory: Document Control table replaced with `<!-- DOC-CONTROL-HEADER -->` marker resolved at command-execution time.

### Breaking changes

None. Non-UAE projects produce byte-identical Document Control output to v4.9.4.

### Deferred to v4.11 / v5.0

- Bilingual Arabic / English (`uae-translate`).
- Federal Mandate doc-types category (currently the four Cabinet instruments sit under `Governance`).
- Sector overlays (ADHICS, Dubai ISR) as community contributions.

## [4.9.4] - 2026-04-28

### Docs

- Added `arckit-claude/docs/guides/custom-commands.md` (mirrored to `docs/guides/custom-commands.md`) — authoring guide for contributors adding new `/arckit.*` commands. Covers the converter fan-out from the plugin source to six target formats, frontmatter reference, the `$ARGUMENTS` placeholder rewriting table, template-handling differences between Paperclip (embedded) and other targets (verbatim copy), a worked `/arckit.sla` example, the commands/skills/agents/hooks decision table, and a testing checklist. Indexed in `docs/README.md` under a new Contributing subsection. Authored by @Yumstezy (#111, #357)

### Fixed

- `arckit-claude/hooks/allow-mcp-tools.mjs` now auto-allows `mcp__govreposcrape__` tool calls. Four of the five bundled MCPs were already in the auto-allow list — govreposcrape was missing, so every `/arckit.gov-reuse`, `/arckit.gov-code-search`, and `/arckit.gov-landscape` run was hitting a permission dialog on every tool call (#215, #358)
- `scripts/converter.py` no longer recreates `arckit-paperclip/scripts/bash` and `arckit-paperclip/scripts/python` on every run. PR #353 deleted these script directories in favor of the TS-native `src/lib/arckit.ts`, but the converter's `copy_extension_files` loop kept blindly copying them back. New `copy_scripts_to_extension` flag (defaults `True`) on `AGENT_CONFIG` is set to `False` for paperclip; other extensions are unaffected (#356)

## [4.9.3] - 2026-04-28

### Added

- `/arckit.pages` dashboard now surfaces HTML deck artifacts (e.g. `ARC-001-DECK-v1.0.html`) alongside markdown documents in project artifact lists. New `DECK` doc-type code registered in `arckit-claude/config/doc-types.mjs` and the `sync-guides` hook (#354)

### Changed

- `arckit-paperclip` plugin restructured to align with the Paperclip TS plugin authoring-guide spec. Helper bash and python scripts replaced by `src/lib/arckit.ts` library; `manifest.ts`, `command-tools.ts`, `utility-tools.ts`, and `worker.ts` simplified accordingly. Net `-2,507` LOC across the plugin, removes script-execution surface, unblocks future TS-native tool additions (#353)
- `arckit-claude/.claude-plugin/plugin.json` declares `"$schema": "https://json.schemastore.org/claude-code-plugin-manifest.json"` for editor autocomplete and IDE-side validation. Recognised by `claude plugin validate` since Claude Code v2.1.120; forward-compatible because Claude Code ignores `$schema` at load time, so no minimum-version bump (#215, #355)

## [4.9.2] - 2026-04-24

### Changed

- Documented minimum Claude Code version bumped from v2.1.112 to **v2.1.117**. The v2.1.117 release fixes Opus 4.7's `/context` calculation to use the model's native 1M window (was 200K, causing ArcKit's long deep-research and synthesis sessions to autocompact prematurely) and loads agent frontmatter `mcpServers` for `--agent` sessions (lets research agents declare their own MCP surface). Also pulls in the v2.1.116 `gh` rate-limit hint surfacing (benefits 10 research agents and govreposcrape callers), faster MCP startup with multiple stdio servers, and the WebFetch hang fix on very large HTML pages. Updated: `arckit-claude/hooks/version-check.mjs` (`MIN_CLAUDE_CODE_VERSION`), README "Why" blocks, and `mcp-servers.md` prerequisites in plugin + 5 extension dirs (#215, #352)
- `/guides` page now lists all 110 guides; articles page font and hero colour fixed (#350)

### Postmortem context

The v2.1.117 floor independently clears all three Claude Code regressions described in [Anthropic's April 23 postmortem](https://www.anthropic.com/engineering/april-23-postmortem) (effort default lowered Mar 4 – Apr 7, thinking-cache clearing bug Mar 26 – Apr 10 fixed in v2.1.101, "≤25 words between tool calls" verbosity rule Apr 16 – Apr 20 fixed in v2.1.116). Users on v2.1.117+ are clear of all three. ArcKit users who saw thin or context-disconnected outputs from `/arckit.requirements`, `/arckit.research`, `/arckit.sobc`, or `/arckit.autoresearch` between Mar 26 and Apr 20 should re-run on v2.1.117+ for restored quality.

## [4.9.1] - 2026-04-22

### Fixed

- `/arckit.wardley` and `/arckit.wardley.value-chain` quoting rule now treats any whitespace-separated pure-digit word as non-simple, forcing quotes on names like `NIS 2031 FDI Outcomes Reporting`, `ISO 27001 Controls`, `Windows 11 Deployment`, and `Log4j 2024 CVE`. The mermaid `wardley-beta` parser tokenises bare numeric words as numeric literals and fails rendering with `Expecting token of type '[' but found '2031'` (#349)
- `validate-wardley-math.mjs` Stop-hook now runs a 4th check against `mermaid` / `wardley-beta` blocks: scans `component` / `anchor` / `evolve` / `pipeline` / `->` lines, strips quoted and decorator segments, and blocks Stop on any remaining bare-digit word — catches regressions before the rendered page errors (#349)

### Changed

- `docs/guides/enterprise-scale.md` now copied into the 4 extension directories (`arckit-codex`, `arckit-copilot`, `arckit-opencode`, `arckit-paperclip`) that were missing it (converter catch-up) (#349)

## [4.9.0] - 2026-04-21

### Added

- OWM → Mermaid `wardley-beta` conversion fidelity suite: `tests/mermaid-wardley/test-fidelity.mjs` parses every Wardley map in `swardley/WARDLEY-MAP-REPOSITORY`, converts via `convert.mjs`, re-parses, and reports component / anchor / link retention, `|Δε|`, `|Δν|`, pooled drift distribution. Methodology modelled on `tractorjuice/wardleymap_math_model/skills/wardley-map-workspace/compare_all_25.py`. Current result: 100% component / anchor / link retention, `|Δε|` = 0 exactly across 4,905 matched pairs (#339)

### Fixed

- Wardley converter now handles OWM's hybrid `pipeline X [min, max] { 1-D children }` syntax and `evolve` names containing `/.X`. Real-world parse rate 144/147 → 146/147 (the remaining failure is an upstream source-data typo unfixable at the converter layer) (#340)
- Wardley command guidance (`/arckit.wardley`, `/arckit.wardley.value-chain`) plus converter adopt **conditional quoting** based on the `wardley-beta` grammar's `NAME_WITH_SPACES` terminal. Quote names that fall outside `[A-Za-z][A-Za-z0-9_()&]*(?:[ \t]+[A-Za-z(][A-Za-z0-9_()&]*)*` — hyphens, dots, slashes, leading digits — or whose first word matches / prefixes a reserved keyword (`labelling`, `marketplace`, `evolved`, `build release cycle`). Previously-unquoted hyphenated names like `Real-Time Data Processing` or `GPT-4 LLM Service` broke rendering because Mermaid's lexer read the `-` as the start of `->` (#341)
- Wardley converter preserves `label [x, y]` offsets from OWM sources across all three emission sites (top-level components, explicit pipeline-block children, auto-injected pipeline children). Previously every label was silently dropped — 20 lost in `sustainability/introduction example` alone. Respects the three `wardley-beta` grammar rules found along the way: label offsets must be integers (rounded at emission), `anchor` doesn't accept `label` (dropped silently), and `label` must precede decorators on a component line (#344)

### Changed

- Pages-template CDN bumped `mermaid@11.4.1` → `mermaid@11.14.0` across all six `pages-template.html` files (plugin + 5 extensions + `.arckit/templates/`). Mermaid 11.14.0 (2026-04-01) ships the `wardley-beta` diagram type, so generated `docs/index.html` pages now render Wardley maps inline (#337)
- Test suite `tests/mermaid-wardley/` moves from the `pkg.pr.new/mermaid@7147` pre-release build to official `mermaid@^11.14.0`. No behaviour drift — 18/18 synthetic fixtures + 144/147 real-world maps pass, same as pre-release (#338)

### Companion

- Published [`tractorjuice/wardley-maps-mermaid`](https://github.com/tractorjuice/wardley-maps-mermaid) — a public mirror of `swardley/WARDLEY-MAP-REPOSITORY` with each of the 147 maps converted to Mermaid `wardley-beta` alongside the OWM source. All 147 render cleanly under Mermaid 11.14.0. Includes `tools/convert.mjs` + `tools/regenerate.mjs` for local regeneration. Content licensed CC-BY-SA 4.0 matching upstream

## [4.8.0] - 2026-04-20

### Added (Community-contributed)

> ⚠️ The 3 Austrian regulatory commands below are a seed contribution. The verification pass in #333 resolved the majority of `[NEEDS VERIFICATION]` markers with domain-authoritative citations (NISG BGBl. I Nr. 94/2025, VO 2023/2495 thresholds, three-tier CERT reporting, §107 BVergG accessibility). Remaining flagged items (DSB enforcement positions, Land competence boundaries, command-prompt internals) should still be reviewed by an Austrian practitioner (DPO / CISO / Vergabejurist) before external reliance. See #304 for the overlay design.

- `/arckit.at-dsgvo` — [COMMUNITY] assess Austrian DSG / DSGVO obligations — Datenschutzbehörde patterns, §§12–13 DSG image processing, ELGA/GTelG health, §96a ArbVG employee monitoring, age 14 consent
- `/arckit.at-nisg` — [COMMUNITY] assess Austrian NISG (idF BGBl. I Nr. 94/2025 — NIS2 transposition) — Essential/Important designation, three-tier CERT reporting (Sectoral → CERT.at → GovCERT), KSÖ, AT sectoral authorities
- `/arckit.at-bvergg` — [COMMUNITY] generate Austrian BVergG 2018 procurement documentation — Oberschwellen/Unterschwellen (€221K / €443K / €5,538K per VO 2023/2495), ANKÖ, Bestbieterprinzip, BVwG review
- `/arckit.fr-irn` — [COMMUNITY] structure an IRN (Indice de Résilience Numérique) self-assessment following the aDRI framework — 8 resilience pillars × 5 organisational layers. References the official methodology at gitlab.com/digitalresilienceinitiative/adri-irn rather than reproducing scoring criteria (CC BY-NC-ND 4.0 licence incompatible with ArcKit's MIT licence; living standard that evolves actively). Generates `ARC-{id}-IRN-v1.0.md` with scoring scaffold, pre-populated context from existing project artifacts, and clear handoff to the official aDRI evaluation grid (#322)

Registered 3 new doc type codes (ATDSG, ATNISG, BVERGG) in both `arckit-claude/config/doc-types.mjs` and `arckit-claude/commands/pages.md` (dual-registration pattern established in #317). @gtonic added as Austrian domain maintainer; CODEOWNERS lines for `at-*` staged but left commented pending explicit acceptance.

### Fixed

- Extensions: propagate the `.guide-status.community` CSS rule to `pages-template.html` so community-contributed guides render with the correct visual marker in the generated dashboard (#327)
- `sync-guides` hook: register the 18 EU/FR community guide stems so `/arckit.pages` includes them when syncing guide cards into the dashboard
- AT DSG template drift: `arckit-claude/templates/at-dsgvo-template.md` was left at the 220-line seed after #333 enriched only the `.arckit/` copy, which would have served plugin and extension users the pre-verification template. Mirrored the enriched `.arckit/` copy into `arckit-claude/` and re-ran `scripts/converter.py` to propagate to the 4 extension copies

### Docs

- Added @gtonic as a code contributor and Austrian domain maintainer in `docs/contributors.html` (hero stat 8 → 9, Community Impact refreshed to include Austrian regulatory coverage) (#328)
- Moved the architecture book, research, and plan content out to a dedicated `tractorjuice/arckit-book` repo and updated pointers in `wiki.json` accordingly (#324, #325)
- Added `.devin/wiki.json` to steer DeepWiki generation
- Added a Star History chart to `README.md` above Quick Start, with cache-buster query to keep the badge fresh
- Tidied `docs/superpowers/`: deleted shipped plans/specs and added a README explaining the directory's purpose (#326)
- Added design spec and implementation plan for consolidating the dual artifact-type registry (`arckit-claude/config/doc-types.mjs` + the `/arckit.pages` allow-list) into a single source of truth — design only, not yet implemented

## [4.7.2] - 2026-04-19

### Added

- `## Key References` tables in all 18 EU/French community commands pointing to authoritative regulatory sources (EUR-Lex, ANSSI, CNIL, EDPB, ENISA, MITRE), following the existing pattern used by official ArcKit commands (#321)
- 36 new usage guides (18 commands × 2 locations: `docs/guides/` + `arckit-claude/docs/guides/`) for the EU/FR community commands, all carrying `Guide Origin: Community` to preserve provenance. Each guide follows the standard ArcKit guide format: inputs table, syntax, document structure, one-page workflow, review checklist (#321)
- `tests/plugin/test_template_consistency.py` — parametrised test asserting every command-referenced template exists in both `arckit-claude/templates/` and `.arckit/templates/`, and that the two directories stay in sync (#321)
- `tests/plugin/test_commands_structure.py` — `STRICT_COMMANDS` set covering the 18 community commands; enforces presence of `## User Input`, `## Instructions`, `## Success Criteria`, `## Example Usage`, labelled code fences, and no trailing spaces (#321)
- Spec and implementation plan for adding a dedicated community-commands table to `docs/commands.html` (not yet implemented)

### Fixed

- Multiple stale command-count references across `docs/`: `commands.html` hero stat, `<h2>` heading, meta tags, schema, and filter UI all showed `67` instead of the correct baseline of `68` (the `/arckit.grants` row was also missing from the main table and has been added). `docs/getting-started.html` updated from "67 commands" to "68 commands" in 5 locations
- Internal inconsistency in `docs/DEPENDENCY-MATRIX.md`: REQ fan-in was listed as "36 commands" in one place and "37 commands" in another (list contains 37); stakeholders fan-out was listed as both "22 commands" and "23 commands" (list contains 23). Corrected to match the actual lists
- Stale historical reference "all 40 commands across 16 tiers" in `docs/WORKFLOW-DIAGRAMS.md` updated to 68

### Changed

- `README.md` and `docs/DEPENDENCY-MATRIX.md` updated to document the 18 EU/FR community commands: README adds a `### Phase 14.5: Compliance Assessment (EU and French Government)` workflow section (top-line count stays at 68 — community counted separately per policy); DEPENDENCY-MATRIX adds a `2026-04-19` changelog entry with dependency graph and typical compliance paths (#321)
- Regenerated extension artefacts for the 18 community commands via `scripts/converter.py`: Paperclip `src/data/commands.json` refreshed to include new Key References; 90 community guide files copied into extension directories (`arckit-codex/docs/guides/`, `arckit-copilot/docs/guides/`, `arckit-gemini/docs/guides/`, `arckit-opencode/docs/guides/`, `arckit-paperclip/docs/guides/`)

## [4.7.1] - 2026-04-19

### Fixed

- `/arckit.pages` was silently omitting the 18 v4.7.0 community-contributed type codes (RGPD, NIS2, AIACT, DORA, CRA, DSA, DATAACT, CNIL, SECNUM, MARPUB, DINUM, EBIOS, ANSSI, CARTO, DR, ALGO, PSSI, REUSE) from the rendered dashboard. The `update-manifest.mjs` hook correctly recorded the artifacts in `docs/manifest.json` (it reads from `arckit-claude/config/doc-types.mjs`), but the `/arckit.pages` prompt has its own hardcoded "Only include these known artifact types" allow-list at `arckit-claude/commands/pages.md:198` that was missing the new codes. Added all 18 to the table grouped by category, plus a note pointing back to `doc-types.mjs` as the single source of truth (#317)

### Documentation

- `arckit-claude/config/doc-types.mjs` — added a prominent `⚠️ DUAL REGISTRATION REQUIRED` warning at the top so future contributors know to update both `doc-types.mjs` and `pages.md` when adding new type codes (#317)

## [4.7.0] - 2026-04-19

### Added (Community-contributed)

> ⚠️ The 18 EU and French regulatory commands below are community-contributed and have not yet been validated against current ANSSI / CNIL / EU regulatory text. Output should be reviewed by qualified DPO / RSSI / legal counsel before reliance. Citations may lag the current source — verify before use. Domain maintainer: [@thomas-jardinet](https://github.com/thomas-jardinet) — auto-requested for review on `eu-*` / `fr-*` changes via `.github/CODEOWNERS`.

- `/arckit.eu-rgpd` — [COMMUNITY] generate GDPR (EU 2016/679) compliance assessment for EU/EEA data processing — member-state-neutral, covers all DPAs, cross-border transfers, breach notification
- `/arckit.eu-nis2` — [COMMUNITY] assess NIS2 Directive compliance obligations for EU member state operators of essential services and important entities
- `/arckit.eu-ai-act` — [COMMUNITY] assess EU AI Act (Regulation 2024/1689) compliance, risk classification, and conformity requirements
- `/arckit.eu-dora` — [COMMUNITY] assess DORA (EU 2022/2554) compliance for financial sector entities operating in the EU
- `/arckit.eu-cra` — [COMMUNITY] assess EU Cyber Resilience Act (Regulation 2024/2847) for products with digital elements
- `/arckit.eu-dsa` — [COMMUNITY] assess EU Digital Services Act (Regulation 2022/2065) for online intermediaries, platforms, and VLOPs
- `/arckit.eu-data-act` — [COMMUNITY] assess EU Data Act (Regulation 2023/2854) for connected products, data holders, and DAPS
- `/arckit.fr-secnumcloud` — [COMMUNITY] assess SecNumCloud 3.2 qualification for French sovereign cloud procurement and OIV/OSE obligations
- `/arckit.fr-marche-public` — [COMMUNITY] generate French public procurement documentation aligned with code de la commande publique, UGAP catalogue, and DINUM standards
- `/arckit.fr-dinum` — [COMMUNITY] assess French digital administration standards: RGI, RGAA, RGESN, RGS, and DINUM doctrine cloud de l'État
- `/arckit.fr-rgpd` — [COMMUNITY] French CNIL-specific GDPR layer: cookies, HDS, age 15, CNIL référentiels — supplements `/arckit.eu-rgpd`
- `/arckit.fr-ebios` — [COMMUNITY] EBIOS Risk Manager 5-workshop study following the ANSSI methodology
- `/arckit.fr-anssi` — [COMMUNITY] assess compliance with the ANSSI Guide d'hygiène informatique (42 measures) and cloud recommendations
- `/arckit.fr-anssi-carto` — [COMMUNITY] ANSSI-methodology IS cartography across business / application / system / network levels
- `/arckit.fr-dr` — [COMMUNITY] Diffusion Restreinte handling compliance (II 901/SGDSN/ANSSI)
- `/arckit.fr-algorithme-public` — [COMMUNITY] public algorithm transparency notice (Article L311-3-1 CRPA)
- `/arckit.fr-pssi` — [COMMUNITY] generate an Information System Security Policy (PSSI) per ANSSI/RGS
- `/arckit.fr-code-reuse` — [COMMUNITY] public code reuse assessment (code.gouv.fr, SILL, EUPL) before building

### Added

- `.github/CODEOWNERS` — establishes domain ownership; `@thomas-jardinet` is auto-requested for review on changes to `eu-*` / `fr-*` commands and templates. Repo owner `@tractorjuice` remains final approver via the default `*` rule.
- README — new "EU & French Regulatory Compliance (Community)" section listing all 18 commands with maintainer credit (#316)
- `docs/contributors.html` — new card for `@thomas-jardinet` (Code Contributor + Domain Maintainer EU & FR); contributor count 7 → 8 (#316)

### Fixed

- `validate-arc-filename.mjs` PreToolUse hook was blocking every Write call from the new EU and FR commands with exit code 2 ("Unknown document type code"). Registered all 18 codes (RGPD, NIS2, AIACT, DORA, CRA, DSA, DATAACT, CNIL, SECNUM, MARPUB, DINUM, EBIOS, ANSSI, CARTO, DR, ALGO, PSSI, REUSE) in `arckit-claude/config/doc-types.mjs` — the single source of truth that all 6 ArcKit hooks import for display names and categorisation. The 7 EU commands shipped via #314 had been broken at the hook layer until #316 hotfixed them (#316)

## [4.6.13] - 2026-04-19

### Fixed

- `stale-artifact-scan` monitor exited 1 mid-loop in real ArcKit repos. Two bundled fixes in `arckit-claude/scripts/bash/detect-stale-artifacts.sh`: (a) dropped an unused `source common.sh` line that was leaking `errexit + pipefail` into the monitor and aborting the script the first time a `grep | sed | tr` pipeline returned no match; (b) made the Document Control `Status` grep robust to `**markdown bold**` and anchored it so it no longer accidentally matches `| status |` rows in entity-attribute tables further down the file. Net effect: monitor now exits 0 and surfaces both review-overdue *and* DRAFT-unchanged artifacts (the latter were silently skipped before) (#307)

## [4.6.12] - 2026-04-18

### Fixed

- Plugin manifest rejected by Claude Code v2.1.114 with `userConfig.*.type` and `userConfig.*.title` validation errors. Added the newly-required `title` and `type: "string"` fields to all five `userConfig` entries in `arckit-claude/.claude-plugin/plugin.json`. Without this fix the plugin fails to install on Claude Code v2.1.114+ (#302)

## [4.6.11] - 2026-04-18

### Added

- `keep-coding-instructions: true` on 5 long-running commands (`requirements`, `research`, `sobc`, `datascout`, `framework`) — persists the command's instructions across `/compact` so Claude Code doesn't drop the template and traceability rules mid-run. Requires Claude Code v2.1.94+; the converter already strips the field for non-Claude extensions (Phase 1 work, now activated) (#215, #301)

## [4.6.10] - 2026-04-18

### Added

- Plugin `monitors` manifest key (Claude Code v2.1.105+) with a `stale-artifact-scan` monitor that runs at session start. The monitor (`arckit-claude/scripts/bash/detect-stale-artifacts.sh`) scans `projects/` for ARC-*.md artifacts whose Document Control `Next Review Date` is overdue or whose `Status: DRAFT` is 14+ days old, emitting one notification per stale file (capped at 10). Silent in non-ArcKit repos (#215, #300)
- Autoresearch guide documents the built-in `Monitor` tool (v2.1.98+) for streaming overnight autoresearch progress from a second session without blocking the experiment loop (#215, #300)

## [4.6.9] - 2026-04-18

### Added

- SessionStart version check now warns when the Claude Code client is below the documented minimum (v2.1.112). Detection prefers `$CLAUDE_CODE_VERSION` env var and falls back to `spawnSync('claude', ['--version'])` with a 2s timeout. Warning lists features lost on older clients (userConfig, hook `if:`, skill `paths:`, Opus 4.7 `xhigh`/Auto mode). Silent on detection failure (#215, #299)

## [4.6.8] - 2026-04-18

### Added

- Plugin `userConfig` (Claude Code v2.1.83+) — plugin prompts at enable time for `GOOGLE_API_KEY` / `DATA_COMMONS_API_KEY` (both sensitive, stored in system keychain) plus org defaults (`organisation_name`, `default_classification`, `governance_framework`). `.mcp.json` uses `${user_config.KEY}` placeholders; the converter rewrites these to `${KEY}` shell env vars for Codex/Gemini/OpenCode/Copilot targets (#215, #298)

### Changed

- Existing users enabling v4.6.8+ in Claude Code will be prompted once for MCP API keys and org defaults; existing `GOOGLE_API_KEY` / `DATA_COMMONS_API_KEY` shell env vars continue to work for non-plugin contexts (Codex / Gemini / OpenCode / Copilot).

## [4.6.7] - 2026-04-18

### Added

- `docs/llms.txt` — LLM-friendly site index for arckit.org following the [llmstxt.org](https://llmstxt.org/) standard. Indexes the homepage, getting started, command/guide catalogue, DDaT role guides, use cases, and source distributions. Added to `sitemap.xml`.
- `/arckit.pages` now generates `docs/llms.txt` in downstream ArcKit project repositories alongside `index.html` and `manifest.json`. Uses `raw.githubusercontent.com` URLs for project markdown artifacts and relative paths for the site-local dashboard and guides. Hand-curated `docs/llms.txt` files (without the ArcKit generation marker) are preserved across re-runs.
- Document `ENABLE_PROMPT_CACHING_1H=1` (Claude Code v2.1.108+) recommendation in MCP setup and autoresearch guides for long ArcKit workflows and overnight optimisation runs (#215)
- Phase 1 adoption of Claude Code v2.1.84+ plugin capabilities (#215, #297):
  - `paths:` globs on all 4 plugin skills (`architecture-workflow`, `mermaid-syntax`, `plantuml-syntax`, `wardley-mapping`) for sharper auto-activation on ArcKit artifact patterns
  - `if:` conditions (v2.1.85+) on `validate-arc-filename`, `score-validator`, and `update-manifest` hooks to narrow triggering to `projects/**` writes and avoid unnecessary Node process spawns
  - `CLAUDE.md` documents new command frontmatter (`keep-coding-instructions`, `xhigh` effort value), agent frontmatter (`initialPrompt`), skill frontmatter (`paths:`), and hook `if:` field with permission rule syntax examples

### Changed

- Bump minimum Claude Code version to v2.1.112 to unlock Opus 4.7 `xhigh` effort tier and Auto mode for deep-research agents and synthesis commands (#215)
- `scripts/converter.py` extends Claude-only-field stripping for non-Claude targets: commands drop `keep-coding-instructions` and `paths`; agents drop `initialPrompt`, `maxTurns`, and `disallowedTools` in addition to `effort`; reference skills copied to extension dirs have `paths:` stripped post-copy (#215, #297)

## [4.6.6] - 2026-04-09

### Added

- Managed agent deployment — deploy any of the 10 ArcKit agents as Claude Managed Agents via the Anthropic API (`scripts/managed-agents/arckit-agent.py`) (#282)
- 3 MCP servers registered on managed agents with `always_allow` permission (AWS Knowledge, Microsoft Learn, govreposcrape)
- 4 custom skills uploaded to managed agents (architecture-workflow, mermaid-syntax, plantuml-syntax, wardley-mapping)

### Changed

- Bump minimum Claude Code version to v2.1.97 (#215)

## [4.6.5] - 2026-04-08

### Fixed

- Pages dashboard not showing global project documents from subdirectories (research, diagrams, decisions, wardley-maps, data-contracts, reviews)

## [4.6.4] - 2026-04-07

### Added

- `/arckit.grants` command (68th command) — research UK government grants, charitable funding, and accelerator programmes with eligibility scoring (#277)
- `arckit-grants` agent (10th agent) — autonomous web research across UKRI, Innovate UK, NIHR, DSIT, DASA, Wellcome, Nesta, Health Foundation, 360Giving/GrantNav, and accelerators
- `GRNT` document type for grants research reports (Research category, `research/` subdirectory)
- Grants template with project funding profile, per-grant eligibility scoring, comparison table, recommended strategy, and citation traceability

## [4.6.3] - 2026-04-06

### Added

- Document version badges in pages sidebar — every document shows its version (e.g., v1.0) with an inline dropdown selector when multiple versions of the same document exist
- Citation traceability for external documents — inline citation markers (`[DOC-CN]`) and structured "External References" section with Document Register, Citations, and Unreferenced Documents tables (#158, #207)
- Shared citation instructions file referenced by all 43 commands and 7 research agents

## [4.6.2] - 2026-04-05

### Added

- Mermaid `wardley-beta` test suite — 98% pass rate on 147 real-world maps, ArcKit syntax 100% valid (#271)
- Hooks documentation guide (`docs/guides/hooks.md`) across all distribution formats
- Paperclip plugin scaffolding with TypeScript source, bash/python scripts, and VERSION file

### Fixed

- Resolve 6 hook bugs and add hooks documentation (#271)
- Add `name` field to generated Codex agent `.toml` files — Codex CLI requires a non-empty name (#269)
- Flatten `[agents.roles.X]` to `[agents.X]` in Codex `config.toml` to prevent `roles` being misinterpreted as a malformed agent role (#269)
- Bump minimum Claude Code version to v2.1.90 across all documentation

## [4.6.1] - 2026-03-28

### Fixed

- Trim all 4 skill descriptions to under 250 characters for Claude Code v2.1.86 context cap (#215)

## [4.6.0] - 2026-03-24

### Changed

- All 9 agents now use `model: inherit` instead of hardcoded `sonnet` — agents use whatever model the user is running (Opus users get Opus, Sonnet users get Sonnet)
- Added `effort: high` to 10 commands: analyze, dfd, diagram, gcloud-clarify, gcloud-search, impact, principles, principles-compliance, servicenow, story (58 of 67 commands now have effort set)
- Autoresearch: `effort:` and `model:` are now tuneable parameters alongside prompt text
- Autoresearch: plateau threshold increased from 5 to 15 consecutive discards
- Autoresearch: results.tsv now tracks effort and model columns

### Fixed

- Preserve accented characters in `slugify()` function — use locale-aware `[:alnum:]` instead of `[a-z0-9]`

## [4.5.3] - 2026-03-24

### Fixed

- Update agent count from 6 to 9 in README, plugin README, and remote-control guides
- Update MCP server count from 4 to 5 in plugin README (add govreposcrape)
- Update automation hook count from 4 to 5 in README
- Update Copilot prompt file and agent counts in README
- Merge optimised gov agent prompts (gov-reuse 9.4, gov-code-search 8.8, gov-landscape 8.6)

## [4.5.2] - 2026-03-23

### Fixed

- Add govreposcrape MCP server to Gemini extension
- Update command count from 64 to 67 across all docs, HTML pages, plugin manifests, and extension configs
- Update agent count from 6 to 9 and hook count from 4 to 5 in docs

## [4.5.0] - 2026-03-23

### Added

- **govreposcrape MCP server** — Semantic search over 24,500+ UK government repositories (no API key required)
- `/arckit.gov-reuse` command and agent — Discover reusable UK government code before building from scratch
- `/arckit.gov-code-search` command and agent — Search UK government repositories using natural language queries
- `/arckit.gov-landscape` command and agent — Map the UK government code landscape for a domain
- Government Code Reuse Check step in `/arckit.research` agent — adds "Reuse Government Code" as 5th build-vs-buy option
- Government Code for Data Integration step in `/arckit.datascout` agent — discovers existing API client libraries
- Government Implementation Patterns step in AWS, Azure, and GCP research agents — checks for government precedent
- Document type codes: GOVR (Government Reuse Assessment), GCSR (Government Code Search Report), GLND (Government Landscape Analysis)
- GOVR, GCSR, GLND added to `/arckit.pages` artifact type list

## [4.4.0] - 2026-03-21

### Added

- Wardley map mathematical model metrics in commands and autoresearch
- Git worktree isolation for autoresearch
- Autoresearch guide for self-improving command prompts
- Rate limit display in statusline

### Fixed

- Sync guides between arckit-claude and docs directories

## [4.3.1] - 2026-03-18

### Added

- Mermaid `wardley-beta` dual output for Wardley map commands — generates both OWM syntax and Mermaid diagram blocks
- Mermaid wardley-beta examples added to mapping references
- Mermaid viewing guidance added to wardley and value chain guides
- Claude Code v2.1.78 agent frontmatter support (`effort`, `maxTurns`, `disallowedTools`) and `StopFailure` hook
- Mermaid special character escaping guidance for diagram command

### Fixed

- Missing component declaration for pipeline parent in Mermaid example

## [4.3.0] - 2026-03-16

### Added

- `/arckit.wardley.value-chain` command — Decompose user needs into value chains
- `/arckit.wardley.doctrine` command — Assess organizational doctrine maturity (4 phases, 40+ principles)
- `/arckit.wardley.gameplay` command — Analyze strategic plays from 60+ gameplay patterns with D&D alignment
- `/arckit.wardley.climate` command — Assess 32 climatic patterns across 6 categories
- Wardley reference files enriched from 3 Wardley Mapping books (doctrine, gameplays, climatic patterns)
- 4 new document types: WVCH, WDOC, WGAM, WCLM
- 4 new document templates and usage guides

### Fixed

- `wardley.md` hook reference corrected from `python3 .py` to `node .mjs`

## [4.2.11] - 2026-03-16

### Added

- Systems thinking foundations in framework command: Ashby's Law of Requisite Variety, Conant-Ashby Good Regulator Theorem, Gall's Law, and Conway's Law integrated into agent guidance, template, and quality checks
- Version check SessionStart hook: compares local plugin version against latest GitHub release and notifies users when an update is available

## [4.2.10] - 2026-03-15

### Added

- Add GitHub issue forms for bugs, features, and questions (#171)

### Fixed

- Correct 9 dependency matrix discrepancies from audit (#170)
- Wrap mermaid.run() in try-catch to prevent page crash on bad diagrams (#172)

## [4.2.4] - 2026-03-11

### Fixed

- Moved STORY doc type from Other to Planning category

## [4.2.3] - 2026-03-11

### Fixed

- Deduplicated cross-reference edges in dependency graph

## [4.2.2] - 2026-03-11

### Fixed

- Dependency map always shows 000-global documents when filtering by project

## [4.2.1] - 2026-03-11

### Fixed

- Dependency map grid layout wrapping, null property crashes, and filtered hidden files from manifest

## [4.2.0] - 2026-03-11

### Added

- Interactive dependency map visualization in pages dashboard with SVG rendering, category-layered layout, hover/click interactions, project filtering, and orphan detection

### Fixed

- Explicit UTF-8 encoding on all Python file I/O operations to prevent encoding issues on non-English systems

## [4.1.1] - 2026-03-11

### Added

- `/arckit.search` command for keyword, type, and requirement ID search across all project artifacts with pre-processing hook
- `/arckit.score` command for structured vendor scoring with JSON storage, comparison, sensitivity analysis, and audit trail
- `/arckit.impact` command for blast radius analysis and reverse dependency tracing
- GitHub Copilot extension (`arckit-copilot/`) — new distribution format with `.prompt.md` files and custom agents
- GitHub Copilot tab added to `docs/index.html` and `getting-started.html`
- Session learner skill for capturing and replaying session insights

## [4.0.2] - 2026-03-08

### Added

- `/arckit.framework` command for transforming architecture artifacts into a structured, reusable framework (agent-delegating)
- `/arckit.glossary` command for generating comprehensive project glossary with terms, definitions, and cross-references
- `/arckit.maturity-model` command for generating capability maturity model with current-state assessment and improvement roadmap
- Missing guides for `dfd`, `health`, and `init` commands
- `dfd` command added to DEPENDENCY-MATRIX with row and column

### Fixed

- Framework command referenced wrong template filename (`framework-template.md` → `framework-overview-template.md`)
- Stale command counts (53 → 57) across all docs, guides, commands.html, and extension copies
- Stale agent counts (5 → 6) in MCP servers and remote control guides

## [2.22.6] - 2026-03-05

### Changed

- Add .worktrees/ to gitignore

## [2.22.5] - 2026-03-01

### Fixed

- **Template status line showed ambiguous Version label** — renamed `**Version**: [VERSION]` to `**ArcKit Version**: [VERSION]` on the status blockquote line across all 50 templates so AI correctly fills the ArcKit version instead of the document version
- **Tech-note and vendor-profile templates missing status line** — added the `> **Template Status**: Live | **ArcKit Version**: [VERSION] | **Command**: ...` blockquote to align with the other 48 templates
- **Health command always writes docs/health.json** — ensures dashboard integration works even when docs directory already exists

## [2.22.4] - 2026-03-01

### Fixed

- **Traceability hook missed FR and NFR requirements** — heading regex only matched h3 (`###`) but the requirements template uses h4 (`####`) for FR, NFR, INT, and DR sections (plugin fix, see plugin CHANGELOG for details)

---

## [2.22.0] - 2026-03-01

### Added

- **Centralized doc type config** — `arckit-claude/config/doc-types.mjs` is the single source of truth for all 49 document type codes, replacing duplicated data across 5+ files
- **Research subdirectory routing** — research types (RSCH, AWRS, AZRS, GCRS, DSCT) are now multi-instance and auto-route to `research/` with sequence numbers
- **GAPS and VEND doc type codes** — Gap Analysis (Governance) and Vendor Evaluation (Procurement)

### Fixed

- **Command filename mismatches** — HLD→HLDR, DLD→DLDR, `data-mesh-contracts/`→`data-contracts/`
- **Inconsistent categories** — DSCT (Discovery), PLAT (Architecture), DFD (Architecture) standardized across all hooks

### Changed

- **Research agents use inline filenames** — removed `generate-document-id.py` calls from 5 agents; PreToolUse hook handles filename correction
- **Multi-instance types updated** — `generate-document-id.sh` and `.py` (both copies) now list all 10 multi-instance types

---

## [2.21.0] - 2026-03-01

### Added

- **Traceability pre-processor hook** — automatically extracts requirements from project artifacts and computes coverage metrics before the traceability command runs

---

## [2.20.5] - 2026-02-28

### Fixed

- **Hooks false-positive on unrelated commands** — smart guards prevent pages/health hooks firing when other commands mention them in body text

---

## [2.20.4] - 2026-02-28

### Fixed

- **Pages command ignores hook stats** — removed all tools from allowed-tools and strengthened hook output to prevent AI from reading manifest

---

## [2.20.3] - 2026-02-28

### Fixed

- **Hooks fail via Skill tool** — removed redundant regex guards from pages and health hooks

---

## [2.20.2] - 2026-02-28

### Fixed

- **ANAL files missing from pages manifest** — fixed category mismatch and prevented AI from overwriting hook-generated manifest

---

## [2.20.1] - 2026-02-28

### Fixed

- **Analysis report type code** — standardized `ANLZ` → `ANAL` across all commands and guides

---

## [2.20.0] - 2026-02-28

### Added

- **Health pre-processor hook** — `/arckit:health` fully handled by hook (20-50+ Read tool calls → zero)

---

## [2.19.0] - 2026-02-28

### Added

- **Pages pre-processor hook** — `/arckit:pages` fully handled by hook (~310 tool calls → zero)

---

## [2.18.0] - 2026-02-28

### Added

- **Guide sync hook** — `/arckit:pages` guide sync via native fs hook instead of Read+Write tool calls

---

## [2.17.0] - 2026-02-28

### Added

- **Tiered deviation classification** for conformance assessment — GREEN/YELLOW/RED tiers overlay on PASS/FAIL, classifying FAIL findings by actionability (#95)
- **Conversational gathering rules** (max 2 rounds) on 15 commands (#94)
- **STANDALONE/SUPERCHARGED degradation** for cloud research commands (#93)

---

## [2.16.0] - 2026-02-28

### Added

- **Quality checklist** — shared `references/quality-checklist.md` with 10 common checks and 47 per-type checks for artifact verification before write (#92)
- **`argument-hint` frontmatter** on all 53 plugin commands

---

## [2.15.1] - 2026-02-28

### Fixed

- Markdown lint CI now recurses into subdirectories correctly
- Suppress MD038 false positive for intentional space-in-code-span in DEPENDENCY-MATRIX.md

---

## [2.15.0] - 2026-02-28

### Added

- **Markdown linting CI** — `.markdownlint-cli2.jsonc` config + `.github/workflows/lint-markdown.yml` enforcing consistent markdown formatting; auto-fix of 39K+ violations across 571 files

### Fixed

- Markdown formatting across all templates, commands, guides, agents, and documentation files

---

## [2.14.0] - 2026-02-28

### Added

- **Handoffs frontmatter** — 16 plugin commands declare `handoffs:` for machine-readable workflow navigation; converter renders as `## Suggested Next Steps` in Codex/OpenCode/Gemini output
- **Release automation** — `generate-release-notes.sh` + GitHub Actions workflow for automatic releases on tag push
- **Version automation** — `bump-version.sh` updates all version files in one command

### Changed

- **Config-driven converter** — `scripts/converter.py` refactored to use `AGENT_CONFIG` dictionary and PyYAML for frontmatter parsing

---

## [2.13.2] - 2026-02-28

### Fixed

- **Node.js hooks** — rewrote all 7 plugin hooks from Python to Node.js (.mjs) for Windows compatibility (#86)
- Version bump across all distribution formats

---

## [2.13.1] - 2026-02-27

### Fixed

- **Cross-platform commands & agents** — removed bash-only patterns from 7 commands and 5 agents, replacing with Glob/Read/Write tool instructions and Python scripts for full Windows compatibility
- Regenerated all Codex/OpenCode/Gemini formats via converter
- Version bump across all distribution formats

---

## [2.13.0] - 2026-02-27

### Added

- **NCSC VMS, Cyber Action Plan & Cyber Profession** — `/arckit:secure` updated with VMS enrollment (CAF C2, Section 6.1), Cyber Action Plan Alignment (Section 9.4), and Government Cyber Security Profession (Section 11)
- **Structured vulnerability management** — `/arckit:operationalize` Section 11 expanded with vulnerability scanning (VMS integration), remediation SLAs, and patch management subsections
- **Critical Vulnerability Remediation runbook** (6.7) — new runbook in `/arckit:operationalize` for critical CVEs and VMS alerts

### Changed

- GovS 007 mapping updated for principles 5 and 8 in `/arckit:secure`
- Handover checklist and NCSC guidance include VMS items in `/arckit:operationalize`
- Version bump across all distribution formats

---

## [2.12.3] - 2026-02-26

### Changed

- **Pages header: Repository icon** — replaced text link with GitHub icon next to theme toggle
- **Pages header: version badge** — ArcKit version displayed in header menu
- Version bump across all distribution formats

---

## [2.12.2] - 2026-02-26

### Fixed

- **Pages template: GitHub Pages fallback** (#80) — tries relative paths first, falls back to `raw.githubusercontent.com` for GitHub Pages
- Version bump across all distribution formats

---

## [2.12.1] - 2026-02-26

### Changed

- **Pages template: relative paths instead of GitHub raw URLs** (#79) — site now works on any static hosting provider
- **Pages command: hosting-agnostic language** (#79) — updated from "GitHub Pages" to generic "documentation site"
- **Pages error handling: safe DOM methods** (#79) — simplified to generic "Document not found" message
- Version bump across all distribution formats

---

## [2.12.0] - 2026-02-26

### Added

- **STALE-EXT detection rule for `/arckit:health`** (#77) — flags external files newer than project artifacts with command recommendations
- **External file detection hooks** (#77) — SessionStart hook auto-detects new external files; context hook flags them as **NEW**
- **PlantUML Syntax Reference skill** (`plantuml-syntax`) (#78) — 10 reference files with C4-PlantUML layout conflict rules
- **Format-specific syntax loading in `/arckit:diagram`** (#78) — loads PlantUML or Mermaid references based on selected format
- **Mermaid ERD syntax rules** (#78) — prevents invalid `PK_FK` key type

### Changed

- Version bump across all distribution formats

---

## [2.11.0] - 2026-02-26

### Added

- **Mermaid Syntax Reference skill** (`mermaid-syntax`) — 30 official Mermaid syntax reference files covering all 23 diagram types plus configuration and theming
- `/arckit.start` onboarding command with project detection and workflow routing
- 10 Mermaid-generating commands now read type-specific syntax references before generating Mermaid code

### Changed

- Getting Started guide now covers both `/arckit.start` and `/arckit.init` in a single combined guide
- GitHub Pages Getting Started section updated with `/arckit.start` and `/arckit.init` steps
- `/arckit.pages` command — added 5 missing guides to category and status tables
- Moved `c4-diagram-reference.md` to `skills/mermaid-syntax/references/c4-layout-science.md`
- Version bump across all distribution formats

---

## [2.10.0] - 2026-02-25

### Added

- **DDaT Role Guides** (#75) — 18 role-based guides mapping ArcKit commands to UK Government DDaT Capability Framework roles (Architecture, Chief Digital and Data, Product and Delivery, Data, IT Operations, Software Development)
- "Roles" nav link in GitHub Pages template with dedicated roles index page
- `roleGuides` array in manifest.json for role guide discovery

### Changed

- Version bump across all distribution formats

---

## [2.9.0] - 2026-02-25

### Added

- `/arckit.conformance` command for architecture conformance assessment — validates ADR decisions against designs, checks architecture drift, tracks technical debt, and enforces custom constraint rules (#55)

### Changed

- Version bump across all distribution formats

---

## [2.8.8] - 2026-02-25

### Fixed

- **Markdown escaping for `<` and `>` in generated documents** (#67) — added instruction to all 49 document-generating commands and 5 agents to space-separate less-than/greater-than comparisons (e.g., `< 3 seconds` instead of `<3 seconds`) so markdown renderers don't misinterpret them as HTML tags or emoji

### Changed

- Version bump across all distribution formats

---

## [2.8.7] - 2026-02-25

### Added

- **PlantUML rendering in Pages** — pages template renders PlantUML code blocks as SVG diagrams via PlantUML server, with interactive pan/zoom, dark mode, and fullscreen support

### Changed

- Version bump across all distribution formats

---

## [2.8.6] - 2026-02-25

### Fixed

- **Mermaid label compatibility for presentations** (#73, #70) — ASCII-only, no-hyphens, no-special-characters rules for Mermaid labels
- **Diagram command UX** (#71, #65) — ask both questions in single prompt, clarified skip rules

### Added

- **Mermaid Compatibility section** in presentation guide
- **Plugin setup guide and Productivity Guide** synced to OpenCode extension

### Changed

- Version bump across all distribution formats (CLI, plugin, Gemini extension, OpenCode extension, marketplace)

---

## [2.8.5] - 2026-02-24

### Added

- **PlantUML C4 output format for `/arckit.diagram`** (#65) — C4 diagram types now offer PlantUML C4 as an alternative to Mermaid
- **Platform support documentation** (#71) — README and docs note Linux as primary platform, devcontainer/WSL2 for Windows
- **Pages template support for `/arckit:customize`** (#72)

### Changed

- Version bump across all distribution formats (CLI, plugin, Gemini extension, OpenCode extension, marketplace)

---

## [2.8.4] - 2026-02-24

### Added

- **Interactive zoom/pan for Mermaid diagrams** — scroll to zoom, drag to pan, double-click to zoom in, toolbar controls (zoom-in, zoom-out, reset, fullscreen), keyboard shortcuts (`+`/`-`/`0`/`f`/`Escape`), and touch pinch-to-zoom via svg-pan-zoom library
- **Diagram fullscreen mode** — expand any diagram to a full-screen overlay with `f` key or toolbar button
- **Accessible diagram controls** — focusable viewports with ARIA labels, keyboard navigation, always-visible controls on mobile/touch devices

### Changed

- Version bump across all distribution formats (CLI, plugin, extension, marketplace)

---

## [2.8.3] - 2026-02-20

### Added

- **Dark mode for pages template** — CSS-variable-driven dark theme with sun/moon toggle in header, system preference detection (`prefers-color-scheme`), and localStorage persistence
- **Auto-sync guides from plugin** — `/arckit.pages` now copies all guides from the plugin to `docs/guides/` before scanning, ensuring repos always have the latest guides
- **4 missing guides synced to plugin** — `artifact-health`, `c4-layout-science`, `knowledge-compounding`, `security-hooks`

### Changed

- Replaced ~35 hardcoded colour values in pages template with semantic CSS variables
- Mermaid diagrams switch between default/dark theme based on mode
- SVG donut chart text colour reads from CSS variable for dark mode compatibility
- Version bump across all distribution formats (CLI, plugin, extension, marketplace)

---

## [2.8.2] - 2026-02-20

### Added

- **Health dashboard panel in `/arckit.pages`** — pages template loads `docs/health.json` (when present) and renders an Artifact Health panel with severity bars, findings-by-type breakdown, and a per-project Health column with traffic-light colours
- **`JSON=true` flag for `/arckit.health`** — writes machine-readable `docs/health.json` for dashboard integration alongside the console report

### Fixed

- **All 64 guides now listed in pages command** — added 19 missing guides to category/status tables and corrected status discrepancies (sow/evaluate/customize → live, pages → alpha per README)

### Changed

- Version bump across all distribution formats (CLI, plugin, extension, marketplace)

---

## [2.8.1] - 2026-02-20

### Added

- **Vendor profiles & tech notes in `/arckit.pages`** — pages command and HTML template now discover, index, and display vendor profiles (`vendors/*-profile.md`) and tech notes (`tech-notes/*.md`) with search, dashboard metrics, Knowledge column, and sidebar navigation (#62)

### Changed

- Version bump across all distribution formats (CLI, plugin, extension, marketplace)

---

## [2.8.0] - 2026-02-20

### Added

- **Knowledge compounding from research** — `/arckit.research` now spawns standalone vendor profiles (`vendors/`) and tech notes (`tech-notes/`) from research findings; use `--no-spawn` to skip (#59, thanks @DavidROliverBA)
- **`/arckit.health` command** (51st command) — scans projects for stale research, forgotten ADRs, unresolved review conditions, orphaned artifacts, missing traceability, and version drift (#60, thanks @DavidROliverBA)
- **Security hooks** — three new hooks for secret and sensitive file protection: prompt secret detection, file content scanning, and sensitive file path blocking (#56, thanks @DavidROliverBA)
- **C4 layout science for `/arckit.diagram`** — research-backed layout reference template (Sugiyama algorithm, tier-based ordering, edge crossing targets) and 6-criterion diagram quality gate (#57, thanks @DavidROliverBA)

### Changed

- Version bump across all distribution formats (CLI, plugin, extension, marketplace)

---

## [2.7.1] - 2026-02-20

### Added

- **Wardley Map validation Stop hook** — per-command Stop hook on `/arckit.wardley` validates generated maps for stage-evolution alignment, coordinate ranges, and OWM syntax consistency against Component Inventory tables before finalizing

### Changed

- Version bump across all distribution formats (CLI, plugin, extension, marketplace)

---

## [2.7.0] - 2026-02-19

### Added

- **UK Government Cyber Security Standard integration** — `/arckit.secure` template now includes GovAssure Status, Secure by Design Confidence Rating, and CSS Exception Register sections (#13)
- **GovS 007: Security alignment** — `/arckit.secure` template now includes GovS 007 Alignment Summary with principle-to-CAF mapping and named security roles (SSRO, DSO, SIRO) (#14)
- **National Data Strategy reference guide** — new `docs/guides/national-data-strategy.md` mapping NDS 5 missions and 4 pillars to ArcKit commands (#15)
- **Government Data Quality Framework reference guide** — new `docs/guides/data-quality-framework.md` mapping DQF 5 principles, 6 dimensions, and maturity model to ArcKit artefacts (#16)
- **UK Government Codes of Practice reference guide** — new `docs/guides/codes-of-practice.md` mapping Rainbow of Books (Magenta, AQuA, Rose, Commercial Playbooks) to ArcKit commands (#17)
- **New `/arckit.presentation` command** — generates MARP-format slide decks from existing project artifacts for governance boards, stakeholder briefings, and gate reviews; supports 4 focus modes (Executive, Technical, Stakeholder, Procurement) with configurable slide counts (#32)
- **Data Commons MCP integration for `/arckit.datascout`** — datascout agent now uses Data Commons MCP tools to discover and validate UK statistical data before web research (#40)
- **Pinecone MCP integration for `/arckit.wardley`** — wardley command now searches the Wardley Mapping book corpus via Pinecone for strategic context and case studies (#43)
- New templates, guides, and reference materials for all above features

### Changed

- Converter output synced across all distribution formats (Codex, OpenCode, Gemini)
- Version bump across all distribution formats (CLI, plugin, extension, marketplace)

---

## [2.6.0] - 2026-02-17

### Added

- **SessionStart hook for version injection** — new `hooks/arckit-session.sh` fires once at session start, injecting the ArcKit plugin version into Claude's context and exporting `ARCKIT_VERSION` as an environment variable; also detects whether a `projects/` directory exists
- **OpenCode CLI support** — 4th distribution format via `arckit init --ai opencode`; adds `arckit-opencode/` extension directory, `.opencode/commands/` for CLI usage, `scripts/converter.py` generates OpenCode markdown alongside Codex and Gemini formats, 48 commands + 5 agents + MCP servers (AWS Knowledge, Microsoft Learn, Google Developer Knowledge)

### Changed

- **Removed per-command VERSION file reads from 46 commands** — commands no longer instruct Claude to read `${CLAUDE_PLUGIN_ROOT}/VERSION`; the version is now provided via `{ARCKIT_VERSION}` from the SessionStart hook context, eliminating a redundant Read tool call on every command invocation
- Version bump across all distribution formats (CLI, plugin, extension, marketplace)

---

## [2.5.1] - 2026-02-17

### Changed

- **Removed `generate-document-id.sh` calls from 29 commands** — replaced bash script invocations with inline document ID format strings (e.g., `ARC-{PROJECT_ID}-REQ-v{VERSION}`); the PreToolUse hook now auto-corrects ARC filenames, making script calls redundant

---

## [2.5.0] - 2026-02-17

### Added

- **UserPromptSubmit hook for project context** — new `arckit-context.sh` hook automatically detects all projects, artifacts, external documents, and global policies before any `/arckit:` command runs, injecting structured context via `systemMessage`

### Changed

- **Refactored 39 commands to use hook-provided context** — removed boilerplate directory scanning, `ARC-*-TYPE-*.md` glob patterns, verbose external docs blocks, and `list-projects.sh` calls; replaced with compact hook-aware references (net -1,071 lines, 66% boilerplate reduction)

---

## [2.4.5] - 2026-02-15

### Added

- **New `/arckit.dfd` command** — Data Flow Diagram (DFD) generation with multi-instance support, document control, and DFD-specific templates across all distribution formats (plugin, Codex, Gemini extension)
- **DFD multi-instance document type** — `DFD` added to `generate-document-id.sh` for sequential numbering (ARC-001-DFD-001, ARC-001-DFD-002, etc.)

### Changed

- **Explicit VERSION file path in all commands and agents** — all 49 commands and 5 agents now reference `${CLAUDE_PLUGIN_ROOT}/VERSION` instead of bare `VERSION`, ensuring the ArcKit version is always read from the plugin's authoritative file regardless of project state

---

## [2.4.4] - 2026-02-12

### Fixed

- **Windows cp1252 encoding fix** — added explicit `encoding='utf-8'` to all file I/O operations in `arckit init` to prevent `UnicodeEncodeError` on Windows when writing files containing Unicode box-drawing characters (fixes #49)

---

## [2.4.3] - 2026-02-11

### Added

- **Data Commons MCP server for Gemini extension** — added `datacommons-mcp` to the Gemini extension MCP configuration

### Changed

- Version bump to 2.4.3 across all distribution formats

---

## [2.4.1] - 2026-02-10

### Added

- **Gemini CLI native extension** (`arckit-gemini/`) — install via `gemini extensions install https://github.com/tractorjuice/arckit-gemini` for zero-config experience with automatic updates and bundled MCP servers
  - Published as separate repo [`tractorjuice/arckit-gemini`](https://github.com/tractorjuice/arckit-gemini), generated by `scripts/converter.py`
  - Extension manifest (`gemini-extension.json`) with MCP servers (AWS Knowledge, Microsoft Learn via mcp-remote) and optional Google API Key setting
  - Context file (`GEMINI.md`) with extension paths, document control standard, and project structure reference
  - All 48 commands with paths rewritten to `~/.gemini/extensions/arckit/`

### Fixed

- **Gemini extension workspace sandbox fix**: Extension commands now instruct the model to use `run_shell_command` (e.g., `cat`, `bash`) for accessing extension files at `~/.gemini/extensions/arckit/`, since Gemini CLI's `read_file` tool is restricted to the project workspace. Also rewrites `Read` instructions to `cat` commands in extension TOML output.
- **CLI/Codex path resolution bug**: `${CLAUDE_PLUGIN_ROOT}` references in generated Codex Markdown files are now rewritten to `.arckit` (project-local paths). Previously these paths were never resolved, breaking template and script references for Codex users.

### Changed

- **CLI is now Codex-only**: Removed Gemini CLI from the CLI package. Gemini users should use the native extension instead (`gemini extensions install https://github.com/tractorjuice/arckit-gemini`). Running `arckit init --ai gemini` now prints a redirect message pointing to the extension.
- Deleted `.gemini/` directory from the repo (49 files) — project-local Gemini commands are no longer distributed via the CLI
- `scripts/converter.py` now generates 2 output formats: Codex Markdown (`.codex/`) and Gemini extension TOML (`arckit-gemini/`), with path rewriting for each target
- Removed `.gemini` from `pyproject.toml` shared-data
- Updated all documentation (README, CLAUDE.md, docs/index.html, upgrading guides) to reflect Codex-only CLI

---

## [2.3.1] - 2026-02-09

### Fixed

- Pass directory argument to `--next-num` in multi-instance commands (wardley, diagram, data-mesh-contract) to prevent unbound variable crash
- Added guard in `generate-document-id.sh` to give a clear error message when directory is missing
- Replace Mermaid `gitGraph` with `flowchart` in devops template — gitGraph has limited renderer support and fails with "No diagram type detected" errors in GitHub/VS Code
- Added diagram guidelines to devops command to prevent gitGraph usage in generated documents

---

## [2.2.1] - 2026-02-09

### Fixed

- Added explicit `list-projects.sh --json` step to 9 commands (stakeholders, requirements, adr, sow, roadmap, strategy, dpia, platform-design, data-mesh-contract) to prevent wrong script paths in plugin-based repos

---

## [2.2.0] - 2026-02-09

### Added

- **Wardley Mapping skill** in plugin (`skills/wardley-mapping/`) for conversational Wardley Mapping with interactive AskUserQuestion guidance
- 5 shared reference files: evolution stages, doctrine, gameplay patterns, climatic patterns, and mapping examples
- Enhanced `/arckit:wardley` command reads shared reference files for deeper doctrine, gameplay, and climatic pattern analysis

## [2.1.9] - 2026-02-08

### Added

- Interactive configuration using AskUserQuestion for 8 key commands (backlog, diagram, plan, adr, dpia, sow, sobc, roadmap)
- Commands now prompt users for key decision points before generating documents
- Questions are automatically skipped when users specify preferences via command arguments

### Changed

- Unified CLI and plugin version numbers (both now 2.1.9)

## [2.0.0] - 2026-02-07

### Added

- **New Command: `/arckit.customize`**: Copy templates for customization (46th ArcKit command)
  - Copy individual templates: `/arckit.customize requirements`
  - Copy all templates: `/arckit.customize all`
  - List available templates: `/arckit.customize list`
  - Default templates in `.arckit/templates/` (refreshed by `arckit init`)
  - User customizations in `.arckit/templates-custom/` (preserved across updates)
  - Commands automatically check for custom templates first, falling back to defaults
  - Common use cases: organization-specific document control, compliance sections, approval workflows
- **Template Customization Support**: All 35 document-generating commands now support template overrides
  - Two-tier template system: defaults + user customizations
  - Added "Tip" note to each command pointing to `/arckit.customize`
- **Init Script Improvements**: `arckit init` now creates `.arckit/templates-custom/` directory with README explaining customization workflow
- **New Command: `/arckit.strategy`**: Synthesise strategic artifacts into executive-level Architecture Strategy document (45th ArcKit command)
  - Reads and synthesises: principles (M), stakeholders (M), wardley (R), roadmap (R), sobc (R), risk (O)
  - Creates single coherent strategic narrative for executives
  - Includes strategic vision, drivers, principles summary, current/target state, themes, investment, risks, KPIs
  - Unique among ArcKit commands: requires TWO mandatory inputs (principles AND stakeholders)
  - Template: `.arckit/templates/architecture-strategy-template.md`
  - Guide: `docs/guides/strategy.md`
- **New Command: `/arckit.trello`**: Export product backlog to Trello boards (44th ArcKit command)
  - Reads JSON output from `/arckit.backlog FORMAT=json`
  - Creates Trello board with sprint-based lists (Product Backlog + per-sprint + In Progress + Done)
  - Creates priority labels (Must Have=red, Should Have=orange, Could Have=yellow)
  - Creates type labels (Epic=purple, Story=blue, Task=green)
  - Creates cards with GDS user story format descriptions, requirements traceability
  - Adds acceptance criteria as checklists on each card
  - Rate-limit-aware (100 req/10s Trello limit)
  - Requires `TRELLO_API_KEY` and `TRELLO_TOKEN` environment variables
- **New Guide**: `docs/guides/trello.md` with prerequisites, credential setup, board structure, and troubleshooting
- **Multi-AI Support**: Trello command available for Gemini CLI (`.gemini/commands/arckit/trello.toml`) and Codex CLI (`.codex/prompts/arckit/trello.md`)

- **Converter Codex Generation**: `scripts/converter.py` now generates both Gemini TOML and Codex Markdown from Claude commands
  - Added `generate_codex()` function alongside existing Gemini generation
  - Agent-delegating commands (research, datascout, aws-research, azure-research) have full agent prompts inlined for both formats
  - Codex prompts use YAML frontmatter with `description` field and keep `$ARGUMENTS` syntax
  - Single `python scripts/converter.py` run produces 92 files (46 Gemini + 46 Codex)

### Changed

- **Claude Code Plugin Migration**: Claude Code distribution migrated from CLI to standalone plugin (`arckit-claude/`). Claude Code users should install via `/plugin marketplace add tractorjuice/arc-kit` instead of `arckit init --ai claude`
- **CLI `--ai claude` Redirect**: CLI `--ai claude` option now shows redirect message to plugin marketplace installation
- **Plugin MCP Hook Removed**: Removed redundant SessionStart hook that checked for already-bundled MCP servers (AWS Knowledge + Microsoft Learn)
- **Test Repo Migration**: All 22 test repos migrated from synced command/agent/template files to plugin marketplace
- **Codex Prompt Sync**: All 46 Codex prompts regenerated from Claude source of truth
  - 5 previously missing commands added: `aws-research`, `customize`, `datascout`, `strategy`, `trello`
  - All 41 existing prompts updated with latest content (external docs scanning, doc control blocks, doc type codes)
  - Removed `tags` field from YAML frontmatter (unused by Codex CLI)
- **Gemini TOML Sync**: All 46 Gemini TOMLs regenerated with latest Claude command content
- **Template References**: 8 commands now explicitly reference their templates with user override support:
  - `/arckit.analyze` → `analysis-report-template.md`
  - `/arckit.dos` → `dos-requirements-template.md`
  - `/arckit.evaluate` → now references both `evaluation-criteria-template.md` and `vendor-scoring-template.md`
  - `/arckit.jsp-936` → `jsp-936-template.md`
  - `/arckit.mod-secure` → `mod-secure-by-design-template.md`
  - `/arckit.plan` → `project-plan-template.md`
  - `/arckit.principles-compliance` → `principles-compliance-assessment-template.md`
  - `/arckit.service-assessment` → `service-assessment-prep-template.md`
- **Document Control Standardization**: 17 commands now include the standard "Auto-Populate Document Control Fields" block with Generate Document ID, Populate Required Fields, Revision History, and Generation Metadata Footer:
  - `/arckit.ai-playbook`, `/arckit.analyze`, `/arckit.atrs`, `/arckit.backlog`
  - `/arckit.data-mesh-contract`, `/arckit.diagram`, `/arckit.dld-review`
  - `/arckit.dos`, `/arckit.evaluate`, `/arckit.gcloud-clarify`, `/arckit.gcloud-search`
  - `/arckit.hld-review`, `/arckit.mod-secure`, `/arckit.plan`
  - `/arckit.roadmap`, `/arckit.strategy`, `/arckit.wardley`
- **Document Type Code Standardization**: Fixed 5 mismatches between commands and templates:
  - `backlog`: BLOG → BKLG (template aligned to command)
  - `dld-review`: DLD → DLDR (template aligned to command)
  - `hld-review`: HLD → HLDR (template aligned to command)
  - `mod-secure`: SECD → SECD-MOD (template aligned to command)
  - `roadmap`: ROADMAP → ROAD (template aligned to command)
- **Document Type Name Fixes**: 8 commands had incorrect or copy-pasted DOCUMENT_TYPE_NAME values:
  - `tcop`, `sow`, `traceability`, `secure`: Had "Business and Technical Requirements" (copy-paste from requirements)
  - `ai-playbook`, `dos`, `gcloud-search`, `roadmap`: Mismatched between command and template
- **Hardcoded Version Fixes**: `roadmap-template.md` and `architecture-strategy-template.md` had hardcoded `v1.0` instead of `v[VERSION]`
- **Duplicate Footer Removal**: `sobc.md` had both standardized doc control block AND old "Populate Metadata Footer" block with wrong command reference
- **Pages Command**: Updated doc type codes (BLOG→BKLG, ROADMAP→ROAD, HLD→HLDR, DLD→DLDR), added STRAT, AWRS, AZRS, DSCT types
- **Cross-Codebase Consistency**: Updated ~85 files across commands, templates, guides, migration scripts, README, docs/index.html, COMMANDS.md, Codex prompts, and Gemini TOMLs to use correct doc type codes
- **docs/manifest.json**: Added 10 missing templates to manifest (now 45 total)
- **DEPENDENCY-MATRIX.md**: Added strategy row/column to Tier 3.5 Strategic Planning, added trello row/column to Tier 7.5 Backlog Export
- Updated command count to 46 (was 45)

### Removed

- **Claude CLI Directories**: `.claude/commands/` and `.claude/agents/` directories removed from CLI distribution (now exclusively in `arckit-claude/`)
- **`--ai claude` CLI Option**: Removed as a valid init target (redirects to plugin installation instructions)
- **Orphan Template**: Removed `uk-gov-tcop-template.md` (duplicate of `tcop-review-template.md`)
- **Orphaned Codex Subdirectory**: Removed 12 files from `.codex/prompts/arckit/` (obsolete naming convention; all prompts now at `.codex/prompts/arckit.*.md`)

---

## [1.3.0] - 2026-02-03

### Added

- **External Document Support**: Standardized external document intake across all 39 commands and 4 agents
  - Commands auto-discover and consume user-provided files (vendor HLDs, policy docs, pen test reports, RFPs, audit reports, existing schemas, architecture diagram images)
  - Three standard locations: `projects/{project}/external/`, `projects/{project}/vendors/{vendor}/`, `projects/000-global/policies/`
  - Command-specific extraction guidance for each document type
  - Non-blocking: external docs enhance output quality but are never required
  - Generated documents include "External References" table citing consumed external docs
  - 6 command groups: Vendor (6), Policy & Governance (11), User Specification (8), Research (5), Operational (9), No Changes (4)

- **External References Table**: Added to all corresponding templates in `.arckit/templates/`
  - Populated when external docs are used, shows "None provided" otherwise
  - Columns: Document, Type, Source, Key Extractions, Path

- **Standard Directories**: CLI and scripts updated to create external document directories
  - `arckit init` creates `projects/000-global/policies/` directory
  - `create-project.sh` creates `external/` subdirectory in each numbered project
  - `.gitkeep` files ensure directories are tracked by git

- **v20 Test Repository**: `arckit-test-project-v20-uae-moi-ipad` (private) for UAE MOI IPAD Framework

### Changed

- **Dynamic Version Placeholders**: All 44 template metadata lines now use `[VERSION]` placeholder instead of hardcoded version numbers
  - Template metadata line: `> **Template Status**: [status] | **Version**: [VERSION] | **Command**: [command]`
  - Commands read the `VERSION` file at generation time and populate the placeholder
  - Eliminates version drift when bumping ArcKit version — only `VERSION` file needs updating

- **Command Version Fallbacks**: Updated all 13 commands with version fallbacks from `1.0.0` to current version
  - Commands that read VERSION file now have accurate fallback values

- **Converter Improvements** (`scripts/converter.py`): Enhanced agent-delegating command handling for Gemini TOML generation

- **CLAUDE.md**: Added v20 test repo to table and sync loop, added directory creation to sync script

### Fixed

- Stale `1.0.0` version fallbacks in 13 command files (should have been updated in 1.2.0)
- Hardcoded `1.0.0` version in all 44 template metadata lines (now dynamic `[VERSION]` placeholder)
- External document sections incorrectly nested inside "Detect Version" steps in 3 commands (story, adr, platform-design)

---

## [1.2.0] - 2026-02-03

### Added

- **Autonomous Agent System**: Research-heavy commands now delegate to autonomous agents (`.claude/agents/`) that run in isolated context windows via the Task tool
  - `arckit-research` agent for technology research, vendor evaluation, build vs buy, TCO analysis
  - `arckit-datascout` agent for data source discovery, API catalogue search, scoring
  - `arckit-aws-research` agent for AWS service research via AWS Knowledge MCP
  - `arckit-azure-research` agent for Azure service research via Microsoft Learn MCP
- **Agent documentation**: CLAUDE.md updated with agent system architecture, file structure, and when to create agents
- **CLI agent support**: `arckit init` now copies `.claude/agents/` directory to new projects

### Changed

- **Command refactoring**: `/arckit.research`, `/arckit.datascout`, `/arckit.aws-research`, `/arckit.azure-research` slash commands refactored to thin wrappers that delegate to agents with fallback to direct execution
- **Template updates**: Research templates updated with document control footer
- **All command guides**: Updated with agent delegation notes
- **README.md**: Added agent architecture to Supported AI Agents section, fixed missing example links (stakeholders, risk, sobc, azure-research, aws-research, gcloud-search), fixed broken platform-design v8 link, corrected Wardley Maps/ServiceNow/Diagrams prose references
- **docs/index.html**: Matching example link fixes, updated Multi-AI Support section with agent information
- **COMMANDS.md**: Updated command reference

### Fixed

- Broken platform-design v8 example link (pointed to non-existent `gaap-ecosystem-analysis.md` instead of `ARC-001-GAAP-v1.0.md`)
- Wardley Maps prose incorrectly referenced v1-m365 and v9-cabinet-office (neither has Wardley maps)
- ServiceNow prose incorrectly referenced v7-nhs and v1-m365 (neither has ServiceNow files)
- Diagrams prose incorrectly referenced v2-hmrc and v6-patent (neither has diagram folders)
- Missing example links for 6 commands across README.md and docs/index.html

---

## [1.1.0] - 2026-02-01

### Added

- **New Command: `/arckit.datascout`**: Data source discovery command (43rd ArcKit command)
  - Discovers external data sources (APIs, datasets, open data portals, commercial providers) to fulfil project requirements
  - Data needs extraction from DR/FR/INT/NFR requirements
  - Dynamic category detection (Geospatial, Financial, Company, Demographics, Weather, Health, Transport, Energy, Education, Property, Identity, Crime, Reference)
  - Weighted evaluation scoring (Requirements Fit 25%, Data Quality 20%, License & Cost 15%, API Quality 15%, Compliance 15%, Reliability 10%)
  - UK Government open data prioritisation (data.gov.uk, ONS, NHS Digital, Companies House, OS Data Hub, Environment Agency, Land Registry, Police API)
  - TCoP Point 10 compliance (Make Better Use of Data)
  - Gap analysis for unmet data needs
  - Data model impact assessment (new entities, attributes, sync strategy)
  - Requirements traceability (every DR-xxx mapped to a source or flagged as gap)
  - Bidirectional with data-model command
- **New Template**: `datascout-template.md` for data source discovery outputs
- **New Guide**: `docs/guides/datascout.md` with usage documentation

### Changed

- Updated command count to 43 (was 42)
- Updated DEPENDENCY-MATRIX.md with datascout row/column
- Updated WORKFLOW-DIAGRAMS.md with datascout node in all 5 workflow paths
- Updated critical paths in DEPENDENCY-MATRIX.md to include datascout after requirements

---

## [1.0.4] - 2026-01-31

### Added

- **v18-smart-meter test project**: UK Smart Meter Data Consumer Mobile App added to test repos
- **Example links**: Added v17-fuel-prices and v18-smart-meter example links across README command tables (principles, stakeholders, requirements, risk, data-model, research, plan, dpia, diagram, backlog, azure-research, aws-research, secure, pages)

### Changed

- **Pages template header**: Replaced left-title/centre-stats/right-meta header with G-Cloud Kit navigation style — brand link on left, nav links (stats, GitHub, ArcKit) on right using BEM class naming
- **Pages command**: Rewrote Step 3 to mandate reading `pages-template.html` as the source of truth before generating `docs/index.html` — previously the template was an optional fallback buried at the bottom of the command, causing the AI to generate HTML from scratch instead of using the template
- **Mobile responsiveness**: Added hamburger navigation with backdrop overlay, reduced heading font sizes on mobile, fixed TOC overlay on small screens
- **MCP configuration**: Renamed `mcp.json` to `.mcp.json` (dotfile convention), added to test repo sync
- **DEPENDENCY-MATRIX.md**: Aligned tier descriptions with actual command dependencies
- **CLAUDE.md**: Added note about re-running `/arckit.pages` after template changes

### Fixed

- Multiple layout issues in `docs/index.html` (mobile navigation, TOC overlay, heading sizes)

---

## [1.0.3] - 2026-01-29

### Added

- **New Command: `/arckit.aws-research`**: AWS-specific technology research using AWS Knowledge MCP server
  - Requires AWS Knowledge MCP server (mandatory prerequisite)
  - Uses official AWS documentation via MCP tools (`search_documentation`, `read_documentation`, `get_regional_availability`, `list_regions`, `recommend`)
  - AWS service recommendations mapped to requirements
  - AWS Well-Architected Framework assessment (6 pillars including Sustainability)
  - AWS Security Hub / Foundational Security Best Practices mapping
  - UK Government compliance (G-Cloud, eu-west-2 London region, NCSC principles)
  - Real-time regional availability checks for eu-west-2
  - Cost estimates with optimization recommendations
  - CloudFormation/CDK/Terraform implementation templates
  - AWS CodePipeline examples
- **New Template**: `aws-research-template.md` for AWS research outputs
- **New Guide**: `docs/guides/aws-research.md` with usage documentation

### Changed

- Updated command count to 42 (was 41)

---

## [1.0.2] - 2026-01-29

### Added

- **New Command: `/arckit.azure-research`**: Azure-specific technology research using Microsoft Learn MCP server
  - Requires Microsoft Learn MCP server (mandatory prerequisite)
  - Uses official Microsoft documentation via MCP tools (`microsoft_docs_search`, `microsoft_docs_fetch`, `microsoft_code_sample_search`)
  - Azure service recommendations mapped to requirements
  - Azure Well-Architected Framework assessment (5 pillars)
  - Azure Security Benchmark mapping (12 control domains)
  - UK Government compliance (G-Cloud, UK regions, NCSC principles)
  - Cost estimates with optimization recommendations
  - Bicep/Terraform implementation templates
  - Azure DevOps pipeline examples
- **New Template**: `azure-research-template.md` for Azure research outputs
- **New Guide**: `docs/guides/azure-research.md` with usage documentation

### Changed

- Updated command count to 41 (was 40)

---

## [1.0.1] - 2026-01-28

### Added

- **Migration Guide**: New `docs/guides/migration.md` with comprehensive documentation for file migration
- **Research Subdirectory**: Multi-instance research documents now stored in `research/` directory
- **Auto-migrate Principles**: Migration script automatically migrates principles from legacy `.arckit/memory/` location

### Changed

- **Migration Script Enhancements**:
  - Add `--global` flag to migrate only 000-global directory
  - Handle root-level ADR, diagram, wardley, and research files
  - Add alternative filename mappings (tcop-assessment.md, hld.md, dld.md, digital-marketplace-dos.md)
  - Handle `procurement/` subdirectory files
  - Fix nullglob bug causing incorrect sequence numbers
  - Add version-suffixed traceability file handling

- **Pages Command Updates**:
  - Add `reviews`, `wardleyMaps`, `dataContracts`, `research` arrays to manifest
  - Support new subdirectory structure in navigation

- **Templates**:
  - Reverted Power-Interest grids to ASCII format (Mermaid quadrantChart had readability issues)
  - Reverted Risk matrices to ASCII 5×5 format

### Fixed

- Fixed `v8-cabinet-office-genai` → `v9-cabinet-office-genai` typo in documentation
- Added missing v7-nhs-appointment and v16-doctors-appointment to public repos list

---

## [1.0.0] - 2026-01-28

### Release Highlights

**ArcKit reaches 1.0.0** - This release marks ArcKit as production-ready for enterprise architecture governance workflows.

### What's Included

- **40 Slash Commands**: Complete toolkit for architecture governance, vendor procurement, and design review
- **UK Government Compliance**: TCoP, Service Standard, Secure by Design, AI Playbook, ATRS, JSP 936
- **HM Treasury Frameworks**: Green Book (SOBC), Orange Book (Risk Management)
- **Multi-AI Support**: Claude Code, OpenAI Codex CLI, Gemini CLI
- **Template-Driven Generation**: Comprehensive templates for all document types
- **Traceability Chain**: Stakeholders → Goals → Requirements → Design → Tests

### Stability

- All 14 Live-status commands extensively tested across 16 test repositories
- 18 Beta-status commands feature-complete and actively refined
- 4 Alpha-status commands working with limited testing
- 5 Experimental commands for early adopters

---

## [0.2.0] - 2026-01-28

### Changed

- **BREAKING: Standardized Document Filenames**: All 40 commands now output files using Document ID pattern
  - Format: `ARC-{PROJECT_ID}-{TYPE}-v{VERSION}.md` (e.g., `ARC-001-REQ-v1.0.md`)
  - Multi-instance types (ADR, DIAG, WARD, DMC): `ARC-{PROJECT_ID}-{TYPE}-{NUM}-v{VERSION}.md`
  - Unified output locations with subdirectories: `decisions/`, `diagrams/`, `wardley-maps/`, `data-contracts/`, `reviews/`
  - Architecture principles now use `ARC-000-PRIN-v1.0.md` (000 = global document)

- **Updated `generate-document-id.sh`**: Added `--filename` and `--next-num` flags
  - `--filename`: Returns ID with `.md` extension
  - `--next-num DIR`: Auto-determines next sequence number for multi-instance types

- **Updated `create-project.sh`**: Project README now documents new filename patterns
  - JSON output includes new filename patterns
  - Creates subdirectories for multi-instance types

- **Updated `common.sh`**: `create_project_dir()` now creates all subdirectories

### Added

- **`migrate-filenames.sh`**: Migration script for existing projects
  - Renames old filenames to new Document ID pattern
  - Creates backups before changes
  - Supports `--dry-run`, `--all`, `--force` options

### Removed

- **Duplicate guide**: Removed `docs/guides/wardley-mapping.md` (duplicate of `wardley.md`)

### Type Code Reference

| Command | Type Code | Output Pattern |
|---------|-----------|----------------|
| requirements | REQ | `ARC-{PID}-REQ-v1.0.md` |
| stakeholders | STKE | `ARC-{PID}-STKE-v1.0.md` |
| risk | RISK | `ARC-{PID}-RISK-v1.0.md` |
| sobc | SOBC | `ARC-{PID}-SOBC-v1.0.md` |
| principles | PRIN | `ARC-000-PRIN-v1.0.md` |
| adr | ADR | `ARC-{PID}-ADR-{NUM}-v1.0.md` |
| diagram | DIAG | `ARC-{PID}-DIAG-{NUM}-v1.0.md` |
| wardley | WARD | `ARC-{PID}-WARD-{NUM}-v1.0.md` |
| data-model | DATA | `ARC-{PID}-DATA-v1.0.md` |
| research | RSCH | `ARC-{PID}-RSCH-v1.0.md` |
| traceability | TRAC | `ARC-{PID}-TRAC-v1.0.md` |
| ... | ... | See full list in CLAUDE.md |

---

## [0.11.2] - 2026-01-26

### Added

- **Dynamic Version in Commands**: 29 commands now read VERSION file and update template metadata
  - Generated documents automatically show current ArcKit version
  - Template status remains static (Live/Beta/Alpha/Experimental)

- **Template Metadata**: All 41 templates now include status/version blockquote
  - Format: `> **Template Status**: [status] | **Version**: [version] | **Command**: [command]`
  - Status indicates maturity: Live (14), Beta (18), Alpha (4), Experimental (5)

- **New Templates**: Added templates for 5 commands that previously generated inline
  - `analysis-report-template.md` for `/arckit.analyze`
  - `project-plan-template.md` for `/arckit.plan`
  - `dos-requirements-template.md` for `/arckit.dos`
  - `gcloud-clarify-template.md` for `/arckit.gcloud-clarify`
  - `gcloud-requirements-template.md` for `/arckit.gcloud-search`

### Changed

- **Pages Template**: Moved "On this page" (TOC) from right side to left side of content
  - Better reading flow with navigation on left
  - Content remains left-aligned

### Removed

- **Unused Templates**: Removed 5 internal speckit templates not referenced by any commands
  - plan-template.md, checklist-template.md, tasks-template.md, spec-template.md, agent-file-template.md

### Fixed

- **Legacy Template Paths**: Fixed arckit.secure.md and arckit.tcop.md using old `.specify/templates/` paths

---

## [0.11.1] - 2026-01-24

- **GitHub Pages Manifest**: Added `docs/manifest.json` for programmatic document index access
  - Lists all guides, templates, and documentation
  - Enables future document viewer integration

### Changed

- **Template Footer Standardization**: All 36 templates now use consistent footer format
  - Standard fields: Generated by, Generated on, ArcKit Version, Project, Model
  - Updated: adr-template, dpia-template, platform-design-template, roadmap-template, story-template

- **Documentation**: Updated CLAUDE.md with standard footer format specification
  - Added footer format to Document Control Standard section
  - Updated test repo count to 16

### Fixed

- Inconsistent footer formats across templates (some used bullet lists, some had no footer)

---

## [0.11.0] - 2026-01-23

### Added

- **Enhanced `arckit init`**: New flags and documentation copying
  - `--all-ai` flag: Install commands for all AI assistants (Claude, Gemini, Codex)
  - `--minimal` flag: Skip copying docs and guides for lightweight install
  - Now copies `docs/guides/` with command usage documentation
  - Now copies `docs/README.md` as documentation index
  - Now copies `DEPENDENCY-MATRIX.md` for command dependencies
  - Now copies `WORKFLOW-DIAGRAMS.md` for visual workflows

- **New Command**: `/arckit.pages` (40th ArcKit command) - Generate GitHub Pages documentation site
  - **Auto-Discovery**: Scans repository for all known ArcKit artifacts across all projects
  - **Document Categories**: Discovery, Planning, Architecture, Governance, Compliance, Operations, Procurement, Diagrams, Decisions
  - **Mermaid Support**: Auto-renders all Mermaid diagrams (flowcharts, sequence, C4, ERD, Gantt, state, class)
  - **GOV.UK Styling**: Professional government design system (GOV.UK Frontend 5.13.0)
  - **Manifest Generation**: Creates `docs/manifest.json` for programmatic access to document index
  - **Hash-Based Routing**: Shareable URLs to specific documents (`#projects/001-name/requirements.md`)
  - **Mobile Responsive**: Works on all screen sizes with collapsible sidebar
  - **Lazy Loading**: Documents fetched on demand with in-memory caching
  - **Template**: `pages-template.html` - Full HTML/CSS/JS single-page application
  - **Guide**: `docs/guides/pages.md` - Usage guide with workflow and setup instructions
  - **Workflow Position**: Tier 12: Documentation Publishing (utility command)
  - **Use Cases**: Project documentation portals, architecture documentation sites, stakeholder communication

- **Command Guides**: Added 21 comprehensive guides for complete command coverage
  - All 40 commands now have dedicated playbooks in `docs/guides/`
  - Each guide includes: inputs, command usage, outputs, workflow position, review checklist, key principles
  - Guides for: ai-playbook, analyze, atrs, backlog, data-mesh-contract, devops, dld-review, dos, dpia, evaluate, finops, gcloud-clarify, gcloud-search, hld-review, jsp-936, mlops, mod-secure, operationalize, pages, platform-design, servicenow

### Changed

- **Documentation Site**: Enhanced `docs/index.html` with interactive features
  - Added Mermaid.js for workflow diagram rendering
  - Made Command and Status columns sticky for better navigation
  - Reduced table row height with tighter padding
  - Expanded example links to show multiple test projects per command
  - Changed workflow diagram to vertical layout for better readability

- **Dependency Matrix**: Updated to include pages command
  - Added pages column with Recommended (R) dependencies on all document-producing commands
  - Added Tier 12: Documentation Publishing
  - Total commands: 40

### Fixed

- Mermaid diagram syntax for cross-subgraph connections
- DOS and G-Cloud commands status changed to experimental
- Missing example links in command reference tables

## [0.10.0] - 2026-01-21

### Added

- **New Command**: `/arckit.finops` (39th ArcKit command) - Create FinOps strategy for cloud financial management
  - **Cost Visibility**: Tagging strategy, cost allocation, reporting cadence, dashboards
  - **Cost Optimization**: Rightsizing, reserved instances/savings plans, spot instances, storage tiering
  - **Commitment Management**: RI/SP inventory, utilization tracking, purchase recommendations
  - **Showback/Chargeback**: Allocation methodology, unit economics, internal billing processes
  - **Budgeting & Forecasting**: Budget types, alert thresholds, forecasting methodology
  - **Anomaly Detection**: Alert configuration, investigation workflow, escalation matrix
  - **Governance**: Cloud policies, approval workflows, exception processes
  - **Sustainability**: Carbon footprint visibility, green region preferences, sustainable practices
  - **UK Government Context**: Cabinet Office spend controls, Treasury Green Book, G-Cloud tracking
  - **Template**: `finops-template.md` (800+ lines) with 16 comprehensive sections
  - **Workflow Position**: Run AFTER /arckit.devops (Tier 8: Operations)
  - **Use Cases**: Cloud cost management, FinOps maturity assessment, cost optimization initiatives

- **New Command**: `/arckit.operationalize` (36th ArcKit command) - Create operational readiness pack for production services
  - **SRE Best Practices**: SLIs, SLOs, error budgets, golden signals monitoring
  - **Support Model**: Tiered support (L1/L2/L3), escalation procedures, on-call rotations
  - **Runbook Library**: 6 detailed runbooks (startup, shutdown, backup/restore, incident response, scaling, failover)
  - **DR/BCP**: Disaster recovery procedures, business continuity planning, RTO/RPO targets
  - **Operational Handover**: Knowledge transfer, training materials, handover checklists
  - **UK Government Context**: Service Standard operations alignment, NCSC CAF operational security
  - **Template**: `operationalize-template.md` (1,000+ lines) with 17 comprehensive sections
  - **Workflow Position**: Run AFTER /arckit.servicenow (Tier 8: Operations)
  - **Use Cases**: Production readiness, operations handover, SRE implementation, support model design

- **New Command**: `/arckit.devops` (35th ArcKit command) - Create comprehensive DevOps strategy
  - **CI/CD Pipeline Design**: Build automation, testing strategy, quality gates, artifact management
  - **Infrastructure as Code**: Terraform/Pulumi/CloudFormation patterns, module structure, state management
  - **Container Strategy**: Docker, container registries, image scanning, orchestration (Kubernetes/ECS)
  - **GitOps**: ArgoCD/Flux patterns, deployment strategies (blue-green, canary, rolling)
  - **DevSecOps**: Shift-left security, SAST/DAST/SCA integration, compliance as code
  - **Developer Experience**: Local development, devcontainers, inner loop optimization, self-service
  - **DORA Metrics**: Deployment frequency, lead time, MTTR, change failure rate tracking
  - **UK Government Context**: Cloud First (TCoP Point 5), open standards, Digital Marketplace compatibility
  - **Template**: `devops-template.md` (1,200+ lines) with 17 comprehensive sections
  - **Workflow Position**: Run AFTER /arckit.servicenow (Tier 8: Operations)

- **New Command**: `/arckit.mlops` (34th ArcKit command) - Create MLOps strategy for AI/ML projects
  - **Model Lifecycle**: Training, serving, monitoring, retirement workflows
  - **Training Pipeline**: Experiment tracking, hyperparameter optimization, model versioning
  - **Feature Engineering**: Feature stores, data versioning, feature quality checks
  - **Model Registry**: Model storage, metadata, approval workflow, promotion stages
  - **Model Monitoring**: Data drift, concept drift, performance degradation, fairness monitoring
  - **Retraining Strategy**: Automated triggers, champion-challenger deployment, rollback procedures
  - **LLM/GenAI Operations**: Prompt management, guardrails, token monitoring, RAG pipelines
  - **Responsible AI**: Bias detection, explainability (SHAP/LIME), human oversight mechanisms
  - **UK Government Context**: AI Playbook principles, ATRS compliance, JSP 936 for MOD projects
  - **Template**: `mlops-template.md` (1,100+ lines) with 15 comprehensive sections
  - **Workflow Position**: Run AFTER /arckit.devops for AI projects (Tier 8: Operations)

- **New Command**: `/arckit.platform-design` (33rd ArcKit command) - Design multi-sided platforms using Platform Design Toolkit (PDT) methodology
  - **8 PDT Canvases**: Ecosystem Canvas, Entity-Role Portraits, Motivations Matrix, Transactions Board, Learning Engine Canvas, Platform Experience Canvas, MVP Canvas, Platform Design Canvas
  - **Platform Economics**: Transaction cost reduction analysis (search, information, negotiation, coordination, enforcement costs)
  - **Network Effects**: Same-side, cross-side, data, and learning network effects for defensibility
  - **Auto-Population**: Extracts stakeholders → entity portraits, requirements → platform capabilities, Wardley maps → build vs buy, principles → governance
  - **Ecosystem Mapping**: Supply side, demand side, supporting entities with Mermaid relationship diagrams
  - **Entity Portraits**: 3-5 detailed portraits with context, performance pressures, goals, gains (pain relievers, gain creators)
  - **Motivations Matrix**: Cross-entity synergies and conflicts with mitigation strategies
  - **Transactions Board**: 10-20 transactions with cost analysis, data flows, platform services that reduce each cost
  - **Learning Engine**: 5+ services that help ecosystem participants improve (data sources, feedback loops, network learning effects)
  - **Platform Experience**: 2+ journey maps (onboarding, transaction, touchpoints, emotions, business model, unit economics)
  - **MVP Canvas**: Assumption-risk matrix, minimum feature set, liquidity bootstrapping strategy, validation metrics
  - **Liquidity Bootstrapping**: Solves chicken-and-egg problem (seed supply, incentivize demand, staged rollout, validation strategy)
  - **UK Government Context**: Government as a Platform (GaaP), TCoP Point 8 (share/reuse/collaborate), Digital Marketplace integration
  - **Template**: `platform-design-template.md` (1,800+ lines) with all 8 canvases, comprehensive PDT methodology
  - **Guide**: `docs/guides/platform-design.md` - What is PDT, when to use, 8 canvas explanations, GaaP context, examples, common pitfalls
  - **Workflow Position**: Run AFTER /arckit.requirements (Tier 3.5: Strategic Planning), BEFORE detailed design (Tier 4)
  - **Use Cases**: Government as a Platform services, data marketplaces, multi-sided platforms, NHS appointment booking, training marketplaces
  - **Based on**: Platform Design Toolkit v2.2.1 from Boundaryless.io (CC-BY-SA license)

### Changed

### Fixed

### Removed

## [0.9.1] - 2025-11-12

### Added

- **Document Control Standard**: New reference in `docs/templates/document-control.md` plus README cross-links so every command references the same metadata expectations (Document ID, classification, review cadence, distribution, revision history, etc.).
- **Guides**: Added roadmap and ADR playbooks under `docs/guides/` to document the new workflows released in 0.9.0 and highlight where document control fits in those processes.

### Changed

- **Template Alignment**: All Markdown templates in `.arckit/templates/` now share the canonical Document Control table and revision history format, with doc-specific fields (e.g., ADR Number, Financial Years) appended below the standard block.
- **Command Updates**: Claude/Codex/Gemini instructions explicitly reference the new standard, require `generate-document-id.sh`, and ensure commands populate metadata before writing body content.
- **Dynamic Version Metadata**: `/arckit.sobc` and `/arckit.service-assessment` prompts (for every agent) read `.arckit/VERSION` so generated artifacts always show the current ArcKit release.
- **Docs Refresh**: README, docs index, workflow diagrams, dependency matrix, and command references updated to advertise v0.9.1 as the latest release.

### Fixed

- **Version Drift**: Removed remaining hardcoded `v0.9.0` strings so prompts either reference `.arckit/VERSION` or historical sections only.

## [0.9.0] - 2025-01-06

### Added

- **New Command**: `/arckit.data-mesh-contract` (32nd ArcKit command) - Create federated data product contracts for mesh architectures
  - **ODCS Compliance**: Open Data Contract Standard v3.0.2 with full YAML export
  - **10 Core Sections**: Fundamentals, Schema, Data Quality, SLA, Access Methods, Security, Governance, Consumer Obligations, Pricing, Infrastructure
  - **Auto-Population**: Extracts entities from data-model.md (→ objects), DR-xxx requirements (→ quality rules), NFR-xxx (→ SLA targets), stakeholders (→ ownership roles)
  - **Schema Management**: Semantic versioning (MAJOR.MINOR.PATCH), breaking change policy with 90-day notice, backward compatibility guarantees
  - **Data Quality**: ODCS-compatible automated rules (null_check, uniqueness, referential_integrity, regex, range) executable by data quality engines
  - **SLA Commitments**: Availability (99.9%), response time (p95 <200ms), freshness (<5min), retention policies
  - **Access Methods**: REST API, GraphQL, SQL query, data lake, event streams with authentication, rate limits, consumer onboarding
  - **GDPR Compliance**: PII inventory, legal basis, data subject rights, cross-border transfers, DPIA integration, audit logging
  - **Federated Governance**: Change management (minor 7-day notice, major 90-day notice), quarterly reviews, deprecation policy
  - **Consumer Obligations**: Attribution, usage constraints, quality feedback, security requirements
  - **UK Government Context**: Technology Code of Practice alignment, National Data Strategy pillars, Data Quality Framework (5 dimensions)
  - **Template**: `data-mesh-contract-template.md` (1,100+ lines) with 16 sections, ODCS YAML export, comprehensive guidance
  - **Guide**: `docs/guides/data-mesh-contract.md` - What is data mesh, domain ownership, data as product, computational governance
  - **Workflow Position**: Run AFTER /arckit.data-model (entities → objects) and /arckit.requirements (DR-xxx → quality rules)
  - **Use Cases**: Data mesh architectures, federated data ownership, data product management, multi-domain data sharing, self-serve analytics

- **New Command**: `/arckit.dpia` (30th ArcKit command) - Generate Data Protection Impact Assessment for UK GDPR Article 35 compliance
  - **ICO 9-Criteria Screening**: Automated assessment (evaluation, automated decisions, monitoring, sensitive data, large scale, dataset matching, vulnerable subjects, innovative tech, rights prevention)
  - **Auto-Population**: Extracts entities, PII, special category data from data-model.md; processing purposes from requirements.md; data subjects from stakeholder-drivers.md
  - **Risk Assessment**: Focus on impact on individuals (privacy harm, discrimination, physical harm, financial loss), not organizational risk
  - **Likelihood × Severity Matrix**: Remote/Possible/Probable × Minimal/Significant/Severe = Low/Medium/High risk
  - **Risk Register Integration**: Bidirectional links with DPIA-xxx risk IDs in risk register
  - **Mitigation Extraction**: Links security controls from secure-by-design-assessment.md as DPIA mitigations
  - **Data Subject Rights**: Implementation checklist for SAR, rectification, erasure, portability, objection, restriction, automated decision-making
  - **Children's Data Assessment**: Age verification, parental consent, best interests, child-friendly privacy notices
  - **AI/ML Assessment**: Algorithmic bias, explainability, human oversight, links to ai-playbook and ATRS
  - **ICO Prior Consultation**: Automatic flagging when residual high risks require ICO consultation before processing
  - **International Transfers**: Safeguards assessment (SCCs, BCRs, adequacy decisions)
  - **Template**: `dpia-template.md` (1,000+ lines) with 16 sections following ICO guidance
  - **Legal Context**: UK GDPR Article 35 REQUIRES DPIAs for high-risk processing; failure to conduct when required can result in ICO enforcement
  - **Workflow Position**: Run AFTER /arckit.data-model (needs data inventory), BEFORE /arckit.research (must assess privacy risks before tech selection)
  - **Use Cases**: Health data processing, AI/ML systems, large-scale profiling, children's services, vulnerable groups, cross-border transfers

- **New Command**: `/arckit.principles-compliance` (31st ArcKit command) - Assess project compliance with architecture principles
  - **Dynamic Principle Extraction**: Extracts ALL principles from architecture-principles.md (supports 5, 10, 20+ principles - never assumes fixed count)
  - **RAG Status System**: Four-level assessment (🟢 GREEN: Fully compliant | 🟠 AMBER: Partial compliance | 🔴 RED: Non-compliant | ⚪ NOT ASSESSED: Insufficient evidence)
  - **Evidence-Based Assessment**: All RAG statuses must link to specific file:section:line references from project artifacts
  - **Validation Gates**: Each principle's validation checklist assessed individually with PASS/FAIL/N/A status
  - **Comprehensive Evidence Search**: Requirements coverage, design evidence (HLD/DLD), implementation artifacts, compliance assessments (TCoP, Secure by Design), validation results
  - **Gap Identification**: For AMBER/RED principles - specific gaps with impact, severity, remediation plan, responsible owner, target date
  - **Exception Management**: Time-bound waivers with CTO/CIO approval workflow, expiry dates, quarterly review process
  - **Point-in-Time Assessment**: Run at project gates (Discovery, Alpha, Beta, Live) and quarterly for ongoing compliance monitoring
  - **Gate Decision Support**: Overall recommendation (❌ BLOCK / ⚠️ CONDITIONAL APPROVAL / ✅ PROCEED) with prioritized action plan
  - **Template**: `principles-compliance-assessment-template.md` (340+ lines) with executive summary, compliance scorecard, detailed assessments, exception register
  - **Integration**: Feeds into /arckit.analyze and /arckit.service-assessment for comprehensive quality/compliance checks
  - **Use Cases**: Project gate reviews, quarterly compliance audits, architecture governance, demonstrating principles adoption, identifying architecture drift
  - **Workflow Position**: Run AFTER design reviews when evidence exists, BEFORE major project gates for go/no-go decisions

- **New Command**: `/arckit.story` (29th ArcKit command) - Generate comprehensive project story with timeline analysis
  - **Timeline Analysis**: 4 visualization types (Gantt chart, linear flowchart, detailed table, phase duration pie chart)
  - **Timeline Metrics**: Project duration, velocity, phase analysis, critical path identification
  - **Complete Timeline**: All events from git log or file modification dates with days-from-start
  - **8 Narrative Chapters**: Foundation → Business Case → Requirements → Research → Procurement → Design → Delivery → Compliance
  - **Traceability Demonstration**: End-to-end chains with Mermaid diagrams showing stakeholder → goals → requirements → stories → sprints
  - **Governance Achievements**: Showcase compliance (TCoP, Service Standard, NCSC CAF), risk management, decision rationale
  - **Strategic Context**: Wardley Map insights, build vs buy decisions, vendor selection rationale
  - **Lessons Learned**: Pacing analysis, timeline deviations, recommendations for future projects
  - **Comprehensive Appendices**: Artifact register, chronological activity log, DSM, command reference, glossary
  - **Template**: `story-template.md` (1,200+ lines) with timeline-first approach
  - **Use Cases**: Project milestones, completion reporting, stakeholder communication, portfolio reporting, demonstrating ArcKit governance value

### Changed

- **LICENSE**: Updated copyright holder from "GitHub" to "Mark Craddock"
- **Project README template**: Now documents all 30 commands (previously only 8)
  - Added Phase 15: Project Story & Reporting with `/arckit.story` command
  - Added 10 organized categories: Project Planning, Core Workflow, Vendor Procurement, Design Review, Architecture Diagrams, Sprint Planning, Service Management, Traceability & Quality, UK Government Compliance, Security Assessment
  - Improves command discoverability for new ArcKit projects
- **DEPENDENCY-MATRIX.md**: Added story command as Tier 11 (final reporting tier)
  - All dependencies are optional (O) - scans whatever artifacts exist
  - Added to all 5 critical paths as final reporting step
  - 29×29 matrix now complete
- **WORKFLOW-DIAGRAMS.md**: Added story command to all 5 workflow diagrams
  - Added as gold/yellow box (Tier 11: Reporting)
  - Updated legend to include gold boxes for reporting tier
  - Story command is final step in all workflow paths

### Removed

- **Obsolete documentation files** (7 files, ~123KB):
  - `PUSH-TO-GITHUB.md` - Initial push instructions (no longer needed)
  - `OPENAI-INTEGRATION-PLAN.md` - Planning doc (implemented in .codex/)
  - `UI-IMPLEMENTATION-PLAN.md` - Future planning (not current priority)
  - `arckit-backlog-command-design.md` - Design doc (command implemented)
  - `gds-service-assessment-command-design.md` - Design doc (command implemented)
  - `ARTICLE.md` - Marketing article draft
  - `GITHUB-DISCUSSION-POST.md` - Discussion post draft

## [0.8.3] - 2025-11-02

### Fixed

- **Command Template Synchronization**: Ensured all 28 commands are synchronized across Claude Code, Codex CLI, and Gemini CLI platforms
  - Fixed missing dependency checks in command templates
  - Validated all M/R/O dependencies are properly enforced

### Changed

- **Documentation Cleanup**: Removed completed dependency gap analysis files
  - Removed `DEPENDENCY-GAPS-SUMMARY.md` (Phase 1-2 fixes complete)
  - Removed `DEPENDENCY-MATRIX-GAPS.md` (all critical gaps resolved)
  - Updated `README.md` to remove gap file references
  - Updated `CHANGELOG.md` to note Phase 1-2 completion
  - Updated `CLAUDE.md` developer documentation
  - Gap analysis preserved in git history (commits 4a3f631, 5da8a62, 561902d)

- **Test Repository Updates**: All 10 arckit-test-project repositories synchronized with v0.8.3
  - Updated all commands, templates, and scripts
  - Pushed WORKFLOW-DIAGRAMS.md with Phase 2 R-level dependency visualizations
  - Removed obsolete gap analysis files
  - Repository rename: arckit-test-project-v8-cabinet-office-genai → v9-cabinet-office-genai

## [0.8.2] - 2025-11-01

### Fixed

- **Dependency Matrix Accuracy**: Corrected 4 critical (M-level) dependency errors
  - `dos` now correctly requires principles (M) - ensures evaluation framework aligned with architecture governance
  - `evaluate` now correctly requires principles (M) - ensures vendor scoring criteria match organizational standards
  - `hld-review` now correctly requires principles (M) - validates design decisions against documented principles
  - `dld-review` now correctly requires principles (M) - ensures implementation adheres to architectural standards

- **High-Priority Dependencies**: Added 9 recommended (R-level) dependencies to improve quality
  - `plan` now recommends stakeholders (R), requirements (R), principles (R), sobc (R), risk (R) - creates realistic timelines based on project scope
  - `principles` now recommends gcloud-search (R) for G-Cloud procurement - ensures search criteria align with principles
  - `stakeholders` now recommends research (R), dos (R) - better procurement strategy and vendor requirements
  - `data-model` now recommends research (R) - data modeling informed by vendor research and technology choices
  - `service-assessment` now recommends plan (R) - validates timelines and delivery approach

- **Artifact Summary Counts**: Corrected consumer counts in dependency matrix
  - `principles.md` consumer count: 10 → 14 commands (added dos, gcloud-search, service-assessment)
  - `stakeholders.md` consumer count: 7 → 9 commands (added research, dos, service-assessment)

### Added

- **Comprehensive Dependency Documentation** (3 new documents):
  - `DEPENDENCY-MATRIX.md` (191 lines) - 28×28 Dependency Structure Matrix showing all command dependencies
    - Matrix legend (M=Mandatory, R=Recommended, O=Optional)
    - 10-tier dependency hierarchy (Tier 0: Foundation → Tier 10: Compliance)
    - 5 critical paths (Standard, UK Gov, UK Gov AI, MOD Defence, MOD Defence AI)
    - Artifact fan-in/fan-out analysis (requirements.md consumed by 22 commands)
    - Design notes explaining dependency rationale
    - All critical and high-priority dependencies implemented (Phase 1-2 complete)
  - `WORKFLOW-DIAGRAMS.md` (431 lines) - Visual workflow diagrams for all 5 project paths
    - Mermaid flowcharts showing decision gates and command flows
    - Standard Project workflow (12 steps)
    - UK Government Project workflow (16 steps)
    - UK Government AI Project workflow (15 steps)
    - MOD Defence Project workflow (16 steps)
    - MOD Defence AI Project workflow (17 steps)

### Changed

- **Command Template Enforcement**: Updated 4 command templates to enforce critical dependencies
  - `.claude/commands/arckit.dos.md` - Added principles (M) check with guidance
  - `.claude/commands/arckit.evaluate.md` - Added principles (M) check with guidance
  - `.claude/commands/arckit.hld-review.md` - Added principles (M) check with guidance
  - `.claude/commands/arckit.dld-review.md` - Added principles (M) check with guidance

### Why This Matters

The dependency matrix work ensures ArcKit commands are executed in the correct order, preventing:

- **Quality Issues**: Running evaluate without principles means vendor scoring isn't aligned with organizational standards
- **Rework**: Running hld-review/dld-review without principles means design decisions may violate governance
- **Incomplete Analysis**: Running plan without requirements means timelines don't reflect actual scope
- **Procurement Failures**: Running dos without stakeholders means vendor requirements don't address real needs

The comprehensive dependency documentation provides:

- **Clear Guidance**: 5 workflow diagrams showing exactly which commands to run for different project types
- **Traceability**: Complete dependency chain from foundation commands to final compliance assessments
- **Quality Assurance**: Artifact fan-in analysis shows requirements.md consumed by 22 commands (highest)

This release completes the dependency analysis initiative (Issue #9) with:

- Phase 1: 4 critical (M-level) fixes ✅
- Phase 2: 9 high-priority (R-level) enhancements ✅
- Phase 3: 26 optional (O-level) enhancements (future work)

## [0.8.1] - 2025-11-01

### Fixed

- **Installation compatibility**: Added fallback path for system-wide pip installs
  - Resolves issues when ArcKit installed globally vs in virtual environment
  - Improved template and script discovery across different installation methods

## [0.8.0] - 2025-11-01

### Added

- **Enterprise document control system**: Complete version control and document management
  - Document metadata (version, status, approvers, classification)
  - Comprehensive change log tracking
  - Version control best practices
  - Distribution and access control
  - Applied to all generated documents

- **Enhanced backlog template**: Updated with document control metadata

### Fixed

- **Package distribution**: Added .arckit directory to package distribution
  - Templates and scripts now properly included in pip/uv installs
  - Fixed missing templates issue in fresh installations

- **Script paths**: Corrected script paths in all command files
  - Scripts now reference correct `/scripts/` directory
  - Improved script execution reliability

### Changed

- **Repository organization**: Consolidated scripts to root /scripts directory
  - Removed duplicate root templates directory
  - Cleaner repository structure
  - Improved maintainability

## [0.7.0] - 2025-10-31

### Added

- **`/arckit.jsp-936` command**: MOD JSP 936 AI assurance documentation generator
  - Comprehensive JSP 936 (Dependable Artificial Intelligence in Defence) compliance documentation
  - 5 Ethical Principles assessment: Human-Centricity, Responsibility, Understanding, Bias & Harm Mitigation, Reliability
  - AI ethical risk classification using likelihood × impact matrix (1-5 scale)
  - 5 Risk Classification Levels (Critical/Severe/Major/Moderate/Minor) with approval pathways
  - 8 AI Lifecycle Phases: Planning, Requirements, Architecture, Algorithm Design, Model Development, V&V, Integration & Use, Quality Assurance
  - Governance structure documentation (RAISOs, Ethics Managers, Independent Assurance)
  - Approval pathways (2PUS/Ministerial → Defence-Level JROC/IAC → TLB-Level)
  - Human-AI teaming strategy (human-in-loop, human-on-loop, human-out-of-loop models)
  - AI-specific security threats and controls (adversarial examples, data poisoning, model extraction, model inversion, backdoors, drift)
  - Supplier assurance for third-party AI components
  - Continuous monitoring and re-assessment plan (drift detection, retraining triggers, annual review)
  - Comprehensive compliance matrix (27 JSP 936 requirements)
  - Output: `.arckit/jsp-936/jsp-936-assessment.md`

- **docs/guides/jsp-936.md**: Comprehensive 1,000+ line user guide
  - JSP 936 framework overview (5 principles, 5 risk levels, 8 lifecycle phases, governance)
  - When to run JSP 936 assessment (Discovery/Alpha/Beta/Live phases)
  - AI component types identified (7 categories: ML models, AI algorithms, autonomous systems, decision support, NLP, computer vision, generative AI)
  - Ethical risk assessment methodology (likelihood × impact matrix)
  - Five ethical principles deep dive (requirements, assessment approach)
  - Human-AI teaming models explained (HIL/HOL/HOOL with examples)
  - AI-specific security threats (6 categories with mitigations)
  - Continuous monitoring and re-assessment requirements
  - Approval pathways for each risk classification
  - Integration with other ArcKit commands
  - Common JSP 936 patterns (image classification, decision support, autonomous vehicles, LLMs)
  - JSP 936 compliance checklist
  - FAQs (mandatory assessment, timelines, roles, COTS AI, JSP 440 relationship, risk escalation, monitoring, human control)
  - Example scenarios (satellite imagery analysis, predictive maintenance, autonomous drone)
  - Additional resources (MOD references, UK Government AI guidance, international standards)

- **`.arckit/templates/jsp-936-template.md`**: Complete JSP 936 assessment template
  - Executive summary structure
  - AI system inventory with detailed component cataloging
  - Ethical risk assessment matrices for each AI component
  - Five ethical principles compliance sections
  - Eight AI lifecycle phase documentation structures
  - Governance and approval tracking
  - Human-AI teaming strategy documentation
  - Secure by Design evidence structure
  - Supplier assurance section
  - Continuous monitoring plan
  - JSP 936 compliance matrix (27 requirements)
  - 10 appendices (risk methodology, checklists, model cards, bias reports, V&V reports, security tests, training materials, dashboards)

### Changed

- **Command count**: 27 → 28 commands
- **README.md**:
  - Added `/arckit.jsp-936` to Security Assessment commands table
  - Added JSP 936 information to MOD Projects section
  - Added JSP 936 example usage
  - Added MOD JSP 936 AI Assurance to Built-in UK Government Support list
- **docs/index.html**: To be updated with JSP 936 command (28 commands)
- **Version**: Updated from v0.6.0 to v0.7.0

### Why This Matters

JSP 936 (Dependable Artificial Intelligence in Defence), published November 2024, establishes the UK Ministry of Defence's mandatory framework for safe and responsible adoption of AI/ML systems. Defence projects using AI must complete JSP 936 assessments to receive approval at the appropriate level (2PUS/Ministerial for Critical, Defence-Level for Severe/Major, TLB-Level for Moderate/Minor).

Without JSP 936 compliance, defence AI projects face:

- Approval blockages (no deployment without JSP 936 assessment)
- Ethical risks unidentified until late stages
- Unclear accountability for AI decisions
- Inadequate bias testing and harm mitigation
- Missing security controls for AI-specific threats
- No continuous monitoring or drift detection

The `/arckit.jsp-936` command automates the creation of comprehensive JSP 936 compliance documentation, guiding project teams through:

- Systematic identification of all AI/ML components
- Ethical risk classification using MOD's likelihood × impact methodology
- Assessment against all 5 ethical principles (Human-Centricity, Responsibility, Understanding, Bias & Harm Mitigation, Reliability)
- Documentation for all 8 AI lifecycle phases
- Human-AI teaming strategy design
- AI-specific security threat assessment
- Continuous monitoring and re-assessment planning

This command ensures MOD AI projects have the documentation required for approval while embedding best practices for responsible AI throughout the lifecycle.

## [0.6.0] - 2025-10-30

### Added

- **`/arckit.backlog` command**: Product backlog generation from ArcKit artifacts
  - Automatically converts requirements to GDS-format user stories ("As a... I want... So that...")
  - Multi-factor prioritization (MoSCoW + risk + value + dependencies)
  - Groups stories into epics (from Business Requirements)
  - Generates technical tasks from NFRs and infrastructure needs
  - Creates sprint plan with capacity balancing (60% features, 20% technical, 15% testing, 5% buffer)
  - Respects dependencies (auth before features, database before operations)
  - Maintains traceability matrix (requirements → stories → sprints)
  - Exports to multiple formats: markdown, CSV (Jira/Azure DevOps), JSON (API integration)
  - Time savings: 75%+ reduction (4-6 weeks manual → 3-5 days)
  - Output: `projects/{project-dir}/backlog.md` (+ optional CSV/JSON)

- **docs/guides/backlog.md**: Comprehensive 700+ line guide
  - GDS user story format and best practices
  - Multi-factor prioritization explained (algorithms and examples)
  - Sprint planning and capacity allocation strategies
  - Velocity calibration and story point estimation
  - Backlog management best practices (refinement schedule, DoD)
  - Real-world example (NHS Appointment Booking with 8 sprints)
  - Dependency management and risk-based prioritization
  - Tool integration (Jira, Azure DevOps, GitHub Projects)
  - Common issues and solutions
  - FAQs and tips for success

- **arckit-backlog-command-design.md**: 15,000+ word design specification
  - Research findings from GDS Service Manual on user stories and backlog management
  - Conversion algorithms (FR→Story, NFR→Task, BR→Epic)
  - Multi-factor prioritization algorithm (weighted scoring)
  - Sprint planning algorithm with dependency checking
  - Story point estimation guidelines (Fibonacci 1-13)
  - Template structures and output formats
  - Integration with other ArcKit commands
  - Success criteria and future enhancements

- **`.arckit/templates/backlog-template.md`**: Complete backlog template
  - Executive summary structure
  - Epic breakdown format
  - User story template (GDS format)
  - Sprint plan structure
  - Appendices (traceability, dependencies, DoD)

### Changed

- **Command count**: 26 → 27 commands
- **README.md**: Added `/arckit.backlog` as Phase 10 (Sprint Planning), renumbered subsequent phases
- **docs/index.html**: To be updated with backlog command in phase sections
- **Version**: Updated from v0.5.0 to v0.6.0 across all files

### Why This Matters

Product backlog creation is one of the most time-consuming tasks when transitioning from design (Alpha) to implementation (Beta). Teams spend 4-6 weeks manually converting requirements into user stories, estimating effort, prioritising work, and organising into sprints. This command automates that process in minutes, saving 75%+ of the time while maintaining GDS compliance and best practices.

The backlog command bridges the gap between ArcKit's design phase commands (`/arckit.requirements`, `/arckit.hld`) and implementation, providing a sprint-ready backlog that development teams can immediately use for sprint planning.

## [0.5.0] - 2025-10-30

### Added

- **`/arckit.service-assessment` command**: GDS Service Standard assessment preparation
  - Analyzes evidence against all 14 Service Standard points
  - Generates RAG (Red/Amber/Green) ratings per point and overall readiness score
  - Provides phase-appropriate gap analysis (alpha/beta/live)
  - Creates actionable recommendations with priorities (Critical/High/Medium) and timelines
  - Includes comprehensive assessment day preparation guidance
  - Maps all ArcKit artifacts to Service Standard evidence requirements
  - Output: `projects/{project-dir}/service-assessment-{phase}-prep.md`

- **docs/guides/service-assessment.md**: Comprehensive 600+ line guide
  - GDS Service Standard overview (14 points explained)
  - Assessment process and timings (alpha/beta/live)
  - Phase-appropriate evidence requirements
  - Complete workflow (Week 0 to assessment day)
  - Real-world examples (NHS Appointment Booking alpha prep)
  - Common pitfalls and how ArcKit helps
  - Integration with other ArcKit commands
  - Tips for success and assessment day guidance

- **gds-service-assessment-command-design.md**: 800+ line design specification
  - Research findings from actual GDS assessment reports
  - Design rationale and decision log
  - Evidence discovery algorithm
  - Phase-specific evidence matrices (alpha/beta/live)
  - Recommendation generation approach
  - Success criteria and future enhancements

### Changed

- **Command count**: 25 → 26 commands
- **README.md**: Added service-assessment to Phase 13 (UK Government Compliance)
- **docs/index.html**: Added new "UK Government Compliance" section with service-assessment command
- **Version**: Updated from v0.4.1 to v0.5.0 across all files

### Deployment

Deployed to 6 test repositories:

- arckit-test-project-v1-m365
- arckit-test-project-v2-hmrc-chatbot
- arckit-test-project-v3-windows11
- arckit-test-project-v6-patent-system
- arckit-test-project-v7-nhs-appointment
- arckit-test-project-v8-cabinet-office-genai (new)

## [0.4.1] - 2025-10-29

### Added

- **CONTRIBUTING.md**: Comprehensive contribution guide (241 lines)
  - Getting started workflow (fork, clone, branch)
  - Types of contributions (bugs, features, docs, commands, code)
  - Command structure and standards
  - Documentation style guidelines (UK English, GOV.UK principles)
  - Commit message conventions (conventional commits)
  - Pull request process
  - Testing guidelines
  - UK Government standards compliance requirements
  - Command naming conventions
  - Code of conduct

### Changed

- **docs/index.html**: Complete redesign using GOV.UK Design System v5.13.0
  - Professional, accessible, mobile-responsive design
  - Official GDS components: phase banner, buttons, tags, typography, grid
  - Reduced file size 45% (978 → 542 lines)
  - CDN-hosted GOV.UK Frontend assets
  - WCAG 2.1 AA accessibility compliance
  - Progressive enhancement with js-enabled detection

- **Documentation Expansion** (+1,336 lines across 4 guides):
  - **docs/guides/analyze.md**: 535 → 876 lines (+341)
    - Added "Integration with Other Requirements" section (145 lines)
    - Added "Common Gaps and How to Fix Them" section (8 gaps, 192 lines)
  - **docs/guides/diagram.md**: 525 → 857 lines (+332)
    - Added "Integration with Other Requirements" section (139 lines)
    - Added "Common Gaps and How to Fix Them" section (8 gaps, 208 lines)
  - **docs/guides/traceability.md**: 639 → 808 lines (+169)
    - Added "Integration with Other Requirements" section (163 lines)
  - **docs/guides/wardley-mapping.md**: 112 → 606 lines (+494)
    - Added "Integration with Other Requirements" section (168 lines)
    - Added "Common Gaps and How to Fix Them" section (8 gaps, 323 lines)

- **scripts/converter.py**: Moved from root to scripts/ directory
  - Better organization alongside other tools
  - Updated all references in documentation
  - Added comprehensive section to scripts/README.md

- **scripts/bash/create-project.sh**: Removed empty file creation
  - Commands use Write tool to create files with content
  - Empty touch commands removed (requirements.md, sow.md, etc.)
  - Enhanced project README template with complete GDS workflow

### Fixed

- **Font Licensing Compliance**: GDS Transport font override for non-gov.uk domains
  - GDS Transport licensed only for *.gov.uk,*.service.gov.uk, *.blog.gov.uk
  - Added explicit system font override: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial
  - Complies with GDS typography guidelines for non-government services
  - Transparent footer note explaining font choice
  - Reference: https://design-system.service.gov.uk/styles/typeface/

- **Broken Links**: Created missing CONTRIBUTING.md (was returning 404)

### Removed

- **SETUP.md**: Deleted outdated development artifact (329 lines)
  - Referenced only 8 templates (now 25 commands)
  - Had TODOs for already-implemented commands
  - Superseded by README.md, .claude/COMMANDS.md, .codex/README.md

- **docs/index.html from test repositories**: Removed from all 8 test projects
  - Website hosting only needed in main arc-kit repository
  - Test projects are for testing commands, not hosting website

- **arckit.digital-marketplace command**: Deprecated command fully removed
  - Replaced by focused commands: `/arckit.dos` and `/arckit.gcloud-search`
  - Removed from Claude, Codex, and Gemini command sets
  - Total commands reduced from 26 to 25

## [0.4.0] - 2025-10-28

### Added

- **`/arckit.plan`**: Comprehensive project planning command
  - Generates project plans with GDS Agile Delivery phases (Discovery → Alpha → Beta → Live)
  - Mermaid Gantt charts with timeline visualization
  - Workflow diagrams showing decision gates
  - Phase-by-phase activity tables with ArcKit command recommendations
  - Approval criteria for each phase
  - Risk mitigation strategies
  - Resource allocation planning
  - Success metrics and KPIs
  - Comprehensive 660-line planning guide

### Changed

- **Documentation Guides**: Expanded procurement and design-review guides
  - **docs/guides/procurement.md**: Enhanced with detailed DOS and G-Cloud workflows
  - **docs/guides/design-review.md**: Added comprehensive 10-section assessment checklist

- **Multi-AI Deployment**: Plan command deployed to all three AI systems
  - `.claude/prompts/arckit.plan.md` - Claude Code version
  - `.codex/prompts/arckit.plan.md` - Codex CLI version
  - `.gemini/commands/arckit/plan.toml` - Gemini CLI version

- **Workflow Enhancement**: Added Phase 0 (Planning) to GDS Agile Delivery framework
  - Updated all documentation to show: Phase 0 → Discovery → Alpha → Beta → Live
  - Planning phase runs before Discovery to establish project foundation

### Fixed

- **Version Consistency**: Synchronized all version references to v0.4.0
  - VERSION file: Updated to 0.4.0
  - pyproject.toml: version = "0.4.0"
  - README.md: Latest Release links
  - docs/README.md: ArcKit Version
  - .codex/README.md: version and What's New

## [0.3.6] - 2025-10-27

### Added

- **Gemini CLI Support**: Full support for Google Gemini CLI across all commands
  - Added `scripts/converter.py` to convert Claude markdown commands to Gemini TOML format
  - All 24 commands now available for Gemini CLI (`.gemini/commands/arckit/*.toml`)
  - Automatic conversion maintains command functionality and arguments
  - Complete parity: Claude, Codex, and Gemini now have identical command sets
  - Credit: @umag (PR #5)

- **Digital Marketplace Command Split**: Split monolithic command into three focused commands
  - **`/arckit.dos`** - Digital Outcomes and Specialists (custom development)
    - ~400 lines (focused, clean - down from 754 lines)
    - Covers 95% of arc-kit use cases
    - Essential vs desirable skills extraction
    - Evaluation framework (40% Technical, 30% Team, 20% Quality, 10% Value)
    - Technology-agnostic success criteria
    - No branching logic (DOS only)
  - **`/arckit.gcloud-search`** - G-Cloud with Live Marketplace Search
    - ~500 lines with WebSearch integration
    - **Live Digital Marketplace search** using WebSearch
    - Searches: `site:digitalmarketplace.service.gov.uk g-cloud [keywords]`
    - Finds actual services with suppliers, prices, features, links
    - Service comparison table (top 3-5 services)
    - Recommendations based on requirements match
    - Covers 5% of use cases (cloud services only)
  - **`/arckit.gcloud-clarify`** - G-Cloud Service Validation (NEW!)
    - **Bridge between search and evaluation** - validates services before supplier engagement
    - Systematic gap analysis (MUST/SHOULD requirements vs service descriptions)
    - Detects three gap types: ✅ Confirmed, ⚠️ Ambiguous, ❌ Not mentioned
    - Generates prioritised questions (🔴 Critical / 🟠 High / 🔵 Medium / 🟢 Low)
    - Risk assessment matrix for each service
    - Email templates for supplier engagement
    - Evidence requirements specification
    - Completes the G-Cloud workflow: Search → Clarify → Evaluate

### Changed

- **Command Count**: Now 25 commands per AI assistant (22 original + 3 new G-Cloud commands)
- **README**: Updated to reflect new DOS, G-Cloud search, and G-Cloud clarify commands
- **Complete G-Cloud Workflow**: Requirements → Search → Clarify → Engage → Evaluate → Award

### Benefits

- **Clearer Purpose**: No framework confusion (DOS vs G-Cloud)
- **More Powerful**: G-Cloud search finds actual services, not just requirements
- **Complete Validation**: Gap analysis identifies missing/ambiguous requirements before supplier engagement
- **Risk Mitigation**: Identifies blockers BEFORE contacting suppliers
- **Better UX**: Users know which command to use at each workflow stage
- **Easier Maintenance**: Smaller, focused templates (400-500 lines vs 754)
- **Time Savings**:
  - G-Cloud search: 30+ minutes of manual marketplace searching automated
  - G-Cloud clarify: 30-60 minutes of manual gap analysis automated
  - Total: 1-2 hours saved per procurement
- **Structured Process**: End-to-end G-Cloud workflow from discovery to contract award

## [0.3.5] - 2025-10-26

### Added

- **Codex CLI Integration**: Full support for OpenAI Codex CLI in `arckit init`
  - Added `codex` to AGENT_CONFIG with proper installation URL
  - Automatic `.envrc` generation for Codex projects with `CODEX_HOME` environment variable
  - Auto-creates `.gitignore` entries to exclude auth tokens while preserving prompts
  - Copies slash commands to `.codex/prompts/` directory
  - Added Codex to interactive AI assistant selection menu
  - Enhanced next steps output with Codex-specific setup instructions (direnv recommended)
- Added `.envrc` and updated `.gitignore` for main arc-kit repository

### Changed

- Updated `arckit init` help text to include `codex` as supported AI assistant option
- Commands are now copied for both Claude and Codex (previously Claude-only)

## [0.3.4] - 2025-10-23

### Fixed

- **Critical Installation Bug**: Fixed package distribution to properly include markdown files
  - Added `[tool.hatch.build.targets.wheel.shared-data]` configuration to pyproject.toml
  - Templates, scripts, and .claude commands now correctly packaged in wheel
  - Enhanced `get_data_paths()` function to locate installed package data:
    - Supports uv tool installs (`~/.local/share/uv/tools/arckit-cli/share/arckit/`)
    - Supports pip installs (site-packages)
    - Supports platformdirs locations
    - Fallback to source directory for development mode
  - Added debug output showing resolved data paths during `arckit init`
  - Added warning messages if templates/scripts/commands not found
  - Fixed: `arckit init` now works correctly when installed via pip or uv
  - Credit: @umag (PR #3)

### Added

- **UI Implementation Plan**: Comprehensive plan for building a web-based user interface
  - Next.js 14 + FastAPI architecture for hybrid CLI/UI approach
  - Interactive dashboard with project visualization and status tracking
  - Requirements management interface with filtering, sorting, and graph views
  - Traceability matrix visualization (interactive graph + table views)
  - Diagram viewers for Mermaid diagrams and Wardley Maps
  - Vendor comparison dashboard with side-by-side evaluation
  - AI assistant chat integration for executing slash commands from UI
  - Real-time sync between CLI and UI using file watchers and WebSockets
  - 5-phase implementation roadmap (12-16 weeks)
  - Multiple deployment options: local web server, desktop app (Electron), cloud
  - Maintains markdown files as source of truth (no database lock-in)
  - Full technical specifications, API design, and risk assessment

### Documentation

- Added `UI-IMPLEMENTATION-PLAN.md` with complete architecture and implementation strategy
- Detailed backend API specifications with FastAPI endpoints
- Frontend component structure and technology stack recommendations
- Data flow diagrams showing CLI-to-UI synchronization
- Risk assessment and mitigation strategies
- Budget and resource requirements
- Success metrics and KPIs

## [0.3.2] - 2025-10-21

### Changed

- **BREAKING CHANGE: MOD Secure by Design - RMADS Removed**:
  - `/arckit.mod-secure` updated to align with current MOD framework (August 2023)
  - RMADS (Risk Management and Accreditation Documentation Set) REMOVED
  - Point-in-time accreditation process REPLACED with continuous assurance
  - **CAAT** (Cyber Activity and Assurance Tracker): Self-assessment tool now mandatory
    - All programmes must register on CAAT in Discovery/Alpha
    - Based on 7 SbD Principles question sets
    - Continuously updated throughout lifecycle (not one-time submission)
    - Available through MOD Secure by Design portal (DefenceGateway account)
  - **New Roles**:
    - Delivery Team Security Lead (DTSL): Owns security (First Line of Defence)
    - Security Assurance Coordinator (SAC): Supports DTSL
    - IAO/IAA roles replaced/redefined
  - **Terminology Changes**:
    - "Accreditation" → "Continuous assurance"
    - "Accreditation blockers" → "Deployment blockers"
    - "RMADS documentation submitted" → "CAAT self-assessment completed"
    - "Accreditation approval" → "Security governance review"
  - Supplier attestation required for vendor-delivered systems (ISN 2023/10)
  - SROs and capability owners accountable (not delegated to accreditation authority)
  - Cyber security is a "licence to operate" - cannot be traded out

- **Enhanced Analysis Command**:
  - `/arckit.analyze` updated to analyze all artifacts from v0.2.1-v0.3.1
  - **New Detection Passes**:
    - **E. Stakeholder Traceability Analysis** (if stakeholder-drivers.md exists):
      - Requirements traced to stakeholder goals
      - Orphan requirements (not linked to stakeholder goals)
      - Requirement conflicts documented and resolved
      - RACI governance alignment (risk owners, data owners from RACI)
    - **F. Risk Management Analysis** (if risk-register.md exists):
      - High/Very High risks have mitigation in requirements/design
      - Risk owners aligned with RACI matrix
      - Risk-SOBC alignment (strategic risks, financial risks in Economic Case)
      - Risk-requirements alignment (mitigation actions to requirements)
    - **G. Business Case Alignment** (if sobc.md exists):
      - Benefits traced to stakeholder goals and requirements
      - Benefits measurable and verifiable
      - Option analysis quality (Do Nothing baseline, build vs buy)
      - SOBC-requirements alignment (drivers, benefits, budget, delivery)
      - SOBC-risk alignment (risks in Management Case Part E)
    - **H. Data Model Consistency** (if data-model.md exists):
      - DR-xxx requirements mapped to entities
      - Data model-design alignment (schemas match entities, CRUD aligns)
      - Data governance alignment (owners from RACI, PII identified, GDPR)
      - Data model quality (ERD renderable, complete specs, relationships)
    - **J. MOD Secure by Design Compliance** (if mod-secure-by-design.md exists):
      - 7 SbD Principles assessment
      - NIST CSF coverage (Identify, Protect, Detect, Respond, Recover)
      - CAAT continuous assurance process (registration, self-assessment)
      - Three Lines of Defence implementation
      - Supplier attestation (ISN 2023/10)
      - Classification-specific requirements
  - **Enhanced Report Structure**:
    - Stakeholder Traceability Analysis section
    - Risk Management Analysis section
    - Business Case Analysis section
    - Data Model Analysis section
    - MOD Secure by Design Analysis section (separate from UK Gov TCoP)
  - **New Severity Criteria**:
    - CRITICAL: Orphan requirements, high/very high risks unmitigated, benefits not traced, DR-xxx unmapped, PII not identified, CAAT not registered
    - HIGH: Conflicts unresolved, medium risks unmitigated, benefits not measurable, schema mismatch, SbD gaps
    - MEDIUM: Missing stakeholder/risk/SOBC/data-model artifacts (recommended)
  - **Updated Metrics Dashboard**:
    - Stakeholder traceability score
    - Risk management score
    - Business case score
    - Data model score
    - MOD SbD score (separate from UK Gov compliance)

### Documentation

- Updated MOD Secure by Design command documentation with:
  - CAAT continuous assurance process
  - ISN 2023/09 and ISN 2023/10 references
  - JSP 453 Digital Policies
  - https://www.digital.mod.uk/policy-rules-standards-and-guidance/secure-by-design
- Updated analysis command documentation with new detection passes and report sections
- Deployed to all 7 test repositories

### Resources

- MOD Secure by Design portal: https://www.digital.mod.uk/policy-rules-standards-and-guidance/secure-by-design
- Launched 28 July 2023, mandatory from August 2023
- Replaces point-in-time accreditation with continual assurance

## [0.3.1] - 2025-10-21

### Added

- **Data Modeling Command**: `/arckit.data-model` for comprehensive data modeling with ERD, GDPR compliance, and data governance
  - Visual Entity-Relationship Diagram (ERD) using Mermaid syntax
  - Detailed entity catalog (E-001, E-002, etc.) with attributes, types, validation rules
  - PII identification and GDPR/DPA 2018 compliance (retention, erasure, subject access rights)
  - Data governance matrix (business owners from stakeholder RACI, stewards, custodians)
  - CRUD matrix showing which components Create/Read/Update/Delete each entity
  - Data integration mapping (upstream sources, downstream consumers)
  - Sector-specific compliance (PCI-DSS for payments, HIPAA for health, FCA for finance, Government classifications)
  - Data quality framework with measurable metrics (accuracy, completeness, consistency, timeliness, uniqueness)
  - Complete traceability: DR-xxx requirements → Entities → Attributes → Stakeholders
- `templates/data-model-template.md` (720 lines) - Comprehensive data modeling template
- `.claude/commands/arckit.data-model.md` - Data modeling command specification
- `.codex/prompts/arckit.data-model.md` - Data modeling command for OpenAI Codex CLI

### Changed

- **WORKFLOW UPDATE**: Data modeling now positioned after requirements, before vendor selection
  - Old workflow: Requirements → SOW → Vendor selection
  - New workflow: Requirements → **Data Model** → SOW → Vendor selection
- Total command count increased from 19 to 20

### Documentation

- Updated `README.md`:
  - Added Phase 5.5: Data Modeling
  - Updated feature list to include data modeling, risk management, and SOBC
  - Added data-model to Core Commands table
  - Updated payment gateway example workflow to include data modeling step
  - Updated project structure to include data-model.md
  - Renumbered subsequent phases (6→7, 7→8, 8→9, 9→10)
- Updated `.claude/COMMANDS.md`:
  - Added section 6 for `/arckit.data-model`
  - Renumbered subsequent sections (6→7, 7→8, 8→9, 9→10, 10→11)
  - Updated workflow overview and best practices
  - Updated common patterns to include data modeling
- Updated `.codex/README.md`:
  - Added Phase 5.5: Data Model
  - Updated to v0.3.1 with 20 commands
  - Updated file structure to show data-model files
- Deployed to all 7 test repositories

### Integration

- Data model integrates with:
  - **Input**: Requires `requirements.md` (extracts DR-xxx Data Requirements)
  - **Input**: Uses `stakeholder-drivers.md` (for data ownership RACI matrix)
  - **Input**: References `sobc.md` (for data-related costs and benefits)
  - **Output**: Feeds into `/arckit.hld-review` (validates database technology choices)
  - **Output**: Feeds into `/arckit.dld-review` (validates schema design, indexes, query patterns)
  - **Output**: Supports `/arckit.traceability` (DR-xxx → Entity → Attribute → HLD Component)

## [0.3.0] - 2025-10-21

### Added

- **Strategic Outline Business Case (SOBC) Command**: `/arckit.sobc` implementing HM Treasury Green Book 5-case model
  - Strategic Case: Problem, drivers, stakeholder goals, scope
  - Economic Case: Options analysis (Do Nothing, Minimal, Balanced, Comprehensive), benefits mapping, NPV, ROI
  - Commercial Case: Procurement strategy, Digital Marketplace routes (UK Gov)
  - Financial Case: Budget, TCO, affordability, Value for Money
  - Management Case: Governance, delivery, change management, benefits realization, risk management
- **Risk Management Command**: `/arckit.risk` implementing HM Treasury Orange Book 2023 framework
  - Part I: 5 Risk Management Principles (Governance, Integration, Collaboration, Risk Processes, Continual Improvement)
  - Part II: Risk Control Framework (4-pillar structure)
  - 6 risk categories: Strategic, Operational, Financial, Compliance, Reputational, Technology
  - 4Ts response framework: Tolerate, Treat, Transfer, Terminate
  - 5×5 risk matrix: Inherent vs Residual risk (Likelihood × Impact)
  - Complete stakeholder integration (risk owners from RACI matrix)
  - Risk appetite compliance monitoring
- `templates/sobc-template.md` (1,012 lines) - Comprehensive Green Book 5-case business case template
- `templates/risk-register-template.md` (900 lines) - Comprehensive Orange Book risk register template
- `.codex/prompts/arckit.sobc.md` - SOBC command for OpenAI Codex CLI
- `.codex/prompts/arckit.risk.md` - Risk command for OpenAI Codex CLI

### Changed

- **CRITICAL WORKFLOW CHANGE**: Risk assessment and business case now come BEFORE requirements
  - Old workflow: Principles → Stakeholders → Requirements
  - New workflow: Principles → Stakeholders → **Risk** → **SOBC** → Requirements
- Updated `/arckit.requirements` to reference SOBC approval as prerequisite
- Enhanced SOBC to use risk register for:
  - Strategic Case urgency ("Why Now?" uses strategic risks)
  - Economic Case risk-adjusted costs (optimism bias from risk scores)
  - Management Case Part E (full risk register included)
  - Recommendation (high-risk profile influences option selection)
- Total command count increased from 17 to 19

### Documentation

- Updated `README.md`:
  - Added Phase 3: Risk Assessment
  - Added Phase 4: Business Case Justification (SOBC)
  - Renumbered all subsequent phases
  - Added risk and SOBC to Core Commands table
  - Updated payment gateway example workflow
  - Updated project structure to include risk-register.md and sobc.md
- Updated `.claude/COMMANDS.md`:
  - Added section 3: Risk Management (Orange Book) - 220+ lines
  - Added section 4: Strategic Outline Business Case (SOBC)
  - Renumbered all subsequent sections (requirements=5, sow=6, evaluate=7, hld=8, dld=9, traceability=10)
  - Updated workflow overview
  - Updated Best Practices to include risk and SOBC
  - Updated Common Patterns examples
  - Updated file structure reference
- Updated `.codex/README.md`:
  - Added Phase 3: Risk Assessment (NEW - v0.3.0)
  - Added Phase 4: Business Case (updated from v0.2.3)
  - Renumbered subsequent phases
  - Added Orange Book and Green Book framework overviews
  - Documented SOBC-risk integration
- Deployed to all 7 test repositories:
  - arckit-test-project-v0-mod-chatbot
  - arckit-test-project-v1-m365
  - arckit-test-project-v2-hmrc-chatbot
  - arckit-test-project-v3-windows11
  - arckit-test-project-v4
  - arckit-test-project-v5
  - arckit-test-project-v6-patent-system

### UK Government Compliance

- **Green Book Compliance**: Full 5-case business case model for investment appraisal
  - Options analysis with do-nothing baseline
  - Benefits mapping to stakeholder goals
  - Digital Marketplace procurement routes
  - Social value (minimum 10% weighting)
  - Green Book discount rates (3.5% standard)
  - Optimism bias adjustment from risk assessment
  - Whole-life costs (3-year TCO)
- **Orange Book Compliance**: Comprehensive risk management framework
  - Systematic risk identification (6 categories)
  - Inherent vs Residual risk assessment
  - 4Ts response framework (Tolerate, Treat, Transfer, Terminate)
  - Risk appetite and tolerance monitoring
  - Risk ownership from stakeholder RACI matrix
  - Continual improvement and monitoring framework
- UK-specific risks included:
  - Strategic: Policy/ministerial changes, machinery of government, parliamentary scrutiny
  - Compliance: HMT spending controls, NAO audits, PAC scrutiny, FOI, judicial review
  - Reputational: Media scrutiny, citizen complaints, select committees
  - Operational: GDS Service Assessment, CDDO controls, security clearances

### Integration

- Complete traceability chain: Stakeholder → Driver → Goal → Risk → Benefit → Requirement
- Risk register feeds into SOBC Management Case Part E
- Financial risks inform Economic Case cost contingency (optimism bias)
- Strategic risks demonstrate urgency in Strategic Case
- Stakeholder RACI matrix provides risk owners
- Risk appetite compliance enables go/no-go decisions

### Bug Fixes

- Fixed command ordering in `.claude/COMMANDS.md` (stakeholders correctly positioned before risk/SOBC)
- Improved documentation commit messages for clarity
- Corrected workflow documentation alignment across all files

## [0.2.2] - 2025-10-20

### Added

- **OpenAI Codex CLI Support**: Complete `.codex/` folder structure with 17 prompts for OpenAI Codex CLI users
- `.codex/README.md` - Comprehensive 400+ line setup guide for Codex CLI
- `OPENAI-INTEGRATION-PLAN.md` - Integration strategy document comparing Codex CLI to alternative approaches
- Codex CLI support deployed to all 7 test repositories
- All ArcKit commands now available with `/prompts:arckit.*` format for Codex CLI users

### Changed

- Updated `README.md` to list OpenAI Codex CLI as supported AI agent
- Updated `.codex/README.md` version to v0.2.2
- Added Codex CLI usage examples throughout documentation
- Supported AI agents increased from 4 to 5 (added Codex CLI)

### Documentation

- Updated version references throughout documentation

## [0.2.1] - 2025-10-19

### Added

- **Stakeholder Analysis Command**: `/arckit.stakeholders` for comprehensive stakeholder driver analysis
- `templates/stakeholder-drivers-template.md` (400+ lines) - Stakeholder analysis template with:
  - Power-Interest Grid for stakeholder identification
  - 7 types of drivers (STRATEGIC, OPERATIONAL, FINANCIAL, COMPLIANCE, PERSONAL, RISK, CUSTOMER)
  - Driver → Goal → Outcome traceability mapping
  - Conflict analysis and resolution framework
  - RACI matrix for governance
  - Engagement plan templates
- **Conflict Resolution Framework** in requirements workflow:
  - Systematic identification of conflicting requirements
  - Trade-off analysis tables
  - 4 resolution strategies (PRIORITIZE, COMPROMISE, PHASE, INNOVATE)
  - Stakeholder management documentation (who won/lost)
  - Decision authority tracking

### Changed

- **CRITICAL WORKFLOW CHANGE**: Stakeholder analysis now comes **BEFORE** requirements
  - Old workflow: Principles → Requirements → Design
  - New workflow: Principles → **Stakeholders** → Requirements → Design
- Enhanced `/arckit.requirements` command to:
  - Check for stakeholder analysis first (recommends `/arckit.stakeholders` if missing)
  - Trace requirements back to stakeholder goals
  - Identify requirement conflicts stemming from stakeholder conflicts
  - Document conflict resolutions with stakeholder impact
- Updated `templates/requirements-template.md` with:
  - "Requirement Conflicts & Resolutions" section
  - Stakeholder traceability references
  - 6 common conflict patterns with example resolutions

### Documentation

- Updated `README.md` workflow to show stakeholders before requirements
- Updated `.claude/COMMANDS.md` with stakeholder analysis step
- Updated all 7 test repositories with:
  - New `/arckit.stakeholders` command
  - Enhanced requirements template
  - Updated README files showing 17 total commands

## [0.2.0] - 2025-10-14

### Added

- **UK Government Compliance Support**: Comprehensive support for UK Government frameworks
- `/arckit.tcop` - Technology Code of Practice assessment (13 mandatory points)
- `/arckit.ai-playbook` - AI Playbook compliance assessment (10 principles + 6 ethical themes)
- `/arckit.atrs` - Algorithmic Transparency Recording Standard assessment
- `/arckit.mod-secure` - MOD Secure by Design review (JSP 440, IAMM)
- `templates/uk-gov-tcop-template.md` (718 lines) - TCoP assessment structure
- `templates/uk-gov-ai-playbook-template.md` (853 lines) - AI Playbook assessment structure
- `templates/uk-gov-atrs-template.md` - ATRS transparency documentation
- `templates/mod-secure-by-design-template.md` - MOD security review template

### Documentation (6,000+ lines added)

- `docs/principles.md` (527 lines) - Architecture Principles Guide
- `docs/requirements.md` (628 lines) - Requirements Guide
- `docs/procurement.md` (503 lines) - Vendor Procurement Guide
- `docs/design-review.md` (668 lines) - Design Review Guide
- `docs/traceability.md` (639 lines) - Traceability Guide
- `docs/uk-government-digital-marketplace.md` (684 lines) - Digital Marketplace Guide

### Changed

- Updated `README.md` with UK Government support section
- Added UK Government example workflows
- Updated supported commands from 7 to 14

## [0.1.0] - 2025-10-13

### Added

- Initial release of ArcKit
- `/arckit.principles` - Create architecture principles
- `/arckit.requirements` - Define comprehensive requirements
- `/arckit.wardley` - Create Wardley Maps for strategic planning
- `/arckit.diagram` - Generate architecture diagrams with Mermaid
- `/arckit.sow` - Generate Statement of Work for RFPs
- `/arckit.evaluate` - Create vendor evaluation frameworks
- `/arckit.hld-review` - Review High-Level Design
- `/arckit.dld-review` - Review Detailed Design
- `/arckit.secure` - UK Government Secure by Design review
- `/arckit.traceability` - Generate requirements traceability matrix
- `/arckit.analyze` - Analyze architecture complexity
- `/arckit.servicenow` - Export to ServiceNow CMDB

### Templates

- `templates/architecture-principles-template.md`
- `templates/requirements-template.md`
- `templates/wardley-map-template.md`
- `templates/architecture-diagram-template.md`
- `templates/sow-template.md`
- `templates/evaluation-criteria-template.md`
- `templates/vendor-scoring-template.md`
- `templates/hld-review-template.md`
- `templates/dld-review-template.md`
- `templates/ukgov-secure-by-design-template.md`
- `templates/traceability-matrix-template.md`

### CLI Tool

- `arckit init` command to bootstrap new projects
- Support for Claude Code, OpenAI Codex CLI, and Gemini CLI
- Bash and PowerShell script support

### Documentation

- Comprehensive README.md with examples
- Quick start guide
- Agent compatibility matrix

---

## Release Links

- [v1.3.0](https://github.com/tractorjuice/arc-kit/releases/tag/v1.3.0) - External Document Support & Dynamic Version Placeholders
- [v1.2.0](https://github.com/tractorjuice/arc-kit/releases/tag/v1.2.0) - Autonomous Agent System
- [v1.0.0](https://github.com/tractorjuice/arc-kit/releases/tag/v1.0.0) - Production Release - Enterprise Architecture Governance Toolkit
- [v0.3.1](https://github.com/tractorjuice/arc-kit/releases/tag/v0.3.1) - Data Modeling with ERD, GDPR Compliance, and Data Governance
- [v0.3.0](https://github.com/tractorjuice/arc-kit/releases/tag/v0.3.0) - Green Book & Orange Book Edition (SOBC + Risk Management)
- [v0.2.2](https://github.com/tractorjuice/arc-kit/releases/tag/v0.2.2) - OpenAI Codex CLI Support & Enhanced Stakeholder Analysis
- [v0.2.1](https://github.com/tractorjuice/arc-kit/releases/tag/v0.2.1) - Stakeholder Analysis & Conflict Resolution
- [v0.2.0](https://github.com/tractorjuice/arc-kit/releases/tag/v0.2.0) - UK Government Compliance Edition
- [v0.1.0](https://github.com/tractorjuice/arc-kit/releases/tag/v0.1.0) - Initial Release

---

## Version Numbering

ArcKit follows [Semantic Versioning](https://semver.org/):

- **MAJOR** version (X.0.0): Incompatible API changes or breaking workflow changes
- **MINOR** version (0.X.0): New features added in a backward-compatible manner
- **PATCH** version (0.0.X): Backward-compatible bug fixes and documentation updates

**Examples**:

- v0.1.0 → v0.2.0: Added UK Government support (new features)
- v0.2.0 → v0.2.1: Added stakeholder analysis (new feature)
- v0.2.1 → v0.2.2: Added Codex CLI support (new feature)
- v0.2.2 → v0.3.0: Added Green Book SOBC + Orange Book risk management (significant new features)
- v0.3.0 → v0.3.1: Added data modeling command (new feature)
- v0.x.x → v1.0.0: Production release with 40 commands, complete governance toolkit (major)
