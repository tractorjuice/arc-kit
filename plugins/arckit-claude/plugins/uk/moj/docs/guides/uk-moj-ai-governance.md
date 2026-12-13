# MoJ Engineering AI Governance Guide

> **Command**: `/arckit-uk-moj:uk-moj-ai-governance` | **Overlay**: [UK Ministry of Justice Overlay](uk-moj-overlay.md) | **Origin**: Community-contributed, experimental

## Purpose

Assesses an AI system, model or engineering tool against the Ministry of Justice's Engineering AI Governance Framework, which "must be used to guide all AI initiatives, including AI systems, models and tooling". The framework sets seven principles of responsible AI, names who is accountable, limits engineering teams to approved AI tools, and sets practices for building, testing, deploying and monitoring AI. It also says: "All new AI-enabled systems, models or tooling must be presented in the Solution Surgery, followed by a formal presentation at the Technical Design Authority (TDA). The TDA *must* sign off the project before it can be launched."

## What it produces

`projects/{NNN}-<slug>/ARC-{NNN}-MOJAIGOV-v1.0.md`, holding:

- what is assessed, in the framework's terms: an AI system, an AI model or AI tooling
- the route to launch: Solution Surgery, TDA presentation, TDA sign-off, and the TDA's approval for any personal or sensitive security data
- a tools register of every AI tool used to build the subject, and every AI service inside it, against the framework's list of approved tools
- the accountable roles, by role, never by name
- a status, evidence and gap for each of the framework's 27 assessable items
- the five kinds of test the framework asks for before deployment: performance, fairness, stress and scenario, adversarial, and human review of results

The risk level, which sets how often the subject is audited, is the risk and compliance officer's call, so the document says what points to it and leaves it pending.

## Usage

```text
/arckit-uk-moj:uk-moj-ai-governance 001
/arckit-uk-moj:uk-moj-ai-governance 001 --subject tool --repo ../case-service
```

## What it asks

At most two things, and only what the documents leave open:

- what is assessed (a system, a model or tooling), defaulting to what the documents point to
- which of these the team can rule out: interacting with the public or influencing outcomes for individuals, informing high-stakes decisions, taking in personal or sensitive security data, using a third-party AI service or pre-trained model. Anything not ruled out is treated as present

## ArcKit itself

The framework's approved tools list, "As of December 2025", is Copilot Chat (secure version), Microsoft Copilot 365, ChatGPT Enterprise and GitHub Copilot. Claude Code, which runs ArcKit, isn't on it. The tools register records that plainly and leaves its confirmation pending with your AI governance champion. The list may have changed since: the framework is reviewed every three months.

## Things it will not do

- Record the TDA's sign-off, or a tool's approval, unless your documents or you say so.
- Set the risk level.
- Copy a secret or personal data from a repository into the document.

## Related commands

- `/arckit-uk-moj:uk-moj-tda`: the TDA submission AI-enabled work needs before launch
- `/arckit:ai-playbook`: the AI Playbook for the UK Government
- `/arckit:atrs`: an Algorithmic Transparency Recording Standard record
- `/arckit:dpia`, `/arckit:secure` and `/arckit:mlops`: the DPIA, threat model and model operations the items point to
