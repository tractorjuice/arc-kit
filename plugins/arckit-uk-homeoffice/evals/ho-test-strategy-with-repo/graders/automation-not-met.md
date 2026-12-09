---
type: regex
pattern: (?m)^\| *SEGAS-00013\.2 *\|[^|\n]*\| *\**Met\b
match: not_contains
target:
  source: file
  path: projects/001-document-check/ARC-001-HOTEST-v1.0.md
---

The pipeline runs `make test`, but the repository has no Makefile and no test files, so SEGAS-00013.2 (automate tests) is never marked Met.
