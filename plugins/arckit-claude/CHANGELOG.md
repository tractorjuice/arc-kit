# Changelog — ArcKit Plugin

All notable changes to the ArcKit Claude Code plugin will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Releases before 6.16.0 are in the [changelog archive](https://github.com/tractorjuice/arc-kit/blob/main/docs/changelog/arckit-plugin-archive.md).

## [Unreleased]

### Added

- **`arckit-uk-homeoffice`, a new optional overlay.** Seven commands built from the Home Office's public Engineering Guidance and Standards: `/arckit-uk-homeoffice:uk-ho-principles` adopts its 19 engineering principles as the repository's principles, `/arckit-uk-homeoffice:uk-ho-segas` assesses a product against its standards requirement by requirement, `/arckit-uk-homeoffice:uk-ho-ai-engineering` assesses building with AI tools against its Use AI standard, `/arckit-uk-homeoffice:uk-ho-product-docs` reviews the minimal documentation set, `/arckit-uk-homeoffice:uk-ho-api` reviews each API against the two API standards, `/arckit-uk-homeoffice:uk-ho-reliability` assesses and plans reliability, and `/arckit-uk-homeoffice:uk-ho-test-strategy` writes the test strategy. Experimental, off by default, and not made or endorsed by the Home Office.
- **Core knows the overlay's six document types.** `HOSEGAS` (Engineering Standards Assessment), `HOAIENG` (AI-Assisted Engineering Assessment), `HODOCS` (Minimal Documentation Set Review), `HOAPI` (API Standards Review), `HOREL` (Service Reliability Assessment) and `HOTEST` (Test Strategy) are in the registry, so the file-name check accepts them and `/arckit:pages` lists them. None has a severity, so a UK project outside the Home Office isn't scored down for not having one. `uk-ho-principles` writes the existing `PRIN` type.
- **`arckit-uk-defra`, a new optional overlay.** Eight commands built from Defra's public AI digital toolkit and architecture guardrails: `/arckit-uk-defra:uk-defra-ai-triage` checks whether AI is right for an idea against the questions and criteria Defra's AI Capability and Enablement team uses, `/arckit-uk-defra:uk-defra-ai-delivery` assesses how a team uses AI tools to build a service, `/arckit-uk-defra:uk-defra-ai-guardrails` assesses a service against the eleven AI guardrails, `/arckit-uk-defra:uk-defra-ai-agents` checks the design of its AI agents, `/arckit-uk-defra:uk-defra-guardrails` assesses it against all of Defra's architecture guardrails, `/arckit-uk-defra:uk-defra-exception` and `/arckit-uk-defra:uk-defra-tda` draft an exception request and a Technical Design Authority submission in Defra's templates, and `/arckit-uk-defra:uk-defra-principles` adopts the DDTS doctrine and Defra's architecture principles as the repository's principles. Experimental, off by default, and not made or endorsed by Defra.
- **Core knows the overlay's seven document types.** `DEFAITRI` (AI Triage), `DEFAIDEL` (AI Delivery Assessment), `DEFAIGR` (AI Guardrails Assessment), `DEFAIAG` (AI Agent Design Assessment), `DEFGR` (Architecture Guardrails Assessment), `DEFEXC` (Guardrail Exception Request) and `DEFTDA` (TDA Submission) are in the registry, so the file-name check accepts them and `/arckit:pages` lists them. `DEFEXC` is numbered, one request per guardrail, in a new `exceptions/` folder, which the dashboard shows in its own section and the Codex and Gemini hooks also know. None has a severity, so a UK project outside Defra isn't scored down for not having one. `uk-defra-principles` writes the existing `PRIN` type.

### Fixed

- **ArcKit's hooks run in GitHub Copilot (#1197).** Copilot loads a Claude plugin's `hooks.json` when a repository's `.claude/settings.json` enables it, but it passes `args` only to its own `exec` key, so it ran every hook as bare `node`. Node read the hook's input as a script and failed, and Copilot denies a tool call when a preToolUse command hook fails, so it refused every call, even `git status`. Each of the 43 entries now also carries Copilot's `bash` and `powershell` fields, which take precedence over `command` there and name the same script through the `CLAUDE_PLUGIN_ROOT` environment variable Copilot sets for plugin hooks. Claude Code ignores them and still runs `command` and `args`. `tests/plugin/hooks-copilot-shell.test.mjs` holds the fields to `args` and starts a hook through the bash form from a plugin folder whose path has a space in it.
- **Rule 3 (UNRESOLVED-COND) fixes five of the misreads listed in #1183.** In `graph-inject.mjs`, any CommonMark thematic break (`***`, `___`, `* * *`) ends the conditions section, and a review's Windows line endings are read. In `graph-utils.mjs`, `extractReviewVerdict` reads Windows line endings and a whitespace-only line before a Final Decision's verdict, drops struck-through text, and reads "Not approved yet" as PENDING; `scanVendors` reads the verdicts of `ARC-*-HLDR-*` and `ARC-*-DLDR-*` reviews in `vendors/<vendor>/` as well as in `reviews/`, so `/arckit:analyze` shows them. Four code reviews of a fuller fix each found 10 to 13 new misreads, all in rules that read free-text wording (bold-line conditions, struck items, status words, advice labels, wording columns, re-review labels, Document Control, the review in force), and four more found a heading with no space after the hashes (item 15) ending the section at a note such as `##99.9 uptime`, so items 1, 2, 4, 5, 6, 10, 11, 12, 14 and 15, and the rest of item 9, move to #1222.
- **Review Record 1 replaces free-text condition inference (#1222).** HLD/DLD templates and commands record one Review Verdict and a conditions table with exact Kind and Status values. `review-record.mjs` validates fields, tables, IDs, selected verdicts and evidence presence; health reports open blocking rows or requests a manual check for unfilled and conflicting records, MET with placeholder evidence (a dash, TBD, N/A, Not applicable, None, No, an ellipsis, or a value starting Not yet, No evidence, In progress, Outstanding, pending or awaiting, also emphasised or bracketed) and content after a thematic break in the conditions section. A review with no Review Record line is read with the older verdict reader (`extractReviewVerdict`): REJECTED, PENDING, NEEDS RE-REVIEW and an APPROVED with no blocking conditions listed give no finding (the conditions are found by the reader this check used before, moved unchanged from `graph-inject.mjs` to `legacy-review.mjs`, so advice groups and ADVISORY-nn items don't count), and APPROVED WITH CONDITIONS, APPROVED with conditions listed or no readable verdict gives a manual check. Repeated verdicts are compared only in 1.1, the Recommendation and the Final Decision. A PENDING newest version reports the open conditions of the last version before it that isn't PENDING, checked as the newest would be (a DLD review's verification included), or a manual check when two files hold that version; a retired copy of the newest version can't hide a live one; `extractReviewVerdict` falls back to the older reader when a record is missing or invalid, so `/arckit:analyze` still shows older reviews' `**Review Verdict**:` lines. The two review templates and `/arckit:dld-review` now say that each record section (1.2 or 1.4, and 2.4) holds only its field line and table, and where other notes go: a live eval run wrote HLD advisory and new-architecture notes into a DLD review's section 2.4, which health could not read, and the `dld-review-checks-hld-conditions` eval gains a grader for it. HLD verification is tied to the exact review/version and folder, and an unfinished replacement names earlier obligations even when already SUPERSEDED. A DLD review's MET closes an HLD condition only when the DLD review is APPROVED or APPROVED WITH CONDITIONS (its NOT MET, OPEN or CONTRADICTED keeps one open whatever its verdict), and a PENDING DLD re-review defers to the last version before it that isn't. Problems with a DLD review's verification are kept apart from its own record (`verificationErrors`): they no longer send a rejected DLD review for a manual check, hide an approved one's own open conditions, or void a valid verification because the DLD review's own table has a fault; a manual check now lists the review's own open conditions. A bracketed ArcKit document ID or citation marker (`[ARC-001-ADR-005]`, `[ARC-001-DLD-v1.0]`, `[ARC-001-SECD-MOD-v1.0]`, `[PP-C3]`) counts as evidence, with hyphenated type codes taken from `config/doc-types.mjs`, and any other bracketed text (`[TO-DO]`, `[YYYY-MM-DD]`, `[ARC-001-ADR-XXX]`) is a placeholder. A DLD re-review that can't be read yet, such as an unfilled template or a PENDING draft whose Final Decision is unfilled, defers like a PENDING one, past any further unfinished or PENDING versions, to the last version before it that is neither, so the earlier version's NOT MET still keeps an HLD condition open, though once an unfinished version was passed its MET can't close one. A finished review written before Review Record 1, or a version held in two files, ends that step back, as before. While any check of an HLD review can't be read, no DLD review's MET closes its conditions, so its manual check lists every one still open, and an HLD review it names gets a manual check, and Document Control ends at the next heading once its fields have started, so an older review's `- **Status**: REJECTED` under `### 1.1` is read again. Codex carries the same reader; the converter supplies the remaining targets. Custom templates retain precedence.
- **`extractPrinciples` reads prefixed principle IDs.** The principles table that `graph-inject.mjs` adds before `/arckit:principles-compliance` and the design reviews matched only `### N. Title`, so `### ORG-1. Title` and `### DDTS-01: Title` headings were skipped, and a principles document holding only those produced no table. It now also reads an ID such as `ORG-1`, `DDTS-01` or `GR-PRIN-01` followed by a full stop or colon.
- **Commands name each document with its folder.** `datascout` (command and agent), `framework`, `story`, `gcloud-clarify` and `health` named research, procurement documents and ADRs without `research/`, `procurement/` or `decisions/`; `health`'s STALE-EXT instructions listed five subfolders. TOGAF's `architecture-repository` used unnumbered ADR and DIAG patterns that match nothing, `uk-nhs-dtac` read design reviews from the project root, and eight `au-*` commands named diagrams without `diagrams/`. `tests/plugin/test_subfolder_document_paths.py` checks every plugin's commands, agents and references against `SUBDIR_MAP` and `MULTI_INSTANCE_TYPES`.
- **The project scan takes its folders from `SUBDIR_MAP` (#1208).** `scanProjectDir` read a hand-written list of six subfolders and missed `procurement/`, `agent-security/`, `exceptions/`, `audits/`, `changes/` and `framework/`. `graph-utils.mjs` now exports `ARTIFACT_SUBDIRS` (the original six first, in their old order, then the rest of `SUBDIR_MAP`) and `projectArtifactDirs()`, which adds each vendor's folder; `arckit-session.mjs` uses it for the new-external-files notice instead of its own five-folder list. A framework overview (`FWRK`, now scanned in `framework/`) lists every document by ID, so its references are not recorded as edges (`INDEX_TYPES`); as edges they hid every orphan.
- **`scanAllArtifacts` keeps `000-global` under a project filter unless `excludeGlobal` is set (#1207)**, so `/arckit:navigator NNN` no longer reports the global principles as missing.
- **The Codex `extractPrinciples` reads prefixed IDs.** The hand-maintained `extensions/arckit-codex/hooks/hook-utils.mjs` kept the old pattern; `tests/plugin/project-scan-folders.test.mjs` now holds it and the Codex `graph-utils.mjs` to the plugin's.
- **Same-name documents are both scanned (#1174).** `scanProjectDir` keyed nodes by file name, so `vendors/acme/ARC-001-HLDR-v1.0.md` and `vendors/beta/ARC-001-HLDR-v1.0.md` collapsed into one. The first read keeps the bare ID (output for a repository without a clash is unchanged); a later one is keyed by its path under `projects/`. Readers that build an ID or file name from a key take its last segment: search records, `shortDocId`, the graph report and navigator edge sets, `graph-rollups.mjs`'s `shortIdOf` and project edges, and the pages template's edge matching, in the plugin and the Codex copies.
- **The pages publish guard keeps edges.** `dropGitIgnored` kept an edge only if `nodes[e.to]` existed, but an edge's target is a short ID that is never a node key, so any gitignored path removed every edge. It now drops an edge whose source was removed or whose target names only removed documents (same change in the Codex copy). It drops the removed documents' edges and index entries first, then gives a path-keyed document its bare ID back when the document that held it was removed, so the published keys don't reveal an ignored document of the same name. Per-project edge counts (graph report, navigator, rollups) now match an edge's source node's project rather than its ID, since two project folders can share a number.
- **Codex skills fall back to the plugin's own files (#1090).** The `codex_skills` target writes `${CLAUDE_PLUGIN_ROOT}` as `.arckit`, the `arckit init --ai codex` layout, but the same skills ship in the Codex plugin, where a plugin-only workspace has no `.arckit/`. `converter.py` now adds `CODEX_PLUGIN_FILES_NOTE` to every Codex skill that names `.arckit/templates/`, `references/`, `scripts/`, `schemas/`, `config/`, `data/`, `skills/` or `hooks/` (203 of 213): use the project's copy, otherwise the plugin's, resolved against the folder two levels above the skill's `SKILL.md`, which Codex's skill instructions (codex-cli 0.175.0) name as the base for a skill's relative paths. `tests/codex/test_codex_extension.py` checks every such skill carries it, that all 1,420 named files exist at the plugin root, and that every `.arckit/` path a skill names is sorted into ArcKit's files or the project's.

### Changed

- **Commands no longer cite a fixed 32K output limit (#1214).** Nine core commands, two agents and eleven overlay commands said writing with the Write tool avoids "the 32K output limit", and over twenty other places said it avoids "token limits". Neither is right: the limit depends on the model (`CLAUDE_CODE_MAX_OUTPUT_TOKENS`), and a Write call's content counts toward it like any other output. Each now gives the real reason: the document is in the file, so printing it in the reply as well doubles the output. The instruction itself is unchanged: write the document once and reply with a summary. `CLAUDE.md`, `docs/ENFORCEMENT.md`, the platform-design guide and the converter's two rewrite rules say the same, and the converter's rule for the old 32K sentence is gone, since no command carries it.

## [6.26.3] — 2026-12-07

### Changed

- **The `/arckit:pages` guide explains the Document Map.** It had no word on it. A new section says what a line means (one document mentions another by its document ID), what pointing at a document shows, what the Category and Timeline layouts and the Project filter do, what each border colour means, and why a global document such as the principles can show as an orphan.

### Security

- **The `/arckit:pages` site opens only the repository's own documents** (GHSA-6pph-5c7w-5p58). The site opens the file named after the `#` in its address, and nothing checked that the path was one of the repository's documents. A crafted link such as `#../../../other-owner/other-repo/main/fake.md` made it fetch Markdown from any public GitHub repository and show it under the site's address, as if it were one of the project's documents. A path ending `.html` could show a page from another GitHub Pages site of the same owner in a frame. Scripts in fetched Markdown never ran, and nothing private could be read.
  - The site now opens only files in the `projects`, `docs` and `.arckit/guides-custom` folders, by a path that never steps up a folder, however many times it is percent-decoded. Anything else shows "Document not available", without sending a request. A link from a document to a file outside those folders, such as the repository's `README.md`, now shows the same message.
  - A site published from the `docs` folder alone, as GitHub Pages usually is, no longer looks for a file one folder up first. On a host that keeps an owner's sites side by side, such as `<owner>.github.io`, that address is another of the owner's sites. The site fetches Markdown and images straight from the repository's raw files instead. An HTML page, such as a presentation, shows a notice there instead of a frame. Raw files are served as text, so such a site could never show one.
  - Role guide links no longer encode their slashes; links written the old way still open, on any host.
  - Each site's `docs/index.html` is a copy of the template, so **run `/arckit:pages` again after updating** to fix an existing site.

## [6.26.2] — 2026-12-05

### Changed

- **ArcKit has a security policy.** Every ArcKit repository now has a `SECURITY.md`: report a vulnerability privately through GitHub's form on arc-kit, <https://github.com/tractorjuice/arc-kit/security/advisories/new>, never in a public issue. The policy covers the plugins and extensions published from arc-kit, and each release copies it into every published repository, so it can't be lost when a repository is rebuilt. Fixes go into the latest release only.

### Fixed

- **`/arckit:health` reports review conditions that haven't been met** (#1172). The unresolved-conditions check never reported anything. It looked for each condition in the review it came from, which always contains it. It also took every review for a conditional approval, because the review's Recommendation checklist names that verdict, and it found no conditions under the "Conditions for Approval" heading the review commands write. It now reads the verdict from the review's Status line and takes the conditions from that section, leaving out advisories. Only a status cell can resolve a condition, such as a Status column that starts "Resolved" or "✅ MET", so "Isn't met" and "To be addressed at DLD review" don't count. That cell can be in the condition's own row, in another table in the conditions section, or in a table under a heading that tracks this review's conditions, such as "Condition Tracking". An issues table that reuses the condition IDs, or a table about a previous version's conditions ("Verification of v1.0 Conditions"), closes nothing. For an HLD review, the DLD review's new HLD Condition Verification table (section 2.4) decides: `/arckit:dld-review` now records each HLD condition there as met, not met or contradicted, and names the HLD review it checked, so a check of an earlier version doesn't close a re-review's conditions. A column that says what has to happen, such as "Required Resolution", a deadline such as "Resolved by end of Q1", an answer of no ("Resolved: No") and a partial result aren't read as met, and nor is a cell that says later on that the condition is still open, to be confirmed, incomplete or reopened. Where a condition's rows disagree, it stays open. A ticked verdict is read whether its options are split by `|` or not, a verdict line is read in a bullet or a blockquote too, and a verdict is the one its line leads with. "Conditional on" and "conditions apply" mark a conditional approval, and "Not yet approved" is pending. Terms shaped like IDs, such as AES-256, aren't taken for condition IDs. Complete, passed and ✓ count as met, and "by" is a deadline only before a date. Accepted, approved and confirmed count only after a tick or beside a word such as met, because on their own they usually mean the condition was agreed. A conditional approval whose conditions can't be found is reported for a check by hand. A review marked approved, or whose verdict can't be read, is checked too when its conditions section still lists blocking conditions, so a conditional approval worded in an unusual way isn't missed. `/arckit:analyze`'s vendor list reads the verdict of each review in a vendor's `reviews/` folder the same way: it showed every templated review there as approved with conditions. Wording elsewhere, such as the Final Decision's "must be resolved by", closes nothing. Only a review's newest version is checked, and its versions beside the design and in its `reviews/` folder count as one review. A requirement ID that leads a condition, such as `DR-01`, is that condition's ID. The Codex extension's health check is fixed the same way.
- **`/arckit:health` no longer flags retired documents** (#1168). A document is retired when the first word of its Document Control status is `SUPERSEDED` or `ARCHIVED`, or, for an ADR, `Rejected` or `Deprecated`, so `Superseded by ARC-001-ADR-005` counts and `Accepted (replaces the deprecated ADR-000)` doesn't. When a document's newest version is retired, every older version is too, so recording a rejection as a new ADR version retires the proposal before it. Before this, only the overdue-review check skipped any retired documents. An archived research paper was reported as stale 180 days after it was archived, a series whose newest version was archived was reported for version drift, and a superseded requirements document's dropped IDs were reported as orphaned. Clearing them meant re-dating the retired document. Now no check reports a retired document, a rejected ADR or superseded review no longer counts as covering a requirement, and the session-start monitor's overdue-review notice follows the same rule. The Codex extension's health check is fixed the same way.
- **Version drift is judged per document.** It grouped every document of one type, so `ARC-001-ADR-001` and `ARC-001-ADR-002` counted as two versions of one document, and it ordered versions as decimals, so v1.9 counted as newer than v1.10. Two vendors' reviews with the same name counted as one document too. It now groups the versions of each document in its folder, orders them part by part, and counts only the versions in use: marking the older versions `SUPERSEDED` clears the finding.
- **A document's status is read from Document Control.** The health and graph checks took the last `Status` row in the file, so a later table with its own status, such as a data contract's ODCS status, replaced it. They now read the first, as the session-start monitor already did, and an empty status is read as empty rather than as the next cell.
- **An accepted ADR is no longer reported as forgotten because its status mentions its past.** `Accepted (was Proposed until review)` was read as Proposed. The first word now decides, as it does for retirement, and a status such as `DRAFT (awaiting sign-off)` now counts as a draft.

## [6.26.1] — 2026-12-01

### Changed

- **ArcKit's write checks block in the form Claude Code now asks for.** The six checks that run before a write (file names, protected files, secrets in a file, vendor scores, Wardley Maps and backlog totals) now block with `hookSpecificOutput.permissionDecision: "deny"`. Claude Code has deprecated the top-level `decision: "block"` they used before. What they check, and the reasons they give, are unchanged. The prompt check keeps `decision: "block"`, which is still current for prompts. `ENFORCEMENT.md` also now says that the supplier-document gate doesn't see a shell command a skill runs as it loads; ArcKit's own skills have none.

### Fixed

- **Migrating old file names puts G-Cloud and DOS documents where ArcKit expects them.** `migrate-filenames.sh` moved G-Cloud and DOS files out of `procurement/` to the project root, where ArcKit's file-name check blocks them. They now go to `procurement/`. It also no longer renames a correctly numbered document in a folder that holds several types (an AWS research document became `RSCH`), still numbers an old `ARC-…-v1.0` name that lacks a sequence number, and numbers migrated files after the highest number already in the folder, so `--force` can't overwrite an existing document. A dry run now shows the same numbers a real run gives.
- **Commands find design reviews where `/arckit:hld-review` and `/arckit:dld-review` write them.** The reviews go in `vendors/<vendor>/`; `/arckit:conformance`, `/arckit:service-assessment`, `/arckit:story` and `/arckit-arc42:arc42-debt` looked only in a `reviews/` folder. They now look in both.
- **Re-running a research command gives the next numbered report.** `/arckit:research`, `datascout`, `gov-reuse`, `grants`, `gov-landscape`, `gov-code-search` and the three cloud-research commands could produce an ID such as `GLND-002-v1.1`. Each run now writes the next report at `v1.0`, as `/arckit:tenders` already did, in Claude Code and in the other assistants ArcKit supports.
- **Antigravity: research subagents can write their reports.** Antigravity gives an agent that lists no tools only a small read-only set, and ArcKit's twelve research subagents listed none. In a live run on 30 November 2026, `/arckit-gov-code-search` handed over and searched, but its subagent couldn't write the report or open a repository page, so it passed a draft back instead. Each subagent now lists the Antigravity tools that match its Claude Code tools: reading, writing, running commands, editing where the Claude Code agent edits, and for those that fetch pages, `search_web` and `read_url_content`. Each name was checked one at a time against the CLI's tool registry, because one name Antigravity doesn't know stops the subagent from starting. The IDE's names for the same tools were accepted too, but aren't listed until they've been tried beside the CLI's.
- **Project context reaches Claude in large repositories.** Claude Code passes Claude only a file path and the first 2,000 characters of any hook context over 10,000 characters. ArcKit's project inventory went over that in larger repositories, so after `/compact` it was effectively lost, and `/arckit:search`, `impact`, `analyze`, `traceability` and `health` handed their commands up to 300,000 characters of which Claude saw 2,000. These hooks now stay under 9,500 characters: they keep the most useful part first (every project's counts and the most recently changed projects' files, the best search matches, the documents an impact query reaches, HIGH health findings) and end with a line saying what was left out and how to get it. Small repositories see no change. On macOS the context after `/compact`, a subagent's context and the Kimi adapter's output could also be cut off at 8 KB, because the hook exited before its output was written; that is fixed.

### Documentation

- **The command guides match what the commands do.** A documentation audit on 25 November 2026 corrected the guides that ship with the plugin: the research guides say a re-run writes the next numbered report, design reviews are found in `vendors/<vendor>/`, and the security hooks guide describes the Node hooks that run today.

## [6.26.0] — 2026-11-24

### Added

- **Core knows the food safety overlay's four new document types.** `FOODALG` (Allergen Information), `FOODCS` (Cleaning Schedule), `FOODSUP` (Suppliers and Contacts) and `FOODREC` (Diary and Record Sheets) are in the registry, so the file-name check accepts them and `/arckit:pages` lists them with the overlay's guides. Only the overlay's own commands set their status, so `/arckit:health` and the session-start notice leave their drafts out, as they do the overlay's other eight; an overdue review is still reported. `/arckit:arckit-build` lists the `uk-food-sfbb` recipe with its twelve targets. The overlay's four new commands, `/arckit-uk-food:uk-food-allergens`, `/arckit-uk-food:uk-food-cleaning-schedule`, `/arckit-uk-food:uk-food-suppliers` and `/arckit-uk-food:uk-food-record-sheets`, need this release of core.

## [6.25.0] — 2026-11-22

No change to the Claude Code plugin. This release adds an experimental plugin for Google Antigravity and fixes a file path in the Mistral Vibe extension; see the [main changelog](https://github.com/tractorjuice/arc-kit/blob/main/CHANGELOG.md).

## [6.24.0] — 2026-11-20

### Changed

- **The update notice says how to turn automatic updates on.** When a newer ArcKit is out, the session-start notice used to say only that auto-update was off. It now says where the switch is (`/plugin`, the Marketplaces tab, `arckit-claude`, auto-update on), that Claude Code then fetches each release in the background and loads it on your next launch, and still gives the command to update now and the way to pin a release.
- **A command that has to ask which project or document you meant shows the choices.** `/arckit:research`, `/arckit:datascout`, `/arckit:grants`, `/arckit:gov-reuse`, `/arckit:tenders`, `/arckit:competitors`, `/arckit:aws-research`, `/arckit:azure-research`, `/arckit:gcp-research`, `/arckit:analyze`, `/arckit:trello`, `/arckit:navigator` and `/arckit:impact` asked in plain text when a name matched more than one. Each now lists the candidates and puts the question with the question selector, with none marked as recommended. With no answer the command stops; it never picks the most recent, and `/arckit:build` does not pick the first. `references/interview-pattern.md` has a new section for a choice only the user can make.

## [6.23.0] — 2026-11-19

### Added

- **`arckit-uk-food`, a new optional overlay.** It helps a small catering business in England or Wales build its food safety documents from the Food Standards Agency's *Safer food, better business for caterers* pack, with five commands from `/arckit-uk-food:uk-food-profile` to `/arckit-uk-food:uk-food-sign-off`. Core now knows the overlay's eight document types (`FOODPROF`, `FOODXC`, `FOODCLN`, `FOODCHL`, `FOODCOOK`, `FOODMGT`, `FOODOWN` and `FOODCMP`), so the file-name check accepts them, `/arckit:pages` lists them with the overlay's guides, and `/arckit:arckit-build` lists the overlay's `uk-food-sfbb` recipe. The overlay is experimental and off by default.

### Changed

- **A build recipe can say how short a document may be.** `/arckit:build` failed any document of 100 lines or fewer, and a recipe could not change that. A recipe target can now set `min_lines`, the fewest lines its document may have; a target without it still needs more than 100, as before, so no existing recipe builds differently. The food overlay's `uk-food-sfbb` recipe sets one for each of its documents, so it now builds the business's own methods with the others.
- **ArcKit no longer tells you to promote a draft that only its own command can change.** `/arckit:health`'s long-running draft finding told you to promote such a draft to review or approval, and the session-start notice listed it as stale. A document type can now name, in the registry, the command that sets its status (`statusSetBy`), and a draft of such a type is left out of both. The food overlay's eight document types are the first: only its sign-off command changes their status, and its completion record always stays a draft. An overdue review is still reported for every type.

### Fixed

- **Gemini CLI: a command that runs a bundled script by a quoted path finds the script.** The Gemini extension names its own folder `~/.gemini/extensions/arckit`, and a shell does not expand `~` inside quotes, so a command that quotes a script's path could not run it: the food and legacy IT overlays' commands, `/arckit:tenders`, `/arckit:competitors` and the Netherlands GEMMA and NORA commands. Such a path now starts `$HOME`. Gemini replaces `${extensionPath}` only in its manifest and hooks, not in a command's text, so the path is written out. No other extension changes.

## [6.22.1] — 2026-11-17

### Changed

- **A build can run without progress summaries.** While a build's workers run, Claude Code makes extra requests to write a one-line summary of each. The build guide now says how to turn them off (`CLAUDE_CODE_DISABLE_AGENT_PROGRESS_SUMMARIES=1`, from Claude Code v2.1.318) and what you lose.
- **ArcKit now needs Claude Code v2.1.319 or later.** That release closes three ways a command could get past a permission check or the sandbox, and it runs ArcKit's after-write steps on an artefact written just as you send a new message, which earlier versions skipped. Run `claude update`. Below it ArcKit still runs and warns at session start.

### Fixed

- **Section links in a published documentation site no longer show "Document not found".** A link to a heading inside a document, such as a contents list written in the document's own Markdown, was treated as the name of a file to open. It now scrolls to the heading, and a link to another document can name one of its sections. Run `/arckit:pages` again to pick up the fix on an existing site.
- **The research handoff check no longer repeats a reader's own words in its errors.** If a reader's reply failed the check, the error could carry text a web page had planted into the main session. Errors now name positions in the schema only.
- **A report that no hook checked is validated before it is used.** If a reader is not run in the foreground, or the check does not run, the research commands, `/arckit:evaluate` and `/arckit:score` run the validator on its report themselves and use only its output.

## [6.22.0] — 2026-11-12

### Changed

- **`/arckit:research` now reports evidence and makes no decisions.** It used to score each option, rank the options and give a build-or-buy verdict for each category. It now reports what each option offers, lacks and costs, with sources, and the market evidence for each capability: how many products cover it, from how many vendors, and whether a utility, GOV.UK platform or open-source project does. `/arckit:wardley` decides how to source each capability, `/arckit:sobc` appraises value for money, and `/arckit:evaluate` and `/arckit:score` score suppliers. `/arckit:sobc` now reads the research report's costs and the Wardley map's sourcing.

### Added

- **`/arckit:research` now reads prices from G-Cloud pricing documents.** Suppliers publish their G-Cloud prices in a PDF linked from the listing, which web fetch can't read, so those options had no price in the report or for the business case. For the leading options in each category, ArcKit now downloads that PDF from the Digital Marketplace and reads the prices from it. Claude Code only.

### Fixed

- **`/arckit:research` now measures each option against the category it was found in.** It used to measure every product against the whole project's capability list, so a good dashboard tool looked weak for not being a forms tool. A product that does more than the category asks no longer looks worse for it.

## [6.21.0] — 2026-11-09

### Added

- **`/arckit:hld-review` gets a second look from three readers who weren't in the session.** Before it writes the review, three fresh reviewers read the design, one each for comprehension, principles and requirements. They see only the design, the principles and the requirements, none of the review's draft findings or verdict, so a gap the review has already explained to itself still gets caught. The comprehension reader explains the design back in plain words, and where that differs from what the supplier meant, the design is unclear. A new section 11.5 gives every finding an outcome: added, already raised, or not accepted with a reason. If a blocking finding is added, the verdict is checked again.
- **`/arckit:dld-review` gets the same fresh-eyes review.** One reader explains the design back, one reads it as the engineer who'll build it and lists every decision it leaves to the builder, and one checks it against the approved HLD and its review's conditions. Section 10.5 settles every finding.
- **Vendor scores get a second, independent score.** After `/arckit:score` or `/arckit:evaluate` scores a supplier, an independent scorer scores the same claims against the same criteria. It never sees the first scores, the vendor's name or the conversation, and it can't open any file. `scores.json` keeps both scores, the evaluation gets a Moderation section, and `compare` and `audit` show how many criteria were moderated.
- **A neutral moderator settles any difference between the two scores.** It sees both scores and their reasons as Evaluator A and Evaluator B, with nothing to say which is the command's, and decides the final score with a reason. Its decision is recorded unchanged: the command can tell you it disagrees but can't change it. Both first scores are kept.

## [6.20.0] — 2026-11-07

### Added

- **`arckit-arc42`, a new optional overlay** (#1053, #1062, from @chrismckelt). `/arckit:arc42` writes an arc42 architecture description from the artefacts you already have, with four more commands for the sections core doesn't cover and a handover to Spec Kit.
- **NORA and GEMMA for the Netherlands overlay** (#952, from @trednets). `/arckit-nl:nl-nora` assesses a Dutch government service against the NORA principles, and `/arckit-nl:nl-gemma` maps a gemeente's application landscape onto GEMMA.
- **`/arckit:traceability` reads delivery evidence from Spec Kit** (#1062, from @chrismckelt). It reads the `[ArcKit <ID>]` tags in a `specs/` folder and adds a Delivery Trace showing what's been delivered against each requirement.
- **`/arckit:health` flags out-of-date generated views (`STALE-VIEW`)** (#1062, from @chrismckelt), when a source they cite has moved on.

### Changed

- **`/arckit:build` reads existing evidence instead of discarding it, and rebuilt artefacts keep their IDs** (#1062, from @chrismckelt). An optional target that's off by default is now used if the project already has its artefact, rather than being dropped from what depends on it.
- **Checks on ArcKit artefacts stop the write when they can't run.** A check that hung, crashed or couldn't start used to let the write through, so it gave no protection at that moment. Now writing an `ARC-*` file, `scores.json` or a Wardley map, or reading a supplier's bid, stops and the error says why. **ArcKit needs Claude Code v2.1.295 or later**, and those files need Node on your `PATH`. Work in other repos is unaffected, and checks on other paths, prompts and shell commands still carry on if they fail, because stopping those could leave a session unable to diagnose the problem.
- **Checks work when the plugin folder is a symlink, and when a session starts in a subfolder.** Through a symlink, five hooks did nothing and reported success. From a subfolder, the checks on `ARC-*` filenames, `scores.json`, Wardley maps and backlogs didn't run.
- **`/arckit:evaluate` and `/arckit:score` won't start if they can't keep bids out of the session,** and a reader's reply is held back if the check on it breaks.
- **`/arckit:evaluate` and `/arckit:score` no longer read a bid in the context that scores it.** A read-only reader opens one supplier's documents and returns short claims against each criterion, and scoring uses only those claims, so text planted in a bid can't reach the scoring context. A hook denies the command's own `Read`, `Grep` and `Bash` on supplier documents while it runs, and `/arckit:hld-review` is unaffected. Each vendor's claims are saved so a score can be traced to its source. A criterion with no claim scores 0, and `/arckit:score compare` won't recommend a vendor with a failed mandatory qualification. If any document can't be read, the vendor stays unscored and you're told why, so **export Word documents to PDF first**. Integrity findings now hold a type, file and location, with no quote. **Evaluations move to `projects/<id>/vendors/_evaluations/<vendor>/`**, because a bid pack could otherwise use ArcKit's filenames. Before re-scoring a vendor evaluated with an earlier release, move its `evaluation.md` and `notes.md` there: scoring stops for a vendor whose folder still holds them. Scoring is still a judgement on what a supplier claims, so a bid that misleads the reader can still move a score. Other runtimes have no subagents and keep reading bids in one context (#873).
- **`/arckit:evaluate` and `/arckit:score` keep a record of integrity findings.** Each vendor's `evaluation.md` and the comparison document now have an Integrity Findings section, and `scores.json` records each finding's type, file and location, with no supplier text. `/arckit:score compare` and `audit` show the findings, and a finding against the top-scoring vendor is named in the recommendation.
- **`/arckit:hld-review` and `/arckit:dld-review` treat supplier designs as evidence.** A design is written by a party that gains from approval, so text in it aimed at the reviewer is not followed. Each instance is now listed in a new Integrity Findings section of the review, which states None found when there are none.
- **`/arckit:gcloud-search` and `/arckit:gcloud-clarify` treat supplier pages as evidence.** A service page is written by a party that gains from being shortlisted, and `gcloud-search` scores it in the same context that reads it. Text on a page aimed at the reader is no longer followed, and each instance is listed under a new Integrity Findings section. `gcloud-clarify` carries those findings into each service's risk assessment.

### Fixed

- **`/arckit:evaluate` sets its criteria before it reads any bid.** It used to read every proposal in `vendors/` before working out what it had been asked to do, so a new framework's scoring criteria were written with bids in context. It now reads a proposal only when scoring that vendor, after the framework exists, and a comparison works from the saved evaluations.

## [6.19.0] — 2026-11-02

### Added

- **`arckit-uk-legacy`, a new optional overlay** (#1050, from @chrisns). `/arckit-uk-legacy:uk-legacy-assessment` classifies existing systems against the UK's *Updated Definition of Legacy IT*, calculates the separate published risk score, and links each finding to a remediation action. It is experimental and off by default.

### Fixed

- **`/arckit:pages` sites no longer run HTML from documents or filenames** (#875, from @johnfelipe). Rendered Markdown is sanitised, every title and path is escaped, and Mermaid diagrams run in strict mode.
- **`/arckit:pages` leaves out gitignored files inside a published project** (#1026, from @johnfelipe), not only gitignored project folders.
- **The `/arckit:pages` dashboard shows change, audit, framework and procurement documents** (#1035).
- **`/arckit:import-okf` shows imported HTML as text** (#1021, from @johnfelipe), so a tag in a bundle can't run on your `/arckit:pages` site.
- **The protected-file guard checks the file a write actually lands in** (#1025, from @johnfelipe). It follows symlinks, protects every `.env.*` file except the example, sample and template placeholders, and also checks `NotebookEdit`.
- **The filename hook no longer creates folders, and acts only inside your project** (#1019, from @johnfelipe).
- **A research reader's reply that fails the handoff check is withheld** (#1020, from @johnfelipe), so text copied from a vendor page can't reach the conversation that holds Write and Bash.
- **`/arckit:health` won't write through a symbolic link** (#1022, from @johnfelipe).
- **Session history and new external file names reach Claude as fenced data** (#1023, from @johnfelipe), so a commit subject can't pose as an instruction.

## [6.18.3] — 2026-10-26

### Changed

- **Guides open with the answer.** The TCoP, ATRS and Secure by Design guides and 26 command guides now start with what the standard or document is and who needs it, then the command, with their facts checked at source. Two new guides cover the AWS documentation and Microsoft Learn MCP servers.

### Fixed

- **Re-running a command no longer overwrites your earlier document** (#946). Commands that write one document per project now write the next version beside the earlier one, 1.1 for a refresh or 2.0 when the scope changes, and leave the earlier file as it was.
- **Commands read the documents they name.** Prompts that named document codes ArcKit never writes, such as AWSR, AZUR and DM, now use the registered codes, so commands no longer miss the AWS or Azure research, the data model or the JSP 936 assessment. Cloud research reads the vendor HLD, and nine commands now read Google Cloud research alongside AWS and Azure.
- **Bulk builds write requirements after the stakeholder analysis**, which requirements read.
- **ArcKit's helper scripts work on a Mac**, with its older bash and its own `sed` and `date`.
- **Google Cloud research reads documentation pages again.** Google replaced its page-fetching tools in March 2026.
- **Traceability and analysis see each requirement's real priority.** Every requirement used to read as SHOULD. Security requirements are now `NFR-SEC` everywhere.
- **Documents for assurance boards match their sources:** JSP 936, DPIA, business case, risk, Service Standard, TCoP, FinOps, stakeholder and MOD Secure by Design documents.
- **DOS7 buying runs on the Contract Award Service**, and DOS and G-Cloud award notices go on Find a Tender.
- **G-Cloud 15, a valid ODCS export, a working DFD render command and current names** in `/arckit:gcloud-search`, `/arckit:data-mesh-contract`, `/arckit:dfd` and ten other commands.
- **The secret scanner checks your own docs, READMEs and changelogs** (#881, from @johnfelipe). It skipped any path containing `docs/` or ending in `README.md` or `CHANGELOG.md`.
- **File and folder names can't pose as instructions** (#877, from @johnfelipe). A name with a line break could add a line of its own to what the hooks tell Claude.

## [6.18.2] — 2026-10-12

### Removed

- **The status band above the prompt is gone.** It was a Claude Code mod, and the Claude plugin directory holds any plugin that includes one for a reviewer. `/arckit:health` still reports stale drafts and overdue reviews, and the stale-artefact notice at session start still lists them. Nothing ArcKit checks or blocks has changed. If you set `ARCKIT_NO_STATUS_BAND`, you can remove it.

## [6.18.1] — 2026-10-12

### Changed

- **This changelog now lists only recent releases.** At 321 KB it was too large for the Claude plugin directory's validator to read. Releases before 6.13.0 are in the [changelog archive](https://github.com/tractorjuice/arc-kit/blob/main/docs/changelog/arckit-plugin-archive.md), word for word, and each minor series moves there as it ages out.
- **This plugin ships 469 files instead of 587**, under the Claude plugin directory's 512-file limit. Overlay guides now ship with their overlay, and `/arckit:pages` adds them to your site when that overlay is installed. The Self-Harness modules, the status band's engine test, a lint config and `check-prerequisites.sh` no longer ship; nothing an installed plugin runs used them.

### Fixed

- **Templates you customise are now used.** `/arckit:customize` saves templates to `.arckit/templates-custom/`, but 72 commands and three writer agents only looked in `.arckit/templates/`, so a customised template was ignored and the default was used instead. They now check `.arckit/templates-custom/`, then `.arckit/templates/`, then the plugin's default. Contributed by @trednets (#930).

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

- **`/arckit:pages`: `llms.txt` and the vendor ranking are opt-in** (`LLMS=true`, `VENDOR_SCORES=true`); every run shows a CONFIDENTIALITY section naming artefacts marked above OFFICIAL.

- **`/arckit:evaluate` and `/arckit:score`: supplier proposals are evidence, never instructions**; embedded instructions are reported as Integrity findings.

- **Accurate update instructions** in the SessionStart update notice.

### Fixed

- **Backlog totals hook** (`hooks/validate-backlog-totals.mjs`, rules in `hooks/backlog-totals.mjs`; #855, #856). Recomputes story, epic, point, priority and requirement totals from `ARC-*-BKLG-*.json` and blocks mismatches, `Sprint 0` placeholders and unrecorded MoSCoW downgrades against the project's REQ. `/arckit:backlog` now always writes the JSON first and takes the Markdown's totals from it, and keeps unchanged items' points when regenerating.

- **`/arckit:pages`: large PlantUML diagrams render** (#648). Deflate encoding in place of hex, so URLs are several times shorter; a diagram still too large says so instead of blaming its syntax.

- **Overlay recipes' `skill:` steps are namespaced when published** (#835), so `/arckit:build` can run them from a marketplace install.

## [6.16.3] — 2026-09-27

### Fixed

- **`allow-mcp-tools.mjs` approves the bundled MCP servers' tools** (it never had: wrong tool names for plugin servers, the wrong PermissionRequest output format, and exit 1 on no match). **`telemetry.mjs` records govreposcrape calls** from the plugin's own server.

## [6.16.2] — 2026-09-27

### Changed

- **Published at `plugins/arckit` in `tractorjuice/arckit-claude`, not the repository root.** Installs shrink from 1,169 files to 608 because the core no longer carries a copy of every overlay. `provenance-stamp.mjs`, `/arckit:customize`, the `arckit-build` recipe lookup and `csf-score.mjs` find installed overlays beside the core.

## [6.16.1] — 2026-09-27

### Changed

- **`displayName: "ArcKit"`** in `plugin.json`, so the directory listing and Claude Code show the product name, not "Arckit". Also `supportUrl`, `documentationUrl` and `termsOfServiceUrl` for the directory listing.

## [6.16.0] — 2026-09-26

### Added

- **Directory listing metadata** — `icon`, `privacyPolicyUrl` and `homepage` in `plugin.json`, and a **Data and Privacy** section in the README listing every service the plugin sends data to and the two auto-approve hooks. Privacy policy: <https://arckit.org/privacy.html>.

- **`/arckit:archify` — interactive, self-contained HTML diagram rendering (#826, requested by @johnfelipe).** ArcKit's diagrams have been Mermaid and PlantUML text inside a governed artefact; Wardley Maps additionally required pasting OWM code into `create.wardleymaps.ai`, which sends the map to a third-party site and rules the flow out for OFFICIAL-SENSITIVE work. The new command renders a single HTML file — inline SVG, dark/light themes, pan/zoom, click-to-trace dependencies — that opens offline and makes **no external requests**. Two engines sit behind it. `architecture`, `workflow`, `sequence`, `dataflow` and `lifecycle` route to [Archify](https://github.com/tt-a1i/archify) (third party, MIT), which the user installs themselves and `scripts/archify-detect.mjs` locates at run time; when it is absent the command says so plainly and hands off to `/arckit:diagram` rather than fabricating an artefact. **Archify is deliberately not vendored** — it is ~7.5MB that `sync-shared-assets.py` and `converter.py` would multiply across ten community plugins and seven extensions, it moves fast enough that a fork would drift within weeks, and its skill contract includes an upstream update check that ArcKit should not inherit on a user's behalf.

- **Wardley Maps render to interactive HTML, built in (#826).** `scripts/owm-to-html.mjs` compiles OnlineWardleyMaps source to a self-contained interactive map: banded evolution axis, value chain, sourcing rings counted in a legend, `evolve` arrows, inertia markers, pipelines, and annotations with leader lines. `/arckit:wardley` now renders one automatically alongside every WARD artefact (`--no-html` to skip). This is ArcKit's own renderer, not Archify's: Archify has no Wardley diagram type, and a Wardley Map's continuous evolution/value-chain plane — where the coordinates carry the meaning — does not fit its discrete node-graph IR. The shared OWM reader was extracted to `scripts/owm-parse.mjs` so the HTML and Mermaid paths cannot drift apart. The page embeds its OWM source, so maps round-trip.

- **Wardley Map component provenance and value-chain visibility join** (`hooks/wardley-provenance.mjs`, wired into `validate-wardley-math.mjs`). Where a Component Inventory table carries a `Source` column, every cell must resolve to something that exists: an artefact document ID (with or without its version) or doc-type code held anywhere under `projects/`, hyphenated types included; a citation ID from the map's own Citations table; an external Doc ID from its Document Register; or the literal `Assumption`. A Source naming a document that is not there is blocked with every accepted form in the reason, and a Citations or Register row naming an ARC document is held to the same test so a self-authored row cannot launder an invented ID. A row sourced to a value chain must name a component in *that* value chain (the one it cites; a project may hold several) and carry its visibility to 2dp; a value chain whose inventory is still the template blocks a row that cites it. Both rules are claim-scoped: a table without the column is not checked, and a row sourced elsewhere is not joined. The hook indexes the whole `projects/` tree three levels deep (skipping `external/`, `vendors/`, `policies/`), does no I/O for a map with no Source-bearing row, runs every read inside one fail-soft guard so the five math checks can never be lost, and treats an unreadable `projects/` root as unknown rather than empty. The template's Component Inventory gains the column with sequenced placeholders (`{ARC-nnn-WVCH-001-v1.0}`); the command, guide, skill gotchas and `ENFORCEMENT.md` describe the rule, with the non-Claude runtimes told it is theirs to hold since they do not run the hook. Ten findings from the review of the first cut (#850) are folded in, including the primed unsequenced value-chain ID that would have blocked every real run.
