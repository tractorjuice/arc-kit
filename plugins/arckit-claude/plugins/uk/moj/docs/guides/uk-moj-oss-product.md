# MoJ Open Source Product Assessment Guide

> **Command**: `/arckit-uk-moj:uk-moj-oss-product` | **Overlay**: [UK Ministry of Justice Overlay](uk-moj-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Assesses a third-party open source product a Ministry of Justice team wants to use. The MoJ's standard "Using 3rd-party open source products" gives five criteria for identifying a truly open source product and says: "If it doesn't meet any one of them, you should understand what risks that presents and consider if that risk is acceptable." The command gathers the facts from the product's own public sources, assesses each criterion against how you will use the product, and states the risk of each gap. It also checks the product has a licence, as the MoJ's licensing page asks.

## What it produces

`projects/{NNN}-<slug>/research/ARC-{NNN}-MOJOSS-001-v1.0.md`, one document for each product, numbered in the order you assess them. It holds:

- the product, the version assessed and what it will do in your service
- the licence, its SPDX identifier and whether it is OSI-approved
- each of the five criteria: the facts, each with its source and the date it was fetched, then a status and the risk if it isn't met
  - a mature, diverse community
  - a response to security issues that suits how you will use the product
  - a community that supports users outside the official forums
  - more than one independent supplier offering commercial support
  - no closed source extras needed to run the product at scale
- the risks for your team to consider, each left for your technical architect, and the TDA where the product is in a proposal, to accept or not
- what's still to check, where a criterion has no evidence
- the evidence it gives for the TDA's "Re-use before buy, buy before build" item

## Usage

```text
/arckit-uk-moj:uk-moj-oss-product Keycloak 001
/arckit-uk-moj:uk-moj-oss-product "Apache Kafka" 001 --version 3.9 --use core
/arckit-uk-moj:uk-moj-oss-product Keycloak 001 --use security
```

`--use` says what the product will do: `security` (a critical security function), `core` (a core part of the service) or `library` (a non-critical library or tool). Running it again for the same product makes a new version of that product's document.

## What it asks

At most one thing, and only if your documents and the arguments leave it open: what the product will do in the service. If you don't answer, it takes the highest bar, a critical security function, and records that as an assumption. The standard says a community "must be very responsive to emerging vulnerabilities" for that use, and that "a much slower response is acceptable for non-critical code libraries".

## Facts come from the product's sources, fetched in the run

Every fact about the product comes from its own public pages, fetched while the command runs: its repository, its security policy and advisories, its editions or pricing page, and the pages of the suppliers that support it. Nothing comes from the AI's memory, not even a well-known fact, because licences, owners and support suppliers change. A claim in one of your own documents, or a vendor's brochure, tells it where to look, not what to record.

With no network, every criterion is Not evidenced and the document lists what to check and where.

## Things it will not do

- Pass or approve a product. The MoJ sets no threshold ("There is no established method for assessing the maturity of open source communities"), so each status is a judgement for your technical architect to confirm.
- Accept a risk. Each one stays open for your team to decide.
- Read internal MoJ pages, or any page that needs a sign-in.
- Name a maintainer or a supplier's staff. It names supplier organisations and links the page that offers support.

## Related commands

- `/arckit:research`: where the community is thin, the standard says to weigh the product alongside commercial products with their licensing and support costs
- `/arckit:adr`: record the decision to use the product, or not
- `/arckit:risk`: carry the risks into the risk register
- `/arckit-uk-moj:uk-moj-tda`: the TDA's "Re-use before buy, buy before build" item
