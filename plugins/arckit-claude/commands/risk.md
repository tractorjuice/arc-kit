---
description: Create comprehensive risk register following HM Treasury Orange Book principles
doc-type: RISK
argument-hint: "<project ID or category, e.g. '001', 'procurement risks'>"
effort: high
handoffs:
  - command: sobc
    description: Feed risk register into SOBC Management Case
  - command: requirements
    description: Create risk-driven requirements
  - command: secure
    description: Validate security controls against risks
  - command: tenders
    description: Ground supplier-concentration risk in real UK procurement award data
    condition: UK government procurement context
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

You are helping an enterprise architect create a comprehensive risk register following the principles of HM Treasury's Orange Book (May 2023 edition).

## About Orange Book Risk Management

[The Orange Book: Management of Risk – Principles and Concepts](https://www.gov.uk/government/publications/orange-book/the-orange-book-management-of-risk-principles-and-concepts) is HM Treasury's guidance on risk management in government. The current edition (May 2023) builds on the 2020 version and adds Part II. It sets principles: it does not prescribe a register format, a scoring matrix or a set of response labels. It provides:

- **Part I**: five main principles, Sections A to E (Governance and Leadership; Integration; Collaboration and Best Information; Risk Management Processes; Continual Improvement). The main principles are mandatory and the supporting principles advisory: each organisation discloses compliance, or explains its departures, in the governance statement accompanying its annual resource accounts
- **Part II**: the Risk Control Framework: four pillars (Governance and Management Framework; Roles and Accountabilities; Strategy, Planning and Reporting; Standards, Policies and Procedures) underpinned by the three lines model
- **Risk analysis (D4, Annex 5)**: a common set of risk criteria, used to assess the likelihood of a risk occurring and its consequences should it happen
- **Risk evaluation and treatment options (D6)**: compare the analysis with risk appetite, then choose one or more of: avoid the risk by not starting or continuing the activity; take or increase the risk to pursue an opportunity; retain the risk by informed decision; change the likelihood; change the consequences, including planning contingency activities; share the risk, for example through commercial contracts
- **Treatment plans (D8)**: for each chosen option, the rationale, actions, accountability and responsibility, resources, performance measures and early warning indicators, constraints, timescales, and reporting and monitoring
- **Risk appetite**: the nature and extent of risk the organisation is willing to take to achieve its objectives

**ArcKit conventions, not Orange Book terms**: the 4Ts response labels (Tolerate, Treat, Transfer, Terminate) and the inherent (before controls) and residual (after controls) scores are ArcKit's register conventions. The Orange Book uses neither. Map each 4Ts response to the D6 option it represents (step 7), and never present the 4Ts or inherent and residual scoring as Orange Book requirements.

**Withdrawn supplementary guidance**: on 29 July 2026 HM Treasury deleted four supplementary documents from the [Orange Book publication page](https://www.gov.uk/government/publications/orange-book) as out of date: the Portfolio Risk Management Guidance Orange Book Annex, the Risk Appetite Guidance Note, the Risk Management Skills and Capabilities Framework, and the Good Practice Guide: Risk Reporting. Do not cite any of them as current guidance.

## User Input

```text
$ARGUMENTS
```

## Instructions

> **Note**: The ArcKit Project Context hook has already detected all projects, artifacts, external documents, and global policies. Use that context below — no need to scan directories manually.

This command creates a **comprehensive risk register** following HM Treasury Orange Book principles and integrates with ArcKit's stakeholder-driven workflow.

**When to use this:**

- **After**: `/arckit:stakeholders` (required: every risk needs an owner)
- **Before**: `/arckit:sobc` (SOBC Management Case Part E uses risk register)
- **Purpose**: Identify, assess, and manage project risks following the Orange Book's principles

1. **Read existing artifacts** from the project context:

   **MANDATORY** (warn if missing):
   - **STKE** (Stakeholder Analysis) — Extract: risk owners from RACI matrix, affected stakeholders, conflict analysis (conflicts ARE risks), stakeholder drivers (drivers under threat = strategic risks)
     - If missing: stop and warn the user to run `/arckit:stakeholders` first: every risk must have an owner

   **RECOMMENDED** (read if available, note if missing):
   - **PRIN** (Architecture Principles, in 000-global) — Extract: technology standards, compliance requirements — non-compliance creates risks
   - `projects/000-global/risk-appetite.md` — Extract: risk appetite thresholds for assessment calibration
   - **REQ** (Requirements) — Extract: complex requirements that create risks, NFRs that mitigate risks

   **OPTIONAL** (read if available, skip silently):
   - **SOBC** (Business Case) — Extract: financial risks, ROI assumptions at risk
   - **DPIA** (Data Protection Impact Assessment) — Extract: data protection risks, privacy risks

2. **Understand the request**: The user may be:
   - Creating initial risk register (most common)
   - Updating existing risk register with new risks
   - Reassessing risks after changes
   - Creating organizational risk appetite (advanced - if user asks for this specifically)

3. **Read external documents and policies**:
   - Read any **global policies** listed in the project context (`000-global/policies/`) — extract risk appetite, risk tolerance thresholds, threat landscape, industry benchmarks
   - Read any **external documents** listed in the project context (`external/` files) — extract previous risk findings, mitigation effectiveness, residual risks, lessons learned
   - Read any **enterprise standards** in `projects/000-global/external/` — extract enterprise risk frameworks, threat intelligence reports
   - If no external risk docs exist but they would improve the assessment, ask: "Do you have a risk appetite statement, previous risk assessments, or external threat reports? I can read PDFs directly. Place them in `projects/000-global/policies/` and re-run, or skip."
   - **Citation traceability**: When referencing content from external documents, follow the citation instructions in `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. Place inline citation markers (e.g., `[PP-C1]`) next to findings informed by source documents and populate the "External References" section in the template.
   - **Unverified sources** (citation instructions, "Unverified Sources"): give each meeting transcript, AI summary or unconfirmed notes an unverified Type, and add the `**Needs confirmation**` line to each risk cited only to such sources, naming the stakeholder role who should confirm it. If you suggested a mark from a cue, use the AskUserQuestion tool to ask, in one call, one question per such source (header `Source`; the first four, the rest keep the suggestion): "{suggested Type} (Recommended)" or "Confirmed", meaning someone who was there has checked it, which you write as the Type with `(confirmed)`, e.g. `Transcript (confirmed)` (`${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`). Before suggesting marks, read the Document Register of the latest `projects/{project-dir}/ARC-{PROJECT_ID}-RISK-v*.md`, if one exists: where a row's Type ends `(confirmed)`, keep that Type for the same file (match Filename and Source Location, never Doc ID), and don't suggest or ask about it again. Ask nothing if no source is left with a cue. With no answer, keep the suggestion and list it as an assumption.

4. **Determine project context**:
   - If user mentions "UK Government", "public sector", "department", "ministry" → Include regulatory/parliamentary risks
   - If user mentions specific industry → Include industry-specific risk categories
   - Check stakeholder analysis for context on project scale, complexity, stakeholders

5. **Read stakeholder analysis carefully**:
   - Extract risk owners from RACI matrix (Accountable = Risk Owner)
   - Extract affected stakeholders (who cares about which risks?)
   - Extract stakeholder concerns from conflict analysis (these ARE risks!)
   - Extract stakeholder drivers (drivers under threat = strategic risks)
   - Every risk must have a risk owner from stakeholder analysis

6. **Identify risks across ArcKit's six risk categories**:

   Use these six categories. They are ArcKit's grouping, not the Orange Book's: Orange Book Annex 4 lists example categories (strategy, governance, operations, legal, property, financial, commercial, people, technology, information, security, project/programme, reputational) and says they are not intended to be comprehensive. Check the Annex 4 list for sources of risk the six categories might miss, and record each such risk under the closest ArcKit category:

   **STRATEGIC Risks**:
   - Risks to strategic objectives and organizational goals
   - Competitive position, market changes, policy changes
   - Stakeholder drivers under threat
   - Example: "Strategic direction changes mid-project"

   **OPERATIONAL Risks**:
   - Risks to operations, service delivery, business continuity
   - Resource availability, skills gaps, dependencies
   - Process failures, quality issues
   - Example: "Insufficient cloud migration expertise in team"

   **FINANCIAL Risks**:
   - Budget overruns, funding shortfalls, ROI not achieved
   - Cost escalation, currency fluctuations
   - Economic downturn impact
   - Example: "Cloud costs exceed budget by 40%"

   **COMPLIANCE/REGULATORY Risks**:
   - Non-compliance with laws, regulations, policies
   - Audit findings, regulatory penalties
   - Data protection (GDPR, DPA 2018), procurement rules
   - Example: "GDPR non-compliance due to data transfer"

   **REPUTATIONAL Risks**:
   - Damage to reputation, stakeholder confidence, public perception
   - Media scrutiny, parliamentary questions (UK Gov)
   - Service failures visible to public
   - Example: "High-profile service outage damages citizen trust"

   **TECHNOLOGY Risks**:
   - Technical failure, cyber security, legacy system issues
   - Vendor lock-in, technology obsolescence
   - Integration challenges, scalability limitations
   - Example: "Legacy integration fails during peak load"

   **Supplier-concentration risk (if procurement evidence exists):** If a `TNDR` (Procurement Market Intelligence) or `CMPT` (Competitor Landscape) artefact exists at `projects/{P}/research/ARC-{P}-{TNDR,CMPT}-*.md`, read its Concentration section. If `concentration_flag` is HIGH (a single supplier holds > 50% of awarded value, or the top 3 hold > 80%), record a **single-supplier-dependency / supplier-concentration risk** under the dependencies category (OPERATIONAL), citing the notice-backed figures and supplier name. Carry the caveat that awarded value is not actual spend — it evidences market structure, not committed cost. If no such artefact exists, skip silently.

7. **For EACH risk identified, create comprehensive risk profile**:

   **Read the template** (with user override support):
   - **First**, check if `.arckit/templates-custom/risk-register-template.md` exists in the project root, then `.arckit/templates/risk-register-template.md`
   - **If found**: Read the user's customized template (user override takes precedence)
   - **If not found**: Read `${CLAUDE_PLUGIN_ROOT}/templates/risk-register-template.md` (default)
   - **Then read** `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md` and resolve the `<!-- DOC-CONTROL-HEADER -->` marker in the template before writing. Do not hand-write the Document Control table: the partial `RENDERING.md` selects is the only source of the 14 standard fields and of the classification ladder.

   > **Tip**: Users can customize templates with `/arckit:customize risk-register`

   Populate the template with:

   **Risk Identification**:
   - **Risk ID**: R-001, R-002, R-003, etc. (sequential)
   - **Category**: STRATEGIC | OPERATIONAL | FINANCIAL | COMPLIANCE | REPUTATIONAL | TECHNOLOGY
   - **Risk Title**: Short, clear description (5-10 words)
   - **Risk Description**: Detailed description of the risk (2-3 sentences)
   - **Root Cause**: What underlying issue creates this risk?
   - **Trigger Events**: What events would cause this risk to materialize?
   - **Consequences if Realized**: What happens if this risk occurs? (tangible impacts)
   - **Affected Stakeholders**: Link to ARC-{PROJECT_ID}-STKE-v*.md (who is impacted?)
   - **Related Objectives**: Link to stakeholder goals/business objectives that are threatened

   **Inherent Risk Assessment** (BEFORE controls):

   **Inherent Likelihood** (1-5 scale):
   - **1 - Rare**: < 5% probability, highly unlikely
   - **2 - Unlikely**: 5-25% probability, could happen but probably won't
   - **3 - Possible**: 25-50% probability, reasonable chance
   - **4 - Likely**: 50-75% probability, more likely to happen than not
   - **5 - Almost Certain**: > 75% probability, expected to occur

   **Inherent Impact** (1-5 scale):
   - **1 - Negligible**: Minimal impact, easily absorbed, < 5% variance
   - **2 - Minor**: Minor impact, manageable within reserves, 5-10% variance
   - **3 - Moderate**: Significant impact, requires management effort, 10-20% variance
   - **4 - Major**: Severe impact, threatens objectives, 20-40% variance
   - **5 - Catastrophic**: Existential threat, project failure, > 40% variance

   **Inherent Risk Score**: Likelihood × Impact (1-25)
   - **1-5**: Low (Green)
   - **6-12**: Medium (Yellow)
   - **13-19**: High (Orange)
   - **20-25**: Critical (Red)

   **Current Controls and Mitigations**:
   - **Existing Controls**: What controls are already in place?
   - **Control Effectiveness**: Weak | Adequate | Strong
   - **Control Owners**: Who maintains these controls?
   - **Evidence of Effectiveness**: How do we know controls work?

   **Residual Risk Assessment** (AFTER controls):

   **Residual Likelihood** (1-5): Likelihood after controls applied
   **Residual Impact** (1-5): Impact after controls applied
   **Residual Risk Score**: Likelihood × Impact (after controls)

   **Risk Response (4Ts Framework)**:

   Select ONE primary response. The 4Ts are ArcKit's labels; for each risk, also record the Orange Book D6 treatment option the response represents:

   - **TOLERATE** (Orange Book D6: retain the risk by informed decision): Accept the risk (within risk appetite, cost of mitigation exceeds benefit)
     - When to use: Low residual risk score (1-5), within appetite
     - Example: "Minor UI inconsistency - aesthetic only, no functional impact"

   - **TREAT** (Orange Book D6: change the likelihood and/or change the consequences, including planning contingency activities): Mitigate or reduce the risk (implement additional controls)
     - When to use: Medium/High risk, can be reduced through actions
     - Example: "Implement automated testing to reduce defect risk"

   - **TRANSFER** (Orange Book D6: share the risk, for example through commercial contracts): Share the risk with a third party (insurance, outsourcing, contracts)
     - When to use: Low likelihood/high impact, can be insured or contracted out
     - Example: "Purchase cyber insurance for breach liability"

   - **TERMINATE** (Orange Book D6: avoid the risk by not starting or continuing the activity that gives rise to it): Stop the activity creating the risk
     - When to use: High likelihood/high impact, exceeds appetite, cannot be mitigated
     - Example: "Cancel high-risk vendor contract, source alternative"

   The Orange Book also allows **taking or increasing a risk in order to pursue an opportunity**. The 4Ts have no label for it: where that is the decision, say so in the response rationale, name the opportunity, and record the risk appetite assessment that supports it.

   **Risk Ownership**:
   - **Risk Owner**: From stakeholder RACI matrix (Accountable role = Risk Owner)
   - **Action Owner**: Responsible for implementing mitigations
   - **Escalation Path**: Who to escalate to if risk materializes?

   **Action Plan**:
   - **Additional Mitigations Needed**: What else should we do?
   - **Specific Actions**: Concrete steps with owners
   - **Target Date**: When will mitigations be in place?
   - **Target Residual Risk**: What score are we aiming for after mitigations?
   - **Success Criteria**: How will we know mitigations are effective?

   **Risk Status**:
   - **Open**: Newly identified, not yet addressed
   - **In Progress**: Mitigations underway
   - **Monitoring**: Mitigations in place, monitoring effectiveness
   - **Closed**: Risk no longer applicable
   - **Accepted**: Risk tolerated within appetite

   **Risk Appetite Assessment** (if organizational appetite exists):
   - **Risk Appetite Threshold**: What's the appetite for this category?
   - **Assessment**: Within Appetite | Exceeds Appetite | Significantly Exceeds Appetite
   - **Justification**: Why is this acceptable/not acceptable?
   - **Escalation Required**: Yes/No (if exceeds appetite)

8. **Generate comprehensive risk register** with these sections:

   **A. Executive Summary**:
   - Total risks identified (by category)
   - Risk profile distribution:
     - Critical risks (score 20-25): X risks
     - High risks (score 13-19): Y risks
     - Medium risks (score 6-12): Z risks
     - Low risks (score 1-5): W risks
   - Risks exceeding organizational appetite: N risks
   - Overall risk profile: Acceptable | Concerning | Unacceptable
   - Key risks requiring immediate attention (top 3-5)
   - Recommended actions and decisions needed

   **B. Risk Matrix Visualization** (using ASCII 5×5 matrix):

   Create TWO 5×5 matrices showing Likelihood (rows) × Impact (columns):

   **Inherent Risk Matrix** (before controls):

   ```text
                                       IMPACT
                 1-Minimal   2-Minor    3-Moderate   4-Major    5-Severe
              ┌───────────┬───────────┬───────────┬───────────┬───────────┐
   5-Almost   │           │           │   R-003   │   R-007   │   R-001   │
   Certain    │    5      │    10     │    15     │    20     │    25     │
              ├───────────┼───────────┼───────────┼───────────┼───────────┤
   4-Likely   │           │           │           │   R-009   │   R-004   │
              │    4      │    8      │    12     │    16     │    20     │
   L          ├───────────┼───────────┼───────────┼───────────┼───────────┤
   I 3-Possible│          │           │   R-002   │           │           │
   K          │    3      │    6      │    9      │    12     │    15     │
   ...        └───────────┴───────────┴───────────┴───────────┴───────────┘

   Legend: Critical (20-25)  High (13-19)  Medium (6-12)  Low (1-5)
   ```

   **Residual Risk Matrix** (after controls): Same format showing new positions

   Show movement: "R-001 moved from Critical (25) to Medium (6) after controls"

   **C. Top 10 Risks** (by residual score):

   Ranked table:
   | Rank | ID | Title | Category | Residual Score | Owner | Status | Response |
   |------|-----|-------|----------|----------------|-------|--------|----------|
   | 1 | R-001 | ... | STRATEGIC | 20 | CEO | In Progress | Treat |

   **D. Risk Register** (detailed table):

   Full table with columns:
   - Risk ID
   - Category
   - Title
   - Description
   - Inherent L/I/Score
   - Controls
   - Residual L/I/Score
   - 4Ts Response
   - Owner
   - Status
   - Actions
   - Target Date

   **E. Risk by Category Analysis**:

   For each category (STRATEGIC, OPERATIONAL, etc.):
   - Number of risks
   - Average inherent score
   - Average residual score
   - Effectiveness of controls (% reduction)
   - Key themes

   **F. Risk Ownership Matrix**:

   Show which stakeholder owns which risks (from RACI):

   | Stakeholder | Owned Risks | Critical/High Risks | Notes |
   |-------------|-------------|---------------------|-------|
   | CFO | R-003, R-007, R-012 | 1 Critical, 2 High | Heavy concentration of financial risks |
   | CTO | R-001, R-004, R-009 | 2 Critical | Technology risk owner |

   **G. 4Ts Response Summary**:

   | Response | Orange Book option (D6) | Count | % | Key Examples |
   |----------|-------------------------|-------|---|--------------|
   | Tolerate | Retain by informed decision | 5 risks | 25% | R-006, R-010... |
   | Treat | Change the likelihood or the consequences | 12 risks | 60% | R-001, R-002... |
   | Transfer | Share the risk | 2 risks | 10% | R-005 (insurance) |
   | Terminate | Avoid the risk | 1 risk | 5% | R-008 (cancel activity) |

   **H. Risk Appetite Compliance** (if organizational appetite exists):

   | Category | Appetite Threshold | Risks Within | Risks Exceeding | Action Required |
   |----------|-------------------|--------------|-----------------|-----------------|
   | STRATEGIC | Medium (12) | 3 | 2 | Escalate to Board |
   | FINANCIAL | Low (6) | 5 | 1 | CFO approval needed |

   **I. Action Plan**:

   Prioritized list of risk mitigation actions:

   | Priority | Action | Risk(s) Addressed | Owner | Due Date | Status |
   |----------|--------|-------------------|-------|----------|--------|
   | 1 | Implement automated backups | R-001 (Critical) | CTO | 2025-11-15 | In Progress |
   | 2 | Obtain cyber insurance | R-005 (High) | CFO | 2025-12-01 | Not Started |

   **J. Monitoring and Review Framework**:

   - **Review Frequency**: Monthly for Critical/High risks, Quarterly for Medium/Low
   - **Escalation Criteria**: Any risk increasing by 5+ points, any new Critical risk
   - **Reporting Requirements**:
     - Weekly: Critical risks to Steering Committee
     - Monthly: All risks to Project Board
     - Quarterly: Risk appetite compliance to Audit Committee
   - **Next Review Date**: [Date]
   - **Risk Register Owner**: [Name from stakeholder RACI]

   **K. Integration with SOBC**:

   Note which sections of SOBC use this risk register:
   - **Strategic Case**: Strategic risks inform "Why Now?" and urgency
   - **Economic Case**: Risk-adjusted costs use financial risks + optimism bias
   - **Management Case Part E**: Full risk register feeds into risk management section
   - **Recommendation**: High risks may influence option selection

9. **Ensure complete traceability to stakeholders**:

   Every risk must link back to stakeholder analysis:

   ```text
   Stakeholder: CFO (from ARC-{PROJECT_ID}-STKE-v*.md)
     → Concern: Budget overrun risk (from conflict analysis)
       → Risk R-003: Cloud costs exceed budget 40% (FINANCIAL, High)
         → Risk Owner: CFO (from RACI matrix - Accountable)
           → Action: Implement FinOps controls, monthly cost reviews
             → Success Criterion: Costs within 5% of budget monthly
   ```

10. **Flag risks that need escalation**:

   Identify risks that require immediate action:

- **Critical risks** (score 20-25): Escalate to steering committee immediately
- **Risks exceeding appetite**: Escalate to risk owner + approval authority
- **Increasing risk trends**: Risks getting worse over time
- **Unmitigated high risks**: High risks with no treatment plan

11. **Populate Document Control**: give every field in the header a value before you write.

    - `[PROJECT_ID]` → Extract from project path (e.g., "001")
    - `[VERSION]` → from `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md`: "1.0" only when no earlier `ARC-{PROJECT_ID}-RISK-v*.md` exists; a re-run writes the next version beside the earlier register, never over it
    - `[DATE]` / `[YYYY-MM-DD]` → Current date in YYYY-MM-DD format
    - `[DOCUMENT_TYPE_NAME]` → Document purpose
    - `ARC-[PROJECT_ID]-RISK-v[VERSION]` → Generated document ID
    - `[STATUS]` → "DRAFT" for new documents
    - **Classification** → comes from the resolved Document Control header, not from a placeholder. `_partials/RENDERING.md` fixes the ladder from the artefact's own regime; Where that regime falls through to user config, `default_classification` from the Resolved ArcKit options applies; use `${user_config.default_classification}` only when they list none.
    - `[PROJECT_NAME]` → Full project name (user-provided)
    - `[OWNER_NAME_AND_ROLE]` → Document owner (user-provided)
    - `[REVIEWER_NAME]` → `[PENDING]` until a person reviews it
    - `[APPROVER_NAME]` → `[PENDING]` until a person approves it
    - `[DISTRIBUTION_LIST]` → "Project Team, Architecture Team", or `[PENDING]`

    Revision History:

    ```markdown
    | 1.0 | {DATE} | ArcKit AI | Initial creation from `/arckit:risk` command | [PENDING] | [PENDING] |
    ```

    Generation Metadata Footer:

    ```markdown
    **Generated by**: ArcKit `/arckit:risk` command
    **Generated on**: {DATE}
    **ArcKit Version**: {ARCKIT_VERSION}
    **Project**: {PROJECT_NAME} (Project {PROJECT_ID})
    **AI Model**: [Actual model name]
    ```

12. **Check, then write**:

    - Read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the draft against the **Common Checks** plus the **RISK** per-type checks. Fix what fails and check once more. If a check still fails, write the file anyway and name each failing check under "Checks still failing" in the summary. Don't loop.
    - Use the Write tool to create `projects/NNN-project-name/ARC-{PROJECT_ID}-RISK-v{VERSION}.md` (create the project directory if it doesn't exist). Don't print the document in your reply: it is in the file, and printing it as well doubles the output.

    **Done when**: the file is written; every risk has an R-xxx ID, a category, likelihood, impact and score, an owner from the stakeholder analysis, a treatment and a residual score; every risk that step 10 flags for escalation is listed as such; or each item that still falls short is named under "Checks still failing" in the summary below.

13. **Show summary only**:

    After writing the file, show this summary and nothing else:

    Open with the heading `## Risk Register Complete ✅`. [If any check is still failing, use this heading instead: `## Risk Register Written: [N] Checks Failing`]

    1. **Location**: `projects/NNN-project-name/ARC-{PROJECT_ID}-RISK-v{VERSION}.md`
    2. **Summary**:
       - "Created comprehensive risk register following HM Treasury Orange Book principles"
       - "Identified [X] risks across 6 categories"
       - "Risk profile: [X] Critical, [Y] High, [Z] Medium, [W] Low"
       - "Overall residual risk score: [X]/500 ([Y]% reduction from inherent)"
       - "All [X] risks have owners from stakeholder RACI matrix"
       - "[N] risks require immediate escalation (exceed appetite or critical)"
       - "[N] risks need confirmation (cited only to unverified sources)", each with the role to confirm it (omit if none)
    3. **Top 3 Risks**:
       - "1. R-001 (STRATEGIC, Critical 20): [Title] - Owner: [Name]"
       - "2. R-002 (TECHNOLOGY, High 16): [Title] - Owner: [Name]"
       - "3. R-003 (FINANCIAL, High 15): [Title] - Owner: [Name]"
    4. **4Ts Distribution**:
       - "Tolerate: X% | Treat: Y% | Transfer: Z% | Terminate: W%"
    5. **Next steps**:
       - "Review with [Risk Owners] to validate assessment"
       - "Escalate [N] critical/high risks to Steering Committee"
       - "Use risk register for SOBC Management Case Part E"
       - "Implement priority actions from Action Plan"
       - "Schedule monthly risk review meeting"

    **Assumptions**: [each default taken, including each source mark that stood without an answer] (omit if none)

    **Checks still failing**: [None, or each checklist check that still fails after one fix]

## Orange Book Compliance Checklist

Ensure the risk register shows how it supports each of the Orange Book's five main principles. Compliance with the Orange Book belongs to the organisation, which discloses it or explains departures in its governance statement; a project risk register is evidence towards that. Do not describe the register itself as "Orange Book compliant", and do not present the 4Ts or inherent and residual scoring as Orange Book requirements.

- ✅ **A. Governance and Leadership**: Risk owners assigned from senior stakeholders
- ✅ **B. Integration**: Risks linked to objectives, stakeholders, and business case
- ✅ **C. Collaboration and Best Information**: Risks sourced from stakeholder concerns and expert judgment
- ✅ **D. Risk Management Processes**: Systematic identification, assessment against common criteria for likelihood and consequences, treatment options mapped to D6, treatment plans (D8), monitoring and reporting
- ✅ **E. Continual Improvement**: Review framework and action plan for ongoing management

## Common Risk Patterns

**Pattern 1: Technology Modernization**:

- TECHNOLOGY: Legacy system failure during migration (High)
- OPERATIONAL: Skills gap in new technology (Medium)
- FINANCIAL: Cloud costs exceed estimates (Medium)
- REPUTATIONAL: Service outage during cutover (High)

**Pattern 2: New Digital Service**:

- STRATEGIC: User adoption below target (High)
- TECHNOLOGY: Scalability limitations at peak (High)
- COMPLIANCE: GDPR/Accessibility non-compliance (Critical)
- OPERATIONAL: Support team not ready for go-live (Medium)

**Pattern 3: Vendor Procurement**:

- FINANCIAL: Vendor pricing increases post-contract (Medium)
- OPERATIONAL: Vendor delivery delays (Medium)
- TECHNOLOGY: Vendor lock-in limits future options (High)
- REPUTATIONAL: Vendor security breach affects reputation (High)

## UK Government Specific Risks

For UK Government/public sector projects, include:

**STRATEGIC**:

- Policy/ministerial direction change mid-project
- Manifesto commitment not delivered
- Machinery of government changes

**COMPLIANCE/REGULATORY**:

- HM Treasury approval delays (Treasury approvals process: spend above the department's delegated authority limit, or novel, contentious or repercussive spend)
- NAO audit findings
- PAC scrutiny and recommendations
- FOI requests reveal sensitive information
- Judicial review of procurement

**REPUTATIONAL**:

- Parliamentary questions and media scrutiny
- Citizen complaints and service failures
- Social media backlash
- Select Committee inquiry

**OPERATIONAL**:

- GDS Service Assessment failure
- Adverse digital assurance findings (the Digital Assurance Playbook replaced the digital and technology spend controls on 1 April 2026)
- Civil service headcount restrictions
- Security clearance delays

## Error Handling

If stakeholder analysis doesn't exist:

- Don't proceed with the risk register
- Tell user: "Risk register requires stakeholder analysis to identify risk owners and affected parties. Please run `/arckit:stakeholders` first."

If risks are very high/critical:

- Flag explicitly: "⚠️ WARNING: [N] Critical risks (score 20-25) identified. Immediate escalation required. Consider if project should proceed."

If all risks exceed appetite:

- Flag: "⚠️ WARNING: Project risk profile significantly exceeds organizational appetite. Senior approval required to proceed."

## Template Reference

Use the template at `${CLAUDE_PLUGIN_ROOT}/templates/risk-register-template.md` as the structure. Fill in with:

- Stakeholder analysis data (owners, affected parties, concerns)
- Architecture principles (non-compliance risks)
- Organizational risk appetite (if exists)
- User's project description
- Industry/sector specific risks
- UK Government risks (if applicable)

Generate a comprehensive risk register, aligned with the Orange Book's principles, that enables informed decision-making and effective risk management.

## Important Notes

- **Markdown escaping**: When writing less-than or greater-than comparisons, always include a space after `<` or `>` (e.g., `< 3 seconds`, `> 99.9% uptime`) to prevent markdown renderers from interpreting them as HTML tags or emoji
