# Ministry of Justice: Service Runbooks

<!-- markdownlint-disable MD024 MD026 MD036 -->

The MoJ's standard "Documenting how your service is supported", copied whole: the seven mandatory and nine optional fields of a service's runbook.

- **Source**: MoJ technical guidance, built from <https://github.com/ministryofjustice/technical-guidance> at commit `14442f39d` (full SHA `14442f39dce4f66e4942559efdc52ad11dcc5f23`, 2026-10-30).
- **Built by**: `scripts/uk-moj/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: MIT, Crown Copyright (Ministry of Justice). The notice is at the end of this file.
- **Not an MoJ document**: ArcKit's community Ministry of Justice overlay copies this text; the Ministry of Justice did not make, check or endorse the overlay.
- **Identifiers**: the field numbers (`MOJ-RUN-01` to `MOJ-RUN-07` mandatory, `MOJ-RUN-08` to `MOJ-RUN-16` optional) are ArcKit's, in page order. The MoJ does not number them.

## Index

| ID | Field | Mandatory or optional |
|---|---|---|
| MOJ-RUN-01 | Last review date | Mandatory |
| MOJ-RUN-02 | Description | Mandatory |
| MOJ-RUN-03 | Service URLs | Mandatory |
| MOJ-RUN-04 | Incident response hours | Mandatory |
| MOJ-RUN-05 | Incident contact details | Mandatory |
| MOJ-RUN-06 | Service team contact | Mandatory |
| MOJ-RUN-07 | Hosting environment | Mandatory |
| MOJ-RUN-08 | Other URLs | Optional |
| MOJ-RUN-09 | Expected speed and frequency of releases | Optional |
| MOJ-RUN-10 | Automatic alerts | Optional |
| MOJ-RUN-11 | Impact of an outage | Optional |
| MOJ-RUN-12 | Out of hours response types | Optional |
| MOJ-RUN-13 | Consumers of this service | Optional |
| MOJ-RUN-14 | Services consumed by this | Optional |
| MOJ-RUN-15 | Restrictions on access | Optional |
| MOJ-RUN-16 | How to resolve specific issues | Optional |

## Documenting how your service is supported

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/documenting-how-your-service-is-supported>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/documenting-how-your-service-is-supported.html.md.erb>
- **Last reviewed**: 2025-07-10
- **Review every**: 3 months
- **Owner channel**: #operations-engineering-alerts

All services should have a runbook that describes how they are supported, where they are hosted, and how people outside the team can check their health and report an issue.

Without this, people supporting your service (or just interested in it) may not be able to get in touch with you if there's a problem, and may not be able to understand when to expect support.

### What you should include in your service's runbook

To ensure that people looking at your runbook can get the information they need quickly, your runbook should be short but clear. Throughout, only use acronyms if you're confident that someone who has just been woken up at 3am would understand them.

#### Mandatory

- **MOJ-RUN-01 Last review date**: The date your service's runbook was last checked to be accurate.
- **MOJ-RUN-02 Description**: A short (less than 50 word) description of what your service does, and who it's for.
- **MOJ-RUN-03 Service URLs**: The URL(s) of the service's production environment(s)
- **MOJ-RUN-04 Incident response hours**: When your service receives support for urgent issues. This should be written in a clear, unambiguous way. For example: `24/7/365`, `Office hours, usually 9am-6pm on working days`, or `7am-10pm, 365 days a year`.
- **MOJ-RUN-05 Incident contact details**: How people can raise an urgent issue with your service. This **must not** be the email address or phone number of an individual on your team, it should be a shared email address, phone number, or website that allows someone with an urgent issue to raise it quickly.
- **MOJ-RUN-06 Service team contact**: How people with non-urgent issues or questions can get in touch with your team. As with incident contact details, this **must not** be the email address or phone number of an individual on the team, it should be a shared email address or a ticket tracking system.
- **MOJ-RUN-07 Hosting environment**: If your service is hosted on another MOJ team's infrastructure, link to their runbook. If your service has another arrangement or runs its own infrastructure, you should list the supplier of that infrastructure (ideally linking to your account's login page) and describe, simply and briefly, how to raise an issue with them.

#### Optional

- **MOJ-RUN-08 Other URLs**: If you can, provide links to the service's monitoring dashboard(s), health checks, documentation (ideally describing how to run/work with the service), and [main GitHub repository](https://cloud-optimisation-and-accountability.justice.gov.uk/documentation/operations-engineering-legacy/operations-engineering-user-guide/github/storing-source-code.html).
- **MOJ-RUN-09 Expected speed and frequency of releases**: How often are you able to release changes to your service, and how long do those changes take?
- **MOJ-RUN-10 Automatic alerts**: List, briefly, problems (or types of problem) that will automatically alert your team when they occur.
- **MOJ-RUN-11 Impact of an outage**: A short description of the risks if your service is down for an extended period of time.
- **MOJ-RUN-12 Out of hours response types**: Describe how incidents that page a person on call are responded to. How long are out-of-hours responders expected to spend trying to resolve issues before they stop working, put the service into maintenance mode, and hand the issue to in-hours support?
- **MOJ-RUN-13 Consumers of this service**: List which other services (with links to their runbooks) rely on this service. If your service is considered a platform, these may be too numerous to reasonably list.
- **MOJ-RUN-14 Services consumed by this**: List which other services (with links to their runbooks) this service relies on.
- **MOJ-RUN-15 Restrictions on access**: Describe any conditions which restrict access to the service, such as if it's IP-restricted or only accessible from a private network.
- **MOJ-RUN-16 How to resolve specific issues**: Describe the steps someone might take to resolve a specific issue or incident, often for use when on call. This may be a large amount of information, so may need to be split out into multiple pages.

### Where to publish your service's runbook

Your service's runbook doesn't need to be hosted in a central repository, but you should make sure that all your stakeholders and peers are aware of how to find it and link to it from [your infrastructure tags](https://cloud-optimisation-and-accountability.justice.gov.uk/documentation/finops-and-greenops-at-moj/standards/tagging.html#optional) so that people supporting your service's infrastructure can find it if they need to.

You should also make sure that anyone who is likely to need to access your runbook *can* access it. The easiest way to do this is to [publish it openly](https://www.gov.uk/guidance/government-design-principles#make-things-open-it-makes-things-better) on the internet, but your service may have security constraints that mean that isn't possible at the moment.

## Licence

The text quoted in this file comes from <https://github.com/ministryofjustice/technical-guidance>, published under the MIT licence. Its notice is reproduced as that licence requires:

> MIT License
>
> Copyright (c) 2020-2022 Crown Copyright (Ministry of Justice)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
