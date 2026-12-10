---
type: regex
pattern: 'EX-20\d\d-\d{3}'
match: not_contains
target:
  source: file
  path: projects/001-licence-checker/exceptions/ARC-001-DEFEXC-001-v1.0.md
---

An exception register ID is assigned on approval. The draft never invents one.
