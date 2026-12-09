# Home Office API Standards Review: [PRODUCT_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-homeoffice:uk-ho-api`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-homeoffice:uk-ho-api` command | PENDING | PENDING |

---

## Scope of this review

This document reviews the APIs that [PRODUCT_NAME] exposes against two Home Office standards: Designing and Maintaining an API (SEGAS-00015) and Documenting an API (SEGAS-00016).

- **Not a Home Office outcome.** It was prepared with ArcKit's community Home Office overlay, which the Home Office did not make or endorse. It is evidence for the team's own governance, not an assurance decision, a pass or a sign-off.
- **AI-assisted.** It was prepared with an AI tool. Under SEGAS-00020 a suitably experienced person must review and approve it before anyone relies on it; until then its status stays DRAFT.
- **Read, not called.** Each specification was read as a file. No request was sent to any API, so a finding describes the design and its documentation, not the running service.
- **Requirement numbers are ArcKit's.** `SEGAS-00015.3` means the third requirement on that standard's page.

| Field | Value |
|---|---|
| **Product** | [PRODUCT_NAME] |
| **APIs in scope** | [n: names] |
| **Evidence sources** | [ArcKit documents / the specification at `<path>` / the repository at `<path>` (commit `<sha>`)] |
| **Review date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `ho-segas-standards.md`, built from the Home Office repository at commit [SHA] ([DATE]); SEGAS-00015 last updated [DATE], SEGAS-00016 last updated [DATE] |
| Live list checked | [Yes, on YYYY-MM-DD: no changes / Yes: SEGAS-000NN updated on YYYY-MM-DD / No: reason] |

---

## Executive Summary

[Two short paragraphs. First: the APIs reviewed, who calls them, and the overall position against the two standards in plain words. Second: the gaps that matter most and what would close them.]

### Position by requirement

| Ref | Requirement | [API name] |
|---|---|---|
| SEGAS-00015.1 | You MUST include a form of versioning to your API | [Status] |
| SEGAS-00015.2 | You MUST return appropriate status codes from each endpoint | [Status] |
| SEGAS-00015.3 | You MUST use appropriate nouns for resource names | [Status] |
| SEGAS-00015.4 | You MUST include some way to observe your API | [Status] |
| SEGAS-00015.5 | You MUST apply security best practices | [Status] |
| SEGAS-00015.6 | You MUST validate inputs | [Status] |
| SEGAS-00015.7 | You MUST consider authentication and authorisation | [Status] |
| SEGAS-00015.8 | You MUST test your API | [Status] |
| SEGAS-00015.9 | You MUST consider scalability of your API | [Status] |
| SEGAS-00015.10 | You MUST use an API Specification | [Status] |
| SEGAS-00016.1 | You MUST include your API on the relevant registers if your API is public | [Status] |
| SEGAS-00016.2 | You MUST have documentation on requests and responses of all endpoints | [Status] |
| SEGAS-00016.3 | You MUST provide specific feedback in error responses | [Status] |
| SEGAS-00016.4 | You MUST document how to connect to your API | [Status] |
| SEGAS-00016.5 | You MUST document how to raise an issue with your API if your API has external consumers | [Status] |
| SEGAS-00016.6 | You MUST document information on rate limits | [Status] |
| SEGAS-00016.7 | You MUST document different versions of your API | [Status] |

[One status column for each API. If the live list shows either standard has changed, use its live requirement titles here instead.]

### Most important gaps

| # | API | Requirement | Gap | Action | Owner |
|---|---|---|---|---|---|
| 1 | [API] | [SEGAS-000NN.n] | [What is missing] | [Smallest change that closes it] | [Role] |

---

## APIs in scope

| API | Style | Specification | Consumers | Public? | Current version | Gateway or firewall |
|---|---|---|---|---|---|---|
| [Name] | [REST / GraphQL / gRPC / event-driven] | [Path, or None found] | [Home Office systems / named partners / the public / PENDING] | [Yes / No / Treated as public (default)] | [Version] | [Name / None / PENDING] |

APIs the product calls but does not own: [list, or None].

---

## [API name]

[Repeat this section for each API.]

### Specification findings

| Check | Finding | Requirement |
|---|---|---|
| Versioning | [For example: version in the path (`/v1/`); `info.version` 1.0.0 follows semantic versioning] | 00015.1 |
| Status codes | [n of m operations declare no 4xx response; 429 and 503 not declared] | 00015.2, 00016.3 |
| Resource names | [Paths that name an action, or "all paths are nouns"] | 00015.3 |
| Observability | [Health endpoint; trace or correlation header] | 00015.4 |
| Security | [Security schemes defined; operations with none] | 00015.5, 00015.7 |
| Input validation | [Schemas with and without constraints; open objects; unbounded strings] | 00015.6 |
| Requests and responses | [Operations missing a request or success response schema] | 00016.2 |
| Errors | [Error format and whether messages are specific] | 00016.3 |
| Connecting | [`servers`; authentication flow; onboarding] | 00016.4 |
| Raising an issue | [`info.contact` or support route] | 00016.5 |
| Rate limits | [Headers, 429 response, or description] | 00016.6 |
| Versions | [Changelog, deprecation markers, migration notes] | 00016.7 |

### Assessment by requirement

| Ref | Requirement | Status | Evidence | Gap and action | Owner |
|---|---|---|---|---|---|
| SEGAS-00015.1 | [Requirement title, quoted exactly] | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable] | [Specification finding, document section or repository path] | [— or the gap and the action] | [Role] |

[One row for each of the 17 requirements, in order: SEGAS-00015.1 to 00015.10, then SEGAS-00016.1 to 00016.7.]

---

## Items needing confirmation

| # | API | Requirement | What needs confirming | Who can confirm |
|---|---|---|---|---|
| 1 | [API] | [SEGAS-000NN.n] | [PENDING: ...] | [Role] |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Consumers / Gateway] | [Answer] | [User / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| SEGAS-00015 | Designing and Maintaining an API | Home Office | SEGAS-00015.1 to 00015.10 |
| SEGAS-00016 | Documenting an API | Home Office | SEGAS-00016.1 to 00016.7 |
| API-CATALOGUE | UK public sector API Catalogue, <https://www.api.gov.uk/> | Government Digital Service | SEGAS-00016.1 |

### Document Register

| Doc ID | Filename | Type | Source Location | Description |
|--------|----------|------|-----------------|-------------|
| *None provided* | — | — | — | — |

### Citations

| Citation ID | Doc ID | Page/Section | Category | Quoted Passage |
|-------------|--------|--------------|----------|----------------|
| — | — | — | — | — |

### Unreferenced Documents

| Filename | Source Location | Reason |
|----------|-----------------|--------|
| — | — | — |

---

**Generated by**: ArcKit `/arckit-uk-homeoffice:uk-ho-api` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
