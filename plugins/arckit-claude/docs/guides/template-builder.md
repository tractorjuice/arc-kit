# Template Builder Guide

> **Guide Origin**: Official | **ArcKit Version**: [VERSION]

`/arckit:template-builder` creates entirely new document templates tailored to your organization's needs through an interactive interview process.

---

## When to Use

| Scenario | Use This | Use `/arckit:customize` Instead |
|----------|----------|-------------------------------|
| Need a completely new document type | Yes | No |
| Want to modify an existing ArcKit template | No | Yes |
| Creating organization-specific assessments | Yes | No |
| Adjusting UK Gov sections in requirements | No | Yes |

---

## Command

```text
/arckit:template-builder security assessment
/arckit:template-builder vendor scorecard
/arckit:template-builder migration checklist
```

---

## Interview Process

The command asks four questions in a single call, and takes the recommended option for any you leave unanswered, listing it as an assumption:

1. **Template Category** — Governance, Technical, Procurement, or Strategy
2. **Structural Elements** — Scoring matrix, compliance checklist, approval workflow, risk assessment (multi-select)
3. **Organizational Context** — UK Government, Enterprise, Regulated Industry, or Startup
4. **Additional Outputs** — Slash command, minimal template (multi-select)

For a shareable bundle, add `--share` to the arguments, for example `/arckit:template-builder vendor scorecard --share`.

---

## Output Files

| File | Location | Always? |
|------|----------|---------|
| Document template | `.arckit/templates-custom/{name}-template.md` | Yes |
| Usage guide | `.arckit/guides-custom/{name}.md` | Yes |
| Type code entry | `.arckit/doc-types.json` | Yes |
| Slash command | `.claude/commands/arckit.community.{name}.md` | If selected |
| Shareable bundle | `.arckit/community/{name}/` | With `--share` |

### The type code

Each template gets a short type code, such as `SECAS` for a security assessment, and documents built from it are named with it: `projects/001-payments/ARC-001-SECAS-v1.0.md`. ArcKit's filename check blocks any `ARC-` document whose code it doesn't know, so the command records the code in `.arckit/doc-types.json`:

```json
{
  "types": {
    "SECAS": { "name": "Security Assessment", "category": "Governance" }
  }
}
```

The filename check, the Pages dashboard and the project context read this file, so the document is allowed and listed under its own name. A code registered here is single-instance: one document per project, versioned in its filename. An entry that names one of ArcKit's own codes is ignored, so a repository can add codes but can't change ArcKit's.

---

## Three-Tier Origin Model

Every template and guide in ArcKit carries an origin banner:

| Tier | Banner | Source |
|------|--------|--------|
| **Official** | `Template Origin: Official` | Shipped with ArcKit |
| **Custom** | `Template Origin: Custom` | Modified via `/arckit:customize` |
| **Community** | `Template Origin: Community` | Created via `/arckit:template-builder` |

Community templates use the `community.` prefix for commands (e.g., `/arckit:community.security-assessment`), making them instantly recognizable in autocomplete.

---

## Sharing Templates

### Export Bundle

If you selected "Shareable Bundle", find the export at:

```text
.arckit/community/{name}/
  README.md                  # Usage instructions and author info
  {name}-template.md         # The template
  {name}.md                  # Usage guide
  arckit.community.{name}.md  # Slash command (if generated)
```

Share this folder via Git, email, or any file transfer method. Whoever installs it also adds the template's type code to their own `.arckit/doc-types.json`; the bundle's README gives the line.

### Promotion to Official

To submit a community template for official ArcKit inclusion:

1. Fork [tractorjuice/arc-kit](https://github.com/tractorjuice/arc-kit)
2. Copy template to `.arckit/templates/` and `plugins/arckit-claude/templates/`
3. Move command from `.claude/commands/` to `plugins/arckit-claude/commands/` and drop the `arckit.community.` prefix
4. Change `Template Origin: Community` to `Template Origin: Official`
5. Change `Guide Origin: Community` to `Guide Origin: Official`
6. Add guide metadata to `plugins/arckit-claude/config/guide-groups.mjs`
7. Open a PR describing the template's purpose and use cases

---

## Examples

### Security Assessment Template

```text
/arckit:template-builder security assessment
```

Creates a template with compliance checklist, risk assessment matrix, and approval workflow sections tailored to your organizational context.

### Vendor Scorecard

```text
/arckit:template-builder vendor scorecard
```

Creates a procurement template with weighted scoring matrix, evaluation criteria, and comparison tables.

### Migration Checklist

```text
/arckit:template-builder migration checklist
```

Creates a technical template with phased checklist, rollback procedures, and sign-off gates.
