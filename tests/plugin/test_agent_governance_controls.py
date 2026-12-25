"""AAOV governance controls: delegation, action authority, lifecycle assurance, regulatory profile.

Issues #1175, #1179, #1180 (governance side), #1181 and #1182 add five sections
to the agent governance framework (`/arckit-agent-architecture:agent-governance`).
Two kinds of test hold them:

1. The template, the command, the checklist, the guide and the three core
   commands that read AAOV carry each acceptance criterion's element: the
   headings, columns, level codes and instructions, not just a word somewhere.
2. A filled-in fixture obeys the rules in the overlay reference's Authority and
   Assurance Model, and a bad copy of a row fails the same check. The fixture is
   one agent platform with two deployments classified differently, plus a
   configuration change that fires reassessment and waits at a gate.
"""

import copy
import re
from pathlib import Path

import pytest
import yaml

REPO = Path(__file__).resolve().parents[2]
OVERLAY = REPO / "plugins/arckit-agent-architecture"
TEMPLATE = OVERLAY / "templates/agent-governance-template.md"
COMMAND = OVERLAY / "commands/agent-governance.md"
REFERENCE = OVERLAY / "references/agent-architecture-reference.md"
RECIPE = OVERLAY / "recipes/agent-architecture.yaml"
GUIDE = REPO / "docs/guides/agent-governance.md"
CHECKLIST = REPO / "plugins/arckit-claude/references/quality-checklist.md"
DOC_TYPES = REPO / "plugins/arckit-claude/config/doc-types.mjs"
FIXTURES = REPO / "tests/fixtures/agent-architecture/governance"
SCENARIO = FIXTURES / "aaov-casework-platform.md"
AAGR_INPUTS = FIXTURES / "aagr-casework-inputs.md"
AASE_INPUTS = FIXTURES / "aase-casework-inputs.md"
AAGI_REGISTER = FIXTURES / "aagi-casework-register.md"
TEMPLATES = OVERLAY / "templates"

BASELINE_ELEMENTS = [
    "Model and provider",
    "System instructions",
    "Tools and MCP endpoints",
    "Policy and guardrails",
    "Memory configuration and retention",
    "Delegated-authority profile",
    "Evaluation suite",
]
PROFILE_FIELDS = [
    "Agent platform and agent",
    "Intended purpose",
    "User population",
    "Jurisdictions",
    "Autonomy",
    "Consequential actions",
    "Data",
    "Provider / deployer (EU AI Act terms) / organisation that runs it day to day",
    "General-purpose AI model provider",
    "Classification",
    "Transparency and register duties",
    "Output-marking duties",
    "Accountable owner",
    "Linked artefacts",
]
CROSSWALK_REGIMES = {
    "UK AI Playbook": "AIPB",
    "ATRS": "ATRS",
    "UK GDPR DPIA": "DPIA",
    "Technology Code of Practice": "TCOP",
    "Secure by Design": "SECD",
    "EU AI Act": "AIACT",
}
PROVENANCE = {"Enacted", "Official guidance", "Proposal", "Commentary"}
EMPTY = {"", "—", "-", "n/a", "none", "tbc"}
PROPOSAL_MARKERS = re.compile(r"\b(consultation|draft|bill|proposed|proposal)\b", re.I)
OBLIGATION_WORDS = re.compile(r"\b(must|shall|obligation|obliged|required)\b", re.I)


# ---------------------------------------------------------------- parsing


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def _cells(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def table_after(text: str, heading: str, first: str | None = None) -> list[dict]:
    """Rows of a Markdown table in a heading's own text, found by its header row.

    The heading is matched as a whole line; only its own text counts, not its
    subsections. With `first`, the table whose first column is `first`; without
    it, the only table there. A row with more or fewer cells than the header fails.
    """
    lines = text.splitlines()
    start = next((i for i, l in enumerate(lines) if l.strip() == heading), None)
    assert start is not None, f"heading not found: {heading}"
    own = []
    for line in lines[start + 1:]:
        if re.match(r"^#{1,6} ", line):
            break
        own.append(line)
    blocks, block = [], []
    for line in own + [""]:
        if line.startswith("|"):
            block.append(line)
        elif block:
            blocks.append(block)
            block = []
    if first is not None:
        blocks = [b for b in blocks if _cells(b[0])[0] == first]
    assert len(blocks) == 1, f"{len(blocks)} matching tables under {heading}"
    header = _cells(blocks[0][0])
    rows = []
    for line in blocks[0][2:]:
        cells = _cells(line)
        assert len(cells) == len(header), f"ragged row under {heading}: {line}"
        rows.append(dict(zip(header, cells)))
    return rows


def header_after(text: str, heading: str) -> list[str]:
    rows = table_after(text, heading)
    return list(rows[0].keys())


def profiles(text: str) -> dict[str, list[dict]]:
    """Each `### 10.n DEP-xxx: name` table, keyed by deployment ID."""
    found = {}
    for match in re.finditer(r"^### 10\.\d+ (DEP-\d{3})\b.*$", text, re.M):
        found[match.group(1)] = table_after(text, match.group(0))
    return found


def level(value: str) -> int:
    """Highest A-level named in a cell: 'A0–A2' is 2, 'A5' is 5."""
    levels = [int(n) for n in re.findall(r"\bA([0-5])\b", value)]
    assert levels, f"no action level in {value!r}"
    return max(levels)


def empty(value: str | None) -> bool:
    return value is None or value.strip().lower() in EMPTY or value.strip().startswith("[")


def doc_type_codes() -> set[str]:
    return set(re.findall(r"^\s*'([A-Z0-9-]+)':\s*\{", read(DOC_TYPES), re.M))


def reference_triggers() -> list[str]:
    ref = read(REFERENCE)
    part = ref.split("### Lifecycle Assurance", 1)[1].split("\n### ", 1)[0]
    return re.findall(r"^\d\. (.+)$", part, re.M)


# ---------------------------------------------------------------- rule checks
# Each returns a list of violations, so a negative copy can show that it fails.


def check_owners(owners, approvals, register):
    """Every approved agent has an owner who is a person in a role, not an agent's ID or register name."""
    named = {r["Agent ID"]: r["Accountable Owner (role and name)"] for r in owners}
    agent_names = {r["Name"].lower() for r in register}
    errors = []
    for agent in {r["Agent ID"] for r in approvals}:
        owner = named.get(agent)
        parts = {p.strip().lower() for p in re.split(r"[,;]", owner or "")}
        if empty(owner) or re.search(r"\bAGT-(PROV-)?\d{3}\b", owner) or parts & agent_names:
            errors.append(f"{agent} has no accountable human owner")
    return errors


def ceilings(approvals):
    """Each agent's highest approved maximum level across its use cases."""
    ceiling = {}
    for r in approvals:
        ceiling[r["Agent ID"]] = max(ceiling.get(r["Agent ID"], 0), level(r["Approved Max Level"]))
    return ceiling


def check_agent_levels(approvals, actions, matrix, decisions):
    """An agent's own levels (AAGR actions, its delegation, AASE decisions) never exceed its approved maximum.

    The tool permission matrix isn't an input: it holds one contract maximum per
    tool, with no agent, and that maximum may sit above an agent's approval.
    """
    ceiling = ceilings(approvals)
    errors = []
    for a in actions:
        if level(a["Level"]) > ceiling.get(a["Agent ID"], -1):
            errors.append(f"{a['Agent ID']} {a['Tool ID']} {a['Action']}: AAGR level above the approved maximum")
    for m in matrix:
        if level(m["Max Level"]) > ceiling.get(m["Agent ID"], -1):
            errors.append(f"{m['Agent ID']}: delegation Max Level above the approved maximum")
    for d in decisions:
        if level(d["Effective Limit"]) > ceiling.get(d["Agent"], -1):
            errors.append(f"{d['Decision ID']}: AASE effective limit above {d['Agent']}'s approved maximum")
    return errors


def check_action_authority(approvals):
    errors = []
    for r in approvals:
        lvl = level(r["Approved Max Level"])
        where = f"{r['Agent ID']} / {r['Use Case']}"
        if lvl >= 4 and empty(r["Accountable Role (A4–A5)"]):
            errors.append(f"{where}: A{lvl} with no accountable role")
        if lvl >= 3 and empty(r["Escalation Threshold"]):
            errors.append(f"{where}: A{lvl} with no escalation threshold")
        if empty(r["Prohibited Action Classes"]):
            errors.append(f"{where}: no prohibited action classes")
        if empty(r["Approved By"]):
            errors.append(f"{where}: no approver")
    return errors


def check_grants(grants, approvals):
    """No grantor may grant an agent more than its approved maximum level."""
    ceiling = ceilings(approvals)
    errors = []
    for g in grants:
        if level(g["Levels It May Grant"]) > ceiling.get(g["Agent ID"], -1):
            errors.append(f"{g['Grantor Role']} may grant {g['Agent ID']} above its approved maximum")
        if g["Sub-agent Delegation"] not in {"Attenuation only", "None"}:
            errors.append(f"{g['Agent ID']}: sub-agent delegation must be attenuation only or none")
    return errors


def check_purpose_governance(rows):
    errors = []
    for r in rows:
        trigger = r["DPIA Review Triggered By"].lower()
        if not all(word in trigger for word in ("purpose", "data", "tooling")):
            errors.append(f"{r['Agent ID']}: DPIA review not triggered by purpose, data and tooling")
        if empty(r["Who Approves a New Purpose"]):
            errors.append(f"{r['Agent ID']}: nobody approves a new purpose")
    return errors


def check_baseline(baseline, deployments):
    errors = []
    for dep in deployments:
        have = {r["Element"]: r["Version or Versioned Source"] for r in baseline if r["Deployment"] == dep}
        for element in BASELINE_ELEMENTS:
            value = have.get(element)
            if empty(value):
                errors.append(f"{dep}: {element} missing")
            elif re.search(r"\b(latest|current)\b", value, re.I) or not re.search(r"\d", value):
                errors.append(f"{dep}: {element} is not a version or a versioned source")
    return errors


def check_status(status, evaluations):
    passed = {r["Deployment"]: r["Last Passed"] for r in evaluations}
    errors = []
    for r in status:
        if r["Assurance Status"] not in {"Assured", "Reassessment due", "Suspended"}:
            errors.append(f"{r['Deployment']}: unknown status {r['Assurance Status']!r}")
        if r["Assurance Status"] == "Assured":
            if r["Approved Configuration ID"] != r["Deployed Configuration ID"]:
                errors.append(f"{r['Deployment']}: Assured but deployed configuration differs from approved")
            if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", passed.get(r["Deployment"], "")):
                errors.append(f"{r['Deployment']}: Assured with no evaluation pass date")
    return errors


def check_triggers(triggers, gates):
    gate_ids = {g["Gate"] for g in gates}
    names = [t["Trigger"] for t in triggers]
    errors = []
    if names != reference_triggers():
        errors.append("triggers differ from the reference's nine reassessment triggers")
    for t in triggers:
        for column in ("What Is Detected", "Detected By", "What Happens"):
            if empty(t[column]):
                errors.append(f"trigger {t['#']}: {column} empty")
        if t["Gate"] not in gate_ids:
            errors.append(f"trigger {t['#']}: no gate")
    return errors


def high_risk_gates(gates):
    return {g["Gate"] for g in gates if g["Applies To"].startswith("High-risk")}


def check_gates(gates):
    errors = [f"{g['Gate']}: no approver" for g in gates if empty(g["Approver (role)"])]
    if not high_risk_gates(gates):
        errors.append("no documented gate for high-risk changes")
    return errors


def check_changes(changes, triggers, gates, status, approvals):
    trigger_gate = {t["#"]: t["Gate"] for t in triggers}
    high = high_risk_gates(gates)
    state = {r["Deployment"]: r["Assurance Status"] for r in status}
    ceiling = {}
    for r in approvals:
        ceiling[r["Deployment"]] = max(ceiling.get(r["Deployment"], 0), level(r["Approved Max Level"]))
    errors = []
    for c in changes:
        fired = [n.strip() for n in c["Triggers"].split(",") if n.strip()]
        if not fired or any(n not in trigger_gate for n in fired):
            errors.append(f"{c['Change ID']}: triggers must be numbers 1 to 9")
            continue
        if any(trigger_gate[n] in high for n in fired) and c["Gate"] not in high:
            errors.append(f"{c['Change ID']}: high-risk trigger fired but gate {c['Gate']} is not a high-risk gate")
        new_levels = [int(n) for n in re.findall(r"\bA([0-5])\b", c["From → To"])]
        if new_levels and max(new_levels) > ceiling.get(c["Deployment"], 5) and "3" not in fired:
            errors.append(f"{c['Change ID']}: raises the action level without trigger 3")
        if c["Gate Outcome"] != "Passed" and state.get(c["Deployment"]) == "Assured":
            errors.append(f"{c['Change ID']}: gate not passed but {c['Deployment']} is Assured")
        if empty(c["Follow-up (RISK / ADR / DPIA)"]):
            errors.append(f"{c['Change ID']}: no RISK, ADR or DPIA follow-up")
    return errors


def check_incident_feed(feed, status, changes):
    """Each AASE feed row (trigger 9) reopens its named deployment and has its own change record."""
    state = {r["Deployment"]: r["Assurance Status"] for r in status}
    errors = []
    for row in feed:
        incident, dep = row["Incident or Near Miss"], row["Deployment (DEP-xxx)"]
        if dep not in state:
            errors.append(f"{incident}: {dep} is not a deployment in section 9.1")
            continue
        record = [
            c for c in changes
            if c["Deployment"] == dep and incident in c["Element Changed"]
            and "9" in [n.strip() for n in c["Triggers"].split(",")]
        ]
        if not record:
            errors.append(f"{incident}: {dep} has no 9.6 change record with trigger 9")
        if state[dep] not in {"Reassessment due", "Suspended"} and not any(c["Gate Outcome"] == "Passed" for c in record):
            errors.append(f"{incident}: {dep} is {state[dep]} with the incident's gate not passed")
    return errors


DISCOVERY_STATUS = re.compile(r"Open, due \d{4}-\d{2}-\d{2}|Closed: .+")


def check_discovery_findings(rows, aagi_findings):
    """Every AAGI finding raised to AAOV is in section 2.4 under its ID, with an action and a status."""
    raised = {f["Finding ID"]: f for f in aagi_findings if "AAOV" in [d.strip() for d in f["Raised To"].split(",")]}
    mine = {r["Finding"]: r for r in rows}
    errors = []
    for fid, f in raised.items():
        row = mine.get(fid)
        if row is None:
            errors.append(f"{fid}: raised to AAOV but not in section 2.4")
            continue
        if row["Agent ID"] != f["Agent ID"] or row["Type"] != f["Type"]:
            errors.append(f"{fid}: agent or type differs from AAGI")
        if empty(row["Governance Action or Closure"]):
            errors.append(f"{fid}: no governance action")
        if not DISCOVERY_STATUS.fullmatch(row["Status"]):
            errors.append(f"{fid}: status {row['Status']!r} is neither Open with a due date nor Closed with evidence")
    for fid in mine.keys() - raised.keys():
        errors.append(f"{fid}: in section 2.4 but AAGI doesn't raise it to AAOV")
    return errors


def check_rollback(rollback, status):
    approved = {r["Deployment"]: r["Approved Configuration ID"] for r in status}
    have = {r["Deployment"]: r for r in rollback}
    errors = []
    for dep, config in approved.items():
        r = have.get(dep)
        if r is None or empty(r["Rollback Criteria"]) or empty(r["Rollback Method"]):
            errors.append(f"{dep}: no rollback criteria or method")
        elif r["Last Known Good Configuration"] != config:
            errors.append(f"{dep}: last known good is not the approved configuration")
    return errors


def check_profile(dep, rows):
    by_field = {r["Field"]: r for r in rows}
    errors = [f"{dep}: field {f!r} missing" for f in PROFILE_FIELDS if f not in by_field]
    for r in rows:
        if r["Field"] == "Linked artefacts":
            continue
        if empty(r["Declared"]):
            errors.append(f"{dep}: {r['Field']} has no declared value")
        if r["Declared"] == r["Evidence"]:
            errors.append(f"{dep}: {r['Field']} copies the declaration into Evidence")
        if r["Status"] not in {"Confirmed", "Contradicted", "Not yet evidenced"}:
            errors.append(f"{dep}: {r['Field']} has status {r['Status']!r}")
    return errors


def check_crosswalk_coverage(rows, deployments, codes):
    errors = []
    for dep in deployments:
        mine = {r["Regime or Framework"]: r for r in rows if r["Deployment"] == dep}
        for regime, code in CROSSWALK_REGIMES.items():
            r = mine.get(regime)
            if r is None:
                errors.append(f"{dep}: no {regime} row")
            elif r["ArcKit Artefact"].split()[0] != code or code not in codes:
                errors.append(f"{dep}: {regime} not linked to {code}")
    return errors


def check_provenance(rows):
    errors = []
    for r in rows:
        where = f"{r['Deployment']} / {r['Regime or Framework']}"
        label = r["Provenance"]
        text = f"{r['Regime or Framework']} {r['Obligation or Finding']} {r['Source']}"
        if label not in PROVENANCE:
            errors.append(f"{where}: provenance {label!r} is not one of the four labels")
            continue
        if label == "Enacted":
            if not re.search(r"\b\d{4}\b", r["Applies From"]):
                errors.append(f"{where}: Enacted with no date it applies from")
            if PROPOSAL_MARKERS.search(text):
                errors.append(f"{where}: a proposal labelled Enacted")
        if label in {"Proposal", "Commentary"} and OBLIGATION_WORDS.search(r["Obligation or Finding"]):
            errors.append(f"{where}: {label} stated as an obligation")
    return errors


# ---------------------------------------------------------------- fixtures


@pytest.fixture(scope="module")
def scenario():
    text = read(SCENARIO)
    return {
        "owners": table_after(text, "### 2.1 Accountable Owners"),
        "grants": table_after(text, "### 2.2 Delegation Grant Authority"),
        "purpose": table_after(text, "### 2.3 Purpose Governance"),
        "discovery": table_after(text, "### 2.4 Discovery Findings"),
        "aagi_findings": table_after(read(AAGI_REGISTER), "### 7.3 Discovery Findings and Governance Gaps"),
        "feed": table_after(read(AASE_INPUTS), "### 10.5 Reassessment Feed"),
        "approvals": table_after(text, "## 3. Action Authority Approval"),
        "status": table_after(text, "### 9.1 Deployment Assurance Status"),
        "baseline": table_after(text, "### 9.2 Assurance Baseline"),
        "evaluation": table_after(text, "### 9.3 Evaluation and Monitoring"),
        "triggers": table_after(text, "### 9.4 Reassessment Triggers"),
        "gates": table_after(text, "### 9.5 Approval and Deployment Gates"),
        "changes": table_after(text, "### 9.6 Change Record"),
        "rollback": table_after(text, "### 9.7 Rollback"),
        "profiles": profiles(text),
        "crosswalk": table_after(text, "## 11. Regulatory Crosswalk"),
        "register": table_after(read(AAGI_REGISTER), "## 1. Agent Register"),
        "actions": table_after(read(AAGR_INPUTS), "### 3.1 Action Authority"),
        "matrix": table_after(read(AAGR_INPUTS), "### 2.1 Identity and Delegation Matrix"),
        "tools": table_after(read(AASE_INPUTS), "## 3. Tool Permission Matrix"),
        "decisions": table_after(read(AASE_INPUTS), "### 4.4 Decision Record"),
    }


def deployments(s):
    return [r["Deployment"] for r in s["status"]]


# ---------------------------------------------------------------- 1. template and command


def test_template_sections_are_numbered_in_order():
    numbers = [int(n) for n in re.findall(r"^## (\d+)\. ", read(TEMPLATE), re.M)]
    assert numbers == list(range(1, 14))


@pytest.mark.parametrize(
    "heading",
    [
        "## 2. Delegation Authority",
        "### 2.1 Accountable Owners",
        "### 2.2 Delegation Grant Authority",
        "### 2.3 Purpose Governance",
        "### 2.4 Discovery Findings",
        "## 3. Action Authority Approval",
        "## 9. Lifecycle Assurance",
        "### 9.1 Deployment Assurance Status",
        "### 9.2 Assurance Baseline",
        "### 9.3 Evaluation and Monitoring",
        "### 9.4 Reassessment Triggers",
        "### 9.5 Approval and Deployment Gates",
        "### 9.6 Change Record",
        "### 9.7 Rollback",
        "### 9.8 Assurance Inputs and Outputs",
        "## 10. Deployment Regulatory Profile",
        "## 11. Regulatory Crosswalk",
        "## 12. Compliance Mapping",
    ],
)
def test_template_has_heading(heading):
    assert re.search(rf"^{re.escape(heading)}$", read(TEMPLATE), re.M)


@pytest.mark.parametrize(
    "heading, columns",
    [
        ("### 2.1 Accountable Owners", ["Agent ID", "Accountable Owner (role and name)"]),
        ("### 2.2 Delegation Grant Authority", ["Grantor Role", "Levels It May Grant", "Delegation Scope", "Sub-agent Delegation"]),
        ("### 2.3 Purpose Governance", ["Who Approves a New Purpose", "DPIA Review Triggered By"]),
        ("### 2.4 Discovery Findings", ["Finding", "Agent ID", "Type", "Governance Action or Closure", "Status"]),
        ("## 3. Action Authority Approval", ["Use Case", "Approved Max Level", "Escalation Threshold", "Accountable Role (A4–A5)", "Prohibited Action Classes"]),
        ("### 9.1 Deployment Assurance Status", ["Approved Configuration ID", "Deployed Configuration ID", "Assurance Status"]),
        ("### 9.3 Evaluation and Monitoring", ["Evaluation Suite", "Last Passed", "Monitoring Requirement"]),
        ("### 9.4 Reassessment Triggers", ["Trigger", "What Is Detected", "Detected By", "What Happens", "Gate"]),
        ("### 9.5 Approval and Deployment Gates", ["Gate", "Evidence Required", "Approver (role)"]),
        ("### 9.6 Change Record", ["Element Changed", "Triggers", "Gate", "Gate Outcome", "Follow-up (RISK / ADR / DPIA)"]),
        ("### 9.7 Rollback", ["Rollback Criteria", "Rollback Method", "Last Known Good Configuration"]),
        ("## 11. Regulatory Crosswalk", ["Deployment", "ArcKit Artefact", "Provenance", "Applies From"]),
        ("## 12. Compliance Mapping", ["Framework", "Evidence", "Provenance"]),
    ],
)
def test_template_table_columns(heading, columns):
    header = header_after(read(TEMPLATE), heading)
    for column in columns:
        assert column in header, f"{heading} lacks column {column!r}"


def test_template_baseline_lists_every_reference_element():
    ref_part = read(REFERENCE).split("### Lifecycle Assurance", 1)[1].lower()
    elements = [r["Element"] for r in table_after(read(TEMPLATE), "### 9.2 Assurance Baseline")]
    assert elements == BASELINE_ELEMENTS
    for element in BASELINE_ELEMENTS:
        assert element.lower() in ref_part, f"{element} not in the reference baseline"


def test_template_matches_trigger_9_by_deployment_and_records_discovery_findings():
    text = read(TEMPLATE)
    trigger = next(r for r in table_after(text, "### 9.4 Reassessment Triggers") if r["#"] == "9")
    assert "AASE section 10.5 `Reassessment Feed`, which names the deployment" in trigger["What Is Detected"]
    assert "9.1 status set to Reassessment due, or Suspended; a 9.6 Change Record row" in trigger["What Happens"]
    assert "Trigger 9 is matched by deployment" in text
    findings = table_after(text, "### 2.4 Discovery Findings")
    assert findings[0]["Finding"] == "[DISC-xxx]"
    assert "AAGI's `Discovery and Reconciliation` section raises to AAOV" in text


def test_template_lists_the_nine_reference_triggers():
    triggers = table_after(read(TEMPLATE), "### 9.4 Reassessment Triggers")
    assert len(reference_triggers()) == 9
    assert [t["Trigger"] for t in triggers] == reference_triggers()


def test_template_profile_has_every_field_and_keeps_declared_apart():
    rows = profiles(read(TEMPLATE))["DEP-001"]
    assert [r["Field"] for r in rows] == PROFILE_FIELDS
    assert {"Declared", "Evidence", "Status"} <= set(rows[0])


def test_template_crosswalk_links_the_six_regimes_by_registered_code():
    rows = table_after(read(TEMPLATE), "## 11. Regulatory Crosswalk")
    codes = doc_type_codes()
    found = {r["Regime or Framework"]: r["ArcKit Artefact"].split()[0] for r in rows}
    assert found == CROSSWALK_REGIMES
    assert set(CROSSWALK_REGIMES.values()) <= codes


def test_template_assurance_integration_table():
    rows = {r["Artefact"]: r["Direction"] for r in table_after(read(TEMPLATE), "### 9.8 Assurance Inputs and Outputs")}
    assert rows["AAGR"] == "In" and rows["AASE"] == "In"
    assert rows["RISK"] == "Out" and rows["ADR"] == "Out"
    assert rows["AIPB, ATRS, regulatory overlays"] == "Out"


def test_template_points_to_aagr_sections_instead_of_copying_them():
    text = read(TEMPLATE)
    assert "`Identity and Delegation Matrix`" in text
    assert "`Personal Data and Purpose`" in text


def test_command_reads_the_shared_reference_section():
    text = read(COMMAND)
    assert "${CLAUDE_PLUGIN_ROOT}/references/agent-architecture-reference.md" in text
    assert "**Authority and Assurance Model**" in text


@pytest.mark.parametrize(
    "needle",
    [
        "### H. Delegation Authority (template section 2)",
        "### I. Action Authority Approval (template section 3)",
        "### J. Lifecycle Assurance (template section 9)",
        "### K. Deployment Regulatory Profile (template section 10)",
        "### L. Regulatory Crosswalk (template section 11)",
        "A4 and A5 rows name an accountable role",
        "Status is Assured only when the two match",
        "all nine reassessment triggers, each testable",
        "goes through a documented gate with a named approver before deployment",
        "Material changes in residual risk go to RISK; significant architecture or control changes get an ADR",
        "a change of purpose, data or tooling triggers a DPIA review",
        "point to its `Personal Data and Purpose` section",
        "never per model or platform",
        "Keep the **Declared** column",
        "Enacted (with the date it applies from), Official guidance, Proposal or Commentary",
        "never label a consultation, draft or bill as Enacted",
        "Never state that a standard delivers compliance with a whole regime",
        "`Discovery and Reconciliation`",
        "`Identity and Delegation Matrix`",
        "The approved maximum is the ceiling for the agent's own levels",
        "A tool's contract maximum (AASE's tool permission matrix gives one level per tool, with no agent) may legitimately sit above it",
        "A tool's contract maximum above the approved maximum is not a gap",
        "Trigger 9 reads AASE's `Reassessment Feed` (section 10.5, the last part of `Agentic Incident Response`), and each row there names one deployment by its `DEP-xxx` ID",
        "set that deployment's 9.1 status to Reassessment due, or Suspended when containment needs it, and add a 9.6 Change Record row for that deployment",
        "A feed row that says \"AAOV not yet produced\" names the deployment as the project calls it",
        "A project can hold several AASEs, one per scope, in `agent-security/`: read the latest version of each",
        "Every one of them goes in section 2.4 under its `DISC-xxx` ID, whatever its type",
        "`Unapproved model or provider`: an approval decision",
        "Any other type AAGI raises to AAOV: the decision governance owns for it",
        "On a first build there is no AASE yet",
        "read the findings by their `DISC-xxx` IDs and take each one whose Raised To names AAOV",
        "A discovery status on its own isn't a gap",
        "the provider of any general-purpose AI model it is built on (recorded apart from the AI system's provider)",
    ],
)
def test_command_carries_instruction(needle):
    assert needle in read(COMMAND)


def test_command_reads_the_crosswalk_artefacts():
    text = read(COMMAND)
    for code in ("AASE", "RISK", "AIPB", "ATRS", "DPIA", "TCOP", "SECD", "AIACT", "ADR"):
        assert f"**{code}**" in text, code


def test_checklist_aaov_section_holds_the_new_checks():
    section = read(CHECKLIST).split("### AAOV -- AI Agent Governance", 1)[1].split("\n### ", 1)[0]
    for needle in (
        "Delegation Authority",
        "Action Authority Approval",
        "A4 or A5",
        "Lifecycle Assurance",
        "nine reassessment triggers",
        "Deployment Regulatory Profile",
        "Regulatory Crosswalk",
        "provenance label",
        "raised to AAOV is in Discovery Findings under its own ID",
        "sets its named deployment to Reassessment due or Suspended and has its own Change Record row with trigger 9",
    ):
        assert needle in section, needle


def test_guide_separates_design_time_from_operational_assurance():
    text = read(GUIDE)
    assert "## Design-Time Assessment and Operational Assurance" in text
    assert "continuous operational assurance" in text
    assert "## Regulatory Profile and Crosswalk" in text


@pytest.mark.parametrize(
    "path",
    [
        "plugins/arckit-claude/commands/atrs.md",
        "plugins/arckit-claude/commands/ai-playbook.md",
        "plugins/arckit-eu/commands/eu-ai-act.md",
    ],
)
def test_core_readers_take_evidence_from_the_regulatory_profile(path):
    text = read(REPO / path)
    assert "**AAOV** (Agent Governance Framework" in text
    assert "only when the" in text
    assert "`Deployment Regulatory Profile`" in text
    assert "never cite a declaration as evidence" in text


def test_recipe_builds_ai_playbook_before_governance_and_security_after():
    targets = {t["id"]: t for t in yaml.safe_load(read(RECIPE))["targets"]}
    # The crosswalk links AIPB by document ID, so AIPB is built first.
    assert targets["AIPB"]["deps"] == ["REQ", "STKE", "PRIN"]
    assert "AIPB" in targets["AAOV"]["deps"] and "RISK" in targets["AAOV"]["deps"]
    # Security reads governance, so trigger 9 has no AASE evidence on a first build.
    assert "AAOV" in targets["AASE"]["deps"] and "AASE" not in targets["AAOV"]["deps"]
    assert "AI\n  Playbook assessment runs before governance" in read(RECIPE)
    assert "re-run this command after agent security" in read(GUIDE)
    ai_playbook = read(REPO / "plugins/arckit-claude/commands/ai-playbook.md")
    assert "only when the system is an AI agent and an AAOV exists" in ai_playbook


# ---------------------------------------------------------------- 2. the fixture obeys the rules


def test_scenario_records_the_model_provider_apart_from_the_system_provider(scenario):
    for dep, rows in scenario["profiles"].items():
        fields = {r["Field"]: r["Declared"] for r in rows}
        roles = fields["Provider / deployer (EU AI Act terms) / organisation that runs it day to day"]
        assert roles.startswith("AI system provider: the department")
        assert "operator" not in roles.lower()
        assert fields["General-purpose AI model provider"].startswith("Provider A")


def _heading_pattern(heading: str) -> str:
    """A template heading as a regex: a [placeholder] matches any text; the DEP profile heading repeats per deployment."""
    pattern = "".join(".+" if part.startswith("[") else re.escape(part) for part in re.split(r"(\[[^\]]+\])", heading))
    return pattern.replace(re.escape("10.1 DEP-001"), r"10\.\d+ DEP-\d{3}")


def _template_for(fixture: Path) -> Path:
    prefix = fixture.name.split("-")[0]
    name = {"aagr": "agent-design", "aase": "agent-security", "aagi": "agent-inventory"}.get(prefix, "agent-governance")
    return TEMPLATES / f"{name}-template.md"


@pytest.mark.parametrize("fixture", sorted(FIXTURES.glob("*.md")), ids=lambda p: p.name)
def test_fixture_headings_appear_in_the_template(fixture):
    template = read(_template_for(fixture))
    patterns = [_heading_pattern(h) for h in re.findall(r"^#{2,6} .+$", template, re.M)]
    for heading in re.findall(r"^#{2,6} .+$", read(fixture), re.M):
        assert any(re.fullmatch(p, heading) for p in patterns), f"{heading!r} is not in {_template_for(fixture).name}"


def test_scenario_has_two_deployments_of_one_platform_classified_differently(scenario):
    profs = scenario["profiles"]
    assert set(profs) == {"DEP-001", "DEP-002"}
    field = lambda dep, name: next(r for r in profs[dep] if r["Field"] == name)["Declared"]
    platforms = {field(d, "Agent platform and agent").split(",")[0] for d in profs}
    assert len(platforms) == 1, "both deployments should run on the same platform"
    assert field("DEP-001", "Classification") != field("DEP-002", "Classification")
    atrs = {r["Deployment"]: r["Applies?"] for r in scenario["crosswalk"] if r["Regime or Framework"] == "ATRS"}
    assert atrs == {"DEP-001": "No", "DEP-002": "Yes"}


def test_scenario_owners_and_action_authority(scenario):
    assert check_owners(scenario["owners"], scenario["approvals"], scenario["register"]) == []
    # "Head of Agentic Services" is a person's role, not an agent.
    assert any("Agentic" in r["Accountable Owner (role and name)"] for r in scenario["owners"])
    assert check_action_authority(scenario["approvals"]) == []
    assert check_grants(scenario["grants"], scenario["approvals"]) == []
    assert check_purpose_governance(scenario["purpose"]) == []


def test_scenario_agent_levels_stay_within_approval(scenario):
    s = scenario
    assert check_agent_levels(s["approvals"], s["actions"], s["matrix"], s["decisions"]) == []
    # A tool's contract maximum above the agent's approval is legitimate, not a gap.
    ceiling = ceilings(s["approvals"])
    t003 = next(r for r in s["tools"] if r["Tool"] == "T-003")
    assert level(t003["Authority Level"]) > ceiling["AGT-001"]


def test_agent_levels_above_approval_fail(scenario):
    s = scenario
    i = next(i for i, a in enumerate(s["actions"]) if a["Tool ID"] == "T-003")
    assert check_agent_levels(s["approvals"], _mutate(s["actions"], i, Level="A4"), s["matrix"], s["decisions"]) == [
        "AGT-001 T-003 Raise eligibility recommendation: AAGR level above the approved maximum"
    ]
    j = next(j for j, m in enumerate(s["matrix"]) if m["Agent ID"] == "AGT-003")
    assert check_agent_levels(s["approvals"], s["actions"], _mutate(s["matrix"], j, **{"Max Level": "A2"}), s["decisions"]) == [
        "AGT-003: delegation Max Level above the approved maximum"
    ]
    assert check_agent_levels(s["approvals"], s["actions"], s["matrix"], _mutate(s["decisions"], 0, **{"Effective Limit": "A4"})) == [
        "PD-301: AASE effective limit above AGT-001's approved maximum"
    ]


def test_scenario_lifecycle_assurance(scenario):
    s = scenario
    assert check_baseline(s["baseline"], deployments(s)) == []
    assert check_status(s["status"], s["evaluation"]) == []
    assert check_gates(s["gates"]) == []
    assert check_triggers(s["triggers"], s["gates"]) == []
    assert check_rollback(s["rollback"], s["status"]) == []


def test_scenario_configuration_change_triggers_reassessment_and_a_gate(scenario):
    s = scenario
    change = next(c for c in s["changes"] if c["Change ID"] == "CHG-001")
    assert {"1", "3"} <= {n.strip() for n in change["Triggers"].split(",")}
    assert change["Gate"] in high_risk_gates(s["gates"])
    state = {r["Deployment"]: r["Assurance Status"] for r in s["status"]}
    assert state[change["Deployment"]] in {"Reassessment due", "Suspended"}
    assert check_changes(s["changes"], s["triggers"], s["gates"], s["status"], s["approvals"]) == []


def test_scenario_incident_in_the_aase_feed_reopens_its_deployment(scenario):
    s = scenario
    assert [r["Deployment (DEP-xxx)"] for r in s["feed"]] == ["DEP-002"]
    assert check_incident_feed(s["feed"], s["status"], s["changes"]) == []
    record = next(c for c in s["changes"] if "INC-007" in c["Element Changed"])
    assert record["Triggers"] == "9" and record["Deployment"] == "DEP-002"


def test_incident_with_no_change_record_or_an_assured_deployment_fails(scenario):
    s = scenario
    no_record = [c for c in s["changes"] if "INC-007" not in c["Element Changed"]]
    assert check_incident_feed(s["feed"], s["status"], no_record) == ["INC-007: DEP-002 has no 9.6 change record with trigger 9"]
    i = next(i for i, r in enumerate(s["status"]) if r["Deployment"] == "DEP-002")
    assured = _mutate(s["status"], i, **{"Assurance Status": "Assured"})
    assert check_incident_feed(s["feed"], assured, s["changes"]) == ["INC-007: DEP-002 is Assured with the incident's gate not passed"]
    wrong_dep = [dict(r, **{"Deployment (DEP-xxx)": "DEP-009"}) for r in s["feed"]]
    assert check_incident_feed(wrong_dep, s["status"], s["changes"]) == ["INC-007: DEP-009 is not a deployment in section 9.1"]


def test_scenario_records_every_discovery_finding_raised_to_aaov(scenario):
    s = scenario
    assert check_discovery_findings(s["discovery"], s["aagi_findings"]) == []
    # A finding raised to AASE only (DISC-003) isn't governance's to record.
    assert "DISC-003" not in {r["Finding"] for r in s["discovery"]}
    # The unapproved provider, not a governance gap, is still recorded and acted on.
    assert any(r["Type"] == "Unapproved model or provider" for r in s["discovery"])


def test_discovery_finding_left_out_or_with_no_action_fails(scenario):
    s = scenario
    missing = [r for r in s["discovery"] if r["Finding"] != "DISC-002"]
    assert check_discovery_findings(missing, s["aagi_findings"]) == ["DISC-002: raised to AAOV but not in section 2.4"]
    no_action = _mutate(s["discovery"], 0, **{"Governance Action or Closure": "", "Status": "Pending"})
    assert check_discovery_findings(no_action, s["aagi_findings"]) == [
        "DISC-001: no governance action",
        "DISC-001: status 'Pending' is neither Open with a due date nor Closed with evidence",
    ]
    extra = s["discovery"] + [{"Finding": "DISC-003", "Agent ID": "AGT-003", "Type": "Excessive permissions",
                               "Governance Action or Closure": "Narrow the role", "Status": "Open, due 2026-12-31"}]
    assert check_discovery_findings(extra, s["aagi_findings"]) == ["DISC-003: in section 2.4 but AAGI doesn't raise it to AAOV"]


def test_scenario_regulatory_profile_and_crosswalk(scenario):
    for dep, rows in scenario["profiles"].items():
        assert check_profile(dep, rows) == []
    assert check_crosswalk_coverage(scenario["crosswalk"], deployments(scenario), doc_type_codes()) == []
    assert check_provenance(scenario["crosswalk"]) == []
    labels = {r["Provenance"] for r in scenario["crosswalk"]}
    assert {"Enacted", "Official guidance", "Proposal", "Commentary"} <= labels


# ---------------------------------------------------------------- negative copies


def test_negative_a5_with_no_accountable_role_fails():
    rows = table_after(read(FIXTURES / "negative-a5-no-accountable-role.md"), "## 3. Action Authority Approval")
    errors = check_action_authority(rows)
    assert any("A5 with no accountable role" in e for e in errors), errors


def test_negative_trigger_with_no_gate_fails():
    text = read(FIXTURES / "negative-trigger-no-gate.md")
    errors = check_triggers(table_after(text, "### 9.4 Reassessment Triggers"), table_after(text, "### 9.5 Approval and Deployment Gates"))
    assert errors == ["trigger 3: no gate"]


def test_negative_proposal_labelled_enacted_fails():
    rows = table_after(read(FIXTURES / "negative-proposal-enacted.md"), "## 11. Regulatory Crosswalk")
    errors = check_provenance(rows)
    assert errors == ["DEP-002 / Departmental AI assurance policy: a proposal labelled Enacted"]


def _mutate(rows, index, **changes):
    rows = copy.deepcopy(rows)
    rows[index].update(changes)
    return rows


def test_bad_copies_of_scenario_rows_fail(scenario):
    s = scenario
    # A grantor may not give an agent more than its approved maximum.
    assert check_grants(_mutate(s["grants"], 2, **{"Levels It May Grant": "A0–A3"}), s["approvals"])
    # Assured while running a configuration that wasn't approved.
    assert check_status(_mutate(s["status"], 0, **{"Deployed Configuration ID": "casework-assist-draft@2026.12.1"}), s["evaluation"])
    # "latest" is not a version.
    assert check_baseline(_mutate(s["baseline"], 0, **{"Version or Versioned Source": "Provider A, latest"}), deployments(s))
    # A high-risk change pushed through the low-risk gate.
    assert check_changes(_mutate(s["changes"], 0, Gate="G-1"), s["triggers"], s["gates"], s["status"], s["approvals"])
    # A change that raises the level to A4 without firing trigger 3.
    assert check_changes(_mutate(s["changes"], 0, Triggers="1, 2"), s["triggers"], s["gates"], s["status"], s["approvals"])
    # The change is still pending but the deployment claims Assured.
    assert check_changes(s["changes"], s["triggers"], s["gates"], _mutate(s["status"], 1, **{"Assurance Status": "Assured"}), s["approvals"])
    # An agent named as its own owner, by ID or by its register name.
    assert check_owners(_mutate(s["owners"], 0, **{"Accountable Owner (role and name)": "AGT-001"}), s["approvals"], s["register"])
    assert check_owners(_mutate(s["owners"], 1, **{"Accountable Owner (role and name)": "Evidence Retriever"}), s["approvals"], s["register"]) == [
        "AGT-003 has no accountable human owner"
    ]
    # Evidence that only repeats the declaration.
    rows = s["profiles"]["DEP-002"]
    bad = _mutate(rows, 1, Evidence=rows[1]["Declared"])
    assert check_profile("DEP-002", bad)
    # Commentary written as an obligation, and an Enacted row with no date.
    cross = s["crosswalk"]
    commentary = next(i for i, r in enumerate(cross) if r["Provenance"] == "Commentary")
    assert check_provenance(_mutate(cross, commentary, **{"Obligation or Finding": "The deployer must register the system"}))
    enacted = next(i for i, r in enumerate(cross) if r["Provenance"] == "Enacted")
    assert check_provenance(_mutate(cross, enacted, **{"Applies From": "—"}))
    # A missing crosswalk row for one deployment.
    assert check_crosswalk_coverage([r for r in cross if not (r["Deployment"] == "DEP-001" and r["Regime or Framework"] == "ATRS")], deployments(s), doc_type_codes())
