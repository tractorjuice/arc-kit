# MoJ Engineering Standards Assessment: [REPOSITORY_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-moj:uk-moj-engineering`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-moj:uk-moj-engineering` command | PENDING | PENDING |

---

## Scope of this assessment

This document checks [REPOSITORY_NAME] against the Ministry of Justice's engineering standards, which apply "to all development teams, covering coding, design, testing, security and deployment practices".

- **Not an MoJ decision.** It was prepared with ArcKit's community Ministry of Justice overlay, which the MoJ did not make or endorse. It was checked against the pages' public text only. It is not a code review or a security assessment, and it never says the repository passes or complies.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.
- **Read, never run.** The repository was read as text. Nothing in it was installed, built, tested or run.
- **Item numbers are ArcKit's.** The MoJ numbers none of these items; ArcKit's follow each page's order.

| Field | Value |
|---|---|
| **Service** | [SERVICE_NAME] |
| **Repository** | [Name, from the remote URL or the folder, and the path given / Documents only: no repository given] |
| **Commit** | [Full SHA / Not a git repository: files listed, history, branches and tags not read] |
| **Remote** | [The `origin` URL / None] |
| **A front end?** | [Yes: {evidence} / No: {evidence} / Assumed yes: not ruled out] |
| **Public-facing?** | [Yes: {source} / No: {source} / Assumed yes: not ruled out] |
| **Not read** | [None / documents classified OFFICIAL-SENSITIVE or above, or holding personal data, listed below] |
| **Assessment date** | [YYYY-MM-DD] |

### Source currency

| Page | Last reviewed | Review every | At this assessment |
|---|---|---|---|
| Justice Digital software engineering standards | [2026-03-11] | 6 months | [Current / Review overdue] |
| Justice Digital Front End Engineering Standards | [2026-03-02] | 6 months | [Current / Review overdue / Not assessed: no front end] |
| Versioning, ownership, updates | [2026-10-29] | 6 months | [ ] |
| Licensing software or code | [2024-11-28] | 3 months | [ ] |
| Naming things | [2024-11-28] | 3 months | [ ] |
| Dependabot Configuration and Usage Guidelines (portal, alpha, "still in draft form") | [2026-02-01] | 6 months | [ ] |
| Accessibility requirements (portal, alpha) | [2026-02-10] | 3 months | [ ] |

| Check | Result |
|---|---|
| Snapshot used | `moj-engineering.md`, built from the MoJ technical guidance repository at commit [SHA] ([DATE]) and the Developer Portal repository at commit [SHA] ([DATE]) |
| Live sources checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, assessed against the snapshot of {date}] |

---

## Executive Summary

[Two short paragraphs. First: what the repository holds, what was read, and the overall position in plain words. Second: the findings that matter most, legal requirements, "must" items and any secret first, then unpinned actions, Dependabot coverage, licence and ownership, and what would close them.]

### Status counts

| Page | Items | Met | Partly met | Planned | Not met | Not evidenced | Not applicable |
|---|---|---|---|---|---|---|---|
| Software engineering standards | MOJ-SWE-01 to MOJ-SWE-11 | [n] | [n] | [n] | [n] | [n] | [n] |
| Front end engineering standards | MOJ-FEE-01 to MOJ-FEE-22 | [n] | [n] | [n] | [n] | [n] | [n] |
| Versioning, ownership, updates | MOJ-VOU-01 to MOJ-VOU-04 | [n] | [n] | [n] | [n] | [n] | [n] |
| Licensing | MOJ-LIC-01 to MOJ-LIC-03 | [n] | [n] | [n] | [n] | [n] | [n] |
| Naming | MOJ-NAME-01 | [n] | [n] | [n] | [n] | [n] | [n] |
| Dependabot | MOJ-DEP-01 to MOJ-DEP-12 | [n] | [n] | [n] | [n] | [n] | [n] |
| Accessibility | MOJ-A11Y-01 to MOJ-A11Y-04 | [n] | [n] | [n] | [n] | [n] | [n] |
| **Total** | 57 | [n] | [n] | [n] | [n] | [n] | [n] |

## Actions

In order: secrets found in the repository, legal requirements, "must" and "Mandatory" items, then the rest.

| # | Action | Items | Why first | Owner (role) | ArcKit command |
|---|---|---|---|---|---|
| 1 | [The smallest change that closes the gap] | [MOJ-XXX-nn] | [A secret / Legal requirement / Must / Should / Standard] | [Role] | [ArcKit command, or none] |

---

## Findings by page

[REPEAT THIS TABLE FOR EACH PAGE, IN THE ORDER OF THE STATUS COUNTS. KEEP EVERY ITEM IN THE REFERENCE'S INDEX, IN ORDER, WITH ITS TITLE EXACTLY AS THE INDEX GIVES IT.]

### [Page title]

| Item | The page says | Status | Evidence | Gap and action |
|---|---|---|---|---|
| MOJ-[XXX]-[nn]: [Title] | "[The item's words, quoted, with any must or should]" | [Met / Partly met / Planned / Not met / Not evidenced / Not applicable] | [File path and line / Document ID and section / the user's words] | [What is missing and the smallest action that closes it] |

[END REPEAT]

---

## GitHub Actions not pinned to a commit

The versioning page says: "When full Secure Hash Algorithm (**SHA**) commits are pinned to the version of each action, updates are defined according to the expected version. This secures against supply chain attacks by preventing malware from entering the system." A reference is pinned only when it ends in a full 40-character commit SHA.

| File | Line | `uses:` | Pinned to |
|---|---|---|---|
| [`.github/workflows/name.yml`] | [n] | [`owner/action@v4`] | [Tag / Branch / Short SHA] |

[If every reference is pinned, say so and how many were checked. If there are no workflows, say so.]

## Dependabot ecosystems

The guideline says to "Configure entries for all relevant package ecosystems" and warns that "`directory` is exclusive": Dependabot scans only the folder an entry names.

| Ecosystem | Manifest found | Directory | Entry in `.github/dependabot.yml` (or `.yaml`) | Cooldown | Open PR limit | Labels |
|---|---|---|---|---|---|---|
| [npm] | [`package.json`] | [`/`] | [Yes / No / No `dependabot.yml`] | [Values, or none] | [n, or default] | [Values, or none] |

| Other manifests | Path | Note |
|---|---|---|
| [None / a manifest of a kind Dependabot doesn't support] | [ ] | Not an ecosystem Dependabot can update |

## Settings only GitHub shows

A clone does not hold these. Each is Not evidenced here: confirm in the repository's settings on GitHub.

| Setting | Items | Why it matters |
|---|---|---|
| Dependabot security updates switched on | MOJ-DEP-03, MOJ-DEP-08 | "Enable Dependabot security updates in repository settings" |
| Branch protection and required reviews on `main` | MOJ-SWE-05, MOJ-FEE-21 | Reviews are "**Mandatory** before merging to main" |
| Code scanning and secret scanning | MOJ-SWE-08 | "regular vulnerability scans" |

## Questions for the guidance owners

Only the differences between the MoJ's pages that this repository touches. ArcKit does not settle them.

| Topic | One page says | Another says | What this repository does | Ask |
|---|---|---|---|---|
| [Branching] | [Quote, page, last reviewed] | [Quote, page, last reviewed] | [ ] | [The page's owner channel] |

## Items needing confirmation

| # | Item | What needs confirming | Who can confirm |
|---|---|---|---|
| 1 | [MOJ-DEP-09 to MOJ-DEP-12] | [PENDING: the team's process for triaging Dependabot PRs] | The team |

## Documents not read

| Document | Reason |
|---|---|
| [None / path] | [Classified OFFICIAL-SENSITIVE / holds personal data / holds sensitive security data] |

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [Repository / Front end / Public] | [Answer] | [User / documents / repository / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| MOJ-SWE | Justice Digital software engineering standards | Ministry of Justice | MOJ-SWE items |
| MOJ-FEE | Justice Digital Front End Engineering Standards | Ministry of Justice | MOJ-FEE items |
| MOJ-VOU | Versioning, ownership, updates | Ministry of Justice | MOJ-VOU items |
| MOJ-LIC | Licensing software or code | Ministry of Justice | MOJ-LIC items |
| MOJ-NAME | Naming things | Ministry of Justice | MOJ-NAME-01 |
| MOJ-DEP | Dependabot Configuration and Usage Guidelines | Ministry of Justice Developer Portal | MOJ-DEP items |
| MOJ-A11Y | Accessibility requirements | Ministry of Justice Developer Portal | MOJ-A11Y items |
| MOJ-TG-REPO | technical-guidance and ministry-of-justice-developer-portal repositories (MIT licence) | Ministry of Justice | Snapshot of the pages' text |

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

**Generated by**: ArcKit `/arckit-uk-moj:uk-moj-engineering` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
