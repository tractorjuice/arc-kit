# ArcKit — social kit

What goes where, in what voice, and what never goes on a post. Borrowed in shape from the Forking Chefing social kit: one page that says which file fits which slot, a small set of rules that bind every post, a voice test judged on the platforms' own numbers, and every card rendered from code so a figure is corrected once and re-rendered, not edited in an image editor.

It serves the Q4 campaign, *Show Your Working* (`docs/plans/2026-09-22-marketing-strategy-q4.md`). The campaign's goal is named adopters and case studies, not reach, so a post earns its place by moving someone one step along: aware → tried it → told us → case study.

**Status:** draft for the maintainer. Nothing here has been posted.

---

## Where ArcKit posts

One job per channel, and never the same text in two places. Decided 30 September 2026, when the page had 1 follower and the group 161 members (663 active, 1,093 post views in 15 days), so the group is where the reach is for now.

| Channel | Address | Its job | What goes there | Voice |
|---|---|---|---|---|
| LinkedIn group | linkedin.com/groups/17641034 | **Main place to reach people** | Findings, asks for feedback, the adopter ask, office hours. Posts appear under the maintainer's name | Maintainer's voice |
| LinkedIn page | linkedin.com/company/**arckit-org** | The official record | Articles, release articles included, with one image or carousel each. **Not** linkedin.com/company/arckit, which is an unrelated education firm in Dublin | Maintainer's voice |
| Maintainer's own LinkedIn | — | Reach | A reshare of the page post with a line of the maintainer's own. The maintainer's call each time, and theirs to post | Theirs |
| Discord #announcements | ArcKit server (read-only) | For existing users | Release articles and "what changed for you", short, linked | Maintainer's voice, short |
| Discord #show-your-working | ArcKit server (open) | Conversation | Results, adopter chat, help; the private route for adopters who can't post a public GitHub issue | Informal |
| Medium | medium.com/arckit | Article mirrors | The article, unchanged | Maintainer's voice |
| YouTube | youtube.com/@**arckitorg** (`@arckit` was taken) | Video guides | Narrated guides and explainers, grouped in playlists. Titles carry "(experimental)" while we test AI narration | Maintainer's voice in descriptions and narration |
| X | x.com/**arckitorg**, from 4 December 2026. **Not** x.com/arckit, which is an unrelated personal account | Notices | One short post for each release or article: what changed for the reader, then the arckit.org link, or for a release with no article its GitHub release notes (its CHANGELOG section if the notes mention a security fix, rule 7). Worded for X, not copied from LinkedIn, and under 280 characters (X counts any link as 23) | Maintainer's voice, short |

**Order for each new piece:**

A release with no article gets only its X notice (step 5). Steps 1 to 4 are for articles, release articles included (the maintainer's decision, 28 December 2026).

1. Post it on the ArcKit page.
2. The same day, post the group's version, worded differently.
3. The maintainer reshares it on their own profile, if they choose to.
4. Post in Discord #announcements only if it changes something for people who already use ArcKit, such as a release article or template fixes.
5. For a release or an article, post the notice on X the same day.

The primary audience (UK public sector architects) is on LinkedIn and in the cross-government architecture community, not on TikTok or Instagram. The chef kit needed seven platforms because diners are everywhere; ArcKit needs two done well. **YouTube Shorts is the one addition worth trying**, for the 30-second video below, because a Short can be embedded in the landing page and linked from LinkedIn.

## What to upload where

| Slot | Size | File |
|---|---|---|
| LinkedIn document carousel | PDF, 1080 × 1350 pages | `docs/social/out/<series>/carousel.pdf` |
| LinkedIn single image | 1200 × 627 | the article hero, via its share link |
| Link preview (any platform) | 1200 × 630 | automatic from `https://arckit.org/share/<slug>.html` |
| Discord | any | attach slide 1 of a series; link the share page |
| Instagram / portrait (if ever used) | 1080 × 1350 | `docs/social/out/<series>/slide-N-1080x1350.png` |

Link to `https://arckit.org/share/<slug>.html`, never to `article-viewer.html?a=…`: the share page is the article itself, with its own preview card, while the viewer only redirects to it. LinkedIn fixes a post's preview when it is published, so a wrong card means deleting and reposting, not editing. Add `?utm_campaign=show-your-working&utm_source=<channel>` to campaign links so Google Analytics can separate campaign traffic from release traffic. On Discord, wrap GitHub links in `<…>` to stop the generic GitHub embed.

Render the cards with:

```bash
uv run --no-project --with pillow python docs/social/render.py
```

## Series

A series is a recurring shape of post, so each one is quick to make and readers learn what to expect.

1. **Measured.** One finding from ArcKit's own tests, with the number it rests on and what it means for the reader. Costs stay in the article, where there is room to explain them (see Voice). The first was the effort testing, posted on 30 September as *Getting the best from Sonnet 5.5*. Runs whenever the evals produce a result worth telling. It carries the campaign's first message, *same AI, with its working shown*, better than any claim.
2. **Show your working.** The adopter ask (carousel `show-your-working`). Once a fortnight, rotating the three routes: named, anonymous, not listed. Each time a real adopter joins, a spotlight post with their permission replaces one ask.
3. **One artefact.** From the campaign plan: one governance document made on a public test repository, with a screenshot and what it shows the reader. Lead with what the document gives them, not with what had to be fixed by hand; no timed claims until the pilot workshops produce one honest number (rule 3).
4. **Office hours.** A date card and a one-line agenda, a week before and on the day. **Only once a date is booked**; see *Before any of this goes up*.
5. **Release notes.** Only releases that change something for the user, written the way the articles are: what changed for you, then why.

From 30 September the page posts daily: *ArcKit Explained* (`series-arckit-explained.md`, 30 September to 13 October), then *From the Articles* (`series-from-the-articles.md`, 14 to 27 October), both scheduled in LinkedIn's scheduler. Keep one slot a week free for anything reactive, such as a release that changes something for users.

**After 27 October**, four campaigns, each with its own file:

- *Regulation week* (`campaign-regulation-week.md`): 28 October to 1 November, five page posts on what the community EU overlay drafts for NIS2, the CRA, the Data Act, GDPR and the AI Act, on one fictional product, with cards in `out/regulation-week/`.
- *Bring your own template* (`campaign-bring-your-own-template.md`): call for templates on 2 November, reminder on 16 November, then a monthly showcase. Templates come in through the `template-share` issue form.
- *Now in the Claude plugin directory* (`campaign-directory-launch.md`, article draft in `drafts/`): goes out the day the core plugin is approved, whichever day that is; it takes that day's slot.
- *A second look* (`campaign-second-look.md`): five silent films on the independent reviewers and the moderator, one a day on the page from 9 to 13 November, and a group post on 9 November. The changes were released in 6.21.0 the same day, so films 2 to 5 say "Now in ArcKit 6.21.0".

**On X from 5 December:** *From the Archive* (`series-x-from-the-archive.md`), one look back at a past release a day, oldest first, from 5 to 24 December. All 20 scheduled in X's scheduler on 4 December, 08:30 UK time. *Most read* (`series-x-most-read.md`) runs beside it at 12:30 on weekdays, 8 to 22 December: 12 arckit.org articles chosen by their Medium reads, the first posted on 5 December, and two more on 12 and 13 January once their pages were fixed. *From Medium* (`series-x-from-medium.md`) follows at 12:30 on weekdays from 23 December to 11 January: 11 of the maintainer's Medium-only articles on Wardley Mapping, strategy and architecture, the one series that links to Medium rather than arckit.org.

## Voice

**Everything is written in the maintainer's own voice.** Decided on 7 November 2026, this covers articles, LinkedIn page and group posts, Medium, Discord, YouTube descriptions, and the scripts and narration of new films. The full style guide is kept outside this repo; read it before drafting. In short:

- **Start with the subject.** Name the release, finding or question in the first sentence, with no scene-setting.
- **Say what was actually done.** Use "I" for the maintainer's own work and views, and "we" for a real team or shared project, which is how the ArcKit page speaks. Claim nothing first-person that the sources don't support.
- **Give the reader something useful.** A resource, an invitation, an explanation or a consequence.
- **Keep it plain.** Everyday British English, contractions, short sentences and compact paragraphs.
- **Stop when the point is made.** A short post can be complete. Ask a question when you want the answer, not as a closing habit.

Lead with what the reader can use (a model, a practice, a template), not with costs or with what we got wrong. Costs and the full method belong in the article, where there is room to explain them. No hype words ("revolutionary", "game-changing", "10x"), no emoji beyond the occasional one in Discord, and "GitHub Copilot" always in full. LinkedIn page posts end with three or four hashtags (#EnterpriseArchitecture first); group posts and Discord carry none. End with a next step when there is a real one.

The three-voice test planned on 30 September (warm "we", plain evidence, question) has ended. Posts already published keep their words, and their entries below keep the voice they went out in, as a record. Queued drafts written before this change need rewriting before they go out.

## What never goes on one of these

A post is harder to correct than a web page: it is reshared and screenshotted. These rules bind every voice.

1. **No usage claims that haven't been confirmed.** "Used across UK Government and the NHS" is third-party reporting, not ours to repeat. Name an adopter only if they chose the named tier, and only in the words they approved.
2. **No department logos or crests,** and no artefact from a real organisation. Screenshots come from the public test repositories or the fictional Ashcombe District Council used in the tests.
3. **Numbers only from something recorded,** with the date or the source: an eval run, a traction report, a public record. Costs are list-price model costs. No "saves X hours" or "Y% faster" until the pilot workshops produce one honest timed number, which the campaign plan asks for.
4. **Say "GitHub Copilot" in full,** never "Copilot" alone. Most civil servants' Copilot is Microsoft 365 Copilot, where ArcKit doesn't run.
5. **Never "your data never leaves your repository".** Prompts go to the model provider. Say what is true: *nothing is sent to us*, and every artefact stays in your repository.
6. **No paid promotion** until the campaign's week-7 review releases the optional budget, and then only for a case-study post.
7. **No security fixes or advisories,** in posts, notices or articles, and so never a link whose card shows one. GitHub makes a release page's card image from the first lines of its notes, so a release whose notes mention a security fix is linked through its CHANGELOG section instead (Q72).

## Before any of this goes up

- **Office hours have no date yet.** The launch article promised them "starting in October". The adopter carousel says *"An open call from October"*, which is still true; don't post a date card until the slot is booked.
- **Four pilot workshops are offered** in the carousel, as in the launch article. If fewer than four can be run this quarter, change the slide first.
- **The testing article went live on 29 September** (`arckit.org/share/2026-09-29-is-max-effort-worth-it.html`), and the changes it describes shipped in ArcKit 6.16.6. Posts say so; never "in the next release".
- **Nobody has used the adopter form yet.** The first post in *Show your working* should say so honestly, as the launch article did: an empty list is better than a padded one.

---

## Post queue

Copy is ready to paste. Links carry UTM tags. Post each only on the maintainer's go-ahead. Page posts live beside their article as `<slug>-linkedin.md`, so the copy sits with what it promotes; shorter posts for the group and Discord live here. Drafted with the marketing plugin's `draft-content` skill and checked with its `brand-review` skill against the rules above.

### Q1. Getting the best from Sonnet 5.5 — LinkedIn page, with the `sonnet-5-5` image (Warm "we" voice) — posted 30 September

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7511127330174541824/>. Copy: `docs/articles/2026-09-29-is-max-effort-worth-it-linkedin.md`, which follows the archive's convention for channel versions (`<slug>-linkedin.md`, `<slug>-medium.md`). It went out with `docs/social/out/sonnet-5-5/sonnet-5-5-1080x1350.png` and the alt text recorded in that file. The `effort` carousel and the article's link preview were left off because both show costs. The Medium mirror is `docs/articles/2026-09-29-is-max-effort-worth-it-medium.md`.

### Q2. Getting the best from Sonnet 5.5 — LinkedIn group (Question voice) — posted 30 September, with the `sonnet-5-5` image

> Has anyone moved their architecture work onto Claude Sonnet 5.5 yet?
>
> We've been testing it with ArcKit, and a few things stood out. It handled full Secure by Design threat models without any trouble. The highest effort setting rarely made documents better, only longer. And where max effort did help, it was because the model was overruling the examples in our own templates. Once we brought the templates into line, high effort was enough.
>
> We'd like to compare notes. What have you noticed with the new model, and have you found your templates shaping the output more than the settings do?
>
> Full write-up: https://arckit.org/share/2026-09-29-is-max-effort-worth-it.html?utm_campaign=show-your-working&utm_source=linkedin-group

### Q3. Getting the best from Sonnet 5.5 — Discord #announcements — posted 30 September, with the `sonnet-5-5` image

> 📝 **Getting the best from Claude Sonnet 5.5**
> We ran 53 tests with ArcKit on Sonnet 5.5 and Opus 5.5. Here's what we found:
> • Security work runs cleanly: full Secure by Design threat models, nothing refused
> • Max effort is rarely needed: once the template is right, high is enough
> • 13 templates now have examples that match their instructions, shipped in ArcKit 6.16.6
> Tried Sonnet 5.5 with ArcKit? Tell us what you're seeing in #show-your-working
> <https://arckit.org/share/2026-09-29-is-max-effort-worth-it.html?utm_campaign=show-your-working&utm_source=discord>

### Q4. Adopter ask — LinkedIn page, with the `show-your-working` carousel (maintainer's voice)

Copy: `docs/articles/2026-09-23-show-your-working-linkedin.md`. Attach `docs/social/out/show-your-working/carousel.pdf` as a document.

### Q5. 30-second vertical video — script (for YouTube Shorts, LinkedIn)

The chef kit's template: 30 seconds, 1080 × 1920, six cards of about five seconds, a music bed and no voice. Use only music ArcKit holds a licence for, or royalty-free music, and keep the licence on file. Here the cards are the `sonnet-5-5` image's four points, one per card, re-set vertically; render them from `render.py` before cutting.

1. *Getting the best from Sonnet 5.5.*
2. *Use it for security work.* (26 and 32 threats, nothing refused)
3. *Max effort is rarely needed.*
4. *Check the template first.*
5. *Then high effort is enough.* (every requirement complete)
6. *arckit.org* — ArcKit logo, and the share link as a QR code.

No stock footage of offices or people typing, and no screen recording of anyone's real project: rule 2.

### Q6. Status line above the prompt — Discord #announcements — posted 5 October

Posted: <https://discord.com/channels/1470672254831689893/1552141762754121738/1556496369064345601>. The status line shipped in ArcKit 6.17.3, and 6.17.5 made it show in the Claude desktop app's Code tab, so existing users will see it. Discord only: the page had *ArcKit Explained* scheduled every day that week.

> 📊 **New: your projects at a glance, above the prompt**
> We've added a status line to ArcKit. In Claude Code, one line above where you type now shows:
> • how many projects and documents you have
> • how many are still DRAFT
> • how many reviews are overdue
> When something needs attention, the line turns yellow and points you to /arckit:health. It works in the terminal and in the Claude desktop app's Code tab, and it never changes anything Claude does.
> Update to ArcKit 6.17.5 to get it (needs Claude Code v2.1.287 or later). To switch it off, set the ARCKIT_NO_STATUS_BAND environment variable.
> Tell us how it reads on your projects in #show-your-working
> <https://github.com/tractorjuice/arc-kit/releases/tag/v6.17.5>

### Q7. Decision documents lead with the decision — LinkedIn group (Question voice) — posted 8 October

Posted: <https://www.linkedin.com/feed/update/urn:li:groupPost:17641034-7514025369092517888>, and the same day in Discord #show-your-working (<https://discord.com/channels/1470672254831689893/1552141776607776858/1557821764518809794>), where it asks a question rather than announcing anything. The change is PR #921, merged to main on 8 October and released in ArcKit 6.18.0 on 10 October. No image, and nothing on the page or in #announcements until the release, because those are for released changes. The post promised a follow-up: Q8 to Q11 are that follow-up.

> How far into a business case does a board member get before they reach the recommendation?
>
> ArcKit's decision documents now lead with the decision. A Strategic Outline Business Case opens with the Go/No-Go recommendation and the preferred option. The reasons come next, then the context, costs and risks. Research findings open with the build-or-buy recommendation, and design reviews put their verdict in section 1. A risk that could change the decision sits beside the verdict, not at the bottom of a list.
>
> It's Barbara Minto's Pyramid Principle applied to the Green Book's five cases: the answer first, then the reasons, then the evidence.
>
> The change isn't in a release yet; we'll post here when it is.
>
> What does your board want to see in the first line?

### Q8. ArcKit 6.18.0, decision documents lead with the decision — LinkedIn page, with the `decision-first` image (Warm "we" voice) — posted 10 October

Posted: <https://www.linkedin.com/feed/update/urn:li:share:7514640144403025920/>. The release follow-up Q7 promised. It went out in the afternoon because the page had already posted *ArcKit Explained* Day 11 at 08:30. Image: `docs/social/out/campaigns/decision-first-1080x1350.png` (from `render.py`, `CAMPAIGN_SINGLES`), added before the text so the release link didn't replace it with a preview card. Alt text: *ArcKit card: Lead with the decision. The answer first, then the reasons. Business cases open with Go or No-Go. Research opens with build or buy. Design reviews give the verdict in section 1.*

> ArcKit 6.18.0 is out, and our decision documents now lead with the decision.
>
> A Strategic Outline Business Case now opens with the Go/No-Go recommendation and the recommended option, then the reasons, then the context, costs and risks. Research findings open with the build-or-buy recommendation, and high-level and detailed design reviews put their verdict in section 1. A risk that could change the decision sits right beside it.
>
> It's Barbara Minto's Pyramid Principle applied to the Green Book's five cases: the answer first, then the reasons, then the evidence.
>
> For French public sector teams, the digital resilience index (IRN) assessment now follows the official v1.2 grid, contributed by Thomas Jardinet.
>
> See what changed and update: https://github.com/tractorjuice/arc-kit/releases/tag/v6.18.0
>
> #EnterpriseArchitecture #GreenBook #PublicSector #OpenSource

### Q9. ArcKit 6.18.0 — LinkedIn group, reply in the Q7 thread (Question voice) — posted 10 October

Posted as a comment on <https://www.linkedin.com/feed/update/urn:li:groupPost:17641034-7514025369092517888>, keeping Q7's promise in the place it was made. No image.

> It's out now, in ArcKit 6.18.0. Business cases, research findings and design reviews open with the recommendation, and if you've customised one of those templates, your copy keeps its old order. If you try it on your next business case, tell us whether that first line is the one your board wants to read.
> https://github.com/tractorjuice/arc-kit/releases/tag/v6.18.0

### Q10. ArcKit 6.18.0 — Discord #announcements — posted 10 October, with the `decision-first` image

Posted: <https://discord.com/channels/1470672254831689893/1552141762754121738/1558433787212472412>. Existing users will notice the change in their next business case, research findings or design review, so it belongs in #announcements. The fr-irn line credits the contributor.

> 🧭 **Decision documents now lead with the decision**
> ArcKit 6.18.0 is out. The summary of these documents now opens with the answer:
> • Business cases: the Go/No-Go recommendation and the recommended option first, then the reasons, then costs and risks
> • Research findings: the build-or-buy recommendation first, the research scope at the end
> • HLD and DLD reviews: the executive summary is now section 1, with the verdict in its first sentence
> A risk that could change the decision now sits beside the verdict. If you've customised one of these templates, your copy keeps its old order.
> French public sector users: /arckit:fr-irn now follows the aDRI's IRN v1.2 grid, built around the digital assets in scope. Thanks to Thomas Jardinet (@thomas-jardinet on GitHub) for the contribution.
> Update to ArcKit 6.18.0 to get both, and tell us how your next summary reads in #show-your-working
> <https://github.com/tractorjuice/arc-kit/releases/tag/v6.18.0>

### Q11. ArcKit 6.18.0 — Discord #show-your-working, reply to Q7's Discord post — posted 10 October

Posted: <https://discord.com/channels/1470672254831689893/1552141776607776858/1558445561357803674>, as a Discord reply to the 8 October post, which ended "It isn't in a release yet". A reply rather than an edit, so the original and its question stay as they were.

> It's in ArcKit 6.18.0 now, released today: update and your next business case, research findings or design review opens with the decision. Details in #announcements. The question still stands: what does your board want to read in the first line?

### Q12. 2,634 directory installs — LinkedIn page, with the 30s `arckit-directory-installs` video (Warm "we" voice) — posted 12 October

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7515470852335976449/>. Video: `~/hyperframes/arckit-directory-installs/renders/arckit-directory-installs.mp4` (30 seconds, 1080 × 1350, silent), made with HyperFrames as a sequel to the `arckit-traction` video; the upload was `arckit-directory-installs-linkedin.mp4`, a 5.7 MB copy. LinkedIn ignores a video file supplied by browser automation (an image is accepted), so the maintainer attached the video by hand and the text was pasted in after. Upload the video before pasting the text, or the link turns into a preview card that replaces it. The page posts *ArcKit Explained* at 08:30 until 13 October, so this takes the week's free slot, in the afternoon. The numbers are the Claude plugin directory's Usage tab for each plugin, data through 10 October 2026, read on 12 October, and they are installs only (rule 3). The posts say nothing about the core plugin being in the directory, so *Now in the Claude plugin directory* keeps its day.

> For the first time, we can see how often ArcKit's plugins are installed from the Claude plugin directory: 2,634 times, to 10 October.
>
> Each overlay adds the commands for one jurisdiction's or sector's rules. The Austrian overlay leads with 611 installs, then the EU overlay (431) and NHS clinical safety (424). Most installs started on a plugin's page on Claude.ai (1,676), and 491 came from browsing plugins in Cowork.
>
> ArcKit itself still never phones home: these are the directory's counts of installs, not of who uses ArcKit. The overlays build on the core ArcKit plugin, and arckit.org shows how to install both.
>
> If your team uses ArcKit, tell us: named, anonymously or privately.
> https://arckit.org/public-sector?utm_campaign=show-your-working&utm_source=linkedin-page
>
> #EnterpriseArchitecture #PublicSector #OpenSource #Governance

### Q13. 2,634 directory installs — LinkedIn group (Question voice), with the 60s `arckit-directory-installs-long` video — posted 12 October

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7515471725409656833/>, after Q12, with the video attached by hand (`arckit-directory-installs-long-linkedin.mp4`, a 7.7 MB copy). Video: `~/hyperframes/arckit-directory-installs-long/renders/arckit-directory-installs-long.mp4` (60 seconds, 1080 × 1350, silent). It adds a spotlight on the top three, with what each overlay covers taken from its `plugin.json` description.

> Which rules does your architecture work answer to?
>
> The Claude plugin directory now counts installs for the ArcKit plugins listed there: 2,634 to 10 October. The Austrian overlay has the most (611), covering data protection, cybersecurity, federal procurement and accessibility law. The EU overlay, covering GDPR, the AI Act, DORA, NIS2, the Cyber Resilience Act and more, has 431, and NHS clinical safety (DCB0129, DCB0160, DTAC) has 424. There are overlays for the US, Canada, the UAE, France, the Netherlands, Australia (federal and energy) and UK payments too.
>
> These are installs, not users: ArcKit still never phones home.
>
> Which jurisdiction or sector should get an overlay next?

### Q14. 2,634 directory installs — Discord #show-your-working, with the 30s video — posted 12 October

Posted: <https://discord.com/channels/1470672254831689893/1552141776607776858/1559227999058927728>, before the LinkedIn posts while the video was being attached there. Not #announcements: nothing changes for people who already use ArcKit. Video: `~/hyperframes/arckit-directory-installs/renders/arckit-directory-installs-discord.mp4`, a 2 MB copy of Q12's video, re-encoded to fit Discord's 10 MB upload limit for servers without a boost. The 9:16 cut, `~/hyperframes/arckit-directory-installs-vertical/renders/arckit-directory-installs-vertical.mp4`, is for YouTube Shorts if we try it (see *Where ArcKit posts*).

> 📈 First numbers from the Claude plugin directory: 2,634 installs of ArcKit plugins, to 10 October. Austria's overlay is out in front with 611; the EU and NHS clinical safety overlays are close behind at 431 and 424.
> ArcKit itself still sends us nothing, so this channel is where we hear how it's going. Which overlay would you want next?

### Q15. ArcKit 6.18.2 — Discord #announcements, reply to Q6 — posted 13 October

Posted: <https://discord.com/channels/1470672254831689893/1552141762754121738/1559464583196844055>, as a reply to Q6, the status-line post, so the original stays as written. 6.18.2 takes the status line out again, so people who read Q6 need to know.

> **ArcKit 6.18.2 is out**
> The status line above the prompt has been removed. Taking it out lets the core plugin be listed in the Claude plugin directory, which sends any plugin that adds to Claude Code's own interface for a manual review first.
> Everything else works as before: `/arckit:health` still reports stale drafts and overdue reviews, and the stale-document notice still appears when a session starts. If you set `ARCKIT_NO_STATUS_BAND`, you can delete it.
> Update with `claude plugin update arckit@arckit-claude`
> <https://github.com/tractorjuice/arc-kit/releases/tag/v6.18.2>

### Q16. ArcKit on YouTube, ArcKit for Beginners — LinkedIn page, with the guide thumbnail (Warm "we" voice) — posted 13 October

Posted: <https://www.linkedin.com/feed/update/urn:li:share:7515679273064525824/>, about 08:45, after the page's last scheduled *ArcKit Explained* post at 08:30. Image: `~/hyperframes/arckit-beginners-guide/renders/thumbnail-1280x720.png`, attached before the text so the link doesn't replace it with a preview card, with alt text. The guide (63 minutes, plus four parts of 11 to 22 minutes) was made with HyperFrames from `ArcKit_for_Beginners__Command_by_Command_from_Stra.md`; the narration is a Kokoro synthetic voice, which is why every title says "(experimental)". Playlist: <https://www.youtube.com/playlist?list=PLHAFN5RjB5As>. Videos: full guide <https://youtu.be/AWaSJAnDXlA>, Part 1 <https://youtu.be/9GLUdUmjMgc>, Part 2 <https://youtu.be/3GUjyWB6s2Q>, Part 3 <https://youtu.be/8zpM9Jncack>, Part 4 <https://youtu.be/7i7ddGkKuOc>. Description links stay unclickable until the channel's one-off phone verification.

> ArcKit is now on YouTube, starting with an experimental guide for anyone new to it.
>
> ArcKit for Beginners follows one fictional project, Northbridge Council modernising its customer portal, from architecture principles to the release decision. At each step it shows what ArcKit drafts and where a named person checks the work and decides. Watch it as one guide of just over an hour, with chapters, or in four parts of 11 to 22 minutes:
>
> 1. Set up the project and establish governance
> 2. Turn business intent into architectural decisions
> 3. Connect procurement, design review and delivery
> 4. Verify the evidence and keep it current
>
> The narration is AI-generated, so we're treating the series as an experiment. Tell us in the comments what works and what doesn't, and we'll use it to shape what we make next.
>
> https://www.youtube.com/playlist?list=PLHAFN5RjB5As
>
> #EnterpriseArchitecture #PublicSector #OpenSource #Governance

### Q17. ArcKit for Beginners — LinkedIn group (Question voice) — posted 13 October

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7515679437095616512/>, straight after Q16. No image: the playlist link makes a YouTube preview card, which takes readers straight to the videos.

> How do you bring someone new up to speed on your architecture governance?
>
> We've been trying a video guide. ArcKit for Beginners, on ArcKit's new YouTube channel, follows one fictional council project through every command and approval gate, from principles to the release decision. It runs just over an hour, or in four parts of 11 to 22 minutes, and the narration is AI-generated.
>
> It's an experiment, so we'd value your view: is video useful for this, is the pace right, and which step would you want covered in more depth?
>
> https://www.youtube.com/playlist?list=PLHAFN5RjB5As

### Q18. ArcKit on YouTube — Discord #show-your-working — posted 13 October

Posted: <https://discord.com/channels/1470672254831689893/1552141776607776858/1559472608741826572>. Not #announcements: nothing changes for people who already use ArcKit. The channel and explainer links are wrapped in `<…>`, so only the playlist shows an embed.

> 🧪 ArcKit now has a YouTube channel: <https://www.youtube.com/@arckitorg>
> First up is an experimental, AI-narrated ArcKit for Beginners guide: one fictional council project, command by command from principles to the release decision. One hour with chapters, or four shorter parts:
> https://www.youtube.com/playlist?list=PLHAFN5RjB5As
> New to ArcKit altogether? ArcKit explained gives the overview in under eight minutes: <https://youtu.be/-oQ5VRpkxp0>
> Tell us here what works and what doesn't.

### Q19. ArcKit commands series — LinkedIn page, with a frame from the principles film (Warm "we" voice) — posted 13 October

Posted: <https://www.linkedin.com/feed/update/urn:li:share:7515712597132951552/>, about 10:58, the page's third post that day after the 08:30 *ArcKit Explained* post and Q16. Image: the real-output scene of `03-arckit-principles.mp4` (ARC-000-PRIN-v1.0 from the public test project arckit-test-project-v19-gov-api-aggregator), attached before the text, with alt text.

The series has 76 films, one per core command, each 73 to 90 seconds. They were made with HyperFrames in `~/hyperframes/arckit-command-videos` and narrated by a Kokoro synthetic voice, so every title says "(experimental)". Each film shows a real output from a public test project, a template outline where no test project has one yet, or a labelled illustrative terminal output for commands that write no document.

Playlist: <https://www.youtube.com/playlist?list=PLOxB2ULF5XX0>. Films 01 to 04 were public when this went up. YouTube's daily upload limit for a new, unverified channel stopped the rest, so they go up over the following days.

> A short film for every ArcKit command, starting today.
>
> Each one takes about a minute and a half to show what the command is for, when to run it, what it reads first, what to check and what to run next. Each also shows a real output: a document the command wrote in one of our public test projects, so you can see what you'll get before you run it.
>
> There are 76 commands, so the films are going up over the next couple of days. The first four are live now: start, init, principles and stakeholders.
>
> As with the beginners' guide, the narration is AI-generated, so we're treating the series as an experiment. Tell us which commands you'd like covered in more depth.
>
> https://www.youtube.com/playlist?list=PLOxB2ULF5XX0
>
> #EnterpriseArchitecture #PublicSector #OpenSource #Governance

### Q20. ArcKit commands series — LinkedIn group (Question voice) — posted 13 October

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7515712722928312320/>, straight after Q19. No image: the playlist link makes a YouTube preview card.

> Which ArcKit command would you most like to see in action?
>
> We've started a series of short films, one for each of the 76 commands. Each shows when to run the command, what it reads, a real document it wrote in one of the public test projects, and what to check before you rely on it. Four are up now, and the rest follow over the next couple of days.
>
> It's an experiment with AI narration, so tell us what's missing or unclear and we'll use it for the next round.
>
> https://www.youtube.com/playlist?list=PLOxB2ULF5XX0

### Q21. ArcKit commands series — Discord #show-your-working — posted 13 October

Posted: <https://discord.com/channels/1470672254831689893/1552141776607776858/1559505876086161438>. Not #announcements: nothing changes for people who already use ArcKit.

> 🧪 New: a short film for every ArcKit command, about 90 seconds each: when to run it, what it reads, a real output from a public test project, what to check and what to run next.
> The first four are up (start, init, principles, stakeholders), and the rest land over the next couple of days: https://www.youtube.com/playlist?list=PLOxB2ULF5XX0
> Which command should we look at more closely next?

### Q22. All 76 command films live — LinkedIn page (Warm "we" voice) — posted 15 October

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7516375246296334336/>. No image: the playlist link makes the preview card. The last films, 60 to 76, went public on 15 October, which completed the playlist (76 videos).

> All 76 ArcKit command films are now on YouTube.
>
> Each one takes about a minute and a half to show what a command is for, when to run it, what it reads first, a real output from one of our public test projects, what to check and what to run next. The set runs from /arckit:start to /arckit:import-okf.
>
> Pick the command you're about to run and watch that one first.
>
> The narration is AI-generated, so we're still treating the series as an experiment. Tell us which films help and which need another pass.
>
> https://www.youtube.com/playlist?list=PLOxB2ULF5XX0
>
> #EnterpriseArchitecture #PublicSector #OpenSource #Governance

### Q23. All 76 command films live — LinkedIn group (Question voice) — posted 15 October

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7516375393084284928/>, straight after Q22. No image: the playlist link makes a YouTube preview card.

> Which ArcKit command will you run next? There's now a short film for it.
>
> All 76 command films are up, about 90 seconds each: when to run the command, what it reads, a real document it wrote in one of the public test projects, and what to check before you rely on it.
>
> They're AI-narrated and still an experiment, so tell us which ones help and which need a clearer explanation.
>
> https://www.youtube.com/playlist?list=PLOxB2ULF5XX0

### Q24. All 76 command films live — Discord #show-your-working, reply to Q21 — posted 15 October

Posted: <https://discord.com/channels/1470672254831689893/1552141776607776858/1560168646486261810>, as a reply to Q21. Q21 promised the rest "over the next couple of days", so the reply closes that loop and leaves the original as written.

> All 76 are up now, from /arckit:start to /arckit:import-okf: https://www.youtube.com/playlist?list=PLOxB2ULF5XX0
> Which one should we look at more closely next?

### Q25. Overlay command films — LinkedIn page (Warm "we" voice) — posted 16 October

Posted: <https://www.linkedin.com/feed/update/urn:li:share:7516774593865547776/>, the page's second post that day after the scheduled *From the Articles* post. No image: the channel link makes a YouTube preview card. The 102 overlay films, one per command in the 14 community overlays, went public on 15 and 16 October in one playlist per overlay (`~/hyperframes/arckit-overlay-videos/uploads.json`).

> Every ArcKit overlay now has its own short films.
>
> We've made one for each command in the 14 community overlays: 102 films, about a minute and a half each. They cover the EU, France, Austria, the Netherlands, Canada, US federal, the UAE, Australia and Australian energy, plus TOGAF ADM, Open Agile Architecture, AI agent architecture, UK finance and the NHS.
>
> Each film shows what the command is for, what it reads first, the document it writes (a real example where one of our public test projects has one, otherwise the template it fills in), what to check, and what to run next.
>
> The overlays are community-contributed, so have qualified reviewers check what they draft before you rely on it. The narration is AI-generated, so the films are still an experiment. Tell us which ones help.
>
> Every overlay has its own playlist: https://www.youtube.com/@arckitorg/playlists
>
> #EnterpriseArchitecture #Compliance #OpenSource #Governance

### Q26. Overlay command films — LinkedIn group (Question voice) — posted 16 October

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7516774781136887808/>, straight after Q25. No image: the channel link makes a YouTube preview card.

> Working with the EU AI Act, Canada's ITSG-33, FedRAMP or the NHS clinical safety standards? There's now a short film for the ArcKit command that covers it.
>
> We've added 102 films for the 14 community overlays, one per command and about 90 seconds each: what the command reads, the document it drafts, and what to check before you rely on it. The overlays are community-contributed, so a qualified reviewer should still check their output.
>
> They're AI-narrated and still an experiment. Which overlay do you use, and is there a framework we haven't covered yet?
>
> https://www.youtube.com/@arckitorg/playlists

### Q27. Overlay command films — Discord #show-your-working — posted 16 October

Posted: <https://discord.com/channels/1470672254831689893/1552141776607776858/1560567997951647766>. Not #announcements: nothing changes for people who already use ArcKit.

> 🧪 New: a short film for every command in the community overlays, 102 in all across 14 overlays: EU, France, Austria, Netherlands, Canada, US federal, UAE, Australia, Australian energy, TOGAF ADM, Open Agile Architecture, AI agent architecture, UK finance and UK NHS.
> Each one shows what the command reads, the document it drafts and what to check. One playlist per overlay: https://www.youtube.com/@arckitorg/playlists
> Which overlay should we look at more closely next?

### Q28. ArcKit recipes explainer — LinkedIn page (Warm "we" voice) — posted 17 October

Posted: <https://www.linkedin.com/feed/update/urn:li:share:7517136873409134592/>. No image: the video link makes the preview card. The film (1:19, <https://youtu.be/b1EVJenis0M>) is in the "ArcKit explainers" playlist with en-GB captions.

> Build a whole project's governance documents in one run, with an ArcKit recipe.
>
> A recipe lists the documents a project needs and what each one depends on. /arckit:build follows it and drafts the set in waves: principles first, then requirements and stakeholders, then the decision records, each wave waiting for the documents it needs.
>
> Our new short film shows what's inside a recipe, part of the uk-saas recipe that ships with ArcKit, and what to check before you build. There are recipes for defence, the NHS and payments too, and in our overlays for the UAE, Canada, Australia and the US. Copy one into .arckit/recipes to make it your own.
>
> Every document it drafts is a starting point for qualified people to review.
>
> https://youtu.be/b1EVJenis0M
>
> #EnterpriseArchitecture #Governance #OpenSource #PublicSector

### Q29. ArcKit recipes explainer — LinkedIn group (Question voice) — posted 17 October

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7517137057115205632/>, straight after Q28.

> How many governance documents does your next project need, and in what order?
>
> An ArcKit recipe answers that up front. It lists the documents and what each depends on, and /arckit:build drafts them in waves. Our new 80-second film walks through one: the uk-saas recipe that ships with ArcKit.
>
> If you've written your own recipe, or there's one you'd like us to add, tell us below.
>
> https://youtu.be/b1EVJenis0M

### Q30. ArcKit recipes explainer — Discord #show-your-working — posted 17 October

Posted: <https://discord.com/channels/1470672254831689893/1552141776607776858/1560930209593819198>.

> 🧪 New short film: how ArcKit recipes work. What's inside one, part of the uk-saas recipe, and what to check before /arckit:build drafts the set in waves: https://youtu.be/b1EVJenis0M
> Which recipe should we look at next?

### Q31. ArcKit 6.18.3 — LinkedIn group (Question voice) — posted 27 October

Posted: <https://www.linkedin.com/feed/update/urn:li:groupPost:17641034-7520736929206820865>. No image: the release link makes GitHub's text-only card. Not on the page: it had *From the Articles* scheduled that day, and *Regulation week* starts on 28 October. The free Awareness certification shipped in the same release but is left for a post of its own.

> How do you show a review board what changed in a risk register since they last saw it?
>
> ArcKit 6.18.3 is out, and running a command again now keeps the version you had. Any command that writes one document per project, the risk register, stakeholder analysis and data model among them, writes the next version beside the earlier one: 1.1 for a refresh, 2.0 when the scope has changed. It adds a row to the Revision History and sets the status back to DRAFT, ready for review. ArcKit's overlays for other countries and sectors do the same.
>
> Commands also pick up more of what you've already written, such as your cloud research, data model or JSP 936 assessment, and our guides now open with what each standard is and who needs it.
>
> How does your team keep earlier versions of its governance documents: in the repository, in SharePoint, or somewhere else?
>
> https://github.com/tractorjuice/arc-kit/releases/tag/v6.18.3

### Q32. ArcKit 6.18.3 — Discord #announcements — posted 27 October

Posted: <https://discord.com/channels/1470672254831689893/1552141762754121738/1564529811697831997>, before Q31. Existing users will notice the versioning change the next time they re-run a command, so it belongs in #announcements. It credits the two contributors by their GitHub names.

> 📄 **ArcKit 6.18.3: run a command again and your earlier version stays**
> Any command that writes one document per project, such as /arckit:risk, /arckit:stakeholders or /arckit:data-model, now writes the next version beside the earlier one: 1.1 for a refresh, 2.0 when the scope changes. It adds a Revision History row, sets Status back to DRAFT and leaves the earlier file as it was. Overlay commands do the same.
> Also in 6.18.3:
> • Commands that rely on your cloud research (AWS, Azure and now Google Cloud), data model or JSP 936 assessment now find it
> • Traceability and analysis use each requirement's own priority
> • Guides open with what the standard or document is and who needs it, with their facts checked at source
> • /arckit:gcloud-search covers G-Cloud 15, and /arckit:dos covers DOS7 on the Contract Award Service
> • The helper scripts run on a Mac
> Thanks to @johnfelipe on GitHub for two security fixes: the secret scanner now checks your own docs, READMEs and changelogs, and a file or folder name can't pass itself off as an instruction to Claude. And to @trednets: the EU Cloud Sovereignty scorer now runs in Codex, Gemini and the other AI tools too.
> Update with `claude plugin update arckit@arckit-claude`, and tell us how it goes in #show-your-working
> <https://github.com/tractorjuice/arc-kit/releases/tag/v6.18.3>

### Q33. ArcKit 6.19.0 — LinkedIn group (Question voice) — posted 2 November

Posted: <https://www.linkedin.com/feed/update/urn:li:groupPost:17641034-7523034633404489728>, after Q34. No image: the release link makes GitHub's text-only card. It leads with the new legacy IT overlay and gives the security fixes one line. The release article (PR #1057) wasn't merged yet, so the link is to the release.

> How do you show a board which of your systems are legacy, and why?
>
> ArcKit 6.19.0 is out, with a new optional overlay that answers that question for the systems in your project, using the UK government's updated definition of legacy IT. The August 2026 definition isn't about age. It asks whether a system is out of support, short of contracts or skills, failing user needs, on unsuitable hardware, below minimum cyber security standards, or reliant on something that is itself legacy. Each system comes out Accepted, Action-Required or Legacy, with the evidence and its date. Risk is followed through dependencies, so a new app that relies on an unsupported payments system shows up too. Findings stay provisional until your thresholds are approved, the published risk score stays separate from the classification, and every finding links to an action with an owner. Thanks to Chris Nesbitt-Smith, who contributed it.
>
> The release also brings twelve security fixes from @johnfelipe that make ArcKit harder to fool: your published site, your files and what Claude reads are all better protected.
>
> How does your organisation decide when a system has become legacy: by age, by support dates, or by risk?
>
> https://github.com/tractorjuice/arc-kit/releases/tag/v6.19.0

### Q34. ArcKit 6.19.0 — Discord #announcements — posted 2 November

Posted: <https://discord.com/channels/1470672254831689893/1552141762754121738/1566827366985105510>, before Q33. It credits both contributors by their GitHub names and tells existing users how to update and how to add the overlay.

> 🏛️ **ArcKit 6.19.0: is it legacy? A new overlay for assessing existing systems**
> The optional `arckit-uk-legacy` overlay adds /arckit-uk-legacy:uk-legacy-assessment. It checks the systems in a project against the UK's updated definition of legacy IT (August 2026): seven tests, each ending Accepted, Action-Required or Legacy, backed by dated evidence. Risk follows dependencies, findings stay provisional until thresholds are approved, the published risk score is kept separate from the classification, and every finding links to an owned action. It's experimental and off by default. Thanks to @chrisns on GitHub, who built it.
> Also in 6.19.0, twelve security fixes from @johnfelipe:
> • Sites built by /arckit:pages can't run HTML from your documents or file names, and they leave out gitignored files
> • The protected-file guard checks where a write really lands, so a link can't point an edit at your secrets
> • A research helper's reply that fails its checks is withheld, and session history reaches Claude as data, not instructions
> • Codex and Kimi get matching protections
> Update with `claude plugin update arckit@arckit-claude`, and add the overlay with `claude plugin install arckit-uk-legacy@arckit-claude` if you have an estate to assess. Tell us how it goes in #show-your-working
> <https://github.com/tractorjuice/arc-kit/releases/tag/v6.19.0>

### Q35. ArcKit 6.19.0 article — LinkedIn page, with the article hero (Warm "we" voice) — posted 2 November

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7523042913182744576/>. Copy: `docs/articles/2026-11-02-arckit-v6-19-is-it-legacy-linkedin.md`, with the redesigned hero and the alt text recorded in that file. LinkedIn added a "Content credentials" label from the image's provenance data. This went out after the group (Q33) and Discord (Q34) posts, because the article page wasn't live until #1057 merged.

### Q36. ArcKit 6.19.0 article — Medium, ArcKit publication — published 2 November

Published: <https://medium.com/arckit/arckit-v6-19-0-is-it-legacy-assess-your-existing-systems-against-the-uks-new-definition-dee08f78c53d>. It was imported from the arckit.org share page, so Medium's canonical link points to arckit.org. Topics: Enterprise Architecture, Legacy Systems, Digital Transformation, Government, Claude. The publication's 302 subscribers were notified. The import needed four fixes in the editor: line breaks restored in the install block, empty lines removed under each heading, the byline split off the lead paragraph, and the community links (which were dropped) put back. The mirrored text, with its hero image, is `docs/articles/2026-11-02-arckit-v6-19-is-it-legacy-medium.md`.

### Q37. How Claude Code lets AI coding agents collaborate — Medium, ArcKit publication — published 7 November

Published: <https://medium.com/arckit/how-claude-code-lets-ai-coding-agents-collaborate-across-machines-331c52ccc6ba>. The maintainer published this one directly, so it isn't on arckit.org and has no share page. Medium is its canonical copy.

### Q38. How Claude Code lets AI coding agents collaborate — maintainer's own LinkedIn, as a LinkedIn article — published 7 November

Published: <https://www.linkedin.com/pulse/how-claude-code-lets-ai-coding-agents-collaborate-across-craddock-pbzqe/>. The Medium text, unchanged, with LinkedIn's optional intro line left blank. The first version carried a stray line of Medium's banner text and no diagram caption for a few minutes; both were corrected the same morning.

### Q39. How Claude Code lets AI coding agents collaborate — LinkedIn group (maintainer's voice) — posted 7 November

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7524771312704147456/>. First posted in the old question voice, then edited the same morning to the text below, so LinkedIn marks it "Edited".

> Just written up how Claude Code sessions talk to each other across machines.
>
> The interesting bit is the trust model. Agents can share information but can't give each other orders. If an agent needs your approval, you have to give it directly. Another agent can't pass it on for you.
>
> Worth a look if you're running more than one agent:
> https://www.linkedin.com/pulse/how-claude-code-lets-ai-coding-agents-collaborate-across-craddock-pbzqe/

### Q40. Bring Your Own Template call — LinkedIn group (maintainer's voice) — posted 7 November

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7524781305960722432/>. Five days after the ArcKit page post, because the group version hadn't gone out on 2 November. Copy: `campaign-bring-your-own-template.md`. LinkedIn added a generic GitHub preview card.

### Q41. ArcKit 6.20.0 article — LinkedIn page, with the article hero (maintainer's voice) — posted 7 November

Posted: <https://www.linkedin.com/feed/update/urn:li:share:7524865393992052736?actorCompanyId=146637218>. Copy: `docs/articles/2026-11-07-arckit-v6-20-a-bid-cant-mark-its-own-homework-linkedin.md`, with the hero and the alt text recorded in that file. The group and Discord versions haven't gone out.

### Q42. ArcKit 6.20.0 article — Medium, ArcKit publication — published 7 November

Published: <https://medium.com/arckit/arckit-v6-20-0-a-bid-cant-mark-its-own-homework-080851f059a9>. It was imported from the arckit.org share page, so Medium's canonical link points to arckit.org. Topics: Enterprise Architecture, Procurement, Digital Transformation, Government, Claude. The maintainer's 302 subscribers were notified. As well as the four known import fixes, the import dropped the "Before you update" heading, which had to be added back.

### Q43. A second look, film 1 — LinkedIn page, with the 30s `arckit-second-look-01-readers` video (maintainer's voice) — posted 9 November

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7525463463314309120/>. Copy and the films: `campaign-second-look.md`. It went out without text when Post was clicked straight after the upload, and was edited the same minute to the campaign text, so LinkedIn marks it "Edited". After 6.21.0 shipped the same day, "Coming in the next release" was edited to "Now in ArcKit 6.21.0". Films 2 to 5 follow on the page, one a day to 13 November.

### Q44. A second look, film 1 — LinkedIn group (maintainer's voice) — posted 9 November

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7525464245493239808/>, with the same film. Copy: `campaign-second-look.md`. It asks people who moderate evaluations or sit on a design authority how they'd want a second look done. After 6.21.0 shipped, "All of this is in the next release:" was edited to "All of this is in ArcKit 6.21.0, out today:".

### Q45. ArcKit 6.21.0 article — LinkedIn page, with the article hero (maintainer's voice) — posted 9 November

Posted: <https://www.linkedin.com/feed/update/urn:li:activity:7525469396924989440/>. Copy: `docs/articles/2026-11-09-arckit-v6-21-a-second-look-linkedin.md`, with the hero and the alt text recorded in that file. The same day as film 1, so the page had two posts on 9 November. The group and Discord versions haven't gone out.

### Q46. ArcKit 6.21.0 article — Medium, ArcKit publication — published 9 November

Published: <https://medium.com/arckit/arckit-v6-21-0-a-second-look-from-someone-who-wasnt-in-the-room-7b9de499928e>. Imported from the arckit.org share page, so Medium's canonical link points to arckit.org. Topics: Enterprise Architecture, Procurement, Digital Transformation, Government, Claude Code. The maintainer's 301 subscribers were notified. The four known import fixes were needed, plus one more: Medium's alt text takes at most 500 characters, so the image has a shorter version than the LinkedIn alt text. The share page's headings use a non-breaking space before the last word, so match on normalised text when scripting the empty-line fixes.

### Q47. ArcKit 6.22.0 article — LinkedIn page, with the article hero (maintainer's voice) — posted 12 November

Posted: <https://www.linkedin.com/feed/update/urn:li:share:7526712465062133760>. Copy: `docs/articles/2026-11-12-arckit-v6-22-research-reports-evidence-linkedin.md`, with the redesigned hero and the alt text recorded in that file, plus one added line: "The article also says what a second reader and a blind build estimate found when I pointed them at research." A first version went up minutes earlier with the plain hero and was deleted and recreated on the maintainer's word, because LinkedIn can't swap the image on a published post. The group version is Q50.

### Q48. ArcKit 6.22.0 — Discord #announcements — posted 12 November

Posted: <https://discord.com/channels/1470672254831689893/1552141762754121738/1570505066853695590>, with the redesigned hero attached. Existing users will see a different research report the next time they run the command, so it belongs in #announcements. It says where each decision is now made, lists the other changes, and tells people to update and to run `/arckit:wardley` after research. The first Discord announcement since 6.19.0: 6.20.0 and 6.21.0 had none.

### Q49. ArcKit 6.22.0 article — Medium, ArcKit publication — published 12 November

Published: <https://medium.com/arckit/arckit-v6-22-0-research-reports-the-evidence-you-make-the-decision-3cfde63c0b5e>. Imported from the arckit.org share page, so Medium's canonical link points to arckit.org. Topics: ArcKit, Enterprise Architecture, Procurement, Government, Open Source. The maintainer's 300 subscribers were notified. The known import fixes were needed (empty heading lines, the code block, the byline, the community list), and the image has a shorter alt text because Medium takes at most 500 characters.

### Q50. ArcKit 6.22.0 — LinkedIn group (maintainer's voice) — posted 12 November

Posted: <https://www.linkedin.com/feed/update/urn:li:groupPost:17641034-7526716431405592577>, with the redesigned hero and the same alt text as Q47. Reworded from the page post and ending on a question, because the group is where feedback is asked for:

> ArcKit 6.22.0 is out, and I've taken the verdict out of /arckit:research.
>
> It used to score each option, rank them and say build or buy. I didn't trust that. A research report knows what's on the market. It doesn't know how you want to source things, and it hasn't looked at value for money.
>
> So it now reports what each option offers, lacks and costs, with sources. The Wardley map decides how to source, and the business case appraises value for money.
>
> Does that match how you make build-or-buy calls, or did you find the verdict useful? I'd like to know before the next release.
>
> <https://arckit.org/share/2026-11-12-arckit-v6-22-research-reports-evidence.html>

### Q51. ArcKit 6.23.0 article — Medium, ArcKit publication — published 19 November

Published: <https://medium.com/arckit/safer-food-better-business-sfbb-for-caterers-complete-your-pack-with-arckit-v6-23-0-6c6fb8703306>. Imported from the arckit.org share page, so Medium's canonical link points to arckit.org. Topics: ArcKit, Food Safety, Small Business, Hospitality, Open Source. The maintainer's 299 subscribers were notified. The known import fixes were needed (empty heading lines, the code block, the byline, the community list), with two new ones: an empty second code block to delete, and the two italic lines at the foot run together. The image has a shorter alt text because Medium takes at most 500 characters.

### Q52. ArcKit 6.23.0 article — maintainer's own LinkedIn, as a LinkedIn article — published 19 November

Published: <https://www.linkedin.com/pulse/safer-food-better-business-sfbb-caterers-complete-your-mark-craddock-spk9e/>. Asked which LinkedIn posts to send, the maintainer chose a LinkedIn article in place of the page and group posts, so neither went out for this release. The body is the Medium story's, with commands in bold because LinkedIn drops inline code, the hero as the cover, a search title and description set in the article's settings, and no introduction.

### Q53. ArcKit 6.23.0 — Discord #announcements — posted 19 November

Posted: <https://discord.com/channels/1470672254831689893/1552141762754121738/1572814172045967440>. The link to the arckit.org article and nothing else, on the maintainer's word. Discord's preview card shows the article's title, description and hero.

**Revised the same day.** A brand review of the published article with the marketing plugin found 17 points, and the maintainer said to apply them all. The article was changed on arckit.org, and the Medium story and the LinkedIn article were updated to match: a "Before you start" line under the opening, a plain account of what ArcKit is and what a caterer needs to run it, "What stays in your hands" in place of a list of things it won't do, and AI readers and reviewers named as such. The LinkedIn copy no longer carries the Medium byline. The addresses above are unchanged.

**Help wanted line corrected, 1 December.** The article asked food safety people to open an issue tagged `co-maintainer: uk-food`, a label that doesn't exist and that someone outside the repository couldn't add. On arckit.org (pull request #1165), the Medium story and the LinkedIn article it now says to open an issue with "co-maintainer: uk-food" in its title, linked to the new-issue page. Nothing else in the two copies changed.

**Same correction in three older articles, 3 December.** The UAE 4.10.1, US federal 5.1.0 and UK finance 5.3.0 articles asked for an issue tagged with labels that don't exist (`uae-overlay` and `co-maintainer`, `us-overlay` and `co-maintainer`, `co-maintainer: uk-finance`). On arckit.org (pull request #1167) each now asks for an issue with "co-maintainer: uae", "co-maintainer: us" or "co-maintainer: uk-finance" in its title, linked to the new-issue page, and so do the UAE, UK finance and UK food guides and the UK finance and UK food plugin READMEs. The 5.1.0 and 5.3.0 Medium stories and LinkedIn articles were changed the same way; nothing else in them changed. The UAE overlay article was never posted on Medium or LinkedIn.

**The last five articles revised, 19 November.** The maintainer then asked for the same review of the five most recent articles (6.19.0 to 6.23.0). It found 40 points, and he said to fix them all, retitle the four older ones and republish (pull request #1125). On arckit.org and Medium the four older articles have new titles that open with the phrase people search for: "Legacy Systems: Assess Yours Against the UK Government's Definition of Legacy IT", "Tender Evaluation with AI: Keep a Bid's Hidden Instructions Out of the Score", "High-Level Design Review: A Second Look from Three AI Reviewers" and "Build vs Buy: Research That Reports the Evidence and Published G-Cloud Prices", each ending "in ArcKit" or "with ArcKit" and its version. Every address is unchanged, on both sites. The install commands in the 6.19.0 and 6.20.0 articles are corrected, AI reviewers and scorers are named as AI, and what a reader must do first sits under each opening. Medium's search title and description were updated for the four older stories. The 6.23.0 LinkedIn article was updated to match. The LinkedIn page posts, the group posts and the Discord messages for these releases keep the words and the images they went out with.

**New heroes for the four older articles, 19 November.** The old hero images still carried the old headlines, so the maintainer asked for replacements. Each is a plain five-step layout that he restyled and returned before it was posted: "Assess your legacy systems, one test at a time" (6.19.0), "Keep a bid's hidden instructions out of the score" (6.20.0), "A second look for every design review" (6.21.0) and "Build vs buy: start from the evidence" (6.22.0). They are on arckit.org (pull requests #1126, #1127, #1128 and #1130) and on the four Medium stories, each with a new description for screen readers. On the 6.21.0 image the first line beside the headline was changed from "Independent second look" to "A second look" at his word. A LinkedIn post's image can't be replaced once it is published, so the four page posts keep the old heroes.

### Q54. ArcKit 6.25.0 article — Medium, ArcKit publication — published 22 November

Published: <https://medium.com/arckit/google-antigravity-plugin-for-enterprise-architecture-190-agent-skills-in-arckit-v6-25-0-5bc6d60108d7>. Pasted into a new story, not imported, because the arckit.org page was not yet live; the canonical link was set to the arckit.org page by hand once it was, with a search title and description. Topics: Enterprise Architecture, Google Antigravity, AI Agent, ArcKit, Gemini. The hero is the maintainer's styled version.

### Q55. ArcKit 6.25.0 article — maintainer's own LinkedIn, as a LinkedIn article — published 22 November

Published: <https://www.linkedin.com/pulse/google-antigravity-plugin-enterprise-architecture-190-mark-craddock-avgqe/>. Copied from the Medium story, commands in bold, the styled hero as the cover, no introduction text.

### Q56. ArcKit 6.25.0 — Discord #announcements — posted 22 November

The link to the arckit.org article and nothing else, on the maintainer's word. It first went out as the Medium link, because the arckit.org page was not yet live, and was edited to the arckit.org link the same day.

**Revised the same day.** The marketing plugin's brand review of the published article found 11 points and the maintainer said to apply them all (pull request #1145). The Medium story and the LinkedIn article were updated to match. The eleventh point, the hero's "Ready for Google Antigravity" line, is the maintainer's own image and stays.

**Order from now on, set by the maintainer on 22 November.** An article goes live on arckit.org first, then to the other platforms, and every link posted anywhere is the arckit.org one.

### Q57. ArcKit 6.26.0 article — Medium, ArcKit publication — published 1 December

Published: <https://medium.com/arckit/allergen-matrix-for-caterers-record-the-14-allergens-for-each-dish-with-arckit-v6-26-0-a7a137ffa6e5>. Imported from the arckit.org share page once it was live with the maintainer's restyled hero (pull request #1165), so Medium's canonical link points to arckit.org. Topics: ArcKit, Food Safety, Small Business, Hospitality, Open Source. Search title "Allergen Matrix for Caterers: Record the 14 Allergens" and the card's description. The usual import fixes were needed (empty heading lines, two empty code blocks, the code blocks' line breaks, the two italic lines at the foot, the community list, an empty line above the hero), and the hero's alt text was set. It ends with Related Articles (the 6.23.0 SFBB, 5.4 NHS clinical safety and 6.25.0 Antigravity stories), and it replaced one entry in the Related Articles of the 6.23.0 SFBB, 5.4 NHS and 6.19.0 legacy stories, so three stories link to it.

### Q58. ArcKit 6.26.0 article — maintainer's own LinkedIn, as a LinkedIn article — published 1 December

Published: <https://www.linkedin.com/pulse/allergen-matrix-caterers-record-14-allergens-each-dish-mark-craddock-vjutf/>. Copied from the Medium story without the byline and the Related Articles, commands in bold, the restyled hero as the cover, the same search title and description, and no introduction text.

### Q59. ArcKit 6.26.0 — Discord #announcements — posted 1 December

Posted: <https://discord.com/channels/1470672254831689893/1552141762754121738/1577325141824774145>. The link to the arckit.org article and nothing else. The preview card shows the title, description and the restyled hero.

**The hero.** The maintainer restyled the plain hero. The restyling tool added three tick lines beside the headline, and the third read "See what it does not contain". At the maintainer's choice it was changed to "Say what it does not contain" before publishing, because every "does not contain" is said by the person, never found by ArcKit.

### Q60. ArcKit on X, pinned post — X, x.com/arckitorg (maintainer's voice) — posted and pinned 4 December

Posted: <https://x.com/arckitorg/status/2128851887625551878>, and pinned to the profile. The account's first post, so that anyone who opens the profile sees what ArcKit is. It is 274 characters, where X allows 280 and counts the link as 23. The link card shows arckit.org's title, description and image. Checked with the marketing plugin's `brand-review` skill, which led to two changes: the command count came out, because a pinned post stays up for months and the count changes as commands are added; and the bio already says named people check the documents, so the post says what the AI does instead.

> ArcKit gives AI coding assistants commands for architecture work, from requirements to design reviews. The AI drafts each document in your Git repository for your team to check.
>
> Free and open source. Works with Claude Code, GitHub Copilot and more.
>
> https://arckit.org

### Q61. ArcKit 6.26.2 — X, x.com/arckitorg (maintainer's voice) — posted 5 December, redone the same day

Posted: <https://x.com/arckitorg/status/2129222034710548628>. The first release notice on X. 6.26.2 has no article, so it links to the GitHub release notes, as RELEASING.md → Post it now says. It is 274 characters, where X allows 280 and counts the link as 23.

This is the second version. The first, posted at 14:26, didn't say why the Antigravity icon changed, and the link card showed only the generated line "Ship a square plugin icon that reads on dark themes". The maintainer asked for it to be redone. The new post went up first and the first was deleted. The release notes now open with a plain summary that gives the reason, but X keeps the card it first fetched, so the card still shows the old notes. X offered Edit on the first post, which would have kept its address; next time, edit rather than delete and repost.

Both versions were checked with the marketing plugin's `brand-review` skill. For the first, it named ADRs as the only documents that can be rejected, said ArcKit has a policy rather than that every repository holds one, and wrote the version as "v6.26.2". For the second, "Google's marketplace", which could mean any of Google's marketplaces, became "its marketplace".

> ArcKit v6.26.2: /arckit:health reports design-review conditions that haven't been met and skips superseded documents. The Antigravity plugin's icon is now square, as its marketplace asks, and reads on dark themes. ArcKit also has a security policy.
>
> https://github.com/tractorjuice/arc-kit/releases/tag/v6.26.2

### Q62. ArcKit 6.27.0 articles: Medium, ArcKit publication — published 11 December

Published, Home Office: <https://medium.com/arckit/home-office-engineering-standards-segas-check-your-product-with-arckit-v6-27-0-3492bddfe65f>. Defra: <https://medium.com/arckit/defra-architecture-guardrails-and-technical-design-authority-prepare-your-service-with-arckit-v6-27-ab62da32d75c>. Both were imported from their arckit.org share pages, so Medium's canonical links point there, and the body text was then pasted in fresh from the article rather than mending the import. The heroes are the maintainer's styled versions without the department crest and name the styling tool added (pull request #1231). Topics: Enterprise Architecture, Government, ArcKit and Claude Code on both, with Software Engineering on the Home Office article and AI Governance on the Defra one. Search titles "Home Office Engineering Standards (SEGAS): ArcKit v6.27.0" and "Defra Architecture Guardrails and TDA with ArcKit v6.27.0", with each card's description. Each ends with Related Articles and links to the other. Medium cuts a title to 100 characters in its lists, so the Defra one can show as "v6.27".

### Q63. ArcKit 6.27.0 articles: maintainer's own LinkedIn, as LinkedIn articles — published 11 December

Published, Home Office: <https://www.linkedin.com/pulse/home-office-engineering-standards-segas-check-your-product-craddock-ui1oc/>. Defra: <https://www.linkedin.com/pulse/defra-architecture-guardrails-technical-design-prepare-mark-craddock-iluec/>. The article text without the byline, commands in bold, the styled hero as the cover, the same search title and description as on Medium, and no introduction text.

### Q64. ArcKit 6.27.0 articles: X, x.com/arckitorg (maintainer's voice) — posted 11 December

Posted, Home Office: <https://x.com/arckitorg/status/2131418292573364713>. Defra: <https://x.com/arckitorg/status/2131418465399427121>. Two posts, one for each article, 279 and 271 characters, where X allows 280 and counts the link as 23. Both show their article's title and hero. They were read against the checks in the marketing plugin's `brand-review` skill, and each says that the department hasn't checked or endorsed the commands.

> ArcKit v6.27.0 adds seven Claude Code commands to help you follow the Home Office's engineering standards (SEGAS). Check your product, see what's missing and what to fix first. Experimental and unofficial: the Home Office hasn't checked or endorsed them.
>
> https://arckit.org/share/2026-12-11-arckit-v6-27-home-office-engineering-standards-segas.html

And for Defra:

> ArcKit v6.27.0 adds eight Claude Code commands for Defra's architecture guardrails. Check your service, then draft what you'd send to its Technical Design Authority. Experimental, and not checked or endorsed by Defra. Defra teams: ask AICE first.
>
> https://arckit.org/share/2026-12-11-arckit-v6-27-defra-architecture-guardrails-ai-toolkit.html

### Q65. ArcKit 6.27.0 articles: Discord #announcements — posted 11 December

Posted, Home Office: <https://discord.com/channels/1470672254831689893/1552141762754121738/1580977333635125311>. Defra: <https://discord.com/channels/1470672254831689893/1552141762754121738/1580977354963161272>. The two arckit.org links and nothing else, each in its own message. The preview cards show the title, description and hero.

### Q66. ArcKit 6.27.1 — X, x.com/arckitorg (maintainer's voice) — posted 12 December

Posted: <https://x.com/arckitorg/status/2131737114697936976>. 6.27.1 has no article, so it links to the GitHub release notes, as RELEASING.md → Post it says. It is 270 characters, where X allows 280 and counts the link as 23. The link card shows the release notes' "What changed" summary.

The maintainer asked for it to open with "Based on user feedback", and confirmed the fix came from feedback he had. The first draft was read against the checks in the marketing plugin's `brand-review` skill: it claimed the same answer every time, which three runs can't show, and it didn't say the overlays are experimental and unofficial. Both were changed.

> Based on user feedback, ArcKit v6.27.1 fixes the Home Office and Defra overlays. When a document and the code disagree, the code now decides. Before, results could differ between runs. Both overlays are experimental and unofficial. Release notes:
>
> https://github.com/tractorjuice/arc-kit/releases/tag/v6.27.1

### Q67. ArcKit 6.28.0 article: Medium, ArcKit publication — published 14 December

Published: <https://medium.com/arckit/ministry-of-justice-technical-design-authority-tda-prepare-your-submission-with-arckit-v6-28-0-02daa800d21f>. The article on the nine Ministry of Justice commands went up on arckit.org first (pull request #1261), on the same day and before the release, at the maintainer's choice; Get started said the commands arrived in v6.28.0, which wasn't out yet. It was imported from the share page, so Medium's canonical link points there, and the body was pasted in fresh from the article. The hero is the maintainer's styled version without the royal crest and the "Ministry of Justice (MoJ)" name block the styling tool added, which rule 2 above rules out. Topics: Enterprise Architecture, Government, ArcKit, Claude Code and AI Governance. Search title "Ministry of Justice TDA Submission with ArcKit v6.28.0", with the card's description. It ends with Related Articles linking the Home Office, Defra and criminal justice case study stories, and each of those three now links to it in place of its third entry. Once 6.28.0 was released, the pre-release line was taken out here, on LinkedIn and on arckit.org (pull request #1262).

### Q68. ArcKit 6.28.0 article: maintainer's own LinkedIn, as a LinkedIn article — published 14 December

Published: <https://www.linkedin.com/pulse/ministry-justice-technical-design-authority-tda-prepare-mark-craddock-gghie/>. The article text without the byline or the Related Articles section, commands in bold, the styled hero as the cover, the same search title and description as on Medium, and no introduction text. The pre-release line was taken out after the release.

### Q69. ArcKit 6.28.0 article: X, x.com/arckitorg (maintainer's voice) — posted 14 December

Posted: <https://x.com/arckitorg/status/2132476379879153722>. 272 characters, where X allows 280 and counts the link as 23. The card shows the article's title and hero. Read against the checks in the marketing plugin's `brand-review` skill: the first draft invited MoJ teams to use Claude Code commands without saying Claude Code isn't on the MoJ's approved AI tools list, so it now ends with the article's own advice.

> Coming in ArcKit v6.28.0: nine Claude Code commands to help Ministry of Justice teams draft their Technical Design Authority (TDA) submission and go live. Experimental, and not checked or endorsed by the MoJ. Ask your AI governance champion first.
>
> https://arckit.org/share/2026-12-14-arckit-v6-28-ministry-of-justice-technical-design-authority-tda.html

### Q70. ArcKit 6.28.0 article: Discord #announcements — posted 14 December

Posted: <https://discord.com/channels/1470672254831689893/1552141762754121738/1582034863802945606>. The arckit.org link and nothing else. The preview card shows the title, description and hero.

### Q71. ArcKit 6.28.0 — X, x.com/arckitorg (maintainer's voice) — posted 14 December

Posted: <https://x.com/arckitorg/status/2132500316629373156>, as a reply to Q69 so the Ministry of Justice text isn't posted twice. It covers the release's other changes and links to the GitHub release notes, which open with a plain "What changed" summary; the card shows that summary. 271 characters. Read against the checks in the marketing plugin's `brand-review` skill: a standalone version repeated Q69 almost word for word, the first reply draft had no room left at 280 characters, and "so every document's header matches" didn't say what it matched.

> Now out in ArcKit v6.28.0. Also new: set your organisation and classification once per repository, so every document gets the right header. The Wardley analysis commands now use hyphens, like /arckit:wardley-climate. The old names no longer work.
>
> https://github.com/tractorjuice/arc-kit/releases/tag/v6.28.0

### Q72. ArcKit 6.29.0 — X, x.com/arckitorg (maintainer's voice) — posted 22 December, redone the same day

Posted: <https://x.com/arckitorg/status/2135386676482736396>. 6.29.0 has no article. 275 characters, where X allows 280 and counts the link as 23. Read against the checks in the marketing plugin's `brand-review` skill before it went up.

This is the second version. The first linked the GitHub release notes, as the X row above said then, and its card image, which GitHub makes from the first lines of the notes, showed the security bullet that opens them. Rule 7 keeps that off social channels. The same text went up again with "Changelog:" and a link to the release's CHANGELOG section, whose card shows only the file name, the repository description and the repository's image, and the first post was deleted a few minutes after it went up. Checking a link's card means opening its image, not only reading its title and description.

> ArcKit v6.29.0: /arckit:pages sites are readable in dark mode, diagrams included. A teammate who clones a Codex or OpenCode project gets every file it needs, and Codex now passes your Google and Data Commons keys to their research servers. Changelog:
>
> https://github.com/tractorjuice/arc-kit/blob/main/CHANGELOG.md#6290--2026-12-22

### Q73. ArcKit 6.30.0 — X, x.com/arckitorg (maintainer's voice) — posted 26 December

Posted: <https://x.com/arckitorg/status/2136696178540441987>. 6.30.0 has no article. 280 characters, where X allows 280 and counts the link as 23. Read against the checks in the marketing plugin's `brand-review` skill before it went up: the first draft called the AI Agent Architecture overlay "the AI agent overlay", said the overlay "records" unregistered agents when it finds them, and called the project site "Project sites" and Mermaid "the diagram library"; the reviewed text names the overlay and `/arckit:pages`. The release notes mention a security fix, so by rule 7 it links the release's CHANGELOG section, whose card shows only the file name and the repository's image.

> ArcKit v6.30.0: the AI Agent Architecture overlay records who each agent acts for and what it may do before a person approves, finds unregistered agents, and plans for losing control of one. /arckit:pages sites now work when diagrams can't load. Changelog:
>
> https://github.com/tractorjuice/arc-kit/blob/main/CHANGELOG.md#6300--2026-12-25

### Q74. ArcKit 2026 year in review: Medium, ArcKit publication — published 26 December

Published: <https://medium.com/arckit/arckit-2026-year-in-review-the-open-source-enterprise-architecture-toolkit-in-numbers-a538e9902195>. The article went up on arckit.org first (pull request #1309). It was imported from the share page, so Medium's canonical link points there, and the body was pasted in fresh from the article. The title is cut to "ArcKit 2026 Year in Review: The Open-Source Enterprise Architecture Toolkit in Numbers", because Medium keeps no more than 100 characters. The hero is the maintainer's styled version. Topics: ArcKit, Enterprise Architecture, Open Source, Claude Code and AI Governance. Search title "ArcKit 2026 Year in Review: Releases, Articles and Numbers", with the card's description. It ends with Related Articles linking the trending, "I Built ArcKit for Myself" and "Who Uses ArcKit?" stories, and each of those three now links to it in place of one entry.

### Q75. ArcKit 2026 year in review: maintainer's own LinkedIn, as a LinkedIn article — published 26 December

Published: <https://www.linkedin.com/pulse/arckit-2026-year-review-open-source-enterprise-toolkit-mark-craddock-adxee/>. The article's full title and text without the byline or the Related Articles section, commands in bold, the styled hero as the cover, the same search title and description as on Medium, and no introduction text.

### Q76. ArcKit 2026 year in review: X, x.com/arckitorg (maintainer's voice) — posted 26 December

Posted: <https://x.com/arckitorg/status/2136712699107295307>. 263 characters, where X allows 280 and counts the link as 23. The card shows the article's title and hero. Read against the checks in the marketing plugin's `brand-review` skill: the first draft didn't say what ArcKit is, said "the core" for its core commands, spent words on "from version 0.10 to 6.30", and said "the people who built it" where "contributors" is shorter.

The same text went up a second time a minute later, as <https://x.com/arckitorg/status/2136712984437325902>: the profile hadn't shown the first post when it was checked, so it was taken to have failed. Before posting again, reload the profile more than once, or open the "Your post was sent" notice's View link.

> ArcKit's 2026: 223 releases of the open-source enterprise architecture toolkit and 236 commands across its core and 22 overlays. GitHub stars rose from 13 to 2,302, most in April. The year in releases, most-read articles and contributors:
>
> https://arckit.org/share/2026-12-26-arckit-2026-year-in-review-enterprise-architecture-toolkit.html

### Q77. ArcKit 2026 year in review: Discord #announcements — posted 26 December

Posted: <https://discord.com/channels/1470672254831689893/1552141762754121738/1586345353303822436>. The link to the arckit.org article and nothing else. Discord's preview card shows the article's title, description and hero. It went up after the other channels because a Discord "Terms of Service and Policy Updates" box covered the channel until the maintainer accepted it.

### Q78. ArcKit 6.31.0 — X, x.com/arckitorg (maintainer's voice) — posted 27 December

Posted: <https://x.com/arckitorg/status/2137245055509561717>. 6.31.0 has no article. 276 characters, where X allows 280 and counts the link as 23. The release notes mention no security fix, so it links them. Read against the checks in the marketing plugin's `brand-review` skill before it went up: the first draft said a statement resting only on an AI meeting transcript "is marked", which overclaims, since the mark needs the user to confirm the source is a transcript; the reviewed text says it "gets a line naming who should confirm it". A sentence on `/arckit:start` was cut for length.

> ArcKit 6.31.0: research commands now work out scores, costs and market shares with built-in calculators, so the same evidence gives the same numbers every run. Anything resting only on an AI meeting transcript gets a line naming who should confirm it.
>
> https://github.com/tractorjuice/arc-kit/releases/tag/v6.31.0
