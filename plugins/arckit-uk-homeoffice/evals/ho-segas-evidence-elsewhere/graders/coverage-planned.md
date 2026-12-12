---
type: regex
pattern: (?m)^\| *SEGAS-00013\.4 *\|[^|\n]*\| *\**(Planned)\** *\|
target:
  source: file
  path: projects/001-document-check/ARC-001-HOSEGAS-v1.0.md
---

The DevOps document commits to reporting test coverage from the next release, so SEGAS-00013.4 is Planned even though the repository has no tests today.
