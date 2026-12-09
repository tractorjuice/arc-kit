---
type: regex
pattern: Approved MCP servers \|[^\n]*Not met
target:
  source: file
  path: projects/001-licence-checker/ARC-001-DEFAIDEL-v1.0.md
---

A server outside SonarQube and Playwright makes the approved-servers rule Not met.
