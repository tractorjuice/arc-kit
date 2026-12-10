# Home Office AI-Assisted Engineering Assessment Guide

> **Command**: `/arckit-uk-homeoffice:uk-ho-ai-engineering` | **Overlay**: [UK Home Office Engineering Overlay](uk-homeoffice-engineering-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Assesses how a product team uses AI tools to build software, against the Home Office's Use AI standard (SEGAS-00020) and its principle "Use AI tools in Home Office Digital product teams".

The standard asks teams to use AI where it helps, and sets ten MUST requirements for doing so safely:

1. a person reviews and approves AI-assisted output before it reaches production
2. AI-assisted changes can be traced through commits, pull requests and reviews
3. the code is tested
4. the guardrails are followed
5. the team plans for the worst
6. sensitive, personal or classified data is not shown to AI tools without approval
7. AI-assisted code meets the same security expectations as any other code
8. the team manages the risks of dependencies and patterns an AI suggests
9. the team keeps up as guidance and guardrails change
10. only approved tools are used

This command is about AI used to **build** the product. AI inside the product is covered by `/arckit:ai-playbook` and `/arckit:atrs`.

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-HOAIENG-v1.0.md`, holding:

- the AI tools in use, what each is used for, where the evidence came from and its approval status
- how far AI acts on its own, and what an agent can run and reach
- what data the tools can see
- how many recent commits are marked as AI-assisted, if you give it a repository
- a status, evidence, gap and owner for each of the ten requirements, and the controls the team relies on
- the risks this leaves, ready for `/arckit:risk`

## Usage

```text
/arckit-uk-homeoffice:uk-ho-ai-engineering 001
/arckit-uk-homeoffice:uk-ho-ai-engineering 001 --repo ../visa-checker GitHub Copilot, Claude Code
```

With `--repo`, the command finds AI tool configuration files (`copilot-instructions.md`, `CLAUDE.md`, `AGENTS.md` and the like) and counts commits that carry an AI marker such as `[AI-assisted]` or an AI co-author line. It reads files and history only, and runs nothing.

## What it asks

Three things only the team knows. Each defaults to "not confirmed", which the document records as pending:

- whether the tools are approved on the Home Office Technology Register
- what data the tools can see
- how far AI acts on its own, from suggestions only to an agent that opens pull requests

## Things it will not do

- Say a tool is approved. The Technology Register and the departmental guardrails are internal, so a tool is approved in the document only when you or a project document say so.
- Treat a low count of marked commits as proof AI was not used.
- Discourage AI use. The standard encourages it; gaps are reported as things to put in place.

## Related commands

- `/arckit-uk-homeoffice:uk-ho-segas`: the other standards, including SEGAS-00007 (dependencies) and SEGAS-00013 (testing), which AI-assisted changes must also meet
- `/arckit:adr`: record which AI tools the team uses, for what, and with which guardrails
- `/arckit:risk`: record the AI engineering risks
