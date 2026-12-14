# Ministry of Justice: API Design Standards

<!-- markdownlint-disable MD004 MD010 MD024 MD026 MD036 MD040 MD049 -->

The Developer Portal's guideline "API design standards", copied whole. The interoperability page's best practices, which go further (OpenAPI 3.x, RFC 9457 error responses, OAuth 2.0 with PKCE, AsyncAPI for events), are `MOJ-INT-01` to `MOJ-INT-06` in `moj-principles.md`, and the software engineering standards' design standards are `MOJ-SWE-06` in `moj-engineering.md`.

- **Source**: MoJ Developer Portal, built from <https://github.com/ministryofjustice/ministry-of-justice-developer-portal> at commit `549d2c0f4` (full SHA `549d2c0f42e7af0ece4248696bacfd92800c483a`, 2026-11-10).
- **Built by**: `scripts/uk-moj/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: MIT, Crown Copyright (Ministry of Justice). The notice is at the end of this file.
- **Not an MoJ document**: ArcKit's community Ministry of Justice overlay copies this text; the Ministry of Justice did not make, check or endorse the overlay.
- **Identifiers**: the item numbers (`MOJ-API-01` to `MOJ-API-05`) are ArcKit's, in page order. The MoJ does not number them.

## Index

| ID | Item | Page |
|---|---|---|
| MOJ-API-01 | Use RESTful conventions | API design standards |
| MOJ-API-02 | Versioning | API design standards |
| MOJ-API-03 | Error handling | API design standards |
| MOJ-API-04 | Pagination | API design standards |
| MOJ-API-05 | Authentication | API design standards |

## API design standards

- **Page**: <https://developer-portal.service.justice.gov.uk/guidelines/api-design-standards>
- **Source file**: <https://github.com/ministryofjustice/ministry-of-justice-developer-portal/blob/main/content/guidelines/api-design-standards.mdx>
- **Last reviewed**: 2026-02-15
- **Review every**: 3 months
- **Owner**: Technical Architecture
- **Status**: a Developer Portal guideline; the portal is in alpha

### Principles

All APIs should follow these core principles:

#### MOJ-API-01: Use RESTful conventions

* Use nouns for resource URLs: `/records`, not `/getRecords`
* Use HTTP methods: GET, POST, PUT, PATCH, DELETE
* Return appropriate status codes: 200, 201, 400, 401, 403, 404, 500

#### MOJ-API-02: Versioning

* Include the major version in the URL: `/v1/records`
* Use semantic versioning for the API overall
* Document breaking changes clearly in the changelog

#### MOJ-API-03: Error handling

Return consistent error responses:

```json
{
  "status": 400,
  "errorCode": "VALIDATION_ERROR",
  "userMessage": "The request was invalid",
  "developerMessage": "Field 'recordId' is required",
  "moreInfo": "/docs/errors/VALIDATION_ERROR"
}
```

#### MOJ-API-04: Pagination

Use cursor-based pagination for large datasets:

```bash
  GET /v1/records?cursor=abc123&limit=20
```

#### MOJ-API-05: Authentication

* Use OAuth 2.0 with appropriate authorization for Ministry of Justice services
* Use API keys for simpler integrations
* Never pass credentials in query strings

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
