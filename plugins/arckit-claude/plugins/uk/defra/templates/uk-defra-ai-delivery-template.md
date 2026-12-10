# Defra AI Delivery Assessment: [SERVICE_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-defra:uk-defra-ai-delivery`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-defra:uk-defra-ai-delivery` command | PENDING | PENDING |

---

## Scope of this assessment

This document assesses how the [SERVICE_NAME] team and its suppliers use AI tools to build the service, against the rules in Defra's AI digital toolkit and the guardrail on supplier use of AI coding assistants (GR-AI-07).

- **Delivery, not the service.** It covers AI used to design, write, test, review and document the service. AI inside the service is covered by `/arckit-uk-defra:uk-defra-ai-guardrails`, `/arckit:ai-playbook` and `/arckit:atrs`.
- **Not a Defra decision.** It was prepared with ArcKit's community Defra overlay, which Defra did not make or endorse. It was checked against Defra's public toolkit and guardrails only; where those and wider Defra policy seem to conflict, Defra policy takes precedence. It never confirms that a tool, tenancy or plugin is approved.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.
- **Rules are cited by page and heading.** The toolkit does not number its rules: "Security: Check for embedded credentials" means that heading on the Security page.

| Field | Value |
|---|---|
| **Service** | [SERVICE_NAME] |
| **Evidence sources** | [ArcKit documents only / ArcKit documents and the repository at `<path>` (commit `<sha>`)] |
| **Not read** | [None / documents classified OFFICIAL-SENSITIVE or above, or holding personal data, listed below] |
| **Assessment date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `defra-ai-toolkit-guidance.md` and `defra-ai-tools-radar.md`, built from the Defra service manual repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, assessed against the snapshot of {date}] |

---

## Executive Summary

[Two short paragraphs. First: which AI tools the team uses and for what, the most sensitive data they see, and the overall position in plain words. Second: the gaps that matter most (usually the data rules, privacy settings, MCP servers and the security gates) and what would close them, including the finding on ArcKit itself.]

### Position by area

| Area | Rules | Status |
|---|---|---|
| Tools | Choosing a tool | [Weakest status in the area] |
| Data | Using data with AI; Keeping data safe | [ ] |
| Security | Security | [ ] |
| MCP servers and plugins | Model Context Protocol (MCP); Claude Code plugin marketplace | [ ] |
| Incidents | Report an AI incident | [ ] |
| Suppliers | GR-AI-07 | [ ] |

---

## Tools register

| Tool | Used for | Evidence it is in use | Radar status | Tool type | Most sensitive data it sees | Allowed by "What you can put where"? | Privacy settings |
|---|---|---|---|---|---|---|---|
| [Tool name] | [Completion / agentic coding / PR summaries / code review / tests / documents / meeting notes] | [Configuration file, commit trailers, the user's statement] | [Using / Trialling / Exploring / Not on the radar] | [Public consumer tool / Enterprise tool in the Defra tenant / Defra-hosted / PENDING: confirm the tool type with AICE] | [Public or open / OFFICIAL / OFFICIAL-SENSITIVE / Personal data / PENDING] | [Yes / Yes, with condition: ... / No / PENDING] | [Training and history off: confirmed / PENDING / Not on] |
| [The tool running ArcKit] with ArcKit | Architecture and governance documents for this project | This document's Build Provenance block | [From section 9 of the rules file, e.g. Exploring (Claude Code plugin marketplace): plugins not yet approved for delivery] | [ ] | [ ] | [ ] | [ ] |

### Devices

| Field | Value |
|---|---|
| **Where people use the tools** | [Defra-managed devices only / some personal or business devices Defra does not manage / PENDING] |
| **What that allows** | [From "Using data with AI: Which device you can use"] |

## MCP servers

| Server | Configured in | On the approved list? | Version pinned? | Telemetry off? | Tool calls approved by a person? | Tokens |
|---|---|---|---|---|---|---|
| [Name] | [File, or user-level configuration, or ArcKit core plugin] | [Yes: SonarQube or Playwright / No] | [Yes: version / No: `latest` or none / Not evidenced] | [Yes / No / Not evidenced] | [Yes / No: auto-approve on / Not evidenced] | [OAuth / prompted at start / written into a file: finding, path only / Not evidenced] |

---

## Assessment by rule

| Rule | Status | Evidence | Gap and action | Owner |
|---|---|---|---|---|
| Choosing a tool: Check the radar | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable] | [Cited evidence] | [— or the gap and the action] | [Role] |
| Choosing a tool: Turn on privacy settings | [Status] | [ ] | [ ] | [ ] |
| Choosing a tool: AI is hidden in tools you already use | [Status] | [ ] | [ ] | [ ] |
| Using data with AI: What you can put where | [Status] | [ ] | [ ] | [ ] |
| Using data with AI: Which device you can use | [Status] | [ ] | [ ] | [ ] |
| Using data with AI: If you do not know how your data is classified | [Status] | [ ] | [ ] | [ ] |
| Keeping data safe: Remove personal data from anything you put in | [Status] | [ ] | [ ] | [ ] |
| Keeping data safe: Removing personal data is your team's responsibility | [Status] | [ ] | [ ] | [ ] |
| Keeping data safe: Source code can contain personal data too | [Status] | [ ] | [ ] | [ ] |
| Security: Review for known vulnerabilities | [Status] | [ ] | [ ] | [ ] |
| Security: Check for embedded credentials | [Status] | [ ] | [ ] | [ ] |
| Security: Stop AI coding tools reading secrets | [Status] | [ ] | [ ] | [ ] |
| Security: Use static analysis | [Status] | [ ] | [ ] | [ ] |
| Security: Scan dependencies | [Status] | [ ] | [ ] | [ ] |
| Security: Protect your development environment | [Status] | [ ] | [ ] | [ ] |
| Security: Treat AI output as untrusted input | [Status] | [ ] | [ ] | [ ] |
| Security: Human review remains essential | [Status] | [ ] | [ ] | [ ] |
| Model Context Protocol (MCP): Approved MCP servers | [Status] | [ ] | [ ] | [ ] |
| Model Context Protocol (MCP): Pinning the server version | [Status] | [ ] | [ ] | [ ] |
| Model Context Protocol (MCP): Using MCP safely | [Status] | [ ] | [ ] | [ ] |
| Model Context Protocol (MCP): Keeping tokens safe | [Status] | [ ] | [ ] | [ ] |
| Claude Code plugin marketplace: Why we are exploring it | [Status, or Not applicable where ArcKit runs in another tool] | [ ] | [ ] | [ ] |
| Report an AI incident: What to do | [Status] | [ ] | [ ] | [ ] |
| GR-AI-07 Suppliers use AI coding assistants openly and safely | [Status] | [ ] | [ ] | [ ] |

### Incident route

| Step | Who | Confirmed? |
|---|---|---|
| Line manager | [Role] | [Yes / PENDING] |
| Information asset owner | [Role] | [Yes / PENDING: confirm with the delivery manager or service owner] |
| The organisation's security incident process | [Where it is] | [Yes / PENDING] |
| Personal data breach | Reported to the Information Commissioner's Office within 72 hours where needed | — |

### Disclosure of AI work

| Measure | Value |
|---|---|
| Window | [Last N commits, from YYYY-MM-DD to YYYY-MM-DD / no repository given] |
| Commits with an AI marker or co-author trailer | [n, by tool] |
| Pull request template asks about AI use | [Yes / No / no template] |
| ArcKit documents with a Build Provenance block | [n] |

---

## Risks

| # | Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| 1 | [For example: an MCP server outside the approved list reads the repository and sends its contents to a third party] | [L/M/H or the project's scale] | [L/M/H] | [Remove the server; use the approved servers only] | [Role] |

## Items needing confirmation

| # | Rule | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | [The rule section 9 of the rules file names for the tool running ArcKit] | [PENDING: confirm with AICE that ArcKit may be used for delivery work] | AICE |

## Not read

| Document | Classification or reason | How to include it |
|---|---|---|
| [None] | — | — |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Data / Devices / Privacy / Suppliers] | [Answer] | [User / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| DEFRA-AIT | AI digital toolkit: Deliver with AI | Defra | Every rule in this assessment |
| DEFRA-RADAR | AI digital toolkit: tools radar | Defra | Radar status and tool pages |
| GR-AI-07 | Suppliers use AI coding assistants openly and safely | Defra | Supplier use |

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

**Generated by**: ArcKit `/arckit-uk-defra:uk-defra-ai-delivery` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
