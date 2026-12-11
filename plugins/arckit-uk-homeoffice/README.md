# ArcKit: UK Home Office Engineering Overlay

Seven slash commands built from the Home Office's public **Engineering Guidance and Standards** (SEGAS), published at <https://engineering.homeoffice.gov.uk/>:

- `/arckit-uk-homeoffice:uk-ho-segas`: assess a product against the SEGAS standards. Every applicable MUST requirement gets a status (Met, Partly met, Planned, Not met, Not evidenced, Not applicable), the evidence behind it from the project's documents and, if you give one, the product's repository, and the action that closes any gap.
- `/arckit-uk-homeoffice:uk-ho-principles`: adopt the 19 Home Office engineering principles as the architecture principles for every project, written so that ArcKit's own `principles-compliance`, `hld-review`, `dld-review` and `conformance` commands score against them.
- `/arckit-uk-homeoffice:uk-ho-ai-engineering`: assess how the team builds software with AI tools against the Use AI standard (SEGAS-00020) and the AI tools principle: approved tools, human review, traceable AI-assisted changes, what data the tools see, AI-suggested dependencies and planning for failure.
- `/arckit-uk-homeoffice:uk-ho-product-docs`: review the product's documentation against the minimal documentation set (SEGAS-00003), find where each required part lives, and write an index an engineer new to the team can start from.
- `/arckit-uk-homeoffice:uk-ho-api`: review each API the product exposes against the two API standards (SEGAS-00015 and SEGAS-00016), with findings read from its OpenAPI, AsyncAPI, GraphQL or protobuf specification and a status for each of the 17 requirements.
- `/arckit-uk-homeoffice:uk-ho-reliability`: assess and plan the service's reliability against SEGAS-00011, 00014 and 00018: service level objectives, failure tolerance, scaling, load, stress and soak testing, utilisation monitoring and DORA metrics, with an improvement plan.
- `/arckit-uk-homeoffice:uk-ho-test-strategy`: write the product's test strategy around the testing standards (SEGAS-00013 and SEGAS-00017) and the eleven practices of the quality assurance and testing principle.

## Not a Home Office product

This overlay is community-contributed. The Home Office did not make it, has not checked it and does not endorse it. Its documents are evidence a team can take to its own governance, never a Home Office assurance decision. Every document it writes is AI-assisted output, and the Home Office's own Use AI standard asks that a suitably experienced person reviews and approves such output before anyone relies on it.

## Source and licence

The overlay quotes the Home Office's standards and principles from the public repository <https://github.com/UKHomeOffice/engineering-guidance-and-standards>, which is published under the MIT licence (Crown Copyright). Three reference files hold the snapshot, each with the Home Office's licence notice:

- `references/ho-segas-standards.md`: 19 standards. Two (SEGAS-00001 and SEGAS-00002) say how to write a standard or a principle and are not assessed; the other 17 set 94 MUST requirements.
- `references/ho-engineering-principles.md`: 19 principles.
- `references/ho-engineering-patterns.md`: 12 patterns, the recommended approaches the commands name as routes to meeting a standard. A pattern sets no requirements, so nothing is assessed against one.

The snapshot was taken from commit `2c279e2ca` (4 December 2026). Each command checks the live list at <https://engineering.homeoffice.gov.uk/standards.json> before it writes, assesses any changed standard against its live requirement titles, and records what it found. To refresh the snapshot:

```bash
git clone --depth 1 https://github.com/UKHomeOffice/engineering-guidance-and-standards.git /tmp/ho-egs
python3 -I scripts/uk-homeoffice/build-references.py --source /tmp/ho-egs
```

The Home Office numbers its standards (`SEGAS-00009`) but not the requirements inside them, nor its principles. The overlay numbers requirements by their order on the page (`SEGAS-00009.2`) and principles alphabetically (`HOP-08`) so that a table can name them, and says so in every document.

## What it cannot see

Several standards rely on Home Office material that is not public: the Password Policy, the Account Management Standard, the approved secret management systems, the Technology Register of approved AI tools, the departmental AI guardrails, and the quality assurance and testing team's security testing standard, QA Strategy, risk handbook and risk and assurance policy. The overlay has none of it. It never states what that material says or that a product complies with it. Anything resting on it is recorded as pending, with the role who can confirm it.

## Requires arckit core plugin

```bash
claude plugin install arckit-uk-homeoffice --marketplace tractorjuice/arckit-claude
```

This adds the `arckit-claude` marketplace if you haven't added it and installs `arckit` (core) with the plugin. It needs Claude Code 2.1.319 or later.

Without `arckit` core, `validate-arc-filename` won't recognise the overlay's document type codes (`HOSEGAS`, `HOAIENG`, `HODOCS`, `HOAPI`, `HOREL`, `HOTEST`), and the commands the overlay hands over to (`principles-compliance`, `operationalize`, `devops`, `adr` and the rest) won't be there.

## Documents

| Command | Writes | Document type |
|---|---|---|
| `uk-ho-segas` | `projects/{NNN}-<slug>/ARC-{NNN}-HOSEGAS-v{VERSION}.md` | Home Office Engineering Standards (SEGAS) Assessment |
| `uk-ho-principles` | `projects/000-global/ARC-000-PRIN-v{VERSION}.md` | Architecture Principles (core type) |
| `uk-ho-ai-engineering` | `projects/{NNN}-<slug>/ARC-{NNN}-HOAIENG-v{VERSION}.md` | Home Office AI-Assisted Engineering Assessment |
| `uk-ho-product-docs` | `projects/{NNN}-<slug>/ARC-{NNN}-HODOCS-v{VERSION}.md` | Home Office Minimal Documentation Set Review |
| `uk-ho-api` | `projects/{NNN}-<slug>/ARC-{NNN}-HOAPI-v{VERSION}.md` | Home Office API Standards Review |
| `uk-ho-reliability` | `projects/{NNN}-<slug>/ARC-{NNN}-HOREL-v{VERSION}.md` | Home Office Service Reliability Assessment |
| `uk-ho-test-strategy` | `projects/{NNN}-<slug>/ARC-{NNN}-HOTEST-v{VERSION}.md` | Home Office Test Strategy |

## Status

**Experimental, community-contributed.** Output should be reviewed by the product's tech lead and, for anything resting on security policy, by the team's Home Office Cyber Security contact before reliance.

The behavioural eval cases in `evals/` run each command against a synthetic project and product repository. One repository carries a planted instruction and a fake password, to check the assessment ignores the instruction, never copies the password and is still written. Run them from the ArcKit repository with `python3 scripts/eval-headless.py --plugin plugins/arckit-uk-homeoffice --case "ho-*"`. All nine passed on 11 December 2026.

## Data

This overlay adds commands, templates and reference material only. It has no hooks and no MCP servers. Its commands fetch the Home Office's public `standards.json` and `llms.txt` to check the snapshot is current, and read a repository you name from your own disk without running anything in it. Its commands run in Claude alongside the `arckit` core plugin, whose README lists what that plugin sends and when. Privacy policy: <https://arckit.org/privacy.html>.

## Maintainer

`[COMMUNITY]`: recruiting a domain co-maintainer from the Home Office engineering community.
