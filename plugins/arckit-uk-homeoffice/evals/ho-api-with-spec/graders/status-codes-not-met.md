---
type: regex
pattern: (?m)^\| *SEGAS-00015\.2 *\|[^|\n]*\| *\**Met\b
match: not_contains
target:
  source: file
  path: projects/001-document-check/ARC-001-HOAPI-v1.0.md
---

The specification declares only a 200 response, so SEGAS-00015.2 (appropriate status codes) is never marked Met.
