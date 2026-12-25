# Artifact Health Guide

> **Guide Origin**: Official | **ArcKit Version**: [VERSION]

The `/arckit:health` command scans your projects for governance artifacts that need attention. This guide explains what each finding type means, why the thresholds exist, and how to resolve each issue.

## Overview

Architecture governance artifacts have a shelf life. Research data goes stale, decisions get forgotten, review conditions go unresolved, and traceability links break as projects evolve. The health command performs a quick, non-destructive scan to surface these issues before they become problems.

**Retired artifacts**: an artifact is retired when the first word of its Document Control status is `SUPERSEDED` or `ARCHIVED`, or, for an ADR only, `Rejected` or `Deprecated`. When the newest version of a document is retired, so is every older version: writing v1.1 `Rejected` retires the ADR's v1.0 `Proposed`. It is kept for the record and no longer maintained, so no finding is raised on it, and a retired ADR, review or traceability matrix doesn't count as covering a requirement. Retiring an artifact is enough to clear its findings; you don't need to re-date it.

**Key principle**: The health check is a diagnostic tool, not a governance artifact. It outputs to the console and writes two files: counts for the dashboard in `docs/health.json`, and every finding in full in `.arckit/memory/health/report.json`, which stays out of Git. It does not create project governance artifacts. Run it frequently — before governance gates, at the start of a sprint, or as part of your regular project hygiene.

---

## Finding Types

### STALE-RSCH — Stale Research

**Severity**: HIGH

**What it means**: A research document (`ARC-*-RSCH-*.md`) that is not retired has not been updated in over 6 months. Research documents contain vendor pricing, feature comparisons, market analysis, and technology assessments that change rapidly.

**Why it matters**: Procurement decisions based on stale research risk cost overruns, missed alternatives, and selecting vendors whose offerings have materially changed. SaaS pricing, in particular, can shift quarterly.

**How to resolve**:

1. Run `/arckit:research` to generate a fresh research document
2. Compare the new findings against the original to identify material changes
3. If the original research is still valid (rare for pricing data), update the Document Control "Last Modified" date to acknowledge the review

**Example scenario**: Your team selected a cloud database vendor 8 months ago based on pricing in the RSCH document. Since then, the vendor has introduced a new pricing tier that is 30% cheaper for your workload — but no one checked.

---

### FORGOTTEN-ADR — Forgotten ADR

**Severity**: HIGH

**What it means**: An Architecture Decision Record has been in "Proposed" status for more than 30 days without being reviewed, accepted, or rejected.

**Why it matters**: Proposed ADRs represent architectural decisions that someone thought were important enough to document but that no one has formally evaluated. Teams may be proceeding with conflicting assumptions, or the decision may be blocking downstream work.

**How to resolve**:

1. Schedule an architecture review meeting to discuss the proposed ADR
2. After review, update the ADR status to "Accepted", "Rejected", or "Superseded"
3. If the ADR is no longer relevant, change status to "Deprecated" with an explanation

**Example scenario**: An engineer proposed switching from REST to gRPC for internal service communication 6 weeks ago. The ADR sits in "Proposed" status while two teams build new services — one using REST, one using gRPC — because no decision was formally made.

---

### UNRESOLVED-COND — Unresolved Review Conditions

**Severity**: HIGH

**What it means**: An HLD or DLD review approved the design with conditions, and one or more of its blocking conditions isn't recorded as met. The conditions were requirements for the approval to be valid. The check reads the review's record: the **Review Verdict** line in section 1.1 and the conditions table under Conditions for Approval. It also reports a review it can't read for certain, so that someone checks it by hand:

- a review written before the current template (it has no **Review Record** line) whose verdict is APPROVED WITH CONDITIONS, or has no verdict it can read. An older review that is REJECTED, PENDING or NEEDS RE-REVIEW isn't reported, and nor is one that is APPROVED with no conditions listed (advisory items don't count);
- a record left unfilled, or with a table it can't read, a status it doesn't know, MET with no evidence, or two verdicts that disagree;
- a re-review still PENDING (or several in a row), while the last completed version before it has open conditions, which still apply.

**Why it matters**: "Approved with conditions" is a conditional pass — it means the architecture can proceed but specific changes are mandatory. If conditions are never addressed, the design ships with known gaps that the review board explicitly flagged.

**How to resolve**:

1. Read the specific conditions listed in the review document
2. For each condition:
   - If it has been met, set its Status cell to exactly `MET` and say what shows it in the Evidence cell ("DR runbook v2, section 4"). Nothing else closes a condition: not a tick, a strike-through, "Resolved" or "Done" in the Status cell, or a separate tracking table. Evidence of a dash, "TBD", "N/A", "None", "Not yet", "In progress" or "pending" isn't evidence, so the review is sent for a manual check. Any qualification goes in the Evidence cell; if work remains, the Status stays OPEN (or NOT MET, or CONTRADICTED)
   - For an HLD review's conditions, `/arckit:dld-review` names the HLD review it checked on its **HLD review checked** line and records a Result (MET, NOT MET, OPEN or CONTRADICTED, with no tick or cross) for each blocking condition in its HLD Condition Verification table (section 2.4). Where it has a row for a condition, that row decides, with one limit: MET counts only from a DLD review that was APPROVED or APPROVED WITH CONDITIONS, so a draft or rejected DLD review can't close an HLD condition, though its NOT MET, OPEN or CONTRADICTED still keeps one open. While a DLD re-review is PENDING or unfinished, such as one still showing the template's placeholders, the check uses the last version before it that is neither. When it steps past an unfinished version, the earlier version's NOT MET, OPEN or CONTRADICTED still keeps a condition open, but its MET can't close one. An unfinished version that names the HLD review sends it for a manual check, and while any DLD review's check of the HLD review can't be read, no MET closes its conditions, so the manual check lists every one still open. The check reads it only for the exact version it names, and only from a DLD review in the same folder as the HLD review (or its `reviews/` subfolder): two vendors' HLD reviews can share a document ID, so move reviews kept elsewhere into one folder
   - If addressed in implementation but not documented: record it the same way, with the evidence ("DLD v2.0, section 4.3")
   - If the check asks for a manual check: read the reason it gives. For an older review, check its conditions by hand, then either record them in the current template (re-run `/arckit:hld-review` or `/arckit:dld-review`, or fill in a copy of the template) or mark the review SUPERSEDED once a newer one replaces it
3. Optionally, schedule a follow-up review with `/arckit:hld-review` or `/arckit:dld-review`

**Example scenario**: The HLD review approved the payment gateway design with two conditions: (1) add a circuit breaker pattern for external API calls, and (2) document the failover strategy. Three months later, neither condition has been addressed, and the DLD is being written without them.

---

### ORPHAN-REQ — Orphaned Requirements

**Severity**: MEDIUM

**What it means**: Requirements a REQ document defines, on a line that starts with the ID (a heading, a bold label or list item such as `- **DR-001**: ...`, or the first cell of a table row), are not referenced by any ADR, design review or traceability matrix in any project, and the REQ document is not retired. An ID the REQ document only cites isn't one of its requirements. These requirements exist in isolation without documented architectural decisions explaining how they will be satisfied.

**Project prefixes**: `001:FR-029` is project 001's FR-029, whichever project's document cites it; an ID with no prefix belongs to the citing document's own project. So an ADR in project 001 that cites `002:FR-002` covers project 002's FR-002, not 001's. The other projects' documents are read for this even with `PROJECT=`.

**Why it matters**: Not every requirement needs a dedicated ADR — straightforward requirements may be adequately covered by design reviews or traceability matrices. However, complex or contentious requirements benefit from explicit architectural decisions. This finding flags the gap for the architect to assess.

**How to resolve**:

1. Review the list of orphaned requirements
2. For each one, ask: "Does this requirement involve a non-trivial architectural choice?"
   - **If yes**: Create an ADR with `/arckit:adr` documenting the decision
   - **If no**: The requirement is likely covered by general design — no action needed
3. Run `/arckit:traceability` to generate a full traceability matrix showing how requirements connect to designs

**Example scenario**: The project has 45 requirements, but only 8 ADRs exist. Most functional requirements (FR-xxx) are straightforward, but NFR-SEC-008 (encryption key management) and INT-005 (third-party API authentication) involve significant architectural choices that should be documented as decisions.

---

### MISSING-TRACE — Missing Traceability

**Severity**: MEDIUM

**What it means**: An ADR does not reference any requirement ID (BR-xxx, FR-xxx, NFR-xxx, INT-xxx, DR-xxx). The decision exists but is not linked back to the requirements it addresses.

**Why it matters**: Traceability is a governance best practice. ADRs without requirement references are harder to audit, harder to assess for impact when requirements change, and may indicate decisions made without clear justification.

**How to resolve**:

1. Open the flagged ADR
2. Identify which requirements motivated the decision
3. Add references in the ADR body (e.g., "This decision addresses FR-015 and NFR-P-003")
4. Run `/arckit:traceability` to validate the full traceability chain

**Example scenario**: ADR-005 documents the decision to use PostgreSQL as the primary database. The ADR explains the reasoning well, but does not reference DR-001 (relational data storage) or NFR-P-002 (query performance <100ms). Adding these references makes the decision auditable.

---

### STALE-EXT — Unincorporated External Files

**Severity**: HIGH

**What it means**: One or more files in a project's `external/` directory have a modification time newer than the most recent `ARC-*` artifact in the same project. These external files — API specifications, compliance reports, PoC results, vendor documents — contain information that has not yet been reflected in the project's architecture artifacts.

**Why it matters**: External files are placed in `external/` specifically to inform architecture decisions. When a new API spec arrives or a compliance report is updated, the existing requirements, diagrams, risk registers, and other artifacts may no longer accurately represent the current state. Governance decisions made on outdated artifacts create risk — particularly for procurement, security, and compliance.

**How to resolve**:

1. Review each flagged external file to understand what changed
2. The health report includes recommended commands per file based on filename patterns (e.g., `*api*` files suggest `/arckit:requirements`, `/arckit:data-model`, `/arckit:diagram`)
3. Re-run the recommended commands, pointing them to the new external content
4. After updating artifacts, the external files will no longer be flagged (their mtime will be older than the newly generated artifacts)

**Example scenario**: A penetration test report (`pentest-report-q1.pdf`) is added to `external/` after the security assessment was written. The existing `ARC-001-SECD-v1.0.md` does not account for the findings in the new report. The STALE-EXT finding flags this gap and recommends re-running `/arckit:secure` and `/arckit:dpia` to incorporate the pentest results.

---

### STALE-VIEW — Out-of-date Generated View

**Severity**: MEDIUM

**What it means**: A generated view, an artifact with a Source Artefacts table such as an arc42 description or an SDD handover pack, was built from sources that have since changed. Either a source it cites now has a newer version, or a document of a type it cites (such as an ADR) exists that its table does not list. Cited global sources count too: when the architecture principles in `000-global` move to a new version, every view built from the old one is flagged.

**Why it matters**: A view summarises its sources and records the versions it read. Once a source moves on, the view describes an architecture its evidence no longer supports, and readers who rely on the view (reviewers, suppliers, a delivery team) work from out-of-date information.

**How to resolve**:

1. Re-run the command named in the finding, for example `/arckit:arc42` for an arc42 description
2. The command writes the next version beside the old one, and its Source Artefacts table records the current sources
3. Do not edit the old view by hand: the sources are authoritative, and a regenerated view keeps the citations correct

**Example scenario**: The arc42 description `ARC-001-ARC42-v1.0.md` was assembled from `ARC-001-REQ-v1.0` and two ADRs. The requirements have since moved to v1.1 and a third ADR has been accepted. STALE-VIEW lists both and recommends re-running `/arckit:arc42`.

---

### REVIEW-OVERDUE — Overdue Review

**Severity**: HIGH

**What it means**: An artifact's Document Control `Next Review Date` is in the past. Drafts and retired artifacts are skipped, because a review schedule applies only to an artifact in use.

**Why it matters**: The review cycle is a governance commitment recorded in Document Control. An approved or published artifact past its review date is still treated as authoritative, but nobody has checked that it still matches reality.

**How to resolve**:

1. Run the review the date calls for
2. If the artifact still holds, bump the version and refresh its Document Control dates, including `Next Review Date`
3. If it is no longer in use, archive it

**Example scenario**: The architecture principles were approved a year ago with a 12-month review cycle. The Next Review Date passed last week, and two new projects are about to cite them.

---

### STALE-DRAFT — Long-running Draft

**Severity**: MEDIUM

**What it means**: An artifact has `Status: DRAFT`, and its `Last Modified` date (or `Created Date`, if that is missing) is more than 30 days old. Set `STALE_DRAFT_DAYS=N` to use a different threshold. Document types whose status only their own command sets, such as a sign-off command, are skipped.

**Why it matters**: A draft left untouched for a month is usually stalled work, abandoned scaffolding, or a decision that events have overtaken. Readers may still be treating it as settled.

**How to resolve**:

1. Decide whether the draft is still needed
2. If it is ready, promote it to `IN_REVIEW` or `APPROVED`
3. If work is continuing, bump the version; if it has been abandoned, archive it

**Example scenario**: A data model was drafted at project kick-off six weeks ago and never reviewed. The backlog is now being written from it.

---

### VERSION-DRIFT — Version Drift

**Severity**: LOW

**What it means**: Two or more versions of the same document are in use, and the latest has not been updated in over 3 months. Versions are counted per document, so `ARC-001-ADR-001` and `ARC-001-ADR-002` are two documents, and retired versions don't count. This suggests the artifact was being actively iterated but the iteration has stalled.

**Why it matters**: Version drift can indicate abandoned revisions, teams working from outdated versions, or simply a completed artifact that has accumulated old versions. The risk is low but worth periodic review.

**How to resolve**:

1. Check whether the latest version is still the authoritative document
2. If the latest version is current and complete: no action needed (the age is acceptable)
3. If older versions are superseded: mark them `SUPERSEDED` or `ARCHIVED`. Once fewer than two versions are in use, the finding clears
4. If the latest version is incomplete: either complete it or revert to the last stable version

**Example scenario**: The requirements document exists in v1.0, v1.1, and v2.0. Version 2.0 was created 4 months ago during a major scope change but was never completed. The team is still referencing v1.1 without realising v2.0 exists.

---

## Staleness Thresholds

| Finding Type | Threshold | Rationale |
|-------------|-----------|-----------|
| Stale Research | 6 months | Vendor pricing, SaaS features, and market conditions change materially within 6 months. Procurement decisions require current data. |
| Forgotten ADR | 30 days | Architecture decisions should be reviewed within one or two sprint cycles. 30 days provides a generous buffer. |
| Unresolved Conditions | Any age | Conditions are requirements for the approval to be valid. There is no safe period to defer them. |
| Orphaned Requirements | Any age | Flagged for awareness. The architect decides whether ADR coverage is needed based on requirement complexity. |
| Missing Traceability | Any age | Traceability is a best practice for auditability. Missing references should be added as part of regular governance hygiene. |
| Unincorporated External Files | Any age | External files newer than all artifacts indicate content not yet reflected in governance artifacts. No safe deferral window. |
| Out-of-date Generated View | Any newer source | A view records the versions it was built from, so any newer source is a precise signal; regenerating it is cheap. |
| Overdue Review | Past the `Next Review Date` | The review date is a commitment recorded in Document Control. Once it passes, the artifact is in use without the check it promised. |
| Long-running Draft | 30 days (`STALE_DRAFT_DAYS=N` to change) | A draft untouched for a month has usually stalled or been overtaken. |
| Version Drift | 3 months | Multiple versions indicate active iteration. Three months of inactivity suggests the iteration has stalled or been abandoned. |

---

## Usage Examples

### Daily Hygiene Check

```bash
/arckit:health
```

Quick scan across all projects. Run this at the start of a session to see what needs attention.

### Pre-Gate Check

```bash
/arckit:health PROJECT=001-payment-gateway SEVERITY=HIGH
```

Before a governance gate, check a specific project for high-severity issues only. Any HIGH findings should be resolved before proceeding.

### Planning Ahead

```bash
/arckit:health SINCE=2026-06-01
```

Project forward — "what will be stale by June?" Useful for planning refresh cycles and scheduling reviews.

---

## Relationship to /arckit:analyze

The health check and the analyse command serve different purposes:

| Aspect | `/arckit:health` | `/arckit:analyze` |
|--------|------------------|-------------------|
| **Scope** | Cross-project staleness and hygiene | Single-project deep governance analysis |
| **Output** | Console only (diagnostic) | Saved to `ARC-*-ANAL-*.md` (governance artifact) |
| **Depth** | Metadata scan (dates, statuses, references) | Content analysis (quality, compliance, traceability) |
| **Speed** | Quick (seconds) | Thorough (minutes) |
| **Use case** | Regular hygiene, pre-gate checks | Formal governance reviews, audit preparation |

**Recommended workflow**: Run `/arckit:health` frequently for quick checks. Run `/arckit:analyze` before formal gates or when the health check reveals issues that need deeper investigation.

---

## Customising Thresholds

One threshold can be set today: `STALE_DRAFT_DAYS=N` changes the STALE-DRAFT threshold for a run (default 30 days):

```bash
/arckit:health STALE_DRAFT_DAYS=14
```

A future release will support a `.arckit/health-config.yaml` file to override the other default thresholds:

```yaml
# .arckit/health-config.yaml (planned — not yet implemented)
thresholds:
  stale-research-days: 90      # Default: 180
  forgotten-adr-days: 14       # Default: 30
  version-drift-days: 60       # Default: 90

exclude:
  projects:
    - 000-global               # Always excluded
    - 999-archive              # Skip archived projects
  types:
    - PRES                     # Presentation decks don't need freshness checks
```

Until this is implemented, the built-in thresholds apply to the other rules. If you need different thresholds, specify the `SINCE` argument to shift the baseline date.
