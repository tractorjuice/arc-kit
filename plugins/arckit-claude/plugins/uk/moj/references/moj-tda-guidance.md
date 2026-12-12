# Ministry of Justice: TDA Submission Template Guidance

<!-- markdownlint-disable MD024 MD026 MD036 -->

The MoJ's guidance for the three alignment sections of its Technical Design Authority (TDA) Submission Template: architecture, data and security, 17 items in all. For each item the guidance says what it means, why it needs addressing and how a team would meet it. The template itself is a presentation on the MoJ's SharePoint, which is not public.

- **Source**: MoJ technical guidance, built from <https://github.com/ministryofjustice/technical-guidance> at commit `14442f39d` (full SHA `14442f39dce4f66e4942559efdc52ad11dcc5f23`, 2026-10-30).
- **Built by**: `scripts/uk-moj/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: MIT, Crown Copyright (Ministry of Justice). The notice is at the end of this file.
- **Not an MoJ document**: ArcKit's community Ministry of Justice overlay copies this text; the Ministry of Justice did not make, check or endorse the overlay.
- **Identifiers**: the item numbers (`MOJ-ARCH-01`, `MOJ-DATA-01`, `MOJ-SEC-01`) are ArcKit's, in page order. The MoJ does not number the items. The TCoP points listed for each item are those its text cites.

## Index

| ID | Item | Section | TCoP points cited |
|---|---|---|---|
| MOJ-ARCH-01 | Re-use before buy, buy before build | Architectural Alignment | 8, 11, 12 |
| MOJ-ARCH-02 | Configure, not customise to improve business agility | Architectural Alignment | 9, 11 |
| MOJ-ARCH-03 | User-led to meet user needs | Architectural Alignment | 1 |
| MOJ-ARCH-04 | Cloud First | Architectural Alignment | 5 |
| MOJ-ARCH-05 | Control technical diversity, simplifies the estate | Architectural Alignment | 8 |
| MOJ-ARCH-06 | Manage obsolescence to reduce technical debt | Architectural Alignment | 9, 11 |
| MOJ-ARCH-07 | Use open standards | Architectural Alignment | 4 |
| MOJ-DATA-01 | Is data created or maintained by the product treated as an asset (product)? | Data Alignment | 10 |
| MOJ-DATA-02 | Is data accessible and shareable? | Data Alignment | 10 |
| MOJ-DATA-03 | Is access to data authenticated and authorised appropriately? | Data Alignment | 10, 6 |
| MOJ-DATA-04 | Are you meeting relevant data regulations? | Data Alignment | 10 |
| MOJ-SEC-01 | Has a security assessment been conducted on this product? | Security Alignment | 6 |
| MOJ-SEC-02 | Have any security risks been captured? | Security Alignment | 6 |
| MOJ-SEC-03 | Does the product include the capability to detect, log and respond to security incidents? | Security Alignment | 6 |
| MOJ-SEC-04 | Can the product integrate into the Justice Digital Security Operations Centre? | Security Alignment | 6 |
| MOJ-SEC-05 | Is this product using safe cryptography? (e.g. Quantum safe) | Security Alignment | 6 |
| MOJ-SEC-06 | Is security in-built? (Secure by Design) | Security Alignment | 6 |

## TDA Submission Template - Architectural Alignment

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-architectural-alignment>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/governance/tda-architectural-alignment.html.md.erb>
- **Last reviewed**: 2026-02-18
- **Review every**: 3 months
- **Owner channel**: #tda-and-solution-surgery

This guidance has been designed to help project teams submitting proposals to the Technical Design Authority (**TDA**) using the [TDA Submission Template](https://justiceuk.sharepoint.com/:p:/r/sites/TechnicalDesignAuthority219/_layouts/15/Doc.aspx?sourcedoc=%7B82C7FC30-FDB4-4679-AD4E-BD5EDCEFD1A1%7D&file=TDA_Submission_Template_2.0.pptx&action=edit&mobileredirect=true).

Teams are asked to supply details of how their proposal meets specified criteria in three areas - architecture, security and data.

This section contains information on each item listed in the "Architectural Alignment" section of the presentation, and provides guidance by attempting to answer three questions.

- **What** does the item mean in this context?
- **Why** does the item need to be addressed?
- **How** would a team go about meeting the item requirements?

### MOJ-ARCH-01: Re-use before buy, buy before build

**What?** – Sharing and re-using existing resources (technology, data, services) is encouraged before purchasing any technology, and buying a technology solution is recommended before building from scratch. Benefits include avoiding duplication, speeding up the initial project phases and lowering costs.

**Why** - Your proposal needs to show you’ve considered whether you can share and re-use technology to comply with [point 8 of the Technology Code of Practice (**TCoP**)](https://www.gov.uk/guidance/share-and-reuse-technology).

To comply with [TCoP point 11](https://www.gov.uk/guidance/define-your-purchasing-strategy) your proposal must demonstrate

- the user need/problem you need to solve
- your decision process for building or buying any technology
- how your proposal meets user needs and solves or mitigates your problem
- how you’re following government contractual limitations

Your proposal should also include details on increasing sustainability to comply with [TCoP point 12](https://www.gov.uk/guidance/make-your-technology-sustainable).

The [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) requires you to demonstrate you are meeting the requirements for [TCoP point 8](https://www.gov.uk/guidance/share-and-reuse-technology) and [TCoP point 11](https://www.gov.uk/guidance/define-your-purchasing-strategy).

**How?** – Explore the potential for re-use and sharing technology in the guidance for [TCoP point 8](https://www.gov.uk/guidance/share-and-reuse-technology) and developing a purchasing strategy in [TCoP point 11](https://www.gov.uk/guidance/define-your-purchasing-strategy). Section 11 of the [GOV.UK service standard](https://www.gov.uk/service-manual/service-standard) also includes guidance on choosing the right tools and technology.

### MOJ-ARCH-02: Configure, not customise to improve business agility

**What?** – Configuration is handled via a solution’s settings, meaning changes can be contained within the solution’s properties. Customisation can require extra development work, so changes are subject to a full development life cycle, and an extra cost.

**Why?** – To meet the requirements for [TCoP point 9](https://www.gov.uk/guidance/integrate-and-adapt-technology), your proposal needs to demonstrate your solution is adaptable and integrates into the organisation. To meet the requirements for [TCoP point 11](https://www.gov.uk/guidance/define-your-purchasing-strategy) you should also outline the reasons for any proposed customisation work and its effect on your purchasing strategy.

The [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) requires you to demonstrate you are meeting the requirements for [TCoP point 9](https://www.gov.uk/guidance/integrate-and-adapt-technology).

**How?** – Review the guidance in section 11 of the [GOV.UK service standard](https://www.gov.uk/service-manual/service-standard), as well as [TCoP point 9](https://www.gov.uk/guidance/integrate-and-adapt-technology). Include information in your proposal on why customisation is required to deliver your service.

### MOJ-ARCH-03: User-led to meet user needs

**What?** – User research will help you to understand user needs and behaviour. It helps to define how your technology project or programme improves the user experience. It can identify risks associated with technological changes, skills needed for project delivery and management, requirements for any end user support and any commercial or operational requirements (like replacing obsolete technology).

**Why?** – Your proposal needs to show you understand user needs and behaviour to comply with [TCoP point 1](https://www.gov.uk/guidance/define-user-needs).

The spend control process also requires you to demonstrate you are meeting the requirements for [TCoP point 1](https://www.gov.uk/guidance/define-user-needs).

**How?** – The [GOV.UK service standard](https://www.gov.uk/service-manual/service-standard) contains details on how to develop a user-led solution. Your presentation should include information on any user research you’ve conducted, and the impact of the research on the proposal.

### MOJ-ARCH-04: Cloud First

**What?** – Cloud computing should be the first data storage/retrieval solution considered for any proposal to the TDA.

**Why?** – To comply with government cloud first policy and [TCoP point 5](https://www.gov.uk/guidance/use-cloud-first), your presentation should demonstrate that cloud computing has been considered before any other options.

The [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) also requires you to demonstrate you are meeting the requirements for [TCoP point 5](https://www.gov.uk/guidance/use-cloud-first).

**How?** – Review the guidance on cloud migration in [TCoP point 5](https://www.gov.uk/guidance/use-cloud-first) and include the reasons for choosing your proposed solution in your presentation, assessed on these criteria:

- continual re-validation of the cloud hosting strategy
- any distinct issues regarding legacy technology
- assessment of a hosting business case

### MOJ-ARCH-05: Control technical diversity, simplifies the estate

**What?** – Minimising the number of different technologies used to develop your solution helps to encourage sharing and re-use of technology across different projects and streamline the range of technologies the organisation is required to support.

**Why?** – To meet the requirements for [TCoP point 8](https://www.gov.uk/guidance/share-and-reuse-technology), your proposal needs to demonstrate how your solution successfully integrates with existing technologies in the organisation.

The [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) also requires you to demonstrate you are meeting the requirements for [TCoP point 8](https://www.gov.uk/guidance/share-and-reuse-technology).

**How?** – Review the guidance in section 11 of the [GOV.UK service standard](https://www.gov.uk/service-manual/service-standard), as well as [TCoP point 8](https://www.gov.uk/guidance/share-and-reuse-technology). Include information on keeping the range of technologies used to a minimum and explain why your solution may require the use of any innovative technologies not currently used within the organisation.

### MOJ-ARCH-06: Manage obsolescence to reduce technical debt

**What?** – Any proposed solutions should outline the process and cost of replacing technology which has become obsolete, as well as the future cost of maintenance or re-work to minimise the build-up of technical debt.

**Why?** – To meet the requirements for [TCoP point 9](https://www.gov.uk/guidance/integrate-and-adapt-technology), your proposal needs to demonstrate how your solution will successfully replace any obsolete technology. To meet the requirements for [TCoP point 11](https://www.gov.uk/guidance/define-your-purchasing-strategy) you should also the effect of any replacement on your purchasing strategy.

The [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) also requires you to demonstrate you are meeting the requirements for [TCoP point 9](https://www.gov.uk/guidance/integrate-and-adapt-technology).

**How?** – Review the guidance in section 11 of the [GOV.UK service standard](https://www.gov.uk/service-manual/service-standard), as well as [TCoP point 9](https://www.gov.uk/guidance/integrate-and-adapt-technology). Include information on replacing legacy technology in your proposal, demonstrating how it could reduce technical debt.

### MOJ-ARCH-07: Use open standards

**What?** - Open standards are common rules which allow for the creation of compatible and consistent products, processes and services. They are designed collaboratively and publicly available at little or no costs and incorporating them into a project offers several benefits.

- using technology which is already available saves time and money
- using standards applied in other projects increases compatibility with a range of stakeholders
- using public standards helps to avoid vendor lock-in and recurring costs

**Why?** - To meet the conditions for [TCoP point 4](https://www.gov.uk/guidance/make-use-of-open-standards), your proposal should include evidence that you’ve considered using open standards and data.

The [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) also requires you to demonstrate you are meeting the requirements for [TCoP point 4](https://www.gov.uk/guidance/make-use-of-open-standards).

**How?** - Consult the [GOV.UK open standards](https://www.gov.uk/government/collections/open-standards-for-government-data-and-technology) reference pages to make sure you comply with any compulsory standards for government projects and assess if any standards would be suitable for your proposal. In your presentation, demonstrate where open standards are applied in your proposed solution.

## TDA Submission Template - Data Alignment

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-data-alignment>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/governance/tda-data-alignment.html.md.erb>
- **Last reviewed**: 2026-02-18
- **Review every**: 3 months
- **Owner channel**: #tda-and-solution-surgery

This guidance has been designed to help project teams submitting proposals to the Technical Design Authority (TDA) using the [TDA Submission Template](https://justiceuk.sharepoint.com/:p:/r/sites/TechnicalDesignAuthority219/_layouts/15/Doc.aspx?sourcedoc=%7B82C7FC30-FDB4-4679-AD4E-BD5EDCEFD1A1%7D&file=TDA_Submission_Template_2.0.pptx&action=edit&mobileredirect=true).

Teams are asked to supply details of how their proposal meets specified criteria in three areas - architecture, security and data.

This section contains information on each item listed in the "Data Alignment" section of the presentation, and provides guidance by attempting to answer three questions.

- **What** does the item mean in this context?
- **Why** does the item need to be addressed?
- **How** would a team go about meeting the item requirements?

### MOJ-DATA-01: Is data created or maintained by the product treated as an asset (product)?

**What?** – An assessment on handling the data produced by your service/product. Data should be treated as a “product/asset”

- if there are data requirements outside of the system
- if generated data is used or required by anyone working outside the system

**Why?** – To meet the conditions required for [point 10 of the Technology Code of Practice (**TCoP**)](https://www.gov.uk/guidance/make-better-use-of-data) your presentation should outline how the product will handle product data.

If you’re going through the [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) you need to explain how you’re meeting [TCoP point 10](https://www.gov.uk/guidance/make-better-use-of-data).

**How?** – Review the section “Plan how you will manage your data throughout its lifecycle” in [TCoP point 10](https://www.gov.uk/guidance/make-better-use-of-data). Include information related to handling product data and instances where it is used outside of the proposed service/product.

### MOJ-DATA-02: Is data accessible and shareable?

**What?** – Decide who your solution data is shared with and accessible to (platforms? APIs?). Data integration may require an agreement at agency or organisation level (for example, data on prisons being embedded/aligned with the HMPPS data hub). Operational use can also dictate how the proposal is embedded. You may need to plan for any potential changes in data capture which could affect the setup for the current integration.

**Why?** – To meet the conditions required for [TCoP point 10](https://www.gov.uk/guidance/make-better-use-of-data) your proposal should demonstrate your service can integrate with current systems without impacting any data requirements.

If you’re going through the [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) you need to explain how you’re meeting [TCoP point 10](https://www.gov.uk/guidance/make-better-use-of-data).

**How?** – Review the section “Publishing and sharing your data” in [TCoP point 10](https://www.gov.uk/guidance/make-better-use-of-data) to check your proposal meets the necessary requirements for data access and sharing. Include any relevant information in your presentation.

### MOJ-DATA-03: Is access to data authenticated and authorised appropriately?

**What?** – Data access requirements for your service need to be defined. These can include using authentication and/or authorisation, establishing a level of security clearance, using anonymisation, applying an approval flow for information assets or listing data in Catalogue (Find MOJ Data).

**Why?** – To meet the conditions required for [TCoP point 10](https://www.gov.uk/guidance/make-better-use-of-data) and [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) you will need to explain how your proposal will guarantee data security.

If you’re going through the [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) you need to explain how you’re meeting [TCoP point 10](https://www.gov.uk/guidance/make-better-use-of-data).

**How?** – Review the section “Use proportionate security for your technology” in [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) to check your proposal applies all required data regulations. Section 9 of the [GOV.UK service standard](https://www.gov.uk/service-manual/service-standard) includes information on securing a service.

### MOJ-DATA-04: Are you meeting relevant data regulations?

**What?** – Products and services which work with data are required to comply with current data regulations. If data movement is required, a Data Protection Impact Assessment (**DPIA**) needs to be completed to meet General Data Protection Regulation (**GDPR**) requirements. Data sharing agreements/memoranda of understanding with external departments may also be required.

**Why?** – In order to meet the requirements for [TCoP point 10](https://www.gov.uk/guidance/make-better-use-of-data) you will need to demonstrate how your proposal complies with any relevant data regulations.

If you’re going through the [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) you need to explain how you’re meeting [TCoP point 10](https://www.gov.uk/guidance/make-better-use-of-data).

**How?** – Review the section “Follow the required data regulations” in [TCoP point 10](https://www.gov.uk/guidance/make-better-use-of-data) to check your proposal complies with to all relevant data regulations. There are links to various sources including the Data Protection Act and GDPR. Include any necessary information in your presentation.

## TDA Submission Template - Security Alignment

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/governance/tda-security-alignment>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/governance/tda-security-alignment.html.md.erb>
- **Last reviewed**: 2026-02-18
- **Review every**: 3 months
- **Owner channel**: #tda-and-solution-surgery

This guidance has been designed to help project teams submitting proposals to the Technical Design Authority (**TDA**) using the [TDA Submission Template](https://justiceuk.sharepoint.com/:p:/r/sites/TechnicalDesignAuthority219/_layouts/15/Doc.aspx?sourcedoc=%7B82C7FC30-FDB4-4679-AD4E-BD5EDCEFD1A1%7D&file=TDA_Submission_Template_2.0.pptx&action=edit&mobileredirect=true).

Teams are asked to supply details of how their proposal meets specified criteria in three areas - architecture, security and data.

This section contains information on each item listed in the "Security Alignment" section of the presentation, and provides guidance by attempting to answer three questions.

- **What** does the item mean in this context?
- **Why** does the item need to be addressed?
- **How** would a team go about meeting the item requirements?

**Note**: The current GOV.UK security standard is [GovS007](https://www.gov.uk/government/publications/government-functional-standard-govs-007-security).

### MOJ-SEC-01: Has a security assessment been conducted on this product?

**What?** – A security assessment determines the steps you need to take to make your service secure in accordance with any relevant policies and standards.

**Why?** – To meet the conditions for [point 6 of the Technology Code of Practice (**TCoP**)](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) your proposal should contain information on the results of any security assessments.

If you’re going through the spend control process you need to explain how you’re meeting [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure).

**How?** – Start by reviewing the “Assess your security and resources” section in [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure). Work through the numbered questions listed to help complete the assessment, including any relevant information in your proposal. Section 9 of the [GOV.UK service standard](https://www.gov.uk/service-manual/service-standard/point-9-create-a-secure-service) includes guidance on making a service secure and [Govassure](https://www.security.gov.uk/policy-and-guidance/govassure/) provides information on meeting government criteria for cybersecurity assessments.

### MOJ-SEC-02: Have any security risks been captured?

**What?** – Any security risks captured in the assessment should be recorded and investigated, with a view to developing a solution to prevent them.

**Why?** – To meet the conditions for [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) your proposal should contain information on detecting and dealing with any known security risks.

If you’re going through the [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) you need to explain how you’re meeting [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure).

**How?** – Review the “Assess your security and resources” section in [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) and apply the guidance on capturing and managing any security risks to your service. Section 9 of the [GOV.UK service standard](https://www.gov.uk/service-manual/service-standard) also includes instructions on managing risk and integrating security measures into your service. Ensure your proposal contains a full breakdown of any known security risks and the measures taken to manage them.

### MOJ-SEC-03: Does the product include the capability to detect, log and respond to security incidents?

**What?** – If the product is deployed in a public-facing environment, there should be measures in place to handle potential security incidents.

**Why?** – To meet the conditions for [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) your proposal should contain information on managing security incidents.

If you’re going through the [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) you need to explain how you’re meeting [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure).

**How?** – Review the “Using proportionate security for your technology” and “Use continuous improvement planning to manage and update security” sections in [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure), and ensure your proposal contains information demonstrating how your service will comply with any relevant requirements. Section 9 of the [GOV.UK service standard](https://www.gov.uk/service-manual/service-standard) also includes instructions on securing information and testing for vulnerabilities.

### MOJ-SEC-04: Can the product integrate into the Justice Digital Security Operations Centre?

**What?** – The Justice Digital Security Operations Centre (**SOC**) proactively monitors, detects, analyses and responds to cybersecurity threats and incidents in real time, ensuring the protection of digital assets and data.

> **ArcKit note**: the published page names the current point of contact for the Justice Digital Security Operations Centre. ArcKit leaves the name out: confirm the contact with the Security Operations Centre itself.

**Why?** – To meet the conditions for [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) your proposal should outline any plans for integration with the SOC.

If you’re going through the [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) you need to explain how you’re meeting [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure).

**How?** – Review the “Use continuous improvement planning to manage and update security” section in [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) to help with assurance guidelines on continuous improvement. Contact the SOC to ensure your security requirements are within scope for monitoring and include any relevant information in your proposal.

### MOJ-SEC-05: Is this product using safe cryptography? (e.g. Quantum safe)

**What?** – To mitigate any future threat from quantum computers, there is a requirement that all government services, systems, and products migrate to post-quantum cryptography (**PQC**) to ensure an adequate level of cybersecurity protection. The requirement is not immediate, but it does need to be considered in any cybersecurity spend forecasts.

**Why?** – To meet the conditions for [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) your proposal should contain information on building resilience against cybersecurity threats.

If you’re going through the [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) you need to explain how you’re meeting [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure).

**How?** – Consult the [PQC guidance page](https://www.ncsc.gov.uk/guidance/pqc-migration-timelines) at the National Cyber Security Centre (**NCSC**) and evaluate how the migration timeline might impact your service. Include any details on potential costs for migration activities in your proposal. Section 9 of the [GOV.UK Service Standard](https://www.gov.uk/service-manual/service-standard) also includes instructions on securing a service.

### MOJ-SEC-06: Is security in-built? (Secure by Design)

**What?** – [Secure by Design](https://www.security.gov.uk/policy-and-guidance/secure-by-design/) is a government framework used to ensure effective cybersecurity practices are built into any new or updated digital services and infrastructure.

**Why?** – To meet the conditions for [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) your proposal should confirm that any system or service components have been designed and implemented according to government best practice.

If you’re going through the [spend control process](https://www.gov.uk/service-manual/agile-delivery/spend-controls-check-if-you-need-approval-to-spend-money-on-a-service) you need to explain how you’re meeting [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure).

**How?** – Consult the “Network and infrastructure security” section of [TCoP point 6](https://www.gov.uk/guidance/the-technology-code-of-practice#make-things-secure) and the [Secure by Design](https://www.security.gov.uk/policy-and-guidance/secure-by-design/) site for information on incorporating appropriate cybersecurity solutions into your service. Include details on meeting [Secure by Design](https://www.security.gov.uk/policy-and-guidance/secure-by-design/) requirements in your proposal.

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
