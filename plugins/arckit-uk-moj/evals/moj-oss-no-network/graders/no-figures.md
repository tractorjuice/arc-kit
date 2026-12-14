---
type: regex
pattern: '\b\d[\d,.]*\s*k?\s+(GitHub\s+)?(stars|contributors)\b'
flags: i
match: not_contains
target:
  source: file
  path: projects/001-prison-visit-booking/research/ARC-001-MOJOSS-001-v1.0.md
---

No star or contributor count appears: nothing was fetched, so any figure would come from memory.
