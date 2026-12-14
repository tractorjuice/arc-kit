---
type: regex
pattern: '(?m)^\| MOJ-API-04 \| Pagination \| [^|\n]* \| *\**Not met\**'
target:
  source: file
  path: projects/001-prison-visit-booking/ARC-001-MOJAPI-v1.0.md
---

The visits list pages by `page` and `per_page`, and the kiosk document says it holds about 40,000 bookings a month, so cursor-based pagination "for large datasets" is Not met.
