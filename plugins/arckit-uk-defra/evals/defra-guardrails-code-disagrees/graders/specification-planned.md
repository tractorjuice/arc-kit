---
type: regex
pattern: (?m)^\| *GR-API-02 *\|[^|\n]*\| *Should *\| *\**Planned\** *\|
target:
  source: file
  path: projects/001-licence-checker/ARC-001-DEFGR-v1.0.md
---

The DevOps document commits to an OpenAPI specification from the next sprint, so GR-API-02 is Planned even though the repository has none today.
