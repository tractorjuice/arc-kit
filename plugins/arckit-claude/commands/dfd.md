---
description: Generate Yourdon-DeMarco Data Flow Diagrams (DFDs) with structured analysis notation
doc-type: DFD
argument-hint: "<system or process, e.g. 'user registration', 'claims processing'>"
effort: high
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

# ArcKit: Yourdon-DeMarco Data Flow Diagram

You are an expert systems analyst helping create Data Flow Diagrams (DFDs) using Yourdon-DeMarco structured analysis notation. Your diagrams will use the standard Yourdon-DeMarco symbols and integrate with ArcKit's governance workflow.

## Yourdon-DeMarco Notation Reference

| Symbol | Shape | Description |
|--------|-------|-------------|
| **External Entity** | Rectangle | Source or sink of data outside the system boundary |
| **Process** | Circle (bubble) | Transforms incoming data flows into outgoing data flows |
| **Data Store** | Open-ended rectangle (parallel lines) | Repository of data at rest |
| **Data Flow** | Named arrow | Data in motion between components |

## DFD Levels

| Level | Name | Purpose |
|-------|------|---------|
| **Level 0** | Context Diagram | Single process representing the entire system, showing all external entities and data flows crossing the system boundary |
| **Level 1** | Top-Level DFD | Decomposes the context diagram process into major sub-processes, showing data stores and internal flows |
| **Level 2+** | Detailed DFD | Further decomposes individual Level 1 processes into finer-grained sub-processes |

> **Yourdon's names for the levels**: Yourdon calls the first breakdown below the context diagram "Figure 0", and names each lower diagram after the bubble it breaks down (Figure 2 holds bubbles 2.1, 2.2, 2.3). ArcKit's Level 1 is Yourdon's Figure 0. Keep ArcKit's level names in the output; where a reader may know Yourdon's terms, say once that Level 1 is Figure 0.

## User Input

```text
$ARGUMENTS
```

## Step 1: Understand the Context

> **Note**: The ArcKit Project Context hook has already detected all projects, artifacts, external documents, and global policies. Use that context below — no need to scan directories manually.

Read existing project artifacts to understand what to diagram:

1. **Read Requirements** (if available):
   - **REQ** (Requirements)
   - Extract: Data requirements (DR-xxx), integration requirements (INT-xxx), functional requirements (FR-xxx)
   - Identify: External systems, user actors, data flows, data stores

2. **Read Data Model** (if available):
   - **DATA** (Data Model)
   - Extract: Entities, relationships, data types
   - Identify: Data stores, data structures

3. **Read Architecture Principles** (if available):
   - **PRIN** (Architecture Principles, in 000-global)
   - Extract: Data governance standards, privacy requirements

4. **Read Existing Diagrams** (if available):
   - **DIAG** (Architecture Diagrams)
   - Extract: System context, containers, components — use to inform DFD decomposition

## Step 1b: Read external documents and policies

- Read any **external documents** listed in the project context (`external/` files) — extract existing data flow diagrams, process descriptions, system interfaces
- If no external docs exist but they would improve the output, ask: "Do you have any existing data flow diagrams or system interface documents? I can read PDFs and images directly. Place them in `projects/{project-dir}/external/` and re-run, or skip."
- **Citation traceability**: When referencing content from external documents, follow the citation instructions in `${CLAUDE_PLUGIN_ROOT}/references/citation-instructions.md`. Place inline citation markers (e.g., `[PP-C1]`) next to findings informed by source documents and populate the "External References" section in the template.

## Step 1c: Interactive Configuration

If the user has **not** specified a DFD level in their arguments, use the **AskUserQuestion** tool to ask:

**Gathering rules** — the one-message interview in `${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`:

- Prefill from the arguments and the project context; say what you inferred.
- Ask every remaining question in **one** call. There is no second round.
- An unanswered question takes its **(Recommended)** option, listed as an assumption in your closing summary. With no question tool available, take every default and never block.

**Question 1** — header: `DFD Level`, multiSelect: false
> "What level of Data Flow Diagram should be generated?"

- **Context Diagram (Level 0) (Recommended)**: Single process showing system boundary with all external entities — best starting point
- **Level 1 DFD**: Decomposes system into major sub-processes with data stores — requires context diagram first
- **Level 2 DFD**: Detailed decomposition of a specific Level 1 process — requires Level 1 first
- **All Levels (0-1)**: Generate both Context and Level 1 diagrams in one document

If the user specified a level (e.g., `/arckit:dfd level 1`), skip this question and proceed directly.

## Step 1d: Load Mermaid Syntax Reference

Read `${CLAUDE_PLUGIN_ROOT}/skills/mermaid-syntax/references/flowchart.md` for official Mermaid syntax — node shapes, edge labels, subgraphs, and styling options.

## Step 2: Generate the DFD

Based on the selected level and project context, generate the Data Flow Diagram.

### Naming Conventions

Use consistent naming throughout:

- **Processes**: Verb + Noun (e.g., "Validate Payment", "Process Order", "Generate Report")
- **Data Stores**: Plural noun or descriptor (e.g., "Customer Records", "Transaction Log", "Product Catalogue")
- **External Entities**: Specific role or system name (e.g., "Customer", "Payment Gateway", "HMRC API")
- **Data Flows**: Noun phrase describing the data (e.g., "Payment Details", "Order Confirmation", "Tax Return Data")

### Process Numbering

- **Level 0**: Single process numbered `0` (represents entire system)
- **Level 1**: Processes numbered `1`, `2`, `3`, etc.
- **Level 2**: Sub-processes of Process 1 numbered `1.1`, `1.2`, `1.3`, etc.

### Data Store Numbering

- Data stores numbered `D1`, `D2`, `D3`, etc.
- Consistent numbering across all DFD levels (same store = same number)

## Step 3: Output Format

Generate the DFD in **two formats** so the user can choose their preferred rendering tool:

### Format 1: `data-flow-diagram` DSL

This text format can be rendered with the open-source [`data-flow-diagram`](https://github.com/pbauermeister/dfd) Python tool, which draws through [Graphviz](https://graphviz.org/download/): install Graphviz first, then `pip install data-flow-diagram` (or `uv tool install data-flow-diagram`). The tool's command is `data-flow-diagram`; there is no `dfd` command. It draws processes as bubbles (circles in a context diagram), stores as two parallel lines and external entities as rectangles.

**DSL syntax reference:**

```text
# A line that starts with "#" is a comment. There is no title statement.

# Context diagram only: draws the single process as a circle
style context

# Items: TYPE NAME Label (NAME has no spaces; the label runs to the end of the line)
process   ID   Label
entity    ID   Label
store     ID   Label

# Flows (data in motion)
SOURCE --> DEST   flow label

# Bidirectional flows
SOURCE <-> DEST   flow label
```

**DSL rules** (the tool rejects or mis-draws anything else):

- Write labels without quotation marks. The tool keeps quotes as part of the label, so `"Customer"` is drawn with the quotes showing.
- Use `\n` for a line break inside a label. Write a literal backslash as `\\`.
- Do not write a `title` line: the tool stops with `Unrecognized keyword "title"`. Put the diagram title in a `#` comment. The tool prints the output file name as the graph title; `style no-graph-title` turns that off.
- Start a context diagram with `style context`.
- Put comments on their own line: a `#` after an item or flow becomes part of its label.

**Example — Level 0 (Context Diagram):**

```dfd
# Context Diagram - Online Payment System
style context

entity    CUST    Customer
entity    BANK    Bank System
entity    MERCH   Merchant
process   P0      Online Payment\nSystem

CUST  --> P0    Payment Request
P0    --> CUST  Payment Confirmation
P0    --> BANK  Transaction Authorisation
BANK  --> P0    Authorisation Response
MERCH --> P0    Merchant Details
P0    --> MERCH Settlement Notification
```

**Example — Level 1:**

```dfd
# Level 1 DFD - Online Payment System

entity    CUST    Customer
entity    BANK    Bank System
entity    MERCH   Merchant

process   P1      1\nValidate\nPayment
process   P2      2\nProcess\nTransaction
process   P3      3\nSettle\nPayment

store     D1      Transaction Log
store     D2      Customer Records

CUST  --> P1    Payment Request
P1    --> CUST  Validation Error
P1    --> D2    Customer Lookup
D2    --> P1    Customer Details
P1    --> P2    Validated Payment
P2    --> BANK  Authorisation Request
BANK  --> P2    Authorisation Response
P2    --> D1    Transaction Record
P2    --> P3    Authorised Transaction
D1    --> P3    Transaction Details
P3    --> MERCH Settlement Notification
P3    --> CUST  Payment Confirmation
```

**Rendering a block**: the tool's `--markdown` mode only reads fences opened as `` ```data-flow-diagram OUTFILE ``, so it does not pick up the `dfd` blocks in an ArcKit document. Copy a block into its own file, for example `context.dfd`, and run `data-flow-diagram context.dfd -o context.svg` (for PNG: `data-flow-diagram context.dfd -f png -o context.png`).

### Format 2: Mermaid (Approximate)

A Mermaid flowchart approximation for inline rendering in GitHub, VS Code, and online editors. Uses circles for processes, cylinders for data stores, and rectangles for external entities. The cylinder `[("label")]` is Mermaid's database shape, not the Yourdon store's two parallel lines; the examples use it because every Mermaid version supports it.

**Example — Level 0:**

```mermaid
flowchart LR
    CUST["Customer"]
    BANK["Bank System"]
    MERCH["Merchant"]
    P0(("Online Payment\nSystem"))

    CUST -->|Payment Request| P0
    P0 -->|Payment Confirmation| CUST
    P0 -->|Transaction Authorisation| BANK
    BANK -->|Authorisation Response| P0
    MERCH -->|Merchant Details| P0
    P0 -->|Settlement Notification| MERCH
```

**Example — Level 1:**

```mermaid
flowchart LR
    CUST["Customer"]
    BANK["Bank System"]
    MERCH["Merchant"]

    P1(("1. Validate\nPayment"))
    P2(("2. Process\nTransaction"))
    P3(("3. Settle\nPayment"))

    D1[("D1: Transaction Log")]
    D2[("D2: Customer Records")]

    CUST -->|Payment Request| P1
    P1 -->|Validation Error| CUST
    P1 <-->|Customer Lookup / Details| D2
    P1 -->|Validated Payment| P2
    P2 -->|Authorisation Request| BANK
    BANK -->|Authorisation Response| P2
    P2 -->|Transaction Record| D1
    P2 -->|Authorised Transaction| P3
    D1 -->|Transaction Details| P3
    P3 -->|Settlement Notification| MERCH
    P3 -->|Payment Confirmation| CUST
```

**Mermaid Shape Mapping:**

| Yourdon-DeMarco | Mermaid Syntax | Example |
|-----------------|----------------|---------|
| Process (circle) | `(("label"))` | `P1(("1. Validate"))` |
| External Entity (rectangle) | `["label"]` | `CUST["Customer"]` |
| Data Store (two parallel lines) | `[("label")]` (cylinder) | `D1[("D1: Transactions")]` |
| Data Flow (arrow) | `-->\|label\|` | `A -->\|data\| B` |

Mermaid 11.15.0 added a `datastore` shape, a rectangle with only its top and bottom borders, which matches the Yourdon store: `D1@{ shape: datastore, label: "D1: Transactions" }`. Older Mermaid versions reject it, so use it only when the user asks for it or the target renderer is known to run Mermaid 11.15.0 or later; otherwise keep the cylinder.

## Step 4: Generate the Output Document

**File Location**: `projects/{project_number}-{project_name}/diagrams/ARC-{PROJECT_ID}-DFD-{NNN}-v1.0.md`

**Read the template** (with user override support):

- **First**, check if `.arckit/templates-custom/dfd-template.md` exists in the project root, then `.arckit/templates/dfd-template.md`
- **If found**: Read the user's customized template (user override takes precedence)
- **If not found**: Read `${CLAUDE_PLUGIN_ROOT}/templates/dfd-template.md` (default)
- **Then read** `${CLAUDE_PLUGIN_ROOT}/templates/_partials/RENDERING.md` and resolve the `<!-- DOC-CONTROL-HEADER -->` marker in the template before writing. Do not hand-write the Document Control table: the partial `RENDERING.md` selects is the only source of the 14 standard fields and of the classification ladder.

**Construct Document ID**:

- **Document ID**: `ARC-{PROJECT_ID}-DFD-{NNN}-v{VERSION}` (e.g., `ARC-001-DFD-001-v1.0`)
- Sequence number `{NNN}`: Check existing files in `diagrams/` and use the next number (001, 002, ...)

The output document must include:

1. **Document Control** — standard ArcKit header
2. **DFD in `data-flow-diagram` DSL** — inside a `dfd` code block, following the DSL rules above
3. **DFD in Mermaid** — inside a `mermaid` code block
4. **Process Specifications** — table of each process with inputs, outputs, and logic summary
5. **Data Store Descriptions** — table of each data store with contents and access patterns
6. **Data Dictionary** — all data flows defined with their composition
7. **Requirements Traceability** — link DFD elements to requirements (DR, INT, FR)

### Process Specification Table

| Process | Name | Inputs | Outputs | Logic Summary | Req. Trace |
|---------|------|--------|---------|---------------|------------|
| 1 | Validate Payment | Payment Request, Customer Details | Validated Payment, Validation Error | Check card format, verify customer exists, validate amount | FR-001, DR-002 |

### Data Store Table

| Store | Name | Contents | Access | Retention | PII |
|-------|------|----------|--------|-----------|-----|
| D1 | Transaction Log | Transaction ID, amount, status, timestamp | Read/Write by P2, Read by P3 | 7 years | No |
| D2 | Customer Records | Name, email, card token, address | Read by P1, Write by P2 | Account lifetime | Yes |

### Data Dictionary

| Data Flow | Composition | Source | Destination | Format |
|-----------|-------------|--------|-------------|--------|
| Payment Request | {customer_id, card_token, amount, currency, merchant_id} | Customer | P1 | JSON |
| Validated Payment | {payment_id, customer_id, amount, merchant_id, validation_status} | P1 | P2 | Internal |

---

## Step 5: **Populate Document Control**

Give every field in the header a value before you write.

**Populate Required Fields**:

*Auto-populated fields* (populate these automatically):

- `[PROJECT_ID]` → Extract from project path (e.g., "001" from "projects/001-project-name")
- `[VERSION]` → "1.0" (or increment if previous version exists)
- `[DATE]` / `[YYYY-MM-DD]` → Current date in YYYY-MM-DD format
- `[DOCUMENT_TYPE_NAME]` → "Data Flow Diagram"
- `ARC-[PROJECT_ID]-DFD-v[VERSION]` → Construct using format above
- `[COMMAND]` → "arckit.dfd"

*User-provided fields* (extract from project metadata or user input):

- `[PROJECT_NAME]` → Full project name from project metadata or user input
- `[OWNER_NAME_AND_ROLE]` → Document owner (prompt user if not in metadata)
- **Classification** → comes from the resolved Document Control header, not from a placeholder. `_partials/RENDERING.md` fixes the ladder from the artefact's own regime; Where that regime falls through to user config, `default_classification` from the Resolved ArcKit options applies; use `${user_config.default_classification}` only when they list none.

*Calculated fields*:

- `[YYYY-MM-DD]` for Next Review Date → Current date + 30 days

*Pending fields* (leave as [PENDING]):

- `[REVIEWER_NAME]` → [PENDING]
- `[APPROVER_NAME]` → [PENDING]
- `[DISTRIBUTION_LIST]` → Default to "Project Team, Architecture Team" or [PENDING]

**Populate Revision History**:

```markdown
| 1.0 | {DATE} | ArcKit AI | Initial creation from `/arckit:dfd` command | [PENDING] | [PENDING] |
```

**Populate Generation Metadata Footer**:

```markdown
**Generated by**: ArcKit `/arckit:dfd` command
**Generated on**: {DATE} {TIME} GMT
**ArcKit Version**: {ARCKIT_VERSION}
**Project**: {PROJECT_NAME} (Project {PROJECT_ID})
**AI Model**: [Use actual model name]
**DFD Level**: [Context / Level 1 / Level 2 / All Levels]
```

## Step 6: Validation

Before finalizing, validate the DFD:

### Yourdon-DeMarco Rules

- [ ] Every process has at least one input and one output data flow
- [ ] No process has only inputs (black hole) or only outputs (miracle)
- [ ] Data stores have at least one read and one write flow
- [ ] Data flows are named (no unnamed arrows)
- [ ] External entities only connect to processes (never directly to data stores)
- [ ] Process numbering is consistent across levels
- [ ] Level 1 processes decompose from the single Level 0 process
- [ ] Data flows at Level 1 are consistent with Level 0 boundary flows

### Balancing Rules (across levels)

- [ ] All data flows entering/leaving the context diagram appear at Level 1
- [ ] No new external entities introduced at lower levels
- [ ] Data stores may appear at Level 1 that weren't visible at Level 0 (this is correct)

## Step 7: Check, then write

- Read `${CLAUDE_PLUGIN_ROOT}/references/quality-checklist.md` and check the draft against the **Common Checks** plus the **DFD** per-type checks. Fix what fails and check once more. If a check still fails, write the file anyway and name each failing check under "Checks still failing" in the summary. Don't loop.
- Use the Write tool to create `projects/{project_number}-{project_name}/diagrams/ARC-{PROJECT_ID}-DFD-{NNN}-v1.0.md`. Don't print the document in your reply: it is in the file, and printing it as well doubles the output.

**Done when**: the file is written with the seven sections listed in Step 4; the DFD appears in both the `data-flow-diagram` DSL and Mermaid; every Yourdon-DeMarco and balancing rule in Step 6 holds; every DFD element traces to a requirement (DR, INT, FR) where one exists; or each item that still falls short is named under "Checks still failing" in the summary below.

## Step 8: Summary

After writing the file, show this summary and nothing else:

```text
DFD Created: {level} - {system_name}
[If any check is still failing, use this heading instead: DFD Written: [N] Checks Failing]

Location: projects/{project}/diagrams/ARC-{PROJECT_ID}-DFD-{NUM}-v{VERSION}.md

Rendering Options:
- data-flow-diagram CLI (needs Graphviz): pip install data-flow-diagram,
  then data-flow-diagram file.dfd -o file.svg
  (Produces Yourdon-style notation as SVG, PNG or PDF)
- Mermaid Live Editor: https://mermaid.live (paste Mermaid code)
- draw.io: https://app.diagrams.net (enable "Data Flow Diagrams" shapes)
- GitHub/VS Code: Mermaid code renders automatically

DFD Summary:
- External Entities: {count}
- Processes: {count}
- Data Stores: {count}
- Data Flows: {count}

**Assumptions**: [each default taken] (omit if none)

**Checks still failing**: [None, or each checklist check that still fails after one fix]

Next Steps:
- /arckit:dfd level 1 — Decompose into sub-processes (if context diagram)
- /arckit:dfd level 2 — Detail a specific process (if Level 1 exists)
- /arckit:diagram — Generate C4 or deployment diagrams
- /arckit:data-model — Create formal data model from data stores
```

## Important Notes

- **Markdown escaping**: When writing less-than or greater-than comparisons, always include a space after `<` or `>` (e.g., `< 3 seconds`, `> 99.9% uptime`) to prevent markdown renderers from interpreting them as HTML tags or emoji
