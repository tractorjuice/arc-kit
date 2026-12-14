# MoJ Engineering Standards Guide

> **Command**: `/arckit-uk-moj:uk-moj-engineering` | **Overlay**: [UK Ministry of Justice Overlay](uk-moj-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Checks a Ministry of Justice repository against the MoJ's engineering standards. The Justice Digital software engineering standards apply "to all development teams, covering coding, design, testing, security and deployment practices". Alongside them sit the front end engineering standards, the pages on versioning, ownership and updates, licensing and naming, and the Developer Portal's Dependabot and accessibility guidelines. The command reads your repository as text, tests it against each of the 57 items, and cites the file behind each finding.

## What it produces

`projects/{NNN}-<slug>/audits/ARC-{NNN}-MOJENG-001-v1.0.md`, one for each repository you assess (the next one is `-002`), holding:

- a status for every item, with the file or document behind it: Met, Partly met, Planned, Not met, Not evidenced or Not applicable
- counts by page, and the actions in order: any secret found in the repository first, then legal requirements such as WCAG 2.2 Level AA for a public-facing service, then "must" items, then the rest
- every GitHub Actions `uses:` line not pinned to a full 40-character commit SHA, with its file and line, as the versioning page asks
- each package ecosystem in the repository against the entries in `.github/dependabot.yml` (or `.yaml`), folder by folder, since the guideline warns that "`directory` is exclusive"
- the settings only GitHub shows, such as whether Dependabot security updates are on, for you to confirm
- the questions for the guidance owners where the MoJ's pages disagree

## Usage

```text
/arckit-uk-moj:uk-moj-engineering 001 --repo ../visit-booking
/arckit-uk-moj:uk-moj-engineering 001
```

With `--repo`, it reads your local clone without running anything: the licence, `CODEOWNERS`, the changelog, workflows, `dependabot.yml`, tests, linter configuration and the code. Without one, it works from your ArcKit documents and most items will be Not evidenced.

## What it asks

At most three things, and only what your documents and repository leave open:

- which evidence to use, if you gave no repository
- whether the service has a front end. The front end standards' 22 items apply only where there is one
- whether the service is public-facing. The accessibility guideline's items apply to "All public-facing government services"

Anything you don't answer counts as present, so its items are assessed and, without evidence, are Not evidenced.

## Where the MoJ's pages disagree

The document quotes both sides and records the question for whoever owns the guidance. It never marks you down for following either. At the snapshot:

- **Branching.** The Development Principles say "github flow"; the software engineering standards say `main` and `develop` with feature branches; the front end standards say "like GitFlow".
- **CODEOWNERS.** The versioning page asks for "a CODEOWNERS.md file". GitHub reads only a file named `CODEOWNERS`, in the root, `docs/` or `.github/`, which is what the Dependabot guideline asks for. A `CODEOWNERS.md` alone is at best Partly met, because GitHub ignores it.
- **Dependabot.** The guideline's recommended file sets a cooldown `default-days` of 3 and a `reviewers:` list; the same page's table gives 0, and says GitHub removed `reviewers:` in 2025.

## Things it will not do

- Run anything from your repository: no install, build, test or linter. A finding only a tool would give is Not evidenced unless the repository holds the tool's report.
- Quote a secret. It gives the file and the kind of credential, and says to revoke it and remove it from the history.
- Say the repository passes or complies. It says what the repository shows against each item.
- Read GitHub's settings. Branch protection, required reviews and Dependabot security updates are listed for you to confirm.

## Related commands

- `/arckit-uk-moj:uk-moj-api`: the API design standards
- `/arckit-uk-moj:uk-moj-tda`: the TDA's architecture and security items
- `/arckit:devops`: the pipeline changes the findings call for
- `/arckit:secure`: security as a whole
- `/arckit:adr`: record a departure from a standard
