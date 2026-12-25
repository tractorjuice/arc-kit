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

**This is a diagnostic command. Output goes to the console, and the hook writes only the two files in Step 5. Do NOT create project governance artifacts.** The health report is a point-in-time scan, not a governance artifact.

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

Scans the `projects/` directory for all `ARC-*` artifacts and applies ten detection rules to identify governance health issues. Each finding is assigned a severity (HIGH, MEDIUM, or LOW) with a suggested remediation action. The hook also writes two files on every run: the counts for the site's dashboard and the full report (Step 5).

At its default threshold, the `STALE-DRAFT` rule reports every draft the session-start `stale-artifact-scan` monitor reports as unchanged, and it also falls back to the `Created Date` when `Last Modified` is missing. Overdue reviews differ on drafts: the monitor reports a draft's past `Next Review Date`, while `REVIEW-OVERDUE` skips drafts, so an overdue draft appears in the monitor's notice but not here. Neither reports a retired artifact.

**Retired artifacts.** An artifact is retired when the first word of its Document Control `Status` is `SUPERSEDED` or `ARCHIVED`, or, for an ADR only, `Rejected` or `Deprecated`. So `Superseded by ARC-001-ADR-005` is retired, and `Accepted (replaces the deprecated ADR-000)` is not. When the newest version of a document is retired, so is every older version, whatever it says: writing v1.1 `Rejected` retires the ADR's v1.0 `Proposed`. A retired artifact is kept for the record and no longer maintained: no rule reports it, a retired ADR, review or traceability matrix doesn't count as covering a requirement, and a retired document doesn't make a generated view out of date. Nobody has to re-date a retired artifact to clear a finding.

**This command does NOT modify any project files.** It is a diagnostic tool. The only files written are the two in Step 5.

### Detection Rules

| ID | Rule | Severity | Threshold |
|----|------|----------|-----------|
| STALE-RSCH | Stale Research | HIGH | RSCH documents with created/modified date >6 months old, unless retired |
| FORGOTTEN-ADR | Forgotten ADR | HIGH | ADR with status "Proposed" for >30 days with no review activity |
| UNRESOLVED-COND | Unresolved Conditions | HIGH | HLD/DLD review whose Review Record lists a BLOCKING condition that isn't MET with evidence, or a review that needs a manual check (an older conditional or unreadable review, or an unfilled, malformed or conflicting record) |
| ORPHAN-REQ | Orphaned Requirements | MEDIUM | Requirements a REQ document defines that no ADR, design review or traceability matrix in any project references, unless the REQ is retired |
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

**Scan**: The newest version of every HLD or DLD review at the project root, in a vendor folder or in a `reviews/` subfolder. Versions in a folder and its `reviews/` subfolder belong to the same review; two vendors' same-name reviews remain separate. ARCHIVED or SUPERSEDED on the newest version explicitly retires that series.

**Logic** (also applies when the runtime has no graph hook):

1. Read the versioned record from the standard review templates: exactly one **Review Record** field holding `1` and one **Review Verdict** field holding APPROVED, APPROVED WITH CONDITIONS, REJECTED, PENDING or NEEDS HLD RE-REVIEW. Document Control's Status is metadata, never the verdict. A verdict repeated in section 1.1, the Recommendation or the Final Decision must agree with it; unticked options are not decisions, and a Status, Outcome or Decision line, or a ticked item, in any other section is not a verdict. Ignore fenced examples and HTML comments. Read Windows line endings too.
2. In Conditions for Approval, require **Conditions Recorded**: LISTED with a table containing ID, Kind, Condition, Status and Evidence, or NONE with no table or other condition content. The section ends at the next heading at its level or higher (hashes, then a space; `###1.5` and `##99.9 uptime` are not headings) or a thematic break (`---`, `***`, `___`, `* * *`), indented or not; anything after such a break before the next heading at that level or higher requires a manual check, because it would otherwise be dropped. Unknown fields, duplicate IDs, missing columns, placeholder rows, unsupported status values and conflicting declarations require a manual check. A conditional approval must record at least one BLOCKING condition.
3. Kind is BLOCKING or ADVISORY. Status is exactly OPEN, MET, NOT MET or CONTRADICTED. MET alone records completion and needs recorded evidence: a dash, TBD, TBC, N/A, "Not applicable", None, No, an ellipsis, or a value that starts by saying the work isn't done ("Not yet", "No evidence", "In progress", "Outstanding", pending, "awaiting …", "to be confirmed"), with or without emphasis or brackets, is no evidence, so it requires a manual check. Every other supported value leaves a blocking condition unresolved. Do not interpret prose, ticks, strikes, dates, evidence wording or separate tracking tables as completion. Compare IDs without case or leading zeros, so COND-01 and COND-1 identify the same condition.
4. A valid REJECTED, PENDING or NEEDS HLD RE-REVIEW record is not an approval: keep its decision and do not revive an older approval. For APPROVED and APPROVED WITH CONDITIONS, report every unresolved BLOCKING row as HIGH; advisory rows never become blocking.
5. A valid DLD review's HLD Condition Verification section must name exactly one HLD review/version on **HLD review checked**, or NONE when no HLD review was checked. Its table uses ID, Condition, Result and Evidence; Result has the same four exact status values. A named HLD with no blocking conditions needs no rows. Verification applies only in the same vendor/folder scope and only to the exact HLD review/version named, and comes from the DLD review's newest version or, while that is PENDING or unfinished (a Review Record 1 review whose verdict can't be read yet, such as an unfilled template or Final Decision), the last version before it that is neither. An unfinished version that names the HLD review, the newest or one passed on the way back, still sends it for a manual check. A review written before Review Record 1, or a version held in two files, ends that step back: its verification can't be read, and an earlier version's doesn't apply. A version reached by stepping past an unfinished one can keep an HLD condition open, but its MET closes nothing. While any DLD review's check of an HLD review can't be read, no DLD review's MET closes that HLD review's conditions. A MET row closes an HLD condition only when that DLD review's verdict is APPROVED or APPROVED WITH CONDITIONS; an OPEN, NOT MET or CONTRADICTED row keeps it open whatever the DLD review's verdict. A matching row otherwise decides over the HLD's own status; disagreeing checks leave it open. Invalid verification, IDs absent from the named HLD, or a DLD review naming it whose verdict can't be read require a manual check of the HLD review, and of the DLD review too when it is APPROVED or APPROVED WITH CONDITIONS. A manual check for verification still lists the review's own unresolved BLOCKING rows. Never apply these rows to the DLD's own identically numbered conditions.
6. A review with no **Review Record** line was written before this format. Read its verdict as earlier versions of this check did (the first `**Status**:`, `**Decision**:`, `**Verdict**:` or `**Outcome**:` line outside Document Control, a Verdict or Decision table row, then the first line of the Final Decision; where a line lists the options, the ticked one is the verdict, and a line still listing them all unticked gives none, so read on): REJECTED, PENDING or NEEDS RE-REVIEW leaves nothing to check, and so does APPROVED when its conditions section ("Conditions for Approval", "Conditions", "Approval Conditions" or "Blocking Conditions") lists nothing but a note that there are none, or advice: items under a label or sub-heading that starts "SHOULD Address", "SHOULD Consider", Advisory, Optional, Nice to have, Recommendation or Informational, or says non-blocking, and ADVISORY-nn items. These are the rules this check used before this format, kept unchanged for older reviews. APPROVED WITH CONDITIONS, APPROVED with conditions still listed ("APPROVED provided the conditions in 1.4 are met"), or no readable verdict, produces a HIGH manual-check finding, because its conditions can't be read safely. An unsupported format, unfilled record, malformed table or conflicting verdict also produces a HIGH manual-check finding under UNRESOLVED-COND. An APPROVED or APPROVED WITH CONDITIONS DLD review that names an HLD review written before this format gets a manual check that says so. Preserve template override precedence: do not overwrite custom templates or infer completion to make a legacy finding disappear. A manual check may be resolved by recording the review using the supported template format.
7. An unfinished newest revision must not silently clear earlier obligations. Its manual-check finding names the earlier versions whose obligations must be checked, including ones already marked SUPERSEDED. A newest version whose verdict is PENDING is a re-review in progress: step back through any PENDING versions before it and report the open blocking conditions of the last version that isn't PENDING (or that version's manual check), even if it is marked SUPERSEDED; if two files hold that version, report a manual check. When the newest version exists in two files, report a manual check unless every copy is retired, so a SUPERSEDED copy can't hide a live one. An explicitly retired newest revision remains retired. Do not select an older approval merely because a newer completed review rejected the design.

**Output per finding**:

```text
[HIGH] UNRESOLVED-COND: {filepath}
  Verdict: APPROVED WITH CONDITIONS
  Unresolved conditions: {count}
  Conditions:
    - {ID}: {complete condition wording}
  Action: Address the blocking conditions and record their exact statuses and evidence in the review
```

For unreadable or unfinished reviews, replace the verdict and condition list with `Review needs a manual check: {reason}` and name earlier versions when present. Do not claim that unreadable conditions are complete or invent their IDs or wording.

#### Rule 4: ORPHAN-REQ — Orphaned Requirements

**Scan**: All `ARC-*-REQ-*.md` files, cross-referenced with the ADR (`decisions/ARC-*-ADR-*-*.md`), HLD and DLD review (HLDR, DLDR) and traceability matrix (TRAC) documents in **every** project, including those outside a `PROJECT=` filter

**Project prefixes**: a requirement ID with a project number before it, `001:FR-029`, is project 001's FR-029, whichever project's document cites it. An ID with no prefix belongs to the project the citing document is in. So `001:FR-029` and `FR-029` are different requirements.

**Logic**:

1. For each project that has a REQ document:
   a. Skip a retired REQ document: its IDs belong to the live version's mapping, and an ID a later version dropped is not an orphan. A retired ADR, review or traceability matrix doesn't count as referencing a requirement
   b. Extract the requirement IDs the REQ document **states** (BR-xxx, FR-xxx, NFR-xxx, INT-xxx, DR-xxx): every ID of its own project that it mentions at least once other than as a citation, in any format (a heading, a bullet, a plain `FR-001: The system shall ...` line, any table cell). A citation is an ID after a label such as **Relates To**, **Derived From**, **Depends On**, **Traces To**, **Supersedes** or **Replaces**, or in a table row whose first cell is such a label, and an ID with another project's prefix, `001:FR-029`. An ID the document only cites is not one of its requirements
   c. Read every live ADR, HLDR, DLDR and TRAC document in all projects
   d. Search each for references to the requirement IDs, reading each reference with its project as above: in project 001's ADR, `FR-002` is 001's FR-002 and `002:FR-002` is 002's
   e. Identify requirement IDs that are NOT referenced by any ADR, design review or traceability matrix
   f. If orphaned requirements exist: **flag as MEDIUM severity**

**Note**: Not all requirements need a dedicated ADR. This rule flags the gap for awareness — the architect decides whether an ADR is needed.

**Output per finding**:

```text
[MEDIUM] ORPHAN-REQ: {project-dir}
  Requirements document: {filepath}
  Total requirements: {count}
  Requirements not referenced by any ADR, design review or traceability matrix: {count}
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
    Requirements not referenced by any ADR, design review or traceability matrix: 12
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
   Set each met condition's Status to MET with its evidence, or check the review by hand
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

The hook writes two files, so you write neither:

- **`docs/health.json`** feeds the dashboard on the site that `/arckit:pages` builds. A site can be public while its repository is private, so this file holds counts and no text from a document. Never add a file name, a message or an action to it. It leaves out what Git ignores, as the site does, and its ORPHAN-REQ counts take no coverage from an ignored project or document. If Git doesn't say what that is, the hook leaves the file as it was, and its output says why: tell the user.
- **`.arckit/memory/health/report.json`** holds every finding in full. It has the same shape, and each finding also has `file` (artifact filename), `message` (human-readable detail) and `action` (suggested remediation). It can quote your documents, so the hook puts a `.gitignore` beside it that keeps the folder out of Git.

If there was no hook data and you write `docs/health.json` yourself, keep to the schema below and leave out every project, document and external file that Git ignores, including as coverage for ORPHAN-REQ.

**Dashboard integration**: Run `/arckit:pages` after the health check to see health data on the governance dashboard.

**JSON schema** of `docs/health.json`:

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
          "rule": "STALE-RSCH"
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
- `byType` — finding counts per detection rule (always include every rule ID, using 0 for rules with no findings)
- `projects[]` — per-project breakdown; each entry includes the project directory ID, artifact count, and an array of findings
- Each finding has `severity` and `rule` (detection rule ID), and nothing else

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

Console output is the primary user-facing output. The two files in Step 5 are a side effect: one feeds the dashboard that `/arckit:pages` builds, and the other keeps the full report on your own machine.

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
