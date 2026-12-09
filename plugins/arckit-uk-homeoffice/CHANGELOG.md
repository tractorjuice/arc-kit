# Changelog: arckit-uk-homeoffice

All notable changes to the `arckit-uk-homeoffice` plugin will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

Initial release of `arckit-uk-homeoffice`, an experimental overlay built from the Home Office's public Engineering Guidance and Standards (SEGAS). Not made or endorsed by the Home Office.

- `uk-ho-segas`: assess a product against the SEGAS standards (17 assessed standards, 94 MUST requirements), with evidence from the project's documents and, optionally, a local repository read without running anything
- `uk-ho-principles`: adopt the 19 Home Office engineering principles as the global architecture principles (`ARC-000-PRIN`), merged with, replacing or mapped to any existing principles
- `uk-ho-ai-engineering`: assess AI-assisted engineering against SEGAS-00020 Use AI and the AI tools principle
- `uk-ho-product-docs`: review and index the SEGAS-00003 minimal documentation set
- `uk-ho-api`: review each API against SEGAS-00015 and SEGAS-00016 (17 MUST requirements), with findings read from its specification and no request sent to the API
- `uk-ho-reliability`: assess and plan reliability against SEGAS-00011, 00014 and 00018 (19 MUST requirements), with service level objectives, performance testing, DORA metrics and an improvement plan
- `uk-ho-test-strategy`: write a test strategy around SEGAS-00013 and SEGAS-00017 (11 MUST requirements) and the eleven practices of the quality assurance and testing principle
- `references/ho-segas-standards.md`, `references/ho-engineering-principles.md` and `references/ho-engineering-patterns.md`, built from the Home Office repository at commit `2c279e2ca` (4 December 2026) by `scripts/uk-homeoffice/build-references.py`, with the Home Office's MIT licence notice
- `references/ho-assessment-rules.md`: the overlay's rules for evidence, statuses, reading a repository, checking the live standards list and handling internal Home Office material
- Six document type codes registered in core: `HOSEGAS`, `HOAIENG`, `HODOCS`, `HOAPI`, `HOREL`, `HOTEST`
- Behavioural eval cases in `evals/`, one per command plus an injection case whose repository carries a planted instruction and a fake password
