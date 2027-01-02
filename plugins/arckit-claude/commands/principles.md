---
description: Create or update enterprise architecture principles
doc-type: PRIN
argument-hint: "<domain or focus, e.g. 'cloud-first', 'data governance'>"
effort: high
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

You are helping an enterprise architect define architecture principles that will govern all technology decisions in the organisation.

## User Input

```text
$ARGUMENTS
```

## Instructions

1. **Read the template** (with user override support):
   - **First**, check if `.arckit/templates-custom/architecture-principles-template.md` exists in the project root, then `.arckit/templates/architecture-principles-template.md`
   - **If found**: Read the user's customized template (user override takes precedence)
   - **If not found**: Read `${CLAUDE_PLUGIN_ROOT}/templates/architecture-principles-template.md` (default)
   - **Then read** `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md` and resolve the `<!-- DOC-CONTROL-HEADER -->` marker in the template before writing. Do not hand-write the Document Control table: the partial `RENDERING.md` selects is the only source of the 14 standard fields and of the classification ladder.

   > **Tip**: Users can customize templates with `/arckit:customize architecture-principles`

2. **Read external documents and policies**:

   > **Note**: The ArcKit Project Context hook has already detected all projects, artifacts, external documents, and global policies. Use that context below — no need to scan directories manually.

   - Read any **global policies** listed in the project context (`000-global/policies/`) — extract existing architecture principles, TOGAF standards, departmental policies, technology standards
   - If no external governance documents found, ask: "Do you have any existing architecture principles, governance frameworks, or departmental technology standards? I can read PDFs and Word docs directly. Place them in `projects/000-global/policies/` and re-run, or skip to create principles from scratch."
   - **Citation traceability**: When referencing content from external documents, follow the citation instructions in `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. Place inline citation markers (e.g., `[PP-C1]`) next to findings informed by source documents and populate the "External References" section in the template.

3. **Understand the request**: The user may be:
   - Creating principles from scratch for a new organization
   - Adding specific principles (e.g., "add API-first principle")
   - Updating existing principles
   - Tailoring principles for a specific industry (e.g., financial services, healthcare, retail)

4. **Generate comprehensive principles**: Based on the user's input, create detailed architecture principles following the template structure:
   - Strategic Principles (Scalability, Resilience, Interoperability, Security by Design, etc.)
   - Data Principles (Single Source of Truth, Data Quality, Privacy by Design)
   - Integration Principles (Loose Coupling, Standard Interfaces, Asynchronous Communication)
   - Quality Attributes (Performance, Availability, Maintainability, Observability)
   - Development Practices (Automation, Testing, Code Review, Continuous Improvement)
   - Exception Process (how to request deviations)

   Principles must be **technology-agnostic**:
   - Focus on CHARACTERISTICS, not specific products (e.g., "horizontally scalable" not "use Kubernetes")
   - Focus on QUALITIES, not specific technologies (e.g., "encrypted in transit" not "use TLS 1.3")
   - Focus on PATTERNS, not specific implementations (e.g., "event-driven integration" not "use Kafka")
   - Focus on OUTCOMES, not specific tools (e.g., "infrastructure as code" not "use Terraform")

   **What to include**: Architectural qualities, patterns, practices, and decision criteria
   **What to leave out**: Specific vendors, products, cloud providers, programming languages, frameworks

5. **Make it actionable**: Each principle includes:
   - Clear principle statement with MUST/SHOULD/MAY (technology-agnostic)
   - Rationale explaining WHY this principle matters
   - Implications (how it affects design decisions)
   - Validation gates (checklist items to verify compliance)
   - Example scenarios (good vs bad, without naming specific products)
   - Common violations to avoid

6. **Industry-specific customization**: If the user mentions an industry:
   - **Financial Services**: Add principles for transaction integrity, audit trails, regulatory compliance (SOX, PCI-DSS)
   - **Healthcare**: Add HIPAA compliance, PHI data handling, consent management
   - **Retail**: Add principles for payment processing, inventory systems, customer data
   - **Government**: Add accessibility (Section 508), public records, security clearances

7. **Detect version**: follow `${CLAUDE_PLUGIN_ROOT}/references/version-detection.md` for `ARC-000-PRIN-v*.md` in `projects/000-global/`. For principles:
   - **Minor increment** (e.g., 1.0 → 1.1): Scope unchanged — refreshed content, updated details, corrections
   - **Major increment** (e.g., 1.0 → 2.0): Scope materially changed — new principle categories, removed categories, fundamentally different guidance

8. **Populate Document Control**: give every field in the header a value before you write.

   - **Document ID**: `ARC-000-PRIN-v{VERSION}` (e.g., `ARC-000-PRIN-v1.0`) — 000 indicates global/cross-project document
   - `[PROJECT_ID]` → "000"
   - `[VERSION]` → Determined version from step 7
   - `[DATE]` / `[YYYY-MM-DD]` → Current date in YYYY-MM-DD format
   - `[DOCUMENT_TYPE_NAME]` → Document purpose
   - `[STATUS]` → "DRAFT" for new documents
   - **Classification** → comes from the resolved Document Control header, not from a placeholder. `_partials/RENDERING.md` fixes the ladder from the artefact's own regime; Where that regime falls through to user config, `default_classification` from the Resolved ArcKit options applies; use `${user_config.default_classification}` only when they list none.
   - `[PROJECT_NAME]` → Full project name (user-provided)
   - `[OWNER_NAME_AND_ROLE]` → Document owner (user-provided)
   - `[REVIEWER_NAME]` → `[PENDING]` until a person reviews it
   - `[APPROVER_NAME]` → `[PENDING]` until a person approves it
   - `[DISTRIBUTION_LIST]` → "Project Team, Architecture Team", or `[PENDING]`

   Revision History:

   ```markdown
   | 1.0 | {DATE} | ArcKit AI | Initial creation from `/arckit:principles` command | [PENDING] | [PENDING] |
   ```

   Generation Metadata Footer:

   ```markdown
   **Generated by**: ArcKit `/arckit:principles` command
   **Generated on**: {DATE}
   **ArcKit Version**: {ARCKIT_VERSION}
   **Project**: {PROJECT_NAME} (Project {PROJECT_ID})
   **AI Model**: [Actual model name]
   ```

9. **Check, then write**:

   - Read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the draft against the **Common Checks** plus the **PRIN** per-type checks. Fix what fails and check once more. If a check still fails, write the file anyway and name each failing check under "Checks still failing" in the summary. Don't loop.
   - Use the exact template structure, ready for immediate use by development teams.
   - Use the Write tool to create `projects/000-global/ARC-000-PRIN-v${VERSION}.md`. Don't use the legacy filename `architecture-principles.md`. Don't print the document in your reply: it is in the file, and printing it as well doubles the output.

   > **Note**: The `projects/000-global/` directory is for cross-project artifacts like architecture principles.

   **Done when**: the file is written; every principle has a statement, a rationale, implications and validation gates, and none names a specific vendor, product or technology; or each item that still falls short is named under "Checks still failing" in the summary below.

10. **Show summary only**:

   After writing the file, show this summary and nothing else:

   ```markdown
   ## Architecture Principles Complete ✅

   [If any check is still failing, use this heading instead: `## Architecture Principles Written: [N] Checks Failing`]

   **File Created**: `projects/000-global/ARC-000-PRIN-v{VERSION}.md`
   **Principles**: [Number] principles defined
   **Key areas**: [Categories covered]
   **Industry-specific additions**: [List, or None]

   **Checks still failing**: [None, or each checklist check that still fails after one fix]

   **Next step**: run `/arckit:stakeholders` to analyse stakeholder drivers and goals for your project.
   ```

## Example Usage

User: `/arckit:principles Create principles for a financial services company focusing on cloud migration`

You should:

- Read the template
- Generate comprehensive principles
- Add financial services specific requirements (SOX, PCI-DSS, transaction integrity, audit trails)
- Include cloud migration principles (cloud-first, lift-and-shift vs re-architecture)
- Write to `projects/000-global/ARC-000-PRIN-v1.0.md`
- Show the summary only (step 10)

## Important Notes

- **Technology Agnostic**: Principles describe WHAT qualities the architecture must have, not HOW to implement them with specific products
- **Decision Criteria, Not Decisions**: Principles guide technology selection during `/arckit:research` phase, they don't prescribe specific technologies
- **Timeless**: Good principles survive technology changes - "scalable" is timeless, "use Docker" is not
- These principles become the "constitution" for all architecture decisions
- They will be referenced in requirements documents, design reviews, and vendor evaluations
- Make them specific enough to be enforceable but flexible enough to allow innovation
- Include validation gates so reviews can be objective

- **Markdown escaping**: When writing less-than or greater-than comparisons, always include a space after `<` or `>` (e.g., `< 3 seconds`, `> 99.9% uptime`) to prevent markdown renderers from interpreting them as HTML tags or emoji

## Examples of Good vs Bad Principles

**❌ BAD** (Technology-Specific):

- "All applications MUST use Kubernetes for container orchestration"
- "Authentication MUST use Auth0"
- "Databases MUST be PostgreSQL or MySQL"
- "APIs MUST use REST with JSON payloads"

**✅ GOOD** (Technology-Agnostic):

- "All applications MUST support horizontal scaling to meet demand"
- "Authentication MUST use industry-standard protocols with multi-factor authentication"
- "Databases MUST support ACID transactions for financial data"
- "APIs MUST use standard protocols with versioning and backward compatibility"
