# [ORGANIZATION_NAME] Architecture Principles: Ministry of Justice Technical Guidance

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-moj:uk-moj-principles`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---------|------|--------|---------|-------------|---------------|
| [VERSION] | [DATE] | ArcKit AI | Initial creation from `/arckit-uk-moj:uk-moj-principles` command | PENDING | PENDING |

---

## Executive Summary

These are the architecture principles for [ORGANIZATION_NAME]'s projects. [They adopt the principles in the Ministry of Justice's technical guidance: the architecture items its Technical Design Authority checks every proposal against (section I), its Development Principles (II), its Frontend Development Principles (III), its interoperability practices (IV), the guiding principles of its software engineering standards (V) and its principles of responsible AI (VI).[ Section VII keeps the organisation's own principles.] / Map only: section VII holds the organisation's own principles, which are the only ones adopted, and section VIII maps them to the MoJ's.]

**Scope**: every project in this repository
**Authority**: [Architecture governance body that approves these principles]
**How they are used**: `/arckit:principles-compliance` scores a project against each principle; `/arckit:hld-review`, `/arckit:dld-review` and `/arckit:conformance` check designs against them. A TDA submission is drafted by `/arckit-uk-moj:uk-moj-tda`, and AI work is assessed against the full Engineering AI Governance Framework by `/arckit-uk-moj:uk-moj-ai-governance`.

**How binding they are**: the MoJ words its sets differently, and this document keeps the difference. The TDA asks every proposal how it meets the architecture items in section I. The AI framework "must be used to guide all AI initiatives". The Development Principles "are guidance, not The Law - there will always be edge cases, but you should expect to be challenged if you go your own way". The Frontend Development Principles "aren't mandatory, but you should be able to provide a good argument if you choose to depart from them".

## Source

- **Pages**: [one line per adopted set, each with its page link and when the MoJ last reviewed it, e.g. "Development Principles: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/development-principles>, last reviewed 2024-11-28"]
- **Snapshot**: copied from the MoJ technical guidance repository, <https://github.com/ministryofjustice/technical-guidance>, at commit [SHA] ([DATE]), under its MIT licence, Crown Copyright (Ministry of Justice). [The statements and rationales in sections I to VI are the MoJ's own words. / Map only: the principles in section VII are the organisation's own; only the mapping in section VIII refers to the MoJ's principles, which this document does not adopt.]
- **Live source checked**: [Yes, on YYYY-MM-DD: no changes / Yes: added ..., removed ... / No: reason]
- **Review dates**: [Pages past their review date, named, with "confirm the page is still current with {owner channel}" / none]
- **ArcKit's additions**: the identifiers (`MOJ-ARCH-01`, `MOJ-DEV-01` and the rest, numbered in page order: the MoJ does not number its principles), the validation gates, and this document's layout.
- **Not an MoJ document**: written with ArcKit's community Ministry of Justice overlay, which the MoJ did not make or endorse. It is AI-assisted output and needs review and approval by a named person before it is adopted.
- **Left out**: [The sets the organisation chose to leave out, each with "by choice" / none]

---

[Under Map only, leave out sections I to VI entirely, headings included, from here to section VII. Leave out any set the organisation chose to leave out, heading included, and say so under Source.]

## I. Architecture

The MoJ asks every proposal to its Technical Design Authority how it meets these seven items, in the "Architectural Alignment" section of its TDA Submission Template. Source: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-architectural-alignment>

[REPEAT THIS BLOCK FOR EACH ITEM, MOJ-ARCH-01 TO MOJ-ARCH-07]

### MOJ-ARCH-[nn]: [The item's heading, e.g. Re-use before buy, buy before build]

**Principle Statement**:
[The item's "What?", quoted.]

**Rationale**:
[The item's "Why", quoted: the TCoP points the proposal must show.]

**Implications**:

- [The item's "How?", in the MoJ's words]

**Validation Gates** (ArcKit's checks):

- [ ] [A check a reviewer can tick, worded as a check on the project]

**TCoP points**: [The points the item cites]

---

[END REPEAT]

## II. Development

Source: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/development-principles>. "These principles are stated in no particular order, and are *always* open to debate."

[REPEAT THIS BLOCK FOR EACH PRINCIPLE, MOJ-DEV-01 TO MOJ-DEV-10, AND IN THE SAME FORM FOR SECTIONS III TO VI]

### MOJ-DEV-[nn]: [The principle's heading, e.g. Share the knowledge]

**Principle Statement**:
[The heading, quoted.]

**Rationale**:
[The MoJ's text under the heading, quoted. Where it runs past two paragraphs, quote the opening and link the page for the rest.]

**Implications**:

- [Any list under the heading, in the MoJ's words; leave the field out where there is none]

**Validation Gates** (ArcKit's checks):

- [ ] [A check a reviewer can tick]

---

[END REPEAT]

## III. Frontend

Source: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/frontend-development-principles>. "These principles aren't mandatory, but you should be able to provide a good argument if you choose to depart from them."

[MOJ-FE-01 TO MOJ-FE-15, IN THE FORM ABOVE]

## IV. Interoperability

Source: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/principles/interoperability>, its section "Interoperability best practice in 2026".

[MOJ-INT-01 TO MOJ-INT-06, IN THE FORM ABOVE. The statement is the practice's heading; the rationale is its opening paragraph; the implications are the points it lists.]

## V. Software Engineering

Source: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/justice-digital-software-engineering-standards>, its section "Guiding principles".

[MOJ-ENG-01 TO MOJ-ENG-05, IN THE FORM ABOVE. The statement is the MoJ's line after the label, e.g. "uniform practices across projects using standardised frameworks, libraries and coding styles"; there is no rationale beyond it, so write "The MoJ's guidance gives no rationale beyond the statement." under Rationale, and "The MoJ's guidance lists no implications." under Implications.]

## VI. Responsible AI

Source: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/ai-governance-framework>, its section "Principles of responsible AI". The framework "must be used to guide all AI initiatives, including AI systems, models and tooling".

[MOJ-AI-01 TO MOJ-AI-07, IN THE FORM ABOVE. The statement is the MoJ's text after the label, quoted; where the text has no second sentence that gives a rationale, write "The MoJ's guidance gives no rationale beyond the statement." under Rationale, and "The MoJ's guidance lists no implications." under Implications where it lists none.]

## VII. Organisation Principles

[Only when the organisation's own principles are kept, including under Map only. Each keeps its earlier wording under the heading `### ORG-[n]. [Name]`, where n is its earlier number, with a line "Overlaps with: [MOJ-xxx-nn]" where it does, except under Map only, where section VIII holds the overlaps.]

## VIII. Mapping to the MoJ's Principles

[Only when the organisation chose to map rather than adopt.]

| Organisation principle | MoJ principles it covers | Gap |
|---|---|---|
| [Name] | [MOJ-ARCH-nn Name; MOJ-DEV-nn Name] | [What the MoJ's principle asks that the organisation's does not] |

---

## IX. Exception Process

A project that cannot follow a principle records why in an architecture decision (`/arckit:adr`) giving the reason, the compensating measures, the risk accepted, who accepted it and the date it will be reviewed again. For the architecture items in section I, the TDA asks the team to explain the departure in its submission. For the principles of responsible AI, the framework's own rules apply: AI-enabled work goes to the Solution Surgery and the TDA, which must sign it off before launch.

---

## X. Principle Summary Checklist

| ID | Name | Set | How binding |
|----|------|-----|-------------|
| MOJ-ARCH-01 | Re-use before buy, buy before build | Architecture | Asked of every TDA proposal |
| MOJ-ARCH-02 | Configure, not customise to improve business agility | Architecture | Asked of every TDA proposal |
| MOJ-ARCH-03 | User-led to meet user needs | Architecture | Asked of every TDA proposal |
| MOJ-ARCH-04 | Cloud First | Architecture | Asked of every TDA proposal |
| MOJ-ARCH-05 | Control technical diversity, simplifies the estate | Architecture | Asked of every TDA proposal |
| MOJ-ARCH-06 | Manage obsolescence to reduce technical debt | Architecture | Asked of every TDA proposal |
| MOJ-ARCH-07 | Use open standards | Architecture | Asked of every TDA proposal |
| [MOJ-DEV-nn, MOJ-FE-nn, MOJ-INT-nn, MOJ-ENG-nn, MOJ-AI-nn: one row each, for the sets adopted] | [ ] | [ ] | [Guidance / Not mandatory / Must guide all AI initiatives] |

[If the live source adds or removes a principle, follow the live set.]

---

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Principles: how existing principles combine] | [Keep both / Replace / Map only / not asked: no existing principles] | [User / default, not asked] |
| [Leave out: sets left out] | [None / list] | [User / default, not asked] |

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

## Licence

[Leave this section out under Map only.]

Sections I to VI quote the Ministry of Justice's technical guidance, published under the MIT licence. Its notice is reproduced as that licence requires:

[The notice for <https://github.com/ministryofjustice/technical-guidance>, copied whole from the Licence section of `moj-principles.md`, as a quote block]

---

**Generated by**: ArcKit `/arckit-uk-moj:uk-moj-principles` command
**Generated on**: [DATE]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
