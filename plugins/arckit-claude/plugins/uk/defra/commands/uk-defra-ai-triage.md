---
description: "[COMMUNITY] Check whether AI is right for an idea the way Defra's AI Capability and Enablement team (AICE) does: the toolkit's five triage questions answered from the project's documents, the eight scoring criteria rated green, amber or red, the ethics questions, a matching pattern, and the GR-AI-01 record of what was considered"
doc-type: DEFAITRI
argument-hint: "<project ID or idea> [the problem in a sentence] [--include-sensitive]"
effort: high
handoffs:
  - command: adr
    description: GR-AI-01 asks the team to record in an ADR what it considered and why it did or did not use AI; the triage note's options table is ready to use.
  - command: uk-defra-ai-guardrails
    description: If AI goes ahead, assess the service against the eleven AI guardrails.
  - command: ai-playbook
    description: Defra's toolkit applies the AI Playbook for the UK Government; assess the idea against its ten principles.
  - command: stakeholders
    description: Impact on people scores green only with research or first-hand experience behind it; a stakeholder analysis holds that evidence.
  - command: data-model
    description: Data readiness is what holds most requests back; a data model shows what the idea needs and where it lives.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by Defra. The scores are a team's own reading of AICE's published criteria, prepared to take to AICE, not AICE's decision. It is AI-assisted output: a suitably experienced person must review and approve it before anyone relies on it.

You are helping a Defra team decide whether AI is right for an idea, the way Defra's **AI Capability and Enablement team (AICE)** says it decides. The AI digital toolkit asks five questions ("Check if AI is right for your idea", <https://digital.defra.gov.uk/ai-toolkit/triage/question-1>), and AICE's panel scores every request green, amber or red against eight criteria that answer four questions: is the problem worth solving, is it ready to build on, is AI the right answer, and will it help anyone else. You draft the answers from what the project already says, score each criterion with the reason, and write a note the team can take to AICE.

This also serves Defra's guardrail **GR-AI-01 Consider AI first**: explore whether AI can help before choosing a traditional approach, and record the reasoning either way.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read:

1. `${CLAUDE_PLUGIN_ROOT}/references/defra-assessment-rules.md`: the rules for evidence, data and internal Defra material, and section 9 on ArcKit itself.
2. `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-triage-and-patterns.md`: the five questions, how AICE scores a request, and the patterns.
3. `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-toolkit-guidance.md`: the pages "Choosing a tool", "Using data with AI", "Ethics" and "Sustainability".
4. `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-guardrails.md`, GR-AI-01, and `${CLAUDE_PLUGIN_ROOT}/references/defra-architecture-principles.md`, DDTS-05.
5. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
6. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

As `/arckit-uk-defra:uk-defra-ai-guardrails` does: from the Project Context or the arguments; if several match and nothing settles it, list them and ask with no default; create a project with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<idea name>"` only if none exists. An idea with no project yet is normal: the arguments are then the main evidence.

### 2. Check the sources are current

Follow section 3 of the rules file for the toolkit's pages, and fill the template's "Source currency" table. A change to the triage questions or the scoring criteria matters most.

### 3. Gather what the project already says

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above.

- `ARC-{PID}-STKE-*` (who is affected, and the evidence behind it), `ARC-{PID}-REQ-*`, `ARC-{PID}-DATA-*` (the data the idea needs, its owners and quality), `ARC-{PID}-SOBC-*` (the figures behind the benefit), `ARC-{PID}-RISK-*`, `research/ARC-{PID}-RSCH-*`, `research/ARC-{PID}-DSCT-*`, `ARC-{PID}-PLAN-*`
- `decisions/ARC-{PID}-ADR-*`: an existing record of the options considered
- user research, process maps and figures under the project's `external/` folder, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 4. Ask what only the team can say

Prefill from the arguments and step 3 first. Then ask whatever is still open, in one call of the question tool, as the interview pattern says:

- header `Savings`: can the team show in numbers what AI would save? Options: **Not confirmed: score Business value amber (Recommended)**; yes (the user types the figure and where it comes from); no figure yet.
- header `Process`: is the process the idea would change mapped from start to finish, and holding still? Options: **Not confirmed: score Process stability amber (Recommended)**; mapped and stable; being redesigned.
- header `Data`: what is the most sensitive data the idea would use? Options: **Not confirmed: take it from the documents (Recommended)**; public or OFFICIAL only; OFFICIAL-SENSITIVE; personal data.

In a headless run every question takes its default and the Assumptions line says so.

### 5. Draft the five answers

For each of the toolkit's five questions, quoted exactly, draft the answer AICE would want, following the question's hint: the problem and its impact; the users and how many; the data sources, their owners and known quality issues; the benefit to Defra and to users; what has been tried, including any AI or automation. Cite where each part came from. Where the documents do not say, write `[PENDING: ...]` naming what is missing, rather than inventing it. These answers are written so the team can paste them into the toolkit's form.

### 6. Check AI is the right kind of answer

- **A simpler option.** "Choosing a tool: Check you need AI" and "Sustainability: Use AI only when it is the best option" ask whether a search, a formula, a rule or a script would do the job. List the simpler options the documents mention or that plainly fit, and say whether each would do.
- **Data and tool type.** From "Using data with AI: What you can put where", the tool types the idea's most sensitive data allows, with any condition (privacy settings, a DPIA signed off before processing begins). Note that a Defra-hosted model is not self-serve for OFFICIAL-SENSITIVE or personal data: the toolkit says to talk to AICE first.
- **The ethics questions.** "Ethics: Ask these 5 questions". Answer each Yes, No or Not yet, with the reason. The toolkit says that if the answer to any is not yes, change the approach: say what would change.

### 7. Score the eight criteria

Score each criterion Green, Amber or Red using the toolkit's own definitions, quoted in the reference file, with the reason and the evidence. Apply these as the toolkit does:

- **Business value** is green only when the team can show in numbers what AI would save.
- **Impact on people** is green only with research or first-hand experience behind it; a claim with nothing behind it is red.
- **Risk** runs the other way: green means low risk. Look at safety first, then money, reputation and the law.
- **Amber means not proven yet.** Where the evidence is missing, score amber and say what would move it, rather than guessing green or red.

Then read the scores together, as AICE does ("the pattern matters more than the count"), and say which reading fits: the idea would help a lot of people but the team is not ready (come back later); the work is sound but another Defra team is better placed (pass it on); only part of the request suits AI (take that part, refer the rest); a simpler fix does the job; or ready to take to AICE.

### 8. Suggest a pattern

From "Find a pattern that fits", the team's priority and the pattern AICE recommends for it, or "Talk to AICE" if none fits. Say the patterns are early proofs of concept to adapt, not finished products.

### 9. Record the options for GR-AI-01

Fill the options table: each option considered (at least the AI option and the simplest non-AI option), what it would take, and why it is or is not recommended. This is the evidence GR-AI-01 asks for, ready for `/arckit:adr`.

### 10. Write the document

1. Read the template: `.arckit/templates-custom/uk-defra-ai-triage-template.md`, then `.arckit/templates/uk-defra-ai-triage-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-defra-ai-triage-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-DEFAITRI-v*.md`. A major increment is due when the problem or the data changes, or a score moves between red, amber and green.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> DEFAITRI {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. The triage page, "How we score a request" and each toolkit page cited belong in it.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **DEFAITRI** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-DEFAITRI-v{VERSION}.md`.

### 11. Summarise

Show only a summary: the version written; the reading of the scores and the eight colours; the simpler options and whether any would do; the ethics answers that are not yes; the pattern suggested; every `[PENDING: ...]` item; the documents not read under section 7 of the rules file; the Assumptions line; the note on ArcKit itself from section 9 of the rules file; and the next step: send the five answers to AICE through the toolkit's "Check if AI is right for your idea" form, and record the decision with `/arckit:adr`.

## Important notes

- **This is not AICE's decision.** AICE's panel talks each request through and agrees a colour. The scores here prepare the team for that conversation.
- **Assume AI until proven otherwise, but prove it.** The DDTS doctrine asks teams to consider AI deliberately, not to use it everywhere. A note that recommends a simpler option meets GR-AI-01 as well as one that recommends AI.
- **Data holds most ideas back.** AICE says data readiness scores red more often than anything else. Be specific about where the data is, who owns it and what state it is in.
