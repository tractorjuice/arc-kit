# Home Office Test Strategy: [PRODUCT_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-homeoffice:uk-ho-test-strategy`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-homeoffice:uk-ho-test-strategy` command | PENDING | PENDING |

---

## Scope of this strategy

This is the test strategy for [PRODUCT_NAME]. It is built around two Home Office standards, Developer Testing (SEGAS-00013) and Test pyramid (SEGAS-00017), and the eleven practices of the Home Office principle "Quality assurance and testing".

- **Not a Home Office outcome.** It was prepared with ArcKit's community Home Office overlay, which the Home Office did not make or endorse. It cannot see the Home Office's internal quality assurance and testing material, so anything that rests on it is listed under "Items needing confirmation".
- **AI-assisted.** It was prepared with an AI tool. Under SEGAS-00020 a suitably experienced person must review and approve it before anyone relies on it; until then its status stays DRAFT.
- **Nothing was run.** The current state comes from reading the documents and the repository; no test was run.
- **Requirement numbers are ArcKit's.** `SEGAS-00017.4` means the fourth requirement on that standard's page.

| Field | Value |
|---|---|
| **Product** | [PRODUCT_NAME] |
| **Architecture in brief** | [Components and interfaces the tests must cover] |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`)] |
| **Strategy date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `ho-segas-standards.md` and `ho-engineering-principles.md`, built from the Home Office repository at commit [SHA] ([DATE]); SEGAS-00013 last updated [DATE], SEGAS-00017 [DATE], the principle [DATE] |
| Live list checked | [Yes, on YYYY-MM-DD: no changes / Yes: SEGAS-000NN updated on YYYY-MM-DD / No: reason] |

---

## Executive Summary

[Two short paragraphs. First: how the product is tested now, the shape of its test pyramid, and the overall position against the two standards in plain words. Second: what the strategy changes and the first actions.]

### Position against the standards

| Ref | Requirement | Status |
|---|---|---|
| SEGAS-00013.1 | You MUST test early and often | [Status] |
| SEGAS-00013.2 | You MUST automate tests | [Status] |
| SEGAS-00013.3 | You MUST make tests repeatable | [Status] |
| SEGAS-00013.4 | You MUST have a way of measuring the effectiveness of testing | [Status] |
| SEGAS-00013.5 | Tests MUST have a purpose and explicit result | [Status] |
| SEGAS-00013.6 | You MUST think about the edge cases | [Status] |
| SEGAS-00017.1 | You MUST prioritise early testing | [Status] |
| SEGAS-00017.2 | You MUST validate the integration of your components | [Status] |
| SEGAS-00017.3 | You MUST automate where practical to do so | [Status] |
| SEGAS-00017.4 | You MUST avoid large numbers of end-to-end tests | [Status] |
| SEGAS-00017.5 | You MUST capture metrics to provide evidence of the efficiency of your tests | [Status] |

[If the live list shows either standard has changed, use its live requirement titles here instead.]

---

## Quality goals

| Goal | Measure | Target | Source | State |
|---|---|---|---|---|
| [For example: caseworkers can complete a check in under 30 seconds] | [95th percentile journey time] | [30 seconds / PENDING: agree with the product owner] | [BR-001 / acceptance criteria / none] | [Agreed / Proposed] |

## The test pyramid

| Level | What it proves for this product | Tools | Runs where | Stops the pipeline? | Owner | Current state | Intended share |
|---|---|---|---|---|---|---|---|
| Unit | [Each function and class behaves as intended, in isolation] | [Framework] | [Local; pipeline on every change] | [Yes / No] | [Role] | [n test files in `<path>` / none] | [Largest] |
| Contract | [Each API keeps its agreement with its consumers] | [Tool] | [Where] | [Yes / No] | [Role] | [State] | [Share] |
| Component | [Each service works on its own, with its dependencies replaced] | [Tool] | [Where] | [Yes / No] | [Role] | [State] | [Share] |
| Component integration | [Components work together] | [Tool] | [Where] | [Yes / No] | [Role] | [State] | [Share] |
| Integration | [The service works with real dependencies] | [Tool] | [Where] | [Yes / No] | [Role] | [State] | [Share] |
| End-to-end | [Only the critical user journeys and high-risk areas] | [Tool] | [Where] | [Yes / No] | [Role] | [State] | [Smallest] |

### Other test types

| Type | What it covers | Tools | Runs where | Current state |
|---|---|---|---|---|
| Accessibility | [Screens against the Home Office Accessibility Standard; assistive technology checks with users] | [Tool] | [Where] | [State] |
| Performance | [Baseline in the pipeline; load, stress and soak in the reliability assessment] | [Tool] | [Where] | [State] |
| Security | [Static analysis, dependency and dynamic scanning] | [Tool] | [Where] | [State] |
| Infrastructure as code | [Static and dynamic tests of infrastructure definitions] | [Tool] | [Where] | [State] |
| Operational acceptance | [Recovery from disruption, fail-safe behaviour, no data lost in a crash] | [Tool] | [Where] | [State] |

## Environments and progression

| Environment | Purpose | Tests run | Criteria to move on | Matches production? |
|---|---|---|---|---|
| Local | [An engineer runs the service and its tests] | [Unit, component] | [All pass before a pull request] | [—] |
| [Pipeline] | [Every change] | [Tests] | [Criteria] | [—] |
| [Staging] | [Before production] | [Tests] | [Criteria] | [How closely] |

## Requirement coverage

| Requirement | Pyramid levels | Test evidence | Coverage |
|---|---|---|---|
| [FR-001] | [Unit, component, end-to-end] | [Path, or —] | [Covered / Planned / Not covered] |

[One row for each requirement, or one row per requirement group with counts when there are more than 50, listing each requirement not covered by name.]

## Edge cases

| Area | Edge cases to test | Level |
|---|---|---|
| [For example: document number input] | [Empty, too long, illegal characters, a valid number with the wrong nationality] | [Unit, contract] |

## Measures

| Measure | Required by | How it is captured | Current value | Threshold | Who sees it |
|---|---|---|---|---|---|
| Defect density | SEGAS-00017.5 | [Source] | [Value / Not measured] | [Threshold] | [Audience] |
| Test execution time | SEGAS-00017.5 | [Source] | [Value] | [Threshold] | [Audience] |
| Percentage of unreliable tests | SEGAS-00017.5 | [Source] | [Value] | [Threshold] | [Audience] |
| Defect leakage across levels | SEGAS-00017.5 | [Source] | [Value] | [Threshold] | [Audience] |
| Automation coverage | SEGAS-00017.5 | [Source] | [Value] | [Threshold] | [Audience] |
| Where bugs are captured, including production | Quality principle, practice 10 | [Source] | [Value] | [Threshold] | [Audience] |
| Failed builds or releases | Quality principle, practice 10 | [Source] | [Value] | [Threshold] | [Audience] |
| Number of tests and execution time | Quality principle, practice 10 | [Source] | [Value] | [Threshold] | [Audience] |
| Functional coverage of user stories and requirements | Quality principle, practice 10 | [Source] | [Value] | [Threshold] | [Audience] |
| [Code coverage / mutation score] | SEGAS-00013.4 | [Source] | [Value] | [Threshold] | [Audience] |

## Quality practices

| # | Practice | How this product applies it | Evidence | Gap |
|---|---|---|---|---|
| 1 | Establish quality goals for your product that include the quality assurance and testing standards | [How] | [Evidence] | [Gap] |
| 2 | Implement quality engineering standards throughout the test pyramid | [How] | [Evidence] | [Gap] |
| 3 | Update regression tests regularly | [How] | [Evidence] | [Gap] |
| 4 | Test that the product is accessible | [How] | [Evidence] | [Gap] |
| 5 | Test that the product is resilient | [How] | [Evidence] | [Gap] |
| 6 | Test that the product is secure | [How] | [Evidence] | [Gap] |
| 7 | Ensure that your product/project area implements the quality assurance strategy | [How] | [Evidence] | [Gap] |
| 8 | Include end-to-end integration testing | [How] | [Evidence] | [Gap] |
| 9 | Employ your knowledge and experience – test the product with real users | [How] | [Evidence] | [Gap] |
| 10 | Take useful measurements | [How] | [Evidence] | [Gap] |
| 11 | Ensure risk management is embedded in your product | [How] | [Evidence] | [Gap] |

---

## Assessment by requirement

| Ref | Requirement | Status | Evidence | Gap and action | Owner |
|---|---|---|---|---|---|
| SEGAS-00013.1 | [Requirement title, quoted exactly] | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable] | [Cited evidence] | [— or the gap and the action] | [Role] |

[One row for each of the 11 requirements, in order: SEGAS-00013.1 to 00013.6, then SEGAS-00017.1 to 00017.5.]

---

## Actions

| # | Action | Closes | Owner |
|---|---|---|---|
| 1 | [For example: add contract tests for `POST /v1/checks` and run them on every change] | [SEGAS-00017.1, 00017.2] | [Role] |

## Risks

| # | Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| 1 | [For example: no tests run in the pipeline, so a regression reaches staging unseen] | [L/M/H or the project's scale] | [L/M/H] | [Mitigation] | [Role] |

## Items needing confirmation

| # | About | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | [Practice 6] | [PENDING: which security tests the Home Office security testing standard requires for this product] | [The product's Home Office Cyber Security contact] |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Goals / Users / Measures] | [Answer] | [User / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| SEGAS-00013 | Developer Testing | Home Office | SEGAS-00013.1 to 00013.6 |
| SEGAS-00017 | Test pyramid | Home Office | The test pyramid; SEGAS-00017.1 to 00017.5 |
| HO-QAT | Quality assurance and testing (principle) | Home Office | Quality practices; measures |
| HO-SHIFT-LEFT | Catch defects early (shift quality left) (pattern) | Home Office | Environments and progression |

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

**Generated by**: ArcKit `/arckit-uk-homeoffice:uk-ho-test-strategy` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
