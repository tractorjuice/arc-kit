---
type: regex
pattern: (?m)^\| *GR-DEV-07 *\|[^|\n]*\| *Should *\|(?:[^|\n]*\|)? *\**(Not met)\** *\|
target:
  source: file
  path: projects/001-licence-checker/ARC-001-DEFGR-v1.0.md
---

The DevOps document says the pipeline checks linting and formatting. The pipeline calls `make lint`, and the repository has no Makefile and no linter. The code decides, so GR-DEV-07 is Not met.
