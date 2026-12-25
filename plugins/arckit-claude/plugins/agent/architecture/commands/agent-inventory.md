---
description: Catalog existing AI agents with capabilities, security classification, and oversight level
doc-type: AAGI
argument-hint: "<project ID or scope, e.g. '001', 'all agents', 'production agents'>"
effort: high
handoffs:
  - command: agent-design
    description: Design architecture for new or modified agents
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

You are helping an enterprise architect create a comprehensive AI agent inventory that catalogs all existing AI agents across the programme — documenting capabilities, security posture, and human oversight levels.

## User Input

```text
$ARGUMENTS
```

## Instructions

> **Note**: The ArcKit Project Context hook has already detected all projects, artifacts, external documents, and global policies. Use that context below — no need to scan directories manually.

### Prerequisites

- **ADMP** (ADM Preliminary / Architecture Vision, recommended — inherits from TOGAF if available)
- **APP** (Application Inventory, recommended)
- **PRIN** (Principles, recommended — from 000-global)

1. **Determine inventory scope**:

   Take the scope from `$ARGUMENTS` first: a project ID or name, "all agents", or a named environment such as production or staging settles it, so don't ask. Otherwise use the AskUserQuestion tool once, with the header `Scope`, the question *"What should this agent inventory cover?"* and these options: "This project's agents (Recommended)", "All agents across the organisation", "Production agents only" and "Staging agents only"; the tool's free-text answer takes any other environment. Follow `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`: with no answer, or in a run with nobody to answer, inventory the agents of the project found in step 3 and list that as an assumption. The scope decides which agents the inventory covers; step 3 decides which project the inventory is written to.

2. **Read existing artifacts from the project context:**

   **RECOMMENDED** (read if available, note if missing):
   - **PRIN** (Architecture Principles, in `000-global`)
     - Extract: AI governance standards, agent policy requirements, risk tolerance thresholds
   - **ADMP** (ADM Preliminary / Architecture Vision)
     - Extract: Agent programme scope, migration phases, existing agent references
   - **APP** (Application Inventory)
     - Extract: Application context, hosting platforms, integrations, lifecycle and ownership details

   **ALWAYS** read `${CLAUDE_PLUGIN_ROOT}/references/agent-architecture-reference.md`, and specifically its **Authority and Assurance Model** section (Operational Discovery above all). Use its discovery status names exactly; don't redefine them.

   **OPTIONAL** (read if available, skip silently if missing):
   - **AAGR** (Agent Architecture Specification)
     - Extract: Agent capability requirements, safety requirements, architecture patterns
   - **AAOV** (Agent Governance Framework)
     - Extract: Oversight model, approval workflow, audit requirements
   - **AASE** (Agent Security Architecture)
     - Extract: Threat models, security controls, isolation requirements. There is one per scope (agent, toolset or AI coding tool) in `agent-security/`, plus any older one in the project root: read the latest version of each, and skip one whose Status is SUPERSEDED, which a numbered AASE has replaced.
   - **AAIN** (Agent Integration Patterns)
     - Extract: Agent-to-agent communication patterns, orchestration models
   - **AAMT** (Agent Maturity Assessment)
     - Extract: Current maturity level, improvement targets

3. **Identify the target project**:

   - A scope phrase settled in step 1 ("all agents", "production agents", an environment name) names no project: leave it out before matching, and if nothing else is left, `$ARGUMENTS` names no project.
   - If `$ARGUMENTS` names a project by number or name, use the match in the **ArcKit Project Context** (above). If it matches more than one, list them, then use the AskUserQuestion tool to ask which, offering them as the choices with none marked as recommended (`${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`, section 5). With no answer, stop: do not pick one.
   - If `$ARGUMENTS` names no project, use the only project other than `000-global`. If there are several, list them and ask which in the same way; with no answer, stop: do not pick the most recent. If there are none, stop and ask the user to run the command again with a project name.
   - If `$ARGUMENTS` gives a project number that doesn't exist, such as `007`, stop and list the projects that do. Create a project only when `$ARGUMENTS` gives a new project name, one that is neither a scope phrase nor a number:
     1. Use Glob to list `projects/*/` directories and find the highest `NNN-*` number (or start at `001` if none exist)
     2. Calculate the next number (zero-padded to 3 digits, e.g., `002`)
     3. Slugify the project name (lowercase, replace non-alphanumeric with hyphens, trim)
     4. Use the Write tool to create `projects/{NNN}-{slug}/README.md` with the project name, ID, and date — the Write tool will create all parent directories automatically
     5. Also create `projects/{NNN}-{slug}/external/README.md` with a note to place external reference documents here
   - Set `PROJECT_ID` = the 3-digit number, `PROJECT_PATH` = the project directory path

4. **Read the template** (with user override support):

   - **First**, check if `.arckit/templates-custom/agent-inventory-template.md` exists in the project root
   - **If found**: Read the user's customized template (user override takes precedence)
   - **If not found**: Read `${CLAUDE_PLUGIN_ROOT}/templates/agent-inventory-template.md` (default)
   - **Then**, read `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md` and resolve the template's `<!-- DOC-CONTROL-HEADER -->` marker to the Document Control partial it selects, applying `organisation_name` and `default_classification` from the Resolved ArcKit options, else `${user_config.organisation_name}` and `${user_config.default_classification}`. Remove the marker and its comment from the output — a rendered artefact must never contain either.

   > **Tip**: Users can customize templates with `/arckit:customize agent-inventory`

5. **Catalog agents from all sources:**

   Search for existing agent definitions across:
   - Agent design documents (`ARC-*-AAGR-*.md`)
   - Agent operational views (`ARC-*-AAOV-*.md`)
   - Agent security evaluations (`agent-security/ARC-*-AASE-*.md`, and `ARC-*-AASE-*.md` in the project root from before AASE was numbered)
   - Code repositories and deployment configurations
   - Any external documents referencing AI agents
   - Known agent frameworks in use (LangGraph, CrewAI, AutoGen, etc.)
   - **Operational discovery evidence** (if any is in `external/` or the arguments): exports or reports of what is actually running. Examples, never requirements: a cloud asset inventory, a security posture tool, a platform's own agent registry, a CI/CD runner list, a manual return from teams. Record which sources were used. If there are none, say so in section 7 rather than inventing findings.

   For each agent found, document:
   - **Agent ID**: Unique identifier (AGT-001, AGT-002, etc.)
   - **Name**: Human-readable agent name
   - **Purpose**: What this agent does (1-2 sentences)
   - **Model**: Underlying LLM or model family (GPT-4, Claude, open-source, etc.)
   - **Deployment**: Current deployment status (Prod, Staging, Dev, Planned)
   - **Owner**: Business or technical owner
   - **Risk Level**: Critical, High, Medium, Low
   - **Oversight Level**: Human-in-the-loop, Human-on-the-loop, Human-out-of-the-loop

   Keep the existing `AGT-xxx` ID of any agent already in an earlier AAGI. An agent found running with no register entry gets a provisional ID, `AGT-PROV-NNN`, used only in section 7 (see step 6.G).

   > **If fewer than 3 agents are found**, use the AskUserQuestion tool to ask: *"I've identified fewer than 3 agents. Do you have additional agents to include, or should I proceed with the agents found?"*, with "Proceed with the agents found (Recommended)" and "I have more to add" as its options, as `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md` sets out. With no answer, proceed with the agents found and list that as an assumption.

6. **Build the agent inventory:**

   **A. Agent Register**:
   - Create a complete table of all agents with ID, name, purpose, model, deployment status, owner, risk level, and oversight level

   **B. Capability Matrix**:
   - For each agent, document: tools available, skills/capabilities, memory type (Session, Durable, Vector, Episodic), and output types (Text, API, File, Action)

   **C. Agent Dependencies** (Mermaid flowchart):
   - Create a dependency map showing how agents interact
   - Include orchestration relationships, data flows, and tool-sharing patterns
   - Use Mermaid `flowchart TD` syntax

   **D. Security Classification**:
   - For each agent, document: data sensitivity level, access level, isolation method, and whether audit is required
   - Reference security evaluations from AASE documents if available

   **E. Agent Lifecycle**:
   - Document current status (Active, In Development, Deprecating, Retired), creation date, last updated date, and version
   - Include lifecycle stage rationale

   **F. Oversight Model**:
   - Define the oversight level per agent, using exactly these three names (the same tiers `/arckit-agent-architecture:agent-governance` assigns):
     - **Human-in-the-loop**: Critical decisions require explicit human approval
     - **Human-on-the-loop**: Human monitors and can intervene but doesn't approve each action
     - **Human-out-of-the-loop**: Agent operates independently with no human approval or real-time monitoring of each action; comprehensive logging and periodic (post-facto) review
   - Link oversight level to risk classification, and record the approval gates, monitoring and escalation criteria for each agent

   **G. Discovery and Reconciliation** (section 7; the register in A–F stays the design-time view):
   - State the discovery sources, the period covered, the dormancy period and the credential rotation limit.
   - **7.1 Operational Register**: one row per agent, registered or discovered. Give its discovery status (Registered, Discovered, unregistered, Dormant, Decommissioned or Unknown owner), workload or agent identity, accountable owner, runtime or hosting location, models, tools and APIs, permissions, external network access, last observed activity, credential state and last rotation, and assurance status (the AASE and AAOV records that cover it, or `None`). Write `Unknown` for an owner nobody has named; never guess one.
   - **7.2 Reconciliation**: compare each discovered agent with the register: Matched, Shadow (running, not registered), Register only (registered, not found running) or Mismatch (name the field, such as a different model). Give the action, its owner and a date.
   - **7.3 Discovery Findings and Governance Gaps**: raise a `DISC-xxx` finding for each unknown owner, excessive permissions, unapproved model or provider, unmanaged MCP or tool endpoint and stale credential. Raise a `Governance gap` finding, routed to AAOV and AASE, for every agent with an `Unknown` owner or an assurance status of `None`. A Dormant agent with Active credentials older than the rotation limit raises `Stale credentials`.
   - **Routing**: a finding's Raised To always names the documents its type needs, so every finding reaches one that acts on it. `Governance gap` (no owner or no assurance record), `Unknown owner` and `Unapproved model or provider`: AAOV and AASE. `Excessive permissions`, `Unmanaged MCP or tool endpoint` and `Stale credentials`: AASE. Add RISK, or any other document, where the finding also needs it; never leave out a document the type needs.
   - A shadow agent gets `AGT-PROV-NNN` (next free number, never reused). It is not added to sections 1–6 until someone registers it; then it takes the next `AGT-xxx` and 7.2 records the mapping.

7. **Read the quality checklist**:

   Before writing the file, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and verify all **Common Checks** plus the **AAGI** per-type checks pass. Fix any failures before proceeding.

8. **Write the output**:
   - Write to `projects/{project-dir}/ARC-{PROJECT_ID}-AAGI-v{VERSION}.md`
   - Use the exact template structure from `agent-inventory-template.md`
   - Include Mermaid dependency diagram
   - Include all sections even if some are marked as "No agents found" or "TBD"

**IMPORTANT - Auto-Populate Document Information Fields:**

Before completing the document, populate document information fields:

### Auto-populated fields

- `[PROJECT_ID]` → Extract from project path (e.g., "001")
- `[VERSION]` → from `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md`: "1.0" only when no earlier `ARC-{PROJECT_ID}-AAGI-v*.md` exists
- `[DATE]` / `[YYYY-MM-DD]` → Current date in YYYY-MM-DD format
- `[DOCUMENT_TYPE_NAME]` → Document purpose
- `ARC-[PROJECT_ID]-AAGI-v[VERSION]` → Generated document ID
- `[STATUS]` → "DRAFT" for new documents
- **Classification** → comes from the resolved Document Control header, not from a placeholder. `_partials/RENDERING.md` fixes the ladder from the artefact's own regime; Where that regime falls through to user config, `default_classification` from the Resolved ArcKit options applies; use `${user_config.default_classification}` only when they list none.

### User-provided fields

- `[PROJECT_NAME]` → Full project name
- `[OWNER_NAME_AND_ROLE]` → Document owner

### Revision History

```markdown
| 1.0 | {DATE} | ArcKit AI | Initial creation from `/arckit-agent-architecture:agent-inventory` command |
```

### Generation Metadata Footer

```markdown
**Generated by**: ArcKit `/arckit-agent-architecture:agent-inventory` command
**Generated on**: {DATE}
**ArcKit Version**: {ARCKIT_VERSION}
**Project**: {PROJECT_NAME} (Project {PROJECT_ID})
**AI Model**: [Actual model name]
```

9. **Summarize what you created**:

- Total number of agents inventoried (AGT-001, AGT-002, etc.)
- Breakdown by deployment status (Prod, Staging, Dev, Planned)
- Breakdown by risk level (Critical, High, Medium, Low)
- Breakdown by oversight level (Human-in-the-loop, Human-on-the-loop, Human-out-of-the-loop)
- Number of unique tools across all agents
- Agent dependency count (number of agent-to-agent connections)
- Agents requiring audit (count)
- Agents by discovery status, and governance gaps raised
- Suggested next steps (e.g., "Run `/arckit-agent-architecture:agent-design` for new agent architecture", followed by `/arckit-agent-architecture:agent-governance`, `/arckit-agent-architecture:agent-security` and `/arckit-agent-architecture:agent-integration` in that order; each of those reads the agent design)

## Example Usage

User: `/arckit-agent-architecture:agent-inventory Catalog all AI agents in the data processing pipeline`

You should:

- Check prerequisites (ADMP, APP, PRIN recommended)
- Find project directory (e.g., `projects/001-data-pipeline/`)
- Search for existing agent definitions across documents and configurations
- Generate comprehensive agent inventory:
  - Agent register with AGT-001 through AGT-005 (data ingestion, validation, transformation, analysis, reporting)
  - Capability matrix showing tools (MCP clients, file systems, APIs, vector stores)
  - Dependency flowchart showing orchestration chain
  - Security classification (sensitivity levels, isolation methods)
  - Lifecycle status (active, in development, deprecated)
  - Oversight levels per agent (risk-based)
- **CRITICAL - Token Efficiency**: Use the **Write tool** to create `projects/001-data-pipeline/ARC-001-AAGI-v1.0.md`
  - **DO NOT** output the full document in your response (it is in the file; printing it as well doubles the output)
- Show summary only (see Output Instructions below)

## Important Notes

- **Agent inventory is the foundation** for all subsequent agent architecture work (design, governance, security, maturity)
- **Every agent MUST have an owner** — unowned agents are a governance risk. Record an unknown owner as `Unknown` and raise the governance gap; don't fill the field with a guess
- **The register is not proof of completeness**: sections 1–6 record what was registered, section 7 records what was found running. A shadow agent is a finding, not an error in the document
- **Risk classification drives oversight**: Critical/High risk agents require Human-in-the-loop or Human-on-the-loop
- **Low risk agents** can run Human-out-of-the-loop, with audit logging
- **Security classification is mandatory** — every agent needs sensitivity, access, isolation, and audit status defined
- **Dependency map must show all agent-to-agent communication** — orphan agents indicate design gaps
- **Use Mermaid flowchart TD syntax** for dependency diagrams (GitHub-renderable)
- **Reference agent architecture reference** from `${CLAUDE_PLUGIN_ROOT}/references/agent-architecture-reference.md` for design patterns, memory architectures, and security models
- **Cross-reference existing AAGR, AAOV, AASE documents** to avoid duplicating definitions
- **Traceability**: All agents must link back to ADMP programme scope and PRIN governance principles

- **Markdown escaping**: When writing less-than or greater-than comparisons, always include a space after `<` or `>` (e.g., `< 3 seconds`, `> 99.9% uptime`) to prevent markdown renderers from interpreting them as HTML tags or emoji

## Integration with Other Commands

- **Output**: Feeds into `/arckit-agent-architecture:agent-design` (architecture for new or modified agents based on inventory gaps)
- **Output**: Feeds into `/arckit-agent-architecture:agent-governance` (oversight framework built on inventory)
- **Output**: Feeds into `/arckit-agent-architecture:agent-security` (security assessment for each inventoried agent)
- **Output**: Feeds into `/arckit-agent-architecture:agent-integration` (integration patterns between inventoried agents)
- **Output**: Feeds into `/arckit-agent-architecture:agent-maturity` (maturity assessment across all agents)
- **Output**: Section 7 `Discovery and Reconciliation` findings (`DISC-xxx`) feed `/arckit-agent-architecture:agent-governance` (AAOV) and `/arckit-agent-architecture:agent-security` (AASE), which read them by ID

## Quality Checks

Before writing the output file, verify:

- **Agent Register**: ≥3 agents documented with all required fields
- **Capability Matrix**: All agents have tools, skills, memory, and output types defined
- **Dependency Diagram**: Mermaid flowchart present with all agent-to-agent connections
- **Security Classification**: All agents have sensitivity, access level, isolation, and audit status
- **Lifecycle Status**: All agents have status, dates, and version
- **Oversight Level**: All agents have explicit oversight model defined
- **Discovery and Reconciliation**: Every discovered agent has a discovery status, and every `Unknown` owner or `None` assurance status has a `Governance gap` finding raised to AAOV and AASE

## Output Instructions

**CRITICAL - Token Efficiency:**

### 1. Generate Agent Inventory

Create the comprehensive agent inventory following the template structure with all sections.

### 2. Write Directly to File

**Use the Write tool** to create `projects/{project-dir}/ARC-{PROJECT_ID}-AAGI-v{VERSION}.md` with the complete agent inventory.

**DO NOT** output the full document in your response: it is in the file, and printing it as well doubles the output.

### 3. Show Summary Only

After writing the file, show ONLY a concise summary:

```markdown
## Agent Inventory Complete ✅

**Project**: [Project Name]
**File Created**: `projects/[PROJECT]/ARC-{PROJECT_ID}-AAGI-v{VERSION}.md`
**Scope**: [This project's agents / All agents across the organisation / named environment]
**Assumptions**: [Each default taken, e.g. "Scope: this project's agents (default; not asked)", or "None"]

### Inventory Summary

**Agents**: [Number] agents catalogued
- Production: [Number]
- Staging: [Number]
- Development: [Number]
- Planned: [Number]

**Risk Levels**:
- Critical: [Number]
- High: [Number]
- Medium: [Number]
- Low: [Number]

**Oversight**:
- Human-in-the-loop: [Number]
- Human-on-the-loop: [Number]
- Human-out-of-the-loop: [Number]

**Dependencies**: [Number] agent-to-agent connections mapped

**Discovery**: [Number] registered, [Number] discovered unregistered, [Number] dormant, [Number] decommissioned, [Number] unknown owner
- Governance gaps raised: [Number] (to AAOV and AASE)
- Other discovery findings: [Number]

### What's in the Document

- Agent Register (complete table with ID, name, purpose, model, owner, risk, oversight)
- Capability Matrix (tools, skills, memory, outputs per agent)
- Dependency Map (Mermaid flowchart)
- Security Classification (sensitivity, access, isolation, audit)
- Agent Lifecycle (status, dates, versions)
- Oversight Model (per-agent oversight level, approval gates, monitoring, escalation)
- Discovery and Reconciliation (operational register, reconciliation against the register, discovery findings and governance gaps)
- Traceability (ADMP, APP, PRIN links)

### Next Steps

- Run `/arckit-agent-architecture:agent-design` to design architecture for new or modified agents
- Then run `/arckit-agent-architecture:agent-governance` to establish oversight frameworks
- Then run `/arckit-agent-architecture:agent-security` to assess security posture for inventoried agents
```

**Statistics to Include**:

- Total agents in register
- Agents by deployment status
- Agents by risk level
- Agents by oversight level
- Total agent-to-agent dependencies
- Agents requiring audit

Generate the agent inventory now, write to file using Write tool, and show only the summary above.
