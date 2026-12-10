# Defra AI Digital Toolkit: Deliver with AI

The rules Defra's AI Capability and Enablement team (AICE) sets for digital delivery teams building with AI: the "Deliver with AI" page and its 8 guidance pages, each copied whole. Page headings are the rules commands quote; quote them exactly.

- **Source**: Defra Digital Service Manual, AI digital toolkit, built from <https://github.com/DEFRA/service-manual-ui> at commit `672793025` (full SHA `6727930255716b52da73372ed3c6df5468ac5c81`, 2026-12-09).
- **Built by**: `scripts/uk-defra/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
- **Not a Defra document**: ArcKit's community Defra overlay copies this text; Defra did not make, check or endorse the overlay.

## Index

| Group | Page | Link | Sections |
|---|---|---|---|
| Choose tools and use data | Choosing a tool | <https://digital.defra.gov.uk/ai-toolkit/guidance/choosing-a-tool> | 5 |
| Choose tools and use data | Using data with AI | <https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai> | 7 |
| Choose tools and use data | Keeping data safe | <https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe> | 8 |
| Choose tools and use data | Working with AI agents | <https://digital.defra.gov.uk/ai-toolkit/guidance/working-with-agents> | 5 |
| Use AI responsibly | Security | <https://digital.defra.gov.uk/ai-toolkit/guidance/security> | 8 |
| Use AI responsibly | Ethics | <https://digital.defra.gov.uk/ai-toolkit/guidance/ethics> | 5 |
| Use AI responsibly | Sustainability | <https://digital.defra.gov.uk/ai-toolkit/guidance/sustainability> | 4 |
| Use AI responsibly | Report an AI incident | <https://digital.defra.gov.uk/ai-toolkit/guidance/report-an-ai-incident> | 4 |

## Deliver with AI

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/deliver-with-ai>
- **Summary**: This guidance is for digital delivery teams building with AI on Defra services. It is run by the AI Capability and Enablement team (AICE).

It applies the [AI Playbook for the UK Government](https://www.gov.uk/government/publications/ai-playbook-for-the-uk-government) to the way Defra delivers, so the rules here line up with the 10 principles all government teams follow.

**Not a digital delivery team? Find where your work fits**

Several teams across Defra work on AI. If your work is closer to one of these areas, start there instead.

- **AI training for all staff.** Civil Service Learning courses and safe-use guidance. Complete this before using AI on Defra work. See the [AI training and guidance page on SharePoint](https://defra.sharepoint.com/teams/Team4303/SitePages/AI-Training-%26-Guidance.aspx?web=1).
- **AI policy and governance.** Defra-wide policy on what is allowed and what needs sign-off. See the [AI governance page on SharePoint](https://defra.sharepoint.com/teams/Team4303/SitePages/AI-Governance.aspx).
- **Core Delivery Platform (CDP) and Amazon Bedrock.** Approved models, guardrails and cost controls for the Defra Bedrock integration. See the [CDP documentation](https://portal.cdp-int.defra.cloud/documentation).
- **AI in arm's length bodies.** Environment Agency, Natural England, APHA, RPA, MMO and others run their own AI work. Check your organisation's own guidance first.

Still not sure? Email AICE at [AICapabilityAndEnablement@defra.gov.uk](mailto:AICapabilityAndEnablement@defra.gov.uk?subject=Where%20does%20my%20AI%20work%20fit) and we will point you to the right place.

### Choose tools and use data

- [Choosing a tool](https://digital.defra.gov.uk/ai-toolkit/guidance/choosing-a-tool). Check a tool is approved, turn on privacy settings, spot the AI hidden in everyday tools.
- [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai). What you can put where, by data classification.
- [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe). Classification, where your data goes, and removing personal data.
- [Working with AI agents](https://digital.defra.gov.uk/ai-toolkit/guidance/working-with-agents). What teams have learned about agent identity, tools, evaluation and observability.

### Use AI responsibly

The responsibility side of using AI at Defra. Use these alongside the rules above, not after.

- [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security). Keeping AI-generated code, secrets and your environment secure.
- [Ethics](https://digital.defra.gov.uk/ai-toolkit/guidance/ethics). Accountability, bias, transparency and public trust.
- [Sustainability](https://digital.defra.gov.uk/ai-toolkit/guidance/sustainability). Using AI in proportion to the task.
- [Report an AI incident](https://digital.defra.gov.uk/ai-toolkit/guidance/report-an-ai-incident). What to do if data has been shared with AI inappropriately.

### Where else to look

- [Find a tool](https://digital.defra.gov.uk/ai-toolkit/tools). The tools radar.
- [Use AI patterns](https://digital.defra.gov.uk/ai-toolkit/patterns). Reusable proofs of concept from Defra teams.

## Choosing a tool

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/guidance/choosing-a-tool>
- **Group**: Choose tools and use data
- **Summary**: How to choose an AI tool at Defra. Check the radar, follow the data rules and turn on privacy settings.

### Check you need AI

Before you pick an AI tool, check that a simpler option would not do the job better. A search, a formula or a script is often faster, cheaper and more reliable.

### Check the radar

The [tools radar](https://digital.defra.gov.uk/ai-toolkit/tools) shows the AI tools teams across Defra are using, trialling and exploring. Use it to see what colleagues are working with and how established each one is.

You can use any AI tool, as long as you follow the rules on what data you put into it. The status tells you how established a tool is at Defra, not whether you are allowed to use it:

- **Using.** Used by teams across Defra today.
- **Trialling.** Being trialled with some teams before wider use.
- **Exploring.** Being looked at by the AI Capability and Enablement team (AICE). Not yet a recommendation either way.

A tool that is not on the radar is not banned. It just has not been looked at yet. Talk to AICE if you would like advice on one.

### Check what data you can use

What matters is the data you put in, not the tool itself.

Before you use any tool, check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) for what you can put into each type of tool.

### Turn on privacy settings

Turn on privacy settings before using any AI assistant on Defra work.

Privacy settings stop your code and data being stored on AI providers' servers, and stop your data being used to train AI models. In practice this means turning off model training and chat history.

Check the tool's own settings for how to do this, and ask AICE if you are not sure.

### AI is hidden in tools you already use

AI is built into many everyday tools, and it is not always obvious. The same rules apply whenever a tool can see Defra data. Watch for:

- Microsoft Copilot, which is on by default in Windows and Office
- meeting note-takers in Teams or Zoom, and tools like Granola
- AI features in Slack, Miro and Mural
- browser extensions and desktop assistants that can read your screen or files

## Using data with AI

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai>
- **Group**: Choose tools and use data
- **Summary**: What data you can put into an AI tool depends on its classification and the type of tool.

### How to read this table

This table shows the default position for each combination of data and tool type. It is a starting point, not a substitute for judgement.

- A **Yes** means allowed, sometimes only when a condition is met. Read the condition.
- A **No** means do not do it.
- Some cells carry a condition, like privacy settings or a Data Protection Impact Assessment (DPIA). The conditions are explained below the table.
- If your situation does not fit a row, or you are unsure, stop and check before you proceed.

### What you can put where

*What data you can put into different types of AI tool*

| Your data | Public consumer tool | Enterprise tool in Defra tenant | Defra-hosted |
|---|---|---|---|
| Public or open | **Yes** | **Yes** | **Yes** |
| OFFICIAL | **Yes**, with privacy settings on | **Yes** | **Yes** |
| OFFICIAL-SENSITIVE | **No** | **Yes** | **No** |
| Personal data | **No** | **DPIA required** before use | **No** |
| SECRET (SEC2 or SEC3) | **No** | **No** | **No** |

### What the conditions mean

- **With privacy settings on.** Model training and chat history are turned off. See [Choosing a tool](https://digital.defra.gov.uk/ai-toolkit/guidance/choosing-a-tool).
- **DPIA required.** The assessment must be completed and signed off before any processing begins. For personal data, the DPIA route is for a service you are building to process it, not a way to paste it into an everyday tool. For everyday use, remove personal data first. [Start the AI DPIA screening](https://forms.office.com/pages/responsepage.aspx?id=UCQKdycCYkyQx044U38RAjG4bU8jIdlOvpH2L94GfqZUQUFDOTMwWk00WEtWU1RUNlNPRjRMVk01OSQlQCN0PWcu&route=shorturl).
- **The defaults can move.** A specific data set or use case may need more or fewer controls.

### What the tool types mean

The type of tool decides what data you can use with it. Check which type you are using.

- **Public consumer tool.** A tool anyone can use over the internet on a free or personal account, like the free tier of ChatGPT. Your data may leave the UK and train the model unless you turn that off.
- **Enterprise tool in the Defra tenant.** A tool you use through your Defra account in Microsoft 365, like [Microsoft 365 Copilot](https://digital.defra.gov.uk/ai-toolkit/tools/microsoft-365-copilot). Defra's data boundary and security controls apply.
- **Defra-hosted.** A model running on infrastructure Defra controls, like Azure OpenAI or Bedrock in a Defra tenancy. It is not self-serve for OFFICIAL-SENSITIVE or personal data, so talk to the AI Capability and Enablement team (AICE) first.

### Which device you can use

Your device matters as much as the tool. The rules here assume a Defra-managed device, such as a Defra laptop or virtual desktop.

On a personal or business device that Defra does not manage, sometimes called bring your own device or BYOD:

- you can use approved AI tooling with public or OFFICIAL information
- you must never put OFFICIAL-SENSITIVE content or personal data into an AI tool

OFFICIAL-SENSITIVE content and personal data are only allowed on a Defra laptop or virtual desktop, through Microsoft 365 Copilot in the Defra environment.

If you are unsure what your device allows, stop and ask AICE.

### If you do not know how your data is classified

Ask your project's information asset owner, or talk to AICE. If you do not know who your information asset owner is, your delivery manager or service owner can tell you. Do not proceed until you know.

### What to do next

For data handling rules in detail, see [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## Keeping data safe

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe>
- **Group**: Choose tools and use data
- **Summary**: Two things decide whether you can use Defra data with AI: how it is classified, and whether it contains personal data. The rules on personal data are mandatory.

### Use AI tools on OFFICIAL data only by default

The default position is that you only use AI tools on source material classified as OFFICIAL.

OFFICIAL-SENSITIVE and personal data are permitted only in specific tools, and only with the approvals on this page. The [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) matrix shows exactly what you can put where.

Do not use AI tools with SECRET or TOP SECRET material.

If you are unsure about the classification of your source material, stop and ask your information asset owner before proceeding.

### Where your data goes

Generative AI tools send your prompts and content to models hosted by external providers. Depending on the tool, that data may be routed to:

- Anthropic
- OpenAI
- Microsoft, including Microsoft 365 Copilot and Azure OpenAI
- Google
- Amazon, through Bedrock
- another provider

Some tools can be configured to use approved cloud platforms, for example [AWS Bedrock](https://digital.defra.gov.uk/ai-toolkit/tools/aws-bedrock) or [Azure AI Foundry](https://digital.defra.gov.uk/ai-toolkit/tools/azure-ai-foundry). These keep data in regions and tenancies that meet UK government requirements.

For what you can put into a specific tool, see [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai).

### Remove personal data from anything you put in

You must remove all personal data from anything you put into an AI tool to help you work. This is non-negotiable. Personal data is sometimes called personally identifiable information (PII).

That includes:

- transcripts of interviews or user research sessions
- screenshots and screen recordings
- log files and diagnostic data
- emails, tickets and free-text fields
- test data taken from production
- configuration files and connection strings

The one exception is a service you are building to process personal data as a designed feature. That needs a Data Protection Impact Assessment (DPIA), completed and signed off before any processing begins. [Start the AI DPIA screening](https://forms.office.com/pages/responsepage.aspx?id=UCQKdycCYkyQx044U38RAjG4bU8jIdlOvpH2L94GfqZUQUFDOTMwWk00WEtWU1RUNlNPRjRMVk01OSQlQCN0PWcu&route=shorturl).

It is not a shortcut to pasting personal data into an everyday tool.

### What counts as personal data

Personal data is any data that could identify a specific individual, alone or in combination with other data. That includes:

- names
- email addresses, phone numbers and physical addresses
- usernames and customer IDs that link to a person
- IP addresses and device identifiers
- date of birth and other identifiers
- photographs of identifiable people

Some types are sensitive personal data, for example health, biometric or financial data, and need extra protection on top of the general rules.

### Removing personal data is your team's responsibility

Whichever tool or process you use to remove personal data, someone on the team must verify the output before it enters the pipeline or gets committed to version control.

If you process screenshots, replace real names and identifiers with fake equivalents before the screenshot is shared with the model.

Some assistants offer plugins that do this automatically. Treat them as a best effort. The team is still responsible for checking that no real personal data remains.

Verify that no personal data remains in:

- curated transcripts
- HTML mockups generated from screenshots
- test data and fixtures
- any file you commit to a public or shared repository

### Source code can contain personal data too

It is not just transcripts and screenshots. Source code itself can contain personal data through:

- configuration files with real email addresses or names
- connection strings with usernames
- test data hard-coded into tests
- sample payloads in API documentation

Review source code before committing it to a repository the AI will read.

### If you find personal data in an output

Remove it immediately and do not commit the affected file. Then follow [Report an AI incident](https://digital.defra.gov.uk/ai-toolkit/guidance/report-an-ai-incident), which sets out the steps and the deadline for reporting a personal data breach.

### When in doubt, stop

If you are not sure about a classification or how to handle data, do not proceed. Ask the AI Capability and Enablement team (AICE).

Where this guidance and wider Defra policy seem to conflict, Defra policy takes precedence.

## Working with AI agents

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/guidance/working-with-agents>
- **Group**: Choose tools and use data
- **Summary**: An AI agent uses tools and data to carry out a task with limited human steering. Building one is new ground at Defra, so this page shares what teams have learned so far.

### How agents handle identity and data

An agent never holds credentials or secrets. Identity is managed outside the agent, and only data is passed to it during a task, never keys.

An agent can only reach data the signed-in user is allowed to see. Access is enforced by the user's own identity.

A user without permission to a SharePoint site, for example, cannot retrieve its content through an agent, and a user with permission can. This is least-privilege by design.

Conversation state can be held for a single session, or kept for longer if you configure it. Decide what you actually need before you build.

### Connecting an agent to data and tools

An agent is only useful if it can reach external data or tools. There is more than one way to connect it.

- **Model Context Protocol (MCP).** A standard way to expose tools and data to an agent. See [Model Context Protocol](https://digital.defra.gov.uk/ai-toolkit/tools/model-context-protocol).
- **Direct function calls.** The agent calls a function you define.
- **Structured prompts or payloads.** You pass the agent the data it needs in a fixed shape.
- **Code execution.** The agent runs code, for example a Python tool, to fetch or process data.

You do not always need MCP. Pick the simplest approach that does the job.

If you do use MCP, only use the approved MCP servers. The rules are on [Model Context Protocol](https://digital.defra.gov.uk/ai-toolkit/tools/model-context-protocol).

Whatever you choose, the data rules still apply. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe) before an agent touches real content.

An agent that can act on its own output raises the stakes, so keep a human approval step before anything writes to a system. See [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security).

### Check your agent against expected answers

Test an agent with evaluations: structured tests that compare its output to answers your subject matter experts agree are correct. A large language model (LLM) can act as the judge, and you run the tests across many cases to set a baseline.

Two kinds are worth running:

- **Answer correctness.** Is the output right, compared to the expected answer?
- **Behaviour validation.** Did the agent use the right tools and data to get there?

Evaluations let you see whether a change improved the agent or quietly broke something else. Without them, you are guessing.

### See what your agent is doing

When an agent gives a wrong answer, you need to see how it got there. Agent platforms provide logs and traces that show each step the agent took.

Use them to find where it went wrong, then improve the prompt, the tools or the design. Treat this as a normal part of building, not an afterthought.

### Before you pick a platform

The AI Capability and Enablement team (AICE) is evaluating agent platforms, including AWS AgentCore and Microsoft Foundry, alongside extensions to the Core Delivery Platform. No platform is settled yet, and what is available changes often.

Talk to AICE before you commit to one, and we will tell you what is working today and what is not yet ready.

## Security

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/guidance/security>
- **Group**: Use AI responsibly
- **Summary**: AI-generated code can contain security vulnerabilities. Treat all AI output with the same scrutiny you would apply to any third-party contribution.

AI-authored code is held to the same standard as anything else you ship. It must clear the same Defra security gates as hand-written code, and an AI feature still faces a service assessment.

### Review for known vulnerabilities

AI models may produce code with common security flaws such as injection attacks, insecure deserialisation, or broken access controls. Review generated code against the OWASP Top 10 and other relevant security benchmarks.

### Check for embedded credentials

AI sometimes hardcodes API keys, passwords, or tokens into generated code. Always scan output for secrets before committing. Keep the secret scanning in your Core Delivery Platform (CDP) pipeline switched on so this is caught automatically.

### Stop AI coding tools reading secrets

AI coding assistants index your whole project directory, which means they can read `.env` files, credentials and config. Add an ignore file so the assistant skips anything sensitive:

- GitHub Copilot: `.github/copilot-ignore`

The same applies to any tool that can read your files or terminal, not just chat windows where you paste text.

### Use static analysis

Run SonarQube, Defra's static analysis gate, on all AI-generated code. It catches security issues that manual review might miss. AI-authored code must pass it before merge.

### Scan dependencies

AI may suggest packages that are outdated or have known vulnerabilities. Use Software Composition Analysis (SCA) tools to check every dependency. Keep libraries up to date and remove unused packages.

### Protect your development environment

Prevent credential leakage by using environment variables and secret management tools. Limit IDE plugins and extensions to trusted vendors. Limit AI tools that require broad access to your codebase or environment.

### Treat AI output as untrusted input

Prompt injection, where hidden instructions are buried in the content an AI reads, cannot be fully fixed. The National Cyber Security Centre advises reducing its impact rather than relying on a mitigation that solves it.

Never let raw AI output trigger a privileged action on its own. Keep a human approval step between the model and anything that writes to a database, runs a command, or merges code.

### Human review remains essential

Automated tools catch a lot but not everything. A human review of AI-generated code remains essential. For security-critical paths, a second reviewer is required.

## Ethics

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/guidance/ethics>
- **Group**: Use AI responsibly
- **Summary**: Using AI responsibly means staying accountable, preventing harm, and protecting people's data. These principles apply to every project.

### Stay accountable

You are responsible for everything AI produces on your behalf. If the output is wrong, biased, or harmful, the responsibility sits with you and your team.

Do not treat AI as an authority. Treat it as a tool you must supervise.

### Prevent bias

AI models reflect the data they were trained on, which can include biases.

Test your AI outputs with diverse scenarios and edge cases. For a Defra service that means testing Welsh-language and assisted-digital users, not just the mainstream path.

Look for patterns that disadvantage particular groups. Challenge assumptions in the training data and in your prompts.

### Protect data

Follow UK GDPR and the Data Protection Act 2018.

Use only approved tools that meet Defra's security standards. Do not enter sensitive, personal or classified data into public AI tools.

The mechanics, including when a Data Protection Impact Assessment is needed, live in [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

### Ask these 5 questions

Before using AI on a task, ask yourself these 5 questions:

1. **Does this serve a genuine user need?** AI should solve real problems, not be used for its own sake.
2. **Can I explain how this works?** You should be able to describe what the AI does and why you trust its output.
3. **Am I prepared to accept responsibility?** If something goes wrong, you must own the consequences.
4. **Have I considered bias?** Think about who could be affected and whether the output could be unfair.
5. **Does this protect people's data?** Confirm that no sensitive information is exposed or mishandled.

If you cannot answer "yes" to all 5, change your approach.

### Public trust and transparency

Government services depend on public trust. AI introduces new ways for that trust to be lost, through unexplainable decisions, biased outputs or mishandled data. Be transparent about where AI is used in services that affect citizens.

If your tool significantly influences a decision with a public effect, or interacts directly with the public, you must publish a record in the [Algorithmic Transparency Recording Standard (ATRS)](https://www.gov.uk/government/collections/algorithmic-transparency-recording-standard-hub). This is mandatory across central government.

Talk to the AI Capability and Enablement team (AICE) if you are not sure whether your tool is in scope.

## Sustainability

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/guidance/sustainability>
- **Group**: Use AI responsibly
- **Summary**: How to reduce the energy AI uses. Smaller models, fewer calls and shared infrastructure.

For more detail, read the [AI sustainability actions](https://digital.defra.gov.uk/digital-sustainability/actions/ai) in Defra's digital sustainability guidance.

### Use the smallest model that meets your needs

Larger models use more energy per request. If a lightweight model can do the job, use it, and default to the smallest model that meets the need.

### Use AI only when it is the best option

Not every problem needs AI. If a rule, a search or a simple script does the job, use that instead. Use AI only where a simpler tool cannot.

### Cache results

If you make repeated similar requests, cache the responses. This avoids unnecessary duplicate calls to the model and reduces both cost and energy consumption.

### Share models across teams

Avoid every team running their own large-model jobs in parallel. Coordinate at the service level so a single model run can serve multiple teams' needs.

## Report an AI incident

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/guidance/report-an-ai-incident>
- **Group**: Use AI responsibly
- **Summary**: If you think Defra data may have been shared with an AI tool inappropriately, treat it as an incident and report it straight away.

> **Warning:** Report first, investigate after. Do not wait until you are sure.

You will not be penalised for reporting in good faith. The risk of not reporting is far greater than the risk of over-reporting.

### What counts as an incident

Report it if you, or someone on your team, may have:

- put OFFICIAL-SENSITIVE content into a public consumer AI tool
- put any personal data into any AI tool
- used an AI tool that had model training or chat history left switched on
- given an AI tool access to files or systems holding Defra data without authorisation
- shared AI-generated output that contained sensitive or incorrect information about real people or systems

If you are not sure whether something counts, report it anyway. Someone will help you work out whether it matters.

### What to do

Follow these steps as soon as you realise an incident has happened, or might have happened.

1. **Stop using the AI tool immediately.**
2. **Do not delete or change anything.** The people handling the incident need to see clearly what happened.
3. **Tell your line manager and your team's information asset owner.** Give a short description of what happened and what data was involved.
4. **Report it through your organisation's security incident process.** If you are not sure what that is, your line manager or information asset owner can tell you.

Your line manager and information asset owner will assess how serious it is and decide whether to escalate, including to your organisation's information security team.

### If the incident involved personal data

Personal data needs extra care. As well as the steps above, follow the guidance in [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe) to remove the data and check nothing else is affected.

A personal data breach may need to be reported to the Information Commissioner's Office within 72 hours, so do not delay.

### Prevent the next one

Most AI incidents come from a tool seeing data it should not.

[Choosing a tool](https://digital.defra.gov.uk/ai-toolkit/guidance/choosing-a-tool) covers privacy settings and the everyday tools that have AI built in. [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) sets out what you can put where.

Check both before you start.

## Licence

Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
