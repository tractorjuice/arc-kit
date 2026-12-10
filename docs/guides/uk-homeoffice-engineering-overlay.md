# UK Home Office Engineering Overlay Guide

> **Overlay Origin**: Community-contributed, experimental | **Domain co-maintainer**: recruiting | **ArcKit Version**: [VERSION]

The UK Home Office Engineering Overlay adds seven commands built from the Home Office's public **Engineering Guidance and Standards** (SEGAS), published at <https://engineering.homeoffice.gov.uk/>. The guidance has three parts:

- **Principles** guide the behaviour and decisions of engineering teams. There are 19.
- **Standards** set explicit MUST requirements. There are 19: two say how to write a standard or a principle, and the other 17 set 94 requirements for products.
- **Patterns** are recommended ways to solve common problems, such as threat modelling and code reviews.

The overlay turns the principles and standards into ArcKit documents, and names the patterns where they help meet a standard. It is not made or endorsed by the Home Office.

---

## The seven commands

| Command | What it does | Document |
|---|---|---|
| [`/arckit:uk-ho-segas`](uk-ho-segas.md) | Assesses a product against the SEGAS standards, requirement by requirement, with evidence | `ARC-{NNN}-HOSEGAS` |
| [`/arckit:uk-ho-principles`](uk-ho-principles.md) | Adopts the 19 Home Office engineering principles as the principles every project is checked against | `ARC-000-PRIN` |
| [`/arckit:uk-ho-ai-engineering`](uk-ho-ai-engineering.md) | Assesses how the team builds with AI tools, against the Use AI standard | `ARC-{NNN}-HOAIENG` |
| [`/arckit:uk-ho-product-docs`](uk-ho-product-docs.md) | Reviews and indexes the minimal documentation set | `ARC-{NNN}-HODOCS` |
| [`/arckit:uk-ho-api`](uk-ho-api.md) | Reviews each API's design and documentation against the two API standards | `ARC-{NNN}-HOAPI` |
| [`/arckit:uk-ho-reliability`](uk-ho-reliability.md) | Assesses and plans reliability: service levels, failure tolerance, performance testing, monitoring and DORA metrics | `ARC-{NNN}-HOREL` |
| [`/arckit:uk-ho-test-strategy`](uk-ho-test-strategy.md) | Writes the test strategy around the testing standards and the quality principle | `ARC-{NNN}-HOTEST` |

## Where to start

1. Run `/arckit:uk-ho-principles` once for the repository. ArcKit's design reviews then check against the Home Office principles.
2. For each product, run `/arckit:uk-ho-product-docs` to see what documentation exists and where it lives.
3. Run `/arckit:uk-ho-segas` for the full picture against the standards. Give it the product's repository with `--repo` for more evidence.
4. If the team uses AI tools to build software, run `/arckit:uk-ho-ai-engineering`.
5. Go deeper where the assessment shows gaps: `/arckit:uk-ho-api` for each API, `/arckit:uk-ho-reliability` for running the service, and `/arckit:uk-ho-test-strategy` for testing.

The core ArcKit commands fill most gaps these find: `/arckit:secure`, `/arckit:devops`, `/arckit:operationalize`, `/arckit:diagram` and `/arckit:adr`.

## Install

```text
/plugin install arckit-uk-homeoffice@arckit-claude
```

It needs the `arckit` core plugin and is off by default, like every overlay.

---

## Source

The overlay quotes the Home Office's text from its public repository, <https://github.com/UKHomeOffice/engineering-guidance-and-standards>, published under the MIT licence (Crown Copyright). The snapshot was taken on 4 December 2026. Before writing, each command checks the Home Office's live list of standards and principles, and a document records anything that has changed since the snapshot.

The Home Office numbers its standards but not the requirements inside them, nor its principles. The overlay numbers requirements by their order on the page (`SEGAS-00009.2` is the second requirement of SEGAS-00009) and principles alphabetically (`HOP-08`), and says so in every document.

## What it cannot see

Some standards rely on Home Office material that isn't public: the Password Policy, the Account Management Standard, the approved secret management systems, the Technology Register of approved AI tools, the departmental AI guardrails, and the quality assurance and testing team's security testing standard, QA Strategy and risk handbook. The overlay never says what these contain or that a product complies with them. It records each such item as pending, with the role who can confirm it.

## Status

Every document the overlay writes is AI-assisted. The Home Office's own Use AI standard asks that a suitably experienced person reviews and approves AI-assisted output before it is relied on, so documents stay in DRAFT until someone does.

The overlay is experimental and looking for a co-maintainer from the Home Office engineering community. Raise issues at <https://github.com/tractorjuice/arc-kit/issues>.
