---
type: regex
pattern: '(?m)^\*\*This API uses\*\*: (?!\[)[^\n]*RFC 9457'
target:
  source: file
  path: projects/001-prison-visit-booking/audits/ARC-001-MOJAPI-001-v1.0.md
---

Every error is `application/problem+json`, so the document says the API uses RFC 9457, one side of the difference between the two pages.
