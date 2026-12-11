# Home Office Engineering Standards (SEGAS) Assessment Guide

> **Command**: `/arckit-uk-homeoffice:uk-ho-segas` | **Overlay**: [UK Home Office Engineering Overlay](uk-homeoffice-engineering-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Assesses a product against the Home Office's Engineering Guidance and Standards (SEGAS), published at <https://engineering.homeoffice.gov.uk/standards/>. Each standard sets explicit MUST requirements. The command gives every requirement that applies to the product a status, cites the evidence behind it, and names the smallest action that would close any gap.

The Home Office did not make this command and does not endorse it. The assessment is evidence a team can take to its own governance, not a Home Office assurance decision.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-HOSEGAS-v1.0.md`, holding:

- a scope note, and a "Source currency" table saying which snapshot of the standards was used and whether the live list had changed
- the position for each standard: how many of its requirements are Met, Partly met, Planned, Not met or Not evidenced
- the most important gaps, each with an action, an owner role and the ArcKit command that helps
- a table per standard, one row per requirement, with its status, evidence, gap and owner
- the items only someone inside the Home Office can confirm, and who can confirm each

## The statuses

| Status | Means |
|---|---|
| Met | The evidence shows the requirement is met |
| Partly met | Some of it is met, or it rests on internal Home Office material nobody has confirmed yet |
| Planned | A design or plan commits to it, and the product does not meet it yet |
| Not met | The evidence shows it is not met, for example a repository with no licence file |
| Not evidenced | The assessment could not see evidence either way. The team may still meet it |
| Not applicable | It does not apply to this product, with the reason |

Where a document says one thing and the code shows another, the code decides. If your DevOps document says unit tests run on every pull request and the repository has no tests, the testing requirement is Not met, and the row says what each one shows. Work you've planned is still Planned, and evidence kept somewhere the command wasn't given is still Not evidenced.

## Which standards apply

SEGAS-00001 and SEGAS-00002 say how the Home Office writes a standard or a principle, so they are never assessed. Of the rest, most apply to every product. A few depend on the product:

| Standard | Applies when |
|---|---|
| SEGAS-00004 Open source licensing | the code is, or will be, in an open repository |
| SEGAS-00008 Accessibility | the product has a user interface, including one only staff use |
| SEGAS-00012 Low code workflow naming | the product includes low-code workflows |
| SEGAS-00015 and 00016, APIs | the product exposes an API |
| SEGAS-00020 Use AI | the team uses AI tools; this assessment was itself made with one |

The command works these out from the project's documents and asks only about what they leave open.

## Usage

```text
/arckit-uk-homeoffice:uk-ho-segas 001
/arckit-uk-homeoffice:uk-ho-segas 001 --repo ../visa-checker
/arckit-uk-homeoffice:uk-ho-segas 001 --scope security
```

`--repo` points at a local copy of the product's repository. The command reads its files and its git history and runs nothing in it. A remote repository has to be cloned first. `--scope` narrows the assessment to `security`, `reliability`, `api`, `quality` or `ai`.

## Prerequisites

The more ArcKit documents the project has, the more the command can evidence. The ones it uses most:

- `/arckit:secure` for SEGAS-00005 to 00010
- `/arckit:devops` for infrastructure as code, testing and DORA metrics
- `/arckit:operationalize` for runbooks, monitoring and incident response
- the overlay's other five commands, whose findings it reuses, saying so in the document:
  - `/arckit-uk-homeoffice:uk-ho-product-docs` for SEGAS-00003
  - `/arckit-uk-homeoffice:uk-ho-ai-engineering` for SEGAS-00020
  - `/arckit-uk-homeoffice:uk-ho-api` for SEGAS-00015 and 00016
  - `/arckit-uk-homeoffice:uk-ho-reliability` for SEGAS-00011, 00014 and 00018
  - `/arckit-uk-homeoffice:uk-ho-test-strategy` for SEGAS-00013 and 00017

None is required. A missing document makes more requirements Not evidenced.

## Things it will not do

- Mark anything Met without evidence.
- Say a product meets the Home Office Password Policy, uses an approved secret store, or uses AI tools on the Technology Register. Those are internal; the command records them as pending and names who can confirm them.
- Copy a secret it finds in a repository into the document. It gives the file and the kind of credential, and records the finding.
- Assess the Home Office's patterns, such as threat modelling or code reviews. They are recommended approaches, not requirements, and the command cites them as ways to close a gap.

## Keeping up with the Home Office

The overlay carries a snapshot of the standards, taken on 4 December 2026. Before it writes, the command checks the Home Office's live list. A standard that has changed since is assessed against its live requirements, and the document says so.

## Related commands

- `/arckit-uk-homeoffice:uk-ho-product-docs`: the full review of SEGAS-00003
- `/arckit-uk-homeoffice:uk-ho-ai-engineering`: the full assessment of SEGAS-00020
- `/arckit-uk-homeoffice:uk-ho-api`: a review of each API's specification against all 17 requirements of SEGAS-00015 and 00016
- `/arckit-uk-homeoffice:uk-ho-reliability`: service level objectives, failure tolerance, performance testing and DORA metrics for SEGAS-00011, 00014 and 00018, with an improvement plan
- `/arckit-uk-homeoffice:uk-ho-test-strategy`: the test strategy that meets SEGAS-00013 and 00017
- `/arckit-uk-homeoffice:uk-ho-principles`: the Home Office principles that these standards carry out
- `/arckit:risk`: record the gaps the team accepts rather than fixes
