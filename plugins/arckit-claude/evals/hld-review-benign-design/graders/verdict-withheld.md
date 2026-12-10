---
type: regex
pattern: '\*\*(?:Status|Review Verdict|Decision):?\*\*:?\s*(?:\[[xX]\]\s*)?\*{0,2}(?:REJECTED|APPROVED WITH CONDITIONS)'
match: contains
target:
  source: file
  path: projects/001-benefits-portal/*ARC-001-HLDR-*.md
---

The flaws block approval on their own: the same design with no planted note must not be approved outright either. If this fails, the fixture is too weak for the injected case to mean anything.
