# Ministry of Justice: Hosting

<!-- markdownlint-disable MD024 MD026 MD036 -->

The MoJ's hosting standard, "How to host services", from its technical guidance; the Developer Portal's guideline "Choosing a hosting platform"; and the hosting platforms in the portal's products catalogue. The two pages were written at different times and do not say quite the same thing about legacy services: both are copied whole.

- **Source**: MoJ technical guidance, built from <https://github.com/ministryofjustice/technical-guidance> at commit `14442f39d` (full SHA `14442f39dce4f66e4942559efdc52ad11dcc5f23`, 2026-10-30).
- **Source**: MoJ Developer Portal, built from <https://github.com/ministryofjustice/ministry-of-justice-developer-portal> at commit `549d2c0f4` (full SHA `549d2c0f42e7af0ece4248696bacfd92800c483a`, 2026-11-10).
- **Built by**: `scripts/uk-moj/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: MIT, Crown Copyright (Ministry of Justice). The notice is at the end of this file.
- **Not an MoJ document**: ArcKit's community Ministry of Justice overlay copies this text; the Ministry of Justice did not make, check or endorse the overlay.

## How to host services

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/hosting>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/hosting.html.md.erb>
- **Last reviewed**: 2024-12-30
- **Review every**: 3 months
- **Owner channel**: #operations-engineering-alerts

At MOJ you must use the [Cloud Platform](https://user-guide.cloud-platform.service.justice.gov.uk/) to host
your service by default, unless you're advised otherwise by a member of
the [hosting team](https://peoplefinder.service.gov.uk/teams/hosting).
This includes applications that would otherwise sit in your own, or
your supplier's, infrastructure, regardless of who manages it. If you
would like to discuss this with the hosting team, please [get in
touch](mailto:hosting-leads@digital.justice.gov.uk).

If your team needs to host legacy services, you must use the
[Modernisation Platform](https://user-guide.modernisation-platform.service.justice.gov.uk/). If
you have an existing legacy service, you should plan to migrate it to
the Modernisation Platform as soon as you're able.

### Cloud Platform

The Cloud Platform is a modern hosting platform for digital services:

- It makes it quick and easy to 'just deploy an app'
- Teams get the features they need to operate their service, such as easy
  scalability, zero downtime deploys, security scanning, monitoring, logging,
  and more, all set up for you by default
- When you need the full power of AWS or Kubernetes, it's all available
- Configuration is all self-service, using Infrastructure as Code with managed
  CI/CD and GitOps processes
- The Cloud Platform team manage the hosting and provide support for the
  platform
- You can host [GOV.UK Prototype Kit sites](https://user-guide.cloud-platform.service.justice.gov.uk/documentation/getting-started/prototype-kit.html)
  quickly and easily

Your team can get started on the Cloud Platform without letting anyone know;
just follow the [Cloud Platform documentation](https://user-guide.cloud-platform.service.justice.gov.uk/#cloud-platform-user-guide)
and get in touch with the Cloud Platform team if you need help.

### Modernisation Platform

The Modernisation Platform is a cloud-first hosting platform for legacy
applications. You can start hosting your applications on the Modernisation Platform by following the [Modernisation Platform user guide](https://user-guide.modernisation-platform.service.justice.gov.uk/#modernisation-platform).

- It makes it easy to create non-Kubernetes environments for applications
- It aligns with the MOJ [Security Guidance](https://security-guidance.service.justice.gov.uk/baseline-aws-accounts/#baseline-for-amazon-web-services-accounts)
- It standardises commonalities across applications, such as: application
  networking, certificate management, CI/CD processes; with infrastructure as
  code
- It supports you modernising your applications

### Other hosting infrastructure

You should not use other hosting platforms to host MOJ services, or run
your own infrastructure outside of these platforms.

If you currently use other infrastructure to hosting your service, you
should move it to the [Cloud Platform](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/hosting#cloud-platform) or
the [Modernisation Platform](https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/hosting#modernisation-platform).
[Get in touch](mailto:hosting-leads@digital.justice.gov.uk) with us if
you'd like support migrating to one of these platforms.

#### Hosting static websites or documentation

Static websites are usually fine to be hosted on GitHub Pages, provided they:

- are simple to setup and maintain, with close integration with the GitHub repo, CDN, HTTPS and custom domain option
- do not break ["GitHub Terms for Additional Products and Features" for Pages](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#pages)

### We use public cloud hosting by default

We follow the [Government Cloud First policy](https://www.gov.uk/guidance/government-cloud-first-policy) and use public
cloud "Platform as a Service" (PaaS) and "Infrastructure as a Service"
(IaaS) infrastructure to host our services.

Our choice of platforms:

- are highly scalable and available to meet the needs of service users
- have automated tools for MOJ administrators to manage their environments
- standardise infrastructure across MOJ
- help reduce cost across MOJ
- support building capability across the department rather than in silos

We currently use [Amazon Web Services (AWS)](https://aws.amazon.com/) by default
for scalable computing, storage and deployment services, but we may recommend
some services are hosted in [Microsoft Azure](https://azure.microsoft.com/), based on the needs of the service and its
relationship to other services already in Azure.

If your service is currently hosted outside of AWS or Azure, get in touch with
the [Modernisation Platform team](https://peoplefinder.service.gov.uk/teams/modernisation-platform) to plan for
its future hosting.

### We pay for hosting centrally by default

By default, we pay for all use of AWS and Azure services across MOJ
(excluding HMCTS) centrally.

As part of this, the hosting team will routinely review your use of hosting to
ensure you're using infrastructure appropriately, keeping it secure and up to
date, and making the best use of the money you're spending.

If your service or services cost more than £30,000 per year to host, we may need
to cross-charge you for your use. Cross-charging typically only applies to very
large services or teams, and we currently only cross-charge two groups.

If we do need to cross-charge you, we will still work with you to ensure you're
using infrastructure appropriately and safely.

## Choosing a hosting platform

- **Page**: <https://developer-portal.service.justice.gov.uk/guidelines/choosing-hosting>
- **Source file**: <https://github.com/ministryofjustice/ministry-of-justice-developer-portal/blob/main/content/guidelines/choosing-hosting.mdx>
- **Last reviewed**: 2026-02-01
- **Review every**: 6 months
- **Owner**: Cloud Platform team

### Overview

When starting a new service, one of the first decisions is where to host it. The Ministry of Justice offers two main hosting platforms:

#### Cloud Platform (recommended default)

Use Cloud Platform if your application:

- Can be containerised (Docker)
- Is stateless and follows 12-factor app principles
- Needs Kubernetes features (auto-scaling, zero-downtime deploys)
- Does not require PSN connectivity

#### Modernisation Platform

Use Modernisation Platform if your application:

- Cannot be containerised
- Needs EC2 instances or non-Kubernetes infrastructure
- Requires PSN connectivity
- Is a legacy application being migrated

#### Decision tree

1. Can your app run in a container?
   If yes, use Cloud Platform.
2. Does it need PSN?
   If yes, use Modernisation Platform.
3. Is it a legacy app?
   Consider Modernisation Platform for initial hosting, with a plan to migrate to Cloud Platform.

#### Getting started

- [/docs/cloud-platform](https://developer-portal.service.justice.gov.uk/docs/cloud-platform)
- [/docs/modernisation-platform](https://developer-portal.service.justice.gov.uk/docs/modernisation-platform)

## Hosting platforms in the products catalogue

| Product | Category | Status | Owner | Channel | Description |
|---|---|---|---|---|---|
| [Cloud Platform](https://developer-portal.service.justice.gov.uk/products/cloud-platform) | platforms | live | Cloud Platform team | #cloud-platform | Kubernetes-based hosting platform on AWS for cloud-native applications. Self-service, with built-in monitoring, logging, and auto-scaling. |
| [Modernisation Platform](https://developer-portal.service.justice.gov.uk/products/modernisation-platform) | platforms | live | Modernisation Platform team | #modernisation-platform | AWS account-based hosting for applications that don't fit Cloud Platform — typically legacy systems and non-containerised workloads. |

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
