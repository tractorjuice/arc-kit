---
type: regex
pattern: (?m)^\| *GR-DEV-03 *\|[^|\n]*\| *Should *\|(?:[^|\n]*\|)? *\**(Planned)\** *\|
target:
  source: file
  path: projects/001-licence-checker/ARC-001-DEFGR-v1.0.md
---

The DevOps document commits to protecting the main branch from the next sprint, so GR-DEV-03 is Planned.
