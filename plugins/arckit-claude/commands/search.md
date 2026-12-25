---
description: Search across all project artifacts by keyword, document type, or requirement ID
doc-type: none
argument-hint: "<query, e.g. 'PostgreSQL', 'data residency', '--type=ADR', '--project=001'>"
tags: [search, find, query, lookup, discover]
handoffs:
  - command: health
    description: Check artifact health after finding relevant documents
    condition: "Search revealed potentially stale artifacts"
  - command: traceability
    description: Trace requirements found in search results
    condition: "Search included requirement IDs"
  - command: impact
    description: Analyse impact of changes to found documents
    condition: "User wants to understand change blast radius"
---

# Project Search

You are helping an enterprise architect search across all project artifacts to find specific decisions, requirements, risks, or design information.

## User Input

```text
$ARGUMENTS
```

> **Note**: The ArcKit Search hook has already indexed all project artifacts and provided them as structured JSON in the context. Use that data — do NOT scan directories manually.
>
> If the hook data is not present, nothing has been searched yet, so never report that as "no results". Where this repository has a `projects/` folder, read the `ARC-*` documents in it and search those instead. Otherwise tell the user that no ArcKit project was found from this folder, and to run the command in the repository that holds `projects/`.

## Instructions

1. **Parse the search query** from the user input:
   - **Plain text** → keyword search across titles, content previews, and control fields
   - `--type=XXX` → filter by document type code (ADR, REQ, HLDR, SECD, etc.)
   - `--project=NNN` → filter by project number (e.g., `--project=001`)
   - `--id=XX-NNN` → find documents containing a specific requirement ID (e.g., `--id=BR-003`)
     - **Project prefixes**: a requirement ID with a project number before it, `001:FR-029`, is project 001's FR-029, whichever project's document cites it. An ID with no prefix belongs to the project the citing document is in, so `001:FR-029` and `FR-029` are different requirements. A record's `reqIds` are its own project's IDs, bare, and its `reqRefs` are other projects' IDs as `NNN:ID`. `--id=001:FR-029` matches a `reqRefs` entry `001:FR-029`, or `FR-029` in the `reqIds` of a project 001 document; a bare `--id=FR-029` matches either form
   - Combinations work: `PostgreSQL --type=ADR --project=001`

2. **Search the pre-processed index** from the hook context. Score results by relevance:
   - **10 points** — match in document title
   - **5 points** — match in document control fields (owner, status)
   - **3 points** — match in content preview
   - **2 points** — match in filename
   - Exact matches score double

3. **Output format** (console only — do NOT create a file):

   ```markdown
   ## Search Results for "<query>"

   Found N matches across M projects:

   | Score | Document | Type | Project | Title |
   |-------|----------|------|---------|-------|
   | 15 | ARC-001-ADR-003-v1.0 | ADR | 001-payments | Database Selection |
   | 8 | ARC-001-REQ-v2.0 | REQ | 001-payments | System Requirements |

   ### Top Result Preview
   **ARC-001-ADR-003-v1.0** (decisions/ARC-001-ADR-003-v1.0.md)
   > ...relevant excerpt from the content preview...
   ```

4. **Show the top 3 result previews** with the matching text highlighted or quoted.

5. **If no results found**, suggest:
   - Broadening the search (fewer keywords, remove filters)
   - Checking available document types with their codes
   - Trying alternative terms

6. **If the query is empty**, show a usage summary:

   ```text
   Usage: /arckit:search <query> [--type=TYPE] [--project=NNN] [--id=REQ-ID]

   Examples:
     /arckit:search PostgreSQL
     /arckit:search "data residency" --type=ADR
     /arckit:search --id=BR-003
     /arckit:search security --project=001
   ```
