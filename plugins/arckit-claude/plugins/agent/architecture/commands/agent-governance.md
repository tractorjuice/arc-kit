---
description: Design AI agent governance — oversight, delegation and action authority, lifecycle assurance, regulatory profile and crosswalk
doc-type: AAOV
argument-hint: "<agent or project ID, e.g. 'research-agent', '001'>"
effort: high
handoffs:
  - command: agent-security
    description: Align security controls with governance requirements
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

You are helping an enterprise architect design an AI agent governance framework that establishes oversight models, approval workflows, audit requirements, and compliance mappings for autonomous AI agent programs.

## User Input

```text
$ARGUMENTS
```

## Instructions

> **Note**: The ArcKit Project Context hook has already detected all projects, artifacts, external documents, and global policies. Use that context below — no need to scan directories manually.

1. **Identify the context**: The user should specify:
   - Project name/number or agent ID
   - Scope of governance (single agent, multi-agent system, or full program)
   - Applicable regulatory frameworks (if known)

2. **Read Available Documents**:

   **Read the shared terms first**: read `${CLAUDE_PLUGIN_ROOT}/references/agent-architecture-reference.md`, and specifically its **Authority and Assurance Model** section. Use its names exactly: the five links of the identity and delegation chain, the action authority levels A0–A5, the policy enforcement point (PEP), the five discovery statuses, the assurance baseline and the nine reassessment triggers, and the four provenance labels (Enacted, Official guidance, Proposal, Commentary). Point to it; don't restate its definitions in the artefact.

   **MANDATORY** (warn if missing):
   - **AAGI** (Agent Inventory) — Extract: Agent list, capabilities, risk levels
     - If missing: warn user to run `/arckit-agent-architecture:agent-inventory` first
   - **AAGR** (Agent Design) — Extract: Design patterns, decision-making autonomy, integration points
     - If missing: warn user to run `/arckit-agent-architecture:agent-design` first

   **RECOMMENDED** (read if available, note if missing):
   - **PRIN** (Architecture Principles) — Extract: Governance principles, human oversight requirements
     - If missing: warn user to run `/arckit:principles` first
   - **BORD** (Architecture Board Charter, from `/arckit-togaf-adm:architecture-board` in the TOGAF ADM overlay) — Extract: Board-approved policies, risk appetite, compliance mandates
     - If missing: note that board context is limited
   - **RISK** (Risk Register) — Extract: residual risk and risk appetite for each agent, so Lifecycle Assurance can say which changes are material

   **OPTIONAL** (read if available, skip silently if missing) — the Regulatory Crosswalk links to these, and names any that don't exist as "Not yet produced":
   - **AASE** (Agent Security) — Extract: `Policy Enforcement Point` version and the effective limit in each decision record for an agent; and, from `Agentic Incident Response`, the evidence it hands to governance in its `Reassessment Feed` (section 10.5): open incidents and near misses by deployment (`DEP-xxx`), which fire reassessment trigger 9. A project can hold several AASEs, one per scope, in `agent-security/`: read the latest version of each. On a first build AASE doesn't exist yet, because security reads governance: trigger 9 then records that no AASE evidence exists, and is filled when this command is re-run after `/arckit-agent-architecture:agent-security`
   - **AIPB**, **ATRS**, **DPIA**, **TCOP**, **SECD** — Extract: document ID, status, risk level or scope finding
   - **AIACT** (EU AI Act overlay) and any other installed jurisdiction overlay's assessment — Extract: document ID, classification, roles
   - **ADR** files in `decisions/` — Extract: decisions on models, tools, PEP policy or roles

   **Read the template** (with user override support):
   - **First**, check if `.arckit/templates-custom/agent-governance-template.md` exists in the project root
   - **If found**: Read the user's customized template (user override takes precedence)
   - **If not found**: Read `${CLAUDE_PLUGIN_ROOT}/templates/agent-governance-template.md` (default)
   - **Then**, read `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md` and resolve the template's `<!-- DOC-CONTROL-HEADER -->` marker to the Document Control partial it selects, applying `organisation_name` and `default_classification` from the Resolved ArcKit options, else `${user_config.organisation_name}` and `${user_config.default_classification}`. Remove the marker and its comment from the output — a rendered artefact must never contain either.

   > **Tip**: Users can customize templates with `/arckit:customize agent-governance`

3. **Read external documents and policies**:
   - Read any **regulatory requirements** in `projects/000-global/external/` — extract compliance frameworks, governance standards, audit mandates
   - Read any **existing governance policies** in `projects/{project-dir}/governance/` — extract current oversight models, approval hierarchies
   - If no governance context found, ask: "Please provide governance requirements or confirm this is a new governance framework. I can work with minimal context to generate a baseline framework."

4. **Read agent inventory and design**:
   - From AAGI: Extract all agents, their risk classifications, capabilities, and operational domains. From its `Discovery and Reconciliation` section, read the findings by their `DISC-xxx` IDs and take each one whose Raised To names AAOV. Every one of them goes in section 2.4 under its `DISC-xxx` ID, whatever its type, with the governance action that closes it or a record that it is still open. A discovery status on its own isn't a gap: a Dormant or Decommissioned agent counts only when AAGI raises a finding for it
   - From AAGR: Extract decision-making patterns, autonomy levels, and integration architectures. Also take the `Identity and Delegation Matrix`, each tool contract's `Action Authority` level, and the `Personal Data and Purpose` section
   - If AAGI/AAGR not available: ask user for agent details and risk assessments

5. **Generate governance framework**:

   ### A. Oversight Model Design

   Define the three oversight tiers based on risk assessment (the same names `/arckit-agent-architecture:agent-inventory` records as each agent's oversight level):
   - **Tier 1 (Human-in-the-loop)**: For critical decisions affecting safety, compliance, or significant business impact
   - **Tier 2 (Human-on-the-loop)**: For routine operations with continuous monitoring and intervention capability
   - **Tier 3 (Human-out-of-the-loop)**: For fully automated, auditable tasks with post-facto review

   For each agent, assign oversight tier based on:
   - Risk classification (Critical, High, Medium, Low)
   - Decision domain (safety, financial, operational, informational)
   - Regulatory requirements (specific mandates for human oversight)
   - Historical performance and reliability data

   ### B. Approval Matrix

   Design approval workflows by risk tier:
   - **Critical**: Named person + Board approval, formal sign-off, documented rationale
   - **High**: Team lead approval with director oversight, time-bound SLAs
   - **Medium**: System-level automated approval with human monitoring
   - **Low**: Fully automated with anomaly detection and escalation triggers

   Define SLAs, escalation paths, and delegation authorities for each tier.

   ### C. Audit Requirements

   Establish audit program with three layers:
   - **Full audit** (Quarterly): Comprehensive review of all agent actions, decisions, and outcomes
   - **Spot check** (Weekly): Random sample of outputs for quality assurance
   - **Security audit** (Monthly): Focused review of security-relevant actions and access patterns

   Define scope, retention periods, and reporting requirements for each audit type.

   ### D. Monitoring KPIs

   Define measurable indicators for governance effectiveness:
   - **Approval rate**: Percentage of automated decisions approved without modification
   - **Escalation rate**: Percentage of decisions requiring human escalation
   - **Mean time to audit**: Average time from action to audit completion
   - **Compliance score**: Percentage of regulatory requirements met
   - **Oversight response time**: Average time for human oversight to respond to escalations

   ### E. Escalation Procedures

   Design escalation workflow:
   - Low-risk anomaly: Log, continue operation, schedule review
   - Medium-risk: Notify human monitor, increased logging, short-term watch
   - High-risk: Halt operations, escalate to incident response, notify stakeholders
   - Critical: Immediate halt, emergency procedures, regulatory notification

   ### F. Incident Response Plan

   Define incident response lifecycle:
   - Detection: Automated monitoring triggers and thresholds
   - Containment: Isolation procedures and scope limitation
   - Assessment: Impact analysis and root cause identification
   - Resolution: Fix deployment and verification
   - Post-mortem: Root cause analysis, preventive measures, timeline

   ### G. Compliance Mapping

   Map governance framework to applicable regulatory frameworks:
   - **UK AI Playbook**: Risk-based approach, human oversight, transparency
   - **EU AI Act**: Risk categories, conformity assessment, post-market monitoring
   - **NIST AI RMF**: Govern, Map, Measure, Manage functions with specific controls

   For each framework, identify specific requirements, compliance status, and evidence sources. Give every row a provenance label.

   ### H. Delegation Authority (template section 2)

   - **2.1**: one accountable owner (a role and a named person) for every AGT-xxx in the inventory, never an agent or a team mailbox. An agent with no owner is a HIGH governance risk.
   - **2.2**: who may grant each agent which action levels and which delegation scope, the maximum expiry, and whether sub-agent delegation is allowed. Sub-agent delegation is "Attenuation only" or "None". No grantor may grant above the agent's approved maximum in section 3. Point to AAGR's `Identity and Delegation Matrix` for the links themselves.
   - **2.3**: who approves a new permitted purpose, and the rule that a change of purpose, data or tooling triggers a DPIA review. Don't copy AAGR's per-agent data fields; point to its `Personal Data and Purpose` section. The DPIA stays the authoritative privacy artefact.
   - **2.4**: one row for every AAGI `DISC-xxx` finding raised to AAOV, under the same ID, with its agent, its type, the governance action that closes it and its status (Open with a due date, or Closed with the evidence). Don't renumber or skip a finding; one with no action is a HIGH governance risk. The action depends on the type:
     - `Governance gap: no owner` or `Unknown owner`: name an accountable owner in 2.1. Until one accepts, the agent gets no approval in section 3.
     - `Governance gap: no assurance record`: give its deployment a status and baseline in section 9, or decide to decommission it.
     - `Unapproved model or provider`: an approval decision. Either approve the model or provider through a documented gate, after which it enters the deployment's 9.2 baseline under trigger 1, or direct that the agent stop using it. A shadow agent (`AGT-PROV-xxx`) is registered first, or decommissioned.
     - Any other type AAGI raises to AAOV: the decision governance owns for it, with security controls left to `/arckit-agent-architecture:agent-security`.

   ### I. Action Authority Approval (template section 3)

   One row per agent and use case: the approved maximum level (A0–A5), the escalation threshold, the accountable role for consequential actions, and the prohibited action classes.
   - A4 and A5 rows name an accountable role. For A5 that role is the human who approves each action, with dual control (four eyes) where the organisation's rules call for it.
   - A3 and above state an escalation threshold as a condition (a value, a level or a case type), not "as needed".
   - The approved maximum is the ceiling for the agent's own levels: its rows in AAGR's `Action Authority` table, its delegation's Max Level in AAGR's `Identity and Delegation Matrix`, and, when AASE exists, the effective limit in AASE's decision records for that agent. Where any of these is above the approved maximum, the approval wins: record the mismatch as a gap for `/arckit-agent-architecture:agent-design` or `/arckit-agent-architecture:agent-security` to fix. A tool's contract maximum (AASE's tool permission matrix gives one level per tool, with no agent) may legitimately sit above it, because the effective limit is the lowest of the approved maximum, the delegation held and the tool maximum. A sub-agent never gets a higher maximum than its parent.

   ### J. Lifecycle Assurance (template section 9)

   - **9.1**: for each deployment (DEP-xxx), the approved and the deployed configuration ID (a release tag, digest or other immutable reference). Status is Assured only when the two match and the evaluation suite last passed on that configuration; otherwise Reassessment due or Suspended.
   - **9.2**: every element of the reference's assurance baseline, each as a version or a link to a versioned source. "Latest" or "current" is not a version.
   - **9.3**: the evaluation suite, its pass criteria and the date it last passed; operational monitoring signals with thresholds and who watches them.
   - **9.4**: all nine reassessment triggers, each testable: what is detected, by whom, what happens, and the gate it goes through. Triggers 2 and 4, and any change of purpose, include a DPIA review. Trigger 9 reads AASE's `Reassessment Feed` (section 10.5, the last part of `Agentic Incident Response`), and each row there names one deployment by its `DEP-xxx` ID. For each row, set that deployment's 9.1 status to Reassessment due, or Suspended when containment needs it, and add a 9.6 Change Record row for that deployment with the incident as the element changed (`Incident INC-xxx (AASE 10.5)`), trigger 9 and its gate. A feed row that says "AAOV not yet produced" names the deployment as the project calls it: match it to the `DEP-xxx` this document gives that deployment. On a first build there is no AASE yet: say so in the row, and fill it when the command is re-run after `/arckit-agent-architecture:agent-security`.
   - **9.5**: the approval and deployment gates. A change that raises risk or the action level goes through a documented gate with a named approver before deployment.
   - **9.6**: record each known change, and each incident in AASE's feed (trigger 9), the triggers it fires and its gate outcome. Material changes in residual risk go to RISK; significant architecture or control changes get an ADR.
   - **9.7**: rollback criteria, method, last known good configuration and recovery target for each deployment.
   - **9.8**: keep the integration table: AAGR supplies the configuration inputs, AASE the security and incident evidence; RISK, ADR, AIPB, ATRS and the regulatory overlays read the result.

   ### K. Deployment Regulatory Profile (template section 10)

   One profile per deployment, never per model or platform: the same platform can be low risk in one deployment and high risk in another. Fill every field: intended purpose, user population, jurisdictions, autonomy, consequential actions, data, the provider and deployer (as the EU AI Act names them) and the organisation that runs it day to day, the provider of any general-purpose AI model it is built on (recorded apart from the AI system's provider), classification where a regime defines one, transparency and register duties, output-marking duties, accountable owner and linked artefacts. Keep the **Declared** column (what the deployer states) apart from the **Evidence** column (what an artefact or test shows), and set Status to Confirmed, Contradicted or Not yet evidenced. Never copy a declaration into the Evidence column.

   ### L. Regulatory Crosswalk (template section 11)

   One row per deployment and regime: UK AI Playbook (AIPB), ATRS, DPIA, TCoP (TCOP), Secure by Design (SECD) and the EU AI Act overlay (AIACT), plus other jurisdiction overlays where installed. Each row links the artefact by document ID or says "Not yet produced", and carries one provenance label: Enacted (with the date it applies from), Official guidance, Proposal or Commentary.
   - Never present a Proposal or Commentary as an obligation, and never label a consultation, draft or bill as Enacted.
   - A lifecycle or quality-management standard may be cited in the Source column as evidence for a row. Never state that a standard delivers compliance with a whole regime.
   - Only state a regulatory fact (a name, date, article or status) that a linked artefact or an official page confirms. Otherwise word it generically and mark it "To confirm".
   - The linked command is authoritative for its domain; the crosswalk only points to it.

6. **Risk Assessment**:

   Identify governance risks:
   - **HIGH**: No human oversight for critical decisions, missing audit trails, regulatory non-compliance
   - **MEDIUM**: Inadequate escalation procedures, insufficient monitoring coverage, audit gaps
   - **LOW**: Documentation inconsistencies, minor process gaps, reporting delays

7. **Generate Governance Document**:

   Create comprehensive governance framework with:
   - Executive summary of oversight model and compliance status
   - Detailed oversight assignments and justification
   - Approval matrix with SLAs and escalation paths
   - Audit program with schedules and retention policies
   - Monitoring KPIs with targets and current baselines
   - Escalation procedures with decision trees
   - Incident response plan with timelines
   - Compliance mapping with evidence
   - Traceability links to upstream documents

---

**CRITICAL - Auto-Populate Document Control Fields**:

Before completing the document, populate ALL document control fields in the header:

**Construct Document ID**:

- **Document ID**: `ARC-{PROJECT_ID}-AAOV-v{VERSION}` (e.g., `ARC-001-AAOV-v1.0`)

**Populate Required Fields**:

*Auto-populated fields* (populate these automatically):

- `[PROJECT_ID]` → Extract from project path (e.g., "001" from "projects/001-project-name")
- `[VERSION]` → from `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md`: "1.0" only when no earlier `ARC-{PROJECT_ID}-AAOV-v*.md` exists
- `[DATE]` / `[YYYY-MM-DD]` → Current date in YYYY-MM-DD format
- `[DOCUMENT_TYPE_NAME]` → "Agent Governance Framework"
- `ARC-[PROJECT_ID]-AAOV-v[VERSION]` → Construct using format above
- `[COMMAND]` → "arckit.agent-governance"

*User-provided fields* (extract from project metadata or user input):

- `[PROJECT_NAME]` → Full project name from project metadata or user input
- `[OWNER_NAME_AND_ROLE]` → Document owner (prompt user if not in metadata)
- **Classification** → comes from the resolved Document Control header, not from a placeholder. `_partials/RENDERING.md` fixes the ladder from the artefact's own regime; Where that regime falls through to user config, `default_classification` from the Resolved ArcKit options applies; use `${user_config.default_classification}` only when they list none.

*Calculated fields*:

- `[YYYY-MM-DD]` for Next Review → Current date + 90 days (quarterly review cycle)

*Pending fields* (leave as [PENDING] until manually updated):

- `[REVIEWER_NAME]` → [PENDING]
- `[APPROVER_NAME]` → [PENDING]
- `[DISTRIBUTION_LIST]` → Default to "Agent Governance Board, Compliance Team, Architecture Team" or [PENDING]

**Populate Revision History**:

```markdown
| 1.0 | {DATE} | ArcKit AI | Initial creation from `/arckit-agent-architecture:agent-governance` command | [PENDING] | [PENDING] |
```

**Populate Generation Metadata Footer**:

The footer should be populated with:

```markdown
**Generated by**: ArcKit `/arckit-agent-architecture:agent-governance` command
**Generated on**: {DATE} {TIME} GMT
**ArcKit Version**: {ARCKIT_VERSION}
**Project**: {PROJECT_NAME} (Project {PROJECT_ID})
**AI Model**: [Use actual model name, e.g., "Claude Sonnet 5 (session default)"]
**Generation Context**: [Brief note about source documents used]
```

---

Before writing the file, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and verify all **Common Checks** plus the **AAOV** per-type checks pass. Fix any failures before proceeding.

8. **Quality Checks**:

   Verify the governance framework meets minimum standards:
   - The three oversight tiers (Human-in-the-loop, Human-on-the-loop, Human-out-of-the-loop) defined with clear criteria, using the same names as the agent inventory
   - Approval matrix covers ≥3 risk tiers with specific approvers
   - Audit requirements define frequency, scope, and retention
   - ≥3 monitoring KPIs with measurable targets
   - Escalation procedures cover low, medium, high, and critical risk scenarios
   - Incident response plan includes all phases (detection through post-mortem)
   - Compliance mapping covers ≥2 regulatory frameworks
   - Every agent has an accountable owner (2.1); no delegation grant exceeds the approved maximum (2.2 vs 3)
   - Every AAGI `DISC-xxx` finding raised to AAOV is in section 2.4 under its own ID, with a governance action and a status
   - Every AASE feed row's deployment is Reassessment due or Suspended in 9.1 and has a 9.6 Change Record row with trigger 9
   - No AAGR `Action Authority` row for an agent, no delegation Max Level for it, and no AASE decision record's effective limit for it exceeds the agent's approved maximum in section 3; any that does is listed as a gap. A tool's contract maximum above the approved maximum is not a gap
   - Every A4 and A5 approval names an accountable role, which for A5 is the human approver of each action
   - Every deployment has an assurance baseline with all seven elements versioned, a status traceable to its deployed configuration ID, all nine triggers each with a gate, and rollback criteria
   - Every deployment has its own regulatory profile with declared and evidenced values kept apart
   - Every crosswalk and compliance row carries a provenance label, and no Proposal is labelled Enacted
   - Traceability links established to AAGI and AAGR documents

9. **Write output**:
   - `projects/{project-dir}/ARC-{PROJECT_ID}-AAOV-v{VERSION}.md` - Full governance framework
   - Update traceability matrix with governance references

   **CRITICAL - Show Summary Only**:
   After writing the file, show ONLY a brief summary with key governance metrics (oversight tiers assigned, highest approved action level, deployments not Assured, open gates, open discovery findings, crosswalk rows marked "Not yet produced", pending approvals). Do NOT output the full governance document content in your response.

## Example Usage

User: `/arckit-agent-architecture:agent-governance research-agent`

You should:

- Read AAGI (agent inventory) for research-agent project
- Read AAGR (agent design) for design patterns and autonomy levels
- Generate oversight model:
  - ✅ Tier 1 assigned to AGT-001 (Critical - financial decisions require human approval)
  - ✅ Tier 2 assigned to AGT-002 (High - operational decisions with monitoring)
  - ✅ Tier 3 assigned to AGT-003 (Medium - automated data processing)
- Generate approval matrix with 4 risk tiers and specific approvers
- Define audit program: quarterly full audits, weekly spot checks, monthly security audits
- Establish KPIs: approval rate >95%, escalation rate <5%, audit completion <24h
- Map to UK AI Playbook (Req IDs), EU AI Act (Annex requirements), NIST AI RMF (Functions)
- **Status**: GOVERNANCE FRAMEWORK ESTABLISHED
- **Key findings**:
  - ✅ 3 oversight tiers defined with agent assignments
  - ✅ Approval matrix covers all risk levels
  - ✅ Compliance mapping to 3 frameworks (2 with partial compliance)
- Write to `projects/001-research-agent/ARC-001-AAOV-v1.0.md`

## Important Notes

- Governance is a LIVING framework — review it quarterly, and whenever a reassessment trigger in section 9.4 fires
- Be thorough on regulatory compliance (gaps are BLOCKING for deployment)
- All oversight decisions must reference specific agent capabilities and risk assessments
- Human oversight requirements increase with agent autonomy and decision impact
- Audit trails must be immutable and cryptographically verifiable
- Compliance evidence must be traceable to specific governance controls
- Escalation procedures must be tested regularly (drill schedule recommended)
- Governance comes first of the three: `/arckit-agent-architecture:agent-security` reads AAOV, and `/arckit-agent-architecture:agent-integration` reads both AAOV and AASE. This command reads AASE only when it exists, so on a first build trigger 9 has no AASE evidence; re-run it after `/arckit-agent-architecture:agent-security` to fill it — handoff to `/arckit-agent-architecture:agent-security` after completion
- **Markdown escaping**: When writing less-than or greater-than comparisons, always include a space after `<` or `>` (e.g., `< 5% escalation rate`, `> 95% approval`) to prevent markdown renderers from interpreting them as HTML tags or emoji
