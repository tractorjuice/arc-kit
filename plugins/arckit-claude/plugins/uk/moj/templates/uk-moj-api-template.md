# MoJ API Standards Assessment: [API_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-moj:uk-moj-api`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-moj:uk-moj-api` command | PENDING | PENDING |

---

## About this assessment

This document assesses [API_NAME], an API of [SERVICE_NAME], against three of the Ministry of Justice's public pages: the Developer Portal's guideline "API design standards", the best practices on the technical guidance page "Interoperability", and the API design bullets of the Justice Digital software engineering standards.

- **Not an MoJ decision.** It was prepared with ArcKit's community Ministry of Justice overlay, which the MoJ did not make or endorse. It is evidence a team can take to the Solution Surgery and the Technical Design Authority, not their outcome.
- **The pages are guidance.** The API design standards say "All APIs should follow these core principles", and the portal that publishes them is in alpha. The interoperability page is an essay on good practice. Each item keeps its page's "must" or "should".
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.

| Field | Value |
|---|---|
| **Service** | [SERVICE_NAME] |
| **API assessed** | [API_NAME] |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`) / and the specification at `<path>`] |
| **Assessment date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `moj-api.md`, built from the Developer Portal repository at commit [SHA] ([DATE]); `moj-principles.md` and `moj-engineering.md`, built from the MoJ technical guidance repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, assessed against the snapshot of {date}] |
| Pages' review dates | ["API design standards" last reviewed {date}, every 3 months: {current / overdue}. "Interoperability" last reviewed {date}, every 6 months: {current / overdue}. The software engineering standards last reviewed {date}, every 6 months: {current / overdue}] |

---

## The API

| Field | Value |
|---|---|
| **Name** | [API_NAME] |
| **Purpose** | [What it does, from the documents] |
| **Consumers** | [Who or what calls it: the public, a browser or mobile client, other MoJ services, suppliers] |
| **Specifications found** | [`path/openapi.yaml` (`openapi: 3.0.3`) / `path/asyncapi.yaml` (`asyncapi: 3.0.0`) / none found / not known] |
| **Styles** | [REST over HTTP / events over {Kafka, SNS, SQS} / other] |
| **Base path and version** | [`/v1` / no version in the path] |
| **Authentication seen** | [OAuth 2.0 {flow} / API key in a header / API key in a query parameter / none found] |
| **Error format** | [The portal's body / RFC 9457 Problem Details / another format / mixed / not found] |

### Characteristics

| Characteristic | Present? | Evidence | Decides |
|---|---|---|---|
| Used by the public, or by public clients (a browser or mobile app) | [Yes / No / Not known: counted as present] | [ ] | PKCE for public clients; the NCSC collection for public-facing services |
| Publishes or consumes events | [ ] | [ ] | MOJ-INT-04 |
| Returns lists that can grow large | [ ] | [ ] | MOJ-API-04 |
| Carries sensitive data between services | [ ] | [ ] | Mutual TLS under MOJ-INT-03 |
| Built or run by a supplier | [ ] | [ ] | Supplier due diligence under MOJ-INT-05 |
| Handles payment card data | [ ] | [ ] | PCI DSS under MOJ-INT-03 |

A characteristic nobody has answered counts as present. It never makes an item Not met on its own: where it decides an item, the item is Not evidenced and the characteristic is listed for confirmation.

---

## Summary

[Two short paragraphs. First: what the API is, who calls it and the overall position in plain words. Second: the gaps that matter most, especially any credential in a query string, and what would close them.]

| Status | Items |
|---|---|
| Met | [count] |
| Partly met | [count] |
| Planned | [count] |
| Not met | [count] |
| Not evidenced | [count] |
| Not applicable | [count] |

## Actions

In priority order: Not met against the pages' strongest words first, then the rest of Not met, then Partly met and Not evidenced.

| # | Action | Items | Owner (role) | ArcKit command |
|---|---|---|---|---|
| 1 | [ ] | [MOJ-API-nn] | [Role] | [ArcKit command, or none] |

---

## Findings by source page

### API design standards (Developer Portal guideline)

The page says: "All APIs should follow these core principles". Owner: Technical Architecture.

| ID | Item | Force | Status | Evidence | Gap and action |
|---|---|---|---|---|---|
| MOJ-API-01 | Use RESTful conventions | should | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable] | [Specification path and operation / code path and line / Document ID and section] | [ ] |
| MOJ-API-02 | Versioning | should | [ ] | [ ] | [ ] |
| MOJ-API-03 | Error handling | should | [ ] | [ ] | [ ] |
| MOJ-API-04 | Pagination | should | [ ] | [ ] | [ ] |
| MOJ-API-05 | Authentication | should; "Never" for credentials in query strings | [ ] | [ ] | [ ] |

#### Checks

| Check | The page says | This API | Evidence |
|---|---|---|---|
| Nouns in resource URLs | "Use nouns for resource URLs: `/records`, not `/getRecords`" | [ ] | [ ] |
| HTTP methods | "Use HTTP methods: GET, POST, PUT, PATCH, DELETE" | [ ] | [ ] |
| Status codes | "Return appropriate status codes: 200, 201, 400, 401, 403, 404, 500" | [ ] | [ ] |
| Major version in the URL | "Include the major version in the URL: `/v1/records`" | [ ] | [ ] |
| Semantic versioning | "Use semantic versioning for the API overall" | [ ] | [ ] |
| Breaking changes | "Document breaking changes clearly in the changelog" | [ ] | [ ] |
| Error body | "Return consistent error responses", with `status`, `errorCode`, `userMessage`, `developerMessage` and `moreInfo` | [The portal's body / RFC 9457 / another / mixed] | [ ] |
| Pagination | "Use cursor-based pagination for large datasets": `GET /v1/records?cursor=abc123&limit=20` | [Cursor / offset or page / none / no list operations] | [ ] |
| OAuth 2.0 | "Use OAuth 2.0 with appropriate authorization for Ministry of Justice services" | [ ] | [ ] |
| API keys | "Use API keys for simpler integrations" | [ ] | [ ] |
| Credentials in query strings | "Never pass credentials in query strings" | [None found / found: {file}:{line} or {operation}, {kind of credential}; the value is never copied] | [ ] |

### Interoperability best practice (technical guidance principles)

The page is an essay on interoperability; its section "Interoperability best practice in 2026" holds these practices. Owner channel: #developer-experience-alerts.

| ID | Item | Force | Status | Evidence | Gap and action |
|---|---|---|---|---|---|
| MOJ-INT-01 | Design for the interface, not the implementation | should | [ ] | [ ] | [ ] |
| MOJ-INT-02 | Embrace hypermedia | should, "where the complexity is warranted" | [ ] | [ ] | [ ] |
| MOJ-INT-03 | Security as a standard | should | [ ] | [ ] | [ ] |
| MOJ-INT-04 | Event-driven architecture and asynchronous standards | should | [ ] | [ ] | [ ] |
| MOJ-INT-05 | UK government interoperability standard | should; "must" for supplier due diligence | [ ] | [ ] | [ ] |
| MOJ-INT-06 | Infrastructure as code – reproducing the environment | should | [ ] | [ ] | [ ] |

#### Checks

| Check | The page says | This API | Evidence |
|---|---|---|---|
| Versions and compatibility | "Version your APIs explicitly and maintain backwards compatibility within a major version" | [ ] | [ ] |
| Specification | "Document using OpenAPI 3.x specifications maintained in version control alongside the code" | [OpenAPI {version} at `path`, in the same repository / Swagger 2.0 / elsewhere / none] | [ ] |
| Error responses | "[RFC 9457 (Problem Details for HTTP APIs)](https://www.rfc-editor.org/info/rfc9457/) provides a standard format" | [ ] | [ ] |
| Implementation details | "Avoid exposing internal implementation details through the API surface", such as "database primary keys, internal service names" | [ ] | [ ] |
| Hypermedia | "API responses should include links to related resources and available actions" | [ ] | [ ] |
| NCSC guidance | The NCSC's [Securing HTTP-based APIs](https://www.ncsc.gov.uk/collection/securing-http-based-apis) "should be mandatory reading for teams building public-facing services" | [Read, per {document} / not evidenced] | [ ] |
| Public clients | "OAuth 2.0 with Proof Key for Code Exchange (**PKCE**) for public clients" | [ ] | [ ] |
| Service to service | "mutual TLS for service-to-service communication (where the sensitivity of the data warrants it)" | [ ] | [ ] |
| Rate limiting | "rate limiting and abuse detection as standard rather than optional hardening" | [ ] | [ ] |
| Payment card data | PCI DSS v4.0.1 "mandates encryption, access control, network segmentation for any system handling payment card data" | [Not applicable / ] | [ ] |
| Events | "document your event schemas"; "version your message formats"; "Kafka topics are asynchronous APIs" | [AsyncAPI at `path` / schemas elsewhere / no events] | [ ] |
| Open standards | "IT projects should be flexible and avoid vendor lock-in" | [ ] | [ ] |
| Supplier due diligence | "Supplier due diligence must include architecture review" | [Not applicable: built in-house / ] | [ ] |
| Infrastructure as code | "Infrastructure as code (**IaC**) defines and manages infrastructure through version-controlled configuration rather than manual provisioning" | [ ] | [ ] |

### Justice Digital software engineering standards

Assessed for its API bullets only. The rest of the item is for `/arckit-uk-moj:uk-moj-engineering`.

| ID | Item | Force | Status | Evidence | Gap and action |
|---|---|---|---|---|---|
| MOJ-SWE-06 | Design standards | should | [ ] | [ ] | [ ] |

| Check | The page says | This API | Evidence |
|---|---|---|---|
| Specifications and versioning | "APIs should include clear specifications and versioning" | [ ] | [ ] |
| RESTful design | "RESTful design" | [ ] | [ ] |
| Documentation | "use OpenAPI/Swagger for documentation" | [ ] | [ ] |
| Versions in the path | "version APIs (e.g., /v1/users)" | [ ] | [ ] |

---

## Where the pages differ

### Error responses

| Page | Last reviewed | Says |
|---|---|---|
| "API design standards" (portal, alpha) | [date] | "Return consistent error responses", with a JSON body of `status`, `errorCode`, `userMessage`, `developerMessage` and `moreInfo` |
| "Interoperability" | [date] | "[RFC 9457 (Problem Details for HTTP APIs)](https://www.rfc-editor.org/info/rfc9457/) provides a standard format that reduces the interpretive burden on consuming systems" |

**This API uses**: [the portal's body / RFC 9457 / another format / different bodies on different operations], per [evidence].

Using either format is not a gap against the other page. Which one MoJ APIs should use is a question for the guidance owners; this document does not settle it.

### Other differences

[Any other place where the pages, or the pages and the API's own documents, say different things. Remove this subsection where there are none.]

## Questions for the guidance owners

| # | Question | Pages | Owner |
|---|---|---|---|
| 1 | Should an MoJ API return the portal's error body or RFC 9457 Problem Details? | "API design standards"; "Interoperability" | Technical Architecture; #developer-experience-alerts |

---

## Re-use

`MOJ-ARCH-01 Re-use before buy, buy before build` asks a team to re-use before it builds. The MoJ's products catalogue lists these APIs; only those whose description matches this API's purpose are named.

| Product | Catalogue description | Relevant to this API? |
|---|---|---|
| [e.g. GOV.UK Notify] | [As the catalogue gives it] | [Already used / could replace {part} / not relevant] |

Whether [API_NAME] is registered in the MoJ's service registry: [PENDING: confirm with the Digital Platforms team].

## Evidence for the TDA

| TDA item | What this assessment gives it |
|---|---|
| MOJ-ARCH-01 Re-use before buy, buy before build | [The re-use check above] |
| MOJ-ARCH-07 Use open standards | [OpenAPI, AsyncAPI, OAuth 2.0, RFC 9457 where used, and MOJ-INT-05's status] |
| MOJ-DATA-02 Is data accessible and shareable? | [Who can call the API, and how it is documented] |
| MOJ-DATA-03 Is access to data authenticated and authorised appropriately? | [MOJ-API-05's and MOJ-INT-03's statuses] |

## Items needing confirmation

| # | Item | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | [Characteristic counted as present] | [PENDING: ...] | [The service team] |

## Documents not read

| Document | Reason |
|---|---|
| [None / path] | [Classified OFFICIAL-SENSITIVE / holds personal data / holds sensitive security data] |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Spec / Rule out] | [Answer] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| MOJ-API | API design standards | Ministry of Justice Developer Portal | MOJ-API-01 to MOJ-API-05 |
| MOJ-INTEROP | Interoperability - the sovereignty of shared language | Ministry of Justice | MOJ-INT-01 to MOJ-INT-06 |
| MOJ-SWE | Justice Digital software engineering standards | Ministry of Justice | MOJ-SWE-06 |
| MOJ-TG-REPO | technical-guidance repository (MIT licence) | Ministry of Justice | Snapshot of the principles' and standards' text |
| MOJ-PORTAL-REPO | ministry-of-justice-developer-portal repository (MIT licence) | Ministry of Justice | Snapshot of the guideline's text |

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

**Generated by**: ArcKit `/arckit-uk-moj:uk-moj-api` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
