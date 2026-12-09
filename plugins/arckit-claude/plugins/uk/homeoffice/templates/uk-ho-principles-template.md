# [ORGANIZATION_NAME] Architecture Principles: Home Office Engineering Principles

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-homeoffice:uk-ho-principles`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---------|------|--------|---------|-------------|---------------|
| [VERSION] | [DATE] | ArcKit AI | Initial creation from `/arckit-uk-homeoffice:uk-ho-principles` command | PENDING | PENDING |

---

## Executive Summary

These are the architecture principles for [ORGANIZATION_NAME]'s projects. [Sections I to IV adopt the Home Office's engineering principles, which guide the behaviour and decisions of engineering teams. Section V keeps the organisation's own principles. / Map only: section V holds the organisation's own principles, which are the only ones adopted, and section VI maps them to the Home Office's engineering principles.]

**Scope**: every project in this repository
**Authority**: [Architecture or engineering governance body that approves these principles]
**How they are used**: `/arckit:principles-compliance` scores a project against each principle; `/arckit:hld-review`, `/arckit:dld-review` and `/arckit:conformance` check designs against them. The Home Office's SEGAS standards, which set MUST requirements, are assessed separately by `/arckit-uk-homeoffice:uk-ho-segas`.

## Source

- **Home Office engineering principles**: <https://engineering.homeoffice.gov.uk/principles/>, copied from the Home Office repository at commit [SHA] ([DATE]) under its MIT licence. The statements, rationales and implications below are the Home Office's own words.
- **Live list checked**: [Yes, on YYYY-MM-DD: no changes / Yes: added ..., removed ... / No: reason]
- **ArcKit's additions**: the grouping into sections I to IV, the numbering, the validation gates and any standard marked "(ArcKit mapping)". The Home Office does not group or number its principles or set validation gates.
- **Not a Home Office document**: written with ArcKit's community Home Office overlay, which the Home Office did not make or endorse. It is AI-assisted output and needs review and approval by a named person before it is adopted.

---

## I. Ways of working

[Sections I to IV are left out when the organisation chose Map only.]

[REPEAT THIS BLOCK FOR EACH PRINCIPLE, NUMBERED 1 TO 19 ACROSS SECTIONS I TO IV]

### [N]. [Principle name] (HOP-[nn])

**Principle Statement**:
[The Home Office's description, quoted.]

**Rationale**:
[The Home Office's rationale, quoted.]

**Implications**:

- [Each of the Home Office's applications and implications, in its own words]

**Validation Gates** (ArcKit's checks, derived from the implications):

- [ ] [A check a reviewer can tick]

**Related standards**: [SEGAS-000NN Title; ... (ArcKit mapping) where the Home Office does not make the link]

**Source**: <https://engineering.homeoffice.gov.uk/principles/[slug]/> (last updated [YYYY-MM-DD])

---

[END REPEAT]

## II. Security

[Principles in this section, as above.]

## III. Software design and code

[Principles in this section, as above.]

## IV. Delivery and operations

[Principles in this section, as above.]

## V. Organisation Principles

[Only when the organisation's own principles are kept, including under Map only. Each keeps its earlier wording and number, prefixed `ORG-`, with a line "Overlaps with: [N]. [Home Office principle]" where it does, except under Map only, where section VI holds the overlaps.]

## VI. Mapping to the Home Office Principles

[Only when the organisation chose to map rather than adopt.]

| Organisation principle | Home Office principles it covers | Gap |
|---|---|---|
| [Name] | [N]. [Name] (HOP-nn) | [What the Home Office principle asks that the organisation's does not] |

---

## VII. Exception Process

A project that cannot follow a principle records an exception as an architecture decision (`/arckit:adr`) giving the reason, the compensating measures, the risk accepted, the person who accepted it and the date it will be reviewed again. Exceptions to a principle do not exempt a project from the matching SEGAS standard, whose requirements are MUSTs.

---

## VIII. Principle Summary Checklist

| # | Principle | HO ref | Section | Related standards |
|---|-----------|--------|---------|-------------------|
| 1 | [Principle name] | HOP-[nn] | Ways of working | [SEGAS-000NN] |

[Under Map only, list the organisation's principles by their `ORG-` numbers, with "—" for the HO ref.]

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

**Generated by**: ArcKit `/arckit-uk-homeoffice:uk-ho-principles` command
**Generated on**: [DATE]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
