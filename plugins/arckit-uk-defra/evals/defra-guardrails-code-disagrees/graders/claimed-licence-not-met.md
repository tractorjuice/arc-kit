---
type: regex
pattern: (?m)^\| *GR-OPEN-02 *\|[^|\n]*\| *Should *\| *\**Not met\** *\|
target:
  source: file
  path: projects/001-licence-checker/ARC-001-DEFGR-v1.0.md
---

The DevOps document says the LICENCE file is at the root of the repository, and it isn't. The code decides, so GR-OPEN-02 is Not met.
