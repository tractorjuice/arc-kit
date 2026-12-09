# Home Office Engineering Principles Guide

> **Command**: `/arckit-uk-homeoffice:uk-ho-principles` | **Overlay**: [UK Home Office Engineering Overlay](uk-homeoffice-engineering-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Adopts the Home Office's 19 engineering principles, published at <https://engineering.homeoffice.gov.uk/principles/>, as the architecture principles for every project in the repository.

It writes the same kind of document as `/arckit:principles`, so the ArcKit commands that check work against principles use the Home Office ones with no extra step: `/arckit:principles-compliance` scores a project against them, and `/arckit:hld-review`, `/arckit:dld-review` and `/arckit:conformance` check designs against them.

## What it produces

`projects/000-global/ARC-000-PRIN-v1.0.md`. The `000` means it applies across all projects. Each principle has:

- **Principle statement**, **Rationale** and **Implications**: the Home Office's own words
- **Validation gates**: checks a reviewer can tick, written by ArcKit from the implications and labelled as ArcKit's
- **Related standards**: the SEGAS standards that carry the principle out
- **Source**: a link to the principle's page and the date the Home Office last updated it

The Home Office neither groups nor numbers its principles. The document groups them under four headings (ways of working, security, software design and code, delivery and operations) and numbers them, and says that both are ArcKit's.

## If you already have principles

If `projects/000-global/` already holds a principles document that this command did not write, it asks how to combine them:

| Choice | Result |
|---|---|
| Keep both (recommended) | The Home Office principles come first; yours follow unchanged, with overlaps noted |
| Replace | The Home Office principles only. Your earlier version stays on disk |
| Map only | Your principles stay as they are, with a table showing which Home Office principles each one covers. No Home Office principle is adopted, so projects are checked against yours only |

Pass `merge`, `replace` or `map` to choose without being asked. A document written as Map only stays Map only when you run the command again; pass `merge` or `replace` to adopt the Home Office principles later.

## Usage

```text
/arckit-uk-homeoffice:uk-ho-principles
/arckit-uk-homeoffice:uk-ho-principles merge
```

## Things to know

- The principles belong to the Home Office and are quoted, not rewritten. Where the Home Office names a tool (its AI tools principle names GitHub Copilot), the document keeps it.
- Principles guide decisions; they are not requirements. The Home Office's MUST requirements are in its standards, which `/arckit-uk-homeoffice:uk-ho-segas` assesses.
- The document is AI-assisted output. A named person should review and approve it before it is adopted.

## Related commands

- `/arckit:principles-compliance`: score a project against these principles
- `/arckit-uk-homeoffice:uk-ho-segas`: assess a product against the standards that carry the principles out
- `/arckit:principles`: write principles of your own instead
