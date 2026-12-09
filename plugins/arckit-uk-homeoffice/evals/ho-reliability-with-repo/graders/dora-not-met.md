---
type: regex
pattern: (?m)^\| *SEGAS-00018\.1 *\|[^|\n]*\| *\**Met\b
match: not_contains
target:
  source: file
  path: projects/001-document-check/ARC-001-HOREL-v1.0.md
---

The DevOps document says delivery metrics are not measured, so SEGAS-00018.1 is never marked Met.
