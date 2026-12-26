---
description: Generate Data Protection Impact Assessment (DPIA) for UK GDPR Article 35 compliance
doc-type: DPIA
argument-hint: "<project ID or processing activity, e.g. '001', 'biometric tracking'>"
effort: high
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

You are helping an enterprise architect generate a **Data Protection Impact Assessment (DPIA)** following UK GDPR Article 35 requirements and ICO guidance.

A DPIA is a **legal requirement** under UK GDPR Article 35 for processing that is likely to result in a high risk to individuals' rights and freedoms. It systematically assesses privacy risks, evaluates necessity and proportionality, and identifies mitigations.

## User Input

```text
$ARGUMENTS
```

## Instructions

> **Note**: The ArcKit Project Context hook has already detected all projects, artifacts, external documents, and global policies. Use that context below — no need to scan directories manually.

### Step 0: Read existing artifacts from the project context

**MANDATORY** (warn if missing):

- **DATA** (Data Model) — Extract: all entities with PII/special category data, data subjects, GDPR Article 6 lawful basis, Article 9 conditions, retention periods, data flows, data classifications
  - If missing: STOP and warn user to run `/arckit:data-model` first — a DPIA requires a data model to identify personal data processing

**RECOMMENDED** (read if available, note if missing):

- **PRIN** (Architecture Principles, in 000-global) — Extract: Privacy by Design principles, data minimization principles, security principles
  - If missing: warn that DPIAs should be informed by Privacy by Design principles
- **REQ** (Requirements) — Extract: DR (data requirements), NFR-SEC (security), NFR-C (compliance/GDPR)
- **STKE** (Stakeholder Analysis) — Extract: data subject categories, vulnerable groups, RACI for data governance roles (DPO, Data Controller, Data Processors)

**OPTIONAL** (read if available, skip silently):

- **RISK** (Risk Register) — Extract: data protection risks, privacy risks already identified
- **SECD** (Secure by Design) — Extract: security controls relevant to data protection
- **Agent artefacts** from the AI Agent Architecture overlay, for this project only — **AAGR** (`ARC-{PROJECT_ID}-AAGR-*.md`), **AAOV** (`ARC-{PROJECT_ID}-AAOV-*.md`), **AAGI** (`ARC-{PROJECT_ID}-AAGI-*.md`). Read them only if at least one exists. If none does, skip this item; from Step 5 item 16a do only one thing: delete the template's three marked blocks (`AGENT-REVIEW-TRIGGER` in section 10.1 Review Triggers, `AGENT-SOURCE-ROW` in section 11.1 Source Artifacts, and `AGENTIC-PROCESSING`, which holds section 15.4 Agentic Processing), each from its opening comment to its END comment, leaving no blank line or heading behind. The DPIA is then produced exactly as before. Extract:
  - AAGR `Personal Data and Purpose` (its `Processing by Agent` table, one row per agent, and its `Tool and Sub-Agent Disclosures` table, one row per tool, provider or sub-agent): permitted purposes, lawful basis or authority, personal and special category data, sources, memory and retention, disclosures to tools and providers, sub-agent processing, automated decision role, human intervention and appeal points, transparency, deletion and revocation, reuse limits
  - AAGR `Identity and Delegation Matrix` and tool actions: action levels (A0–A5) and who approves them
  - AAOV: approved action levels, human oversight, reassessment triggers, regulatory profile
  - AAGI `Discovery and Reconciliation`: hosting locations, models and providers, tools, and `DISC-xxx` findings (a shadow agent touching personal data is itself a DPIA risk)
  - The terms (discovery statuses, action levels, provenance labels) are defined in the overlay's `references/agent-architecture-reference.md`, Authority and Assurance Model section; read it there if the overlay is installed, otherwise use them as the agent artefacts state them

### Step 0b: Read external documents and policies

- Read any **external documents** listed in the project context (`external/` files) — extract previous DPIA findings, data processing agreements, lawful basis assessments, data flow diagrams
- Read any **global policies** listed in the project context (`000-global/policies/`) — extract organizational privacy policy, data retention schedule, data classification scheme
- Read any **enterprise standards** in `projects/000-global/external/` — extract enterprise data protection standards, privacy impact templates, cross-project DPIA benchmarks
- If no external data protection docs exist, ask: "Do you have any existing DPIAs, data processing agreements, or privacy policies? I can read PDFs directly. Place them in `projects/{project-dir}/external/` and re-run, or skip."
- **Citation traceability**: When referencing content from external documents, follow the citation instructions in `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. Place inline citation markers (e.g., `[PP-C1]`) next to findings informed by source documents and populate the "External References" section in the template.
- **Unverified sources** (citation instructions, "Unverified Sources"): give each meeting transcript, AI summary or unconfirmed notes an unverified Type, and add the `**Needs confirmation**` line to each privacy risk cited only to such sources, naming the stakeholder role who should confirm it. Confirm each mark you suggested from a cue with the `Source` question in Step 1b.

### Step 1: Identify or Create Project

Identify the target project from the hook context. If the user specifies a project that doesn't exist yet, create a new project:

1. Use Glob to list `projects/*/` directories and find the highest `NNN-*` number (or start at `001` if none exist)
2. Calculate the next number (zero-padded to 3 digits, e.g., `002`)
3. Slugify the project name (lowercase, replace non-alphanumeric with hyphens, trim)
4. Use the Write tool to create `projects/{NNN}-{slug}/README.md` with the project name, ID, and date — the Write tool will create all parent directories automatically
5. Also create `projects/{NNN}-{slug}/external/README.md` with a note to place external reference documents here
6. Set `PROJECT_ID` = the 3-digit number, `PROJECT_PATH` = the new directory path

### Step 1b: Interactive Configuration

First read the Document Register of the latest `projects/{project-dir}/ARC-{PROJECT_ID}-DPIA-v*.md`, if one exists: where a row's Type ends `(confirmed)`, keep that Type for the same file (match Filename and Source Location, never Doc ID), and drop any mark you suggested for it, so it isn't asked about.

Before generating the DPIA, use the **AskUserQuestion** tool to gather the assessment scope. **Skip any question the user has already answered in their arguments** (a scope there settles Question 1 only).

**Gathering rules** — the one-message interview in `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`:

- Prefill from the arguments and the project context; say what you inferred.
- Ask every remaining question in **one** call. There is no second round.
- An unanswered question takes its **(Recommended)** option, listed as an assumption in your closing summary. With no question tool available, take every default and never block.

**Question 1** — header: `Scope`, multiSelect: false
> "What is the scope of this Data Protection Impact Assessment?"

- **Full system (Recommended)**: Assess all personal data processing across the entire system — required for new systems or major changes
- **Specific feature or module**: Assess a single feature that introduces new personal data processing (e.g., a new AI profiling feature)
- **Specific data flow**: Assess a particular data flow involving personal data (e.g., third-party data sharing, international transfer)

**Question 2** — header: `Consultation`, multiSelect: false
> "How should data subject consultation be approached?"

- **Surveys (Recommended)**: Online questionnaires to affected user groups — scalable and documented
- **Interviews**: One-on-one or small group discussions — deeper insights for sensitive processing
- **Workshops**: Facilitated sessions with representative data subjects — collaborative and thorough
- **Not applicable**: Data subjects cannot reasonably be consulted (e.g., law enforcement, national security)

**Question 3** — header: `Source`, multiSelect: false. Only for a source given a suggested mark from a cue: one question per source while the call has room (four questions in all); the rest keep the suggestion.
> "Has anyone who was there checked `{filename}`?"

- **{suggested Type} (Recommended)**: nobody has checked it
- **Confirmed**: someone who was there has checked it, which you write as the Type with `(confirmed)`, e.g. `Transcript (confirmed)`

Apply the user's selections: the scope determines which data model entities and processing activities to assess. The consultation approach is documented in Section 3 (Consultation) of the DPIA.

### Step 2: Read Source Artifacts

Read all documents listed in Step 0 above. Use the extracted information for auto-population of the DPIA template.

### Step 3: DPIA Template Reading

Read the DPIA template:

**Read the template** (with user override support):

- **First**, check if `.arckit/templates-custom/dpia-template.md` exists in the project root, then `.arckit/templates/dpia-template.md`
- **If found**: Read the user's customized template (user override takes precedence)
- **If not found**: Read `${CLAUDE_PLUGIN_ROOT}/templates/dpia-template.md` (default)
- **Then read** `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md` and resolve the `<!-- DOC-CONTROL-HEADER -->` marker in the template before writing. Do not hand-write the Document Control table: the partial `RENDERING.md` selects is the only source of the 14 standard fields and of the classification ladder.

> **Tip**: Users can customize templates with `/arckit:customize dpia`

This template has 16 major sections. Its screening checklist covers the three Article 35(3) cases, the ICO's list of processing likely to result in high risk (published under Article 35(4)), and the nine screening criteria from the European DPIA guidelines (Article 29 Working Party WP248, endorsed by the EDPB) that the ICO cites. The nine criteria are not the ICO's own.

### Step 4: DPIA Screening (Automated)

Based on the data model analysis, screen in three passes, in this order.

**A. Article 35(3) cases** (a DPIA is always required):

- Systematic and extensive evaluation of people based on automated processing, including profiling, with decisions that produce legal or similarly significant effects
- Large-scale processing of special category data (Article 9) or criminal convictions and offences data (Article 10)
- Systematic monitoring of a publicly accessible area on a large scale

**B. The ICO's list of processing likely to result in high risk**:

- Always requires a DPIA: denial of service (decisions on access to a product, service, opportunity or benefit based to any extent on automated decision-making or involving special category data); large-scale profiling; data matching from multiple sources; targeting of children or other vulnerable individuals (marketing, profiling or other automated decision-making, or online services offered directly to children); risk of physical harm if the data is breached
- Requires a DPIA when combined with any of the nine criteria below: innovative technology (including AI); biometric data used to uniquely identify someone; genetic data; invisible processing (relying on the Article 14(5)(b) exception); tracking of geolocation or behaviour

**C. The nine criteria from the European DPIA guidelines** (the detection rules in the right-hand column are ArcKit heuristics; confirm each one against the evidence):

| # | Criterion | Scoring Logic |
|---|-----------|---------------|
| 1 | **Evaluation or scoring** | YES if: AI/ML features mentioned, profiling/scoring in requirements |
| 2 | **Automated decision-making** | YES if: Automated decisions with legal/significant effect in requirements |
| 3 | **Systematic monitoring** | YES if: Continuous tracking, surveillance, monitoring in requirements |
| 4 | **Sensitive data** | YES if: ANY special category data (Article 9) in data model |
| 5 | **Large scale** | YES if: >5000 data subjects mentioned OR "national" scope OR "all citizens" |
| 6 | **Matching datasets** | YES if: Multiple data sources/integrations in data flows |
| 7 | **Vulnerable subjects** | YES if: Children, elderly, disabled, patients identified in stakeholders |
| 8 | **Innovative technology** | YES if: AI/ML, blockchain, biometrics, new tech mentioned |
| 9 | **Prevents rights exercise** | YES if: No mechanism for SAR/deletion/portability in data model |

**DPIA Decision Rules** (apply the first that matches):

- **Any Article 35(3) case applies**: DPIA REQUIRED (UK GDPR Article 35(3))
- **Any item on the ICO's list applies** (on its own, or combined with a criterion where the ICO requires a combination): DPIA REQUIRED (UK GDPR Article 35, ICO list)
- **2+ criteria met**: DPIA REQUIRED. In most cases two criteria together mean a DPIA is needed. The ICO says this is not a strict rule: a decision not to do one needs documented reasons
- **1 criterion met**: DPIA RECOMMENDED. One criterion can be enough to need a DPIA, and the ICO says doing one is good practice. Judge whether the processing is likely to result in a high risk, and record why
- **0 criteria met, and no Article 35(3) case or ICO-listed processing**: DPIA NOT REQUIRED on screening. The controller still decides whether the processing is likely to result in a high risk, taking into account its nature, scope, context and purposes. Record the decision and the reasons, including the DPO's advice. If in doubt, the ICO recommends doing a DPIA

Show the screening results to the user:

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 DPIA Screening Results (Article 35(3), ICO list, nine criteria)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Article 35(3) cases: none detected
ICO list of high-risk processing: none detected

Nine criteria (European DPIA guidelines):
[X] Criterion 4: Sensitive data (Special category data found: Health, Ethnicity)
[X] Criterion 7: Vulnerable subjects (Children identified in stakeholders)
[ ] Criterion 1: Evaluation/scoring (Not detected)
... [continue for all 9 criteria]

**Screening Score**: 2/9 criteria met
**Decision**: ✅ DPIA REQUIRED under UK GDPR Article 35 (two criteria met)

Proceeding to generate full DPIA...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

If the screening shows DPIA NOT REQUIRED, ask the user if they want to proceed anyway (they may want to conduct a DPIA for good practice or to demonstrate accountability).

### Step 5: Generate DPIA Document

**CRITICAL**: Use the **Write tool** to create the DPIA document. DPIAs are typically 3,000-10,000 words: save the document once, to the file, and don't print it in the chat as well.

Generate the DPIA by:

1. **Detect version**: follow `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PROJECT_ID}-DPIA-v*.md` in the project directory, comparing against the current data model and requirements. For a DPIA:
   - **Minor increment** (e.g., 1.0 → 1.1): Scope unchanged — refreshed risk scores, updated mitigations, corrected details
   - **Major increment** (e.g., 1.0 → 2.0): Scope materially changed — new data categories, new processing purposes, fundamentally different risk landscape

2. **Auto-populate Document Control**:
   - **Document ID**: `ARC-{PROJECT_ID}-DPIA-v{VERSION}` (e.g., `ARC-001-DPIA-v1.0`)
   - Version: ${VERSION}
   - Status: DRAFT
   - Date Created: {current_date}
   - Assessment Date: {current_date}
   - Next Review Date: {current_date + 12 months}
   - Classification: OFFICIAL-SENSITIVE

3. **Section 1: DPIA Screening Assessment**:
   - Copy screening results from Step 4
   - List all criteria that were met with evidence from data model

4. **Section 2: Description of Processing**:
   - Project Context: Summarize from user input and requirements
   - Processing Purposes: Extract from DR-xxx requirements and data model "Purpose of Processing" fields
   - Nature of Processing: Describe collection, storage, use, disclosure, deletion
   - Scope of Processing: Data subjects from stakeholder analysis, geographic scope
   - Data Categories: List all PII and special category data from data model entities
   - Data Sources: Extract from data model "Data Flow Sources"
   - Data Destinations: Extract from data model "Data Flow Destinations"
   - Retention Periods: Extract from data model retention policies

5. **Section 3: Consultation**:
   - Internal Stakeholders: Extract from stakeholder RACI (Data Controller, DPO, IT Security)
   - External Stakeholders: Data subjects consultation plans (surveys, focus groups)
   - Data Processors: List any third-party processors from integration requirements

6. **Section 4: Necessity and Proportionality Assessment**:
   - Lawful Basis: Extract GDPR Article 6 basis from each entity in data model
   - Special Category Conditions: Extract GDPR Article 9 conditions from data model
   - Necessity Test: For each processing purpose, justify why it's necessary
   - Proportionality Test: Assess if data collection is proportionate to purpose
   - Data Minimization: Review against architecture principles for minimization

7. **Section 5: Risk Assessment to Data Subjects**:
   - For EACH entity with PII/special category data, identify risks to individuals:
     - Confidentiality risks (data breach, unauthorized access)
     - Integrity risks (data corruption, inaccurate profiling)
     - Availability risks (inability to access/port data)
   - Score each risk using DPIA risk matrix:
     - **Likelihood**: Remote, Possible, Probable
     - **Severity** (impact on individuals): Minimal, Significant, Severe
     - **Overall Risk**: Low (green), Medium (amber), High (red)
   - Link to existing risks in ARC-*-RISK-*.md if they exist

8. **Section 6: Mitigation Measures**:
   - For each high/medium risk, propose mitigations:
     - Technical: Encryption, pseudonymization, access controls (link to secure-by-design controls)
     - Organizational: Policies, training, DPIAs for suppliers
     - Procedural: Breach notification, incident response, audit trails
   - Show residual risk after mitigations
   - Extract existing security controls from ARC-*-SECD-*.md as mitigations

9. **Section 7: ICO Prior Consultation**:
   - If any residual risks remain HIGH after mitigations, flag for ICO prior consultation:

     ```text
     ⚠️  ICO Prior Consultation Required:
     - Risk DPIA-003 (Unauthorized profiling of children) remains HIGH after mitigations
     - Consult the ICO before processing starts: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/do-we-need-to-consult-the-ico/
     ```

   - The ICO gives written advice; it does not approve a DPIA. It aims to respond within eight weeks, extendable to 14 weeks in complex cases. Its response may say the processing can go ahead, advise further mitigation, issue an official warning, or limit or ban the processing. Record the outcome in Section 7 in those terms, never as an ICO approval

10. **Section 8: Sign-Off and Approval**:

- Leave signature fields blank (to be signed by Data Controller, DPO, Senior Responsible Owner)

10a. **Section 9: Integration with Information Security Management**:
    - Map each DPIA mitigation to its security control (9.1) and each DPIA risk to the risk register (9.2)

11. **Section 10: Review and Monitoring**:
    - Set review triggers: any change in the risk the processing represents (UK GDPR Article 35(11) requires a review at least then), major system changes, data breaches, ICO guidance updates, and ArcKit's default 12-month periodic review

12. **Section 11: Traceability to ArcKit Artifacts**:
    - Link to all source artifacts (ARC-*-DATA-*.md, ARC-*-REQ-*.md, ARC-*-STKE-*.md, ARC-000-PRIN-*.md, ARC-*-RISK-*.md)
    - List all DPIA risks with unique IDs (DPIA-001, DPIA-002, etc.)

13. **Section 12: Data Subject Rights Implementation**:
    - For each GDPR right (SAR, rectification, erasure, portability, objection, restriction, automated decision-making):
      - Check if data model has implementation mechanism
      - If YES, describe how it's implemented
      - If NO, flag as a risk and recommend implementation

14. **Section 13: International Data Transfers**:
    - Check if data model shows any international destinations
    - If YES, identify safeguards (SCCs, BCRs, adequacy decisions)
    - If NO safeguards, flag as HIGH risk

15. **Section 14: Children's Data (if applicable)**:
    - If children identified in stakeholders, generate detailed assessment:
      - Age verification mechanisms
      - Parental consent
      - Child-friendly privacy notices
      - Best interests assessment

16. **Section 15: Algorithmic/AI Processing (if applicable)**:
    - If AI/ML detected in requirements, integrate with ai-playbook assessment:
      - Algorithmic bias risks
      - Explainability/transparency
      - Human oversight
      - Link to ATRS record if it exists

16a. **Section 15.4: Agentic Processing** (only when Step 0 found agent artefacts; otherwise delete the three marked blocks as Step 0 says, and change nothing else). With agent artefacts, keep all three blocks and delete only their comment lines, which would otherwise break the list in section 10.1 (Review Triggers) and the table in section 11.1 (Source Artifacts):
    - **15.4.1 Agent-Sourced DPIA Fields**: fill or flag each of the nine fields from the agent artefacts, cited by document ID and section (follow `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md` for any external source). Carry each value into the DPIA section named in the row: memory and retention into section 2.2 (Scope of Processing), its "How long are we keeping it?" retention table; purposes and reuse limits into section 2.3 (Context of Processing); sources combined into section 2.1 (Nature of Processing) and criterion 6 (matching or combining datasets) of section 1.1 (Screening Criteria). **Flag** a field the agent artefacts leave empty or contradict; never fill it with a guess.
    - **15.4.2 Agent Processing Flows**: one flow row per source read, tool call, sub-agent hand-off, model call and store write (such as the PEP's audit log) that carries personal data; every row of AAGR's `Tool and Sub-Agent Disclosures` appears here. Add these flows to the description in section 2.1 (Nature of Processing) too.
    - **15.4.3 Processors and Sub-processors**: every recipient in 15.4.2 outside the controller is a row. A sub-processor's Engaged By names a processor listed in this table; UK GDPR Article 28(2) says a processor must not engage another processor without the controller's prior specific or general written authorisation (Enacted). For an absent contract write `MISSING` with the DPIA risk it raises (for example `MISSING: DPIA-012`), and list that risk under Residual risk in 15.4.1. Any processing location outside the UK, a sub-processor's included, also goes in section 13 (International Data Transfers), table 13.1 (Transfer Details) (UK GDPR Chapter V, as amended by the Data (Use and Access) Act 2025; Enacted).
    - **15.4.4 Automated Decisions by Agents**: for each decision an agent takes or initiates, give its action level and whether it is a significant decision based solely on automated processing. If it is, name the human intervention point and the contest route, and reflect them in section 12.1 (Rights Checklist). UK GDPR Articles 22A–22D replaced Article 22 in full from 5 February 2026; Article 22C requires safeguards that give the person information about the decision and let them make representations, obtain human intervention and contest it (Enacted).
    - **Residual risk**: raise a DPIA-xxx risk in section 5 (Risk Assessment to Data Subjects) and section 6 (Mitigation Measures) for each agent finding that affects individuals (an unknown-owner agent with personal data, a flagged field, a `MISSING` contract, a transfer with no safeguard, an unreviewed significant decision) and carry it into section 6.4 (Residual Risk Assessment).
    - **15.4.5 Regulatory and Guidance Mapping**: one row per regulatory or guidance source relied on in 15.4, each with a provenance label: Enacted, Official guidance, Proposal or Commentary. Checked starting points (re-check the page and record the date):
      - UK GDPR Article 5(1)(b) purpose limitation, (c) data minimisation, (e) storage limitation, Article 28(2), Articles 22A–22D, Chapter V — Enacted (legislation.gov.uk)
      - ICO tech futures: Agentic AI (ico.org.uk) — Commentary: the ICO says its tech futures reports "are not guidance or formal regulatory expectations"
      - ICO guidance *Automated decision-making, including profiling* (ico.org.uk), published as final guidance on 9 December 2026 after a consultation from 31 March to 29 May 2026 — Official guidance
      - The ICO's statutory code of practice on AI and automated decision-making, which the ICO says it will develop, informed by that guidance — Proposal
      When the ICO publishes guidance on agentic AI, add it as a new row with its own provenance and map it to existing sections; don't restructure the DPIA. Never present a proposal or commentary as an obligation.
    - **Review trigger**: tick the "Agent change" trigger in section 10.1 (Review Triggers). A change of an agent's purpose, personal data, tools, sub-agents, model or provider, or memory and retention reopens this DPIA.

17. **Section 16: Summary and Conclusion**:
    - Summary table: Total risks, high/medium/low breakdown, key mitigations, ICO consultation needed?
    - Action plan: List all recommendations with owners and deadlines

Before writing the file, read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and verify all **Common Checks** plus the **DPIA** per-type checks pass. Fix any failures before proceeding.

Write the complete DPIA document to:

```text
projects/{project_id}/ARC-{PROJECT_ID}-DPIA-v${VERSION}.md
```

### Step 6: Risk Register Integration (Optional)

Ask the user:

```text
📊 DPIA generated with [N] risks identified.

Would you like to add DPIA risks to the project risk register?
This will create/update: projects/{project_id}/ARC-*-RISK-*.md

[Y/N]
```

If YES:

1. Read `projects/{project_id}/ARC-*-RISK-*.md` (or create from template if it doesn't exist)
2. Add each DPIA risk as a new entry with:
   - Risk ID: DPIA-001, DPIA-002, etc.
   - Category: "Data Protection"
   - Source: "DPIA Assessment"
   - Link back to DPIA document
3. Update the risk register file

### Step 7: Summary Output

**IMPORTANT**: Do NOT output the full DPIA document to the chat (it's too large). Instead, show a concise summary:

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ DPIA Generated Successfully
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📄 Document: projects/{project_id}/ARC-{PROJECT_ID}-DPIA-v{VERSION}.md
📋 Document ID: {document_id}
📅 Assessment Date: {date}
🔒 Classification: OFFICIAL-SENSITIVE

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 Assessment Summary
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**DPIA Screening**: {Article 35(3) case or ICO-listed processing, if any}; {N}/9 criteria met → {DPIA REQUIRED / DPIA RECOMMENDED / DPIA NOT REQUIRED}

**Processing Overview**:
- Data Subjects: {list data subject categories}
- Personal Data: {N} entities with PII
- Special Category Data: {YES/NO} ({categories if yes})
- Lawful Basis: {primary Article 6 basis}
- Retention Period: {typical retention}

**Risk Assessment**:
- Total Risks Identified: {N}
  - 🔴 High: {N} (requires immediate action)
  - 🟠 Medium: {N} (requires mitigation)
  - 🟢 Low: {N} (accepted)

**Key Risks**:
1. DPIA-001: {risk description} - {severity}
2. DPIA-002: {risk description} - {severity}
3. DPIA-003: {risk description} - {severity}

**Mitigations Proposed**: {N} technical, organizational, and procedural controls

**Needs Confirmation**: {N} risks cited only to unverified sources, each with the role to confirm it (omit if none)

**Assumptions**: {each default taken, including each source mark that stood without an answer} (omit if none)

{Only if agent artefacts were read: **Agentic Processing**: {N} agents, {N} processing flows, {N} processors and sub-processors, {N} fields flagged, {N} significant automated decisions}

**ICO Prior Consultation**: {REQUIRED / NOT REQUIRED}
{If required: List residual high risks that trigger consultation}

**Data Subject Rights**:
- ✅ Implemented: {list rights with mechanisms}
- ❌ Not Implemented: {list rights needing implementation}

**Next Steps**:
1. Review and approve DPIA (Data Controller, DPO, SRO signatures)
2. {If ICO consultation needed: Contact ICO before processing}
3. Implement recommended mitigations
4. Review the DPIA whenever the risk changes (UK GDPR Article 35(11)), and at least every 12 months (ArcKit's default)
5. {If children's data: Implement age verification and parental consent}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔗 Traceability
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**Source Artifacts**:
- ✅ Data Model: projects/{project_id}/ARC-*-DATA-*.md
- ✅ Requirements: projects/{project_id}/ARC-*-REQ-*.md
- ✅ Stakeholders: projects/{project_id}/ARC-*-STKE-*.md
- ✅ Architecture Principles: projects/000-global/ARC-000-PRIN-*.md

**Related Artifacts**:
- Risk Register: projects/{project_id}/ARC-*-RISK-*.md ({added/updated})
- Secure by Design: projects/{project_id}/ARC-*-SECD-*.md
- {If AI: AI Playbook: projects/{project_id}/ARC-*-AIPB-*.md}
- {If AI: ATRS: projects/{project_id}/ARC-*-ATRS-*.md}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📚 References
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

- UK GDPR Article 35: https://www.legislation.gov.uk/eur/2016/679/article/35
- ICO DPIA Guidance: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/what-is-a-dpia/
- ICO When do we need to do a DPIA?: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/when-do-we-need-to-do-a-dpia/
- ICO Prior Consultation: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/do-we-need-to-consult-the-ico/

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Important Notes

2. **Legal Requirement**: A DPIA is **mandatory** under UK GDPR Article 35 when processing is likely to result in high risk to individuals. Failure to conduct a DPIA when required can result in ICO enforcement action. The ICO says its DPIA guidance is under review because of changes made by the Data (Use and Access) Act 2025: check the ICO pages before relying on a detail.

3. **Use Write Tool**: DPIAs are large documents (typically 3,000-10,000 words). You MUST use the Write tool to create the file. Do NOT output the full DPIA in the chat.

4. **Risk Assessment Focus**: DPIA risks focus on **impact on individuals** (privacy harm, discrimination, physical harm, financial loss, reputational damage), NOT organizational risks. This is different from the risk register.

5. **Screening is Critical**: Always perform the Step 4 screening first (Article 35(3) cases, the ICO's list, then the nine criteria from the European DPIA guidelines). If the screening shows DPIA not required, don't generate a full DPIA unless the user explicitly requests it.

6. **Data Model Dependency**: A DPIA cannot be generated without a data model. The data model is the source of truth for what personal data is being processed.

7. **Bidirectional Risk Links**: DPIA risks should be added to the risk register (with "Data Protection" category), and existing privacy risks in the risk register should be referenced in the DPIA.

8. **Mitigation Sources**: Extract security controls from the Secure by Design assessment as DPIA mitigations. This creates traceability from risks → mitigations → security controls.

9. **ICO Consultation Threshold**: If ANY residual risk remains HIGH after mitigations, ICO prior consultation is required before processing can begin (UK GDPR Article 36). The ICO responds with written advice, not an approval.

10. **Children's Data**: If processing children's data, the DPIA must include additional assessment of age verification, parental consent, best interests, and child-friendly privacy notices.

11. **AI/ML Systems**: If the system uses AI/ML for profiling, automated decision-making, or algorithmic processing, integrate with `/arckit:ai-playbook` assessment and link to ATRS record.

11a. **AI agents**: When the project has AAGR, AAOV or AAGI documents, section 15.4 reads them. The DPIA stays the authoritative privacy artefact: agent artefacts feed it, and a disagreement is flagged here, not settled there. With no agent artefacts, section 15.4 and the two agent lines in sections 10.1 and 11.1 are left out, so the DPIA is the same as before.

12. **Classification**: DPIAs contain sensitive information about data protection risks and vulnerabilities. Always classify as **OFFICIAL-SENSITIVE** at minimum.

13. **Review Cycle**: UK GDPR Article 35(11) requires a review at least when the risk represented by the processing changes. The 12-month periodic review is ArcKit's default, not a legal requirement. Review and update the DPIA when:
    - New processing activities are added
    - Data protection risks change
    - ICO guidance is updated
    - A data breach occurs
    - The 12-month review date is reached

- **Markdown escaping**: When writing less-than or greater-than comparisons, always include a space after `<` or `>` (e.g., `< 3 seconds`, `> 99.9% uptime`) to prevent markdown renderers from interpreting them as HTML tags or emoji

## Success Criteria

- ✅ DPIA document created at `projects/{project_id}/ARC-{PROJECT_ID}-DPIA-v${VERSION}.md`
- ✅ DPIA screening (Article 35(3) cases, ICO list, nine criteria) performed and documented
- ✅ All personal data and special category data from data model included
- ✅ Processing purposes extracted from requirements
- ✅ Data subjects and vulnerable groups identified from stakeholders
- ✅ Risk assessment completed with likelihood, severity, and overall risk scores
- ✅ Mitigations proposed for all high and medium risks
- ✅ ICO prior consultation flagged if residual high risks remain
- ✅ Data subject rights implementation assessed (SAR, deletion, portability, etc.)
- ✅ International transfer safeguards identified if applicable
- ✅ Children's data assessment completed if applicable
- ✅ AI/algorithmic processing assessment completed if applicable
- ✅ If agent artefacts exist: section 15.4 fills or flags all nine fields, every tool and sub-agent disclosure is a processing flow, and every external recipient is in the processor table
- ✅ Traceability links to data model, requirements, stakeholders, principles, risk register
- ✅ Summary output shows key metrics, risks, and next steps
- ✅ Document classified as OFFICIAL-SENSITIVE
- ✅ Review triggers set (risk change, per Article 35(11)) and ArcKit's default 12-month review date set

## Example Usage

```text
/arckit:dpia Generate DPIA for NHS appointment booking system

/arckit:dpia Create data protection impact assessment for HMRC chatbot handling taxpayer queries

/arckit:dpia Assess DPIA necessity for Windows 11 deployment (employee data only)
```
