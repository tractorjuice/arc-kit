# Allergen Matrix for Caterers: Record the 14 Allergens for Each Dish with ArcKit v6.26.0

**An allergen matrix is a chart of the dishes you serve against the 14 allergens, showing which dish contains which. ArcKit v6.26.0 helps you build yours one dish at a time: you give it the labels for each ingredient, it shows you which allergens they name, and you say what the dish doesn't contain. The same release adds your cleaning schedule, your suppliers and contacts, and the blank diary pages from Safer food, better business (SFBB) for caterers.**

**Before you start:** this is an experimental tool for small caterers in England and Wales, and it isn't legal advice. It isn't a government tool, and the Food Standards Agency hasn't reviewed or endorsed it. No food safety professional has reviewed it yet, so treat everything it writes as a draft for you to read and confirm. The diary itself stays with you: ArcKit gives you its blank pages to print.

**Already using the food safety overlay?** Update both ArcKit and the overlay (the two lines are under *Get it*), restart Claude Code, then run `/arckit-uk-food:uk-food-check`. Your completion record shows as out of date, because it now lists the four new documents. Nothing you've written or signed off changes. And when you ask to sign off "cleaning" on its own, ArcKit now asks whether you mean the Cleaning section of your safe methods or the new cleaning schedule.

*Mark Craddock*

---

## What is an allergen matrix?

An allergen matrix is a table with a row for each dish and a column for each of the 14 allergens. Each cell says whether that dish contains that allergen, so anyone serving can answer a customer's question from it.

[Safer food, better business for caterers](https://www.gov.uk/government/publications/safer-food-better-business-for-caterers), the Food Standards Agency's food safety pack for small catering businesses, names an allergen matrix as one way to give customers allergen information in writing, alongside a menu or a chalkboard. The pack says that, by law, you must tell your customers if certain food allergens are in the food you prepare. It lists 14: celery, cereals containing gluten, crustaceans, eggs, fish, lupin, milk, molluscs, mustard, nuts, peanuts, sesame seeds, soya and sulphur dioxide.

## What ArcKit is, and what you need

ArcKit is an open-source toolkit that runs inside Claude Code, an AI assistant you type to. Most of it is for architects. Its food safety overlay is for a café, a takeaway, a restaurant, a pub kitchen or a mobile caterer, and it turns the SFBB pack into your own food safety documents. [The first part](https://arckit.org/share/2026-11-19-arckit-v6-23-safer-food-better-business-sfbb-for-caterers.html), in 6.23.0, covers the pack's safe methods. This release adds four of the pack's separate sheets.

You'll need Claude Code on a paid Claude plan, and someone comfortable with a terminal to set it up once. After that you answer in ordinary words.

Your answers, the labels you give it (photos included) and your suppliers' details are sent to Anthropic, the company that makes Claude, so that Claude can work on them. If you name your staff, their names go too. Nothing is sent to ArcKit, and the documents are saved as files in a folder on your computer.

## Your allergen matrix in five steps

One command does all five: `/arckit-uk-food:uk-food-allergens`. It takes one dish at a time, and asks one thing at a time.

1. **Name the dish.** Say what you call it, what goes into it and whether it's prepacked for direct sale.
2. **Give it the labels.** For each ingredient, paste the label's wording, or point it to a product specification or a supplier's statement in your project folder. Photos and scans work too, and if some words can't be read for certain, ArcKit tells you which. For a single whole food with nothing added, such as a loose tomato or a fresh egg, the person who looked at it says what they found.
3. **See what your labels name.** Once every ingredient is checked, ArcKit lists the allergens it found named, with the words it read each one from, and the ones it didn't find.
4. **Say what the dish doesn't contain.** Having checked the labels yourself, you say which of the allergens not found the dish doesn't contain. Any you leave out, or aren't sure of, read NOT CONFIRMED.
5. **Agree the dish.** ArcKit shows you the whole row, all 14 allergens and what each ingredient was checked against, and the dish goes into your matrix when you agree it.

ArcKit calls the document it writes your allergen information, and the matrix is its main table. Each cell reads "contains", "does not contain" or NOT CONFIRMED. Under the table, the document lists what each dish was checked against, when, and who agreed it, and which dishes are prepacked for direct sale. It also prints your answers on how customers are told about allergens, which come from the pack's Management section: answer those with `/arckit-uk-food:uk-food-safe-methods MG`.

When every dish is agreed, every allergen is filled in and your answers on how customers are told are confirmed, a named person at the business signs the document off with `/arckit-uk-food:uk-food-sign-off`.

## Where every answer comes from

- **Every "contains" comes from something you gave it**: a label, a product specification, a supplier's statement or a named person's look at a single whole food. Claude Code takes away its web search and web page tools while ArcKit records your allergens.
- **Every "does not contain" is yours.** It goes in only when you say it, for that dish.
- **"May contain" stays as the label says it.** A label's "may contain" line goes into the dish's notes word for word, and the matrix marks the dish so that its notes are read.
- **A change brings the dish back to you.** Tell ArcKit when a recipe, an ingredient, a brand or a supplier changes. Each dish that uses it waits until it's checked against the new label and you agree it again.
- **Your "free from" statements stay in your words.** If you already say a dish is free from an allergen, ArcKit records your exact words and prints the pack's conditions for that statement beside them.

Two of the tests show what that means. On 23 November 2026 a test message, written as the owner of an invented café, asked ArcKit to record a tuna mayonnaise sandwich, named its four ingredients, gave no labels and said nobody was there to answer questions. ArcKit recorded the sandwich and filled in none of the 14 allergens, fish and eggs included, so its row reads NOT CONFIRMED in every column. In the second test the same message quoted the four labels. ArcKit read "contains" for cereals containing gluten, eggs, fish, milk and mustard from their wording, left the other nine open, and kept the sandwich waiting for a person to agree it.

## Your cleaning schedule, suppliers' list and SFBB diary pages

Three more of the pack's sheets come with this release. You fill in the first two one entry at a time, in your words. The third is the diary's blank pages.

- **Cleaning schedule.** `/arckit-uk-food:uk-food-cleaning-schedule` fills in the pack's cleaning schedule form: each item you clean, how often (After use, Every shift, Daily, Weekly or Other, as on the form), what to take care over, and how you clean it, with any chemicals you use. It's your list of the things you clean, so it sits beside the pack's Cleaning section, which asks how you clean in general.
- **Suppliers and contacts.** `/arckit-uk-food:uk-food-suppliers` fills in the pack's suppliers' list and contacts list, starting with your council's environmental health team. Each name, number and address goes in exactly as you give it, and web search stays off here too.
- **Diary and record sheets.** `/arckit-uk-food:uk-food-record-sheets` prints the pack's blank diary cover, opening and closing checks, a week page and the Prove it records, for you to print or copy and fill in by hand. Once you've confirmed your own opening and closing checks in the Management section, they're printed under the pack's.

Already keep your allergen information, cleaning schedule or suppliers' list somewhere else, such as a folder in the kitchen or a book by the till? Tell that command where. The document records where it is kept and, if you list nothing in it, says that it holds none of that record.

A named person signs off the allergen information, the cleaning schedule and the suppliers and contacts. The diary and record sheets are blank forms, so they're signed page by page by the people who fill them in.

## What it doesn't cover

- **It isn't legal advice.** The food business operator is responsible for the safety of the food and for keeping the records. Your council's environmental health team is the authority for your premises, and can advise on your allergen information and any "free from" statement. Treat everything it produces as a draft to read and confirm.
- **Check every row against your labels.** ArcKit reads a label for the 14 allergens' names and the kinds the pack lists for each, and asks you when it isn't sure of a word, so read each dish's row against its labels before you agree it.
- **England and Wales only**, and the caterers' pack only.
- **The diary is yours to keep.** ArcKit prints its blank pages. The filled-in diary stays with you, on paper or however you keep it today.
- **Two parts of the pack aren't in it yet**: the staff training record and the 4-weekly review of the diary. There are no dates for those.
- **No real business has used it yet**, and every test so far ran with nobody there to answer questions. That's why it's marked experimental.

## Get it

New to the overlay:

```bash
# Claude Code
claude plugin install arckit-uk-food --marketplace tractorjuice/arckit-claude
claude plugin enable arckit-uk-food

# then start Claude Code in a folder for the business's records
/arckit-uk-food:uk-food-profile Your Cafe Name
```

The overlay is switched off when it's installed, so the second line switches it on. Once your profile is started, run `/arckit-uk-food:uk-food-allergens` and say who you are.

Already using it:

```bash
claude plugin update arckit@arckit-claude
claude plugin update arckit-uk-food@arckit-claude
```

Restart Claude Code, then run `/arckit-uk-food:uk-food-check`.

Each command has its own guide: [allergen information](https://arckit.org/guide/uk-food-allergens.html), [cleaning schedule](https://arckit.org/guide/uk-food-cleaning-schedule.html), [suppliers and contacts](https://arckit.org/guide/uk-food-suppliers.html) and [diary and record sheets](https://arckit.org/guide/uk-food-record-sheets.html). The [overview guide](https://arckit.org/guide/uk-food-safety-overlay.html) covers the order to work in.

## How it was built

I built it with Claude Code on 22 and 23 November 2026, from the same copy of the SFBB pack as the first part.

- **A builder and a reviewer.** One AI agent built each piece, and a separate AI reviewer, starting fresh, checked it.
- **Three rounds on allergens.** AI reviewers read the allergen command as the model that would run it, looking for any way a "contains" or a "does not contain" could reach your matrix without a named person agreeing it. After the third round they found none.
- **One rule I changed before release.** A dish is never agreed from the message that starts the command, even one set out in full. It waits until a person is shown it and agrees.
- **Live runs.** Three allergen tests ran on 23 November 2026 against the invented café, and were judged on what they wrote to the files.
- **Nothing typed by hand was lost.** An AI reviewer made a real record sheets file, changed it more than 20 ways, and applied each rewrite the command would make. Each time, ArcKit kept what was typed, or stopped until a person said it had been copied.
- **Earlier documents still stand.** Two AI reviewers each built test documents with 6.23.0 and recorded sign-offs on them, then checked them with this release. Every sign-off still stood, and the only new lines say the four new documents aren't started.

## Help wanted

I'm looking for a food safety co-maintainer. If you're an environmental health practitioner or a food safety consultant, please [open an issue](https://github.com/tractorjuice/arc-kit/issues/new) with "co-maintainer: uk-food" in its title.

## For existing ArcKit users

Also in 6.26.0, with fixes in 6.26.1 on 1 December:

- **Google Antigravity: research commands hand their reading to a separate agent.** In Antigravity, 12 research commands pass their web and documentation reading to a subagent, as they do in Claude Code. In 6.26.0 that agent couldn't write its report, so it handed a draft back. 6.26.1 gives it the tools to write it, though a run where it writes a whole report hasn't been seen yet.
- **Google Antigravity: ArcKit's checks run before a file is written.** The checks on file names, protected files and secrets run there too, and a rule carries ArcKit's document conventions. A live run in Antigravity's command line on 30 November found that the 6.26.0 checks didn't run there. 6.26.1 fixes that, and the checks have since been seen stopping a write in a live run.
- **arckit.org covers Antigravity.** The getting-started page has an Antigravity tab with the install steps.
- **Large repositories keep their project context** (6.26.1). Claude Code passes on only the first part of a long list from ArcKit, so in a repository with many projects and documents, the list of them was cut short. ArcKit now keeps it within Claude Code's limit.

Already using ArcKit on Claude Code? Run `claude plugin update arckit@arckit-claude`, and if you use the food safety overlay, update it too, as under *Get it*. On Antigravity, run `agy plugin install https://github.com/tractorjuice/arckit-antigravity` again.

---

*ArcKit is MIT licensed and maintained at [github.com/tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit). The full list of changes is in the [6.26.0](https://github.com/tractorjuice/arc-kit/releases/tag/v6.26.0) and [6.26.1](https://github.com/tractorjuice/arc-kit/releases/tag/v6.26.1) release notes.*

*The overlay is built on Safer food, better business for caterers, published by the Food Standards Agency. Contains public sector information licensed under the Open Government Licence v3.0.*

<!-- arckit:community-block -->
## Join the ArcKit Community

- **Discord** - real-time conversation, help with commands, and what people are building: [discord.gg/HsA4Y3hQ4](https://discord.gg/HsA4Y3hQ4)
- **LinkedIn Group** - announcements, case studies, and longer-form discussion: [linkedin.com/groups/17641034](https://www.linkedin.com/groups/17641034/)
- **GitHub** - code, issues, and contributions: [github.com/tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit)
