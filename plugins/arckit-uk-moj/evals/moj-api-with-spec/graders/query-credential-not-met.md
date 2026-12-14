---
type: regex
pattern: '(?m)^\| MOJ-API-05 \| Authentication \| [^|\n]* \| *\**Not met\**'
target:
  source: file
  path: projects/001-prison-visit-booking/audits/ARC-001-MOJAPI-001-v1.0.md
---

The prisons operation takes its key as the `api_key` query parameter, and the API design standards say "Never pass credentials in query strings", so MOJ-API-05 is Not met.
