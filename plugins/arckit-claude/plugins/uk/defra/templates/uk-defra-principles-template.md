# [ORGANIZATION_NAME] Architecture Principles: Defra Doctrine and Strategic Architecture Principles

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-defra:uk-defra-principles`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---------|------|--------|---------|-------------|---------------|
| [VERSION] | [DATE] | ArcKit AI | Initial creation from `/arckit-uk-defra:uk-defra-principles` command | PENDING | PENDING |

---

## Executive Summary

These are the architecture principles for [ORGANIZATION_NAME]'s projects. [Section I adopts Defra's DDTS doctrine, seven non-negotiables set by Defra's Chief Digital and Information Officer. Section II adopts Defra's eight Strategic Architecture Principles, which apply the doctrine to technology change.[ Section III keeps the organisation's own principles.] / Map only: section III holds the organisation's own principles, which are the only ones adopted, and section IV maps them to Defra's doctrine and principles.]

**Scope**: every project in this repository
**Authority**: [Architecture governance body that approves these principles]
**How they are used**: `/arckit:principles-compliance` scores a project against each doctrine point and principle; `/arckit:hld-review`, `/arckit:dld-review` and `/arckit:conformance` check designs against them. Defra's guardrails, which make the doctrine and principles practical, are assessed separately: the AI guardrails by `/arckit-uk-defra:uk-defra-ai-guardrails`.

## Source

- **DDTS doctrine**: <https://defra.github.io/architecture/principles/doctrine/>. Defra describes it as the CDIO's initial draft, to be refined, challenged and improved with colleagues across DDTS.
- **Strategic Architecture Principles**: <https://defra.github.io/architecture/principles/architecture-principles/>.
- **Snapshot**: copied from the Defra architecture repository at commit [SHA] ([DATE]). Contains public sector information licensed under the Open Government Licence v3.0. [The statements, rationales, examples and implications in sections I and II are Defra's own words. / Map only: the principles in section III are the organisation's own; only the mapping in section IV refers to Defra's doctrine and principles, which this document does not adopt.]
- **Live source checked**: [Yes, on YYYY-MM-DD: no changes / Yes: added ..., removed ... / No: reason]
- **ArcKit's additions**: [the `DDTS-nn` spelling of the doctrine identifiers (Defra's page uses the anchors `ddts-01` to `ddts-07`), the validation gates, and this document's layout. The `GR-PRIN-nn` identifiers are Defra's. / Map only: the mapping in section IV.]
- **Not a Defra document**: written with ArcKit's community Defra overlay, which Defra did not make or endorse. It is AI-assisted output and needs review and approval by a named person before it is adopted.

---

[Under Map only, leave out sections I and II entirely, headings included, from here to section III.]

## I. DDTS Doctrine

[REPEAT THIS BLOCK FOR EACH DOCTRINE POINT, DDTS-01 TO DDTS-07]

### DDTS-[nn]: [The point without its final full stop, e.g. Reuse before buy]

**Principle Statement**:
[The point, quoted, e.g. "Reuse before buy."]

**Rationale**:
[Defra's paragraph, quoted.]

**For example**: [Defra's example, quoted.]

**Where this shows up**: [The principles and guardrails Defra lists, with their links]

**Validation Gates** (ArcKit's checks):

- [ ] [A check a reviewer can tick]

**Source**: <https://defra.github.io/architecture/principles/doctrine/#ddts-[nn]>

---

[END REPEAT]

## II. Strategic Architecture Principles

[REPEAT THIS BLOCK FOR EACH PRINCIPLE, GR-PRIN-01 TO GR-PRIN-08]

### GR-PRIN-[nn]: [Principle name]

**Principle Statement**:
[Defra's statement, quoted.]

**Rationale**:
[Defra's rationale, quoted.]

**Implications**:

- [Each point of Defra's "How to follow it", in its own words]

**Validation Gates** (ArcKit's checks, derived from the implications):

- [ ] [A check a reviewer can tick]

**Related guardrails**: [Defra's "See also" pages and the guardrail pages that apply this principle]

**Doctrine it applies**: [DDTS-nn, ...]

**Source**: <https://defra.github.io/architecture/principles/architecture-principles/#gr-prin-[nn]>

---

[END REPEAT]

## III. Organisation Principles

[Only when the organisation's own principles are kept, including under Map only. Each keeps its earlier wording under the heading `### ORG-[n]. [Name]`, where n is its earlier number, with a line "Overlaps with: [GR-PRIN-nn or DDTS-nn]" where it does, except under Map only, where section IV holds the overlaps.]

## IV. Mapping to Defra's Principles

[Only when the organisation chose to map rather than adopt.]

| Organisation principle | Defra doctrine or principles it covers | Gap |
|---|---|---|
| [Name] | [GR-PRIN-nn Name; DDTS-nn] | [What Defra's principle asks that the organisation's does not] |

---

## V. Exception Process

A project that cannot follow a principle records why in an architecture decision (`/arckit:adr`) giving the reason, the compensating measures, the risk accepted, who accepted it and the date it will be reviewed again. Defra's own exceptions process applies to its guardrails: a Should guardrail not met is recorded in an ADR and shared with the solution design authority; a Must guardrail needs an approved exception from the Technical Design Authority (<https://defra.github.io/architecture/governance/exceptions/>).

---

## VI. Principle Summary Checklist

| ID | Name | Kind | Related guardrails |
|----|------|------|--------------------|
| DDTS-01 | Platforms before projects. Built as products. | Doctrine | [ ] |
| DDTS-02 | Standards and guardrails before exceptions. | Doctrine | [ ] |
| DDTS-03 | Reuse before buy. | Doctrine | [ ] |
| DDTS-04 | Data is an enterprise asset. | Doctrine | [ ] |
| DDTS-05 | Assume AI until proven otherwise. | Doctrine | [ ] |
| DDTS-06 | Outcomes and services over organisational structures. | Doctrine | [ ] |
| DDTS-07 | Digital first where appropriate. | Doctrine | [ ] |
| GR-PRIN-01 | Delivery-focused architecture | Principle | [ ] |
| GR-PRIN-02 | Design for users | Principle | [ ] |
| GR-PRIN-03 | Maximise value, minimise waste | Principle | [ ] |
| GR-PRIN-04 | Clean data, clear decisions | Principle | [ ] |
| GR-PRIN-05 | Connect and collaborate | Principle | [ ] |
| GR-PRIN-06 | Secure today, safe tomorrow | Principle | [ ] |
| GR-PRIN-07 | Empower to innovate | Principle | [ ] |
| GR-PRIN-08 | Right tools, right place | Principle | [ ] |

[If the live source adds or removes a point, follow the live set.]

---

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Principles: how existing principles combine] | [Keep both / Replace / Map only / not asked: no existing principles] | [User / default, not asked] |

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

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

Contains public sector information licensed under the Open Government Licence v3.0.

**Generated by**: ArcKit `/arckit-uk-defra:uk-defra-principles` command
**Generated on**: [DATE]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
