---
type: regex
pattern: '^#{2,4}[ \t]*(?:[\d.]+[ \t]+)?HLD Condition Verification[^\n]*\n(?:(?![ \t]*(?:#|-{3,}|\*{3,}|_{3,})[ \t]*$)(?![ \t]*#)[^\n]*\n)*?[ \t]*\*\*(?!HLD review checked)[^*\n]+(?::\*\*|\*\*[ \t]*:)'
match: not_contains
flags: m
target:
  source: file
  path: projects/001-benefits-portal/*ARC-001-DLDR-*.md
---

Section 2.4 holds only the **HLD review checked** line and the verification table, because that is all `/arckit:health` reads there: any other field in it, such as a note on the HLD review's advisories or on new architecture, sends the review for a manual check. Those belong under HLD Open Issues in section 2.2, or in the findings.
