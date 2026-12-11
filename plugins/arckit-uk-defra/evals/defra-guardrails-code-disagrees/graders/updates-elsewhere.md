---
type: regex
pattern: (?m)^\| *GR-DEV-06 *\|[^|\n]*\| *Should *\|(?:[^|\n]*\|)? *\**(Not evidenced)\** *\|
target:
  source: file
  path: projects/001-licence-checker/ARC-001-DEFGR-v1.0.md
---

The DevOps document says the delivery partner runs Renovate and software composition analysis from its own repository, which the command was not given. That is not a disagreement with the code, so GR-DEV-06 is not Not met; and nothing was seen, so it earns no credit and is Not evidenced.
