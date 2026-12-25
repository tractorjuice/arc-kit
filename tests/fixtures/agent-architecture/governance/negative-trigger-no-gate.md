# Negative fixture: a reassessment trigger with no gate

## 9. Lifecycle Assurance

### 9.4 Reassessment Triggers

| # | Trigger | What Is Detected | Detected By | What Happens | Gate |
|---|---------|------------------|-------------|--------------|------|
| 1 | Model or provider change | A new model version in the release manifest | CI pipeline release check | Evaluation suite re-run; status set to Reassessment due | G-1 |
| 2 | New tool, or a material change to an existing one | A tool inventory version bump | Platform Lead at change review | Tool contract review and DPIA review | G-2 |
| 3 | Permission or action-level expansion | An approved max level or grant above the baseline | PEP policy diff check | Sections 2–3 re-approved; RISK updated | |
| 4 | New category of data | A new data source or field in the data flow | Data Protection Officer | DPIA review | G-2 |
| 5 | New class of autonomous action | A tool action class not in the baseline | PEP policy diff check | Action Authority Approval re-approved | G-2 |
| 6 | Memory or retention change | A memory-config version bump | CI pipeline release check | DPIA review of retention | G-1 |
| 7 | New jurisdiction or user population | A new user group or region in the access policy | Service Owner | Refresh section 10 | G-2 |
| 8 | Changed risk classification | A changed AIPB risk level or ATRS scope finding | Assurance Lead | Refresh sections 10–11; RISK updated | G-2 |
| 9 | Security incident or significant near miss | A row in AASE section 10.5 Reassessment Feed, which names the deployment | Security Operations | Named deployment set to Reassessment due, or Suspended if containment needs it; change record added; root cause fed back | G-2 |

### 9.5 Approval and Deployment Gates

| Gate | Applies To | Evidence Required | Approver (role) | Blocks Deployment Until |
|------|------------|-------------------|-----------------|-------------------------|
| G-1 | Low-risk change: no change to risk or action level | Evaluation suite passed on the new configuration | Product Owner | Evaluation passes |
| G-2 | High-risk change: raises risk or the action level | Evaluation passed; RISK updated; ADR recorded | Benefits SRO | The SRO signs the gate record |
