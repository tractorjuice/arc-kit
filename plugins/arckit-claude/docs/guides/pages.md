# GitHub Pages Generator Playbook

> **Guide Origin**: Official | **ArcKit Version**: [VERSION]

`/arckit:pages` generates a GitHub Pages documentation site that displays all project documents with Mermaid diagram support.

---

## Inputs

| Artefact | Purpose |
|----------|---------|
| Repository structure | Scans for all ArcKit artifacts |
| `projects/000-global/` | Global documents (principles) |
| `projects/*/` | All project documents |

---

## Command

```bash
/arckit:pages Generate documentation site for this repository
```

You can run Pages from a subfolder. It uses the nearest `projects/` folder with a numbered project, here or in a folder above, and looks no higher than the Git repository or worktree you started the session in. If that has no ArcKit project, Pages writes nothing, leaves the site of any repository around it alone and tells you so. Your `projects/` folder, a project folder or a project's `external/` folder can be a repository of its own, such as a submodule: from there, Pages still finds the ArcKit repository. A Git worktree below `external/` is the exception: Pages treats it as separate. If you reach a folder through a link, Pages goes by the repository the folder is really in.

Output:

- `docs/index.html` - Main documentation site
- `docs/manifest.json` - Document index
- `docs/health.json` - Counts for the dashboard's health panel. Written by `/arckit:health`, so only there once you have run it.
- `docs/llms.txt` - only with `LLMS=true`: an index for AI agents and crawlers ([llmstxt.org](https://llmstxt.org/) format) linking to every artifact, guide, and project. Without the flag, an `llms.txt` an earlier run generated is removed. Hand-curated `docs/llms.txt` files (without the ArcKit generation marker) are never touched.
- `docs/telemetry.json` - Session telemetry rollup (newer-first, capped at 50 sessions). Written by the `session-learner.mjs` Stop hook when `docs/` exists; powers the dashboard's Session Telemetry + Recent Sessions panels.

### Confidentiality

A governance site can hold client-confidential or live-tender material, so the command is cautious by default:

- **Nothing is published by the command.** It writes files to `docs/` only. They go public when you commit and push them and the repository is public or GitHub Pages is on.
- **The index lists your documents without repeating what they say.** For each one, `docs/manifest.json` holds the title and path, the owner, status, classification and dates, and the requirement and document IDs in it. A GitHub Pages site can be public while its repository is private, so check that everyone may see those details.
- **Those details come from the document's own table**: the one with its Document ID, or else its Document Control section or a table above its first section. It has to show as a table in a Markdown viewer, so it needs a line of dashes (`|---|---|`) under its first row. If the document has no such table, they stay empty.
- **The health panel gets counts only.** `docs/health.json` holds each project's findings by rule and severity. What a finding says can quote a document, so it goes to `.arckit/memory/health/report.json`, which stays out of Git.
- **Update a site made with ArcKit 6.28.0 or earlier.** Those versions also copied rows from tables in your documents into the index, and put every health finding in full in `docs/health.json`. Run `/arckit:pages` again, then commit and push `docs/`. Older versions of both files stay in the repository's Git history, where anyone who can read the repository can still find them.
- **The vendor ranking is opt-in.** The ranked summary of `vendors/scores.json` (vendor names, weighted totals, category averages) goes into `docs/manifest.json` only with `VENDOR_SCORES=true`.
- **`llms.txt` is opt-in.** An index built for AI crawlers is written only with `LLMS=true`.
- **Every run reports what it indexed**: how many artefacts and vendor documents went into `docs/`, which artefacts are marked above OFFICIAL in their Document Control, and whether the ranking and `llms.txt` were included. It knows the equivalent levels in ArcKit's other classification schemes too (Australia, Austria, Canada, France, the Netherlands, the UAE and the United States), such as `OFFICIAL:Sensitive` or `Diffusion Restreinte`. It may miss a marking from any other scheme, so check those documents yourself.
- **To keep a project or a file out of the site completely**, make Git ignore it. Pages leaves it out, also when a link leads to it. A file that is already in Git still counts, so take it out of Git first. In a folder linked in from another repository, and in a project kept as a repository of its own when the ArcKit folder isn't in Git, Pages reads that repository's own ignore rules, and a file they name stays out even if it is in Git. If Git doesn't say which files it ignores, for example because it isn't installed, Pages writes nothing and tells you why.

```bash
/arckit:pages LLMS=true VENDOR_SCORES=true   # include both opt-in outputs
```

Guide grouping metadata is sourced from `config/guide-groups.mjs`. The
manifest includes each guide's functional `category`, top-level `section`,
optional overlay/community `pack`, lifecycle `status`, plus
`guideSectionOrder` and `guideCategoryOrder` for deterministic UI sorting.
The fallback `Other / Uncategorised` section is reserved for guides without an
explicit mapping.

The site copies the core ArcKit guides into `docs/guides/`, plus the guides of
each overlay you have installed, for you or for this repository. Each overlay
ships the guides for its own commands, so a French or TOGAF guide appears only
when that overlay is installed.

---

## Generated Site Features

| Feature | Description |
|---------|-------------|
| Dashboard | Governance overview with KPI cards, charts, and coverage metrics (default landing page) |
| Document Map | Every document as a box and every cross-reference as a line, by category or by week (see [Document Map](#document-map)) |
| Sidebar Navigation | Collapsible tree of all projects and documents |
| Markdown Rendering | Full GitHub-flavored markdown support |
| Mermaid Diagrams | Auto-rendered diagram visualizations |
| GOV.UK Styling | Professional government design system |
| Mobile Responsive | Works on all screen sizes |
| Document Caching | Fast navigation between documents |

---

## Document Categories

| Category | Artifacts Included |
|----------|-------------------|
| Discovery | Requirements, Stakeholder Drivers, Research |
| Planning | SOBC, Project Plan, Roadmap, Backlog |
| Architecture | Principles, HLD, DLD, Data Model, Wardley Map |
| Governance | Risk Register, Traceability Matrix |
| Compliance | TCoP, Secure by Design, AI Playbook, ATRS, DPIA |
| Operations | ServiceNow, DevOps, MLOps, FinOps |
| Procurement | SoW, Evaluation Criteria, Vendor Documents |
| Diagrams | All architecture diagrams (Mermaid) |
| Decisions | Architecture Decision Records |

---

## Manifest Structure

```json
{
  "generated": "2026-01-22T10:30:00Z",
  "repository": {
    "owner": "org-name",
    "name": "repo-name",
    "branch": "main"
  },
  "global": [...],
  "projects": [
    {
      "id": "001-project-name",
      "name": "Project Name",
      "documents": [...],
      "diagrams": [...],
      "decisions": [...],
      "vendors": [...]
    }
  ]
}
```

---

## Enabling GitHub Pages

| Step | Action |
|------|--------|
| 1 | Go to repository Settings |
| 2 | Navigate to Pages section |
| 3 | Set Source to "Deploy from a branch" |
| 4 | Set Branch to `main` and folder to `/docs` |
| 5 | Save |

Site available at: `https://{owner}.github.io/{repo}/`

---

## One-Page Workflow

| Phase | Key Activities | ArcKit Commands |
|-------|----------------|-----------------|
| Discovery | Document requirements and stakeholders | `/arckit:requirements`, `/arckit:stakeholders` |
| Design | Create architecture artifacts | `/arckit:hld-review`, `/arckit:diagram` |
| Compliance | Assess against standards | `/arckit:tcop`, `/arckit:secure` |
| Publish | Generate documentation site | `/arckit:pages` |

---

## Mermaid Diagram Support

The generated site automatically renders Mermaid diagrams:

````markdown
```mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Action]
    B -->|No| D[End]
```
````

Supported diagram types:

- Flowcharts
- Sequence diagrams
- C4 diagrams (Context, Container, Component)
- Class diagrams
- State diagrams
- Entity relationship diagrams
- Gantt charts

---

## Technical Stack

| Component | Library | Version |
|-----------|---------|---------|
| Styling | GOV.UK Frontend | 5.13.0 |
| Markdown | marked.js | 15.0.6 |
| Diagrams | mermaid.js | 12.4.1 |

All libraries loaded from CDN for easy updates.

### Mermaid runtime compatibility

Generated pages use Mermaid 12.4.1, set to keep the look diagrams had before Mermaid 12: the classic appearance, the `dagre` layout for the diagram types that used it, and the same box widths. C4 diagrams use Mermaid 12's new C4 shapes. Mermaid 12 requires a modern ES2024 browser (Safari 17.4 or later). Local diagram tooling requires Node.js 22.13 or later, including the Mermaid CLI. The generated site loads Mermaid from jsDelivr, so viewing diagrams requires access to that CDN.

---

## Dashboard

The dashboard (`#dashboard`) is the default landing page, providing an instant portfolio overview computed entirely from `manifest.json` with zero backend.

### KPI Cards (Top Row)

| Card | Metric |
|------|--------|
| Total Projects | Count of numbered projects (`001-*`, `002-*`, etc.) |
| Total Documents | Sum of all documents across projects and global |
| Architecture Decisions | Total ADRs across all projects |
| Avg Artifact Coverage | Percentage of 6 core types (REQ, STKE, RISK, SOBC, PLAN, DATA) present per project, averaged |

### Charts and Panels

| Panel | Description |
|-------|-------------|
| Documents by Category | SVG donut chart showing document distribution across Discovery, Planning, Architecture, etc. |
| Project Artifact Coverage | Horizontal bar chart per project with color coding (green >=80%, amber >=50%, red <50%) |
| Projects Table | Name, Docs, Diagrams, ADRs, Vendors, Coverage mini-bar |
| Governance Coverage | Checklist of key artifact types present/absent across portfolio |
| Session Telemetry | Aggregate tool calls, median p50 latency, agents spawned, MCP calls across the last 10 sessions (only renders when `docs/telemetry.json` exists — written by `session-learner.mjs`) |
| Recent Sessions | Last 5 sessions with date, type, tool count, p50, agent count, MCP count |

### Coverage Calculation

Coverage measures how many of the 6 core artifact types each project has:

- REQ (Requirements), STKE (Stakeholders), RISK (Risk Register)
- SOBC (Business Case), PLAN (Project Plan), DATA (Data Model)

A project with 4 of 6 types = 67% coverage.

---

## Document Map

Open **Document Map** in the site's header (`#dependency-map`) to see every ArcKit document as a box and every cross-reference as a line. The map matches the full document ID, including any sequence number, and ignores the version suffix. For example, a reference to `ARC-001-SECD` links to `ARC-001-SECD-v1.0`. If only `ARC-001-SECD-MOD-v1.0` is present, the map draws no line.

- **Point at a document** to light up its links and fade the rest. A tooltip gives its title, type, project and status, and says if it's stale or a draft.
- **A document with no links** lights nothing up: it mentions no other document, and no document in its own project mentions it.
- **Category**, the default layout, puts the documents in bands: Discovery, Planning, Architecture, Governance, Compliance and the rest.
- **Timeline** puts them in weekly columns by created date, with a No Date column for any without one. The button appears only when at least one document has a created date, and the site remembers which layout you chose.
- **Project** narrows the map to one project.
- **Click any document** to open it.

Borders show each document's health:

| Border | Meaning |
|--------|---------|
| Solid red | Stale: not modified for 90 days or more |
| Dashed orange | Draft: its status is DRAFT |
| Short dashes, in the box's own colour | Orphan: no links, as described above |

A draft's dashed orange border hides the other two, so a stale draft looks like any other draft. Point at it and the tooltip says it's stale.

Only links within a project count, so a global document such as the architecture principles can show as an orphan even when every project mentions it.

---

## URL Routing

Documents use hash-based routing:

```text

https://org.github.io/repo/#dashboard                              (dashboard)
https://org.github.io/repo/#guides                                 (guides index)
https://org.github.io/repo/#projects/001-name/ARC-001-REQ-v1.0.md (document)

```

Benefits:

- Dashboard is the default view (bare URL with no hash)
- Shareable links to specific documents
- Browser back/forward navigation works
- No server-side configuration needed

---

## Review Checklist

- All project folders discovered and indexed.
- Global documents (principles) included.
- Mermaid diagrams render correctly.
- Navigation tree matches repository structure.
- Mobile layout tested.
- GitHub Pages enabled in repository settings.
- Site accessible at expected URL.

---

## Key Principles

1. **Single Source of Truth**: Documents fetched directly from repository.
2. **Auto-Discovery**: Scans for known ArcKit artifact patterns.
3. **Lazy Loading**: Documents fetched on demand for performance.
4. **Offline-Capable**: Once loaded, documents cached in memory.
5. **Accessible**: GOV.UK design system ensures accessibility.
