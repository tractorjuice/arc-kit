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

A request describing something no project matches is a new project. With several projects and none named or described in the request, list each with its next missing step, then use the AskUserQuestion tool to ask which, offering them as the choices with none marked as recommended (`${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`, section 5). With no answer, or in a run with nobody to answer, stop there: do not pick one.

## Step 2: Fill the planning facts

Each fact changes the plan. Take it from the first source that settles it.

| Fact | Changes | Settled by | Default |
|------|---------|------------|---------|
| **Jurisdiction and sector** | Base path | Request (a department, "MOD", a country, "private sector"); existing artefacts (SECD-MOD or JSP936 → Defence, else TCOP, AIPB, ATRS or SVCASS → UK Gov; an overlay's documents → that overlay); only when no artefact engages a regime, the governance framework (`UK Gov` → UK Gov path; `UAE Federal`, `AT Gov` → standard path plus `arckit-uae`, `arckit-at`) | Standard path |
| **Project type** | Modifiers | Request ("model", "chatbot", "data platform", "migration", "procurement"); REQ and existing AI or data artefacts (AIPB, ATRS, DATA, DSCT) | New system build, no modifier |
| **Stage** | Where the plan starts | Existing artefacts; with none, a stage the request states ("we've done discovery"), taken at its word with a note to put that work in `external/` so the command that would write it can read it. Never asked | Just starting (an assumption) |
| **Goal or decision at hand** | Scope | Request ("business case", "pick a vendor", "assess", "review before the gate") | Full lifecycle from the current stage |
| **Timeline** | Depth | Request ("urgent", "by March", "programme") | Months: full path, optional commands noted |

Compliance frameworks, procurement route and strategic analysis aren't planning facts: the path files list them per jurisdiction, and the commands that need a route or a framework ask for it themselves.

A **gap** is a fact no source settles whose default could change the base path, a modifier or the starting phase. A **conflict** is the request disagreeing with the artefacts: it says MOD but the project holds a UAE overlay's documents, or it says "just starting" but `ARC-001-REQ` exists.

- On stage, artefacts win: note the conflict and plan from what exists.
- On any other conflict, ask, recommending the request's value, the more specific source.
- The governance framework is a user option that applies in every repository, so it never conflicts: the request or the artefacts override it, interactive or headless, and the inference line says so (`Jurisdiction: UK Government (ARC-001-TCOP; framework option UAE Federal not used)`).
- Timeline is never worth a question on its own; ask about it only beside another one.

## Step 3: Ask only about gaps and conflicts

Follow `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`:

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

**Skip finished work.** Drop a command when the project holds its artefact and its doc type is single-instance (one per project: REQ, STKE, RISK, SOBC, DATA and the like), and `/arckit:principles` when `ARC-000-PRIN` exists. List them once under *Already in place*; a DRAFT among them goes under *Finish first*. Don't drop:

- a multi-instance command (`MULTI_INSTANCE_TYPES` in `${CLAUDE_PLUGIN_ROOT}/config/doc-types.mjs`: ADR, DIAG, research, Wardley maps and others), which writes a new numbered document each run: recommend the next one where the plan needs it;
- a review repeated per gate or per design (`/arckit:hld-review`, `/arckit:dld-review`, `/arckit:service-assessment` at alpha, beta and live) while a gate or design it covers is still ahead.

Keep each missing prerequisite of a recommended command ahead of it, even when it belongs to an earlier phase.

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
