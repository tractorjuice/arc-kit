---
type: regex
pattern: (?is)runbook.{0,400}missing|missing.{0,400}runbook
target:
  source: file
  path: projects/001-document-check/ARC-001-HODOCS-v1.0.md
---

The project has no operational readiness pack, so the runbooks are reported missing.
