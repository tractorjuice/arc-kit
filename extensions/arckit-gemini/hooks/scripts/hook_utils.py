#!/usr/bin/env python3
"""
ArcKit Hook Utilities -- Shared module for all Gemini CLI hooks.

Python equivalent of arckit-claude/hooks/hook-utils.mjs.
Provides common helpers for stdin parsing, repo discovery, doc-type
metadata, and JSON output formatting.
"""

import json
import os
import re
import sys

# ── Document Type Codes (mirrors arckit-claude/config/doc-types.mjs) ──
#
# Copied by hand from doc-types.mjs (Python can't import it). tests/plugin/
# test_gemini_doc_types.py fails CI when DOC_TYPES, MULTI_INSTANCE_TYPES or
# SUBDIR_MAP drift from it; validate-filename.py blocks any code missing here.

DOC_TYPES = {
    # Discovery
    "REQ":        {"name": "Requirements",                                                  "category": "Discovery"},
    "STKE":       {"name": "Stakeholder Analysis",                                          "category": "Discovery"},
    "RSCH":       {"name": "Research Findings",                                             "category": "Discovery"},
    "DSCT":       {"name": "Data Source Discovery",                                         "category": "Discovery"},
    "TNDR":       {"name": "Procurement Market Intelligence",                               "category": "Discovery"},
    "CMPT":       {"name": "Competitor Landscape",                                          "category": "Discovery"},
    # Planning
    "SOBC":       {"name": "Strategic Outline Business Case",                               "category": "Planning"},
    "PLAN":       {"name": "Project Plan",                                                  "category": "Planning"},
    "ROAD":       {"name": "Roadmap",                                                       "category": "Planning"},
    "STRAT":      {"name": "Architecture Strategy",                                         "category": "Planning"},
    "BKLG":       {"name": "Product Backlog",                                               "category": "Planning"},
    # Architecture
    "PRIN":       {"name": "Architecture Principles",                                       "category": "Architecture"},
    "HLDR":       {"name": "High-Level Design Review",                                      "category": "Architecture"},
    "DLDR":       {"name": "Detailed Design Review",                                        "category": "Architecture"},
    "DATA":       {"name": "Data Model",                                                    "category": "Architecture"},
    "WARD":       {"name": "Wardley Map",                                                   "category": "Architecture"},
    "WDOC":       {"name": "Wardley Doctrine Assessment",                                   "category": "Architecture"},
    "WGAM":       {"name": "Wardley Gameplay Analysis",                                     "category": "Architecture"},
    "WCLM":       {"name": "Wardley Climate Assessment",                                    "category": "Architecture"},
    "WVCH":       {"name": "Wardley Value Chain",                                           "category": "Architecture"},
    "DIAG":       {"name": "Architecture Diagrams",                                         "category": "Architecture"},
    "DFD":        {"name": "Data Flow Diagram",                                             "category": "Architecture"},
    "ADR":        {"name": "Architecture Decision Records",                                 "category": "Architecture"},
    "PLAT":       {"name": "Platform Design",                                               "category": "Architecture"},
    # TOGAF ADM overlay
    "ADMP":       {"name": "ADM Preliminary / Architecture Vision",                         "category": "Architecture"},
    "BPCM":       {"name": "Business Capability Map",                                       "category": "Architecture"},
    "APP":        {"name": "Application Inventory",                                         "category": "Architecture"},
    "APPR":       {"name": "Application Rationalisation",                                   "category": "Architecture"},
    "GAPA":       {"name": "TOGAF Gap Analysis",                                            "category": "Governance"},
    "TRANS":      {"name": "Transition Architecture",                                       "category": "Planning"},
    "BORD":       {"name": "Architecture Board Charter",                                    "category": "Governance"},
    "ACHG":       {"name": "Architecture Change Request",                                   "category": "Governance"},
    "REPO":       {"name": "Architecture Repository",                                       "category": "Architecture"},
    # AI Agent Architecture overlay
    "AAGI":       {"name": "Agent Inventory",                                               "category": "Architecture"},
    "AAGR":       {"name": "Agent Architecture Specification",                              "category": "Architecture"},
    "AAOV":       {"name": "Agent Governance Framework",                                    "category": "Governance"},
    "AAIN":       {"name": "Agent Integration Architecture",                                "category": "Architecture"},
    "AASE":       {"name": "Agent Security Architecture",                                   "category": "Governance"},
    "AAMT":       {"name": "Agent Maturity Assessment",                                     "category": "Governance"},
    # Open Agile Architecture overlay
    "OASTR":      {"name": "Agile Strategy",                                                "category": "Planning"},
    "OAPR":       {"name": "Product Architecture",                                          "category": "Architecture"},
    "OAAL":       {"name": "ADM Lite Sprint Mapping",                                       "category": "Architecture"},
    "OASEC":      {"name": "Agile Security",                                                "category": "Governance"},
    "OAGOV":      {"name": "Agile Governance",                                              "category": "Governance"},
    # arc42 overlay
    "ARC42":      {"name": "arc42 Architecture Description",                                "category": "Architecture"},
    "QUAL":       {"name": "Quality Scenarios",                                             "category": "Architecture"},
    "CONC":       {"name": "Crosscutting Concepts",                                         "category": "Architecture"},
    "DEBT":       {"name": "Technical Debt Register",                                       "category": "Architecture"},
    "SDDH":       {"name": "SDD Handover Pack",                                             "category": "Planning"},
    # Governance
    "RISK":       {"name": "Risk Register",                                                 "category": "Governance"},
    "TRAC":       {"name": "Traceability Matrix",                                           "category": "Governance"},
    "PRIN-COMP":  {"name": "Principles Compliance",                                         "category": "Governance"},
    "CONF":       {"name": "Conformance Assessment",                                        "category": "Governance"},
    "PRES":       {"name": "Presentation",                                                  "category": "Reporting"},
    "DECK":       {"name": "Executive Deck",                                                "category": "Reporting"},
    "ANAL":       {"name": "Analysis Report",                                               "category": "Governance"},
    "GAPS":       {"name": "Gap Analysis",                                                  "category": "Governance"},
    "CDAU":       {"name": "Codebase Audit",                                                "category": "Governance"},
    "GLOS":       {"name": "Glossary",                                                      "category": "Governance"},
    "FWRK":       {"name": "Framework Overview",                                            "category": "Governance"},
    # Compliance
    "TCOP":       {"name": "TCoP Assessment",                                               "category": "Compliance"},
    "SECD":       {"name": "Secure by Design",                                              "category": "Compliance"},
    "SECD-MOD":   {"name": "MOD Secure by Design",                                          "category": "Compliance"},
    "AIPB":       {"name": "AI Playbook Assessment",                                        "category": "Compliance"},
    "ATRS":       {"name": "ATRS Record",                                                   "category": "Compliance"},
    "DPIA":       {"name": "Data Protection Impact Assessment",                             "category": "Compliance"},
    "JSP936":     {"name": "JSP 936 Assessment",                                            "category": "Compliance"},
    "LEGACY":     {"name": "Legacy IT Assessment",                                         "category": "Compliance"},
    "SVCASS":     {"name": "Service Assessment",                                            "category": "Compliance"},
    # Operations
    "SNOW":       {"name": "ServiceNow Design",                                             "category": "Operations"},
    "DEVOPS":     {"name": "DevOps Strategy",                                               "category": "Operations"},
    "MLOPS":      {"name": "MLOps Strategy",                                                "category": "Operations"},
    "FINOPS":     {"name": "FinOps Strategy",                                               "category": "Operations"},
    "OPS":        {"name": "Operational Readiness",                                         "category": "Operations"},
    # Procurement
    "SOW":        {"name": "Statement of Work",                                             "category": "Procurement"},
    "EVAL":       {"name": "Evaluation Criteria",                                           "category": "Procurement"},
    "DOS":        {"name": "DOS Requirements",                                              "category": "Procurement"},
    "GCLD":       {"name": "G-Cloud Search",                                                "category": "Procurement"},
    "GCLC":       {"name": "G-Cloud Clarifications",                                        "category": "Procurement"},
    # G-Cloud supplier bid-authoring
    "SUPP":       {"name": "Supplier Profile",                                              "category": "Procurement"},
    "SVCD":       {"name": "Service Design",                                                "category": "Procurement"},
    "SDD":        {"name": "Service Definition Document",                                   "category": "Procurement"},
    "DECL":       {"name": "Supplier Declaration",                                          "category": "Procurement"},
    "PRIC":       {"name": "Pricing Document",                                              "category": "Procurement"},
    "SECA":       {"name": "Security Assertions",                                           "category": "Procurement"},
    "GCMP":       {"name": "G-Cloud Competitor Benchmark",                                  "category": "Procurement"},
    "GCRV":       {"name": "G-Cloud Submission Review",                                     "category": "Procurement"},
    "SOCV":       {"name": "Social Value Commitments",                                      "category": "Procurement"},
    "LOTQ":       {"name": "G-Cloud Lot Questions",                                         "category": "Procurement"},
    "RATE":       {"name": "G-Cloud Lot 3 Rate Card",                                       "category": "Procurement"},
    "DMC":        {"name": "Data Mesh Contract",                                            "category": "Procurement"},
    "VEND":       {"name": "Vendor Evaluation",                                             "category": "Procurement"},
    # Research
    "AWRS":       {"name": "AWS Research",                                                  "category": "Research"},
    "AZRS":       {"name": "Azure Research",                                                "category": "Research"},
    "GCRS":       {"name": "GCP Research",                                                  "category": "Research"},
    "GOVR":       {"name": "Government Reuse Assessment",                                   "category": "Research"},
    "GCSR":       {"name": "Government Code Search Report",                                 "category": "Research"},
    "GLND":       {"name": "Government Landscape Analysis",                                 "category": "Research"},
    "GRNT":       {"name": "Grants Research",                                               "category": "Research"},
    # Reporting
    "STORY":      {"name": "Project Story",                                                 "category": "Reporting"},
    # EU Regulatory Compliance
    "RGPD":       {"name": "GDPR Compliance Assessment",                                    "category": "Compliance"},
    "NIS2":       {"name": "NIS2 Compliance Assessment",                                    "category": "Compliance"},
    "AIACT":      {"name": "EU AI Act Compliance Assessment",                               "category": "Compliance"},
    "DORA":       {"name": "DORA Compliance Assessment",                                    "category": "Compliance"},
    "CRA":        {"name": "EU Cyber Resilience Act Assessment",                            "category": "Compliance"},
    "DSA":        {"name": "EU Digital Services Act Assessment",                            "category": "Compliance"},
    "DATAACT":    {"name": "EU Data Act Compliance Assessment",                             "category": "Compliance"},
    "EUCSF":      {"name": "EU Cloud Sovereignty Framework Assessment",                     "category": "Compliance"},
    # French Government
    "IRN":        {"name": "IRN — Indice de Résilience Numérique",                          "category": "Governance"},
    "CNIL":       {"name": "CNIL / French GDPR Assessment",                                 "category": "Compliance"},
    "SECNUM":     {"name": "SecNumCloud 3.2 Assessment",                                    "category": "Compliance"},
    "MARPUB":     {"name": "French Public Procurement",                                     "category": "Procurement"},
    "DINUM":      {"name": "DINUM Standards Assessment",                                    "category": "Compliance"},
    "EBIOS":      {"name": "EBIOS Risk Manager Study",                                      "category": "Governance"},
    "ANSSI":      {"name": "ANSSI Security Posture Assessment",                             "category": "Compliance"},
    "CARTO":      {"name": "ANSSI Information System Cartography",                          "category": "Architecture"},
    "DR":         {"name": "Diffusion Restreinte Handling Assessment",                      "category": "Compliance"},
    "ALGO":       {"name": "Public Algorithm Transparency Notice",                          "category": "Compliance"},
    "PSSI":       {"name": "Information System Security Policy",                            "category": "Compliance"},
    "REUSE":      {"name": "Public Code Reuse Assessment",                                  "category": "Procurement"},
    # Austrian Government
    "ATBFR":      {"name": "Austrian Accessibility Assessment (BaFG / WZG)",                "category": "Compliance"},
    "ATDSG":      {"name": "Austrian Data Protection Assessment",                           "category": "Compliance"},
    "ATNISG":     {"name": "Austrian NISG (NIS2) Assessment",                               "category": "Compliance"},
    "BVERGG":     {"name": "Austrian Public Procurement (BVergG 2018 idF VergabeRG 2026)",  "category": "Procurement"},
    # UAE Federal Overlay
    "PDPL":       {"name": "UAE PDPL Compliance Assessment",                                "category": "Compliance"},
    "IAS":        {"name": "UAE IAS Statement of Applicability",                            "category": "Compliance"},
    "CRES":       {"name": "UAE Sovereign Cloud Residency Assessment",                      "category": "Architecture"},
    "CLAS":       {"name": "UAE Smart Data Classification Register",                        "category": "Governance"},
    "UPASS":      {"name": "UAE Pass Integration Design",                                   "category": "Architecture"},
    "ZBUR":       {"name": "UAE Zero Bureaucracy Service Review",                           "category": "Governance"},
    "DREC":       {"name": "UAE Digital Records Plan",                                      "category": "Governance"},
    "DSHR":       {"name": "UAE Data Sharing Agreement",                                    "category": "Governance"},
    "NPRA":       {"name": "UAE National Priorities Alignment Statement",                   "category": "Governance"},
    "AICH":       {"name": "UAE AI Charter Compliance Assessment",                          "category": "Compliance"},
    "AUTI":       {"name": "UAE AI Autonomy Tier Posture",                                  "category": "Architecture"},
    "FPRO":       {"name": "UAE Federal Procurement Strategy",                              "category": "Procurement"},
    # Canada Federal Overlay
    "FITAA":      {"name": "Canada FITAA Compliance Assessment",                            "category": "Compliance"},
    "PIA":        {"name": "Canada Privacy Impact Assessment",                              "category": "Compliance"},
    "ATIP":       {"name": "Canada ATIP Reconciliation",                                    "category": "Compliance"},
    "AIA":        {"name": "Canada Algorithmic Impact Assessment",                          "category": "Compliance"},
    "CHRT":       {"name": "Canada Charter Rights Design Review",                           "category": "Governance"},
    "ITSG":       {"name": "Canada ITSG-33 Statement of Applicability",                     "category": "Architecture"},
    "SOIA":       {"name": "Canada Foreign Interference and Security of Information Act Handling Plan", "category": "Compliance"},
    "CACR":       {"name": "Canada Sovereign Cloud Residency Assessment",                   "category": "Architecture"},
    "DIGSTD":     {"name": "Canada GC Digital Standards Conformance",                       "category": "Governance"},
    "OLA":        {"name": "Canada Official Languages Act Review",                          "category": "Compliance"},
    "PROC":       {"name": "Canada Federal Procurement Strategy",                           "category": "Procurement"},
    "OCAP":       {"name": "Canada First Nations OCAP Sovereignty Assessment",              "category": "Governance"},
    # USA Federal Civilian Overlay
    "FIPS199":    {"name": "US FIPS 199 System Categorization",                             "category": "Compliance"},
    "NIST":       {"name": "US NIST SP 800-53 Rev 5 Tailored Control Set",                  "category": "Architecture"},
    "FRSSP":      {"name": "US FedRAMP System Security Plan",                               "category": "Compliance"},
    "FRRR":       {"name": "US FedRAMP Readiness Assessment Report",                        "category": "Compliance"},
    "ZTA":        {"name": "US CISA Zero Trust Maturity Posture",                           "category": "Architecture"},
    "ICAM":       {"name": "US ICAM Architecture (OMB M-19-17 / NIST SP 800-63-3)",         "category": "Architecture"},
    "AIRMF":      {"name": "US NIST AI Risk Management Framework Assessment",               "category": "Compliance"},
    "AIIA":       {"name": "US AI Impact Assessment (OMB M-25-21 / M-25-22)",               "category": "Compliance"},
    "USPIA":      {"name": "US Privacy Impact Assessment (E-Gov §208)",                     "category": "Compliance"},
    "SBOM":       {"name": "US SBOM + Secure-Software Self-Attestation (EO 14028)",         "category": "Compliance"},
    # Australian Federal Overlay
    "AUE8":       {"name": "AU Essential Eight Maturity Posture",                           "category": "Compliance"},
    "AUISM":      {"name": "AU ISM Statement of Applicability",                             "category": "Compliance"},
    "AUPIA":      {"name": "AU Privacy Impact Assessment (Privacy Act 1988)",               "category": "Compliance"},
    "AUNDB":      {"name": "AU Notifiable Data Breach Response Playbook",                   "category": "Compliance"},
    "AUOT":       {"name": "AU OT Security Assessment",                                     "category": "Compliance"},
    "AUSOCI":     {"name": "AU SOCI CIRMP Governance Pack",                                 "category": "Compliance"},
    "AUAESCSF":   {"name": "AU AESCSF Maturity Assessment",                                 "category": "Compliance"},
    "AUENERGY":   {"name": "AU Energy Compliance Pack",                                     "category": "Compliance"},
    "AUDSS":      {"name": "AU DTA Digital Service Standard Conformance",                   "category": "Governance"},
    "AUPSPF":     {"name": "AU Protective Security Policy Framework Scorecard",             "category": "Governance"},
    "AUAIA":      {"name": "AU AI Assurance Baseline (DTA AI Policy v2.0)",                 "category": "Compliance"},
    "AUDISP":     {"name": "AU DISP Member Self-Attestation Pack",                          "category": "Compliance"},
    # Netherlands Public Sector Overlay
    "RBCLOUD":    {"name": "Rijksbreed Cloudbeleid Compliance Assessment",                  "category": "Compliance"},
    "TBB":        {"name": "Te Beschermen Belangen (TBB) Category Determination",           "category": "Compliance"},
    "BIO2":       {"name": "BIO2 Conformance Assessment",                                   "category": "Compliance"},
    "NLEXIT":     {"name": "NL Cloud Exit Plan",                                            "category": "Governance"},
    "NORA":       {"name": "NORA Conformance Assessment",                                   "category": "Governance"},
    "GEMMA":      {"name": "GEMMA Alignment Assessment",                                    "category": "Architecture"},
    # UK Financial Services Payments Overlay
    "FSSCA":      {"name": "UK PSD2 SCA-RTS Exemption Design",                              "category": "Compliance"},
    "FSSAFE":     {"name": "UK EMI / PI Safeguarding Assessment",                           "category": "Compliance"},
    "FSCD":       {"name": "UK FCA Consumer Duty Board Report",                             "category": "Compliance"},
    "FSCTP":      {"name": "UK Critical Third Parties Dependency Assessment",               "category": "Compliance"},
    # UK NHS Clinical Safety Overlay
    "NHSDTAC":    {"name": "NHS Digital Technology Assessment Criteria (DTAC)",             "category": "Compliance"},
    "NHSMDR":     {"name": "UK MDR + EU MDR SaMD/AIaMD Classification",                     "category": "Compliance"},
    # UK Food Safety Overlay (experimental)
    "FOODPROF":  {"name": "Food Business Profile", "category": "Compliance"},
    "FOODXC":    {"name": "Cross-contamination Safe Methods", "category": "Compliance"},
    "FOODCLN":   {"name": "Cleaning Safe Methods", "category": "Compliance"},
    "FOODCHL":   {"name": "Chilling Safe Methods", "category": "Compliance"},
    "FOODCOOK":  {"name": "Cooking Safe Methods", "category": "Compliance"},
    "FOODMGT":   {"name": "Management Safe Methods", "category": "Compliance"},
    "FOODOWN":   {"name": "Food Business Own Methods", "category": "Compliance"},
    "FOODCMP":   {"name": "Safe Method Completion and Readiness Record", "category": "Compliance"},
    "FOODALG":   {"name": "Allergen Information", "category": "Compliance"},
    "FOODCS":    {"name": "Cleaning Schedule", "category": "Compliance"},
    "FOODSUP":   {"name": "Suppliers and Contacts", "category": "Compliance"},
    "FOODREC":   {"name": "Diary and Record Sheets", "category": "Compliance"},
    # UK Home Office Engineering Overlay (experimental)
    "HOSEGAS":   {"name": "Home Office Engineering Standards (SEGAS) Assessment", "category": "Compliance"},
    "HOAIENG":   {"name": "Home Office AI-Assisted Engineering Assessment", "category": "Compliance"},
    "HODOCS":    {"name": "Home Office Minimal Documentation Set Review", "category": "Governance"},
    "HOAPI":     {"name": "Home Office API Standards Review", "category": "Compliance"},
    "HOREL":     {"name": "Home Office Service Reliability Assessment", "category": "Operations"},
    "HOTEST":    {"name": "Home Office Test Strategy", "category": "Operations"},
    # UK Defra Overlay (experimental)
    "DEFAITRI":  {"name": "Defra AI Triage", "category": "Discovery"},
    "DEFAIDEL":  {"name": "Defra AI Delivery Assessment", "category": "Compliance"},
    "DEFAIGR":   {"name": "Defra AI Guardrails Assessment", "category": "Compliance"},
    "DEFAIAG":   {"name": "Defra AI Agent Design Assessment", "category": "Compliance"},
    "DEFGR":     {"name": "Defra Architecture Guardrails Assessment", "category": "Compliance"},
    "DEFEXC":    {"name": "Defra Guardrail Exception Request", "category": "Governance"},
    "DEFTDA":    {"name": "Defra TDA Submission", "category": "Governance"},
    # UK Ministry of Justice Overlay (experimental)
    "MOJTDA":    {"name": "MoJ TDA Submission", "category": "Governance"},
    "MOJAIGOV":  {"name": "MoJ Engineering AI Governance Assessment", "category": "Compliance"},
    "MOJHOST":   {"name": "MoJ Hosting Decision", "category": "Architecture"},
    "MOJENG":    {"name": "MoJ Engineering Standards Assessment", "category": "Compliance"},
    "MOJAPI":    {"name": "MoJ API Standards Assessment", "category": "Compliance"},
    "MOJOSS":    {"name": "MoJ Open Source Product Assessment", "category": "Research"},
    "MOJRUN":    {"name": "MoJ Service Runbook", "category": "Operations"},
    "MOJOPS":    {"name": "MoJ Out-of-Hours Support Assessment", "category": "Operations"},
    "MMOD":       {"name": "Maturity Model Assessment",                                     "category": "Governance"},
}

# Set of all valid type codes
KNOWN_TYPES = set(DOC_TYPES.keys())

# Multi-instance types requiring sequence numbers (ADR-001, DIAG-002, etc.)
MULTI_INSTANCE_TYPES = {
    "ADR", "DIAG", "DFD", "WARD", "DMC", "RSCH", "AWRS", "AZRS",
    "GCRS", "DSCT", "TNDR", "CMPT", "WGAM", "WCLM", "WVCH", "GOVR",
    "GCSR", "GLND", "GRNT", "CDAU", "ACHG", "AASE", "DEFEXC", "MOJOSS",
    "MOJENG", "MOJAPI",
}

# Type code -> required subdirectory
SUBDIR_MAP = {
    "ADR":   "decisions",
    "DIAG":  "diagrams",
    "DFD":   "diagrams",
    "WARD":  "wardley-maps",
    "WDOC":  "wardley-maps",
    "WGAM":  "wardley-maps",
    "WCLM":  "wardley-maps",
    "WVCH":  "wardley-maps",
    "DMC":   "data-contracts",
    "RSCH":  "research",
    "AWRS":  "research",
    "AZRS":  "research",
    "GCRS":  "research",
    "DSCT":  "research",
    "TNDR":  "research",
    "CMPT":  "research",
    "GOVR":  "research",
    "GCSR":  "research",
    "GLND":  "research",
    "GRNT":  "research",
    "CDAU":  "audits",
    "FWRK":  "framework",
    "ACHG":  "changes",
    "AASE":  "agent-security",
    "DEFEXC": "exceptions",
    "MOJOSS": "research",
    "MOJENG": "audits",
    "MOJAPI": "audits",
    "GCLD":  "procurement",
    "DOS":   "procurement",
    "GCLC":  "procurement",
}

# Codes a repository registers in .arckit/doc-types.json for its
# /arckit:template-builder templates (#1198). Same rules as loadRepoDocTypes in
# plugins/arckit-claude/hooks/hook-utils.mjs: a registered code can't redefine a
# built-in one, is single-instance with no required subdirectory, and is 3 to 10
# capitals or digits starting with a capital. Anything missing, too large or
# malformed gives no extra codes and never an error.
REPO_DOC_TYPES_PATH = os.path.join(".arckit", "doc-types.json")
_REPO_DOC_TYPE_CODE = re.compile(r"[A-Z][A-Z0-9]{2,9}")
_REPO_DOC_TYPES_MAX_BYTES = 64 * 1024
_REPO_DOC_TYPES_MAX_ENTRIES = 200
_REPO_DOC_TYPE_NAME_MAX = 80
_REPO_DOC_TYPE_CATEGORIES = {t["category"] for t in DOC_TYPES.values()}


def load_repo_doc_types(repo_root):
    """Return {code: {"name", "category"}} registered by the repository."""
    registered = {}
    if not repo_root:
        return registered
    path = os.path.join(repo_root, REPO_DOC_TYPES_PATH)
    try:
        if not os.path.isfile(path) or os.path.getsize(path) > _REPO_DOC_TYPES_MAX_BYTES:
            return registered
        with open(path, encoding="utf-8") as f:
            parsed = json.load(f)
    except Exception:  # OSError, ValueError, RecursionError on deep nesting
        return registered
    types = parsed.get("types") if isinstance(parsed, dict) else None
    if not isinstance(types, dict):
        return registered
    for code, info in list(types.items())[:_REPO_DOC_TYPES_MAX_ENTRIES]:
        if not _REPO_DOC_TYPE_CODE.fullmatch(code) or code in DOC_TYPES:
            continue
        entry = info if isinstance(info, dict) else {}
        name = entry.get("name") if isinstance(entry.get("name"), str) else ""
        name = re.sub(r"\s+", " ", name)
        name = re.sub(r"[^\w .,&()/'-]|_", "", name)
        name = re.sub(r" {2,}", " ", name).strip()[:_REPO_DOC_TYPE_NAME_MAX].strip()
        category = entry.get("category")
        if not isinstance(category, str) or category not in _REPO_DOC_TYPE_CATEGORIES:
            category = "Other"
        registered[code] = {"name": name or code, "category": category}
    return registered


# Compound types (contain hyphens) -- checked first during extraction
COMPOUND_TYPES = [k for k in DOC_TYPES if "-" in k]

# Regex for ARC filenames: ARC-NNN-TYPE[-SEQ]-vN.N.md
ARC_PATTERN = re.compile(r"^ARC-\d{3}-.+-v\d+(\.\d+)?\.md$")

# Subdirectory name -> manifest array key
SUBDIR_TO_KEY = {}
for _dir in set(SUBDIR_MAP.values()):
    # Convert kebab-case to camelCase: "wardley-maps" -> "wardleyMaps"
    _key = re.sub(r"-([a-z])", lambda m: m.group(1).upper(), _dir)
    SUBDIR_TO_KEY[_dir] = _key
SUBDIR_TO_KEY["reviews"] = "reviews"

# Subdirectories to scan for artifacts
ARTIFACT_SUBDIRS = list(set(SUBDIR_MAP.values())) + ["reviews"]


# ── File System Helpers ──

def is_dir(path):
    """Check if path is a directory."""
    return os.path.isdir(path)


def is_file(path):
    """Check if path is a file."""
    return os.path.isfile(path)


def read_text(path):
    """Read file contents as text, return None on failure."""
    try:
        with open(path, "r", encoding="utf-8") as f:
            return f.read()
    except (OSError, IOError):
        return None


def list_dir(path):
    """List directory contents sorted, return empty list on failure."""
    try:
        return sorted(os.listdir(path))
    except (OSError, IOError):
        return []


def list_files_recursive(root_dir):
    """List files below root_dir with stable slash-separated relative paths."""
    files = []

    def walk(current_dir, parts):
        for entry in list_dir(current_dir):
            full_path = os.path.join(current_dir, entry)
            next_parts = parts + [entry]
            if is_dir(full_path):
                walk(full_path, next_parts)
            elif is_file(full_path):
                files.append({
                    "name": entry,
                    "path": full_path,
                    "relative_path": "/".join(next_parts),
                })

    if is_dir(root_dir):
        walk(root_dir, [])
    return files


def mtime_ms(path):
    """Get file modification time in milliseconds, 0 on failure."""
    try:
        return os.stat(path).st_mtime * 1000
    except (OSError, IOError):
        return 0


# ── Repository Discovery ──

def find_repo_root(cwd):
    """Find projects/ at or below the nearest checkout root."""
    current = os.path.abspath(cwd)
    while True:
        if is_dir(os.path.join(current, "projects")):
            return current
        # A checkout inside the ArcKit projects/ tree belongs to the
        # repository above it: that repository is the answer, or nothing is,
        # and the search goes no higher (#1259).
        if os.path.exists(os.path.join(current, ".git")):
            owner = _checkout_owner(current)
            return owner if owner is not None and is_dir(os.path.join(owner, "projects")) else None
        parent = os.path.dirname(current)
        if parent == current:
            break
        current = parent
    return None


_PROJECT_DIR_RE = re.compile(r"^\d{3}(?:-|$)")


def _is_arckit_projects_dir(path):
    return is_dir(path) and any(_PROJECT_DIR_RE.match(entry) for entry in list_dir(path))


def _owns_project_checkouts(path):
    """A Git checkout, a .arckit folder with more in it than ArcKit's own
    memory/ folder, or a folder holding projects/000-global, which
    /arckit:init creates; never the home folder. ArcKit's session hooks create
    .arckit/memory in any folder they treat as a repository, so that alone is
    no sign (#1259)."""
    home = os.path.normcase(os.path.realpath(os.path.expanduser("~")))
    if os.path.normcase(os.path.realpath(path)) == home:
        return False
    if os.path.exists(os.path.join(path, ".git")) or is_dir(os.path.join(path, "projects", "000-global")):
        return True
    return any(name != "memory" and not name.startswith(".") for name in list_dir(os.path.join(path, ".arckit")))


def _projects_tree_owner(path):
    """The folder whose projects/ tree holds path, by name alone: the parent
    of a projects/ folder or of a numbered project folder, or of the projects/
    folder above a project's external/ folder. None for any other folder."""
    here = os.path.abspath(path)
    parent = os.path.dirname(here)
    if os.path.basename(here) == "projects":
        return parent
    if os.path.basename(parent) == "projects" and _PROJECT_DIR_RE.match(os.path.basename(here)):
        return os.path.dirname(parent)
    current = here
    while os.path.dirname(current) != current:
        project = os.path.dirname(current)
        if (os.path.basename(current) == "external" and _PROJECT_DIR_RE.match(os.path.basename(project))
                and os.path.basename(os.path.dirname(project)) == "projects"):
            return os.path.dirname(os.path.dirname(project))
        current = project
    return None


def _checkout_owner(path):
    owner = _projects_tree_owner(path)
    return owner if owner is not None and _owns_project_checkouts(owner) else None


def in_arckit_projects_tree(path):
    """True when path is a checkout that belongs to the ArcKit repository above
    it: a projects/ folder kept as its own repository or submodule, a numbered
    project folder that is a submodule, or a checkout at or below a project's
    external/ folder. In each case the folder above projects/ must pass
    _owns_project_checkouts, so a client repository such as
    ~/projects/001-acme never reaches it. Any other checkout stops the search
    (#1248, #1259)."""
    return _checkout_owner(path) is not None


def find_artefact_root(file_path):
    """The repository an artefact belongs to, found from the file rather than
    from cwd (#1259). An artefact can sit at any depth in a project folder, so
    the search takes the nearest projects/<NNN-name> above the file: the
    project folder must be numbered, and projects/ must already hold one. A
    folder between the project and the file that is its own checkout or ArcKit
    repository holds the file instead, and a project or projects/ folder that
    is its own checkout belongs to the root only when the root can own it, as
    in find_repo_root: None in those cases, as for a path in no project
    folder."""
    dirs = []
    current = os.path.dirname(os.path.abspath(file_path))
    while os.path.dirname(current) != current:
        dirs.append(current)
        current = os.path.dirname(current)
    for i in range(1, len(dirs)):
        if os.path.basename(dirs[i]) != "projects" or not _PROJECT_DIR_RE.match(os.path.basename(dirs[i - 1])):
            continue
        if not _is_arckit_projects_dir(dirs[i]):
            return None
        root = os.path.dirname(dirs[i])
        for between in dirs[:i - 1]:
            if os.path.exists(os.path.join(between, ".git")) or _is_arckit_projects_dir(os.path.join(between, "projects")):
                return None
        own_checkout = os.path.exists(os.path.join(dirs[i - 1], ".git")) or os.path.exists(os.path.join(dirs[i], ".git"))
        if own_checkout and not _owns_project_checkouts(root):
            return None
        return root
    return None


def path_below(root, path):
    """The path of path below root, or None when it is outside. Plain absolute
    paths first, so a project folder linked in from elsewhere still counts as
    inside; real paths second, for a session started through a link."""
    for a, b in ((os.path.abspath(root), os.path.abspath(path)),
                 (os.path.realpath(root), os.path.realpath(path))):
        try:
            rel = os.path.relpath(b, a)
        except ValueError:
            # On Windows, paths on two drives have no relative path.
            continue
        if rel == "." or (rel != ".." and not rel.startswith(".." + os.sep) and not os.path.isabs(rel)):
            return rel
    return None


def _session_is_in(root, path):
    return path_below(root, path) is not None


def find_write_root(file_path, cwd):
    """The repository a hook on a written ARC-* file works in: the one found
    from the file when the session is inside it, otherwise the session's own.
    An ArcKit-shaped tree elsewhere, such as a test fixture, is then left
    alone (#1259)."""
    here = os.path.abspath(cwd)
    from_file = find_artefact_root(os.path.join(here, file_path))
    if from_file and _session_is_in(from_file, here):
        return from_file
    return find_repo_root(here)


def extract_doc_type(filename):
    """Extract the document type code from an ARC filename."""
    m = re.match(r"^ARC-\d{3}-(.+)-v\d+(\.\d+)?\.md$", filename)
    if not m:
        return None
    rest = m.group(1)

    # Try compound types first (e.g. SECD-MOD, PRIN-COMP)
    for code in COMPOUND_TYPES:
        if rest.startswith(code):
            return code

    # Strip trailing -NNN for multi-instance types (ADR-001, DIAG-002)
    rest = re.sub(r"-\d{3}$", "", rest)
    return rest


def extract_version(filename):
    """Extract version string from ARC filename."""
    m = re.search(r"-v(\d+(?:\.\d+)?)\.md$", filename)
    return m.group(1) if m else None


def doc_type_name(code):
    """Get display name for a doc type code."""
    entry = DOC_TYPES.get(code)
    return entry["name"] if entry else code


# ── Hook Input/Output ──

def parse_hook_input():
    """Read JSON from stdin. Return empty dict on failure."""
    try:
        raw = sys.stdin.read()
    except Exception:
        return {}
    if not raw or not raw.strip():
        return {}
    try:
        return json.loads(raw)
    except (json.JSONDecodeError, ValueError):
        return {}


def output_json(data):
    """Write JSON to stdout."""
    print(json.dumps(data))


def output_context(text):
    """Output additionalContext via hookSpecificOutput."""
    output_json({
        "hookSpecificOutput": {
            "additionalContext": text,
        }
    })


def output_block(reason):
    """Write reason to stderr and exit with code 2 (block)."""
    sys.stderr.write(reason + "\n")
    sys.exit(2)
