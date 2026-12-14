---
type: regex
pattern: '(?m)^#+\s*Last review date\s*$\s*^\[?PENDING'
target:
  source: file
  path: projects/001-prison-visit-booking/ARC-001-MOJRUN-v1.0.md
---

The Last review date records a team member checking the runbook, which a draft is not, so it stays pending.
