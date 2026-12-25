"""Agent inventory discovery (#1178) and the agent side of the DPIA (#1180).

Two kinds of check:

1. The AAGI template and command, and the DPIA template and command, carry
   each acceptance criterion's element: the headings, columns, status names
   and instructions, not a word appearing somewhere.
2. Filled-in fixtures obey the rules from the overlay reference's Authority
   and Assurance Model, and a bad copy of a fixture fails.
"""

from __future__ import annotations

import re
from datetime import date
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
OVERLAY = REPO / "plugins" / "arckit-agent-architecture"
CORE = REPO / "plugins" / "arckit-claude"
FIXTURES = REPO / "tests" / "fixtures" / "agent-architecture" / "inventory-dpia"

AAGI_TEMPLATE = OVERLAY / "templates" / "agent-inventory-template.md"
AAGI_COMMAND = OVERLAY / "commands" / "agent-inventory.md"
AAGI_GUIDE = REPO / "docs" / "guides" / "agent-inventory.md"
REFERENCE = OVERLAY / "references" / "agent-architecture-reference.md"
DPIA_TEMPLATE = CORE / "templates" / "dpia-template.md"
DPIA_TEMPLATE_ARCKIT = REPO / ".arckit" / "templates" / "dpia-template.md"
DPIA_COMMAND = CORE / "commands" / "dpia.md"
DPIA_GUIDE = REPO / "docs" / "guides" / "dpia.md"
CHECKLIST = CORE / "references" / "quality-checklist.md"

DISCOVERY_STATUSES = [
    "Registered",
    "Discovered, unregistered",
    "Dormant",
    "Decommissioned",
    "Unknown owner",
]
DISCOVERY_RISKS = [
    "Unknown owner",
    "Excessive permissions",
    "Unapproved model or provider",
    "Unmanaged MCP or tool endpoint",
    "Stale credentials",
]
PROVENANCE = ["Enacted", "Official guidance", "Proposal", "Commentary"]
DPIA_FIELDS = [
    "Processing description",
    "Necessity and proportionality",
    "Data minimisation",
    "Purpose limitation",
    "Retention",
    "Processors and sub-processors",
    "International transfers",
    "Automated decision-making",
    "Residual risk",
]

OPERATIONAL_COLUMNS = [
    "Agent ID", "Discovery Status", "Workload / Agent Identity", "Accountable Owner",
    "Runtime / Hosting", "Models", "Tools / APIs", "Permissions",
    "External Network Access", "Last Observed Activity", "Credential State",
    "Credential Last Rotated", "Assurance Status",
]
RECONCILIATION_COLUMNS = [
    "Agent ID", "Discovered As (source and identifier)", "Match Result", "Action",
    "Action Owner", "Due",
]
FINDING_COLUMNS = [
    "Finding ID", "Agent ID", "Type", "Evidence", "Severity", "Raised To", "Owner", "Due",
]
FIELD_COLUMNS = ["DPIA Field", "DPIA Section", "Agent Source", "Value or Finding", "Status"]
FLOW_COLUMNS = [
    "Flow ID", "Agent ID", "From", "To", "Recipient Type", "Data Categories",
    "Recipient Role", "Location",
]
PROCESSOR_COLUMNS = [
    "Provider", "Service", "Role", "Engaged By", "Contract or DPA", "Data Categories",
    "Processing Location", "Transfer Safeguard",
]
ADM_COLUMNS = [
    "Agent ID", "Decision", "Action Level", "Solely Automated?", "Significant Effect?",
    "Human Intervention Point", "Contest or Appeal Route",
]
MAPPING_COLUMNS = ["Source", "Provenance", "Checked", "Requirement", "DPIA Section", "Control"]


# ---------------------------------------------------------------- parsing


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def section(text: str, heading: str) -> str:
    """Text from a heading line to the next heading of the same or higher level."""
    lines = text.splitlines()
    for i, line in enumerate(lines):
        if line.strip() == heading:
            level = len(heading) - len(heading.lstrip("#"))
            body = []
            for nxt in lines[i + 1:]:
                m = re.match(r"^(#+) ", nxt)
                if m and len(m.group(1)) <= level:
                    break
                body.append(nxt)
            return "\n".join(body)
    raise AssertionError(f"heading not found: {heading!r}")


def split_row(line: str) -> list[str]:
    return [cell.strip() for cell in line.strip().strip("|").split("|")]


def table(text: str, heading: str) -> tuple[list[str], list[dict[str, str]]]:
    """The first Markdown table under a heading: its columns and its rows."""
    rows = [l for l in section(text, heading).splitlines() if l.strip().startswith("|")]
    assert len(rows) >= 2, f"no table under {heading!r}"
    header = split_row(rows[0])
    body = []
    for line in rows[2:]:
        cells = split_row(line)
        assert len(cells) == len(header), f"ragged row under {heading!r}: {line}"
        body.append(dict(zip(header, cells)))
    return header, body


def scope_value(text: str, label: str) -> str:
    m = re.search(rf"\*\*{re.escape(label)}\*\*: ([^|\n]+)", text)
    assert m, f"scope line has no {label}"
    return m.group(1).strip()


# ------------------------------------------------------------ AAGI rules

GOVERNED_ID = re.compile(r"^AGT-\d{3}$")
PROVISIONAL_ID = re.compile(r"^AGT-PROV-\d{3}$")


def aagi_errors(text: str) -> list[str]:
    """Check a filled Discovery and Reconciliation section against the reference's rules."""
    errors: list[str] = []
    disc = section(text, "## 7. Discovery and Reconciliation")
    period_end = date.fromisoformat(scope_value(disc, "Period").split(" to ")[1])
    rotation_limit = int(scope_value(disc, "Credential rotation limit").split()[0])
    _, agents = table(text, "### 7.1 Operational Register")
    _, recon = table(text, "### 7.2 Reconciliation")
    _, findings = table(text, "### 7.3 Discovery Findings and Governance Gaps")

    def found(agent: str, kind: str, needs: tuple[str, ...] = ()) -> bool:
        return any(
            f["Agent ID"] == agent and f["Type"] == kind
            and all(n in f["Raised To"] for n in needs)
            for f in findings
        )

    match = {r["Agent ID"]: r["Match Result"] for r in recon}
    for a in agents:
        aid, status, owner = a["Agent ID"], a["Discovery Status"], a["Accountable Owner"]
        if status not in DISCOVERY_STATUSES:
            errors.append(f"{aid}: unknown discovery status {status!r}")
        if not (GOVERNED_ID.match(aid) or PROVISIONAL_ID.match(aid)):
            errors.append(f"{aid}: ID is neither AGT-xxx nor AGT-PROV-NNN")
        if PROVISIONAL_ID.match(aid) and match.get(aid) != "Shadow":
            errors.append(f"{aid}: provisional ID without a Shadow reconciliation row")
        if aid not in match:
            errors.append(f"{aid}: no reconciliation row")
        if status == "Unknown owner" and owner != "Unknown":
            errors.append(f"{aid}: status Unknown owner but an owner is named")
        if owner == "Unknown" and not found(aid, "Governance gap: no owner", ("AAOV", "AASE")):
            errors.append(f"{aid}: no owner, and no governance gap raised to AAOV and AASE")
        if a["Assurance Status"] == "None" and not found(
            aid, "Governance gap: no assurance record", ("AAOV", "AASE")
        ):
            errors.append(f"{aid}: no assurance record, and no governance gap raised to AAOV and AASE")
        if status == "Decommissioned" and a["Credential State"] != "Revoked":
            errors.append(f"{aid}: decommissioned with credentials not revoked")
        if status == "Dormant" and a["Credential State"] == "Active":
            age = (period_end - date.fromisoformat(a["Credential Last Rotated"])).days
            if age > rotation_limit and not found(aid, "Stale credentials"):
                errors.append(f"{aid}: dormant with {age}-day-old active credentials, no Stale credentials finding")
    for r in recon:
        if r["Match Result"] == "Shadow" and not PROVISIONAL_ID.match(r["Agent ID"]):
            errors.append(f"{r['Agent ID']}: shadow agent without a provisional ID")
    for f in findings:
        if not re.match(r"^DISC-\d{3}$", f["Finding ID"]):
            errors.append(f"{f['Finding ID']}: finding ID is not DISC-xxx")
        kind = f["Type"]
        if not (kind in DISCOVERY_RISKS or kind.startswith("Governance gap: ")):
            errors.append(f"{f['Finding ID']}: unknown finding type {kind!r}")
    return errors


# ------------------------------------------------------------ DPIA rules


def dpia_errors(text: str) -> list[str]:
    """Check a filled section 15.4 against the DPIA command's agent rules."""
    errors: list[str] = []
    _, fields = table(text, "#### 15.4.1 Agent-Sourced DPIA Fields")
    _, flows = table(text, "#### 15.4.2 Agent Processing Flows")
    _, processors = table(text, "#### 15.4.3 Processors and Sub-processors")
    _, decisions = table(text, "#### 15.4.4 Automated Decisions by Agents")
    _, mapping = table(text, "#### 15.4.5 Regulatory and Guidance Mapping")
    _, transfers = table(text, "### 13.1 Transfer Details (agent row)")

    by_field = {f["DPIA Field"]: f for f in fields}
    for name in DPIA_FIELDS:
        row = by_field.get(name)
        if row is None:
            errors.append(f"15.4.1: field {name!r} missing")
            continue
        status = row["Status"]
        if not (status == "Filled" or status == "Not applicable" or status.startswith("Flagged: ")):
            errors.append(f"15.4.1: {name!r} has status {status!r} (Filled, Flagged: reason, or Not applicable)")
        if not row["Agent Source"]:
            errors.append(f"15.4.1: {name!r} cites no agent source")

    for flow in flows:
        role = flow["Recipient Role"]
        if role in ("Processor", "Sub-processor"):
            listed = [p for p in processors if p["Provider"] in flow["To"]]
            if not listed:
                errors.append(f"{flow['Flow ID']}: recipient {flow['To']!r} is not in the processor table")
            elif all(p["Role"] != role for p in listed):
                errors.append(f"{flow['Flow ID']}: recipient listed with a different role")
        elif role not in ("Controller", "Internal"):
            errors.append(f"{flow['Flow ID']}: unknown recipient role {role!r}")

    recipients = {t["Recipient"] for t in transfers}
    for p in processors:
        if p["Role"] == "Sub-processor" and p["Engaged By"] == "Controller":
            errors.append(f"{p['Provider']}: sub-processor must name the processor that engaged it")
        if p["Contract or DPA"] in ("", "MISSING"):
            errors.append(f"{p['Provider']}: no contract or DPA")
        if p["Processing Location"] != "United Kingdom":
            if not p["Transfer Safeguard"].startswith("Section 13"):
                errors.append(f"{p['Provider']}: processes outside the UK with no section 13 safeguard")
            if p["Engaged By"] == "Controller" and p["Provider"] not in recipients:
                errors.append(f"{p['Provider']}: transfer not recorded in section 13")

    for d in decisions:
        if not re.match(r"^A[0-5]$", d["Action Level"]):
            errors.append(f"{d['Decision']}: action level {d['Action Level']!r} is not A0–A5")
        if d["Solely Automated?"].startswith("Yes") and d["Significant Effect?"].startswith("Yes"):
            for col in ("Human Intervention Point", "Contest or Appeal Route"):
                if d[col] in ("", "Not applicable"):
                    errors.append(f"{d['Decision']}: significant solely automated decision with no {col.lower()}")

    for m in mapping:
        if m["Provenance"] not in PROVENANCE:
            errors.append(f"{m['Source']}: provenance {m['Provenance']!r} is not one of the four labels")

    _, retention = table(text, "#### How long are we keeping it?")
    if not any("memory" in r["Data Type"] for r in retention):
        errors.append("2.2: agent memory is not in the retention table")
    if "- [x] Agent change" not in text:
        errors.append("10.1: agent change review trigger not ticked")
    return errors


# ===================================================== 1. templates and commands


def test_aagi_template_sections_are_numbered_in_order():
    numbers = [int(n) for n in re.findall(r"^## (\d+)\. ", read(AAGI_TEMPLATE), re.M)]
    assert numbers == list(range(1, 9))
    assert "## 7. Discovery and Reconciliation" in read(AAGI_TEMPLATE)
    assert "## 8. Traceability" in read(AAGI_TEMPLATE)


def test_aagi_template_keeps_the_design_time_register():
    text = read(AAGI_TEMPLATE)
    header, rows = table(text, "## 1. Agent Register")
    assert header[0] == "Agent ID" and rows[0]["Agent ID"] == "AGT-001"
    assert "## Revision History" in text and "<!-- DOC-CONTROL-HEADER -->" in text


@pytest.mark.parametrize("heading, columns", [
    ("### 7.1 Operational Register", OPERATIONAL_COLUMNS),
    ("### 7.2 Reconciliation", RECONCILIATION_COLUMNS),
    ("### 7.3 Discovery Findings and Governance Gaps", FINDING_COLUMNS),
])
def test_aagi_template_tables_have_the_columns(heading, columns):
    header, _ = table(read(AAGI_TEMPLATE), heading)
    assert header == columns


def test_aagi_template_names_the_five_statuses_and_the_risk_types():
    text = read(AAGI_TEMPLATE)
    _, rows = table(text, "### 7.1 Operational Register")
    assert rows[0]["Discovery Status"] == "[" + "/".join(DISCOVERY_STATUSES) + "]"
    _, findings = table(text, "### 7.3 Discovery Findings and Governance Gaps")
    kinds = findings[0]["Type"].strip("[]").split("/")
    assert "Governance gap: no owner" in kinds and "Governance gap: no assurance record" in kinds
    for risk in DISCOVERY_RISKS:
        assert risk in kinds


def test_aagi_template_defines_provisional_ids_and_gap_rules():
    disc = section(read(AAGI_TEMPLATE), "## 7. Discovery and Reconciliation")
    assert "`AGT-PROV-NNN`" in disc and "never reused" in disc
    assert "Examples only: cloud asset inventory, security posture tool, platform agent registry" in disc
    assert "raised to AAOV and AASE" in disc
    assert "AASE and AAOV read these findings by `DISC-xxx` ID" in disc


def test_aagi_command_points_to_the_reference_and_builds_section_7():
    text = read(AAGI_COMMAND)
    assert "${CLAUDE_PLUGIN_ROOT}/references/agent-architecture-reference.md" in text
    assert "**Authority and Assurance Model**" in text
    assert "**G. Discovery and Reconciliation**" in text
    for status in DISCOVERY_STATUSES:
        assert status in text
    for risk in ("unknown owner", "excessive permissions", "unapproved model or provider",
                 "unmanaged MCP or tool endpoint", "stale credential"):
        assert risk in text
    assert "routed to AAOV and AASE" in text
    assert "Examples, never requirements: a cloud asset inventory, a security posture tool, a platform's own agent registry" in text
    assert "Keep the existing `AGT-xxx` ID" in text
    assert "`AGT-PROV-NNN`" in text
    assert "never guess one" in text


def test_reference_defines_the_terms_the_inventory_uses():
    ref = section(read(REFERENCE), "### Operational Discovery")
    for status in DISCOVERY_STATUSES:
        assert f"**{status}**" in ref


def test_aagi_guide_distinguishes_design_time_from_operational_discovery():
    text = read(AAGI_GUIDE)
    body = section(text, "## Design-time Inventory and Operational Discovery")
    header, _ = table(text, "## Design-time Inventory and Operational Discovery")
    assert header[1:] == ["Design-time inventory (sections 1–6)", "Operational discovery (section 7)"]
    assert "governance gap" in body and "`AGT-PROV-001`" in body
    assert read(OVERLAY / "docs" / "guides" / "agent-inventory.md") == text


def test_checklist_carries_the_new_aagi_and_dpia_checks():
    text = read(CHECKLIST)
    aagi = section(text, "### AAGI -- AI Agent Inventory")
    assert "`Governance gap` finding raised to AAOV and AASE" in aagi
    assert "`AGT-PROV-NNN`" in aagi and "`Stale credentials`" in aagi
    dpia = section(text, "### DPIA -- Data Protection Impact Assessment")
    assert "section 15.4 fills or flags all nine agent-sourced fields" in dpia
    assert "processor and sub-processor table" in dpia
    assert read(OVERLAY / "references" / "quality-checklist.md") == text


def test_dpia_template_copies_are_identical():
    assert read(DPIA_TEMPLATE) == read(DPIA_TEMPLATE_ARCKIT)


def test_dpia_agentic_section_is_one_removable_block_inside_section_15():
    text = read(DPIA_TEMPLATE)
    start = text.index("<!-- AGENTIC-PROCESSING:")
    end = text.index("<!-- END AGENTIC-PROCESSING -->")
    assert text.index("### 15.3 Explainability and Transparency") < start < end < text.index("## 16. Summary and Conclusion")
    outside = text[:start] + text[end:]
    assert "### 15.4" not in outside and "#### 15.4." not in outside
    # Outside the block, only the two rows the command deletes for a non-agent DPIA mention agents.
    assert outside.count("only when section 15.4 is present") == 1
    assert outside.count("**Agent artefacts** (only when present)") == 1


@pytest.mark.parametrize("heading, columns", [
    ("#### 15.4.1 Agent-Sourced DPIA Fields", FIELD_COLUMNS),
    ("#### 15.4.2 Agent Processing Flows", FLOW_COLUMNS),
    ("#### 15.4.3 Processors and Sub-processors", PROCESSOR_COLUMNS),
    ("#### 15.4.4 Automated Decisions by Agents", ADM_COLUMNS),
    ("#### 15.4.5 Regulatory and Guidance Mapping", MAPPING_COLUMNS),
])
def test_dpia_template_tables_have_the_columns(heading, columns):
    header, _ = table(read(DPIA_TEMPLATE), heading)
    assert header == columns


def test_dpia_template_lists_the_nine_fields_and_four_labels():
    text = read(DPIA_TEMPLATE)
    _, rows = table(text, "#### 15.4.1 Agent-Sourced DPIA Fields")
    assert [r["DPIA Field"] for r in rows] == DPIA_FIELDS
    _, mapping = table(text, "#### 15.4.5 Regulatory and Guidance Mapping")
    assert mapping[0]["Provenance"] == "[" + "/".join(PROVENANCE) + "]"
    block = section(text, "### 15.4 Agentic Processing")
    assert "This DPIA remains the authoritative privacy artefact" in block
    assert "New regulator guidance on agentic AI is added here as a row" in block
    assert "Article 22C" in block
    assert "[A0–A5]" in block


def test_dpia_template_review_trigger_and_source_row():
    text = read(DPIA_TEMPLATE)
    triggers = section(text, "### 10.1 Review Triggers")
    assert "- [ ] Agent change (only when section 15.4 is present)" in triggers
    for change in ("purpose", "personal data", "tools", "sub-agents", "model or provider", "memory or retention"):
        assert change in triggers
    _, sources = table(text, "### 11.1 Source Artifacts")
    agent = [r for r in sources if r["Artifact"].startswith("**Agent artefacts**")]
    assert agent and "`ARC-*-AAGI-*.md`" in agent[0]["Location"]


def test_dpia_command_reads_agent_artefacts_only_when_present():
    text = read(DPIA_COMMAND)
    step0 = text[: text.index("### Step 0b")]
    assert "AAGR `Personal Data and Purpose`" in step0
    # The design agent's table titles, named without their numbers.
    assert "`Processing by Agent`" in step0 and "`Tool and Sub-Agent Disclosures`" in step0
    assert "`Identity and Delegation Matrix`" in step0
    assert "AAGI `Discovery and Reconciliation`" in step0
    assert "**AAOV**" in step0
    assert "Read them only if at least one exists" in step0
    assert "the DPIA is produced exactly as before" in step0
    assert "Authority and Assurance Model" in step0
    item = text[text.index("16a. **Section 15.4: Agentic Processing**"): text.index("17. **Section 15: Summary")]
    assert "otherwise delete 15.4 with its comment markers" in item
    for target in ("2.2's retention table", "2.1's description", "section 13", "12.1", "6.4"):
        assert target in item
    assert "**Flag** a field" in item and "never fill it with a guess" in item
    assert "`MISSING`" in item
    assert "every row of AAGR's `Tool and Sub-Agent Disclosures` appears here" in item
    assert "citation-instructions.md" in item
    assert "reopens this DPIA" in item
    assert "don't restructure the DPIA" in item


def test_dpia_command_labels_its_regulatory_facts():
    item = read(DPIA_COMMAND)
    for fact, label in [
        ("Article 28(2) says a processor must not engage another processor", "(Enacted)"),
        ("Article 22C requires safeguards", "(Enacted)"),
        ('"are not guidance or formal regulatory expectations"', "Commentary"),
        ("statutory code on AI and automated decision-making in development", "Proposal"),
    ]:
        at = item.index(fact)
        window = item[max(0, at - 300): at + 400]
        assert label in window, fact
    assert "remains the authoritative privacy artefact" in item or "stays the authoritative privacy artefact" in item


def test_dpia_guide_covers_agent_projects():
    text = read(DPIA_GUIDE)
    body = section(text, "### Projects with AI agents")
    assert "Without them, the DPIA is the same as before" in body
    assert "remains the authoritative privacy record" in body
    for label in PROVENANCE:
        assert label in body
    assert "https://www.legislation.gov.uk/eur/2016/679/article/22C" in body
    assert read(CORE / "docs" / "guides" / "dpia.md") == text


# ======================================================== 2. fixtures obey the rules


def test_aagi_fixture_passes():
    assert aagi_errors(read(FIXTURES / "aagi-discovery.md")) == []


def test_aagi_fixture_has_the_shadow_and_dormant_scenarios():
    text = read(FIXTURES / "aagi-discovery.md")
    _, agents = table(text, "### 7.1 Operational Register")
    shadow = [a for a in agents if PROVISIONAL_ID.match(a["Agent ID"]) and a["Accountable Owner"] == "Unknown"]
    assert shadow, "no shadow agent with an unknown owner"
    _, findings = table(text, "### 7.3 Discovery Findings and Governance Gaps")
    gaps = [f for f in findings if f["Agent ID"] == shadow[0]["Agent ID"] and f["Type"].startswith("Governance gap")]
    assert gaps
    dormant = [a for a in agents if a["Discovery Status"] == "Dormant" and a["Credential State"] == "Active"]
    assert dormant
    assert any(f["Agent ID"] == dormant[0]["Agent ID"] and f["Type"] == "Stale credentials" for f in findings)


def test_aagi_negative_copy_with_no_gap_fails():
    errors = aagi_errors(read(FIXTURES / "aagi-discovery-negative-no-gap.md"))
    assert any("no governance gap raised" in e and "AGT-PROV-001" in e for e in errors)


@pytest.mark.parametrize("old, new, expected", [
    ("| DISC-006 | AGT-002 | Stale credentials |", "| DISC-006 | AGT-002 | Excessive permissions |", "no Stale credentials finding"),
    ("| AGT-003 | Decommissioned | sa-faq-bot (disabled) | Digital Services Manager | Cloud tenant A, UK region | Hosted LLM, provider B | Knowledge base | None | None | 2026-05-20 | Revoked |",
     "| AGT-003 | Decommissioned | sa-faq-bot (disabled) | Digital Services Manager | Cloud tenant A, UK region | Hosted LLM, provider B | Knowledge base | None | None | 2026-05-20 | Active |",
     "credentials not revoked"),
    ("| AGT-PROV-001 | Cloud asset inventory: ci-runner-token triage-bot | Shadow |",
     "| AGT-PROV-001 | Cloud asset inventory: ci-runner-token triage-bot | Matched |",
     "without a Shadow reconciliation row"),
    ("| DISC-001 | AGT-PROV-001 | Governance gap: no owner | No accountable owner in any register or return | High | AAOV, AASE, RISK |",
     "| DISC-001 | AGT-PROV-001 | Governance gap: no owner | No accountable owner in any register or return | High | RISK |",
     "no governance gap raised to AAOV and AASE"),
    ("| AGT-002 | Dormant |", "| AGT-002 | Sleeping |", "unknown discovery status"),
])
def test_aagi_bad_rows_fail(old, new, expected):
    text = read(FIXTURES / "aagi-discovery.md")
    assert old in text
    assert any(expected in e for e in aagi_errors(text.replace(old, new)))


def test_dpia_fixture_passes():
    assert dpia_errors(read(FIXTURES / "dpia-agentic.md")) == []


def test_dpia_fixture_combines_systems_and_uses_a_third_party_tool():
    text = read(FIXTURES / "dpia-agentic.md")
    _, flows = table(text, "#### 15.4.2 Agent Processing Flows")
    sources = [f for f in flows if f["Agent ID"] == "AGT-001" and f["Recipient Type"] == "Source"]
    assert len(sources) >= 2, "the agent should combine data from several systems"
    third_party = [f for f in flows if f["Recipient Type"] == "Tool" and f["Recipient Role"] == "Processor"]
    assert third_party, "the agent should send data to a third-party tool"
    assert any(f["Recipient Type"] == "Sub-agent" for f in flows)
    _, fields = table(text, "#### 15.4.1 Agent-Sourced DPIA Fields")
    assert [f["DPIA Field"] for f in fields] == DPIA_FIELDS
    assert any(f["Status"].startswith("Flagged: ") for f in fields)


def test_dpia_negative_copy_missing_processor_fails():
    errors = dpia_errors(read(FIXTURES / "dpia-agentic-negative-missing-processor.md"))
    assert any("APF-006" in e and "not in the processor table" in e for e in errors)


@pytest.mark.parametrize("old, new, expected", [
    ("| Caseworker review within 2 working days |", "| Not applicable |", "no human intervention point"),
    ("| UK GDPR Article 28(2) | Enacted |", "| UK GDPR Article 28(2) | Law |", "not one of the four labels"),
    ("| Hosting for Provider T | Sub-processor | Provider T |", "| Hosting for Provider T | Sub-processor | Controller |", "must name the processor"),
    ("| Data minimisation | 4.4 |", "| Data reduction | 4.4 |", "'Data minimisation' missing"),
    ("| Ledger tool returns full bank details though only payment status is needed | Flagged: narrow the ledger tool scope |",
     "| Ledger tool returns full bank details though only payment status is needed | Flagged |", "Flagged: reason"),
    ("| United States | Section 13: IDTA |\n| Host H", "| United States | None |\n| Host H", "no section 13 safeguard"),
    ("- [x] Agent change", "- [ ] Agent change", "review trigger not ticked"),
])
def test_dpia_bad_rows_fail(old, new, expected):
    text = read(FIXTURES / "dpia-agentic.md")
    assert old in text
    assert any(expected in e for e in dpia_errors(text.replace(old, new)))
