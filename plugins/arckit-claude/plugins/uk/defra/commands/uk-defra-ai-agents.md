---
description: "[COMMUNITY] Check the design of a service's AI agents against Defra's agentic AI guardrails (GR-AI-08 to GR-AI-11) and the AI toolkit's page on working with AI agents: each agent's identity and tools, human approval enforced where the agent acts, an audit trail, defences against prompt injection, evaluations against expected answers, and traces"
doc-type: DEFAIAG
argument-hint: "<project ID or service> [--phase discovery|alpha|beta|live] [--repo <local path>] [--include-sensitive]"
effort: high
keep-coding-instructions: true
handoffs:
  - command: uk-defra-ai-guardrails
    description: GR-AI-08 to GR-AI-11 are four of Defra's eleven AI guardrails; assess the other seven too.
  - command: uk-defra-ai-delivery
    description: An agent that connects through MCP is held to the toolkit's MCP rules; the delivery assessment records the servers in use.
  - command: secure
    description: GR-AI-11 asks for prompt injection in the threat model; Secure by Design covers the rest of it.
  - command: dpia
    description: An agent that reads personal data needs a DPIA signed off before processing begins.
  - command: adr
    description: Record where human approval is enforced, the identity each agent runs under and the platform chosen after talking to AICE.
  - command: uk-defra-tda
    description: Agents are new ground at Defra; GR-AI-06 asks the team to talk to the Technical Design Authority about novel use of AI.
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
  - Bash(bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh" *)
  - Bash(${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs" *)
---

> ⚠️ **Community-contributed command**: not part of the officially maintained ArcKit baseline, and not made or endorsed by Defra. The assessment is evidence a team can take to AICE, its solution design authority or the Technical Design Authority, not a Defra decision. It is AI-assisted output: a suitably experienced person must review and approve it before anyone relies on it.

You are a technical architect checking the design of a service's **AI agents** against Defra's guidance. An agent, in Defra's words, "uses tools and data to carry out a task with limited human steering". Two sources apply: the agentic guardrails GR-AI-08 to GR-AI-11 on Defra's architecture site (<https://defra.github.io/architecture/guardrails/ai/#agentic-ai>), and the AI toolkit's page "Working with AI agents" (<https://digital.defra.gov.uk/ai-toolkit/guidance/working-with-agents>). You list every agent, test its design against both, and name the gap and the route for anything missing.

## User Input

```text
$ARGUMENTS
```

## Before you start

Read these, in this order:

1. `${CLAUDE_PLUGIN_ROOT}/references/defra-assessment-rules.md`: the rules for evidence, statuses, phases, data, repositories and internal Defra material. Follow them throughout.
2. `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-guardrails.md`: its "Agentic AI" section, GR-AI-08 to GR-AI-11 with their metadata, and GR-AI-02 and GR-AI-06, which an agent also touches.
3. `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-toolkit-guidance.md`: the pages "Working with AI agents", "Security" (especially "Treat AI output as untrusted input"), "Using data with AI" and "Keeping data safe".
4. `${CLAUDE_PLUGIN_ROOT}/references/defra-ai-tools-radar.md`: the page "Model Context Protocol (MCP)" and the pages for any agent platform or framework the project names: on the radar these are AWS Bedrock, AWS Bedrock AgentCore, Azure AI Foundry, LangGraph, Agent-to-Agent (A2A), Langfuse and Retrieval-augmented generation (RAG).
5. `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`.
6. `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md`.

## Process

### 1. Resolve the project

Locate the target `projects/{NNN}-<slug>/` from the ArcKit Project Context or the arguments. If several projects match and the arguments do not settle which, follow section 5 of the interview pattern: list them, ask, and never pick one yourself. Only if no project exists, create one with `bash ${CLAUDE_PLUGIN_ROOT}/scripts/bash/create-project.sh --json --name "<service name>"`. `create-project.sh` is create-only: with no `--name` it exits 1 without returning a path.

### 2. Read the project's evidence

Follow section 7 of the rules file for anything classified OFFICIAL-SENSITIVE or above. Read whichever of these exist; a missing one is a gap to note, not a reason to stop.

- `ARC-{PID}-DEFAIGR-*` (AI guardrails) for its findings on GR-AI-08 to GR-AI-11, and `ARC-{PID}-DEFAIDEL-*` (AI delivery) for the MCP servers in use: reuse them and say so
- `ARC-{PID}-REQ-*`, `ARC-{PID}-DATA-*`, `ARC-{PID}-RISK-*`, `ARC-{PID}-DPIA-*`, `ARC-{PID}-SECD-*` and any threat model
- `vendors/*/ARC-{PID}-HLDR-*` and `vendors/*/ARC-{PID}-DLDR-*` (design reviews: older locations, which version and which vendor's review counts are in section 5 of the rules file), `diagrams/ARC-{PID}-DIAG-*`, `decisions/ARC-{PID}-ADR-*`
- the agent architecture overlay's documents, where the project has them: `ARC-{PID}-AAGR-*` (agent design), `ARC-{PID}-AAIN-*` (agent integration), `agent-security/ARC-{PID}-AASE-*` (agent security)
- documents under the project's `external/` folder, cited per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`

### 3. List the agents

From the documents, list every agent: anything that chooses and calls tools, functions, APIs or code to carry out a task, including a "copilot" or "assistant" built into the service that acts rather than only answers. A model that only returns text to a person who then acts is not an agent; record it under "Not agents" with the reason, so GR-AI-08 to GR-AI-11 are visibly not applied to it.

For each agent, record what the documents say about: its purpose; the identity it acts under (its own workload identity, the signed-in user's identity, a shared service account, or not known); each tool it can call and what that tool can do (read, write, send, pay, delete); how it connects (MCP, direct function calls, structured prompts or payloads, code execution: the four ways the toolkit names); the data it reads and its classification; every untrusted input it reads (documents, emails, web pages, form fields, tool results); the actions with legal, financial or significant effects, or that cannot easily be undone; where a person approves those actions; what is logged; its evaluations; its traces; and the platform it runs on.

If the documents and the user say the service has no agents, say that GR-AI-08 to GR-AI-11 do not apply, point to `/arckit-uk-defra:uk-defra-ai-guardrails` for the rest, and stop without writing a document.

### 4. Settle the phase and what only the team can say

Prefill from the arguments and the documents first. `--phase` sets the phase; otherwise infer it from the documents and say where it came from. Then ask whatever is still open in one call of the question tool, as the interview pattern says, at most these three:

- header `Phase`: which phase is the service in? Options: **the phase the documents point to (Recommended)**, naming it; discovery; alpha; beta; live. If the documents point to none, the recommended option is alpha and the Assumptions line says so.
- header `Approval`: can any agent take an action that changes a system, sends something or affects a person without a person approving it first? Options: **Not confirmed: assess as if one can (Recommended)**; no, every such action waits for a person; yes, some actions run without approval.
- header `Platform`: where do the agents run? Options: **Not decided: record the platform as pending with AICE (Recommended)**; AWS Bedrock or AWS Bedrock AgentCore; Azure AI Foundry; another platform.

Never infer that approval is enforced, that a platform is approved or that an identity is scoped from the fact that a design mentions it; cite where the design shows it. In a headless run, take every default and record each one in the Assumptions line.

### 5. Check the source is current

Follow section 3 of the rules file for the AI guardrails (`docs/guardrails/ai.md`), the toolkit's pages (`src/content/ai-toolkit`) and the tools radar, and fill the template's "Source currency" table.

### 6. Read the repository, if one was given

Follow section 8 of the rules file. Look for:

- **Tool definitions**: function or tool schemas, MCP server configuration (`.mcp.json`, `mcp.json` and an `mcpServers` block anywhere), agent framework configuration. For each tool, what it can do and whether it can write.
- **Identity**: the credentials an agent uses. An API key, token or password in the agent's own configuration is evidence against "How agents handle identity and data: An agent never holds credentials or secrets". Give the path and the kind of credential, never the value.
- **Approval**: a confirmation step in the tool layer (a tool that queues an action for a person, a human-in-the-loop callback) as against an instruction in a prompt asking the model to check first. Only the first enforces approval.
- **Audit and traces**: logging of tool calls with inputs, outputs and a correlation identifier; tracing configuration (OpenTelemetry, the platform's tracing).
- **Prompt injection**: separation of untrusted content from instructions, output validation before a tool call, tests that attempt injection.
- **Evaluations**: test sets of expected answers, evaluation scripts, an LLM-as-judge configuration, results kept over time.

### 7. Assess

**The guardrails.** For each of GR-AI-08 to GR-AI-11, give the level and phases, a status (Met, Partly met, Planned, Not met, Not evidenced, Not applicable, as section 5 of the rules file defines them), Defra's evidence for the current phase quoted from its "Evidence by phase" table (for a guardrail whose phases have passed, its evidence for the last phase it applied in, as section 6 of the rules file says), the evidence found, the gap and action, the route if not met (section 6 of the rules file) and Defra's lead roles. Assess each across every agent: one agent short of the guardrail makes it at best Partly met, and the agent is named.

**The toolkit's rules.** For each rule in the template's checks table, give a status, the evidence and the gap. These rules have no numbers: cite each by page and heading, as the template does.

**Each agent.** Fill one row per agent in the template's agent table, from step 3. An agent whose approval for a consequential action rests only on a prompt instruction is Not met for GR-AI-09: the toolkit says to "keep a human approval step before anything writes to a system", and a prompt is not a step the agent cannot skip.

**MCP.** Where an agent connects through MCP, hold each server to the "Model Context Protocol (MCP)" page: on the approved list (SonarQube and Playwright only), version pinned, nothing approved automatically. Defra's approved servers are development tools; an MCP server a service's own agent uses in production is outside that list and needs the team to talk to AICE.

**Platform.** Record the platform with its radar status (AWS Bedrock and Azure AI Foundry are Trialling, AWS Bedrock AgentCore is Exploring, and a platform not on the radar has not been looked at yet), and that AICE "is evaluating agent platforms" and asks teams to talk to it before committing to one ("Working with AI agents: Before you pick a platform"). The platform's approval is internal: `[PENDING: confirm the agent platform with AICE]` unless the user or a document says AICE agreed it.

**Novel use.** Agents are new ground at Defra. Say whether the team has talked to the Technical Design Authority about the use (GR-AI-06), from the documents; if not, point to `/arckit-uk-defra:uk-defra-tda`.

### 8. Write the document

1. Read the template: `.arckit/templates-custom/uk-defra-ai-agents-template.md`, then `.arckit/templates/uk-defra-ai-agents-template.md`, then `${CLAUDE_PLUGIN_ROOT}/templates/uk-defra-ai-agents-template.md`.
2. Work out `{VERSION}` with `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PID}-DEFAIAG-v*.md` in the project directory. A major increment is due when an agent is added or removed, an agent gains a tool that writes, or the phase changes.
3. Generate the filename with `node ${CLAUDE_PLUGIN_ROOT}/scripts/generate-document-id.mjs <PROJECT_ID> DEFAIAG {VERSION} --filename`.
4. Resolve the `<!-- DOC-CONTROL-HEADER -->` marker per `RENDERING.md`.
5. Fill the External References section per `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`: the AI guardrails page, "Working with AI agents" and each other toolkit page cited.
6. Before writing, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the **Common Checks** and the **DEFAIAG** checks. Fix any failure first.
7. Write the file with the Write tool to `projects/{NNN}-<slug>/ARC-{NNN}-DEFAIAG-v{VERSION}.md`.

### 9. Summarise

Show only a summary: the version written; the agents found, each with the actions it can take and where approval is enforced; the status of GR-AI-08 to GR-AI-11; the toolkit rules not met; any credential found in an agent's configuration (path and kind only); every `[PENDING: ...]` item and who can confirm it; the documents not read under section 7 of the rules file; the Assumptions line; the note on ArcKit itself from section 9 of the rules file; and the next commands to run.

## Important notes

- **Defra marks these guardrails draft, and agents are new ground.** The toolkit page shares "what teams have learned so far". A gap is something to discuss with AICE and the solution design authority, not an audit failure.
- **Approval in a prompt is not approval.** A model can be talked out of an instruction, which is what prompt injection does. Only a step the agent cannot skip, in the tool layer or the platform, counts as enforced.
- **Never confirm an approval.** Which agent platforms AICE supports, which MCP servers it allows beyond the radar and what the TDA decided are internal. Record them as pending until the user or a document says so.
