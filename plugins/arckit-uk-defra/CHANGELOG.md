# Changelog: arckit-uk-defra

All notable changes to the `arckit-uk-defra` plugin will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

Initial release of `arckit-uk-defra`, an experimental overlay built from Defra's public AI digital toolkit and architecture guardrails. Not made or endorsed by Defra.

- `uk-defra-ai-triage`: check whether AI is right for an idea against the toolkit's five questions and the eight criteria AICE scores a request on, with the ethics questions, a suggested pattern and the options considered for GR-AI-01
- `uk-defra-ai-delivery`: assess how a delivery team and its suppliers use AI tools against the toolkit's rules, with a register of AI tools and MCP servers, their radar status and the data they may see, and GR-AI-07
- `uk-defra-ai-guardrails`: assess a service against the eleven AI guardrails (GR-AI-01 to GR-AI-11) using the evidence Defra asks for in its current phase, with the exception route for each gap
- `uk-defra-ai-agents`: assess the design of a service's AI agents against GR-AI-08 to GR-AI-11 and the toolkit's "Working with AI agents" page, agent by agent, with approval resting on a prompt alone counted as not met
- `uk-defra-guardrails`: assess a service against all of Defra's architecture guardrails in the areas that apply in its phase, with the ten-point self-assurance checklist, the route for each gap and the guardrails a tool could check in its repository
- `uk-defra-exception`: draft an exception request for a Must guardrail in Defra's template, in `exceptions/`, one per guardrail; a Should guardrail goes to an ADR, and a security control also to the security exception process
- `uk-defra-tda`: draft a Technical Design Authority submission in Defra's eight-section template, after Defra's five routing questions, kept to five pages with every outcome left pending
- `uk-defra-principles`: adopt the DDTS doctrine and the eight Strategic Architecture Principles as the global architecture principles (`ARC-000-PRIN`), kept alongside, replacing or mapped to any existing principles
- Seven reference files built by `scripts/uk-defra/build-references.py` from `DEFRA/service-manual-ui` at commit `672793025` (9 December 2026) and `DEFRA/architecture` at commit `b3036ceb2` (14 October 2026), with Defra's Open Government Licence notice
- `references/defra-assessment-rules.md`: the overlay's rules for evidence, statuses, phases, checking the sources are current, reading a repository, internal Defra material and ArcKit's own place on Defra's tools radar
- Seven document type codes registered in core: `DEFAITRI`, `DEFAIDEL`, `DEFAIGR`, `DEFAIAG`, `DEFGR`, `DEFTDA`, and `DEFEXC`, which is numbered and kept in a new `exceptions/` folder that the dashboard, the manifest and every runtime's hooks know about
- Behavioural eval cases in `evals/`, one per command plus an injection case whose repository carries a planted instruction and a fake token
