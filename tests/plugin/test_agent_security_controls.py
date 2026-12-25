"""AASE carries the identity, policy enforcement and agentic incident controls.

Issues #1175, #1176, #1177, #1182, and the AASE sides of #1178 and #1179.

Two kinds of test live here:

1. The template, command, guide and quality checklist carry each acceptance
   criterion's element: the headings, table columns, level codes and
   instructions, not just a word somewhere in the file.
2. The fixtures under tests/fixtures/agent-architecture/security/ are short,
   filled-in excerpts of an AASE, the way a model would complete the new
   sections. Small parsers check them against the rules in the overlay
   reference's Authority and Assurance Model, and each rule is shown to fail
   on a bad copy, because a check that can't fail proves nothing.
"""
import re
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
OVERLAY = REPO / "plugins" / "arckit-agent-architecture"
TEMPLATE = OVERLAY / "templates" / "agent-security-template.md"
COMMAND = OVERLAY / "commands" / "agent-security.md"
GUIDE = REPO / "docs" / "guides" / "agent-security.md"
CHECKLIST = REPO / "plugins" / "arckit-claude" / "references" / "quality-checklist.md"
REFERENCE = OVERLAY / "references" / "agent-architecture-reference.md"
FIXTURES = REPO / "tests" / "fixtures" / "agent-architecture" / "security"
AAGI_FIXTURE = REPO / "tests" / "fixtures" / "agent-architecture" / "inventory-dpia" / "aagi-discovery.md"
DESIGN_TEMPLATE = OVERLAY / "templates" / "agent-design-template.md"

LEVELS = ["A0", "A1", "A2", "A3", "A4", "A5"]
OUTCOMES = {"Allow", "Deny", "Require approval", "Escalate"}
DISCOVERY_STATUSES = {
    "Registered",
    "Discovered, unregistered",
    "Dormant",
    "Decommissioned",
    "Unknown owner",
}
# The four PEP tests carry AAGR's IDs (agent-design template, section 8.3).
# AASE's own tests are numbered from ST-009.
SHARED_TESTS = {
    "ST-005": "policy service unavailable",
    "ST-006": "detectors disagree",
    "ST-007": "bypassing the pep",
    "ST-008": "change its own policy",
}
CONTAINMENT_STEPS = [
    "Terminate the agent and its child agents",
    "Revoke delegated credentials",
    "Isolate workload and network paths",
    "Disable affected tools",
    "Stop queued or scheduled actions",
]


# --------------------------------------------------------------------------
# Parsing
# --------------------------------------------------------------------------


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def section(text: str, heading: str) -> str:
    """Text from a heading (matched on its title, any level) to the next heading of the same or higher level."""
    match = re.search(rf"^(#+) {re.escape(heading)}\s*$", text, re.MULTILINE)
    assert match, f"heading not found: {heading}"
    depth = len(match.group(1))
    rest = text[match.end():]
    end = re.search(rf"^#{{1,{depth}}} ", rest, re.MULTILINE)
    return rest[: end.start()] if end else rest


def tables(text: str) -> list[list[dict[str, str]]]:
    """Every Markdown table in the text, as a list of rows keyed by header."""
    found, block = [], []
    for line in text.splitlines() + [""]:
        if line.startswith("|"):
            block.append(line)
            continue
        if len(block) >= 2:
            cells = [[c.strip() for c in row.strip().strip("|").split("|")] for row in block]
            header, body = cells[0], cells[2:]
            for row in body:
                assert len(row) == len(header), f"ragged row, {len(row)} cells under a {len(header)}-column header: {row}"
            found.append([dict(zip(header, row)) for row in body])
        block = []
    return found


def table_under(text: str, heading: str, first: str | None = None) -> list[dict[str, str]]:
    """The table under a heading whose header row starts with `first`, or the only table there.

    Tables are found by their header, never by position, so a fixture that leaves
    out one of a section's tables can't be read as the wrong one. Only the
    heading's own text counts, not its subsections.
    """
    own = re.split(r"^#+ ", section(text, heading), maxsplit=1, flags=re.MULTILINE)[0]
    found = tables(own)
    if first is None:
        assert len(found) == 1, f"{len(found)} tables under {heading}: name the first column"
        return found[0]
    match = [rows for rows in found if rows and next(iter(rows[0])) == first]
    assert len(match) == 1, f"no single table starting with column {first!r} under {heading}"
    return match[0]


def header_of(text: str, heading: str, first: str | None = None) -> list[str]:
    return list(table_under(text, heading, first)[0].keys())


def level(value: str) -> int:
    code = value.split()[0]
    assert code in LEVELS, f"not an authority level: {value}"
    return LEVELS.index(code)


def blank(value: str | None) -> bool:
    return value is None or value.strip() in {"", "—", "-"} or value.strip().startswith("[")


# --------------------------------------------------------------------------
# Rules from the reference's Authority and Assurance Model
# --------------------------------------------------------------------------


def failure_behaviour_violations(rows):
    """A3 and above fail closed; a level that fails open gives a reason."""
    problems = []
    for row in rows:
        lvl, mode = level(row["Level"]), row["When the Policy Service Is Unavailable"]
        if lvl >= 3 and mode != "Fail closed":
            problems.append(f"{row['Level']} fails open")
        if mode == "Fail open" and blank(row["Reason"]):
            problems.append(f"{row['Level']} fails open with no reason")
    seen = {level(r["Level"]) for r in rows}
    if seen != set(range(6)):
        problems.append("not every level A0 to A5 has a failure behaviour")
    return problems


def decision_record_violations(rows, failure_rows):
    """Four outcomes shown; fail closed when the policy service is down; no allow above the limit."""
    problems = []
    fails_open = {
        level(r["Level"]) for r in failure_rows if r["When the Policy Service Is Unavailable"] == "Fail open"
    }
    outcomes = {r["Outcome"] for r in rows}
    if not OUTCOMES <= outcomes:
        problems.append(f"missing outcomes: {sorted(OUTCOMES - outcomes)}")
    for row in rows:
        did, requested, limit = row["Decision ID"], level(row["Requested Level"]), level(row["Effective Limit"])
        if row["Outcome"] not in OUTCOMES:
            problems.append(f"{did}: unknown outcome {row['Outcome']}")
        if row["Outcome"] in {"Allow", "Require approval"} and requested > limit:
            problems.append(f"{did}: let through above its effective limit")
        if row["Policy Service"] == "Unavailable" and row["Outcome"] != "Deny":
            if requested >= 3 or requested not in fails_open:
                problems.append(f"{did}: not denied while the policy service was unavailable")
        if row["Outcome"] in {"Require approval", "Escalate"} and blank(row["Approver"]):
            problems.append(f"{did}: {row['Outcome']} names no approver")
        if row["Policy Service"] == "Available" and blank(row["Policy Version"]):
            problems.append(f"{did}: no policy version recorded")
    return problems


def is_agent(node: str) -> bool:
    return bool(re.fullmatch(r"AGT-\d+", node))


def is_tool(node: str) -> bool:
    return bool(re.fullmatch(r"T-\d+", node))


def correlation_violations(rows):
    """One correlation ID, contiguous hops, principal to resource, through a sub-agent and a tool, no widening."""
    problems = []
    if len({r["Correlation ID"] for r in rows}) != 1:
        problems.append("more than one correlation ID in the chain")
    for i, row in enumerate(rows):
        if row["Hop"] != str(i + 1):
            problems.append(f"hop {row['Hop']} out of sequence")
        if i and row["From"] != rows[i - 1]["To"]:
            problems.append(f"hop {row['Hop']}: starts at {row['From']}, previous hop ended at {rows[i - 1]['To']}")
        if i and level(row["Level"]) > level(rows[i - 1]["Level"]):
            problems.append(f"hop {row['Hop']}: authority level rises")
        if blank(row["Identity"]) or blank(row["Delegation"]):
            problems.append(f"hop {row['Hop']}: identity or delegation missing")
        if i and blank(row["PEP Decision"]):
            problems.append(f"hop {row['Hop']}: no PEP decision")
    if is_agent(rows[0]["From"]) or is_tool(rows[0]["From"]):
        problems.append("chain doesn't start at an initiating principal")
    if is_agent(rows[-1]["To"]) or is_tool(rows[-1]["To"]):
        problems.append("chain doesn't end at a resource")
    if not any(is_agent(r["From"]) and is_agent(r["To"]) for r in rows):
        problems.append("no agent to sub-agent hop")
    if not any(is_tool(r["To"]) for r in rows):
        problems.append("no tool hop")
    return problems


def containment_violations(rows, test_ids):
    problems = []
    steps = [r["Step"] for r in rows]
    for step in CONTAINMENT_STEPS:
        if step not in steps:
            problems.append(f"missing containment step: {step}")
    for row in rows:
        if row["Includes Child Agents"] != "Yes":
            problems.append(f"{row['Step']}: doesn't cover child agents")
        if row["Tested By"] not in test_ids:
            problems.append(f"{row['Step']}: no test proves it")
        if blank(row["Authority to Trigger"]):
            problems.append(f"{row['Step']}: no one may trigger it")
    return problems


def transaction_violations(rows):
    problems = []
    results = {"Reversed", "Reconciled", "Not reversible"}
    if not rows:
        problems.append("no downstream transactions listed")
    for row in rows:
        if row["Result"] not in results:
            problems.append(f"{row['Downstream Transaction']}: result {row['Result']!r}")
        if blank(row["Reversal or Compensating Action"]):
            problems.append(f"{row['Downstream Transaction']}: no reversal action stated")
    if not any(r["Result"] in {"Reversed", "Reconciled"} for r in rows):
        problems.append("no transaction reversed or reconciled")
    return problems


def discovery_violations(rows):
    """Every finding AAGI raises to AASE keeps its DISC-xxx ID and becomes a threat with a control and an owner."""
    problems = []
    for row in rows:
        if not re.fullmatch(r"DISC-\d{3}", row["Finding"]):
            problems.append(f"{row['Finding']}: finding ID is not AAGI's DISC-xxx form")
        status = row["Discovery Status"]
        if status not in DISCOVERY_STATUSES:
            problems.append(f"{row['Finding']}: unknown discovery status {status!r}")
        if blank(row["Threat"]) or blank(row["Control"]) or blank(row["Owner"]):
            problems.append(f"{row['Finding']}: finding without a threat, control and owner")
    return problems


AGENT_ID = re.compile(r"\bAGT-(?:PROV-)?\d{3}\b")


def aase_document(text):
    """An AASE excerpt's document ID, the agents its Scope line names, and its section 1.3 rows."""
    doc = re.search(r"\*\*Document ID\*\*: (ARC-\d{3}-AASE-\d{3})-v\d+\.\d+", text)
    scope = re.search(r"\*\*Scope\*\*: ([^|\n]+)", text)
    assert doc and scope, "an AASE excerpt needs its Document ID and Scope"
    rows = table_under(text, "1.3 Discovery and Reconciliation Threats")
    return doc.group(1), set(AGENT_ID.findall(scope.group(1))), rows


def discovery_coverage_violations(documents, aagi_text):
    """Each AAGI finding raised to AASE is recorded once across the project's AASEs, in the right one.

    `documents` is a list of (document ID, scoped agents, section 1.3 rows). A
    finding for an agent a document scopes belongs there; a finding for a shadow
    agent or an agent no AASE scopes belongs in the lowest-numbered AASE.
    """
    findings = table_under(aagi_text, "7.3 Discovery Findings and Governance Gaps")
    register = {r["Agent ID"]: r["Discovery Status"] for r in table_under(aagi_text, "7.1 Operational Register")}
    lowest = min(doc for doc, _, _ in documents)
    problems = []
    for f in findings:
        if "AASE" not in f["Raised To"]:
            continue
        fid, agent = f["Finding ID"], f["Agent ID"]
        owners = sorted(doc for doc, scope, _ in documents if agent in scope)
        home = owners[0] if owners else lowest
        held = sorted(doc for doc, _, rows in documents if any(r["Finding"] == fid for r in rows))
        if not held:
            problems.append(f"{fid}: raised to AASE but in no AASE's section 1.3")
            continue
        if held != [home]:
            problems.append(f"{fid}: recorded in {', '.join(held)}, belongs only in {home}")
        row = next(r for doc, _, rows in documents for r in rows if r["Finding"] == fid)
        if row["Agent"] != agent or row["Type"] != f["Type"]:
            problems.append(f"{fid}: agent or type differs from AAGI")
        if row["Discovery Status"] != register.get(agent):
            problems.append(f"{fid}: discovery status differs from AAGI")
    return problems


FEED_BASELINE = re.compile(r"ARC-\d{3}-AAOV-v\d+\.\d+, section 9\.2 (DEP-\d{3})")
NO_AAOV = "AAOV not yet produced"


def feed_violations(rows):
    """Each incident names its deployment and points at that deployment's AAOV baseline rows.

    Before AAOV exists there is no DEP-xxx: the row names the deployment as the
    project does and says "AAOV not yet produced".
    """
    problems = []
    for row in rows:
        dep = row["Deployment (DEP-xxx)"]
        if row["AAOV Baseline Reopened"] == NO_AAOV:
            if blank(dep) or re.fullmatch(r"DEP-\d{3}", dep):
                problems.append(f"{row['Incident or Near Miss']}: with no AAOV, name the deployment as the project does")
            continue
        if not re.fullmatch(r"DEP-\d{3}", dep):
            problems.append(f"{row['Incident or Near Miss']}: deployment {dep!r} is not DEP-xxx")
        match = FEED_BASELINE.fullmatch(row["AAOV Baseline Reopened"])
        if not match:
            problems.append(f"{row['Incident or Near Miss']}: baseline {row['AAOV Baseline Reopened']!r} is not an AAOV section 9.2 deployment")
        elif match.group(1) != dep:
            problems.append(f"{row['Incident or Near Miss']}: reopens another deployment's baseline")
    return problems


def security_test_violations(rows, tabletop):
    problems = []
    scenarios = " ".join(r["Scenario"] for r in rows).lower()
    for phrase in [
        "policy service unavailable",
        "detectors disagree",
        "bypassing the pep",
        "change its own policy",
        "emergency termination",
        "emergency revocation",
        "tabletop",
    ]:
        if phrase not in scenarios:
            problems.append(f"no test for: {phrase}")
    for row in rows:
        expected = SHARED_TESTS.get(row["Test"])
        if expected and expected not in row["Scenario"].lower():
            problems.append(f"{row['Test']}: AAGR uses this ID for another test")
        if not re.fullmatch(r"ST-\d{3}", row["Test"]) or (row["Test"] not in SHARED_TESTS and not 9 <= int(row["Test"][3:]) <= 99):
            problems.append(f"{row['Test']}: not in the shared ST-xxx scheme")
    if len(tabletop) < 4:
        problems.append("tabletop has fewer than four steps")
    for row in tabletop:
        if blank(row["Owner"]) or blank(row["Pass Criterion"]):
            problems.append(f"tabletop step {row['Step']}: no owner or pass criterion")
    return problems


# --------------------------------------------------------------------------
# 1. The template, command, guide and checklist carry each element
# --------------------------------------------------------------------------


@pytest.fixture(scope="module")
def template():
    return read(TEMPLATE)


@pytest.fixture(scope="module")
def command():
    return read(COMMAND)


def test_template_sections_are_numbered_in_order(template):
    numbered = re.findall(r"^## (\d+)\. (.+)$", template, re.MULTILINE)
    assert numbered == [
        ("1", "Threat Model"),
        ("2", "Sandboxing Architecture"),
        ("3", "Tool Permission Matrix"),
        ("4", "Policy Enforcement Point"),
        ("5", "Data Handling Policy"),
        ("6", "Prompt Injection Defences"),
        ("7", "Output Validation Pipeline"),
        ("8", "Identity, Credentials and Attestation"),
        ("9", "Incident Response"),
        ("10", "Agentic Incident Response"),
        ("11", "Security Testing"),
        ("12", "Traceability"),
    ]
    for sub in re.findall(r"^### (\d+)\.\d+ ", template, re.MULTILINE):
        assert 1 <= int(sub) <= 12


def test_template_keeps_document_control_and_revision_history(template):
    assert "## Document Control" in template and "<!-- DOC-CONTROL-HEADER -->" in template
    assert "| Version | Date | Author | Changes | Approved By | Approval Date |" in template


def test_old_secret_management_section_is_folded_into_identity(template):
    assert "## 7. Secret Management" not in template
    assert "### 8.3 Secret and Credential Lifecycle" in template


def test_tool_permission_matrix_has_authority_level_and_four_controls(template):
    assert header_of(template, "3. Tool Permission Matrix") == [
        "Tool", "Permission", "Authority Level",
        "Deterministic Access Control", "Agent Policy (PEP)", "Human Approval Threshold", "Runtime Checks",
        "Risk", "Mitigation",
    ]
    text = section(template, "3. Tool Permission Matrix")
    assert "prompt instruction is advisory only and never fills a control column" in text
    assert len(table_under(template, "3. Tool Permission Matrix")) >= 5


def test_pep_enforcement_design_covers_every_element(template):
    elements = [r["Element"] for r in table_under(template, "4.1 Enforcement Design")]
    assert elements == [
        "Enforcement location",
        "Policy source and owner",
        "Authority level check",
        "Transaction and resource limits",
        "Detectors",
        "Audit evidence",
        "Bypass resistance",
        "Sub-agent and tool boundaries",
    ]
    text = section(template, "4.1 Enforcement Design")
    assert "outside the reasoning runtime" in text
    assert "the agent can't change its own policy, permissions or monitoring" in text
    assert "lowest of AAOV approved maximum, delegation held and tool contract maximum" in text


def test_template_fails_closed_above_a2(template):
    rows = table_under(template, "4.2 Failure Behaviour by Authority Level")
    assert [r["Level"].split()[0] for r in rows] == LEVELS
    for row in rows[3:]:
        assert row["When the Policy Service Is Unavailable"] == "Fail closed"


def test_template_lists_the_four_outcomes_and_a_decision_record(template):
    assert {r["Outcome"] for r in table_under(template, "4.3 Decision Outcomes")} == OUTCOMES
    assert header_of(template, "4.4 Decision Record") == [
        "Decision ID", "Correlation ID", "Agent", "Tool", "Requested Level", "Effective Limit",
        "Policy Version", "Policy Service", "Detectors", "Outcome", "Approver",
    ]


def test_identity_section_reads_the_aagr_matrix_and_controls_each_link(template):
    text = section(template, "8. Identity, Credentials and Attestation")
    assert "`Identity and Delegation Matrix`" in text
    links = [r["Link"] for r in table_under(template, "8.1 Identity Chain Controls")]
    assert links == ["Initiating principal", "Delegated authority", "Agent identity", "Workload identity", "Tool credential"]
    assert header_of(template, "8.1 Identity Chain Controls") == [
        "Link", "From AAGR Matrix", "Control", "Lifetime and Rotation", "Revocation", "Audit Evidence",
    ]
    rules = " ".join(r["Rule"] for r in table_under(template, "8.2 Credential Rules"))
    for phrase in [
        "No unrestricted inheritance of user credentials",
        "Sub-agent delegation attenuates",
        "Short-lived credentials by default",
        "Credential scope is one tool and one delegation",
        "Identity-bound audit evidence",
    ]:
        assert phrase in rules
    assert "SPIFFE/SPIRE" in text and "(examples)" in text


def test_agentic_incident_response_is_distinct_and_complete(template):
    assert "Covers what section 9 doesn't" in section(template, "10. Agentic Incident Response")
    assert [r["Step"] for r in table_under(template, "10.1 Containment")] == CONTAINMENT_STEPS
    assert "Tested By" in header_of(template, "10.1 Containment")
    assert "Includes Child Agents" in header_of(template, "10.1 Containment")
    evidence = [r["Evidence"] for r in table_under(template, "10.2 Evidence Preservation", "Evidence")]
    assert evidence == [
        "Execution trace",
        "Correlation ID chain",
        "Identity and authority snapshot",
        "Prompt, context and tool-call metadata",
        "Policy and approval evidence",
    ]
    assert header_of(template, "10.2 Evidence Preservation", "Hop") == [
        "Hop", "Correlation ID", "From", "To", "Identity", "Delegation", "Level", "PEP Decision",
    ]
    steps = [r["Step"] for r in table_under(template, "10.3 Recovery", "Step")]
    assert steps == [
        "Find downstream transactions",
        "Reverse or reconcile each transaction",
        "Re-authorise clean workloads",
        "Restore policy and monitoring",
        "Post-incident review",
    ]
    assert "Reversal or Compensating Action" in header_of(template, "10.3 Recovery", "Downstream Transaction")
    impact = table_under(template, "10.4 External Impact")
    assert [r["Item"] for r in impact] == [
        "Affected parties and dependencies",
        "Notification trigger",
        "Evidence for regulatory or contractual reporting",
    ]
    assert "Enacted / Official guidance / Proposal / Commentary" in impact[1]["Provenance"]
    feed = section(template, "10.5 Reassessment Feed")
    assert "AAOV reassessment trigger 9" in feed
    assert header_of(template, "10.5 Reassessment Feed") == [
        "Incident or Near Miss", "Agent", "Deployment (DEP-xxx)", "Correlation ID", "AAOV Baseline Reopened", "Raised On",
    ]
    assert "[ARC-xxx-AAOV-vX.Y, section 9.2 DEP-xxx / AAOV not yet produced]" in feed


def test_security_testing_lists_the_seven_tests_and_a_tabletop(template):
    rows = table_under(template, "11. Security Testing")
    assert [r["Test"] for r in rows] == [f"ST-{i:03d}" for i in range(5, 12)]
    tabletop = table_under(template, "11.1 Loss-of-Control Tabletop Scenario")
    # The template's owners and pass criteria are placeholders, so only the scenarios and step count are checked.
    assert [p for p in security_test_violations(rows, tabletop) if not p.startswith("tabletop step")] == []
    assert "ST-005 to ST-008 are the same four PEP tests" in section(template, "11. Security Testing")


def test_pep_test_ids_are_the_same_tests_in_aagr_and_aase(template):
    aagr = table_under(read(DESIGN_TEMPLATE), "8.3 Security Tests")
    aagr_ids = {r["Test ID"]: r["Attack Vector"].lower() for r in aagr}
    aase_ids = {r["Test"]: r["Scenario"].lower() for r in table_under(template, "11. Security Testing")}
    words = {"ST-005": "policy service unavailable", "ST-006": "detectors disagree", "ST-007": "bypass", "ST-008": "own"}
    for test, word in words.items():
        assert word in aagr_ids[test] and word in aase_ids[test], test
    # AASE's own tests never reuse an ID AAGR gives to a different test.
    assert not (set(aase_ids) - set(words)) & set(aagr_ids)
    assert "[Tests ST-007, ST-008]" in section(template, "4.1 Enforcement Design")
    # AAGR reserves ST-009 to ST-099 for AASE and numbers further design tests from ST-101.
    assert "ST-009 to ST-099 are reserved for that command's own tests" in section(read(DESIGN_TEMPLATE), "8.3 Security Tests")
    assert "run from ST-009 to ST-099" in section(template, "11. Security Testing")
    assert all(int(t[3:]) <= 8 for t in aagr_ids)


def test_discovery_threats_read_aagi_findings(template):
    text = section(template, "1.3 Discovery and Reconciliation Threats")
    assert "AAGI's `Discovery and Reconciliation`" in text
    assert header_of(template, "1.3 Discovery and Reconciliation Threats") == [
        "Finding", "Agent", "Discovery Status", "Type", "Threat", "Control", "Owner", "Due",
    ]
    assert "each `DISC-xxx` finding whose Raised To names AASE and which belongs in this document" in text
    assert "records each finding in exactly one of them" in text
    assert "a shadow agent (`AGT-PROV-xxx`) or an agent no AASE scopes belongs in the project's lowest-numbered AASE" in text
    assert table_under(template, "1.3 Discovery and Reconciliation Threats")[0]["Finding"] == "[DISC-xxx]"
    for status in DISCOVERY_STATUSES:
        assert status in text


def test_cli_template_copy_matches():
    assert read(REPO / ".arckit" / "templates" / "agent-security-template.md") == read(TEMPLATE)


def test_command_reads_the_shared_terms(command):
    assert "${CLAUDE_PLUGIN_ROOT}/references/agent-architecture-reference.md" in command
    assert "**Authority and Assurance Model**" in command
    assert "## Authority and Assurance Model" in read(REFERENCE)


def test_command_reads_the_fixed_names_from_other_artefacts(command):
    assert "`Identity and Delegation Matrix`" in command
    assert "`Discovery and Reconciliation`" in command
    assert "AAOV reassessment trigger 9" in command
    assert "the `DISC-xxx` findings whose Raised To names AASE and which belong in this AASE" in command
    assert "Each finding is recorded in exactly one of the project's AASEs" in command
    assert "belongs in the lowest-numbered AASE that isn't `SUPERSEDED`" in command
    assert "`ARC-001-AAOV-v1.2, section 9.2 DEP-002`" in command
    assert "`Deployment Regulatory Profile`" in command


def test_command_requires_the_pep_rules(command):
    text = section(command, "C2. Policy Enforcement Point")
    assert "the PEP enforces the declared authority level itself" in text
    assert "lowest of the AAOV approved maximum, the delegation held and the tool contract maximum" in text
    assert "A3, A4 and A5 fail closed" in text
    assert "the agent can't be the only authority over its own policy, permissions or monitoring" in text
    assert "every sub-agent and tool-to-tool call passes through the PEP" in text
    assert "(Allow, Deny, Require approval, Escalate)" in text


def test_command_requires_identity_and_incident_controls(command):
    identity = section(command, "G. Identity, Credentials and Attestation")
    for phrase in ["Workload attestation", "Credential lifetime and rotation", "No unrestricted inheritance", "Credential scope", "Revocation", "identity-bound audit evidence"]:
        assert phrase in identity
    incident = section(command, "I. Agentic Incident Response")
    for phrase in ["**Containment**", "**Evidence preservation**", "**Recovery**", "**External impact**", "**Reassessment feed**"]:
        assert phrase in incident
    assert "agent to sub-agent to tool to resource, under one correlation ID" in incident
    testing = section(command, "J. Security Testing")
    for phrase in ["policy service unavailable", "detectors disagree", "bypass the PEP", "change its own controls", "loss-of-control tabletop"]:
        assert phrase in testing
    for test_id in ["ST-005", "ST-006", "ST-007", "ST-008", "ST-009", "ST-010", "ST-011"]:
        assert test_id in testing
    assert "(ST-009, ST-010)" in command and "ST-05" not in command


def test_command_labels_uk_sources_and_never_calls_a_proposal_law(command):
    incident = section(command, "I. Agentic Incident Response")
    assert "Label **Proposal**: nothing is in force" in incident
    assert "Label **Official guidance** (interim)" in incident
    assert "Never present a proposal as law." in incident
    for url in [
        "https://www.gov.uk/government/publications/cyber-security-and-resilience-network-and-information-systems-bill-factsheets/agentic-ai-resilience-measures",
        "https://www.ncsc.gov.uk/blogs/managing-the-cyber-risk-of-agentic-AI",
        "https://csrc.nist.gov/pubs/sp/800/61/r3/final",
    ]:
        assert url in incident


def test_command_lists_twelve_sections(command):
    assert "all 12 sections" in command
    for n, name in [(4, "Policy Enforcement Point"), (8, "Identity, Credentials and Attestation"), (10, "Agentic Incident Response"), (11, "Security Testing"), (12, "Traceability")]:
        assert f"**Section {n}: {name}**" in command


def test_guide_documents_the_vendor_neutral_pattern():
    guide = read(GUIDE)
    pattern = section(guide, "The Policy Enforcement Point Pattern")
    assert "policy enforcement point → allow | deny | require approval | escalate" in pattern
    assert "examples of policy languages, not requirements" in pattern
    assert "one way to do this" in section(guide, "Identity and Attestation")
    assert "**Proposal**, not law" in section(guide, "Agentic Incident Response")
    plugin_copy = OVERLAY / "docs" / "guides" / "agent-security.md"
    assert read(plugin_copy) == guide


def test_quality_checklist_aase_section_checks_the_new_controls():
    aase = section(read(CHECKLIST), "AASE -- AI Agent Security")
    for phrase in [
        "Discovery and Reconciliation Threats",
        "authority level (A0–A5)",
        "fails closed at A3–A5",
        "can't change its own policy, permissions or monitoring",
        "Identity and Delegation Matrix",
        "unrestricted inheritance of user credentials",
        "five containment steps covering child agents",
        "unbroken correlation chain",
        "provenance label",
        "loss-of-control tabletop",
        "AAOV reassessment trigger 9",
    ]:
        assert phrase in aase


# --------------------------------------------------------------------------
# 2. The fixtures obey the rules, and bad copies fail
# --------------------------------------------------------------------------


def pep_tables(name):
    text = read(FIXTURES / name)
    return (
        table_under(text, "4.2 Failure Behaviour by Authority Level"),
        table_under(text, "4.4 Decision Record"),
    )


def incident_tables(name):
    text = read(FIXTURES / name)
    return {
        "containment": table_under(text, "10.1 Containment"),
        "evidence": table_under(text, "10.2 Evidence Preservation", "Evidence"),
        "chain": table_under(text, "10.2 Evidence Preservation", "Hop"),
        "transactions": table_under(text, "10.3 Recovery", "Downstream Transaction"),
        "feed": table_under(text, "10.5 Reassessment Feed"),
    }


def security_test_ids():
    return {r["Test"] for r in table_under(read(FIXTURES / "tabletop.md"), "11. Security Testing")}


def test_pep_decision_log_passes():
    failure, decisions = pep_tables("pep-decision-log.md")
    assert failure_behaviour_violations(failure) == []
    assert decision_record_violations(decisions, failure) == []
    down = [d for d in decisions if d["Policy Service"] == "Unavailable"]
    assert any(level(d["Requested Level"]) >= 3 and d["Outcome"] == "Deny" for d in down)


def test_a4_failing_open_fails():
    failure, decisions = pep_tables("negative-a4-fail-open.md")
    assert "A4 Commit fails open" in failure_behaviour_violations(failure)
    assert "PD-202: not denied while the policy service was unavailable" in decision_record_violations(decisions, failure)
    assert any("missing outcomes" in p for p in decision_record_violations(decisions, failure))


def test_allow_above_the_effective_limit_fails():
    failure, decisions = pep_tables("pep-decision-log.md")
    bad = [dict(d) for d in decisions]
    bad[2]["Outcome"] = "Allow"  # PD-103 asks for A4 against an A3 limit
    assert "PD-103: let through above its effective limit" in decision_record_violations(bad, failure)


def test_approval_without_an_approver_fails():
    failure, decisions = pep_tables("pep-decision-log.md")
    bad = [dict(d) for d in decisions]
    bad[1]["Approver"] = "—"
    assert "PD-102: Require approval names no approver" in decision_record_violations(bad, failure)


def test_incident_correlation_chain_and_recovery_pass():
    t = incident_tables("incident-correlation.md")
    assert correlation_violations(t["chain"]) == []
    assert containment_violations(t["containment"], security_test_ids()) == []
    assert transaction_violations(t["transactions"]) == []
    cid = t["chain"][0]["Correlation ID"]
    assert all(r["Correlation ID"] == cid for r in t["transactions"])
    assert [r["Correlation ID"] for r in t["feed"]] == [cid]
    assert feed_violations(t["feed"]) == []
    assert [r["Evidence"] for r in t["evidence"]][1] == "Correlation ID chain"


def test_feed_with_a_baseline_aaov_never_produces_fails():
    feed = [dict(r) for r in incident_tables("incident-correlation.md")["feed"]]
    feed[0]["AAOV Baseline Reopened"] = "ARC-001-AAOV-v1.2, baseline B-002"
    assert any("is not an AAOV section 9.2 deployment" in p for p in feed_violations(feed))
    feed[0]["AAOV Baseline Reopened"] = "ARC-001-AAOV-v1.2, section 9.2 DEP-001"
    assert "INC-014: reopens another deployment's baseline" in feed_violations(feed)


def test_feed_before_aaov_exists_names_the_deployment_and_says_so(template, command):
    placeholder = table_under(template, "10.5 Reassessment Feed")[0]
    assert placeholder["AAOV Baseline Reopened"].endswith("/ AAOV not yet produced]")
    assert "the deployment's project name when there is no AAOV" in placeholder["Deployment (DEP-xxx)"]
    assert '"AAOV not yet produced" in AAOV Baseline Reopened' in command
    feed = [dict(r) for r in incident_tables("incident-correlation.md")["feed"]]
    feed[0].update({"Deployment (DEP-xxx)": "Grant payments service", "AAOV Baseline Reopened": "AAOV not yet produced"})
    assert feed_violations(feed) == []
    feed[0]["Deployment (DEP-xxx)"] = "DEP-002"
    assert feed_violations(feed) == ["INC-014: with no AAOV, name the deployment as the project does"]
    feed[0]["Deployment (DEP-xxx)"] = ""
    assert feed_violations(feed) == ["INC-014: with no AAOV, name the deployment as the project does"]


def test_missing_correlation_link_fails():
    t = incident_tables("negative-broken-correlation.md")
    problems = correlation_violations(t["chain"])
    assert "hop 3 out of sequence" in problems
    assert "no agent to sub-agent hop" in problems
    assert any("starts at AGT-002, previous hop ended at AGT-001" in p for p in problems)
    assert "Stop queued or scheduled actions: doesn't cover child agents" in containment_violations(t["containment"], security_test_ids())


def test_sub_agent_raising_its_level_fails():
    chain = [dict(r) for r in incident_tables("incident-correlation.md")["chain"]]
    chain[2]["Level"] = "A4"
    assert "hop 3: authority level rises" in correlation_violations(chain)


def test_untested_containment_step_fails():
    rows = [dict(r) for r in incident_tables("incident-correlation.md")["containment"]]
    rows[0]["Tested By"] = "ST-099"
    assert "Terminate the agent and its child agents: no test proves it" in containment_violations(rows, security_test_ids())


def test_unreconciled_transaction_fails():
    rows = [dict(r) for r in incident_tables("incident-correlation.md")["transactions"]]
    for row in rows:
        row["Result"] = "Pending"
    problems = transaction_violations(rows)
    assert "no transaction reversed or reconciled" in problems


def test_tabletop_and_security_tests_pass():
    text = read(FIXTURES / "tabletop.md")
    rows = table_under(text, "11. Security Testing")
    tabletop = table_under(text, "11.1 Loss-of-Control Tabletop Scenario")
    assert security_test_violations(rows, tabletop) == []


def test_missing_bypass_test_and_short_tabletop_fail():
    text = read(FIXTURES / "tabletop.md")
    rows = [r for r in table_under(text, "11. Security Testing") if r["Test"] != "ST-007"]
    tabletop = table_under(text, "11.1 Loss-of-Control Tabletop Scenario")[:3]
    problems = security_test_violations(rows, tabletop)
    assert "no test for: bypassing the pep" in problems
    assert "tabletop has fewer than four steps" in problems


def test_old_or_colliding_test_ids_fail():
    rows = [dict(r) for r in table_under(read(FIXTURES / "tabletop.md"), "11. Security Testing")]
    rows[0]["Test"] = "ST-01"  # the old two-digit scheme
    rows[4]["Test"] = "ST-007"  # termination given the ID AAGR uses for PEP bypass
    problems = security_test_violations(rows, table_under(read(FIXTURES / "tabletop.md"), "11.1 Loss-of-Control Tabletop Scenario"))
    assert "ST-01: not in the shared ST-xxx scheme" in problems
    assert "ST-007: AAGR uses this ID for another test" in problems
    rows = [dict(r) for r in table_under(read(FIXTURES / "tabletop.md"), "11. Security Testing")]
    rows[-1]["Test"] = "ST-101"  # AAGR's range for further design tests
    problems = security_test_violations(rows, table_under(read(FIXTURES / "tabletop.md"), "11.1 Loss-of-Control Tabletop Scenario"))
    assert "ST-101: not in the shared ST-xxx scheme" in problems


DISCOVERY_DOCUMENTS = ["discovery-threats.md", "discovery-threats-aase-002.md"]


def project_aases():
    """The project's AASE excerpts, one per scope, as (document ID, scoped agents, section 1.3 rows)."""
    return [aase_document(read(FIXTURES / name)) for name in DISCOVERY_DOCUMENTS]


def discovery_rows():
    return [row for _, _, rows in project_aases() for row in rows]


def test_discovery_findings_become_threats_with_controls():
    rows = discovery_rows()
    assert discovery_violations(rows) == []
    assert discovery_coverage_violations(project_aases(), read(AAGI_FIXTURE)) == []
    assert any(r["Agent"].startswith("AGT-PROV-") for r in rows), "no shadow agent"
    assert any(r["Type"] == "Stale credentials" for r in rows)
    # Finding types other than the shadow-agent ones reach AASE too.
    assert {"Excessive permissions", "Unmanaged MCP or tool endpoint", "Governance gap: no assurance record",
            "Unapproved model or provider"} <= {r["Type"] for r in rows}


def test_each_finding_is_recorded_once_in_the_aase_that_owns_it():
    docs = {doc: (scope, rows) for doc, scope, rows in project_aases()}
    # The scoped agent's finding sits with its own AASE ...
    assert [r["Finding"] for r in docs["ARC-001-AASE-002"][1]] == ["DISC-006"]
    # ... and the shadow agent, which no AASE scopes, goes to the lowest-numbered one.
    assert not any("AGT-PROV-001" in scope for scope, _ in docs.values())
    assert {r["Agent"] for r in docs["ARC-001-AASE-001"][1]} == {"AGT-PROV-001"}


def test_finding_in_the_wrong_aase_or_in_two_fails():
    (d1, s1, r1), (d2, s2, r2) = project_aases()
    moved = [(d1, s1, r1 + r2), (d2, s2, [])]
    assert discovery_coverage_violations(moved, read(AAGI_FIXTURE)) == [
        "DISC-006: recorded in ARC-001-AASE-001, belongs only in ARC-001-AASE-002"
    ]
    twice = [(d1, s1, r1 + r2), (d2, s2, r2)]
    assert discovery_coverage_violations(twice, read(AAGI_FIXTURE)) == [
        "DISC-006: recorded in ARC-001-AASE-001, ARC-001-AASE-002, belongs only in ARC-001-AASE-002"
    ]
    shadow_elsewhere = [(d1, s1, [r for r in r1 if r["Finding"] != "DISC-004"]), (d2, s2, r2 + [r for r in r1 if r["Finding"] == "DISC-004"])]
    assert discovery_coverage_violations(shadow_elsewhere, read(AAGI_FIXTURE)) == [
        "DISC-004: recorded in ARC-001-AASE-002, belongs only in ARC-001-AASE-001"
    ]


def test_every_aase_discovery_finding_uses_aagis_disc_id():
    for row in discovery_rows():
        assert re.fullmatch(r"DISC-\d{3}", row["Finding"]), row["Finding"]


def test_shadow_agent_with_no_control_fails():
    rows = [dict(r) for r in discovery_rows()]
    rows[0]["Control"] = ""
    rows[1]["Discovery Status"] = "Orphaned"
    rows[2]["Finding"] = "DR-03"
    problems = discovery_violations(rows)
    assert "DISC-001: finding without a threat, control and owner" in problems
    assert "DISC-002: unknown discovery status 'Orphaned'" in problems
    assert "DR-03: finding ID is not AAGI's DISC-xxx form" in problems


def test_finding_raised_to_aase_but_left_out_fails():
    docs = [(doc, scope, [r for r in rows if r["Finding"] != "DISC-005"]) for doc, scope, rows in project_aases()]
    assert discovery_coverage_violations(docs, read(AAGI_FIXTURE)) == ["DISC-005: raised to AASE but in no AASE's section 1.3"]


def heading_pattern(heading: str) -> str:
    """A template heading as a regex: a [placeholder] matches any text."""
    return "".join(".+" if part.startswith("[") else re.escape(part) for part in re.split(r"(\[[^\]]+\])", heading))


def test_fixture_headings_appear_in_the_template(template):
    patterns = [heading_pattern(h) for h in re.findall(r"^#{2,6} .+$", template, re.MULTILINE)]
    for fixture in sorted(FIXTURES.glob("*.md")):
        for heading in re.findall(r"^#{2,6} .+$", read(fixture), re.MULTILINE):
            assert any(re.fullmatch(p, heading) for p in patterns), f"{fixture.name}: {heading!r} is not a template heading"
