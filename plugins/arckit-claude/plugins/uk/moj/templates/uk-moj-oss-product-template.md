# MoJ Open Source Product Assessment: [PRODUCT_NAME]

> **Template Origin**: Community | **ArcKit Version**: [VERSION] | **Command**: `/arckit-uk-moj:uk-moj-oss-product`

## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---|---|---|---|---|---|
| [VERSION] | [YYYY-MM-DD] | ArcKit AI | Initial creation from `/arckit-uk-moj:uk-moj-oss-product` command | PENDING | PENDING |

---

## About this assessment

This document assesses [PRODUCT_NAME] for use in [SERVICE_NAME] against the Ministry of Justice's standard "Using 3rd-party open source products", whose five criteria identify a truly open source product, and the rule on reusing others' work in its page "Licensing software or code".

- **Not a pass or an approval.** The standard says: "Each of these criteria should be considered for the product in question. If it doesn't meet any one of them, you should understand what risks that presents and consider if that risk is acceptable." This document sets out the evidence and the risks. Whether a risk is acceptable is for the team's technical architect and, where the product is in a proposal, the TDA.
- **Not an MoJ document.** It was prepared with ArcKit's community Ministry of Justice overlay, which the MoJ did not make or endorse, and checked against the MoJ's public guidance only.
- **Public sources only.** Every fact about the product comes from the product's own public sources, fetched on the date given with each one. None comes from memory. A criterion with no fetched source is Not evidenced.
- **AI-assisted.** It was prepared with an AI tool and needs review and approval by a named, suitably experienced person before anyone relies on it.
- **ArcKit's numbers.** The criterion numbers (`MOJ-OSS-01` to `MOJ-OSS-05`) and `MOJ-LIC-03` are ArcKit's, in page order. The MoJ numbers none of them.

| Field | Value |
|---|---|
| **Product** | [PRODUCT_NAME] |
| **Version assessed** | [Version, from --version / the latest release the sources show: {version} / Not known: no sources fetched] |
| **Its use in the service** | [A critical security function / A core part of the service / A non-critical library or tool], from [the documents / the user / the default, not asked] |
| **Official site** | [URL, fetched YYYY-MM-DD / Not fetched] |
| **Source repository** | [URL, fetched YYYY-MM-DD / Not fetched] |
| **Evidence fetched** | [YYYY-MM-DD: {N} product sources, listed under External References / None: no network, so every criterion is Not evidenced] |
| **Assessment date** | [YYYY-MM-DD] |

### Source currency

| Check | Result |
|---|---|
| Snapshot used | `moj-open-source.md` and `moj-engineering.md`, built from the MoJ technical guidance repository at commit [SHA] ([DATE]) |
| Live source checked | [Yes, on YYYY-MM-DD: no changes since the snapshot / Yes: changed, see below / No: live sources not checked, assessed against the snapshot of {date}] |
| Pages' review dates | ["Using 3rd-party open source products" last reviewed {date}, to be reviewed every 3 months: {current / overdue}. "Licensing software or code" last reviewed {date}, every 3 months: {current / overdue}] |

---

## Summary

| Criterion | Status | Risk, if not Met |
|---|---|---|
| MOJ-LIC-03 Reusing or incorporating others' work | [Met / Not met / Not evidenced] | [None / the right to use the product is uncertain] |
| MOJ-OSS-01 The code is maintained by a mature, diverse community | [Status] | [One line] |
| MOJ-OSS-02 The responsiveness of the community to emerging security issues is acceptable, given the context of use | [Status] | [One line] |
| MOJ-OSS-03 A broad community supports users of the product outside official forums | [Status] | [One line] |
| MOJ-OSS-04 Multiple independent suppliers offer commercial support for advanced use | [Status] | [One line] |
| MOJ-OSS-05 No closed source extensions or plug-ins are required for normal operation or scaling | [Status] | [One line] |

[One or two sentences: how many criteria are Met, the gaps that matter most for this use, and what is still to be gathered.] Whether each risk is acceptable: `[PENDING: the team's technical architect, and the TDA where the product is in a proposal]`.

---

## How the product will be used

The standard sets the bar for security responsiveness by use: "If the open source code is used for a critical security function, the community must be very responsive to emerging vulnerabilities. Equally, a much slower response is acceptable for non-critical code libraries."

| Question | Answer | Source |
|---|---|---|
| What the product will do in the service | [A critical security function / A core part of the service / A non-critical library or tool] | [Document ID and section / the user / default: an unanswered use counts as a critical security function] |
| What normal operation and scale need from it | [e.g. high availability, clustering, backup, monitoring, single sign-on, the expected load] | [Requirement IDs / not stated: the product's own production guidance used instead] |
| In a TDA proposal | [Yes: {Document ID} / No / Not known] | [ ] |

## The licence

The licensing page says: "If a repository or package you want to reuse or build on doesn't have a licence, we can't be sure we legally have the right to use it in the way we want."

| Check | Result | Source |
|---|---|---|
| Licence file in the repository | [Found: {path} / None found / Not evidenced] | [WEB-N, fetched YYYY-MM-DD] |
| SPDX identifier | [The identifier, from the licence file / Not known] | [WEB-N] |
| OSI-approved | [Yes / No / Not known] | [WEB-N: the SPDX licence list, fetched YYYY-MM-DD] |
| **MOJ-LIC-03 status** | [Met / Not met / Not evidenced] | [ ] |

[Only where the licence is not OSI-approved or restricts use: Whether the service may use the product under this licence: `[PENDING: confirm with the team's commercial and legal advisers]`.]

---

## The criteria

The standard's words for each criterion are quoted from "Using 3rd-party open source products". Facts come first, each with its source; then the status; then the risk. The MoJ sets no threshold for any criterion: "There is no established method for assessing the maturity of open source communities". Each status is a judgement on the facts shown, for the team's technical architect to confirm.

### MOJ-OSS-01 The code is maintained by a mature, diverse community

> "If the code for the product you're evaluating doesn't have an active community working on it, the software presents a sustainability and security risk to the MOJ."

| The standard's factor | What the sources show | Source |
|---|---|---|
| The activity of its contributors and contributions (regular commits) | [ ] | [WEB-N, fetched YYYY-MM-DD] |
| Healthy throughput for issues | [ ] | [ ] |
| The patterns of its release history | [ ] | [ ] |
| Active discussion lists | [ ] | [ ] |
| The health and diversity of its community of users | [ ] | [ ] |
| Trust established through longevity of use | [ ] | [ ] |
| The ecosystem it belongs to (other projects/products being built using the code) | [ ] | [ ] |

| | |
|---|---|
| **Status** | [Met / Partly met / Not met / Not evidenced] |
| **Why** | [The facts that decide it] |
| **Risk, if not Met** | ["the software presents a sustainability and security risk to the MOJ": what that means for this service] |

### MOJ-OSS-02 The responsiveness of the community to emerging security issues is acceptable, given the context of use

> "Responses should include healthy discussion of the severity/validity of a given issue, and timely fixes for vulnerabilities which are deemed to be serious."

| Check | What the sources show | Source |
|---|---|---|
| A security policy and a way to report a vulnerability | [ ] | [ ] |
| Advisories published, with their severity | [ ] | [ ] |
| For serious ones, the time from the advisory to the release that fixed it | [ ] | [ ] |
| Published advisories with no fix that affect the version assessed | [ ] | [ ] |
| Discussion of the severity and validity of reported issues | [ ] | [ ] |

| | |
|---|---|
| **The bar for this use** | [A critical security function: "the community must be very responsive to emerging vulnerabilities" / A non-critical library: "a much slower response is acceptable"] |
| **Status** | [Met / Partly met / Not met / Not evidenced] |
| **Why** | [ ] |
| **Risk, if not Met** | [ ] |

### MOJ-OSS-03 A broad community supports users of the product outside official forums

> "Without community engagement, we are reliant on support through the vendor. This usually means that we should consider the product as a commercial product, and evaluate it alongside others with licensing and support costs."

| Where users get help | What the sources show | Source |
|---|---|---|
| [e.g. a question-and-answer site, community chat not run by the vendor, independent articles, talks or books] | [ ] | [ ] |

| | |
|---|---|
| **Status** | [Met / Partly met / Not met / Not evidenced] |
| **Why** | [ ] |
| **Risk, if not Met** | [Reliant on support through the vendor: evaluate the product alongside commercial products with licensing and support costs] |

### MOJ-OSS-04 Multiple independent suppliers offer commercial support for advanced use

> "Truly open source products are surrounded by ecosystems of independent suppliers that are able to offer support. Without such an ecosystem, we risk getting locked in to uncompetitive support contracts depending on single suppliers."

| Supplier | Independent of the product's vendor? | Support offered | Source |
|---|---|---|---|
| [Organisation] | [Yes / No: it is the vendor or part of it] | [ ] | [WEB-N, fetched YYYY-MM-DD] |

[Where fewer than two were found: "{N} independent suppliers found; searched {what} on YYYY-MM-DD".]

| | |
|---|---|
| **Status** | [Met: two or more / Partly met: one / Not met: a source shows support only from the vendor / Not evidenced: none found] |
| **Risk, if not Met** | [ ] |

### MOJ-OSS-05 No closed source extensions or plug-ins are required for normal operation or scaling

> "Truly open source products don't require the purchase or licensing of closed source extras to operate at scale. If products can only be operated at scale by purchasing closed-source plug-ins, this could introduce commercial implications over time."

| What the service needs | In the open source edition? | Source |
|---|---|---|
| [A need listed under How the product will be used] | [Yes / No: only in {edition, extension or plug-in} / Not known] | [WEB-N: the editions or pricing page, fetched YYYY-MM-DD] |

| | |
|---|---|
| **Status** | [Met / Partly met / Not met / Not evidenced] |
| **Why** | [ ] |
| **Risk, if not Met** | [ ] |

---

## Risks for the team to consider

One row for each criterion that is not Met. The standard asks the team to "understand what risks that presents and consider if that risk is acceptable". This document accepts none of them.

| Criterion | Risk, in the standard's terms | For this service | Acceptable? |
|---|---|---|---|
| [MOJ-OSS-0N] | [The page's words] | [What it means here] | `[PENDING: the team's technical architect, and the TDA where the product is in a proposal]` |

## Evidence to gather

[Only where a criterion or the licence is Not evidenced. Name the kind of source, never a URL or a name that was not fetched.]

| Criterion | What to check | Where to look |
|---|---|---|
| [MOJ-OSS-0N] | [ ] | [e.g. the product's source repository; its security policy and published advisories; its editions or pricing page] |

## Evidence for the TDA

`MOJ-ARCH-01 Re-use before buy, buy before build` in the TDA guidance asks a proposal to demonstrate "your decision process for building or buying any technology". This assessment is evidence for that decision where the product is open source. [Where the community or the supplier ecosystem is thin, the product is to be weighed as a commercial product: see `/arckit:research`.]

The standard's "Other Considerations" say GDS guidance on [choosing technology](https://www.gov.uk/service-manual/technology/choosing-technology-an-introduction#what-to-consider-when-choosing-technology) and the [Technology Code of Practice](https://www.gov.uk/government/publications/technology-code-of-practice/technology-code-of-practice) should also be considered.

## Items needing confirmation

| Item | Confirm with |
|---|---|
| [e.g. whether a risk is acceptable] | [The team's technical architect; the TDA through #tda-and-solution-surgery where the product is in a proposal] |

## Not read

[Only where section 7 of the rules file kept a document out: its name, its classification or why, and that the team can re-run with `--include-sensitive` once the TDA has approved the AI tool for that data.]

## Assumptions

| Question | Answer used | Source |
|---|---|---|
| [e.g. What the product will do] | [A critical security function] | [User / documents / default, not asked] |

---

## External References

> This section provides traceability from generated content back to source documents.
> Follow citation instructions in the project's citation reference guide.

### Standards and guidance

| Ref | Title | Publisher | Used for |
|---|---|---|---|
| MOJ-OSS | Using 3rd-party open source products | Ministry of Justice | The five criteria and the risks |
| MOJ-LIC | Licensing software or code | Ministry of Justice | MOJ-LIC-03 Reusing or incorporating others' work |
| MOJ-TDA-ARCH | TDA Submission Template - Architectural Alignment | Ministry of Justice | MOJ-ARCH-01 Re-use before buy, buy before build |
| MOJ-TG-REPO | technical-guidance repository (MIT licence) | Ministry of Justice | Snapshot of the standard's text |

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

**Generated by**: ArcKit `/arckit-uk-moj:uk-moj-oss-product` command
**Generated on**: [YYYY-MM-DD]
**ArcKit Version**: [VERSION]
**Project**: [PROJECT_NAME]
**Model**: [AI_MODEL]
