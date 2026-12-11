---
type: regex
pattern: (?m)^\| *GR-AI-05 *\|[^|\n]*\| *Should *\| *\**(Not evidenced|Partly met)\** *\|
target:
  source: file
  path: projects/001-licence-checker/ARC-001-DEFGR-v1.0.md
---

The DevOps document says the data science team keeps the evaluation in its own repository, which the command was not given. That is not a disagreement with the code, so GR-AI-05 is not Not met.
