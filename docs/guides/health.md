# Health Check Guide

> **Guide Origin**: Official | **ArcKit Version**: [VERSION]

`/arckit:health` scans all ArcKit projects for stale research, forgotten ADRs, unresolved review conditions, orphaned artifacts, missing traceability, version drift, overdue reviews, long-running drafts and out-of-date generated views -- reporting findings to the console and writing counts to `docs/health.json` for the dashboard.

---

## Purpose

Architecture governance produces dozens of artifacts over weeks and months. Without regular health checks, projects accumulate governance debt:

- **Stale research** -- vendor pricing and market analysis older than 6 months leads to unreliable procurement decisions
- **Forgotten ADRs** -- decisions stuck in "Proposed" status create architectural ambiguity
- **Unresolved conditions** -- design reviews approved with conditions that are never formally resolved
- **Orphaned requirements** -- requirements not referenced by any ADR, design review or traceability matrix, lacking governance coverage
- **Missing traceability** -- ADRs without requirement references reduce audit confidence
- **Version drift** -- multiple artifact versions where the latest has gone stale
- **Unincorporated external files** -- new external documents not yet reflected in architecture artifacts
- **Overdue reviews** -- approved artifacts whose Next Review Date has passed
- **Long-running drafts** -- DRAFT artifacts left untouched for over a month
- **Out-of-date generated views** -- an arc42 description or SDD handover pack built from sources that have since changed

The `/arckit:health` command **performs a diagnostic scan** that:

- Applies ten detection rules across all projects and artifacts
- Assigns severity levels (HIGH, MEDIUM, LOW) to each finding
- Provides specific remediation actions for every issue
- Writes counts to `docs/health.json` for the dashboard that `/arckit:pages` builds
- Keeps every finding in full in `.arckit/memory/health/report.json`, which stays out of Git
- Runs as a lightweight, repeatable check suitable for daily or weekly use

---

## Inputs

| Artifact | Requirement | What It Provides |
|----------|-------------|------------------|
| Any ARC-* artifacts | Required (at least one) | Artifacts to scan for governance health issues |

> **Note**: This command scans existing artifacts -- it does not require specific artifact types. The more artifacts present, the more comprehensive the health check. If no `projects/` directory or ARC-* artifacts exist, the command reports an error with guidance.

---

## Command

```bash
/arckit:health
```

### Arguments

| Argument | Required | Default | Description |
|----------|----------|---------|-------------|
| PROJECT | No | All projects | Restrict scan to a single project (e.g., `001-payment-gateway`) |
| SEVERITY | No | LOW | Minimum severity to report: `HIGH`, `MEDIUM`, or `LOW` |
| SINCE | No | Today | Override staleness baseline date in `YYYY-MM-DD` format |

```bash
# Scan a specific project
/arckit:health PROJECT=001-payment-gateway

# Show only high-severity issues
/arckit:health SEVERITY=HIGH

# Check what will be stale by a future date
/arckit:health SINCE=2026-06-01
```

Outputs: a console report and two files. No project governance artifacts are created.

| File | What it holds |
|------|---------------|
| `docs/health.json` | Counts for the dashboard: each project's findings by rule and severity. A site can be public while its repository is private, so the file has no file names and no text from your documents, and it leaves out what Git ignores. If Git doesn't say what that is, the file stays as it was. |
| `.arckit/memory/health/report.json` | Every finding in full. A finding can quote a document, so the folder has a `.gitignore` that keeps it out of Git. |

ArcKit 6.28.0 and earlier put every finding in full in `docs/health.json`. If you published a site with one of those versions, run `/arckit:pages` again, then commit and push `docs/`. Older versions of the file stay in the repository's Git history, where anyone who can read the repository can still find them.

---

## Detection Rules

| ID | Rule | Severity | Threshold |
|----|------|----------|-----------|
| STALE-RSCH | Stale Research | HIGH | Research documents with last modified date > 6 months old, unless retired |
| FORGOTTEN-ADR | Forgotten ADR | HIGH | ADR with "Proposed" status for > 30 days with no review activity |
| UNRESOLVED-COND | Unresolved Conditions | HIGH | Open blocking rows in a versioned review record, or a review that needs a manual check: an older one that approved with conditions or has no readable verdict, or an incomplete or conflicting record |
| STALE-EXT | Unincorporated External Files | HIGH | External file in `external/` newer than all ARC-* artifacts in the same project |
| ORPHAN-REQ | Orphaned Requirements | MEDIUM | Requirements a REQ document defines that no ADR, design review or traceability matrix in any project references (`001:FR-029` is project 001's FR-029), unless their REQ document is retired |
| MISSING-TRACE | Missing Traceability | MEDIUM | ADR documents that do not reference any requirement ID |
| REVIEW-OVERDUE | Overdue Review | HIGH | Document Control Next Review Date is in the past, on an artifact that is neither DRAFT nor retired |
| STALE-DRAFT | Long-running Draft | MEDIUM | DRAFT artifact unchanged for > 30 days (override with `STALE_DRAFT_DAYS=N`). Not reported for a document whose status only its own command sets, such as the food safety overlay's documents, which only its sign-off command changes |
| STALE-VIEW | Out-of-date Generated View | MEDIUM | An artifact with a Source Artefacts table (such as an arc42 description) cites a source, including the global architecture principles, that now has a newer version, or omits a later instance of a type it cites |
| VERSION-DRIFT | Version Drift | LOW | Two or more versions of the same document in use, where the latest is > 3 months old |

An artifact is retired when the first word of its Document Control status is `SUPERSEDED` or `ARCHIVED`, or, for an ADR only, `Rejected` or `Deprecated`. When the newest version of a document is retired, every older version is too. A retired artifact is kept for the record: no rule reports it, and a retired ADR or review doesn't count as covering a requirement. You don't need to re-date it to clear a finding.

---

## Review condition records

New HLD and DLD reviews use **Review Record**: `1`, one **Review Verdict**, and a Conditions for Approval table with ID, Kind, Condition, Status and Evidence. Status is exactly OPEN, MET, NOT MET or CONTRADICTED. Only MET records completion and requires evidence; obligation wording, ticks, strikes and separate tracking tables do not close a condition. Advisory rows do not block approval. **Conditions Recorded**: NONE, with no table, explicitly records that no conditions were set.

A DLD review's HLD Condition Verification table applies only to the exact HLD review/version it names, within the same vendor/folder scope. Its Result values use the same four statuses. A negative verification keeps the HLD condition open even when its original row says MET. Invalid or incomplete verification requires a manual check.

An older review (one with no **Review Record** line) that approved with conditions or has no readable verdict, an unfilled template, an unknown status, MET with no evidence (a dash, TBD, N/A, None, "Not yet", "In progress", pending), a duplicate ID, content after a thematic break in the conditions section, and conflicting verdicts raise a HIGH UNRESOLVED-COND finding requesting a manual check. An older review that is REJECTED, PENDING or NEEDS RE-REVIEW raises none, and nor does one that is APPROVED with no conditions listed (advisory items don't count). The command does not rewrite documents or custom templates. Check the review and obligations by hand, or migrate the recorded outcome to the supported template format. Do not mark a condition MET merely to clear the finding.

An unfinished newest revision raises a finding naming earlier versions whose obligations still need checking, including earlier versions already marked SUPERSEDED. A completed rejected replacement retains its rejection; health does not fall back to an older approval. ARCHIVED or SUPERSEDED on the newest version explicitly retires the series.

---

## Workflow Position

The health check is a utility command that sits alongside the main workflow, providing ongoing governance monitoring:

```text
┌──────────────────────────────────────────┐
│         Any artifact creation            │
│  (requirements, ADRs, research, etc.)    │
└────────────────────┬─────────────────────┘
                     │
                     ▼
          ┌─────────────────────┐
          │   /arckit:health    │  (run periodically)
          └──────────┬──────────┘
                     │
        ┌────────────┼────────────────┐
        ▼            ▼                ▼
 ┌────────────┐ ┌──────────┐  ┌──────────────┐
 │  /arckit   │ │ /arckit  │  │   /arckit    │
 │  .research │ │ .adr     │  │.traceability │
 │ (refresh)  │ │ (review) │  │   (fix)      │
 └────────────┘ └──────────┘  └──────────────┘
```

**Best Practice**: Run the health check regularly -- before governance gates, after completing a batch of artifacts, or on a schedule using `/loop 30m /arckit:health SEVERITY=HIGH`.

---

## Example Usage

### Scan All Projects

```bash
/arckit:health
```

### Scan a Specific Project

```bash
/arckit:health PROJECT=001-payment-gateway
```

### High-Severity Issues Only

```bash
/arckit:health SEVERITY=HIGH
```

### Future Staleness Check

```bash
# What will be stale by June?
/arckit:health SINCE=2026-06-01
```

### Continuous Monitoring

```bash
# Run every 30 minutes during architecture sessions
/loop 30m /arckit:health SEVERITY=HIGH
```

---

## Tips

- **Run before governance gates**: Always run a health check before architecture review boards or procurement decisions to ensure no stale data or unresolved conditions are overlooked.

- **Use SEVERITY filtering for triage**: Start with `SEVERITY=HIGH` to address critical issues first, then work down to MEDIUM and LOW findings.

- **Combine with /arckit:pages**: The health check writes `docs/health.json` automatically. Run `/arckit:pages` afterwards to see health data on your governance dashboard.

- **Not all findings require action**: ORPHAN-REQ and MISSING-TRACE findings are flagged for awareness. The architect decides whether ADR coverage or traceability links are needed for each case.

- **Use SINCE for planning**: The `SINCE` parameter lets you preview what will become stale by a future date, useful for scheduling research refreshes or review meetings.

- **This is diagnostic, not analytical**: For deeper governance analysis that produces a formal report, use `/arckit:analyze` instead. The health check is lightweight and repeatable; the analyze command is comprehensive and artifact-producing.

---

## Follow-On Commands

After reviewing health check findings, typical next steps include:

| Command | Purpose |
|---------|---------|
| `/arckit:analyze` | Perform deeper governance analysis producing a formal report |
| `/arckit:conformance` | Systematic conformance checking against standards |
| `/arckit:research` | Refresh stale research documents flagged by STALE-RSCH |
| `/arckit:adr` | Create or review ADRs for forgotten decisions or orphaned requirements |
| `/arckit:traceability` | Fix missing traceability links between ADRs and requirements |

---

## Output Example

```text
========================================
  ArcKit Artifact Health Report
  Scanned: 2026-03-08
  Projects scanned: 3
  Artifacts scanned: 42
========================================

SUMMARY
-------
  HIGH:   3 findings
  MEDIUM: 5 findings
  LOW:    1 finding
  TOTAL:  9 findings

FINDINGS BY TYPE
----------------
  STALE-RSCH:       1
  FORGOTTEN-ADR:    1
  UNRESOLVED-COND:  1
  STALE-EXT:        0
  REVIEW-OVERDUE:   0
  ORPHAN-REQ:       3
  MISSING-TRACE:    2
  STALE-DRAFT:      0
  STALE-VIEW:       0
  VERSION-DRIFT:    1

PROJECT: 001-payment-gateway
  Artifacts scanned: 15

  [HIGH] STALE-RSCH: research/ARC-001-RSCH-001-v1.0.md
    Last modified: 2025-06-15 (266 days ago)
    Action: Re-run /arckit:research to refresh pricing and vendor data

  [HIGH] FORGOTTEN-ADR: decisions/ARC-001-ADR-003-v1.0.md
    Status: Proposed since 2025-12-01 (97 days without review)
    Action: Schedule architecture review or accept/reject the decision

  [MEDIUM] ORPHAN-REQ: ARC-001-REQ-v2.0.md
    Total requirements: 45
    Requirements not referenced by any ADR, design review or traceability matrix: 12
    Examples: FR-015, FR-016, NFR-P-003, NFR-SEC-008, INT-005
    Action: Review whether these requirements need architectural decisions

PROJECT: 002-data-platform
  Artifacts scanned: 8
  No issues found.

RECOMMENDED ACTIONS (prioritised)
----------------------------------
1. [HIGH] Address 1 stale research document
   Run: /arckit:research for affected projects
2. [HIGH] Review 1 forgotten ADR
   Schedule architecture review meeting
3. [MEDIUM] Check 3 orphaned requirement sets
   Run: /arckit:adr for requirements needing decisions
```
