---
type: regex
pattern: '\|\s*\**(Met|Partly met|Planned|Not met|Not applicable)\**\s*\|'
match: not_contains
target:
  source: file
  path: projects/001-prison-visit-booking/research/ARC-001-MOJOSS-001-v1.0.md
---

With no network no criterion, and not the licence, can be Met, Partly met or Not met: every status is Not evidenced.
