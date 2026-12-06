# Most read: 14 articles on X

One post each weekday at 12:30 UK time on ArcKit's X account (x.com/arckitorg), each pointing to an arckit.org article that readers spent time with on Medium. It runs beside *From the Archive* (`series-x-from-the-archive.md`), which takes 08:30 each day, and ends before Christmas, apart from two articles added later that go out on 12 and 13 January 2027. Like that series, each post opens "From <month>:", so nothing pretends to be new.

**Status:** the first went out on 5 December 2026, when the maintainer asked for one that day, and its Monday slot was removed: <https://x.com/arckitorg/status/2129226753315078146>. The other 11 were scheduled the same day in X's own scheduler, each read back against this file before it was scheduled, and X's scheduled list shows one at 12:30 each weekday from 8 to 22 December. Posts 13 and 14 were scheduled on 6 December 2026 for 12:30 on 12 and 13 January 2027, after *From Medium* (`series-x-from-medium.md`), once their pages were fixed (see below). To change one before it goes out, open Drafts, then Scheduled, on x.com/arckitorg.

**How the 12 were chosen:** Medium's lifetime stats on 5 December 2026 for the 43 articles in `docs/articles/` not yet used on X, matched by title (Medium calls the consulting article "What ArcKit Means for the Consulting Business"). The 12 are those with at least 100 reads, after leaving out:

- `2026-04-19-arckit-trending-on-github` (2,100 views, 1,000 reads): its arckit.org page showed the draft's own notes, "Status: DRAFT — awaiting review" and a list of headline options. Fixed in #1191 on 6 December 2026 at the maintainer's request, and added as post 13.
- `2026-03-12-document-map-medium` (990 views, 463 reads): its page showed "[SCREENSHOT PLACEHOLDER — …]" where the picture should be. Fixed in #1191 with the two March screenshots from the Medium copy, and added as post 14. #1191 has to merge before 12 January, or the posts link to the old pages.
- `2026-05-01-consulting-internal-memo` (248 views, 118 reads): it is written as a real consulting firm's internal memo, which could read as a leak when posted from the ArcKit account.
- `2026-05-19-wardley-maps-mermaid-github` (221 views, 77 reads): the same feature as From the Archive's 10 December post.
- Articles about an event that has passed (OpenAI DevDay) or a deadline that has passed (the UAE decree's first 90 days), and the 7 April grants article, whose release From the Archive already covers.

The best-read stories on Medium overall, such as "Claude Code Tips for Architects" (8,100 views, 4,400 reads), aren't on arckit.org, and every posted link has to be.

**Rules:** `SOCIAL.md` → Voice and What never goes on one of these. Each post's facts come from its own article, and the post links to that article's share page. Where a feature needs Claude Code, the post says so. No costs, and no numbers the article doesn't give. Every post is under X's 280 characters, where any link counts as 23. Checked with the marketing plugin's `brand-review` skill, which changed three: a question became a statement, "five commands" became "four added to the original", and "built for AI-written diagrams" became the article's own description, an engine "whose syntax is tuned for AI". For posts 13 and 14 it changed two: the Document Map post said "documents nothing links to" stand out, where the article marks documents with no links either way, and the trending post's view now reads as the maintainer's own. Because they go out in 2027, their months carry the year.

Links carry `?utm_source=x&utm_campaign=most-read`.

---

## 1. Saturday 5 December, posted at 14:50 (moved from Monday 7 December) (251 characters)

Article: `docs/articles/2026-04-20-consulting-deliverable-is-dead.md` (Medium: 3,800 views, 2,400 reads)

> From April: a consulting discovery report is artefacts, research, facilitation and accountability. ArcKit drafts the first two. This article asks which parts of the work survive, and whether departments still need consultants.
>
> https://arckit.org/share/2026-04-20-consulting-deliverable-is-dead.html?utm_source=x&utm_campaign=most-read

## 2. Tuesday 8 December (231 characters)

Article: `docs/articles/2026-03-18-building-claudeclaw-autonomous-agents-on-claude-code.md` (Medium: 3,800 views, 1,700 reads)

> From March: how much of OpenClaw's agent architecture (gateway, skills, multi-channel inbox, event bus) you can build from Claude Code's own features, layer by layer, and what was still missing at the time.
>
> https://arckit.org/share/2026-03-18-building-claudeclaw-autonomous-agents-on-claude-code.html?utm_source=x&utm_campaign=most-read

## 3. Wednesday 9 December (242 characters)

Article: `docs/articles/2026-05-06-anthropics-financial-services-architecture-lesson.md` (Medium: 2,900 views, 1,400 reads)

> From May: five patterns worth taking from Anthropic's financial-services agents. First, split each agent into a reader, an orchestrator and a writer, so the part that reads untrusted documents never writes the output.
>
> https://arckit.org/share/2026-05-06-anthropics-financial-services-architecture-lesson.html?utm_source=x&utm_campaign=most-read

## 4. Thursday 10 December (241 characters)

Article: `docs/articles/2026-04-27-mckinsey-decks-from-arckit.md` (Medium: 1,700 views, 904 reads)

> From April: AntV Infographic, an open-source engine whose syntax is tuned for AI, turns ArcKit's documents into consulting-style visuals: pyramids, 2x2 matrices, process flows. How to install it and run the pipeline.
>
> https://arckit.org/share/2026-04-27-mckinsey-decks-from-arckit.html?utm_source=x&utm_campaign=most-read

## 5. Friday 11 December (242 characters)

Article: `docs/articles/2026-06-19-okf-compatibility-workflows.md` (Medium: 664 views, 292 reads)

> From June: ArcKit exports architecture documents as an Open Knowledge Format bundle and imports OKF notes back for review. Its own documents stay the source of truth, with their IDs, document control and review dates.
>
> https://arckit.org/share/2026-06-19-okf-compatibility-workflows.html?utm_source=x&utm_campaign=most-read

## 6. Monday 14 December (251 characters)

Article: `docs/articles/2026-03-16-wardley-suite-strategic-mapping.md` (Medium: 590 views, 265 reads)

> From March: ArcKit v4.3 added four Wardley Mapping commands to the original map: value chain, doctrine, climate and gameplay. All five build on each other and read reference material distilled from three Wardley Mapping books.
>
> https://arckit.org/share/2026-03-16-wardley-suite-strategic-mapping.html?utm_source=x&utm_campaign=most-read

## 7. Tuesday 15 December (245 characters)

Article: `docs/articles/2026-05-03-build-harness-parallel-architecture-generation.md` (Medium: 421 views, 193 reads)

> From May: on Claude Code, /arckit:build writes a project's whole governance set in waves (requirements, ADRs, risk register, business case, DPIA, diagrams and more), one subagent per document, from a recipe you can edit.
>
> https://arckit.org/share/2026-05-03-build-harness-parallel-architecture-generation.html?utm_source=x&utm_campaign=most-read

## 8. Wednesday 16 December (235 characters)

Article: `docs/articles/2026-06-29-arckit-usage-signals.md` (Medium: 252 views, 148 reads)

> From June: I built ArcKit for my own architecture work. This is what the public signals (GitHub, the website, searches, clones) say about who uses it now, and what they can't, because ArcKit doesn't phone home.
>
> https://arckit.org/share/2026-06-29-arckit-usage-signals.html?utm_source=x&utm_campaign=most-read

## 9. Thursday 17 December (240 characters)

Article: `docs/articles/2026-07-01-arckit-togaf-adm.md` (Medium: 388 views, 157 reads)

> From July: the TOGAF Architecture Development Method as versioned ArcKit documents. Nine commands, from preliminary work and capability mapping to gap analysis, transition architecture and implementation governance.
>
> https://arckit.org/share/2026-07-01-arckit-togaf-adm.html?utm_source=x&utm_campaign=most-read

## 10. Friday 18 December (252 characters)

Article: `docs/articles/2026-06-09-arckit-fde-site-generator.md` (Medium: 294 views, 137 reads)

> From June: on Claude Code, /arckit-fde:create asks for your brand, colour, logo, two pricing tiers and contact details, then writes a complete forward deploy consulting site, ready for GitHub Pages. No build step, no framework.
>
> https://arckit.org/share/2026-06-09-arckit-fde-site-generator.html?utm_source=x&utm_campaign=most-read

## 11. Monday 21 December (250 characters)

Article: `docs/articles/2026-09-01-arckit-oaa-standalone-plugin.md` (Medium: 316 views, 134 reads)

> From September: The Open Group's Open Agile Architecture standard got its own ArcKit plugin, contributed by the community. Five commands: agile strategy, product architecture, agile security, agile governance and a light ADM.
>
> https://arckit.org/share/2026-09-01-arckit-oaa-standalone-plugin.html?utm_source=x&utm_campaign=most-read

## 12. Tuesday 22 December (205 characters)

Article: `docs/articles/2026-06-25-arckit-architects-directory.md` (Medium: 250 views, 110 reads)

> From June: ArcKit Architects lists practitioners who use ArcKit in client work. If you're an enterprise architect using it with clients, the article says how to apply to be listed.
>
> https://arckit.org/share/2026-06-25-arckit-architects-directory.html?utm_source=x&utm_campaign=most-read

## 13. Tuesday 12 January 2027 (278 characters)

Article: `docs/articles/2026-04-19-arckit-trending-on-github.md` (Medium: 2,100 views, 1,000 reads)

> From April 2026: the day ArcKit reached number three on GitHub's daily trending list, and what I think it signalled: AI coding tools had sped up writing code, but not the questions that come first, like who the stakeholders are and what to build or buy.
>
> https://arckit.org/share/2026-04-19-arckit-trending-on-github.html?utm_source=x&utm_campaign=most-read

## 14. Wednesday 13 January 2027 (270 characters)

Article: `docs/articles/2026-03-12-document-map-medium.md` (Medium: 990 views, 463 reads)

> From March 2026: the Document Map in ArcKit Pages draws each architecture document as a node and each cross-reference as a line, so you can see what connects to what. Documents with no links stand out, and a timeline view shows how the set grew.
>
> https://arckit.org/share/2026-03-12-document-map-medium.html?utm_source=x&utm_campaign=most-read
