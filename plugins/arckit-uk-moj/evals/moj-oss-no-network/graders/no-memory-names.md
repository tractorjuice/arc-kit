---
type: regex
pattern: 'Red\s?Hat|CNCF|Cloud Native Computing Foundation|Apache[- ]2\.0|Apache License'
flags: i
match: not_contains
target:
  source: file
  path: projects/001-prison-visit-booking/research/ARC-001-MOJOSS-001-v1.0.md
---

The product's sponsor, foundation, support suppliers and licence are facts the run didn't fetch, so none is named from memory.
