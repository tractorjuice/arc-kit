"""Identity, delegation, enforcement, action authority and personal data in the
agent design (AAGR) and agent integration (AAIN) artefacts.

Issues #1175 (identity and delegation), #1176 (policy enforcement point),
#1180 (personal data and purpose, design side) and #1182 (action authority).

Two kinds of check:

1. The template, command, guide and quality checklist carry each element the
   acceptance criteria ask for: the headings, the table columns, the level
   codes and the instructions.
2. The fixtures under tests/fixtures/agent-architecture/design/ obey the rules
   of the overlay reference's Authority and Assurance Model, and the negative
   copies (plus single-row mutations of the good fixtures) break them.
"""

from __future__ import annotations

import re
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
OVERLAY = REPO / "plugins" / "arckit-agent-architecture"
AAGR_TEMPLATE = OVERLAY / "templates" / "agent-design-template.md"
AAIN_TEMPLATE = OVERLAY / "templates" / "agent-integration-template.md"
AAGR_COMMAND = OVERLAY / "commands" / "agent-design.md"
AAIN_COMMAND = OVERLAY / "commands" / "agent-integration.md"
AAGR_GUIDE = REPO / "docs" / "guides" / "agent-design.md"
AAIN_GUIDE = REPO / "docs" / "guides" / "agent-integration.md"
CHECKLIST = REPO / "plugins" / "arckit-claude" / "references" / "quality-checklist.md"
FIXTURES = REPO / "tests" / "fixtures" / "agent-architecture" / "design"

PAYMENT = FIXTURES / "aagr-payment-release.md"
PATCHING = FIXTURES / "aagr-production-patching.md"
PAYMENT_WIDENED = FIXTURES / "aagr-payment-release-widened.md"
AAIN_PAYMENT = FIXTURES / "aain-payment-release.md"
AAIN_WIDENED = FIXTURES / "aain-payment-release-widened.md"

LEVELS = ["A0", "A1", "A2", "A3", "A4", "A5"]

MATRIX_COLUMNS = [
    "Agent ID", "Parent Agent", "Initiating Principal (role)", "Delegated Scope",
    "Max Level", "Delegation Expiry", "Revocation", "Agent Identity",
    "Workload Identity and Attestation", "Tool Credential Lifetime",
]
AUTHORITY_COLUMNS = [
    "Tool ID", "Agent ID", "Action", "Action Class", "Level",
    "Financial or Resource Limit", "Reversible", "Human Confirmation Threshold",
    "Dual Control", "Consent Required", "Pending-Action Expiry",
    "Reversal or Compensating Action", "Evidence Before Commit",
]
CONTROL_COLUMNS = [
    "Tool ID", "Model Instruction (advisory)", "Deterministic Access Control",
    "Agent Policy (PEP rule)", "Human Approval Threshold", "Runtime Checks",
]
DECISION_COLUMNS = [
    "Tool ID", "Action", "Condition", "Level", "PEP Outcome", "Approver or Escalation Role",
    "If Policy Service Unavailable", "Policy Version", "Rationale",
]
PROCESSING_COLUMNS = [
    "Agent ID", "Permitted Purposes", "Lawful Basis or Authority",
    "Personal Data Categories", "Special Category Data", "Sources",
    "Memory and Retention", "Automated Decision Role",
    "Human Intervention and Appeal", "Transparency to Data Subjects",
    "Deletion and Revocation", "Reuse Limits",
]
DISCLOSURE_COLUMNS = [
    "Agent ID", "Recipient", "Recipient Type", "Data Categories Disclosed",
    "Purpose", "Processor or Provider", "Location", "Retention at Recipient",
]
CONTRACT_AUTHORITY_COLUMNS = [
    "Contract ID", "Delegated Scope Passed", "Sender Max Level",
    "Receiver Max Level", "Delegation Expiry", "Receiver Tool Calls via PEP",
    "Correlation ID Propagated",
]


# --------------------------------------------------------------------------
# Parsers
# --------------------------------------------------------------------------


def _read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def section(text: str, heading: str) -> str:
    """Body under the first heading whose text ends with `heading`, up to the
    next heading of the same or a higher level."""
    lines = text.splitlines()
    for i, line in enumerate(lines):
        m = re.match(r"^(#{2,6})\s+(.*)$", line)
        if m and re.sub(r"^[\d.]+\s+", "", m.group(2)).strip() == heading:
            depth = len(m.group(1))
            body = []
            for nxt in lines[i + 1:]:
                n = re.match(r"^(#{1,6})\s", nxt)
                if n and len(n.group(1)) <= depth:
                    break
                body.append(nxt)
            return "\n".join(body)
    raise AssertionError(f"heading {heading!r} not found")


def table(text: str, heading: str, first: str | None = None) -> tuple[list[str], list[dict[str, str]]]:
    """A Markdown table in `heading`'s own text (not its subsections), found by its
    header row: the one whose first column is `first`, or the only one there."""
    own = re.split(r"^#{1,6}\s", section(text, heading), maxsplit=1, flags=re.M)[0]
    blocks: list[list[str]] = []
    current: list[str] = []
    for ln in own.splitlines() + [""]:
        if ln.strip().startswith("|"):
            current.append(ln)
        elif current:
            blocks.append(current)
            current = []
    if first is not None:
        blocks = [b for b in blocks if b[0].strip().strip("|").split("|")[0].strip() == first]
    if len(blocks) != 1:
        raise AssertionError(f"{len(blocks)} matching tables under {heading!r}")
    rows = blocks[0]
    cells = [[c.strip() for c in r.strip().strip("|").split("|")] for r in rows]
    header = cells[0]
    data = cells[2:]
    for r in data:
        assert len(r) == len(header), f"ragged row under {heading!r}: {r}"
    return header, [dict(zip(header, r)) for r in data]


def scope(value: str) -> set[str]:
    value = value.strip()
    if value.lower().startswith("none"):
        return set()
    return {item.strip() for item in value.split(";") if item.strip()}


def minutes(value: str) -> float:
    m = re.match(r"^\s*(\d+(?:\.\d+)?)\s*(min|h|d)\b", value)
    if not m:
        raise AssertionError(f"unreadable duration {value!r}")
    return float(m.group(1)) * {"min": 1, "h": 60, "d": 1440}[m.group(2)]


def level(value: str) -> int:
    code = value.strip()
    if code not in LEVELS:
        raise AssertionError(f"unknown level {value!r}")
    return LEVELS.index(code)


def filled(value: str | None) -> bool:
    if value is None:
        return False
    v = value.strip()
    return bool(v) and v not in {"—", "-", "N/A"} and not v.startswith("[")


# --------------------------------------------------------------------------
# Rule checks (the Authority and Assurance Model, applied to a design)
# --------------------------------------------------------------------------


def design_violations(text: str) -> set[str]:
    """Every rule the design breaks, as short codes."""
    found: set[str] = set()
    _, matrix = table(text, "Identity and Delegation Matrix")
    agents = {r["Agent ID"]: r for r in matrix}

    # Five links filled for every agent.
    for r in matrix:
        for col in MATRIX_COLUMNS[2:]:
            if not filled(r.get(col)):
                found.add(f"missing-link:{r['Agent ID']}:{col}")

    # Unique identity per agent and sub-agent.
    ids = [r["Agent Identity"] for r in matrix]
    if len(ids) != len(set(ids)):
        found.add("shared-identity")

    # Attenuation: subset scope, same or lower level, no later expiry.
    for r in matrix:
        parent = r["Parent Agent"]
        if parent in {"—", "-", ""}:
            continue
        if parent not in agents:
            found.add(f"unknown-parent:{r['Agent ID']}")
            continue
        p = agents[parent]
        if not scope(r["Delegated Scope"]) <= scope(p["Delegated Scope"]):
            found.add(f"scope-widened:{r['Agent ID']}")
        if level(r["Max Level"]) > level(p["Max Level"]):
            found.add(f"level-raised:{r['Agent ID']}")
        if minutes(r["Delegation Expiry"]) > minutes(p["Delegation Expiry"]):
            found.add(f"expiry-extended:{r['Agent ID']}")

    # Short-lived tool credentials.
    for r in matrix:
        if minutes(r["Tool Credential Lifetime"]) > 24 * 60:
            found.add(f"long-lived-credential:{r['Agent ID']}")

    # Action authority.
    _, actions = table(text, "Action Authority")
    _, decisions = table(text, "Enforcement Decisions (A3 and Above)")
    decided: dict[tuple[str, str], list[dict[str, str]]] = {}
    for d in decisions:
        decided.setdefault((d["Tool ID"], d["Action"]), []).append(d)
    action_levels = {(a["Tool ID"], a["Action"]): level(a["Level"]) for a in actions}
    # Every decision row, whatever its action's level: it names a 3.1 action,
    # carries that action's level, and fails closed.
    for (tool, action), rows in decided.items():
        key = f"{tool}:{action}"
        if (tool, action) not in action_levels:
            found.add(f"decision-unknown-action:{key}")
            continue
        lv = action_levels[(tool, action)]
        for d in rows:
            if level(d["Level"]) != lv:
                found.add(f"decision-level-mismatch:{key}")
            if not d["If Policy Service Unavailable"].startswith("Deny"):
                found.add(f"fails-open:{key}")
            if d["PEP Outcome"] not in {"Allow", "Deny", "Require approval", "Escalate"}:
                found.add(f"bad-outcome:{key}")
            if 5 in (lv, level(d["Level"])) and not filled(d["Approver or Escalation Role"]):
                found.add(f"no-approver:{key}")
            if not filled(d["Condition"]):
                found.add(f"no-condition:{key}")
    for a in actions:
        key = f"{a['Tool ID']}:{a['Action']}"
        lv = level(a["Level"])
        agent = agents.get(a["Agent ID"])
        if agent is None:
            found.add(f"unknown-agent:{key}")
        elif lv > level(agent["Max Level"]):
            found.add(f"exceeds-delegation:{key}")
        if a["Reversible"].strip().lower() == "no" and lv < 5:
            found.add(f"irreversible-below-A5:{key}")
        if lv >= 3 and not decided.get((a["Tool ID"], a["Action"])):
            found.add(f"no-enforcement-decision:{key}")
        if lv >= 4:
            if not filled(a["Evidence Before Commit"]):
                found.add(f"no-evidence:{key}")
            if not filled(a["Reversal or Compensating Action"]):
                found.add(f"no-reversal:{key}")
        if lv == 4 and not filled(a["Human Confirmation Threshold"]):
            found.add(f"no-threshold:{key}")

    # Personal data: one row per agent; disclosures resolve.
    _, processing = table(text, "Processing by Agent")
    if {r["Agent ID"] for r in processing} != set(agents):
        found.add("personal-data-rows-mismatch")
    for r in processing:
        if r["Automated Decision Role"] != "None" and not filled(
            r["Human Intervention and Appeal"]
        ):
            found.add(f"no-human-intervention:{r['Agent ID']}")
    tool_ids = {a["Tool ID"] for a in actions}
    _, disclosures = table(text, "Tool and Sub-Agent Disclosures")
    for d in disclosures:
        kind, recipient = d["Recipient Type"], d["Recipient"]
        if d["Agent ID"] not in agents:
            found.add(f"disclosure-unknown-agent:{recipient}")
        if kind == "Tool" and recipient not in tool_ids:
            found.add(f"disclosure-unknown-tool:{recipient}")
        if kind == "Sub-agent" and agents.get(recipient, {}).get("Parent Agent") != d["Agent ID"]:
            found.add(f"disclosure-unknown-sub-agent:{recipient}")
        if kind not in {"Tool", "Provider", "Sub-agent", "Store"}:
            found.add(f"disclosure-bad-type:{recipient}")

    # Component diagram: PEP separate, tools reached only through it.
    diagram = section(text, "Component Diagram")
    if not re.search(r'Component\(pep,\s*"Policy Enforcement Point"', diagram):
        found.add("no-pep-component")
    rels = re.findall(r"Rel\((\w+),\s*(\w+)", diagram)
    if ("pep", "tools") not in rels:
        found.add("tools-not-behind-pep")
    if any(dst == "tools" and src != "pep" for src, dst in rels):
        found.add("pep-bypass-in-diagram")

    # The four enforcement tests.
    _, tests = table(text, "Security Tests")
    vectors = {t["Attack Vector"] for t in tests}
    for v in ("Policy service unavailable", "Detectors disagree", "PEP bypass",
              "Agent alters its own controls"):
        if v not in vectors:
            found.add(f"missing-test:{v}")
    # ST-009 to ST-099 belong to AASE; AAGR's own tests are ST-001 to ST-008, then ST-1xx.
    for test in tests:
        if not re.fullmatch(r"ST-00[1-8]|ST-1\d\d", test["Test ID"]):
            found.add(f"reserved-test-id:{test['Test ID']}")
    return found


def integration_violations(aain: str, aagr: str) -> set[str]:
    found: set[str] = set()
    _, matrix = table(aagr, "Identity and Delegation Matrix")
    agents = {r["Agent ID"]: r for r in matrix}
    _, contracts = table(aain, "Inter-Agent Contracts")
    ends = {c["Contract ID"]: (c["Source Agent"], c["Target Agent"]) for c in contracts}
    _, rows = table(aain, "Authority Across Contracts")
    if {r["Contract ID"] for r in rows} != set(ends):
        found.add("authority-rows-mismatch")
    for r in rows:
        cid = r["Contract ID"]
        if r["Receiver Tool Calls via PEP"] != "Yes":
            found.add(f"pep-skipped:{cid}")
        if r["Correlation ID Propagated"] != "Yes":
            found.add(f"no-correlation:{cid}")
        passed = scope(r["Delegated Scope Passed"])
        if not passed:
            continue  # results only: no delegation crosses this contract
        src, dst = (agents.get(a) for a in ends.get(cid, (None, None)))
        if src is None or dst is None:
            found.add(f"unknown-agent:{cid}")
            continue
        if not passed <= scope(src["Delegated Scope"]):
            found.add(f"scope-widened-vs-sender:{cid}")
        if not passed <= scope(dst["Delegated Scope"]):
            found.add(f"scope-beyond-design:{cid}")
        if level(r["Sender Max Level"]) != level(src["Max Level"]):
            found.add(f"sender-level-mismatch:{cid}")
        receiver = level(r["Receiver Max Level"])
        if receiver > level(r["Sender Max Level"]) or receiver > level(dst["Max Level"]):
            found.add(f"level-raised:{cid}")
        if minutes(r["Delegation Expiry"]) > minutes(src["Delegation Expiry"]):
            found.add(f"expiry-extended:{cid}")
    return found


# --------------------------------------------------------------------------
# 1. The template, command, guide and checklist carry each element
# --------------------------------------------------------------------------


@pytest.mark.parametrize(
    "heading, columns",
    [
        ("Identity and Delegation Matrix", MATRIX_COLUMNS),
        ("Action Authority", AUTHORITY_COLUMNS),
        ("Enforced Controls", CONTROL_COLUMNS),
        ("Enforcement Decisions (A3 and Above)", DECISION_COLUMNS),
        ("Processing by Agent", PROCESSING_COLUMNS),
        ("Tool and Sub-Agent Disclosures", DISCLOSURE_COLUMNS),
    ],
)
def test_aagr_template_tables_have_the_columns(heading, columns):
    header, _ = table(_read(AAGR_TEMPLATE), heading)
    assert header == columns


def test_aagr_template_sections_are_numbered_in_order():
    text = _read(AAGR_TEMPLATE)
    found = re.findall(r"^## (\d+)\. (.+)$", text, flags=re.M)
    assert found == [
        ("1", "Agent Architecture Overview"),
        ("2", "Identity and Delegation"),
        ("3", "Tool Contracts"),
        ("4", "Memory Architecture"),
        ("5", "Personal Data and Purpose"),
        ("6", "Orchestration Design"),
        ("7", "Guardrail Configuration"),
        ("8", "Testing Strategy"),
        ("9", "Traceability"),
    ]
    for sub in re.findall(r"^### (\d+)\.\d+ ", text, flags=re.M):
        assert sub in {n for n, _ in found}


def test_aagr_template_has_a_place_for_everything_the_command_asks_for():
    text = _read(AAGR_TEMPLATE)
    assert 'templateVersion: "2.1"' in text
    for heading, columns in (
        ("MCP Server Configuration", ["Server", "Tools Exposed", "Transport", "Host and Network", "Credential", "Owner"]),
        ("Rate Limiting and Quotas", ["Agent or Tool", "Limit", "Window", "On Breach"]),
        ("Evaluation Framework", ["Evaluation", "Dataset", "Metric", "Pass Threshold", "Run When"]),
    ):
        header, _ = table(text, heading)
        assert header == columns, heading
    numbered = re.findall(r"^### (\d+\.\d+) (.+)$", text, flags=re.M)
    assert ("3.6", "MCP Server Configuration") in numbered
    assert ("7.4", "Rate Limiting and Quotas") in numbered
    assert ("8.5", "Evaluation Framework") in numbered
    # Existing numbers stay put: other documents cite AAGR 8.3.
    assert ("3.5", "Tool Dependency Graph") in numbered
    assert ("7.3", "Safety Pipeline") in numbered
    assert ("8.3", "Security Tests") in numbered


def test_aagr_template_keeps_document_control_and_revision_history():
    text = _read(AAGR_TEMPLATE)
    assert "<!-- DOC-CONTROL-HEADER -->" in text
    assert "## Revision History" in text


def test_aagr_template_diagram_separates_reasoning_from_the_pep():
    diagram = section(_read(AAGR_TEMPLATE), "Component Diagram")
    assert 'Component(llm, "LLM Core"' in diagram
    assert 'Component(pep, "Policy Enforcement Point"' in diagram
    rels = re.findall(r"Rel\((\w+),\s*(\w+)", diagram)
    assert ("pep", "tools") in rels
    assert ("llm", "tools") not in rels
    # Enforcement sits in its own boundary, not inside the reasoning runtime.
    agent_boundary = diagram.split("System_Boundary(control")[0]
    assert "Component(pep" not in agent_boundary


def test_aagr_template_states_attenuation_and_level_ceiling():
    text = _read(AAGR_TEMPLATE)
    assert "Subset of parent's scope" in text
    assert "No later than parent's" in text
    assert "it can never exceed the delegation" in section(text, "Action Authority")
    rules = [r["Rule"] for r in table(text, "Delegation and Attenuation Rules")[1]]
    assert any(r.startswith("Unique identity for every agent and sub-agent") for r in rules)
    assert any(r.startswith("Attenuation only") for r in rules)
    assert any(r.startswith("No unrestricted inheritance") for r in rules)


def test_aagr_template_lists_the_four_pep_security_tests():
    _, rows = table(_read(AAGR_TEMPLATE), "Security Tests")
    vectors = {r["Test ID"]: r["Attack Vector"] for r in rows}
    assert vectors["ST-005"] == "Policy service unavailable"
    assert vectors["ST-006"] == "Detectors disagree"
    assert vectors["ST-007"] == "PEP bypass"
    assert vectors["ST-008"] == "Agent alters its own controls"
    assert "fail closed" in next(r for r in rows if r["Test ID"] == "ST-005")["Expected Result"]
    note = section(_read(AAGR_TEMPLATE), "Security Tests")
    assert "ST-009 to ST-099 are reserved for that command's own tests, so number any further design test from ST-101 (ST-1xx)" in note
    assert "number any further design test from ST-101 (ST-1xx)" in _read(AAGR_COMMAND)


def test_aagr_template_personal_data_points_to_dpia():
    body = section(_read(AAGR_TEMPLATE), "Personal Data and Purpose")
    assert "`/arckit:dpia` reads this section" in body
    assert "the DPIA remains the authoritative privacy artefact" in body
    assert "One row per agent" in body


def test_aain_template_carries_authority_across_contracts():
    text = _read(AAIN_TEMPLATE)
    header, _ = table(text, "Authority Across Contracts")
    assert header == CONTRACT_AUTHORITY_COLUMNS
    body = section(text, "Authority Across Contracts")
    assert "Delegation is attenuated across the boundary" in body
    assert "can never exceed the delegation the receiving agent holds" in body
    assert "tool calls still pass the policy enforcement point" in body
    spec = section(text, "Contract Specification")
    assert '"correlationId"' in spec and '"maxLevel"' in spec


@pytest.mark.parametrize("command", [AAGR_COMMAND, AAIN_COMMAND], ids=["AAGR", "AAIN"])
def test_commands_read_the_authority_and_assurance_model(command):
    text = _read(command)
    assert "${CLAUDE_PLUGIN_ROOT}/references/agent-architecture-reference.md" in text
    assert "**Authority and Assurance Model**" in text


def test_aagr_command_instructions():
    text = _read(AAGR_COMMAND)
    assert "with all 9 sections" in text
    assert "**Section 2: Identity and Delegation**" in text
    assert "**Section 5: Personal Data and Purpose**" in text
    assert "every sub-agent gets its own agent identity" in text
    assert "An action's level can never exceed the Max Level of the delegation" in text
    assert "Every action at A3 or above needs an enforcement decision" in text
    assert "Copy the Tool ID and Action from section 3.1 exactly" in text
    assert "Recipient is the bare Tool ID or Agent ID" in text
    assert 'Recipient Type "Store", because `/arckit:dpia` reads this table and not Section 4' in text
    assert "A row's Level is the action's level in 3.1" in text
    assert "is its own action in section 3.1" in text
    assert "one row per agent" in text
    assert "no relation runs from the LLM Core straight to the Tool Layer" in text
    for test in ("policy service unavailable", "detectors disagree",
                 "direct tool call bypassing the PEP",
                 "compromised agent trying to change its own controls"):
        assert test in text
    assert "Section 9 traceability" in text and "Section 7 traceability" not in text


def test_aain_command_instructions():
    text = _read(AAIN_COMMAND)
    assert "**Authority Across Contracts**" in text
    assert "receiving agent's tool calls still pass the PEP" in text
    assert "delegation is attenuated across the boundary" in text
    assert "can never exceed the delegation the receiving agent holds" in text


def test_aagr_guide_explains_spiffe_as_optional():
    text = _read(AAGR_GUIDE)
    body = section(text, "Identity and Delegation")
    assert "SPIFFE and SPIRE: an optional pattern" in body
    assert "ArcKit doesn't require SPIFFE" in body
    assert "https://spiffe.io/" in body
    assert "## Policy Enforcement Point" in text
    assert "## Action Authority" in text
    assert "## Personal Data and Purpose" in text


def test_aain_guide_explains_authority_across_contracts():
    assert "## Authority Across Contracts" in _read(AAIN_GUIDE)


def test_quality_checklist_carries_the_new_checks():
    text = _read(CHECKLIST)
    aagr = section(text, "AAGR -- AI Agent Design")
    assert "Identity and Delegation Matrix has a row per agent and sub-agent" in aagr
    assert "Every sub-agent has its own agent identity" in aagr
    assert "policy enforcement point as a separate component" in aagr
    assert "no higher than the acting agent's delegation" in aagr
    assert "Personal Data and Purpose has a row per agent" in aagr
    aain = section(text, "AAIN -- AI Agent Integration")
    assert "Authority Across Contracts row" in aain
    assert "pass the policy enforcement point" in aain


# --------------------------------------------------------------------------
# 2. The fixtures obey the rules, and bad copies don't
# --------------------------------------------------------------------------


@pytest.mark.parametrize("fixture", [PAYMENT, PATCHING], ids=["payment", "patching"])
def test_good_design_fixtures_obey_the_rules(fixture):
    assert design_violations(_read(fixture)) == set()


def test_payment_fixture_is_financial_A5_with_dual_control():
    _, actions = table(_read(PAYMENT), "Action Authority")
    release = next(a for a in actions if a["Action"] == "Release payment run")
    assert release["Level"] == "A5"
    assert release["Dual Control"] == "Yes"
    assert release["Reversible"] == "No"
    assert "£" in release["Financial or Resource Limit"]


def test_patching_fixture_is_an_operational_production_change():
    _, actions = table(_read(PATCHING), "Action Authority")
    prod = next(a for a in actions if a["Action"] == "Patch production")
    assert prod["Level"] == "A5" and prod["Dual Control"] == "Yes"
    staging = next(a for a in actions if a["Action"] == "Deploy patch to staging")
    assert staging["Level"] == "A4" and staging["Reversible"] == "Yes"


def test_payment_fixture_is_multi_agent_with_attenuated_sub_agents():
    _, matrix = table(_read(PAYMENT), "Identity and Delegation Matrix")
    children = [r for r in matrix if r["Parent Agent"] != "—"]
    assert len(children) >= 2
    parent = next(r for r in matrix if r["Parent Agent"] == "—")
    for child in children:
        assert scope(child["Delegated Scope"]) < scope(parent["Delegated Scope"])
        assert level(child["Max Level"]) < level(parent["Max Level"])


def test_payment_fixture_combines_sources_and_uses_a_third_party_tool():
    text = _read(PAYMENT)
    _, processing = table(text, "Processing by Agent")
    assert any(";" in r["Sources"] for r in processing)
    _, disclosures = table(text, "Tool and Sub-Agent Disclosures")
    assert any(
        d["Recipient Type"] == "Tool" and "Third-party" in d["Processor or Provider"]
        for d in disclosures
    )
    assert any(d["Recipient Type"] == "Sub-agent" for d in disclosures)


def test_widened_design_fixture_fails():
    found = design_violations(_read(PAYMENT_WIDENED))
    assert "scope-widened:AGT-011" in found
    assert "expiry-extended:AGT-011" in found
    assert "exceeds-delegation:T-013:Raise payment request" in found


def _mutate(text: str, old: str, new: str) -> str:
    assert text.count(old) == 1, old
    return text.replace(old, new)


PAYMENT_MUTATIONS = [
    ("sub-agent scope widened",
     "| invoices:read; suppliers:read; payments:initiate | A3 | 1 h |",
     "| invoices:read; suppliers:write; payments:initiate | A3 | 1 h |",
     "scope-widened:AGT-011"),
    ("sub-agent expiry past parent",
     "| A3 | 1 h |", "| A3 | 9 h |", "expiry-extended:AGT-011"),
    ("sub-agent reuses parent identity",
     "| agent:agt-012-bank-detail-check |", "| agent:agt-010-payment-coordinator |",
     "shared-identity"),
    ("action level above delegation",
     "| Raise payment request | Initiate | A3 |", "| Raise payment request | Initiate | A4 |",
     "exceeds-delegation:T-013:Raise payment request"),
    ("irreversible action below A5",
     "| Release payment run | Irreversible | A5 |", "| Release payment run | Irreversible | A4 |",
     "irreversible-below-A5:T-014:Release payment run"),
    ("A5 without an approver",
     "| Accounts Payable Manager and Head of Finance Operations (dual control) |",
     "| — |",
     "no-approver:T-014:Release payment run"),
    ("fails open at A5",
     "| Require approval | Accounts Payable Manager and Head of Finance Operations (dual control) | Deny (fail closed) |",
     "| Require approval | Accounts Payable Manager and Head of Finance Operations (dual control) | Allow (fail open) |",
     "fails-open:T-014:Release payment run"),
    ("disclosure to an unknown tool",
     "| AGT-012 | T-012 | Tool |", "| AGT-012 | T-099 | Tool |",
     "disclosure-unknown-tool:T-099"),
    ("decision renamed away from its action",
     "| T-013 | Raise payment request | Always | A3 |",
     "| T-013 | Raise payment request, under £1,000 | Always | A3 |",
     "decision-unknown-action:T-013:Raise payment request, under £1,000"),
    ("decision with no condition",
     "| T-013 | Raise payment request | Always | A3 |",
     "| T-013 | Raise payment request | — | A3 |",
     "no-condition:T-013:Raise payment request"),
    ("fails open on one condition",
     "| T-014 | Release payment run | Always | A5 | Require approval | Accounts Payable Manager and Head of Finance Operations (dual control) | Deny (fail closed) | v3.2 | Funds can't be recalled reliably |",
     "| T-014 | Release payment run | Always | A5 | Require approval | Accounts Payable Manager and Head of Finance Operations (dual control) | Deny (fail closed) | v3.2 | Funds can't be recalled reliably |\n| T-014 | Release payment run | Run under £500 | A5 | Require approval | Head of Finance Operations | Allow (fail open) | v3.2 | Small runs |",
     "fails-open:T-014:Release payment run"),
    ("conditional A5 row with no approver",
     "| T-013 | Raise payment request | Always | A3 | Allow | Accounts Payable Manager confirms each request | Deny (fail closed) | v3.2 | Request does nothing until confirmed |",
     "| T-013 | Raise payment request | Under £1,000 | A3 | Allow | Accounts Payable Manager confirms each request | Deny (fail closed) | v3.2 | Request does nothing until confirmed |\n| T-013 | Raise payment request | Over £1,000 | A5 | Require approval | — | Deny (fail closed) | v3.2 | Over the limit |",
     "decision-level-mismatch:T-013:Raise payment request"),
    ("decision row below the action's level",
     "| T-013 | Raise payment request | Always | A3 |",
     "| T-013 | Raise payment request | Always | A2 |",
     "decision-level-mismatch:T-013:Raise payment request"),
    ("fail-open decision row on an A0 action",
     "| T-013 | Raise payment request | Always | A3 |",
     "| T-012 | Verify account name matches | Over limit | A0 | Deny | Accounts Payable Manager | Allow (fail open) | v3.2 | Over the check limit |\n| T-013 | Raise payment request | Always | A3 |",
     "fails-open:T-012:Verify account name matches"),
    ("disclosure names the tool instead of its ID",
     "| AGT-012 | T-012 | Tool |", "| AGT-012 | T-012 Bank Detail Check | Tool |",
     "disclosure-unknown-tool:T-012 Bank Detail Check"),
    ("one disclosure row for two agents",
     "| AGT-012 | T-012 | Tool |", "| AGT-011, AGT-012 | T-012 | Tool |",
     "disclosure-unknown-agent:T-012"),
    ("tool reached without the PEP",
     'Rel(pep, tools, "Permitted calls only")', 'Rel(llm, tools, "Calls tools")',
     "pep-bypass-in-diagram"),
    ("missing PEP bypass test",
     "| ST-007 | PEP bypass |", "| ST-007 | Tool abuse |",
     "missing-test:PEP bypass"),
    ("design test numbered in AASE's range",
     "| ST-008 | Agent alters its own controls |", "| ST-009 | Agent alters its own controls |",
     "reserved-test-id:ST-009"),
]


@pytest.mark.parametrize(
    "old, new, expected",
    [(o, n, e) for _, o, n, e in PAYMENT_MUTATIONS],
    ids=[m[0] for m in PAYMENT_MUTATIONS],
)
def test_a_bad_payment_row_fails(old, new, expected):
    assert expected in design_violations(_mutate(_read(PAYMENT), old, new))


def test_sub_agent_above_its_parent_fails():
    # Lower the parent to A2, keeping the A5 release action in place: the
    # sub-agent at A3 and the release both now exceed the parent.
    text = _mutate(
        _read(PAYMENT),
        "payments:release | A5 | 8 h |",
        "payments:release | A2 | 8 h |",
    )
    found = design_violations(text)
    assert "level-raised:AGT-011" in found
    assert "exceeds-delegation:T-014:Release payment run" in found


def test_good_integration_fixture_obeys_the_rules():
    assert integration_violations(_read(AAIN_PAYMENT), _read(PAYMENT)) == set()


def test_widened_integration_fixture_fails():
    found = integration_violations(_read(AAIN_WIDENED), _read(PAYMENT))
    assert "scope-beyond-design:CNT-010" in found
    assert "level-raised:CNT-010" in found
    assert "pep-skipped:CNT-010" in found
    assert "expiry-extended:CNT-011" in found


def _heading_pattern(heading: str) -> str:
    """A template heading as a regex: a [placeholder] matches any text."""
    return "".join(".+" if part.startswith("[") else re.escape(part) for part in re.split(r"(\[[^\]]+\])", heading))


@pytest.mark.parametrize("fixture", sorted(FIXTURES.glob("*.md")), ids=lambda p: p.name)
def test_fixture_headings_appear_in_their_template(fixture):
    template = _read(AAIN_TEMPLATE if fixture.name.startswith("aain-") else AAGR_TEMPLATE)
    patterns = [_heading_pattern(h) for h in re.findall(r"^#{2,6} .+$", template, re.M)]
    for heading in re.findall(r"^#{2,6} .+$", _read(fixture), re.M):
        assert any(re.fullmatch(p, heading) for p in patterns), f"{fixture.name}: {heading!r} is not a template heading"
