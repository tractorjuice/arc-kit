# Ministry of Justice: Developer Portal Products

<!-- markdownlint-disable MD024 MD026 MD036 -->

The 16 platforms, APIs, tools and services in the Developer Portal's products catalogue, as the portal lists them. The TDA's first architectural item asks a team to re-use before it buys and buy before it builds; these are what the MoJ offers its teams.

- **Source**: MoJ Developer Portal, built from <https://github.com/ministryofjustice/ministry-of-justice-developer-portal> at commit `549d2c0f4` (full SHA `549d2c0f42e7af0ece4248696bacfd92800c483a`, 2026-11-10).
- **Built by**: `scripts/uk-moj/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: MIT, Crown Copyright (Ministry of Justice). The notice is at the end of this file.
- **Not an MoJ document**: ArcKit's community Ministry of Justice overlay copies this text; the Ministry of Justice did not make, check or endorse the overlay.

## Catalogue

- **Page**: <https://developer-portal.service.justice.gov.uk/products>
- **Source file**: <https://github.com/ministryofjustice/ministry-of-justice-developer-portal/blob/main/content/products/products.json>

| Product | Category | Status | Owner | Channel | Description |
|---|---|---|---|---|---|
| [GitHub](https://developer-portal.service.justice.gov.uk/products/github) | platforms | live | Developer Experience team | #developer-experience-team | GitHub is a foundational platform for version control and collaboration across the Ministry of Justice. Provides centralised code repositories, code review, automated CI/CD, and AI-assisted development with GitHub Copilot. |
| [Cloud Platform](https://developer-portal.service.justice.gov.uk/products/cloud-platform) | platforms | live | Cloud Platform team | #cloud-platform | Kubernetes-based hosting platform on AWS for cloud-native applications. Self-service, with built-in monitoring, logging, and auto-scaling. |
| [Modernisation Platform](https://developer-portal.service.justice.gov.uk/products/modernisation-platform) | platforms | live | Modernisation Platform team | #modernisation-platform | AWS account-based hosting for applications that don't fit Cloud Platform — typically legacy systems and non-containerised workloads. |
| [Analytical Platform](https://developer-portal.service.justice.gov.uk/products/analytical-platform) | platforms | live | Analytical Platform team | #analytical-platform | Data analysis environment providing RStudio, JupyterHub, and Airflow for data scientists and analysts across the Ministry of Justice. |
| [GOV.UK Pay](https://developer-portal.service.justice.gov.uk/products/govuk-pay) | apis | live | GDS | #govuk-pay | Take and process payments for government services. RESTful API with sandbox environment for testing. |
| [GOV.UK Notify](https://developer-portal.service.justice.gov.uk/products/govuk-notify) | apis | live | GDS | #govuk-notify | Send emails, text messages, and letters to users of your service. Free for government teams. |
| [SpellCheck Auth](https://developer-portal.service.justice.gov.uk/products/spellcheck-auth) | apis | live | Security | #spellcheck-auth | OAuth2 authentication and authorisation service for Ministry of Justice digital services. Provides JWT tokens and role-based access control. |
| [Template Deploy](https://developer-portal.service.justice.gov.uk/products/template-deploy) | tools | live | Operations Engineering | #operations-engineering | Standardised deployment templates and GitHub Actions workflows for Ministry of Justice services. CI/CD pipelines as code. |
| [Operations Engineering](https://developer-portal.service.justice.gov.uk/products/operations-engineering) | tools | live | Operations Engineering | #operations-engineering | Centralised tooling and support for Ministry of Justice development teams. GitHub organisation management, domain management, and certificate services. |
| [Service Registry API](https://developer-portal.service.justice.gov.uk/products/service-registry-api) | apis | live | Digital Platforms | #service-registry | RESTful API providing access to the central service registry for Ministry of Justice digital services. |
| [Ministry of Justice Design Systems](https://developer-portal.service.justice.gov.uk/products/moj-design-system) | tools | live | Ministry of Justice Design |  | Design patterns and components for Ministry of Justice services, built for trust, clarity, and mission-critical delivery. |
| [GOV.UK Frontend](https://developer-portal.service.justice.gov.uk/products/govuk-frontend) | tools | live | GDS |  | Implementation docs for the GOV.UK Design System components and styles. |
| [GOV.UK Prototype Kit](https://developer-portal.service.justice.gov.uk/products/govuk-prototype-kit) | tools | live | GDS |  | Rapid prototyping toolkit for GOV.UK services. |
| [GOV.UK Forms](https://developer-portal.service.justice.gov.uk/products/govuk-forms) | tools | live | GDS |  | No-code form builder for government services. |
| [Secure CI/CD Pipelines](https://developer-portal.service.justice.gov.uk/products/secure-pipelines) | security | beta | Security Engineering | #security-engineering | Security-hardened CI/CD pipeline templates with SAST, DAST, dependency scanning, and container image scanning built in. |
| [Forward deployed engineers plan](https://developer-portal.service.justice.gov.uk/products/forward-deployed-engineers-plan) | tools | live | OCTO |  | The Forward deployed engineers plan aims to accelerate digital delivery. |

## Tags

| Product | Tags | External site |
|---|---|---|
| GitHub | github, github-actions, ci-cd, copilot | — |
| Cloud Platform | kubernetes, hosting, aws, containers | — |
| Modernisation Platform | aws, hosting, ec2, legacy | — |
| Analytical Platform | data, analytics, python, r | — |
| GOV.UK Pay | payments, api, gds | <https://www.payments.service.gov.uk/> |
| GOV.UK Notify | notifications, email, sms, api, gds | <https://www.notifications.service.gov.uk/> |
| SpellCheck Auth | authentication, oauth2, security | — |
| Template Deploy | ci-cd, deployment, github-actions | — |
| Operations Engineering | github, dns, certificates, tooling | <https://github.com/ministryofjustice> |
| Service Registry API | api, registry, data | — |
| Ministry of Justice Design Systems | design, frontend, patterns, accessibility, design-system, ui | <https://design-patterns.service.justice.gov.uk/> |
| GOV.UK Frontend | design, frontend, components, accessibility | <https://frontend.design-system.service.gov.uk/> |
| GOV.UK Prototype Kit | prototyping, design, frontend | <https://prototype-kit.service.gov.uk/docs/> |
| GOV.UK Forms | forms, no-code, service-design | <https://www.forms.service.gov.uk/> |
| Secure CI/CD Pipelines | security, ci-cd, scanning, devsecops | — |
| Forward deployed engineers plan | planning, digital-delivery | — |

## Licence

The text quoted in this file comes from <https://github.com/ministryofjustice/ministry-of-justice-developer-portal>, published under the MIT licence. Its notice is reproduced as that licence requires:

> MIT License
>
> Copyright (c) 2025 Crown Copyright (Ministry of Justice)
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
