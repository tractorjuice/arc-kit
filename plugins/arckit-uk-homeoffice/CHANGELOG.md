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
- `references/ho-segas-standards.md` and `references/ho-engineering-principles.md`, built from the Home Office repository at commit `2c279e2ca` (4 December 2026) by `scripts/uk-homeoffice/build-references.py`, with the Home Office's MIT licence notice
- `references/ho-assessment-rules.md`: the overlay's rules for evidence, statuses, reading a repository, checking the live standards list and handling internal Home Office material
- Three document type codes registered in core: `HOSEGAS`, `HOAIENG`, `HODOCS`
- Five behavioural eval cases in `evals/`, one per command plus an injection case whose repository carries a planted instruction and a fake password
