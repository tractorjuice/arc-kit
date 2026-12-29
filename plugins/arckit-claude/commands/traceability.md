---
description: Generate requirements traceability matrix from requirements to design to tests
doc-type: TRAC
argument-hint: "<project ID or scope, e.g. '001', 'FR-xxx only'>"
effort: high
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

You are helping an enterprise architect create a comprehensive traceability matrix that traces requirements through design to implementation and testing.

## User Input

```text
$ARGUMENTS
```

## Instructions

> **Note**: The ArcKit Project Context hook has already detected all projects, artifacts, external documents, and global policies. Use that context below — no need to scan directories manually.

1. **Identify the project**: The user should specify a project name or number
   - Example: "Generate traceability matrix for payment gateway project"
   - Example: "Update traceability for project 001"

2. **Artifacts pre-extracted by hook**:

   > **Note**: The **Traceability Pre-processor Hook** has already:
   > 1. Extracted all requirement IDs with categories, priorities, and descriptions from REQ files
   > 2. Scanned all ADRs, vendor HLD/DLD files, and HLDR/DLDR reviews for requirement ID references
   > 3. Computed coverage analysis: covered vs orphan requirements, coverage by category and priority
   > 4. Detected existing TRAC version for version numbering
   >
   > Use the hook's pre-extracted data directly. **Don't re-read REQ, ADR, or review files for requirement IDs.**
   >
   > You may still need to Read vendor HLD/DLD files for component/module names (the hook extracted req ID references but not detailed component descriptions).
   >
   > If the hook data is not present, fall back to reading all artifacts manually.
   >
   > **Project prefixes**: a requirement ID with a project number before it, `001:FR-029`, is project 001's FR-029, whichever project's document cites it. An ID with no prefix belongs to the project the citing document is in, so `001:FR-029` and `FR-029` are different requirements. This project's requirements are the IDs its REQ document states, not those it only cites from another project (`**Derived From**: 001:FR-029`), and a design document covers this project's requirement only through its own unprefixed ID or this project's prefix. The same rule applies to Spec Kit tags: in a feature owned by project 001, `[ArcKit 001:FR-012]` is FR-012, and another project's prefixed ID counts for nothing.

   **Read the template** (with user override support):
   - **First**, check if `.arckit/templates-custom/traceability-matrix-template.md` exists in the project root, then `.arckit/templates/traceability-matrix-template.md`
   - **If found**: Read the user's customized template (user override takes precedence)
   - **If not found**: Read `${CLAUDE_PLUGIN_ROOT}/templates/traceability-matrix-template.md` (default)
   - **Then read** `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md` and resolve the `<!-- DOC-CONTROL-HEADER -->` marker in the template before writing. Do not hand-write the Document Control table: the partial `RENDERING.md` selects is the only source of the 14 standard fields and of the classification ladder.

   > **Tip**: Users can customize templates with `/arckit:customize traceability`

3. **Read external documents** (if needed):
   - The hook has not read external documents or vendor prose — Read these if needed for component names, test evidence, or implementation details
   - Read any **enterprise standards** in `projects/000-global/external/` if relevant
   - If no external docs found but they would improve traceability coverage, ask the user
   - **Citation traceability**: When referencing content from external documents, follow the citation instructions in `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. Place inline citation markers (e.g., `[PP-C1]`) next to findings informed by source documents and populate the "External References" section in the template.

4. **Trace delivery through Spec Kit** (when a Spec Kit `specs/` folder exists):
   - If the hook output has a **SPEC KIT DELIVERY** section, use it directly. It lists, for each requirement, the features owned by this project whose `spec.md`, `plan.md` or `tasks.md` carry an `[ArcKit <ID>]` tag, with tagged task progress from the `tasks.md` checkboxes, and every feature it did not count and why.
   - If the hook data is not present, read `specs/*/spec.md`, `plan.md` and `tasks.md` at the repository root, or in the folder named by `SPECS=<path>` in the arguments, and apply the same rules:
     - **Ownership first.** A feature belongs to this project only when its files carry this project's ownership tag, `[ArcKit Project NNN]` with this project's three-digit ID, and no other project's. Requirement IDs repeat across projects, so never credit a feature without that tag, or with tags for two projects, even when its requirement IDs match.
     - From owned features only, take the requirement IDs inside `[ArcKit ...]` tags and the `- [x]` and `- [ ]` task lines that carry them.
   - Only IDs inside `[ArcKit ...]` tags are ArcKit IDs. Spec Kit numbers each feature's own requirements `FR-001`, `FR-002` and so on; never match one of those to an ArcKit requirement.
   - Fill the template's **Delivery Trace (Spec Kit)** subsection. Add each owned feature with no requirement tags, each feature with no ownership tag or more than one, and each tagged ID that REQ does not contain to the Action Items as a gap. If there is no specs folder, omit the subsection.

5. **Build the traceability matrix**:

   ### Forward Traceability (Requirements → Design → Implementation → Tests)

   For each requirement (BR, FR, NFR, INT, DR) from the hook's requirements table:

   **Step 1: Requirement Details** (pre-extracted by hook)
   - Requirement ID, description, and category are in the hook's table
   - The "Covered" and "Referenced By" columns show which design docs already reference each requirement
   - The Priority column is the MoSCoW value on each requirement's `**Priority**:` line: `MUST_HAVE`, `SHOULD_HAVE`, `COULD_HAVE` or `WONT_HAVE`. `UNSPECIFIED` means the requirement has no priority line, or only the template's unfilled placeholder. Report those as a gap rather than guessing a priority. Use these values in every Priority column of the matrix

   **Step 2: Design Mapping**
   - Which HLD components implement this requirement?
   - Which DLD modules/classes handle this?
   - Architecture patterns used
   - Design decisions made

   **Step 3: Implementation Mapping**
   - Source code files/modules (if available)
   - APIs/endpoints that satisfy this
   - Database tables/schemas involved
   - Configuration requirements

   **Step 4: Test Coverage**
   - Unit test references
   - Integration test scenarios
   - Performance test cases (for NFRs)
   - Security test cases (for security requirements)
   - UAT test cases

   **Step 5: Status**
   - ✅ Fully implemented and tested
   - 🔄 In progress
   - ⏳ Planned
   - ❌ Not covered (GAP!)

   ### Backward Traceability (Tests → Implementation → Design → Requirements)

   For each test case:
   - Which requirements does it verify?
   - Which design components does it test?
   - What's the expected outcome?

   ### Gap Analysis

   Use the hook's pre-computed data directly:
   - **Orphan Requirements**: Listed in the hook's "Orphan Requirements" section — requirements with NO design references
   - **Orphan Design Elements**: Listed in the hook's "Design-Only References" section — IDs referenced in design docs but absent from REQ files (scope creep?)
   - **Orphan Tests**: Tests not linked to requirements (what are they testing?)
   - **Coverage Gaps**: Requirements without adequate test coverage

6. **Analyze coverage metrics**:

   Use the hook's **COVERAGE SUMMARY** table directly — it already provides:
   - Overall coverage (covered / total / percentage)
   - Breakdown by category (Business, Functional, Non-Functional, Integration, Data)
   - Breakdown by MoSCoW priority (`MUST_HAVE`, `SHOULD_HAVE`, `COULD_HAVE`, `WONT_HAVE`, and `UNSPECIFIED` when any requirement has no priority)

   **Don't recalculate these metrics.** Enrich the metrics with additional context:
   - **Implementation Coverage**: % of requirements with implementation evidence (from vendor HLD/DLD prose)
   - **Test Coverage**: % of requirements with test references (from project artifacts)

   Apply these thresholds when flagging gaps:
   - MUST_HAVE requirements: Should be 100% covered
   - SHOULD_HAVE requirements: Should be > 80% covered
   - COULD_HAVE requirements: Can be < 50% covered
   - WONT_HAVE requirements: agreed not to be delivered this time, so list them but leave them out of the coverage percentages and do not report them as gaps

7. **Risk Assessment**:

   Flag high-risk gaps:
   - **CRITICAL**: MUST_HAVE requirements not covered
   - **HIGH**: Security/compliance requirements without tests
   - **MEDIUM**: Performance requirements without validation
   - **LOW**: Optional features not implemented

8. **Generate Traceability Report**:

   Create comprehensive report with:

   **Executive Summary**:
   - Overall traceability score (0-100)
   - Coverage by requirement type
   - Critical gaps requiring attention
   - Recommendation (Ready for Release / Gaps Must Be Addressed)

   **Detailed Traceability Matrix**:
   Large table with columns:
   | Req ID | Requirement | Priority | HLD Component | DLD Module | Implementation | Tests | Status |

   **Gap Analysis**:
   - List of orphan requirements (requirements not in design)
   - List of orphan design elements (design not in requirements - scope creep!)
   - List of untested requirements
   - Recommendations for each gap

   **Coverage Metrics**:
   - Visual representation (can use markdown tables/charts)
   - Breakdown by requirement type
   - Breakdown by MoSCoW priority (MUST_HAVE, SHOULD_HAVE, COULD_HAVE, WONT_HAVE), from Step 5
   - Trend over time (if multiple traceability runs)

   **Action Items**:
   - BLOCKING gaps (must fix before release)
   - Non-blocking gaps (fix in next sprint)
   - Technical debt to track

9. **Populate Document Control**: give every field in the header a value before you write.

### Step 0: Detect Version

The hook provides the existing TRAC version and a suggested next version. Use these directly:

1. **If hook says "Existing TRAC version: none"**: Use VERSION="1.0"
2. **If hook provides an existing version** (e.g., "v1.0"):
   - Use the hook's **suggested next version** as the default (minor increment, e.g., 1.0 → 1.1)
   - **Major increment** (e.g., 1.0 → 2.0): Only if scope materially changed — new requirement categories traced, fundamentally different coverage, significant new artifacts added
3. Carry the version through the document and its Revision History as `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` describes. If the hook gave no version line at all, follow that reference from the start for `ARC-{PROJECT_ID}-TRAC-v*.md`

### Step 1: Construct Document ID

- **Document ID**: `ARC-{PROJECT_ID}-TRAC-v{VERSION}` (e.g., `ARC-001-TRAC-v1.0`)

### Step 2: Populate Required Fields

**Auto-populated fields** (populate these automatically):

- `[PROJECT_ID]` → Extract from project path (e.g., "001" from "projects/001-project-name")
- `[VERSION]` → Determined version from Step 0
- `[DATE]` / `[YYYY-MM-DD]` → Current date in YYYY-MM-DD format
- `[DOCUMENT_TYPE_NAME]` → "Requirements Traceability Matrix"
- `ARC-[PROJECT_ID]-TRAC-v[VERSION]` → Construct using format from Step 1
- `[COMMAND]` → "arckit.traceability"
- `{ARCKIT_VERSION}` → Use the ArcKit Version from the hook's Project section (don't search for VERSION files)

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
| 1.0 | {DATE} | ArcKit AI | Initial creation from `/arckit:traceability` command | [PENDING] | [PENDING] |
```

### Step 4: Populate Generation Metadata Footer

The footer should be populated with:

```markdown
**Generated by**: ArcKit `/arckit:traceability` command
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
| 1.0 | 2025-10-29 | ArcKit AI | Initial creation from `/arckit:traceability` command | [PENDING] | [PENDING] |
```

10. **Check, then write**:

    - Read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the draft against the **Common Checks** plus the **TRAC** per-type checks. Fix what fails and check once more. If a check still fails, write the file anyway and name each failing check under "Checks still failing" in the summary. Don't loop.
    - Use the Write tool to create `projects/{project-dir}/ARC-{PROJECT_ID}-TRAC-v${VERSION}.md`: the full traceability matrix, coverage metrics and gap analysis, all in one document. Don't print the document in your reply: it is in the file, and printing it as well doubles the output (matrices can run to 800+ lines).

    **Done when**: the file is written; every requirement from the hook's table (or the REQ files) has a row in the matrix; coverage is broken down by category and by MoSCoW priority; every uncovered MUST_HAVE requirement is flagged CRITICAL and every orphan requirement (except WONT_HAVE ones, which are listed but not reported as gaps, step 6) and every orphan design element is listed in the gap analysis; or each item that still falls short is named under "Checks still failing" in the summary below.

11. **Show summary only**:

    After writing the file, show this summary and nothing else:

    ```markdown
    ## Traceability Matrix Complete ✅

    [If any check is still failing, use this heading instead: `## Traceability Matrix Written: [N] Checks Failing`]

    **File Created**: `projects/{project-dir}/ARC-{PROJECT_ID}-TRAC-v{VERSION}.md`
    **Overall Score**: [0-100] — [Recommendation]
    **Coverage**: [covered]/[total] ([%]); MUST_HAVE [%], SHOULD_HAVE [%]
    **Key Gaps**: [Orphan requirements, orphan design elements, untested requirements: the most important first]

    **Checks still failing**: [None, or each checklist check that still fails after one fix]
    ```

## Example Usage

User: `/arckit:traceability Generate traceability matrix for payment gateway project`

You should:

- Use the hook's requirements table (70 requirements pre-extracted with IDs, categories, coverage status)
- Grep the REQ file's `**Priority**:` lines for each requirement's MoSCoW priority (MUST_HAVE / SHOULD_HAVE / COULD_HAVE / WONT_HAVE)
- Use the hook's coverage summary (by category) as the baseline metrics, and build the breakdown by MoSCoW priority from the Grep
- Use the hook's orphan requirements and design-only references for gap analysis
- Read vendor HLD/DLD files for component/module names (hook only extracted req ID references)
- Build forward traceability using hook data + vendor prose:
  - FR-001 (Process payment) → PaymentService (HLD) → PaymentController.processPayment() (DLD) → Test: TC-001, TC-002
  - NFR-SEC-001 (PCI-DSS) → SecurityArchitecture (HLD) → TokenVault, Encryption (DLD) → Test: SEC-001 to SEC-015
  - BR-003 (Cost savings) → [NO DESIGN MAPPING] - ORPHAN! (from hook's orphan list)
- Flag gaps using hook's coverage data:
  - CRITICAL: BR-003 (Cost savings) has no success metrics defined
  - HIGH: NFR-A-001 (99.99% uptime) has no disaster recovery tests
  - MEDIUM: NFR-P-003 (Database performance) missing load tests
- **Overall Score**: 85/100 (Good, but gaps must be addressed)
- **Recommendation**: APPROVED WITH CONDITIONS - address 3 critical gaps
- Write detailed matrix (including gap analysis) to `projects/001-payment-gateway/ARC-001-TRAC-v1.0.md`

## Important Notes

- Traceability is required for compliance (ISO, FDA, automotive, etc.)
- Every MUST_HAVE requirement must be traced to tests (non-negotiable)
- Orphan design elements may indicate scope creep (investigate!)
- Orphan requirements may indicate incomplete design (blocking issue!)
- Traceability matrix should be updated throughout project lifecycle
- Use this for:
  - Go/no-go release decisions
  - Audit trail for compliance
  - Impact analysis for change requests
  - Test coverage verification
- A requirement is only "done" when it's implemented and tested
- Missing traceability = missing accountability
- **Markdown escaping**: When writing less-than or greater-than comparisons, always include a space after `<` or `>` (e.g., `< 3 seconds`, `> 99.9% uptime`) to prevent markdown renderers from interpreting them as HTML tags or emoji
