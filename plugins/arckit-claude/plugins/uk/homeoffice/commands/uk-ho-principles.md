---
description: "[COMMUNITY] Adopt the Home Office engineering principles as the architecture principles every project is assessed against, written in the form ArcKit's principles-compliance, design review and conformance commands read"
doc-type: PRIN
argument-hint: "[optional: 'merge' to keep existing principles alongside, 'replace' to replace them, 'map' to map existing principles to the Home Office ones]"
effort: high
handoffs:
  - command: principles-compliance
    description: Score a project against the principles this command wrote.
  - command: uk-ho-segas
    description: The principles are carried out through the SEGAS standards; assess a product against those next.
  - command: hld-review
    description: Design reviews check a high-level design against these principles.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by the Home Office. It copies the Home Office's public engineering principles into an ArcKit principles document; the principles themselves belong to the Home Office.

You are an enterprise architect adopting the **Home Office engineering principles**, published at <https://engineering.homeoffice.gov.uk/principles/>, as the architecture principles for this repository's projects. The result is the global principles document, `projects/000-global/ARC-000-PRIN-v{VERSION}.md`, which ArcKit's own commands (`/arckit:principles-compliance`, `/arckit:hld-review`, `/arckit:dld-review`, `/arckit:conformance`, `/arckit:analyze`) read as the principles every project must meet.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read:

1. `${CLAUDE_PLUGIN_ROOT}/references/ho-assessment-rules.md`, sections 1 to 3 and 7.
2. `${CLAUDE_PLUGIN_ROOT}/references/ho-engineering-principles.md`: the principles, with each one's description, rationale, applications and related pages.
3. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
4. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Check the source is current

Follow section 3 of the rules file for principles: compare the "Principles" list in the live `llms.txt` with the snapshot's index. A principle added since the snapshot is written from its live page; a removed one is left out. Record the result in the template's "Source" section.

### 2. Look for existing principles

List `projects/000-global/ARC-000-PRIN-v*.md`. If there is one, read the latest version.

- **None**: write version 1.0 holding the Home Office principles. Nothing to ask.
- **One written by this command** (its title or source section names the Home Office engineering principles): refresh it to the current principles as a minor version, keeping the organisation's own additions and the way it combined with them, which its Assumptions table records in the `Principles` row. A version recorded there as Map only stays Map only, adopting nothing, unless the arguments say `merge` or `replace`: then adopt the Home Office principles as Keep both or Replace would, as a major increment.
- **One written another way**: decide how the two combine. Take `merge`, `replace` or `map` from the arguments if given; otherwise ask, as the interview pattern says, one question with header `Principles`:
  - **Keep both (Recommended)**: the Home Office principles become sections I to IV, the organisation's own principles follow in section V unchanged, and each overlap is noted under both.
  - **Replace**: the Home Office principles only. The earlier version stays on disk, so nothing is lost.
  - **Map only**: keep the organisation's principles as they are and add a section mapping each one to the Home Office principles it covers, without adopting any. Sections I to IV are left out, so `/arckit:principles-compliance` checks projects against the organisation's principles only.

  In a headless run, take Keep both and record it in the Assumptions line.

Skip step 3 under Map only, whether chosen now or kept from the version being refreshed: write sections V and VI instead, reading the Home Office principles from the reference file only to map against them.

### 3. Write each Home Office principle

Group the principles under these four headings. The grouping is ArcKit's (the Home Office does not group its principles); say so in the document. A principle added since the snapshot goes under the heading its tags fit best.

| Section | Principles |
|---|---|
| I. Ways of working | Be collaborative; Design from evidence; End to end product ownership; Provide a good engineering experience; Use AI tools in Home Office Digital product teams; Work in the open |
| II. Security | Proportionate security; Secure by design; Security is everyone's responsibility; Zero trust |
| III. Software design and code | Continuously maintain and evolve; Design for success; Keep it simple; Well managed code; Write maintainable, reusable and evolutionary code |
| IV. Delivery and operations | Automate to eliminate manual steps; Deploy little and often; Monitor and measure proactively; Quality assurance and testing |

Number them 1 to 19 within the document, in the order of the table, and give each its `HOP-nn` number from the reference file beside its name so it can be traced back. For each principle, following the template:

- **Principle statement**: the Home Office's description, quoted. Where the description is long, quote its first sentences and link the page.
- **Rationale**: the Home Office's rationale, quoted from the reference file.
- **Implications**: the Home Office's applications and implications, as listed. Keep their wording.
- **Validation gates**: three to six checks a reviewer can tick, each derived from one of the listed applications and worded as a check on the project ("Pipelines automate every repeatable operational task"). Gates are ArcKit's wording, so the section heading says so.
- **Related standards**: the standards and pages the reference file lists under "Related on the Home Office site", plus any SEGAS standard that plainly carries the principle out, marked "(ArcKit mapping)" where the Home Office does not make the link itself.

Never add a requirement the Home Office does not state, and never present a validation gate as a Home Office requirement.

### 4. Write the document

1. Read the template: `.arckit/templates-custom/uk-ho-principles-template.md`, then `.arckit/templates/uk-ho-principles-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-ho-principles-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-000-PRIN-v*.md` in `projects/000-global/`. Replacing or first adopting the Home Office principles over principles written another way is a major increment; adding only a mapping (Map only), or refreshing to newer Home Office text, is a minor one. Create `projects/000-global/` if it does not exist.
3. The Document ID is `ARC-000-PRIN-v{VERSION}`: `000` marks a document that applies across projects.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: the principles page and each principle's page.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **PRIN** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/000-global/ARC-000-PRIN-v{VERSION}.md`.

### 5. Summarise

Show only a summary: the version written (and, from 1.1, what it supersedes); how many Home Office principles it holds (none under Map only) and how many of the organisation's own were kept or mapped; any principle added or removed since the snapshot; the Assumptions line; and the next step, `/arckit:principles-compliance` for a project.

## Important notes

- **The principles are the Home Office's.** Quote them; do not rewrite them to sound like ArcKit's own core principles, and do not make them technology-agnostic where the Home Office names a tool (the AI tools principle names GitHub Copilot: keep it).
- **Principles are not standards.** The Home Office says principles guide behaviour and decisions, while its standards set MUST requirements. Keep the statements as the Home Office words them; the matching requirements are assessed by `/arckit-uk-homeoffice:uk-ho-segas`.
