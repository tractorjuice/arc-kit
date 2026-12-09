# Defra Architecture Principles Guide

> **Command**: `/arckit-uk-defra:uk-defra-principles` | **Overlay**: [UK Defra AI Overlay](uk-defra-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Adopts Defra's **DDTS doctrine** and its eight **Strategic Architecture Principles** as the architecture principles for every project in the repository.

- The doctrine is seven non-negotiables set by Defra's Chief Digital and Information Officer for Digital, Data and Technology Services, such as "Reuse before buy." and "Assume AI until proven otherwise." Defra describes it as an initial draft.
- The principles apply the doctrine to technology change: delivery-focused architecture, design for users, maximise value, clean data, connect and collaborate, secure today, empower to innovate, right tools in the right place.
- Defra's guardrails make both practical. The AI guardrails are assessed by `/arckit-uk-defra:uk-defra-ai-guardrails`.

## What it produces

`projects/000-global/ARC-000-PRIN-v1.0.md`, the global principles document that ArcKit's `principles-compliance`, `hld-review`, `dld-review`, `conformance` and `analyze` commands read. For each doctrine point and principle it holds Defra's own words, the guardrails that apply it, and validation gates a reviewer can tick. The gates are ArcKit's, and the document says so.

## Usage

```text
/arckit-uk-defra:uk-defra-principles
/arckit-uk-defra:uk-defra-principles merge
/arckit-uk-defra:uk-defra-principles replace
/arckit-uk-defra:uk-defra-principles map
```

## What it asks

Only if the repository already has principles written another way: whether to keep both (the default), replace them, or map the existing ones to Defra's. Replacing keeps the earlier version on disk. Mapping adopts none of Defra's doctrine or principles, so `/arckit:principles-compliance` checks projects against your own principles only. A document written as Map only stays Map only when you run the command again; pass `merge` or `replace` to adopt Defra's doctrine and principles later.

## Things it will not do

- Reword Defra's principles to sound like ArcKit's own, or drop their Defra-specific references such as the Core Delivery Platform.
- Present a validation gate as a Defra requirement.

## Related commands

- `/arckit:principles-compliance`: score a project against the principles
- `/arckit-uk-defra:uk-defra-ai-triage`: the doctrine's "Assume AI until proven otherwise", in practice
- `/arckit:hld-review`: check a design against the principles
