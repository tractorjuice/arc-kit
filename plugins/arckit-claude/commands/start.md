---
description: Get oriented with ArcKit — guided project onboarding, workflow selection, and command recommendations
doc-type: none
argument-hint: "[workflow focus, e.g. 'new project', 'procurement', 'governance review']"
allowed-tools:
  - Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

# ArcKit: Project Onboarding

Use the **architecture-workflow** skill to guide this user through project onboarding and workflow selection.

## User Input

```text
$ARGUMENTS
```

## Instructions

1. Follow the architecture-workflow skill process exactly
2. Treat `$ARGUMENTS` as part of the request: whatever it settles (sector, project type, goal such as "procurement" or "governance review") is not asked again
3. The skill reads the project state, asks in one call only about what the request and the project don't settle (`${CLAUDE_PLUGIN_ROOT}/references/interview-pattern.md`), and presents a command plan that starts at the first step not yet done
4. Do NOT run any commands — only present the recommended plan for the user to execute
