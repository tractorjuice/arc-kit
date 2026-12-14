# Changelog: arckit-uk-moj

All notable changes to the `arckit-uk-moj` plugin will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

Initial release of `arckit-uk-moj`, an experimental overlay built from the Ministry of Justice's public technical guidance on its Developer Portal. Not made or endorsed by the Ministry of Justice.

- `uk-moj-tda`: draft the architectural, data and security alignment sections of a Technical Design Authority submission, 17 items in the guidance's order, each with its TCoP points, the evidence behind the answer and the gap, ready to copy into the MoJ's own template, with every outcome left pending and the Security Operations Centre's contact never named
- `uk-moj-ai-governance`: assess an AI system, model or engineering tool against the 27 items of the Engineering AI Governance Framework, with a tools register held against the approved tools list (Claude Code, which runs ArcKit, is not on it), the five kinds of test, the accountable roles and the route to the TDA's sign-off before launch
- `uk-moj-hosting`: record a hosting decision against the hosting standard and the portal's decision tree, starting from the Cloud Platform default and moving off it only on evidence, with both pages quoted where they differ on legacy services and the open questions listed for the hosting team
- `uk-moj-principles`: adopt the MoJ's architecture, development, frontend, interoperability, software engineering and responsible AI principles as the global architecture principles (`ARC-000-PRIN`), kept alongside, replacing or mapped to any existing principles, with sets the organisation can leave out
- `uk-moj-engineering`: check a repository against the software and front end engineering standards, versioning, ownership and updates, licensing, naming and the portal's Dependabot and accessibility guidelines, 57 items, with every GitHub Action not pinned to a full commit SHA listed by file and line, the Dependabot file compared with the repository's package manifests folder by folder, settings only GitHub shows left to confirm, and the pages' disagreements on branching, `CODEOWNERS.md` and Dependabot quoted, not settled
- `uk-moj-api`: check one API against the portal's API design standards (`MOJ-API-01` to `05`), the interoperability page's best practices (`MOJ-INT-01` to `06`) and the API bullets of the software engineering standards, from its specification, code and documents, with a credential in a query string Not met by location only and the error-format difference (the portal's JSON body or RFC 9457) left to the guidance owners
- `uk-moj-oss-product`: rate one third-party open source product against the five criteria of "Using 3rd-party open source products" and its licence, from the product's own public pages fetched in the run, each cited with its URL and date, an unanswered use taken as a critical security function, and each risk's acceptance left pending with the technical architect and the TDA; one numbered document per product in `research/`
- `uk-moj-runbook`: draft the service's runbook in the format of "Documenting how your service is supported", seven mandatory and nine optional fields in the page's order, shared contacts only, the description counted under 50 words, acronyms checked, the last review date pending until a person checks it, and nothing that shouldn't be published
- `uk-moj-operations`: weigh whether a service needs out-of-hours support, check the team can sustain a rota (six people, ideally eight, or a third party) against the ten core criteria with each person's share of on-call time worked out, never copy a personal contact, and test any planned code freeze against the six conditions of "Avoid code freezes"
- Ten reference files built by `scripts/uk-moj/build-references.py` from `ministryofjustice/technical-guidance` at commit `14442f39d` (30 October 2026) and `ministryofjustice/ministry-of-justice-developer-portal` at commit `549d2c0f4` (10 November 2026), with each repository's MIT notice
- `references/moj-assessment-rules.md`: the overlay's rules for evidence, statuses, checking the sources are current and due for review, pages that disagree, reading a repository, internal MoJ material and ArcKit's own place under the AI governance framework
- Eight document type codes registered in core: `MOJTDA`, `MOJAIGOV`, `MOJHOST`, `MOJENG` (one per repository, in `audits/`), `MOJAPI` (one per API, in `audits/`), `MOJOSS` (one per product, in `research/`), `MOJRUN` and `MOJOPS`
- Behavioural eval cases in `evals/`, one per command plus an injection case whose repository carries a planted instruction and a fake token
