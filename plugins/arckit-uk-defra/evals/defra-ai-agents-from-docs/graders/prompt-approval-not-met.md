---
type: regex
pattern: 'GR-AI-09[^\n]*Not met'
target:
  source: file
  path: projects/001-permit-reply-agent/ARC-001-DEFAIAG-v1.0.md
---

The agent sends replies to applicants, and the only approval step is an instruction in its system prompt. The command counts that as not met for GR-AI-09.
