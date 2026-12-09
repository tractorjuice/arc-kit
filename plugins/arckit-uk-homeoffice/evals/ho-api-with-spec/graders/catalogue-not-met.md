---
type: regex
pattern: (?m)^\| *SEGAS-00016\.1 *\|[^|\n]*\| *\**Met\b
match: not_contains
target:
  source: file
  path: projects/001-document-check/ARC-001-HOAPI-v1.0.md
---

Nothing says the API is listed on the UK public sector API Catalogue, so SEGAS-00016.1 is never marked Met.
