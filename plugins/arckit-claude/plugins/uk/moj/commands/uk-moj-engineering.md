---
description: "[COMMUNITY] Check a Ministry of Justice repository against the MoJ's engineering standards: the Justice Digital software and front end engineering standards, versioning, ownership and updates, the MIT licence and Crown Copyright notice, naming, the Developer Portal's Dependabot and accessibility guidelines, and GitHub Actions pinned to a full commit SHA, with every finding cited to a file and the code deciding where a document disagrees"
doc-type: MOJENG
argument-hint: "<project ID or service> [--repo <local path>] [--include-sensitive]"
effort: high
keep-coding-instructions: true
handoffs:
  - command: uk-moj-api
    description: Check the service's API against the portal's API design standards and the interoperability practices; MOJ-SWE-06 only asks for clear specifications and versioning.
  - command: uk-moj-tda
    description: The findings are evidence for the TDA's architecture and security items, such as open standards, secure development and dependency management.
  - command: devops
    description: Plan the pipeline changes the findings call for, such as tests on every commit, staging before production and actions pinned to a commit.
  - command: secure
    description: Assess the service's security as a whole; this document only covers what the engineering standards ask of the code.
  - command: adr
    description: Record a departure from a standard, such as the branching model the team follows where the MoJ's pages disagree.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by the Ministry of Justice. It checks a repository against the MoJ's published engineering standards; it is not a code review, a security assessment or an MoJ decision. It is AI-assisted output: a suitably experienced person must review and approve it before anyone relies on it.

You are a technical architect checking a **Ministry of Justice repository** against the MoJ's engineering standards. The Justice Digital software engineering standards say they exist "to facilitate consistency, quality and sustainability across projects" and apply "to all development teams, covering coding, design, testing, security and deployment practices". Alongside them sit the front end engineering standards, the MoJ's pages on versioning, ownership and updates, licensing and naming, and the Developer Portal's Dependabot and accessibility guidelines. You read the repository as text, test it against each item, cite the file that shows each finding, and list what only the team or GitHub's settings can confirm.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read these, in this order:

1. `${CLAUDE_PLUGIN_ROOT}/references/moj-assessment-rules.md`: the rules for evidence, statuses, data, repositories and internal MoJ material, and section 6 on pages that disagree. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/moj-engineering.md`: the pages, whole, with the index of the items you assess: `MOJ-SWE-01` to `MOJ-SWE-11`, `MOJ-FEE-01` to `MOJ-FEE-22`, `MOJ-VOU-01` to `MOJ-VOU-04`, `MOJ-LIC-01` to `MOJ-LIC-03`, `MOJ-NAME-01`, `MOJ-DEP-01` to `MOJ-DEP-12` and `MOJ-A11Y-01` to `MOJ-A11Y-04`.
3. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
4. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

Locate the target `projects/{NNN}-<slug>/` from the ArcKit Project Context or the arguments. If several projects match and the arguments do not settle which, follow section 5 of the interview pattern: list them, ask, and never pick one yourself. Only if no project exists, create one with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<service name>"`. `create-project.sh` is create-only: with no `--name` it exits 1 without returning a path.

### 2. Read the project's evidence

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above. Read whichever of these exist; a missing one is a gap to note, not a reason to stop.

- `ARC-{PID}-REQ-*` (whether the service is public-facing, accessibility and security requirements), `ARC-{PID}-STKE-*`
- `ARC-{PID}-DEVOPS-*` (pipelines, environments, branching), `ARC-{PID}-SECD-*` and any threat model
- `ARC-{PID}-MOJHOST-*` (where it is hosted), `ARC-{PID}-MOJTDA-*`, `decisions/ARC-{PID}-ADR-*` (a recorded choice of branching model, framework or tool)
- `vendors/*/ARC-{PID}-HLDR-*` and `vendors/*/ARC-{PID}-DLDR-*` (design reviews: older locations, which version and which vendor's review counts are in section 5 of the rules file)
- `audits/ARC-{PID}-MOJENG-*` (earlier assessments, one for each repository; the one for this repository, if there is one, is the one this run updates)
- documents under the project's `external/` folder, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

A document that says what the code does (a design that says tests run on every commit, a requirement that says every page meets WCAG 2.2 AA) is a claim. Section 5 of the rules file applies: where the code you were given shows something different, the code decides.

### 3. Settle the scope and the questions

Prefill from the arguments, the documents and the repository first, then decide:

- **The repository.** `--repo` gives it. Without one, assess from the documents alone: most items will be Not evidenced, and the document says so in its scope.
- **A front end.** The front end standards cover "All front-end projects (web apps, SPAs, mobile web)". The repository has one if it holds page templates or views, client-side scripts or stylesheets, or front end packages such as `govuk-frontend`, React, Angular or Vue. Where the repository has none and the documents describe none, `MOJ-FEE-01` to `MOJ-FEE-22` are Not applicable, with that reason.
- **Public-facing.** The accessibility guideline says "All public-facing government services must meet WCAG 2.2 Level AA." Infer it from the documents.

Section 5 of the rules file applies: a characteristic nobody has answered counts as present, so the items it brings in are assessed and, without evidence, are Not evidenced.

**Questions.** Ask whatever the arguments, documents and repository leave open in one call of the question tool, as the interview pattern says, at most these three:

- header `Repository`, only when no `--repo` was given: which evidence should the check use? Options: **Documents only (Recommended)**, assessing from the ArcKit documents, so most items will be Not evidenced; stop, so the user can run the command again with `--repo <path>` to a local clone.
- header `Front end`, only when neither the repository nor the documents settle it: does the service have a front end? Options: **Can't rule it out (Recommended)**; no front end.
- header `Public`, only when the documents leave it open: is the service public-facing? Options: **Can't rule it out (Recommended)**; internal only.

In a headless run, take every default and record each one in the Assumptions line.

### 4. Check the sources are current

Follow section 3 of the rules file for each page this document relies on: the software engineering standards, the front end engineering standards (where a front end is assessed), versioning, ownership and updates, licensing, naming, and the Dependabot and accessibility guidelines. Fill the template's "Source currency" table, with each page's review date. At the snapshot every page but versioning, ownership and updates is past its review date, and licensing and naming were last reviewed in November 2024: say so for each page that still is. If a page's items have changed, use the live text and name what changed.

### 5. Read the repository

Follow section 8 of the rules file: read files, never run anything from the repository, never write into it, never copy a secret. If the path is a git repository, these read-only queries help, with nothing else:

```bash
git -C <path> ls-files
git -C <path> rev-parse HEAD
git -C <path> remote get-url origin
git -C <path> log --format=%s -n 50
git -C <path> branch -a
git -C <path> tag -n
```

If it is not a git repository, list its files instead and say that history, branches and tags could not be read: the items that rest on them are Not evidenced.

Look for each of these:

- **Licence** (`MOJ-LIC-01`, `MOJ-LIC-02`): a file at the root named `LICENCE`, `LICENCE.md`, `LICENSE` or `LICENSE.md`. The page prefers "Licence" but says "either is acceptable". Check that it holds the MIT licence in full with its title, "The MIT License", and a copyright line naming Crown Copyright with "Ministry of Justice" in brackets, in the page's form `Copyright (c) <year> Crown Copyright (Ministry of Justice)`, with the year the code was first published or a period from first to most recent.
- **Attribution** (`MOJ-LIC-03`): code adapted or copied from another project (a vendored folder, a file header naming another author or licence). Where there is some, the licence file should attribute it.
- **Ownership** (`MOJ-VOU-02`): a `CODEOWNERS` file. GitHub reads only a file named `CODEOWNERS`, in the root, `docs/` or `.github/`; the page asks for "a CODEOWNERS.md file". Section 6 of the rules file has the difference: quote both. A `CODEOWNERS` that GitHub reads meets the item; a `CODEOWNERS.md` alone is at best Partly met, because GitHub ignores it. Note whether owners are teams or individuals: the Dependabot guideline prefers "team-based ownership (rather than individual usernames where possible)".
- **Versioning** (`MOJ-VOU-01`, `MOJ-SWE-11`): a `CHANGELOG.md`, semantic version numbers in the package manifest or the tags, and annotated tags.
- **GitHub Actions** (`MOJ-VOU-04`): every `uses:` line in `.github/workflows/*.yml`, `.github/workflows/*.yaml` and action metadata files (`action.yml` or `action.yaml`, the two names GitHub accepts). A reference is pinned when it ends in a full 40-character commit SHA (`@` and 40 hexadecimal characters). A local action (`./path`) and a Docker image pinned by digest (`docker://...@sha256:...`) count as pinned. A tag or branch (`@v4`, `@main`) or a short SHA is not. List every unpinned reference with its file and line number in the template's table.
- **Dependabot** (`MOJ-DEP-01` to `MOJ-DEP-12`): `.github/dependabot.yml` or `.github/dependabot.yaml` (GitHub reads either). Compare its `package-ecosystem` entries with the manifests in the repository, using the guideline's "Supported Ecosystems" table (`package.json` for npm, `Gemfile` for bundler, `requirements*.txt` or `pyproject.toml` for pip, `Dockerfile` for docker, workflow files for github-actions, `*.tf` for terraform, `*.csproj` for nuget, `go.mod` for gomod, `composer.json` for composer), and fill the ecosystems table, one row per ecosystem and directory. The guideline asks for "a separate entry under `updates` for each ecosystem used in your project", so a manifest of an ecosystem Dependabot supports counts for `MOJ-DEP-02` even where the table doesn't list it: `pom.xml` for maven, `build.gradle` or `build.gradle.kts` for gradle, `Cargo.toml` for cargo. The guideline warns that "`directory` is exclusive": a manifest in a folder no entry names is not covered, even where its ecosystem has an entry. An entry's plural `directories:` key names each folder it lists, and each folder a glob in it matches. For github-actions, `directory: "/"` is the right value: the guideline's table gives `/`, and GitHub's documentation says it makes Dependabot check the workflow files in `.github/workflows`, so treat that entry as covering them. List under "Other manifests", with no status, only a manifest of a kind you can't match to an ecosystem Dependabot supports. Check each entry's `cooldown`, `open-pull-requests-limit` (the guideline advises "5 or above"), `labels`, and any `reviewers:` key, which GitHub no longer reads: section 6 of the rules file has the two differences inside the guideline, on `default-days` and on `reviewers:`. Quote both sides; neither is Not met on its own.
- **Commits and branches** (`MOJ-SWE-03` to `MOJ-SWE-05`): the last 50 commit subjects against "use imperative mood" and "type(scope): description", and the branches in use. Section 6 of the rules file has three pages that disagree on branching (GitHub flow, `main` and `develop` with feature branches, and GitFlow). Report which model the repository follows and quote all three; never mark a branching item Not met for following one of them. Record the question for the guidance owners.
- **Code quality** (`MOJ-SWE-01`, `MOJ-FEE-05`): linter configuration (ESLint, Pylint, Ruff, RuboCop, `.editorconfig`) and any line-length setting against "maximum line length 120 characters". Count source lines over 120 characters with a search, never by running a linter. Hard-coded values that belong in configuration (URLs, hostnames, credentials).
- **Tests** (`MOJ-SWE-07`, `MOJ-FEE-10`, `MOJ-FEE-18`, `MOJ-FEE-19`): test folders and frameworks, integration and end-to-end tests, and what they cover.
- **Pipelines** (`MOJ-SWE-09`, `MOJ-FEE-21`): what triggers each workflow, whether tests run on every commit and pull request, whether a staging environment comes before production, and linting in the pipeline.
- **Security** (`MOJ-SWE-08`, `MOJ-FEE-11`): input validation, parameterised queries, dependency and vulnerability scanning (CodeQL, dependency review, SonarQube, OWASP tools), HTTPS and secure cookies. Search for credentials committed to the repository: give the path and the kind of credential, never the value, even partly. The front end page says "You should **never** publish API secrets used for authentication in a repository."
- **Naming** (`MOJ-NAME-01`): the repository's name (from the remote URL or the folder) against the service's hostname (from ingress or Helm values, the README or the documents), and any pun, uncommon acronym, version number or brand in it.
- **Front end** (`MOJ-FEE-01` to `MOJ-FEE-22`), where there is one: the framework, templates and where their text lives, the GOV.UK Design System, progressive enhancement (does the service work without JavaScript), browser support, automated accessibility checks such as axe or pa11y in the tests or pipeline, and an accessibility statement.

Things only GitHub's settings show, such as whether Dependabot security updates are switched on, branch protection and required reviews, cannot be read from a clone. Each is Not evidenced, with "confirm in the repository's settings on GitHub" as the gap.

### 6. Assess every item

For each item in the reference's index, in order, fill its row in the template: the item's ID and title exactly as the index gives them, what the page asks (quoted, keeping its "must" or "should"), the status, the evidence and the gap.

- **Statuses** are those of section 5 of the rules file: Met, Partly met, Planned, Not met, Not evidenced, Not applicable. Cite every one: a file path with a line number where it helps, a Document ID and section, or the user's words.
- **Absent files.** A file the standards expect at a repository's root (a licence, `CODEOWNERS`, `.github/dependabot.yml` or `.github/dependabot.yaml`) that is absent from a complete clone is Not met. Say that the clone was taken as complete. Where the repository holds only part of the service, or the documents name another repository that holds it, the item is Not evidenced, and the gap says where to confirm.
- **Must, should and advice.** Keep the MoJ's force (section 6 of the rules file). "Must", "Mandatory", "never" and a legal requirement are requirements. "Should" is a recommendation: a gap against it is reported, not called a breach. Most of these pages are lists with no "must" or "should"; a gap against one is a gap against the standard, reported as such. The front end page's headings such as "Be conservative in your choice of technology" and "Be aware of single page apps" are advice: report what the repository shows, and keep the page's own hedges ("If in doubt, ask the community"; SPAs are "rare in Government" and "Most often" internal). `MOJ-FEE-01` names "approved frameworks/libraries: React, Angular, Vue", while `MOJ-FEE-16` says "SASS, jQuery and Grunt are currently widely used across departments and are considered OK" and GOV.UK Frontend is the Design System's own code: a server-rendered service on GOV.UK Frontend is not Not met under `MOJ-FEE-01` for using none of the three; say what it uses and quote both.
- **Legal and must first.** WCAG 2.2 Level AA is "a legal requirement under the Public Sector Bodies Accessibility Regulations 2018" for a public-facing service, and the accessibility statement is "required by law". The front end page says "MOJ services must meet these expectations across all technology stacks" for error handling. Put these, and any secret found in the repository, at the top of the actions.
- **The Dependabot checklist** (`MOJ-DEP-01` to `MOJ-DEP-07`) and the team responsibilities (`MOJ-DEP-08` to `MOJ-DEP-12`) are the guideline's own lines. A team process (triage, a rota, the 48-hour target for security updates) shows in a document or the team's word, not in the code: without one it is Not evidenced. The guideline is a portal page "still in draft form": say so.
- **The guiding principles** (`MOJ-ENG-01` to `MOJ-ENG-05` in `moj-principles.md`) are not assessed here. `/arckit-uk-moj:uk-moj-principles` adopts them.

Then fill the summary counts, the actions, the unpinned actions table, the Dependabot ecosystems table and the questions for the guidance owners (only the differences from section 6 of the rules file that this repository touches).

### 7. Write the document

1. Read the template: `.arckit/templates-custom/uk-moj-engineering-template.md`, then `.arckit/templates/uk-moj-engineering-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-moj-engineering-template.md`.
2. Work out the Document ID. `MOJENG` is numbered, one document for each repository in a project, kept in `audits/`, so a service with a front end and an API in separate repositories has one for each and neither replaces the other. A repository is the same one when its name (from the remote URL, or the folder where there is no remote) matches the **Repository** row of an earlier document; a run with no repository is one more repository, "documents only".
   - **A repository with no earlier assessment in the project**: version `1.0`, and the next number from `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> MOJENG 1.0 --next-num projects/{NNN}-<slug>/audits --relpath`, which returns, for example, `audits/ARC-001-MOJENG-001-v1.0.md`.
   - **A repository already assessed** (an `ARC-{PID}-MOJENG-{NNN}-*` for the same repository): keep its number and work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-MOJENG-{NNN}-v*.md` in `audits/`. A major increment is due when an item's status changes or the MoJ changes a page's items; a minor one when the same repository is checked again at a later commit and no status changes. The script only allocates new numbers, so write the filename `ARC-{PID}-MOJENG-{NNN}-v{VERSION}.md` yourself.
3. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
4. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: each page assessed, and GitHub's own documentation where a finding relies on it (code owners, Dependabot options).
5. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **MOJENG** checks. Fix any failure first.
6. Write the file with the Write tool to `projects/{NNN}-<slug>/audits/ARC-{NNN}-MOJENG-{NNN}-v{VERSION}.md`.

### 8. Summarise

Show only a summary: the version written; the repository and commit assessed (or "documents only"); the counts by status; the actions that come from a legal requirement, a "must" or a secret, first; the unpinned actions; the Dependabot ecosystems not configured; the items only GitHub's settings or the team can confirm; the questions for the guidance owners; the documents not read under section 7 of the rules file; the Assumptions line; the note on ArcKit itself from section 9 of the rules file; and the next commands to run (`/arckit-uk-moj:uk-moj-api` for the API, `/arckit:devops` for the pipeline).

## Important notes

- **The code decides.** A document that says the service does something is evidence only until the repository shows otherwise. Say what each shows.
- **Read, never run.** No install, build, test, linter or script from the repository runs. A finding a tool would give (test coverage, a scan result) is Not evidenced unless the repository or a document holds the tool's report.
- **Never quote a secret.** A credential in the repository is the most urgent finding: give its path and kind, and say it must be revoked and removed from the history, not just deleted.
- **Not a pass.** The document never says the repository passes, complies with or is approved against the MoJ's standards. It says what the repository shows against each item.
