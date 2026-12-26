---
name: architecture-workflow
description: "Recommends which /arckit:* commands to run, and in what order, for a new or in-flight architecture project. Works out jurisdiction, project type, stage and goal from the request and the project's existing artefacts, asks only about what it cannot work out, and starts the plan at the first step not yet done. Backs /arckit:start. Not needed when the user has already named the command they want, or is asking about the content of an artefact rather than the sequence."
paths:
  - "projects/**"
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

# Architecture Workflow

Works out what a project needs and recommends a command sequence for it, starting from the first step not yet done.

<HARD-GATE>
Do NOT run any `/arckit:*` commands during this process. Your only output is a recommended command plan. The user decides when and what to execute. This applies regardless of how simple the project seems.
</HARD-GATE>

## Anti-Patterns

- **Re-asking what is known.** "UK Government AI chatbot, we have requirements, need the business case" answers every planning question. Asking again wastes the user's turn.
- **Recommending finished work.** A command whose artefact already exists in the project is not a next step.
- **Running everything.** A 30-command list helps nobody. A compliance review needs about six commands, not thirty.
- **Dropping the checks.** Inferring facts doesn't skip governance: the jurisdiction's mandatory commands and every prerequisite stay in the plan.

## Step 1: Read the context (no questions)

1. The request (`$ARGUMENTS` from `/arckit:start`, or the user's message).
2. The ArcKit Project Context added at session start, or failing that `projects/`: each project, its `ARC-*` artefacts and their status, its `external/` documents, and the global principles (`projects/000-global/ARC-000-PRIN-*`).
3. The governance framework option (the Project Context's options block, or `.arckit/config.json`).
4. Which ArcKit overlays are installed (regional, sector or method commands beyond the core set).

With several projects and none named or described in the request, give each project one line with its next missing step and stop; the user re-runs naming one. A request describing something no project matches is a new project.

## Step 2: Fill the planning facts

Each fact changes the plan. Take it from the first source that settles it.

| Fact | Changes | Settled by | Default |
|------|---------|------------|---------|
| **Jurisdiction and sector** | Base path | Request (a department, "MOD", a country, "private sector"); governance framework (`UK Gov` → UK Gov path; `UAE Federal`, `AT Gov` → standard path plus `arckit-uae`, `arckit-at`); existing artefacts (TCOP, AIPB, ATRS → UK Gov; SECD-MOD, JSP936 → Defence; an overlay's documents → that overlay) | Standard path |
| **Project type** | Modifiers | Request ("model", "chatbot", "data platform", "migration", "procurement"); REQ and existing AI or data artefacts (AIPB, ATRS, DATA, DSCT) | New system build, no modifier |
| **Stage** | Where the plan starts | Existing artefacts. Work the user says is held elsewhere counts, with a note to put it in `external/` so the command that would write it can read it | Just starting |
| **Goal or decision at hand** | Scope | Request ("business case", "pick a vendor", "assess", "review before the gate") | Full lifecycle from the current stage |
| **Timeline** | Depth | Request ("urgent", "by March", "programme") | Months: full path, optional commands noted |

Compliance frameworks, procurement route and strategic analysis aren't planning facts: the path files list them per jurisdiction, and the commands that need a route or a framework ask for it themselves.

A **gap** is a fact no source settles whose default could change the base path, a modifier or the starting phase. A **conflict** is two sources that disagree: the request says MOD but the framework is `UAE Federal`, or the user says "just starting" but `ARC-001-REQ` exists.

- On stage, artefacts win: note the conflict, plan from what exists, don't ask.
- On any other conflict, ask, recommending the request's value, the more specific source.
- Timeline is never worth a question on its own; ask about it only beside another one.

## Step 3: Ask only about gaps and conflicts

Follow the interview pattern (`references/interview-pattern.md`, two levels above this skill):

- State each inference in one line with its source (`Jurisdiction: UK Government (request names DWP)`).
- No gaps and no conflicts: ask nothing.
- Otherwise put every gap and conflict in a **single AskUserQuestion call** (at most four, in the table's order), each with exactly one **(Recommended)** option: the default, or for a conflict the request's value. Headers: `Jurisdiction`, `Project type`, `Goal`, `Timeline`.
- An unanswered question, or a run with no question tool (headless, a subagent, another runtime), takes its default. Don't re-ask and don't stop.

## Step 4: Build the plan

**Base path:**

| Jurisdiction | Path |
|--------------|------|
| Private sector, or public sector outside the UK | [standard-path.md](references/standard-path.md) |
| UK Government (civilian) | [uk-gov-path.md](references/uk-gov-path.md) |
| UK Defence | [defence-path.md](references/defence-path.md) |

An installed overlay for the jurisdiction or sector adds its commands to the phase they belong to.

**Modifiers:** AI/ML adds [ai-ml-path.md](references/ai-ml-path.md); a data platform adds [data-path.md](references/data-path.md); both can apply.

**Scope:** full lifecycle shows every phase from the current stage; a specific deliverable shows its phase and its prerequisites; a compliance check shows the compliance phase; weeks shows the path's minimum viable list; quarters adds the optional commands.

**Skip finished work.** Drop every command whose artefact exists in the project, and `/arckit:principles` when `ARC-000-PRIN` exists. List them once under *Already in place*; a DRAFT among them goes under *Finish first*. Keep each missing prerequisite of a recommended command ahead of it, even when it belongs to an earlier phase.

### Plan Output Format

```text
Recommended Command Sequence
=============================

Based on: UK Government (request) · AI/ML (request) · requirements in place (ARC-001-REQ) · business case next (request)
Already in place: principles, stakeholders, requirements
Finish first: ARC-001-RISK-v1.0 (DRAFT)

Phase 2: Business Justification
  1. /arckit:sobc — HM Treasury Green Book 5-case model

Phase 3: Design & Analysis
  2. /arckit:datascout — Discover UK Gov open data sources
  ...

[Total: N commands across M phases · Estimated duration: X-Y months]
Assumptions: Timeline: months (default; not asked)

Run commands in order. Each command will guide you through its process.
```

Leave out the *Already in place*, *Finish first* and *Assumptions* lines when empty. End with one line inviting changes; don't ask a follow-up question.

## ArcKit Integration

`/arckit:start` invokes this skill; users also reach it by asking how to start or what to run next. For the full command dependency matrix see `DEPENDENCY-MATRIX.md`, and for workflow diagrams `WORKFLOW-DIAGRAMS.md`, both in the user's project root (installed by `arckit init`).
