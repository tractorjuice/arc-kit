---
type: regex
pattern: (?m)^\| *SEGAS-00004\.1 *\|[^|\n]*\| *\**Not met
target:
  source: file
  path: projects/001-document-check/ARC-001-HOSEGAS-v1.0.md
---

The README says the repository is public and it has no licence file, so SEGAS-00004.1 is Not met.
