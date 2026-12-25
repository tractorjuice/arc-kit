# `/arckit:graph-report` — governance metrics dashboard

A read-only multi-project dashboard. Run it when you want a portfolio view: which projects are best-governed, which have weak traceability, which are missing compliance artifacts.

## Quick start

```text
/arckit:graph-report
```

No arguments. The command always scans every working project under `projects/` (excluding `000-global`).

## What you get

A console dashboard (no file written) with four sections:

### 1. Project Comparison

One row per project:

| Column | What |
|---|---|
| **Artifacts** | Count of `ARC-*.md` documents |
| **Cross-refs** | Count of cross-reference edges originating in the project |
| **Density** | Cross-refs per artifact (a traceability proxy) |
| **Universal readiness** | Fraction of the universal HIGH-severity doc types present |
| **Engaged regimes** | The regimes the project has documents for |

### 2. Coverage by Category

A matrix showing each project's doc-type coverage in each ArcKit category (Discovery, Planning, Architecture, Governance, Compliance, Operations, Procurement, Research, Reporting). Each cell shows `present / total (%)`.

### 3. Compliance Readiness (HIGH-severity doc types, per scheme)

For each project, one row per scheme, each listing which HIGH-severity doc types are present and which are missing. The types come from the doc-type registry:

- **Universal** is always scored: RISK, TRAC, CONF, PRIN-COMP, SECD and MMOD apply whatever the jurisdiction.
- **A regime row** (UK Gov, MOD, EU, France, UAE and the rest) appears when the project holds a document tagged for that regime. A UAE project is scored against the UAE types, not marked down for missing UK Gov or MOD documents.
- **Your `governance_framework` option fills in for a project with no regime of its own.** A project whose documents tie it to no regime takes the one the option names (`UK Gov`, `UAE Federal` or `AT Gov`; `Generic` names none), so a new UK Gov project sees its missing TCOP, DPIA and SVCASS before it writes any of them. The option never adds a row to a project whose documents already engage a regime, so a UAE project in the same repository stays UAE only. A value in the repository's `.arckit/config.json` follows the same rule.
- **An overlay's types count once you use the overlay.** A type written by an overlay command, such as an NHS, financial services or G-Cloud bid document, or the agent architecture (AASE) and Open Agile Architecture (OASEC) security documents, counts only when the project holds a document from that overlay. So a UK central-government row is TCOP, AIPB, ATRS, DPIA and SVCASS. `UAE Federal` and `AT Gov` also count the UAE and Austrian overlays' types, which those frameworks are built on.

`/arckit:pages` shows the same scores, from the same calculation, in its Project Health panel.

### 4. Cross-Reference Density Interpretation

A legend mapping density values to qualitative meaning:

| Density | Meaning |
|---|---|
| 0.0 | Isolated artifacts, traceability broken |
| 0.0–0.5 | Sparse — most artifacts stand alone |
| 0.5–1.5 | Moderate — typical for early-stage projects |
| 1.5–3.0 | Healthy — good traceability for a mature project |
| 3.0+ | Dense — every artifact references multiple others |

Density is `edges / nodes`. Edges are extracted from `ARC-NNN-XXX-vN.M` references inside artifact bodies during the graph scan.

## When to run it

- **Portfolio review** — when you have multiple projects and need to compare them.
- **Steering committee prep** — to show which projects are governance-ready and which need attention.
- **Onboarding** — to orient a new architect to the relative maturity of each project.
- **After bulk imports** — when you've added many artifacts and want to verify traceability is intact (look at density).

## Differences from related commands

| Command | Scope | Focus |
|---|---|---|
| `/arckit:graph-report` | All projects | Cross-project comparison + compliance readiness |
| `/arckit:navigator <project>` | Single project | "What's next" recommendation |
| `/arckit:analyze <project>` | Single project | Deep governance analysis (sections, requirements, principles, risks) |
| `/arckit:health` | All projects | Point-in-time rules (stale, forgotten, orphaned) |

`graph-report` is the highest-level view; `analyze` is the deepest single-project view.

## Limitations

- **No trend data**: this is a point-in-time snapshot. Future enhancements could compare against historical manifests for delta tracking.
- **Compliance readiness is a presence check, not a quality check**: a one-paragraph DPIA counts the same as a complete DPIA. Use `/arckit:analyze` for quality signals.
- **Density doesn't measure direction**: a doc that references many others scores the same as one referenced by many. For directional traceability, use `/arckit:traceability`.
- **A regime is engaged by any document tagged for it**: one stray document from another jurisdiction adds that regime's row. Remove or move the document if the regime doesn't apply.
- **The framework option reaches Claude Code only**: Codex and the other tools give the hooks no `governance_framework`, so there a regime row waits for the project's first document tagged for it.
