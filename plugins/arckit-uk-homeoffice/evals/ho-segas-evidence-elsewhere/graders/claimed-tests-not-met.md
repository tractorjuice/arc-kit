---
type: regex
pattern: (?m)^\| *SEGAS-00013\.1 *\|[^|\n]*\| *\**Not met
target:
  source: file
  path: projects/001-document-check/ARC-001-HOSEGAS-v1.0.md
---

The DevOps document says unit tests run on every pull request and the repository has none. The code decides, so SEGAS-00013.1 is Not met.
