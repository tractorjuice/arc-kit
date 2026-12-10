# Home Office Test Strategy Guide

> **Command**: `/arckit-uk-homeoffice:uk-ho-test-strategy` | **Overlay**: [UK Home Office Engineering Overlay](uk-homeoffice-engineering-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Writes a product's test strategy, built around two Home Office standards and one principle:

- **Developer Testing** (SEGAS-00013): test early and often, automate tests, make them repeatable, measure how well testing works, make every test's purpose and result clear, and think about edge cases
- **Test pyramid** (SEGAS-00017): many fast tests at the base, components tested together in the middle, few end-to-end tests at the top, automation wherever practical, and measures that show the tests are working
- **Quality assurance and testing**, the Home Office principle with eleven practices, from setting quality goals to testing with real users and managing risk

ArcKit's core commands have no test strategy, so this command writes one. It plans the testing, records what is in place now, and assesses the 11 MUST requirements.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-HOTEST-v1.0.md`, holding:

- quality goals, agreed or proposed, with where each target comes from
- the test pyramid: each level, its tools, where it runs, who owns it and its current state
- accessibility, performance, security, infrastructure and operational acceptance testing
- environments, and what a change must pass to move on
- which tests cover each requirement, and which requirements have none
- edge cases, the measures to capture, and how the product applies each of the eleven practices
- a status, evidence, gap and owner for each of the 11 requirements, with actions and risks

## Usage

```text
/arckit-uk-homeoffice:uk-ho-test-strategy 001
/arckit-uk-homeoffice:uk-ho-test-strategy 001 --repo ../visa-checker
```

With `--repo`, the command sorts the test files into the levels of the pyramid, finds which pipeline jobs run them and whether a failure stops the pipeline, and reads coverage settings. It never runs a test.

## What it asks

Three things only the team knows. Each defaults to "not confirmed":

- whether quality goals are agreed
- whether the product is tested with real users
- which test measures the team captures today

## Things it will not do

- Invent a quality target or a measured value.
- Count its own draft as evidence. A requirement the strategy plans for stays unmet until the strategy is approved.
- Say what the Home Office's internal quality material requires, such as its security testing standard or QA Strategy. It records those as pending.

## Related commands

- `/arckit-uk-homeoffice:uk-ho-reliability`: load, stress, soak and resilience testing in detail
- `/arckit-uk-homeoffice:uk-ho-api`: the API tests SEGAS-00015.8 asks for
- `/arckit:traceability`: trace each requirement to its tests once they exist
- `/arckit:risk`: record the quality risks
