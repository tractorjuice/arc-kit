---
description: Scan all projects for stale research, forgotten ADRs, unresolved review conditions, orphaned artifacts, missing traceability, and version drift
doc-type: none
argument-hint: "<project ID or scope, e.g. '001', 'all', 'vendors only'>"
tags: [health, quality, governance, staleness, maintenance, audit]
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

# Artifact Health Check

You are performing a **diagnostic health check** across all ArcKit projects, identifying governance artifacts that need attention — stale data, forgotten decisions, unresolved conditions, broken traceability, and version drift.

**This is a diagnostic command. Output goes to the console and the hook writes only `docs/health.json` for dashboard integration. Do NOT create project governance artifacts.** The health report is a point-in-time scan, not a governance artifact.

## User Input

```text
$ARGUMENTS
```

## Arguments

**PROJECT** (optional): Restrict scan to a single project directory

- Example: `PROJECT=001-payment-gateway`
- Default: scan all projects under `projects/`

**SEVERITY** (optional): Minimum severity to report (default: `LOW`)

- Valid: `HIGH`, `MEDIUM`, `LOW`
- Example: `SEVERITY=HIGH` shows only high-severity findings

**SINCE** (optional): Override staleness baseline date (default: today)

- Valid: ISO date `YYYY-MM-DD`
- Useful for "what would be stale as of date X" scenarios

**STALE_DRAFT_DAYS** (optional): Threshold (in days) for STALE-DRAFT findings (default: `30`)

- Valid: positive integer
- Example: `STALE_DRAFT_DAYS=14` matches the session-start monitor's legacy threshold

---

## What This Command Does

Scans the `projects/` directory for all `ARC-*` artifacts and applies ten detection rules to identify governance health issues. Each finding is assigned a severity (HIGH, MEDIUM, or LOW) with a suggested remediation action. The hook also writes `docs/health.json` on every run for dashboard integration (consumed by `/arckit:pages`).

At its default threshold, the `STALE-DRAFT` rule reports every draft the session-start `stale-artifact-scan` monitor reports as unchanged, and it also falls back to the `Created Date` when `Last Modified` is missing. Overdue reviews differ on drafts: the monitor reports a draft's past `Next Review Date`, while `REVIEW-OVERDUE` skips drafts, so an overdue draft appears in the monitor's notice but not here. Neither reports a retired artifact.

**Retired artifacts.** An artifact is retired when the first word of its Document Control `Status` is `SUPERSEDED` or `ARCHIVED`, or, for an ADR only, `Rejected` or `Deprecated`. So `Superseded by ARC-001-ADR-005` is retired, and `Accepted (replaces the deprecated ADR-000)` is not. When the newest version of a document is retired, so is every older version, whatever it says: writing v1.1 `Rejected` retires the ADR's v1.0 `Proposed`. A retired artifact is kept for the record and no longer maintained: no rule reports it, a retired ADR, review or traceability matrix doesn't count as covering a requirement, and a retired document doesn't make a generated view out of date. Nobody has to re-date a retired artifact to clear a finding.

**This command does NOT modify any project files.** It is a diagnostic tool. The only file written is `docs/health.json`.

### Detection Rules

| ID | Rule | Severity | Threshold |
|----|------|----------|-----------|
| STALE-RSCH | Stale Research | HIGH | RSCH documents with created/modified date >6 months old, unless retired |
| FORGOTTEN-ADR | Forgotten ADR | HIGH | ADR with status "Proposed" for >30 days with no review activity |
| UNRESOLVED-COND | Unresolved Conditions | HIGH | HLD/DLD review with "APPROVED WITH CONDITIONS", or still listing blocking conditions under another non-rejecting verdict, where conditions lack resolution evidence |
| ORPHAN-REQ | Orphaned Requirements | MEDIUM | REQ documents not referenced by any ADR in the same project, unless the REQ is retired |
| MISSING-TRACE | Missing Traceability | MEDIUM | ADR documents that do not reference any requirement (REQ, FR-xxx, NFR-xxx, BR-xxx) |
| VERSION-DRIFT | Version Drift | LOW | Two or more versions of the same document are in use (not retired), and the latest is >3 months old |
| STALE-EXT | Unincorporated External Files | HIGH | External file in `external/` newer than all ARC-* artifacts in the same project |
| REVIEW-OVERDUE | Overdue Review | HIGH | Document Control `Next Review Date` is in the past, on an artifact that is neither DRAFT nor retired |
| STALE-DRAFT | Long-running Draft | MEDIUM | Artifact with `Status: DRAFT` whose `Last Modified` (or `Created Date`) is >30 days old (override via `STALE_DRAFT_DAYS=N`), unless only a command sets its type's Status |
| STALE-VIEW | Out-of-date Generated View | MEDIUM | An artifact with a `## Source Artefacts` table (such as an arc42 description) cites a source, in its project or in `000-global`, that now has a newer version, or omits a later instance of a type it cites |

---

## Process

### Steps 1-3: Pre-processed by Hook

> **Note**: The **Health Pre-processor Hook** (`graph-inject.mjs`, health recipe) has already completed Steps 1-3 automatically:
>
> 1. **Scan Scope** — identified all projects and ARC-* artifacts
> 2. **Metadata Extraction** — read every artifact and extracted dates, statuses, requirement IDs, review verdicts, and conditions
> 3. **Rule Application** — applied all ten detection rules and generated findings with severities
>
> The hook's `hook context` above contains all findings — use them directly. **Do NOT re-read any artifact files.** Proceed to Step 4 to format the console output.
>
> If the hook data is not present (hook context missing), fall back to manual scanning: read each ARC-* artifact, extract Document Control fields, and apply the detection rules described below.

#### Rule 1: STALE-RSCH — Stale Research

**Scan**: All `ARC-*-RSCH-*.md` files, in each project's `research/` folder

**Logic**:

1. Skip a retired paper (see **Retired artifacts** above): nobody refreshes it, so it never goes stale
2. Extract the created date and last modified date from the Document Control section
3. Calculate age = baseline date - last modified date (or created date if no modified date)
4. If age > 180 days (6 months): **flag as HIGH severity**

**Rationale**: Research documents contain pricing data, vendor comparisons, and market analysis that becomes unreliable after 6 months. Procurement decisions based on stale research risk cost overruns and missed alternatives.

**Output per finding**:

```text
[HIGH] STALE-RSCH: {filepath}
  Last modified: {date} ({N} days ago)
  Action: Re-run /arckit:research to refresh pricing and vendor data
```

#### Rule 2: FORGOTTEN-ADR — Forgotten ADR

**Scan**: All `decisions/ARC-*-ADR-*-*.md` files

**Logic**:

1. Skip a retired ADR (see **Retired artifacts** above)
2. Read the first word of the Document Control `Status`, or of a `## Status` section when Document Control holds no ADR status, so `Accepted (was Proposed until review)` is Accepted
3. If status is "Proposed":
   a. Extract the proposed/created date
   b. Calculate age = baseline date - proposed date
   c. If age > 30 days: **flag as HIGH severity**

**Rationale**: An ADR stuck in "Proposed" status for over 30 days indicates a decision that has been raised but never reviewed. This creates architectural ambiguity — teams may proceed without a formal decision or make conflicting assumptions.

**Output per finding**:

```text
[HIGH] FORGOTTEN-ADR: {filepath}
  Status: Proposed since {date} ({N} days without review)
  Action: Schedule architecture review or accept/reject the decision
```

#### Rule 3: UNRESOLVED-COND — Unresolved Review Conditions

**Scan**: The version in force of each `ARC-*-HLDR-*.md` and `ARC-*-DLDR-*.md` review anywhere in the project: at its root, in `vendors/<vendor>/` or in a `reviews/` subdirectory. A review's versions in one folder and its `reviews/` subfolder are one review. The version in force is the newest one, and older versions are skipped, because a re-review is the review in force. A newest version that is still a copy of the template, with the template's unticked verdict options (`**Status**: [APPROVED | APPROVED WITH CONDITIONS | REJECTED]`) and no verdict or conditions filled in, doesn't hide the version before it. A retired review is skipped too.

**Logic**:

1. Read the verdict from the review's `**Status**:` line in section 1.1 (or a `**Decision**:`, `**Outcome**:` or `**Review Status**:` line), not from anywhere in the file: the Recommendation checklist names every verdict in every review. The line may be a bullet or a blockquote (`- **Status**: …`, `> **Status**: …`). Where the line lists the options, with checkboxes (`[ ] APPROVED [x] REJECTED`) or `|` between them, the one ticked option is the verdict; a line that still lists them all unticked (`[APPROVED | REJECTED]`, or bare verdicts and nothing else) gives none, so read on: a later Status line (the Final Decision's), a plain `Verdict:` line, a Verdict or Decision table row, then the first line of the Final Decision section that isn't blank. Document Control's Status, as a table row or a bullet (`- **Status**: APPROVED`), is the document's state, never the verdict, so skip that section, up to the next heading. Struck-through text is ignored: "~~REJECTED~~ APPROVED WITH CONDITIONS" is a conditional approval. Where `|` follows the verdict with something else, such as a date or history ("APPROVED WITH CONDITIONS | Previous verdict (v1.0): REJECTED"), the first verdict named is the one. After a short label ending in outcome, verdict, decision, status, result, assessment, recommendation or re-review ("Re-review outcome: APPROVED WITH CONDITIONS", "Re-review: APPROVED WITH CONDITIONS", "HLD re-review: APPROVED"), read the words after the colon first; "Needs re-review:" isn't a label, so "Needs re-review: v1.0 was APPROVED" is NEEDS RE-REVIEW; any other colon is part of the line, so "APPROVED WITH CONDITIONS (Rev 1.1: re-review complete)" is a conditional approval. The verdict is the one the line leads with: "REJECTED - cannot be approved with conditions" is REJECTED, "Not approved" is REJECTED, and "Not yet approved" and "Not approved yet" are PENDING. An approval is "APPROVED WITH CONDITIONS" when the line also says so: "Conditionally approved", "Approved with 2 conditions", "Approved, subject to the conditions in 1.4", "APPROVED — conditional on BLOCKING-01", "APPROVED — 2 blocking conditions", "Approved, conditions apply", "Approved pending conditions", "APPROVED (conditions in 1.4)" and "APPROVED WITH ADVISORIES AND CONDITIONS" all are. A conditional word after APPROVED counts only when nothing in its clause, up to the next ";", "|" or ")", negates it or puts it in the past: "Approved, not conditional", "APPROVED (conditions from v1.0 resolved)" and "APPROVED — v1.0 was conditionally approved" are APPROVED. "Approved with no conditions" and "APPROVED WITH ADVISORIES (no blocking conditions)" are APPROVED.
2. Skip a review whose verdict is REJECTED, PENDING or NEEDS RE-REVIEW, unless an APPROVED starts a later clause of the same line, after a separator ("Pending sign-off — APPROVED WITH CONDITIONS", "PENDING sign-off — APPROVED WITH CONDITIONS (to be met before DLD)"), and its conditions section lists blocking conditions: then check it as below, and its Verdict line says so. A mention of conditions ("REJECTED (conditions outstanding)"), an approval of something else ("REJECTED — the board approved the budget"), and an approval that is part of the refusal ("cannot be approved with conditions"), in the past ("REJECTED (v0.9 was APPROVED WITH CONDITIONS)") or still to come ("REJECTED — resubmit before it can be APPROVED WITH CONDITIONS", "PENDING — expected to be APPROVED WITH CONDITIONS once the DR plan lands") doesn't count. Check a review whose verdict is "APPROVED WITH CONDITIONS" as below. Check a review whose verdict is APPROVED, or can't be read, the same way when its conditions section lists blocking conditions, because a conditional approval can be worded in ways no list of phrases covers ("APPROVED provided the conditions in 1.4 are met"):
   a. Take the conditions from the "Conditions for Approval" section ("Conditions", "Approval Conditions" and "Blocking Conditions" too), ignoring anything inside a code block. The section ends at the next heading at its level or higher, written with or without a space after the hashes (`###1.5`), or at a thematic break (`---`, `***`, `___`, `* * *`). Take each row of its table, or each top-level item of its list (a sub-bullet belongs to the item above it). A row's wording is the column headed Condition, or else the first whose header names a condition, issue, description or item, with Requirement last; a header about something else ("Condition Owner", "Due Date", "Requirement ID", "Preconditions") isn't the wording. A bold line or a sub-heading that starts with a condition ID and has wording after it (`**BLOCKING-01: Define the DR strategy**`, `**SEC-01: Pen test the API** ✅`, `#### BLOCKING-01: Define the DR strategy`) is a condition too, and the bullets right under it are its detail, up to the next line at the margin (`Also required before DLD:`); a numbered list after it is more conditions. A tick or cross before the ID, inside or before the bold or after the hashes, is its own (`**❌ BLOCKING-02: Specify SLOs**`, `#### ⚠️ COND-1: Pen test the API`). A bold ID needs its wording inside the bold or a separator after it, so a sentence that starts with one (`**BLOCKING-01** was raised by the security team`) isn't a condition. A sub-heading condition under an advice heading or label (`#### SHOULD Address`, `**SHOULD Address During Detailed Design**:`), or straight after an empty advice heading at its own level, is advice. One that starts with a label (`**Note:** BLOCKING-01 must close first`) or an ID with no wording (`**BLOCKING-01:**`) heads the items under it instead; so does a bold line ending in ":" over a list (`**MVP-1: Must close before go-live**:`), any such line or heading over a table (`#### SEC-01: Security`), and one that starts with a requirement ID (`#### NFR-P-001: Performance`) over a list or a line ending in ":". A bullet holding only a bold label with no ID, such as `- **MUST Address Before Detailed Design**:`, is a sub-heading. So is a short label ending in ":" with items indented beneath it, such as `- Blocking:` or `- Must address before DLD:`: three words or fewer, or up to six that start with blocking, advisory, optional, mandatory, required, recommendation, non-blocking, conditions, or must or should followed by address, be or have. A longer item ending in ":", such as "Define the DR strategy, including:" or "Must provide a DR runbook covering:", is a condition, and the items beneath it are its detail. A line at the margin ending in ":" ("Also required before DLD:") is a sub-heading too. Any other line at the margin ends the sub-heading above it, unless it comes between the label and the label's first item ("These items are advisory and do not block the DLD."). A code block ends only at a fence at least as long as the one that opened it. Items under a sub-heading that starts "SHOULD Address", "SHOULD:", "Advisory", "Optional", "Nice to have", "Recommendation" or "Informational", or starts "Non-blocking" and doesn't say blocking ("Non-blocking (vendor must address these during DLD):"), or says "non-blocking" further on and nothing that says blocking, must or required other than to deny it ("These items are non-blocking:"), and `ADVISORY-nn` items, are advice, not conditions; "The following blocking conditions apply (non-blocking advisories are in 11.2):" heads conditions, and "Should be resolved before detailed design" is not advice. An item with no ID that starts "Note" or starts by speaking of the conditions as a whole, such as "All conditions are checked at the DLD review", is a note. "Comply with all conditions of the ICO data-sharing code" is a condition. An item that says there are no conditions ("None", "None identified.", "Nil", "N/A — no blocking issues", "No blocking conditions.") isn't one, but "None of the services may store PII outside the UK" is.
   b. A condition's ID is a bracketed ID (`[BLOCKING-01]`) or an ID with a known prefix (`COND-1`, `CONDITION-1`, `CON-1`, `BLOCKING-01`, `BLK-01`, `C-1`), in any case (`cond-1`), any upper-case ID followed by ":" or a dash (`SEC-01: Pen test`, `DR-01: Define the DR strategy`), bold or not, the cell in a table's ID column, or an ID leading the wording in a condition's cell (`COND-1: Define DR`). A leading tick, cross or bold label before it is skipped, and so is a separator after the ID or after a tick or cross that follows it: `**BLOCKING-01** — Define DR` and `[BLOCKING-03] ❌: Add SLOs` are worded "Define DR" and "Add SLOs". A term shaped like an ID, such as "AES-256 encryption" or "TLS-1.3", isn't one. A requirement ID that leads a condition (`NFR-P-001: Show how p95 is achieved`) is its ID, but one in another cell of a row isn't the row's ID. IDs compare without case or leading zeros, so `COND-01` is `COND-1`.
   c. Only a **status cell** can resolve a condition: a cell in a column headed Status, Result, Outcome, Resolved or State (alone, or after Condition, Resolution, Verification, Review, Current, HLD or DLD), or Resolution in a table that has none of those. A column that says what has to happen, such as "Required Resolution", "Expected Outcome" or "Resolved By", isn't one. A cell is **met** when it starts with a tick (✅, ☑, ✔, ✓ or `[x]`) or with met, resolved, addressed, closed, complete, completed, satisfied, implemented, mitigated, fixed, done, cleared, discharged, verified, passed or yes, and says nothing open. Accepted, approved and confirmed count as met only after a tick ("✅ Accepted") or beside a word that says it was met ("Confirmed met"): on their own they usually mean the condition was agreed ("Accepted by vendor"), so they are open. It is **open** when it starts with ❌, ✗, ✘, ⚠, not, no, never, a "n't" word, an "un" word, partial, partially, open, outstanding, pending, in progress, overdue, blocked, contradicted, to be, TBC, TBD, awaiting or deferred; when "by" is followed by a date, a month's name or a placeholder ("Resolved by 2026-12-15", "Resolved by 15 Dec", "Resolved by March 2027", "Resolved by end of Q1", "Resolved by next sprint", "Resolved by [DATE]"); when it answers no ("Resolved: No", "Addressed? No") or reads "Yes/No"; when it says not, never, open, to be, incomplete, reopened, unresolved, outstanding, pending, partly, in part, contradicted, except, apart from, still to, remaining, subject to, follow-up action, needs to (or needs re-test, needs further work, needs testing) or a "n't" word anywhere ("Verified: not met", "Resolved – pending sign-off", "Resolved, but still open for the DR test", "Met (to be confirmed at sign-off)", "Met in part", "Met, except for the DR test", "Resolved; DR test remaining", "Met — subject to pen test", "Resolved, needs re-test"), though "no outstanding actions", "no open items", "no further action needed", "no follow-up required", "remaining items: none" and "nothing needs doing" are fine, and so is a follow-up or remainder that is done ("follow-up actions completed in v1.2", "remaining actions closed", "0 remaining"), though not one that will be ("remaining items will be completed in v2"), and "remaining risks accepted" and "user needs documented" are fine, and a cell that says only that ("✅ No outstanding actions") is met; and when its wording is anything else, such as "Complete a DR runbook". "Fixed by release 2.1", "Addressed by 3 controls", "Addressed by end-to-end tests", "Resolved by separating read and write paths", "Addressed by Martin Smith" and "Resolved by [ARC-001-ADR-005](…)" are met. A cell that is empty or "-", or starts "N/A" or "Not applicable" ("N/A (not in DLD scope)"), says nothing. A row with more than one status cell is met only when every one that says something is met.
   d. A condition is resolved when a status cell that counts says it is met, and none says it is open. Only these count: its own row or item; a row with its ID in another table inside the conditions section; and a row with its ID in a table under a heading that tracks this review's conditions, one that names the conditions and their tracking, status, resolution, progress, verification, log, register, follow-up, closure or being met ("Condition Tracking", "Conditions verified at DLD"). A heading about another version's conditions doesn't track this review's: one that says previous, prior, earlier, original or last ("Conditions from the last HLD", "raised last time"), though "last" dating the heading ("last updated", "last checked 2026-12-01") doesn't count, names a different review of the same kind ("Previous Review Conditions (ARC-001-HLDR-v1.0)" in v1.1), or names a version other than this review's ("Verification of v1.0 Conditions" in v1.1). A version after the other review type or a word such as release or phase is another document's ("Conditions verified at DLD v2.0"), so it doesn't count. A row in any other table closes nothing, even with the condition's ID and a Status column: the HLD template's Critical Issues table reuses the BLOCKING IDs, and its "Confirmed" means the issue is real. Where the conditions table has its own Status cell, update that cell too, because a tracking row that disagrees with it leaves the condition open. Its own list item is met when it is ticked (`[x]`), struck through, or carries ✅ before or right after its ID; a tick inside the condition's wording doesn't count. A struck-through item with a cross, or words that say it is open, after it ("~~[BLOCKING-03]: Load test~~ ❌ reopened", "~~[BLOCKING-01]: Load test~~ NOT MET") is open, and struck words followed by new wording ("~~[BLOCKING-01]: Define DR by March~~ Define DR by June") were replaced, so the new wording is the condition, with the struck ID if it has none. A note after the strike ("~~Encrypt backups~~ Resolved", "~~Rotate keys~~ (resolved in v1.1)") is about the struck item, which is met. A bold condition's ✅ doesn't count when the words after it say it is still open ("**BLOCKING-01: Define DR** ✅ Resolved in v1.1, except the DR test"). In a DLD review, its check of the HLD review's conditions (see e) is about those conditions, not its own, so it doesn't count here: both templates number from `BLOCKING-01`.
   e. **For an HLD review's condition, the DLD review decides.** A DLD review in the same folder, or in its `reviews/` subfolder, checks this HLD review when its **HLD review checked** line names this review's document ID, plain or as a link. A DLD review in another folder never counts, even when it names this review, because two vendors' HLD reviews can share a document ID. A DLD review whose line is missing, or still holds the template's placeholder (it says "Document ID of the HLD review" or "e.g."), counts only when its text names exactly one HLD review, and it is that one. Its check is the table under the **HLD review checked** line, down to the next heading at the level of the one above that line or higher, so a sub-heading inside section 2.4 doesn't end it (where the line sits under a `#` or `##` heading, the next heading ends it), or the table under a heading that names the HLD and its conditions or their verification (section 2.4, HLD Condition Verification). A row in the DLD review's own conditions section is never part of it, even under that line or a heading that mentions the HLD. Where that table has a row for the condition's ID that says something, that row decides: ✅ MET resolves it, and ❌ NOT MET or ❌ CONTRADICTED leaves it open even if the HLD review says it was resolved. A row that is empty or N/A leaves the HLD review's own record to decide. A DLD review that checked a different version of the HLD review doesn't count, because a re-review numbers its conditions afresh, and nor does a mention of the HLD review elsewhere in its text.
   f. Nothing else counts. Prose, a Final Decision's "must be resolved by [DATE]", an issues table's recommendation or status ("Provide a complete failover runbook", "Confirmed") and an acceptance criterion ("SLO targets are met") resolve nothing. A condition with no ID is resolved only in its own row or item.
   g. If ANY condition isn't resolved: **flag as HIGH severity**, listing each by its ID. Where the verdict wasn't a conditional approval, the Verdict line says so: "APPROVED, but its conditions section lists blocking conditions", "not found, but …", or, for a refusal whose line also approves it, "PENDING, but the same line approves it and its conditions section lists blocking conditions". The architect then confirms whether it was met and records it in a status cell. If a conditional approval's conditions can't be found at all, flag the review as HIGH too, so they are checked by hand, saying whether the conditions heading is missing or holds nothing the check can read as a blocking condition.

**Rationale**: "Approved with conditions" means the design can proceed but specific changes are required. If conditions are never formally resolved, the design may ship with known gaps — creating technical debt or compliance risk.

**Output per finding**:

```text
[HIGH] UNRESOLVED-COND: {filepath}
  Verdict: APPROVED WITH CONDITIONS
  Unresolved conditions: {count}
  Conditions:
    - {ID}: {condition 1 text}
    - {ID}: {condition 2 text}
  Action: Address conditions and update review document, or schedule follow-up review
```

#### Rule 4: ORPHAN-REQ — Orphaned Requirements

**Scan**: All `ARC-*-REQ-*.md` files, cross-referenced with `decisions/ARC-*-ADR-*-*.md` files in the same project

**Logic**:

1. For each project that has a REQ document:
   a. Skip a retired REQ document: its IDs belong to the live version's mapping, and an ID a later version dropped is not an orphan. A retired ADR, review or traceability matrix doesn't count as referencing a requirement
   b. Extract the list of requirement IDs from the REQ document (BR-xxx, FR-xxx, NFR-xxx, INT-xxx, DR-xxx)
   c. Read all ADR documents in the same project
   d. Search each ADR for references to any requirement ID
   e. Identify requirement IDs that are NOT referenced by any ADR
   f. If orphaned requirements exist: **flag as MEDIUM severity**

**Note**: Not all requirements need a dedicated ADR. This rule flags the gap for awareness — the architect decides whether an ADR is needed. Requirements covered by traceability matrices (TRAC) or design reviews (HLDR/DLDR) may be adequately governed without a specific ADR.

**Output per finding**:

```text
[MEDIUM] ORPHAN-REQ: {project-dir}
  Requirements document: {filepath}
  Total requirements: {count}
  Requirements not referenced by any ADR: {count}
  Examples: {first 5 orphaned requirement IDs}
  Action: Review whether these requirements need architectural decisions documented as ADRs
```

#### Rule 5: MISSING-TRACE — Missing Traceability

**Scan**: All `decisions/ARC-*-ADR-*-*.md` files

**Logic**:

1. For each ADR document:
   a. Search the content for references to requirement IDs (patterns: `BR-\d{3}`, `FR-\d{3}`, `NFR-\w+-\d{3}`, `INT-\d{3}`, `DR-\d{3}`)
   b. Also check for references to REQ documents (`ARC-*-REQ-*`)
   c. If the ADR does not reference ANY requirement: **flag as MEDIUM severity**

**Rationale**: ADRs should be traceable to the requirements they address. An ADR with no requirement references may indicate a decision made without clear justification, or simply missing cross-references that should be added.

**Output per finding**:

```text
[MEDIUM] MISSING-TRACE: {filepath}
  ADR title: {title from document}
  Status: {status}
  Action: Add requirement references to link this decision to specific requirements
```

#### Rule 6: VERSION-DRIFT — Version Drift

**Scan**: All `ARC-*` files, grouped by document: every version of one Document ID in one folder, such as `ARC-001-REQ` or `decisions/ARC-001-ADR-003`. Two numbered ADRs, or two vendors' reviews, are two documents, not two versions

**Logic**:

1. Group all artifacts by document (e.g., every version of `ARC-001-REQ`)
2. For each group:
   a. Order the versions part by part, so v1.10 is newer than v1.9
   b. If the newest version is retired, skip the group: drift asks whether the current version is current, and a retired series has none
   c. Leave out the retired versions; if fewer than two remain, skip the group, since retiring the older versions is the clean-up this rule asks for
   d. Extract the last modified date of the latest version
   e. Calculate age = baseline date - last modified date
   f. If age > 90 days (3 months): **flag as LOW severity**

**Rationale**: Multiple versions of an artifact suggest active iteration. If the latest version has not been updated in over 3 months, the artifact may have been abandoned mid-revision or the team may be working from an outdated version.

**Output per finding**:

```text
[LOW] VERSION-DRIFT: {filepath of the latest version}
  Versions found: {list of version numbers}
  Latest version: {filepath} (last modified: {date}, {N} days ago)
  Action: Confirm the latest version is current, or archive superseded versions
```

#### Rule 7: STALE-EXT — Unincorporated External Files

**Scan**: All files in `projects/*/external/` directories (including `000-global/external/`)

**Logic**:

1. For each project that has an `external/` directory:
   a. Find the newest `ARC-*` artifact modification time across the project directory and every subdirectory except `external/` (`decisions/`, `diagrams/`, `research/`, `vendors/`, `procurement/` and the rest)
   b. For each file in `external/` (excluding `README.md`):
      - Compare the file's modification time against the newest artifact modification time
      - If the external file is newer than the newest artifact (or no artifacts exist): **flag as HIGH severity**
2. For each flagged file, match the filename against known patterns to recommend specific commands:

| Pattern | Recommended Commands |
|---------|---------------------|
| `*api*`, `*swagger*`, `*openapi*` | `/arckit:requirements`, `/arckit:data-model`, `/arckit:diagram` |
| `*schema*`, `*erd*`, `*.sql` | `/arckit:data-model`, `/arckit:data-mesh-contract` |
| `*security*`, `*pentest*`, `*vuln*` | `/arckit:secure`, `/arckit:dpia` |
| `*compliance*`, `*audit*` | `/arckit:tcop`, `/arckit:conformance` |
| `*cost*`, `*pricing*`, `*budget*` | `/arckit:sobc`, `/arckit:finops` |
| `*pipeline*`, `*ci*`, `*deploy*` | `/arckit:devops` |
| `*rfp*`, `*itt*`, `*tender*` | `/arckit:sow`, `/arckit:evaluate` |
| `*risk*`, `*threat*` | `/arckit:risk`, `/arckit:secure` |
| `*policy*`, `*standard*` | `/arckit:principles`, `/arckit:tcop` |
| (default) | `/arckit:requirements`, `/arckit:analyze` |

**Rationale**: External files (PoC results, API specs, compliance reports, vendor documents) are placed in `external/` to inform architecture decisions. If these files are newer than all existing artifacts, the architecture may not yet reflect their content — creating a governance gap.

**Output per finding**:

```text
[HIGH] STALE-EXT: {project-dir}
  Unincorporated external files: {count}
  Files:
    - {filename} → Recommended: {matched commands}
    - {filename} → Recommended: {matched commands}
  Action: Re-run recommended commands to incorporate external file content into architecture artifacts
```

#### Rule 8: REVIEW-OVERDUE — Overdue Review

**Scan**: All `ARC-*` artifacts in scanned projects

**Logic**:

1. Read the Document Control `Next Review Date` field
2. If the date parses as `YYYY-MM-DD` and is before the baseline date: **flag as HIGH severity**
3. Skip artifacts whose `Status` is `DRAFT`, and retired artifacts (see **Retired artifacts** above) — a review schedule is not meaningful for not-yet-approved or retired artifacts

**Rationale**: The review cycle is a governance commitment captured in Document Control. An overdue review on an approved or published artifact means the team has missed a planned reassurance gate — the artifact may now be out of date with reality but is still being treated as authoritative.

**Output per finding**:

```text
[HIGH] REVIEW-OVERDUE: {filepath}
  Next Review Date: {date} ({N} days overdue, status: {status})
  Action: Run the review, bump the version with refreshed Document Control dates, or archive the artifact
```

#### Rule 9: STALE-DRAFT — Long-running Draft

**Scan**: All `ARC-*` artifacts with `Status: DRAFT`

**Logic**:

1. Extract the Document Control `Status` field
2. If status is `DRAFT`:
   a. Skip the artifact if its type's entry in ArcKit's document type registry, `${CLAUDE_PLUGIN_ROOT}/config/doc-types.mjs`, has a `statusSetBy` field. That field names the one command that sets the type's Status, such as a sign-off command, so nobody promotes it by hand and the advice below would be wrong. The session-start monitor leaves these drafts out too.
   b. Extract `Last Modified` (or `Created Date` if missing)
   c. Calculate age = baseline date − that date
   d. If age > `STALE_DRAFT_DAYS` (default 30): **flag as MEDIUM severity**

**Rationale**: A DRAFT artifact that hasn't been touched for over a month is usually one of three things — stalled work, abandoned scaffolding, or a decision that has been silently overtaken by events. Either way, it's a governance signal worth surfacing.

**Output per finding**:

```text
[MEDIUM] STALE-DRAFT: {filepath}
  Status: DRAFT, unchanged since {date} ({N} days ago, threshold {threshold})
  Action: Promote to IN_REVIEW/APPROVED, bump the version, or archive the draft
```

#### Rule 10: STALE-VIEW — Out-of-date Generated View

**Scan**: The latest version of every `ARC-*` artifact that has a `## Source Artefacts` table. Such an artifact is a generated view over other artifacts; today that means the arc42 description (`ARC42`) and the SDD handover pack (`SDDH`).

**Logic**:

1. Read the Document ID and version on each row of the view's Source Artefacts table
2. For each cited document, find its latest version in the same project, or in `projects/000-global/` for a global source such as `ARC-000-PRIN`. If it is newer than the version the view cites, the view is stale. Global artefacts are read only for this comparison; they raise no findings of their own
3. For each type the view cites (for example `ADR`), find documents of that type in the project that the table does not list, such as an ADR written after the view. Those are not reflected in it
4. If either list is non-empty: **flag as MEDIUM severity**

**Rationale**: A generated view summarises its sources and records which versions it read. Once a source moves on, the view describes an architecture that no longer matches its own evidence. The sources stay authoritative, so this is MEDIUM: the fix is to regenerate the view, not to repair it by hand.

**Output per finding**:

```text
[MEDIUM] STALE-VIEW: {filepath}
  Sources with a newer version: {N}
    - {shortId}: cites v{X}, latest v{Y}
  Later artefacts not reflected: {N}
    - {document ID}
  Action: Re-run {generating command} to write the next version from the current sources
```

### Step 4: Compile Health Report

Produce the health report as **console output only** (do NOT write a file). Structure the report as follows:

#### 4.1: Summary Table

```text
========================================
  ArcKit Artifact Health Report
  Scanned: {date}
  Projects scanned: {count}
  Artifacts scanned: {count}
========================================

SUMMARY
-------
  HIGH:   {count} findings
  MEDIUM: {count} findings
  LOW:    {count} findings
  TOTAL:  {count} findings

FINDINGS BY TYPE
----------------
  STALE-RSCH:       {count}
  FORGOTTEN-ADR:    {count}
  UNRESOLVED-COND:  {count}
  STALE-EXT:        {count}
  REVIEW-OVERDUE:   {count}
  ORPHAN-REQ:       {count}
  MISSING-TRACE:    {count}
  STALE-DRAFT:      {count}
  STALE-VIEW:       {count}
  VERSION-DRIFT:    {count}
```

#### 4.2: Findings by Project

Group findings by project directory, then by finding type within each project.

For each project:

```text
PROJECT: {project-dir}
  Artifacts scanned: {count}

  [HIGH] STALE-RSCH: research/ARC-001-RSCH-001-v1.0.md
    Last modified: 2025-06-15 (250 days ago)
    Action: Re-run /arckit:research to refresh pricing and vendor data

  [HIGH] FORGOTTEN-ADR: decisions/ARC-001-ADR-003-v1.0.md
    Status: Proposed since 2025-12-01 (81 days without review)
    Action: Schedule architecture review or accept/reject the decision

  [MEDIUM] ORPHAN-REQ: ARC-001-REQ-v2.0.md
    Total requirements: 45
    Requirements not referenced by any ADR: 12
    Examples: FR-015, FR-016, NFR-P-003, NFR-SEC-008, INT-005
    Action: Review whether these requirements need architectural decisions

  ... (continue for all findings in this project)
```

If a project has no findings:

```text
PROJECT: {project-dir}
  Artifacts scanned: {count}
  No issues found.
```

#### 4.3: Recommended Actions

At the end of the report, provide a prioritised action list:

```text
RECOMMENDED ACTIONS (prioritised)
----------------------------------

1. [HIGH] Address {count} stale research documents
   Run: /arckit:research for affected projects
   Why: Pricing data older than 6 months is unreliable for procurement decisions

2. [HIGH] Review {count} forgotten ADRs
   Schedule architecture review meetings for proposed decisions >30 days old
   Why: Unresolved decisions create architectural ambiguity

3. [HIGH] Resolve {count} review conditions
   Update review documents with resolution evidence
   Why: Unresolved conditions may indicate unaddressed design gaps

4. [HIGH] Incorporate {count} new external files
   Run the recommended commands listed per file to update architecture artifacts
   Why: External files (API specs, compliance reports, PoC results) contain information not yet reflected in governance artifacts

5. [HIGH] Run {count} overdue reviews
   For each flagged artifact, run the appropriate review command and bump the version
   Why: A missed review on an approved artifact means the assurance gate has lapsed — the artifact is being trusted without current evidence

6. [MEDIUM] Check {count} orphaned requirements
   Run: /arckit:adr for requirements needing architectural decisions
   Why: Requirements without ADR coverage may lack governance

7. [MEDIUM] Add traceability to {count} ADRs
   Update ADRs with requirement references
   Run: /arckit:traceability to generate full traceability matrix
   Why: Untraceable decisions reduce audit confidence

8. [MEDIUM] Resolve {count} long-running drafts
   Promote DRAFT artifacts to IN_REVIEW/APPROVED, bump the version, or archive them
   Why: Drafts unchanged for over a month usually indicate stalled or abandoned work

9. [MEDIUM] Regenerate {count} out-of-date views
   Re-run the command named in each finding (for an arc42 description, /arckit:arc42)
   Why: A generated view that predates its sources describes an architecture its evidence no longer supports

10. [LOW] Review {count} artifacts with version drift
   Confirm latest versions are current or archive old versions
   Why: Stale multi-version artifacts may indicate abandoned work
```

#### 4.4: Clean Report

If no findings are detected across all projects:

```text
========================================
  ArcKit Artifact Health Report
  Scanned: {date}
  Projects scanned: {count}
  Artifacts scanned: {count}
========================================

All clear. No stale artifacts, forgotten decisions, or traceability gaps detected.
```

### Step 5: JSON Output (automatic)

The hook automatically writes `docs/health.json` on every run. No action is needed from the command for JSON output.

**Dashboard integration**: Run `/arckit:pages` after the health check to see health data on the governance dashboard.

**JSON schema** (written by hook to `docs/health.json`):

```json
{
  "generated": "2026-02-20T14:30:00Z",
  "scanned": {
    "projects": 3,
    "artifacts": 42
  },
  "summary": {
    "HIGH": 2,
    "MEDIUM": 5,
    "LOW": 1,
    "total": 8
  },
  "byType": {
    "STALE-RSCH": 1,
    "FORGOTTEN-ADR": 1,
    "UNRESOLVED-COND": 0,
    "STALE-EXT": 0,
    "ORPHAN-REQ": 3,
    "MISSING-TRACE": 2,
    "VERSION-DRIFT": 1,
    "REVIEW-OVERDUE": 0,
    "STALE-DRAFT": 0,
    "STALE-VIEW": 0
  },
  "projects": [
    {
      "id": "001-project-name",
      "artifacts": 15,
      "findings": [
        {
          "severity": "HIGH",
          "rule": "STALE-RSCH",
          "file": "research/ARC-001-RSCH-001-v1.0.md",
          "message": "Last modified: 2025-06-15 (250 days ago)",
          "action": "Re-run /arckit:research to refresh pricing and vendor data"
        }
      ]
    }
  ]
}
```

**Field definitions**:

- `generated` — ISO 8601 timestamp of when the scan was run
- `scanned.projects` — number of projects scanned
- `scanned.artifacts` — total number of artifacts scanned across all projects
- `summary` — finding counts by severity level (HIGH, MEDIUM, LOW) plus total
- `byType` — finding counts per detection rule (always include all 9 rule IDs, using 0 for rules with no findings)
- `projects[]` — per-project breakdown; each entry includes the project directory ID, artifact count, and an array of findings
- Each finding includes: `severity`, `rule` (detection rule ID), `file` (artifact filename), `message` (human-readable detail), and `action` (suggested remediation)

---

## Error Handling

**No projects directory**:

```text
No projects/ directory found. Run /arckit:init to create your first project.
```

**No artifacts found**:

```text
No ARC-* artifacts found in projects/. Generate artifacts using /arckit commands first.
```

**Single project specified but not found**:

```text
Project directory not found: projects/{PROJECT}
Available projects:
  - 001-payment-gateway
  - 002-data-platform
```

---

## Examples

### Example 1: Scan All Projects

```bash
/arckit:health
```

Scans every project under `projects/` and reports all findings.

### Example 2: Scan a Specific Project

```bash
/arckit:health PROJECT=001-payment-gateway
```

Scans only the specified project.

### Example 3: Show Only High-Severity Issues

```bash
/arckit:health SEVERITY=HIGH
```

Filters output to show only HIGH severity findings.

### Example 4: Check Staleness as of a Future Date

```bash
/arckit:health SINCE=2026-06-01
```

Useful for planning — "what will be stale by June?"

### Example 5: Continuous Monitoring with `/loop`

```bash
/loop 30m /arckit:health SEVERITY=HIGH
```

Runs the health check every 30 minutes during your session, surfacing HIGH severity findings as they appear. Useful during long architecture sessions where multiple artifacts are being created or updated. Requires Claude Code v2.1.97+.

---

## Integration with Other Commands

### Run After

- `/arckit:analyze` — health check complements the deeper governance analysis
- Any artifact creation — verify new artifacts don't introduce drift

### Triggers For

- `/arckit:research` — refresh stale RSCH documents
- `/arckit:adr` — create ADRs for orphaned requirements
- `/arckit:traceability` — fix missing traceability links
- `/arckit:hld-review` or `/arckit:dld-review` — follow up on unresolved conditions
- Various commands per STALE-EXT findings — incorporate new external files (see filename-to-command mapping)

---

## Design Notes

### Why Console Output as Primary?

The health check is a **diagnostic tool**, not a governance artifact. Unlike `/arckit:analyze` which produces a formal analysis report (saved as `ARC-*-ANAL-*.md`), the health check is:

- **Ephemeral**: Results change every time you run it
- **Actionable**: Designed to trigger other commands, not to be filed
- **Lightweight**: Quick scan, not a deep analysis
- **Repeatable**: Run it daily, weekly, or before any governance gate

Console output is the primary user-facing output. `docs/health.json` is always written as a side effect for dashboard integration (`/arckit:pages`).

### Threshold Rationale

| Threshold | Value | Rationale |
|-----------|-------|-----------|
| Research staleness | 6 months | Vendor pricing and SaaS feature sets change significantly within 6 months; procurement decisions require current data |
| ADR forgotten | 30 days | Architecture decisions should be reviewed within a sprint cycle; 30 days is generous |
| Review conditions | Any age | Unresolved conditions are a blocker regardless of age; there is no safe window to ignore them |
| Requirements orphaned | Any age | Flagged for awareness, not urgency; architect decides if ADR coverage is needed |
| ADR traceability | Any age | Traceability is a governance best practice; missing references should be added when convenient |
| Version drift | 3 months | Multiple versions indicate active iteration; 3 months of inactivity suggests the iteration has stalled |
| External file staleness | Any age | External files newer than all artifacts indicate unincorporated content; no safe window to ignore since governance may be based on outdated information |
| Review overdue | Any past date | The review cycle is a governance commitment captured at creation; once the date passes, the assurance gate has lapsed regardless of how recently |
| Draft staleness | 30 days | Long enough that "actively iterating" is no longer plausible; matches the session-start monitor so both surfaces agree (override via `STALE_DRAFT_DAYS`) |
| Generated view staleness | Any newer source | A view records the versions it was built from, so any newer source is a precise, cheap-to-fix signal; there is no age threshold to tune |

### Future Enhancements

- **Custom thresholds**: Allow `.arckit/health-config.yaml` to override default thresholds
- **Trend tracking**: Compare current scan against previous scan to show improvement/regression
- **CI integration**: Exit code 1 if HIGH findings exist (for pipeline gates)

## Important Notes

- **Markdown escaping**: When writing less-than or greater-than comparisons, always include a space after `<` or `>` (e.g., `< 3 seconds`, `> 99.9% uptime`) to prevent markdown renderers from interpreting them as HTML tags or emoji
