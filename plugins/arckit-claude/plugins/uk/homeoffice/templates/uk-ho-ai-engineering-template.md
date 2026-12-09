# Home Office AI-Assisted Engineering Assessment: [PRODUCT_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-homeoffice:uk-ho-ai-engineering`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-homeoffice:uk-ho-ai-engineering` command | PENDING | PENDING |

---

## Scope of this assessment

This document assesses how the [PRODUCT_NAME] team uses AI tools to build software, against the Home Office's Use AI standard (SEGAS-00020) and its principle "Use AI tools in Home Office Digital product teams".

- **Engineering, not the product.** It covers AI used to design, write, test, review and document the software. AI inside the product is covered by `/arckit:ai-playbook` and `/arckit:atrs`.
- **Not a Home Office outcome.** It was prepared with ArcKit's community Home Office overlay, which the Home Office did not make or endorse. It cannot see the Technology Register or the departmental AI guardrails, so it never confirms that a tool or use is approved.
- **AI-assisted.** It was prepared with an AI tool. Under SEGAS-00020 a suitably experienced person must review and approve it before anyone relies on it.
- **Requirement numbers are ArcKit's.** `SEGAS-00020.3` means the third requirement on the standard's page.

| Field | Value |
|---|---|
| **Product** | [PRODUCT_NAME] |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`)] |
| **Assessment date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `ho-segas-standards.md`, built from the Home Office repository at commit [SHA] ([DATE]); SEGAS-00020 last updated [DATE] |
| Live list checked | [Yes, on YYYY-MM-DD: no changes / Yes: SEGAS-00020 updated on YYYY-MM-DD / No: reason] |

---

## Executive Summary

[Two short paragraphs. First: which AI tools the team uses and for what, and the overall position against the ten requirements in plain words. Second: the gaps that matter most (usually approval, traceability and data exposure) and what would close them.]

### Position against SEGAS-00020

| Ref | Requirement | Status |
|---|---|---|
| SEGAS-00020.1 | AI‑assisted outputs MUST be reviewed and approved by a human before reaching production | [Status] |
| SEGAS-00020.2 | AI‑assisted changes MUST be traceable through engineering processes | [Status] |
| SEGAS-00020.3 | You MUST test your code | [Status] |
| SEGAS-00020.4 | You MUST follow the guardrails | [Status] |
| SEGAS-00020.5 | You MUST plan for the worst | [Status] |
| SEGAS-00020.6 | You MUST ensure that sensitive, personal, classified, or otherwise restricted data is not exposed to AI tools unless explicitly approved | [Status] |
| SEGAS-00020.7 | AI‑assisted code MUST meet the same security expectations as human‑written code | [Status] |
| SEGAS-00020.8 | You MUST understand and manage the risks of AI‑introduced dependencies, libraries, or code patterns | [Status] |
| SEGAS-00020.9 | AI usage MUST evolve in line with updated guidance, standards, and organisational guardrails | [Status] |
| SEGAS-00020.10 | You MUST only use approved tools | [Status] |

[If the live list shows SEGAS-00020 has changed, use its live requirement titles here instead.]

---

## AI tools and uses

| Tool | Used for | Evidence it is in use | Technology Register status |
|---|---|---|---|
| [Tool name] | [Completion / small functions / agentic coding / PR summaries / code review / tests / documentation] | [Configuration file, commit trailers, the user's statement] | [Approved: reference / PENDING: confirm on the Technology Register / Not approved] |

### How far AI acts on its own

| Field | Value |
|---|---|
| **Autonomy** | [Suggestions and chat only / Agent writes changes a person reviews / Agent opens or merges pull requests / PENDING] |
| **What an agent can run** | [Commands, tools, network access; or N/A] |
| **Credentials an agent holds** | [None / development only / ...; never production] |
| **Where it runs** | [Engineer's machine / sandbox / isolated environment / CI] |
| **Point where a person must approve** | [Pull request review before merge / ...] |

### What the tools can see

| Field | Value |
|---|---|
| **Data the tools are given** | [Code and documentation only / some restricted data with approval / PENDING] |
| **Approval for restricted data** | [Reference / None needed / PENDING: confirm with the information assurance lead] |
| **Exclusions configured** | [Files or repositories excluded from AI tools, and where that is set] |

### Traceability in the repository history

| Measure | Value |
|---|---|
| Window | [Last N commits, from YYYY-MM-DD to YYYY-MM-DD / no repository given] |
| Commits with an AI marker in the message | [n] |
| Commits with an AI co-author trailer | [n, by tool] |
| ArcKit documents with a Build Provenance block | [n] |
| Pull request template asks about AI use | [Yes / No / no template] |

---

## Assessment by requirement

| Ref | Requirement | Status | Evidence | Gap and action | Owner |
|---|---|---|---|---|---|
| SEGAS-00020.1 | [Requirement title, quoted exactly] | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable] | [Cited evidence] | [— or the gap and the action] | [Role] |

[One row for each requirement, in order.]

## Controls

| Requirement | Control relied on | In place? | Where it lives |
|---|---|---|---|
| SEGAS-00020.1 | [Required pull request review by a suitably experienced engineer] | [Yes / No / Not evidenced] | [Branch protection on the host / CODEOWNERS / ...] |

[One row for each control. A requirement may rest on more than one.]

---

## Risks

| # | Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| 1 | [For example: an AI-suggested package that does not exist is registered by an attacker and installed] | [L/M/H or the project's scale] | [L/M/H] | [Dependency review in the pipeline; SEGAS-00007] | [Role] |

## Items needing confirmation

| # | Requirement | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | SEGAS-00020.10 | [PENDING: confirm each tool on the Technology Register] | [Technology Register owner] |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Register / Data / Autonomy] | [Answer] | [User / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| SEGAS-00020 | Use AI | Home Office | Every requirement in this assessment |
| HO-AI-TOOLS | Use AI tools in Home Office Digital product teams (principle) | Home Office | Tools and uses |
| SEGAS-00007 | Managing the security of software dependencies | Home Office | SEGAS-00020.8 |
| SEGAS-00013 | Developer Testing | Home Office | SEGAS-00020.3 |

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

**Generated by**: ArcKit `/arckit-uk-homeoffice:uk-ho-ai-engineering` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
