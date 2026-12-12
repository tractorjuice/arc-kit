# MoJ Principles Guide

> **Command**: `/arckit-uk-moj:uk-moj-principles` | **Overlay**: [UK Ministry of Justice Overlay](uk-moj-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Adopts the principles in the Ministry of Justice's technical guidance as the architecture principles for every project in the repository, so that ArcKit's own `/arckit:principles-compliance`, `/arckit:hld-review`, `/arckit:dld-review` and `/arckit:conformance` check against them.

## What it produces

`projects/000-global/ARC-000-PRIN-v1.0.md`, holding up to six sets, in the MoJ's own words:

| Section | Set | How the MoJ words it |
|---|---|---|
| I | Architecture: the seven items the TDA asks every proposal about | Asked of every TDA proposal |
| II | Development Principles (10) | "guidance, not The Law" |
| III | Frontend Development Principles (15) | "aren't mandatory, but you should be able to provide a good argument if you choose to depart from them" |
| IV | Interoperability: six practices | From the interoperability page's "best practice in 2026" |
| V | Software engineering guiding principles (5) | From the software engineering standards |
| VI | Principles of responsible AI (7) | The AI framework "must be used to guide all AI initiatives" |

Each principle has its statement, rationale and implications, quoted, and validation gates: checks a reviewer can tick, which are ArcKit's wording, not the MoJ's. The MoJ doesn't number its principles; the identifiers (`MOJ-ARCH-01`, `MOJ-DEV-01`) are ArcKit's, in page order.

## Usage

```text
/arckit-uk-moj:uk-moj-principles
/arckit-uk-moj:uk-moj-principles merge
/arckit-uk-moj:uk-moj-principles map
```

## What it asks

- If the repository already has principles written another way: keep both (the default), replace them, or only map yours to the MoJ's.
- Which sets to leave out, such as the frontend principles for a team that builds no user interfaces. The default leaves nothing out. The architecture items and interoperability practices are always adopted.

## Related commands

- `/arckit:principles-compliance`: score a project against these principles
- `/arckit-uk-moj:uk-moj-tda`: the TDA submission, which answers the architecture items for a project
- `/arckit-uk-moj:uk-moj-ai-governance`: the rest of the AI governance framework
