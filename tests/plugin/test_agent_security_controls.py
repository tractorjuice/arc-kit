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

LEVELS = ["A0", "A1", "A2", "A3", "A4", "A5"]
OUTCOMES = {"Allow", "Deny", "Require approval", "Escalate"}
DISCOVERY_STATUSES = {
    "Registered",
    "Discovered, unregistered",
    "Dormant",
    "Decommissioned",
    "Unknown owner",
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
            found.append([dict(zip(header, row)) for row in body])
        block = []
    return found


def table_under(text: str, heading: str, index: int = 0) -> list[dict[str, str]]:
    found = tables(section(text, heading))
    assert len(found) > index, f"no table {index} under {heading}"
    return found[index]


def header_of(text: str, heading: str, index: int = 0) -> list[str]:
    lines = [l for l in section(text, heading).splitlines() if l.startswith("|")]
    headers = [i for i, l in enumerate(lines) if i + 1 < len(lines) and re.match(r"^\|[\s:|-]+\|$", lines[i + 1])]
    return [c.strip() for c in lines[headers[index]].strip().strip("|").split("|")]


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
    """A shadow agent, an unknown owner or a stale credential is a threat with a control and an owner."""
    problems = []
    for row in rows:
        status = row["Discovery Status"]
        if status not in DISCOVERY_STATUSES:
            problems.append(f"{row['Finding']}: unknown discovery status {status!r}")
        raised = status in {"Discovered, unregistered", "Unknown owner"} or "stale credential" in row["Threat"].lower()
        if raised and (blank(row["Threat"]) or blank(row["Control"]) or blank(row["Owner"])):
            problems.append(f"{row['Finding']}: gap without a threat, control and owner")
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
    evidence = [r["Evidence"] for r in table_under(template, "10.2 Evidence Preservation")]
    assert evidence == [
        "Execution trace",
        "Correlation ID chain",
        "Identity and authority snapshot",
        "Prompt, context and tool-call metadata",
        "Policy and approval evidence",
    ]
    assert header_of(template, "10.2 Evidence Preservation", 1) == [
        "Hop", "Correlation ID", "From", "To", "Identity", "Delegation", "Level", "PEP Decision",
    ]
    steps = [r["Step"] for r in table_under(template, "10.3 Recovery")]
    assert steps == [
        "Find downstream transactions",
        "Reverse or reconcile each transaction",
        "Re-authorise clean workloads",
        "Restore policy and monitoring",
        "Post-incident review",
    ]
    assert "Reversal or Compensating Action" in header_of(template, "10.3 Recovery", 1)
    impact = table_under(template, "10.4 External Impact")
    assert [r["Item"] for r in impact] == [
        "Affected parties and dependencies",
        "Notification trigger",
        "Evidence for regulatory or contractual reporting",
    ]
    assert "Enacted / Official guidance / Proposal / Commentary" in impact[1]["Provenance"]
    assert "AAOV reassessment trigger 9" in section(template, "10.5 Reassessment Feed")


def test_security_testing_lists_the_seven_tests_and_a_tabletop(template):
    rows = table_under(template, "11. Security Testing")
    assert [r["Test"] for r in rows] == [f"ST-0{i}" for i in range(1, 8)]
    tabletop = table_under(template, "11.1 Loss-of-Control Tabletop Scenario")
    # The template's owners and pass criteria are placeholders, so only the scenarios and step count are checked.
    assert [p for p in security_test_violations(rows, tabletop) if not p.startswith("tabletop step")] == []


def test_discovery_threats_read_aagi_findings(template):
    text = section(template, "1.3 Discovery and Reconciliation Threats")
    assert "AAGI's `Discovery and Reconciliation`" in text
    assert header_of(template, "1.3 Discovery and Reconciliation Threats") == [
        "Finding", "Agent", "Discovery Status", "Threat", "Control", "Owner", "Due",
    ]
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
        "chain": table_under(text, "10.2 Evidence Preservation"),
        "transactions": table_under(text, "10.3 Recovery", 1),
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
    rows[0]["Tested By"] = "ST-99"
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
    rows = [r for r in table_under(text, "11. Security Testing") if r["Test"] != "ST-03"]
    tabletop = table_under(text, "11.1 Loss-of-Control Tabletop Scenario")[:3]
    problems = security_test_violations(rows, tabletop)
    assert "no test for: bypassing the pep" in problems
    assert "tabletop has fewer than four steps" in problems


def test_discovery_findings_become_threats_with_controls():
    rows = table_under(read(FIXTURES / "discovery-threats.md"), "1.3 Discovery and Reconciliation Threats")
    assert discovery_violations(rows) == []
    statuses = {r["Discovery Status"] for r in rows}
    assert {"Discovered, unregistered", "Unknown owner"} <= statuses
    assert any("stale credential" in r["Threat"].lower() for r in rows)


def test_shadow_agent_with_no_control_fails():
    rows = [dict(r) for r in table_under(read(FIXTURES / "discovery-threats.md"), "1.3 Discovery and Reconciliation Threats")]
    rows[0]["Control"] = ""
    rows[1]["Discovery Status"] = "Orphaned"
    problems = discovery_violations(rows)
    assert "DR-01: gap without a threat, control and owner" in problems
    assert "DR-02: unknown discovery status 'Orphaned'" in problems
