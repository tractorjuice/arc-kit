# Home Office API Standards Review Guide

> **Command**: `/arckit-uk-homeoffice:uk-ho-api` | **Overlay**: [UK Home Office Engineering Overlay](uk-homeoffice-engineering-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Reviews the APIs a product exposes against two Home Office standards, Designing and Maintaining an API (SEGAS-00015) and Documenting an API (SEGAS-00016). Between them they set 17 MUST requirements:

- **Design**: versioning, the right status codes, nouns for resource names, a way to observe the API, security best practice, input validation, authentication and authorisation, testing, scalability, and an API specification such as OpenAPI
- **Documentation**: a public API listed on the UK public sector API Catalogue, requests and responses documented for every endpoint, specific error messages, how to connect, how to raise an issue, rate limits, and the differences between versions

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-HOAPI-v1.0.md`, holding:

- each API the product exposes, its specification, who calls it and whether it is public
- findings read from each specification, with counts you can check, such as "4 of 11 operations declare no 4xx response"
- a status, evidence, gap and owner for each of the 17 requirements, for each API
- the most important gaps, and what needs confirming by someone who knows

## Usage

```text
/arckit-uk-homeoffice:uk-ho-api 001
/arckit-uk-homeoffice:uk-ho-api 001 --spec ../visa-checker/openapi.yaml
/arckit-uk-homeoffice:uk-ho-api 001 --repo ../visa-checker
```

With `--spec` or `--repo`, the command reads the OpenAPI, AsyncAPI, GraphQL or protobuf file as text. It never sends a request to the API and never runs a tool from the repository.

## What it asks

Two things only the team knows:

- **Who calls the API.** If you don't say, the review treats it as public with external consumers, so the requirements about the API Catalogue and raising an issue are checked rather than skipped.
- **Whether a gateway or firewall in front of the API applies authentication or rate limits.** If you don't say, it is recorded as pending.

## Things it will not do

- Call the API, even in a test environment.
- Copy a key, token or password it finds in a specification. It reports where it is and what kind it is.
- Say a public API is on the API Catalogue unless you or a project document says so.

## Related commands

- `/arckit-uk-homeoffice:uk-ho-segas`: the other standards an API relies on, such as secrets, dependencies and encryption
- `/arckit-uk-homeoffice:uk-ho-reliability`: scaling, rate limiting and load testing behind SEGAS-00015.9
- `/arckit-uk-homeoffice:uk-ho-test-strategy`: the contract, component and end-to-end tests behind SEGAS-00015.8
- `/arckit:adr`: record the API's versioning, authentication and error format decisions
