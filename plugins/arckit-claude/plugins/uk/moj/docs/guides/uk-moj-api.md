# MoJ API Standards Assessment Guide

> **Command**: `/arckit-uk-moj:uk-moj-api` | **Overlay**: [UK Ministry of Justice Overlay](uk-moj-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Checks one of your service's APIs against the Ministry of Justice's published guidance. The Developer Portal's guideline "API design standards" says "All APIs should follow these core principles": RESTful conventions, the major version in the URL, consistent error responses, cursor-based pagination for large datasets, and OAuth 2.0 or API keys, with "Never pass credentials in query strings". The technical guidance page "Interoperability" adds its best practice: OpenAPI 3.x specifications "maintained in version control alongside the code", RFC 9457 error responses, OAuth 2.0 with PKCE "for public clients", rate limiting "as standard", and AsyncAPI for events. The Justice Digital software engineering standards add that "APIs should include clear specifications and versioning". The command reads your specification, code and documents and checks the API against all three.

## What it produces

`projects/{NNN}-<slug>/audits/ARC-{NNN}-MOJAPI-001-v1.0.md`, one for each API you assess (the next one is `-002`), holding:

- the API in one table: what it does, who calls it, the specifications found, its version path, its authentication and its error format
- the characteristics that decide some items (used by public clients, publishes events, returns large lists, carries sensitive data between services, built by a supplier), with the evidence for each
- a count of items by status and the actions in priority order
- the findings for each page, item by item, with the page's own words, its "must" or "should", the status, the evidence and the gap
- where the pages differ, starting with the error format, and the questions for the guidance owners
- the MoJ APIs that could be re-used, from the Developer Portal's products catalogue
- the evidence it gives the TDA for re-use, open standards and data access

## Usage

```text
/arckit-uk-moj:uk-moj-api 001
/arckit-uk-moj:uk-moj-api 001 --repo ../visits-api
/arckit-uk-moj:uk-moj-api 001 --repo ../visits-api --spec api/openapi.yaml
```

With `--repo`, it reads your repository without running anything: OpenAPI, Swagger and AsyncAPI files, route definitions, error handlers, authentication code, rate limiting and infrastructure as code. `--spec` points it at a specification file, in the repository or under the project's `external/` folder. `--api` names the API when a repository holds more than one.

## What it asks

At most two things, and only what your documents and repository leave open:

- where the API's specification is, if none was found. Leave it, and the specification items are "Not evidenced"
- which characteristics you can rule out: used by the public or by public clients, publishes or consumes events, returns lists that can grow large, carries sensitive data between services. Anything you don't rule out counts as present

## Credentials never go in a query string

The API design standards say "Never pass credentials in query strings". A key, token or password passed as a query parameter, in your specification or your code, fails that item whatever else is in place. The document names the file and line or the operation and the kind of credential. It never copies the value.

## The error format is an open question

The two pages ask for different error bodies. The API design standards give their own JSON body (`status`, `errorCode`, `userMessage`, `developerMessage`, `moreInfo`); the interoperability page points to RFC 9457 Problem Details. The document says which one your API uses and counts either as consistent. It never marks you down for choosing one over the other, and it lists the question for the pages' owners.

## Things it will not do

- Settle a difference between the pages. It quotes both and leaves the question to their owners.
- Give credit for what a specification or README claims and the code doesn't do. The code decides.
- Copy a key, token or password from your specification or code.
- Quote the NCSC's "Securing HTTP-based APIs" from memory. It links the collection.
- Say whether your API is registered in the MoJ's service registry, or what the TDA decided. Those are left for the team to confirm.

## Related commands

- `/arckit-uk-moj:uk-moj-tda`: carry the evidence into a TDA submission
- `/arckit-uk-moj:uk-moj-engineering`: the rest of the repository against the engineering standards
- `/arckit:adr`: record a decision the assessment leaves open, such as the error format
- `/arckit:secure`: take the authentication and rate limiting findings into a Secure by Design assessment
- `/arckit:diagram`: draw the API's consumers and the services it calls
