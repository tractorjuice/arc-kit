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
import shutil
import subprocess
import sys
import tempfile
import time
import unicodedata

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
#
# The same search as in plugins/arckit-claude/hooks/hook-utils.mjs, function by
# function. tests/plugin/test_repo_discovery.py runs every copy over the same
# layouts. This one accepts a projects/ folder with no project in it yet, and
# Gemini CLI gives a hook no folder that the session started in.

def find_repo_root(cwd):
    """The repository a session in cwd works in, or None: the nearest folder
    from cwd up with a projects/ folder, no higher than the Git checkout cwd
    is in, so a session in a checkout nested in an ArcKit repository leaves
    that repository alone (#1248, #1259)."""
    here = _search_path(cwd)
    return _search(here, _checkout_of(here))


def _search_path(path):
    """The path that a search from path goes by: path as given, unless a link
    on it leads into another repository. The folders above the link show
    nothing of that repository, so it is then where path really is, as if it
    had been entered directly (#1275). Links in an ArcKit repository's
    projects/ are how it shares a project, so there the path stays as given."""
    given, real = os.path.abspath(path), os.path.realpath(path)
    shown, actual = _arckit_around(given), _arckit_around(real)
    if shown is not None:
        projects = os.path.join(shown, "projects")
        if _is_arckit_projects_dir(projects) and _contains(projects, given):
            return given
    # With no ArcKit repository there, the Git checkouts decide.
    if actual is None:
        shown, actual = _git_root(given), _git_root(real)
    return given if actual is None or (shown is not None and _same_path(shown, actual)) else real


def _arckit_around(path):
    """The ArcKit repository that the folders named in path show, or None. Not
    the home folder, which holds most folders."""
    root = _search(path, _checkout_of(path))
    return None if root is None or _is_home(root) else root


def _search(path, limit):
    """The nearest folder with a projects/ folder from path up to limit, or all
    the way up when limit is None."""
    current = path
    while not is_dir(os.path.join(current, "projects")):
        parent = os.path.dirname(current)
        if parent == current or (limit is not None and _same_path(current, limit)):
            return None
        current = parent
    return current


def _checkout_of(path):
    """The Git checkout path is in, or None outside Git. One that belongs to
    an ArcKit repository above it counts as part of that repository."""
    checkout = _git_root(path)
    owner = None if checkout is None else _checkout_owner(checkout)
    return checkout if owner is None else _checkout_of(owner)


def _git_root(path):
    """The nearest folder from path up that is a checkout. A .git in the home
    folder, kept for settings files, doesn't make everything below it one."""
    current = os.path.abspath(path)
    while not _is_checkout(current) or _is_home(current):
        parent = os.path.dirname(current)
        if parent == current:
            return None
        current = parent
    return current


def _is_checkout(path):
    """A .git folder, or the .git file of a linked worktree or submodule."""
    return os.path.exists(os.path.join(path, ".git"))


def _is_linked_worktree(checkout):
    """A checkout made by `git worktree add`: the Git folder that its .git file
    names holds a commondir file, which a submodule's doesn't."""
    match = re.match(r"gitdir: (.+)", read_text(os.path.join(checkout, ".git")) or "")
    return bool(match) and os.path.exists(os.path.join(checkout, match.group(1).strip(), "commondir"))


_PROJECT_DIR_RE = re.compile(r"^\d{3}(?:-|$)")


def _checkout_owner(checkout):
    """The ArcKit repository above a checkout that the checkout is part of, or
    None. It is part of one when it is the repository's projects/ folder, a
    numbered project folder in it, or at or below a project's external/
    folder. A linked worktree below external/ isn't, nor is a checkout inside
    it: it is a place to work on a branch, not a project's document (#1274).
    Names alone can't tell a project kept as a submodule from a client's clone
    in ~/projects/001-acme, so the repository must pass _can_own_checkouts
    (#1259)."""
    inside = []  # the folders between projects/ and the checkout, highest first
    current = os.path.abspath(checkout)
    while os.path.dirname(current) != current:
        root = os.path.dirname(current)
        if _same_path(current, os.path.join(root, "projects")):
            is_part = not inside or (
                _PROJECT_DIR_RE.match(os.path.basename(inside[0]))
                and (len(inside) == 1 or _same_path(inside[1], os.path.join(inside[0], "external")))
                and not any(_is_linked_worktree(folder) for folder in inside[2:]))
            return root if is_part and _can_own_checkouts(root) else None
        # An ArcKit repository comes first, and the checkout isn't in its projects/.
        if is_dir(os.path.join(current, "projects")):
            return None
        inside.insert(0, current)
        current = root
    return None


def _can_own_checkouts(path):
    """Whether a folder with projects/ is an ArcKit repository rather than a
    folder of clones: it is in Git, or it has projects/000-global, which
    /arckit:init creates, or ArcKit settings. ArcKit's session hooks create
    .arckit/memory in any folder, so that is no sign, and the home folder
    never counts."""
    if _is_home(path):
        return False
    if _git_root(path) is not None or is_dir(os.path.join(path, "projects", "000-global")):
        return True
    return any(name != "memory" and not name.startswith(".") for name in list_dir(os.path.join(path, ".arckit")))


def _same_path(a, b):
    """Whether two paths name one folder, links and letter case aside."""
    try:
        return os.path.samefile(a, b)
    except OSError:
        return os.path.normcase(os.path.abspath(a)) == os.path.normcase(os.path.abspath(b))


def _is_home(path):
    return _same_path(path, os.path.expanduser("~"))


def _contains(folder, path):
    """Whether path is folder or inside it, going by the folders named in path."""
    current = os.path.abspath(path)
    while not _same_path(current, folder):
        parent = os.path.dirname(current)
        if parent == current:
            return False
        current = parent
    return True


def find_write_root(file_path, cwd):
    """The repository a hook on a written ARC-* file works in: the one whose
    project folder holds the file when the session is in that repository, so a
    session in a nested checkout still has its writes into the repository
    around it recorded, and otherwise the session's own. An ArcKit-shaped tree
    elsewhere, such as a test fixture, is then left alone (#1259)."""
    here = os.path.abspath(cwd)
    root = _find_artefact_root(os.path.abspath(os.path.join(here, file_path)), here)
    # Every session is in the home folder, so for one in a checkout that says nothing.
    if root is not None and not (_is_home(root) and _git_root(here) is not None):
        if _contains(root, here) or _contains(root, os.path.realpath(here)):
            return root
    return find_repo_root(here)


def _find_artefact_root(file_path, start):
    """The repository whose projects/ holds the file, at any depth in a
    project folder, or None: also when the file belongs to something kept in
    the project (see _is_held_inside), to a checkout that a folder of clones
    holds, or to the checkout in the project folder that the session started
    in."""
    project = os.path.dirname(file_path)
    while os.path.dirname(project) != project:
        projects = os.path.dirname(project)
        root = os.path.dirname(projects)
        if _same_path(projects, os.path.join(root, "projects")) and _is_arckit_projects_dir(projects):
            if _is_arckit_projects_dir(os.path.join(project, "projects")) or _is_held_inside(project, file_path):
                return None
            below = [folder for folder in _folders_below(project, file_path) if _is_checkout(folder)]
            if any(_is_checkout(folder) for folder in (projects, project, *below)) and not _can_own_checkouts(root):
                return None
            return None if any(_contains(folder, start) for folder in below) else root
        project = projects
    return None


def _is_arckit_projects_dir(path):
    return is_dir(path) and any(_PROJECT_DIR_RE.match(entry) for entry in list_dir(path))


def _is_held_inside(project, file_path):
    """Whether a file in a project folder belongs to something kept there that
    has documents of its own: an ArcKit repository, which can be the folder
    itself for a file in its own projects/, or a checkout in external/, such as
    a supplier's."""
    folders = _folders_below(project, file_path)
    in_external = bool(folders) and _same_path(folders[0], os.path.join(project, "external"))
    # The project folder itself is one when the file is in its own projects/.
    in_own_projects = (bool(folders) and _same_path(folders[0], os.path.join(project, "projects"))
                       and _is_arckit_projects_dir(folders[0]))
    return in_own_projects or any(_is_arckit_projects_dir(os.path.join(folder, "projects")) or (in_external and _is_checkout(folder))
               for folder in folders)


def _folders_below(top, file_path):
    """The folders below top on the way down to file_path, highest first."""
    folders = []
    for name in os.path.dirname(file_path)[len(top):].split(os.sep):
        if name:
            folders.append(os.path.join(folders[-1] if folders else top, name))
    return folders


def project_rel_path(root, file_path):
    """The path of a document below <root>/projects/, with / separators, when
    it is in one of the project folders there, at any depth; otherwise None, as
    for a document that isn't the repository's (_is_held_inside). The paths are
    compared as given first, so a project folder linked in from elsewhere
    counts as inside, then by where they really are, for a session started
    through a link."""
    projects = os.path.join(os.path.abspath(root), "projects")
    for base, path in ((projects, os.path.abspath(file_path)),
                       (os.path.realpath(projects), os.path.realpath(file_path))):
        if not os.path.normcase(path).startswith(os.path.normcase(base) + os.sep):
            continue
        parts = path[len(base) + 1:].split(os.sep)
        if len(parts) >= 2:
            held = _is_held_inside(os.path.join(projects, parts[0]), os.path.join(projects, *parts))
            return None if held else "/".join(parts)
    return None


def git_ignores(root, path):
    """Whether Git ignores a document, as gitIgnoredPaths() in hook-utils.mjs
    decides: also when a link leads to it and it is ignored where it really is,
    also by the rules of a repository that Git in root doesn't read and of every
    such repository around it (#1269), and
    when Git gives no answer in a repository, within two seconds for the calls
    in root and two more for those elsewhere. The index can be public, and nobody knows then what must stay out of
    it. Outside a repository nothing is ignored."""
    here = os.path.realpath(root)
    repository = _repository_around(here)
    place = os.path.realpath(os.path.join(root, path))
    names = {path}
    if _contains(repository or here, place):
        names.add(os.path.relpath(place, here).replace(os.sep, "/"))
    end = time.monotonic() + 2
    try:
        if any(_git_ignores_name(root, name, end) for name in names):
            return True
    except (OSError, subprocess.SubprocessError):
        if repository is not None:
            return True
    # Every repository around it that Git in root doesn't read, from the
    # innermost out: one can ignore the checkout that another one is. Not root's
    # own or one in it, which Git in root reads. Past the innermost, not one
    # around root's own either: Git in root doesn't apply its rules to root's
    # files. And never one in the home folder, kept for settings files, whose
    # rules often ignore everything. They have a time of their own.
    end = time.monotonic() + 2
    other = _repository_around(place)
    innermost = True
    while other is not None:
        if repository is not None and (_contains(repository, other) or (not innermost and _contains(other, repository))):
            break
        if not _is_home(other):
            try:
                if _elsewhere_ignores(other, os.path.relpath(place, other).replace(os.sep, "/"), end):
                    return True
            except (OSError, subprocess.SubprocessError):
                return True
        innermost = False
        other = None if os.path.dirname(other) == other else _repository_around(os.path.dirname(other))
    return False


def _elsewhere_ignores(repository, name, end):
    """Whether a repository's own rules ignore a name, for one that Git in the
    ArcKit repository doesn't read. Git doesn't run in it: it would obey its
    settings, and core.fsmonitor names a command that Git runs. So Git runs in an
    empty Git folder that ArcKit makes, pointed at that repository's files, and
    reads nothing but the rules in their .gitignore files and, copied, the rules
    in its info/exclude. With no index, Git can't tell a file that is in Git in
    spite of a rule, so that one counts as ignored too."""
    git_dir = tempfile.mkdtemp(prefix="arckit-git-dir-")
    try:
        for folder in ("objects", "refs", "info"):
            os.mkdir(os.path.join(git_dir, folder))
        with open(os.path.join(git_dir, "HEAD"), "w", encoding="utf-8") as head:
            head.write("ref: refs/heads/main\n")
        exclude = os.path.join(_own_git_dir(repository) or repository, "info", "exclude")
        if is_file(exclude):
            with open(exclude, "rb") as source, open(os.path.join(git_dir, "info", "exclude"), "wb") as copy:
                copy.write(source.read())
        # The two settings `git init` gives a repository from its disk.
        settings = ("core.ignorecase=" + str(os.path.exists(os.path.join(repository, ".GIT"))).lower(),
                    "core.precomposeunicode=" + str(sys.platform == "darwin").lower())
        return _git_ignores_name(repository, name, end, (git_dir, settings))
    finally:
        shutil.rmtree(git_dir, ignore_errors=True)


def _own_git_dir(repository):
    """The Git folder that holds a repository's info/: its .git folder, or for a
    linked worktree or submodule the one its .git file names, or theirs in common."""
    dot_git = os.path.join(repository, ".git")
    if is_dir(dot_git):
        return dot_git
    named = re.match(r"gitdir: (.+)", read_text(dot_git) or "")
    if not named:
        return None
    git_dir = os.path.join(repository, named.group(1).strip())
    common = (read_text(os.path.join(git_dir, "commondir")) or "").strip() if is_file(os.path.join(git_dir, "commondir")) else ""
    return os.path.normpath(os.path.join(git_dir, common) if common else git_dir)


def _git_ignores_name(root, name, end, empty=None):
    """The same for one name, asked in one repository and its submodules.

    Git refuses a path past a link or in a submodule. So the link is asked about
    in its place, and the submodule about its own file. Raises an error when Git
    gives no answer. With empty, a Git folder and settings, Git runs in that
    empty folder instead and reads only the rules in root's files."""
    where = [] if empty is None else [f"--git-dir={empty[0]}", f"--work-tree={root}",
                                      *(arg for setting in empty[1] for arg in ("-c", setting))]

    def git(*args, given=""):
        asked = subprocess.run(["git", *where, "-c", "core.fsmonitor=", *args], cwd=root if empty is None else empty[0],
                               capture_output=True, input=os.fsencode(given), timeout=max(0.01, end - time.monotonic()))
        # With 1, check-ignore and config say that there is nothing.
        if asked.returncode != 1 or args[0] == "ls-files":
            asked.check_returncode()
        return [entry for entry in os.fsdecode(asked.stdout).split("\0") if entry]

    # Where the case of a letter doesn't count, Git keeps the old name of a folder
    # renamed in case only. On a Mac, many names have an accent as a character of
    # its own: Git reads it as part of its letter, as in a rule somebody typed,
    # but not in a name on standard input.
    settings = dict(setting.split("\n") for setting in git(
        "config", "-z", "--type=bool", "--get-regexp", r"^core\.(ignorecase|precomposeunicode)$"))
    ignores_case = settings.get("core.ignorecase") == "true"

    def spell(given):
        joins_accents = sys.platform == "darwin" and settings.get("core.precomposeunicode") == "true"
        return unicodedata.normalize("NFC", given) if joins_accents else given

    def key(given):
        return spell(given).lower() if ignores_case else spell(given)

    # What is in Git. A submodule, fetched or not, has mode 160000.
    magic = ":(literal,icase)" if ignores_case else ":(literal)"
    in_git = {}
    for entry in git("ls-files", "--stage", "-z", "--", magic + name.split("/")[0]):
        details, held = entry.split("\t", 1)
        in_git[key(held)] = details.split(" ")[0]

    parts = name.split("/")
    for depth in range(1, len(parts)):
        above = "/".join(parts[:depth])
        folder = os.path.join(root, above)
        is_submodule = in_git.get(key(above)) == "160000"
        if is_submodule and _is_checkout(folder):
            return _git_ignores_name(folder, "/".join(parts[depth:]), end)
        if is_submodule or os.path.islink(folder):
            name = above
            break
    if key(name) in in_git:
        return False
    # Only the rules are asked about here. With the files in Git as well, the name
    # is a pattern: an ignored bid[1]/ would pass because bid1/ is in Git.
    return bool(git("check-ignore", "--no-index", "-z", "--stdin", given=spell(name) + "\0"))


def _repository_around(path):
    """The folder of the repository that Git would take path to be in, or None. A
    .git folder without a HEAD isn't one: a sandbox can leave an empty one behind."""
    while not (is_file(os.path.join(path, ".git")) or os.path.exists(os.path.join(path, ".git", "HEAD"))):
        if os.path.dirname(path) == path:
            return None
        path = os.path.dirname(path)
    return path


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
