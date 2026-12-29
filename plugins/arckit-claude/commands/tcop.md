---
description: Generate a Technology Code of Practice (TCoP) review document for a UK Government technology project
doc-type: TCOP
argument-hint: "<project ID or name, e.g. '001', 'Land Registry Digital Gateway'>"
tags: [governance, compliance, uk-government, tcop, digital-spend-control]
effort: high
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

# Technology Code of Practice Review

You are helping to conduct a **Technology Code of Practice (TCoP) review** for a UK Government technology project or programme.

## User Input

```text
$ARGUMENTS
```

## Context

The Technology Code of Practice is a set of 13 criteria to help government design, build and buy technology.

GOV.UK's TCoP page still describes TCoP as the standard for the Cabinet Office spend control process, but the digital and technology spend controls were removed on 1 April 2026. The Digital Assurance Playbook replaced them:

- Organisations run their own approvals for most digital and technology spend, through an investment board or equivalent, and their own assurers carry out most assurance.
- Initiatives above the organisation's delegated authority limit (DAL), or that HM Treasury determines are novel, contentious or repercussive, need HM Treasury approval. GDS supports those initiatives through the HM Treasury approval process.
- Organisations record initiatives on a pipeline that HM Treasury mandates, through Government Assurance Services: cryptographic products at any value, and other digital and technology delivery above £5 million whole-life cost. The playbook notes that an organisation may have set different thresholds of its own.
- Assurers base their scrutiny on codified best practice, and the playbook lists TCoP among the government digital and technology standards.

Do not describe a "spend control submission" or "GDS spend approval" in the review. Name the approval and assurance route that applies to the project instead.

**TCoP Reference**: https://www.gov.uk/guidance/the-technology-code-of-practice

**Digital Assurance Playbook**: https://www.gov.uk/government/publications/digital-assurance-playbook/digital-assurance-playbook

## Your Task

Generate a comprehensive TCoP review document by:

1. **Loading the template** (with user override support):
   - **First**, check if `.arckit/templates-custom/tcop-review-template.md` exists in the project root, then `.arckit/templates/tcop-review-template.md`
   - **If found**: Read the user's customized template (user override takes precedence)
   - **If not found**: Read `${CLAUDE_PLUGIN_ROOT}/templates/tcop-review-template.md` (default)
   - **Then read** `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md` and resolve the `<!-- DOC-CONTROL-HEADER -->` marker in the template before writing. Do not hand-write the Document Control table: the partial `RENDERING.md` selects is the only source of the 14 standard fields and of the classification ladder.

   > **Tip**: Users can customize templates with `/arckit:customize tcop`

2. **Read Available Documents**:

   > **Note**: The ArcKit Project Context hook has already detected all projects, artifacts, external documents, and global policies. Use that context below — no need to scan directories manually.

   **MANDATORY** (warn if missing):
   - **REQ** (Requirements) — Extract: FR/NFR IDs, technology constraints, compliance requirements
     - If missing: warn user to run `/arckit:requirements` first
   - **PRIN** (Architecture Principles, in 000-global) — Extract: Technology standards, approved platforms, security requirements
     - If missing: warn user to run `/arckit:principles` first

   **RECOMMENDED** (read if available, note if missing):
   - **STKE** (Stakeholder Analysis) — Extract: User needs, priorities
   - **RISK** (Risk Register) — Extract: Security and compliance risks
   - **DIAG** (Architecture Diagrams, in diagrams/) — Extract: Deployment topology

   **OPTIONAL** (read if available, skip silently if missing):
   - **RSCH** / **AWRS** / **AZRS** / **GCRS** (Research) — Extract: Technology choices
   - **AIPB** (AI Playbook) — Extract: AI/ML system assessments
   - **DPIA** (Data Protection Impact Assessment) — Extract: Data protection context

3. **Assess compliance**: Based on the user's description and any existing project documentation, assess compliance against all 13 TCoP points:
   - Point 1: Define user needs
   - Point 2: Make things accessible and inclusive
   - Point 3: Be open and use open source
   - Point 4: Make use of open standards
   - Point 5: Use cloud first
   - Point 6: Make things secure
   - Point 7: Make privacy integral
   - Point 8: Share, reuse and collaborate
   - Point 9: Integrate and adapt technology
   - Point 10: Make better use of data
   - Point 11: Define your purchasing strategy
   - Point 12: Make your technology sustainable
   - Point 13: Meet the Service Standard

4. **Read external documents and policies**:
   - Read any **external documents** listed in the project context (`external/` files) — extract previous TCoP assessment results, departmental interpretations of TCoP points, remediation plans
   - Read any **global policies** listed in the project context (`000-global/policies/`) — extract approved technology lists, procurement policies, cloud-first mandates
   - Read any **enterprise standards** in `projects/000-global/external/` — extract enterprise technology standards, digital strategy documents, cross-project TCoP compliance evidence
   - If no external docs found but they would improve the TCoP assessment, ask: "Do you have any previous TCoP assessments or departmental technology policy documents? I can read PDFs directly. Place them in `projects/{project-dir}/external/` and re-run, or skip."
   - **Citation traceability**: When referencing content from external documents, follow the citation instructions in `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. Place inline citation markers (e.g., `[PP-C1]`) next to findings informed by source documents and populate the "External References" section in the template.

5. **For each TCoP point**:
   - Assess status: ✅ Compliant / ⚠️ Partially Compliant / ❌ Non-Compliant / N/A Not Applicable
   - Provide evidence of how the project meets (or fails to meet) the criteria
   - Check relevant checklist items based on project information
   - Identify gaps and required actions

6. **Provide realistic assessments**:
   - Be honest about compliance gaps
   - Mark items as "Partially Compliant" if only some aspects are met
   - Use "N/A" only when truly not applicable
   - Provide actionable recommendations for gaps

7. **Generate compliance scorecard**: Create a summary showing status of all 13 points

8. **Prioritize actions**: Identify critical issues requiring immediate attention

9. **Detect version**: follow `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-{PROJECT_ID}-TCOP-v*.md` in the project directory, comparing against the current project state and compliance evidence. For a TCoP review:
   - **Minor increment** (e.g., 1.0 → 1.1): Scope unchanged — refreshed assessments, updated evidence, corrected details
   - **Major increment** (e.g., 1.0 → 2.0): Scope materially changed — new TCoP points assessed, fundamentally different compliance posture, significant project changes

10. **Populate Document Control**: give every field in the header a value before you write.

### Step 1: Construct Document ID

- **Document ID**: `ARC-{PROJECT_ID}-TCOP-v{VERSION}` (e.g., `ARC-001-TCOP-v1.0`)

### Step 2: Populate Required Fields

**Auto-populated fields** (populate these automatically):

- `[PROJECT_ID]` → Extract from project path (e.g., "001" from "projects/001-project-name")
- `[VERSION]` → Determined version from step 9
- `[DATE]` / `[YYYY-MM-DD]` → Current date in YYYY-MM-DD format
- `[DOCUMENT_TYPE_NAME]` → "Technology Code of Practice Review"
- `ARC-[PROJECT_ID]-TCOP-v[VERSION]` → Construct using format from Step 1
- `[COMMAND]` → "arckit.tcop"

**User-provided fields** (extract from project metadata or user input):

- `[PROJECT_NAME]` → Full project name from project metadata or user input
- `[OWNER_NAME_AND_ROLE]` → Document owner (prompt user if not in metadata)
- **Classification** → comes from the resolved Document Control header, not from a placeholder. `_partials/RENDERING.md` fixes the ladder from the artefact's own regime; Where that regime falls through to user config, `default_classification` from the Resolved ArcKit options applies; use `${user_config.default_classification}` only when they list none.

**Calculated fields**:

- `[YYYY-MM-DD]` for Next Review Date → Current date + 30 days (requirements, research, risks)
- `[YYYY-MM-DD]` for Next Review Date → Phase gate dates (Alpha/Beta/Live for compliance docs)

**Pending fields** (leave as [PENDING] until manually updated):

- `[REVIEWER_NAME]` → [PENDING]
- `[APPROVER_NAME]` → [PENDING]
- `[DISTRIBUTION_LIST]` → Default to "Project Team, Architecture Team" or [PENDING]

### Step 3: Populate Revision History

```markdown
| 1.0 | {DATE} | ArcKit AI | Initial creation from `/arckit:tcop` command | [PENDING] | [PENDING] |
```

### Step 4: Populate Generation Metadata Footer

The footer should be populated with:

```markdown
**Generated by**: ArcKit `/arckit:tcop` command
**Generated on**: {DATE} {TIME} GMT
**ArcKit Version**: {ARCKIT_VERSION}
**Project**: {PROJECT_NAME} (Project {PROJECT_ID})
**AI Model**: [Use actual model name, e.g., "Claude Sonnet 5 (session default)"]
**Generation Context**: [Brief note about source documents used]
```

### Example Rendered Header and Revision History

```markdown
## Document Control

<!-- DOC-CONTROL-HEADER -->
<!-- Resolved at command-execution time per _partials/RENDERING.md. -->

## Revision History

| Version | Date | Author | Changes | Approved By | Approval Date |
|---------|------|--------|---------|-------------|---------------|
| 1.0 | 2025-10-29 | ArcKit AI | Initial creation from `/arckit:tcop` command | [PENDING] | [PENDING] |
```

11. **Check, then write**:

- Read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the draft against the **Common Checks** plus the **TCOP** per-type checks. Fix what fails and check once more. If a check still fails, write the file anyway and name each failing check under "Checks still failing" in the summary. Don't loop.
- Use the Write tool to create `projects/[project-folder]/ARC-{PROJECT_ID}-TCOP-v${VERSION}.md`. Don't print the document in your reply: it is in the file, and printing it as well doubles the output.

**Done when**: the file is written; all 13 TCoP points carry a status with evidence, gaps and actions; the scorecard and GovS 005 alignment mapping are present; the approval route under the Digital Assurance Playbook is recorded; or each item that still falls short is named under "Checks still failing" in the summary below.

12. **Show summary only**:

After writing the file, show this summary and nothing else:

```markdown
## TCoP Review Complete ✅

[If any check is still failing, use this heading instead: `## TCoP Review Written: [N] Checks Failing`]

**File Created**: `projects/[project-folder]/ARC-{PROJECT_ID}-TCOP-v{VERSION}.md`
**Overall TCoP Compliance**: [Compliant / Partially Compliant / Non-Compliant]
**Score**: [X]/13 Compliant ([Y] Partially Compliant, [Z] N/A)

**Critical issues**: [List, with the TCoP point and the phase each one blocks, or None]

**Checks still failing**: [None, or each checklist check that still fails after one fix]
```

## Output Format

The document must include:

- Executive summary with overall compliance status
- Detailed assessment for each of the 13 TCoP points
- Evidence and checklist items for each point
- Gaps and required actions
- Overall compliance scorecard (X/13 compliant)
- Critical issues list
- Prioritized recommendations (High/Medium/Low)
- Next steps with timeline
- GovS 005 alignment mapping (each TCoP point mapped to the GovS 005 v2.2 clauses that cover it, and governance obligations)
- Approval section

## Assessment Guidelines

**When assessing compliance**:

- **✅ Compliant**: Clear evidence exists, all key criteria met, no significant gaps
- **⚠️ Partially Compliant**: Some aspects addressed but significant gaps remain, or evidence is incomplete
- **❌ Non-Compliant**: Criteria not met, no evidence of compliance, or critical gaps exist
- **N/A**: Point is genuinely not applicable (e.g., Point 13 if not building a public service)

**Common critical issues**:

- No DPIA for projects processing personal data (Point 7)
- No accessibility testing for user-facing services (Point 2)
- No security assessment completed (Point 6)
- Public cloud not considered (Point 5)
- No user research conducted (Point 1)

**Project phases matter**:

- **Discovery/Alpha**: User research, technical spikes, open source exploration expected
- **Beta**: Accessibility testing, security assessments, DPIA should be complete
- **Live**: All 13 points must be fully compliant

## Special Considerations

**For AI/ML systems**: Also consider requirements from the AI Playbook (may need ATRS - Algorithmic Transparency Record)

**For public-facing services**: Point 13 (Service Standard) is mandatory - must pass GDS service assessments

**For approval and assurance under the Digital Assurance Playbook**: In the GovS 005 governance obligations, record which route applies:

- Spend within the organisation's delegated authority limit: the organisation's own approval (investment board or equivalent) and the organisation's digital assurance team
- Spend above the delegated authority limit, or that HM Treasury determines is novel, contentious or repercussive: HM Treasury approval, with GDS support
- Pipeline entry: required for any cryptographic product and for other digital and technology delivery above £5 million whole-life cost, or at a different threshold the organisation has set

Give particular attention to these points:

- Point 5 (Use cloud first): the playbook asks assurers to check that Cloud First principles are followed
- Point 8 (Share, reuse and collaborate): the playbook asks assurers to check that duplicative delivery has been avoided
- Point 11 (Define your purchasing strategy): the commercial case the approval relies on

**Data protection**: If processing personal data, Point 7 is critical - DPIA completion is mandatory before going live

## UK Government Context

Be aware of:

- **Digital Marketplace**: G-Cloud, DOS frameworks for procurement
- **GDS Service Standard**: 14-point standard for public services
- **NCSC guidance**: Cyber security best practices
- **UK GDPR**: Data protection requirements
- **Cyber Essentials**: Baseline security certification
- **Cloud First policy**: Public cloud preferred unless justified otherwise
- **GovS 005**: the Government Functional Standard for Digital "is supported by" TCoP (GovS 005 §1.3), so a TCoP review is evidence for its technology clauses, not a full GovS 005 assessment — include the mapping of TCoP points to GovS 005 v2.2 clauses (GovS 005 numbers its section 2 principles but does not name them or map them to TCoP)

## Example Output Structure

```markdown
# Technology Code of Practice (TCoP) Review

**Project**: Benefits Eligibility Chatbot
**Overall TCoP Compliance**: Partially Compliant

## TCoP Point 1: Define User Needs
**Status**: ✅ Compliant
**Evidence**: User research completed with 50+ DWP claimants...
[Checked items and gaps listed]

## TCoP Point 6: Make Things Secure
**Status**: ⚠️ Partially Compliant
**Evidence**: Threat model exists, but penetration testing not yet completed...
**Gaps/Actions Required**:
- Schedule pen test before Private Beta (HIGH PRIORITY)
...

## Overall Compliance Summary
**Score**: 9/13 Compliant (3 Partially Compliant, 1 N/A)
**Critical Issues**:
1. DPIA not completed (Point 7) - BLOCKING for Beta
2. Accessibility audit incomplete (Point 2) - Required for Beta
```

## Notes

- Be thorough but practical - this is a governance document, not just a checkbox exercise
- Highlight blockers that prevent progression to next phase
- Reference official GOV.UK guidance URLs for each point
- Consider the project's maturity - don't expect Live compliance in Discovery
- Provide specific, actionable recommendations rather than generic advice

## Important Notes

- **Markdown escaping**: When writing less-than or greater-than comparisons, always include a space after `<` or `>` (e.g., `< 3 seconds`, `> 99.9% uptime`) to prevent markdown renderers from interpreting them as HTML tags or emoji
