# Defra AI Digital Toolkit: Tools Radar

The 12 tools on Defra's AI tools radar, with the status the radar gives each one, and each tool's page copied whole. The status says how established a tool is at Defra, not whether it is allowed: what matters is the data put into it.

- **Source**: Defra Digital Service Manual, AI digital toolkit, built from <https://github.com/DEFRA/service-manual-ui> at commit `672793025` (full SHA `6727930255716b52da73372ed3c6df5468ac5c81`, 2026-12-09).
- **Built by**: `scripts/uk-defra/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
- **Not a Defra document**: ArcKit's community Defra overlay copies this text; Defra did not make, check or endorse the overlay.

## About the radar

> You can use any AI tool, as long as you follow the rules on what data you can put into it. See [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai).

## Radar

| Tool | Category | Status | Summary | Page |
|---|---|---|---|---|
| GitHub Copilot | assistant | Using | AI pair programmer that suggests code as you type. | <https://digital.defra.gov.uk/ai-toolkit/tools/github-copilot> |
| Microsoft 365 Copilot | assistant | Using | Defra's default AI assistant, built into Microsoft 365 and available to everyone. | <https://digital.defra.gov.uk/ai-toolkit/tools/microsoft-365-copilot> |
| AWS Bedrock | platform | Trialling | Managed service for foundation models on AWS. | <https://digital.defra.gov.uk/ai-toolkit/tools/aws-bedrock> |
| Azure AI Foundry | platform | Trialling | Microsoft's platform for building and deploying AI applications. | <https://digital.defra.gov.uk/ai-toolkit/tools/azure-ai-foundry> |
| Agent-to-Agent (A2A) | framework | Exploring | Communication framework for AI agent collaboration. | <https://digital.defra.gov.uk/ai-toolkit/tools/agent-to-agent> |
| AWS Bedrock AgentCore | platform | Exploring | Managed cloud platform for production AI agents. | <https://digital.defra.gov.uk/ai-toolkit/tools/aws-bedrock-agentcore> |
| Claude Code plugin marketplace | extension | Exploring | Extensions for Anthropic's coding agent. | <https://digital.defra.gov.uk/ai-toolkit/tools/claude-code-marketplace> |
| Git AI | extension | Exploring | Open-source AI code lineage tracker. | <https://digital.defra.gov.uk/ai-toolkit/tools/git-ai> |
| Langfuse | platform | Exploring | Monitoring and evaluation for AI applications. | <https://digital.defra.gov.uk/ai-toolkit/tools/langfuse> |
| LangGraph | framework | Exploring | Building stateful, multi-actor LLM applications as graphs. | <https://digital.defra.gov.uk/ai-toolkit/tools/langgraph> |
| Model Context Protocol (MCP) | framework | Trialling | Open standard for connecting AI assistants to data sources. | <https://digital.defra.gov.uk/ai-toolkit/tools/model-context-protocol> |
| Retrieval-augmented generation (RAG) | framework | Exploring | Combining a model with retrieved documents to ground its answers. | <https://digital.defra.gov.uk/ai-toolkit/tools/retrieval-augmented-generation> |

## GitHub Copilot

- **Status**: Using
- **Category**: assistant
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/github-copilot>

GitHub Copilot has moved to usage-based billing, replacing request limits with AI credits consumed based on token usage.

Credits are now allocated at the organisation level, meaning each user's monthly entitlement is contributed into a single shared pool of AI credits rather than being locked to individuals. This allows unused credits from one user to be used by others with higher demand, helping balance usage across teams and reduce wasted capacity. Additional charges apply once the shared AI credit pool is exhausted.

We remain firmly committed to the use of GitHub Copilot as part of our development strategy, and while high levels of adoption are expected and encouraged, usage must also be efficient, deliberate and focused on delivering value. This approach aligns with the wider direction across government, Defra and DDTS, where AI is encouraged as a means of improving efficiency and accelerating delivery.

While we build a clearer understanding through usage data insights, a temporary per-user budget has been introduced.

To view individual usage information in Visual Studio Code, click the Copilot icon in the status bar. Alternatively, you can also view it in the [GitHub user interface](https://github.com/settings/copilot/features).

The following guidance has been prepared for information to help with the responsible and efficient use of GitHub Copilot, maximise value to delivery while controlling organisational cost, and promote consistent and sustainable usage practices.

We are all still learning how to use this technology effectively, and no one is expected to get it right every time. We should continue to maximise the efficiency gains these tools can offer, so keep usage high but be more deliberate in choosing the right settings for each task.

Please share your experiences and learnings across your teams and across the Software Developer community. Use the common Teams and Slack channels, reach out to a Principal Developer or offer a demo at the Community of Practice.

### Requesting GitHub Copilot licences

A project, programme or delivery team that needs GitHub Copilot licences should follow the existing Cloud Centre of Excellence (CCoE) process.

1. Request an Azure subscription service code through [New Cloud Business Service/Application Registration](https://defra.sharepoint.com/:l:/s/def-ddts-cloud/FBGK86cyBo5PqWkyhE6U6J0B7Uw9ZoSO7feq3S9sCoypRg?nav=MTZhNDM5MjgtNmNkZC00ZDk3LTgzNmQtYjc0ZGNhOWE1OWUy).
2. Raise a [CCoE Azure/AWS Non-Production Service Request](https://defragroup.service-now.com/esc?id=sc_cat_item&sys_id=cedac95b1b224510adf0eb53b24bcb63&table=sc_cat_item) in MyPortal so a new GitHub cost centre can be created and linked to the service code, allowing costs to be recovered.

In the description field of the service request, include:

- the Azure subscription service code
- the GitHub handle of each person who needs a GitHub Copilot licence

### GitHub Copilot usage guidance

#### Key principle

Copilot should be used deliberately to support delivery, not as an unlimited exploratory tool.

#### Expected usage behaviours

- Be purposeful in usage, only use where it adds clear value
- Keep prompts focused and efficient and avoid broad or overly large prompts unless the added context is genuinely necessary
- Manage chat and session length, avoid long continuous threads
- Prefer lightweight usage, use completions where possible
- Avoid inefficient iteration, refine prompts before retrying
- Minimise unnecessary context, only include relevant files
- Use responsibly as a shared resource
- Choose an appropriate model for the task
- Use Opus only when dealing with tasks of significant complexity
- If unsure which model to use, use "Auto"
- Adjust the "Thinking Effort" setting to align with the task complexity
- Reduce the "Context Size" setting for simpler tasks
- Use instruction files and skills to aid prompts to reduce likelihood of subsequent corrective prompting

#### Not recommended

- Large, open-ended prompts
- Long-running autonomous agent sessions without need
- Repeated trial-and-error prompting
- Using high-cost features for simple tasks

#### Accountability

- Developers are responsible for efficient usage
- Admins will monitor team-level consumption

#### Final reminder

- Copilot is a valuable accelerator
- Responsible usage ensures sustainable access and scalable adoption

### Adding an approved MCP server

You can connect GitHub Copilot to an approved Model Context Protocol (MCP) server. Check the [Model Context Protocol page](https://digital.defra.gov.uk/ai-toolkit/tools/model-context-protocol) for the approved servers and the rules for using them.

Name each server exactly as follows, or it will not load: `sonarqube` or `playwright`.

How you add a server changes often, so follow the latest official guidance:

- [Add and manage MCP servers in VS Code](https://code.visualstudio.com/docs/copilot/customization/mcp-servers)
- [Adding MCP servers for GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers)

Use the configuration from the server's official documentation.

Before you use a server, follow the rules on the Model Context Protocol page for [using MCP safely](https://digital.defra.gov.uk/ai-toolkit/tools/model-context-protocol#using-mcp-safely) and [keeping tokens safe](https://digital.defra.gov.uk/ai-toolkit/tools/model-context-protocol#keeping-tokens-safe).

If a server will not connect or load, its configuration may not match what is allowed for Defra Copilot licences. Contact the AI Capability and Enablement team or a Principal Developer.

## Microsoft 365 Copilot

- **Status**: Using
- **Category**: assistant
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/microsoft-365-copilot>

Microsoft 365 Copilot is Microsoft's AI assistant for everyday work. It can draft and summarise text, answer questions and generate images, in the same way as tools like ChatGPT or Google Gemini.

Everyone in the Defra group has [Copilot Chat](https://m365.cloud.microsoft/chat), the web version included in the standard Microsoft 365 suite. You sign in with your Defra account. There is nothing to request or install.

### What data you can use with it

Copilot Chat runs inside Defra's Microsoft 365 tenant. The same security and data protection that cover your email and documents apply to it, which is what sets it apart from public tools like ChatGPT.

> What you can put into Copilot depends on your data's classification and the device you are on. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) before you use it.

### Why we are using it

Copilot is Defra's default AI tool. It is adopted across the Defra group, everyone already has it, and the AI Unit supports it and writes the guidance for using it.

### When to use it

Use Copilot Chat for everyday tasks where you would otherwise reach for a public AI tool, such as:

- drafting, rewriting or summarising documents and emails
- asking questions and exploring a topic
- generating images

For writing code, use [GitHub Copilot](https://digital.defra.gov.uk/ai-toolkit/tools/github-copilot). For building AI into a service, see the platforms and frameworks on the [tools radar](https://digital.defra.gov.uk/ai-toolkit/tools).

### More information

The AI Unit publishes the detailed guidance on SharePoint. You need a Defra account to open these links.

- [Guidance on using Copilot](https://defra.sharepoint.com/sites/mve-defra-m365copilotexperimenttrialmembersonly/SitePages/3%20Copilot%20Chat.aspx?csf=1&web=1&share=IQAyyD5JBJQCTZTY5L_FQBCEAcGc2TIX1FxK-kICzXXsJX0&e=KFvFCV)
- [AI usage guidelines](https://defra.sharepoint.com/teams/Team4303/SitePages/AI-Governance.aspx?csf=1&web=1&e=676Qtc)
- [AI training and guidance](https://defra.sharepoint.com/teams/Team4303/SitePages/AI-Training-%26-Guidance.aspx?csf=1&web=1&e=eFeBE4)
- [Microsoft Copilot community of interest](https://engage.cloud.microsoft/main/org/defra.onmicrosoft.com/groups/eyJfdHlwZSI6Ikdyb3VwIiwiaWQiOiI1MDgxMDU2MDUxMyJ9/all) on Viva Engage

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## AWS Bedrock

- **Status**: Trialling
- **Category**: platform
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/aws-bedrock>

Amazon Bedrock is a cloud service that gives you access to foundation models from companies like Anthropic, Meta and Amazon through a single API. It runs on AWS infrastructure, using the security and compliance features your account already has.

### What data you can use with it

> What you can put into Bedrock depends on your data's classification and how it is set up. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) before you use it.

### Why we are trialling it

A small number of Defra teams are using Bedrock in real delivery, with support from the AI Capability and Enablement team. The team is collecting evidence on cost, performance and operability before recommending wider use.

Talk to the team before using it in delivery. They can advise on tenancy, model choice and the controls you need in place.

Trialling is a status, not a permission. It tells you how established Bedrock is at Defra, not whether you are allowed to use it.

### When to consider it

Bedrock may be a good fit if you need:

- access to multiple foundation models from one place
- enterprise controls such as private networking, IAM, logging and guardrails
- to keep data inside AWS, where your service already runs

### Deployment options

- **Standard cloud.** Models run in AWS public cloud regions
- **Private connection.** Connect without using the public internet, using AWS PrivateLink
- **Dedicated capacity.** Reserved computing power for consistent performance
- **On your premises.** Run some models in your own data centres through EKS Anywhere

### More information

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## Azure AI Foundry

- **Status**: Trialling
- **Category**: platform
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/azure-ai-foundry>

Azure AI Foundry is Microsoft's platform for enterprise AI operations. It brings model deployment, fine-tuning and agent development into a single managed service, with access to a wide range of models from Microsoft, OpenAI, Meta and others, through a web portal at [ai.azure.com](https://ai.azure.com/) and an SDK.

### What data you can use with it

> What you can put into Foundry depends on your data's classification and how it is set up. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) before you use it.

### Why we are trialling it

A small number of Defra teams are using Foundry in real delivery, with support from the AI Capability and Enablement team. The team is collecting evidence on cost, performance and integration before recommending wider use.

Talk to the team before using it in delivery. They can advise on tenancy, model choice and the controls you need in place.

Trialling is a status, not a permission. It tells you how established Foundry is at Defra, not whether you are allowed to use it.

### When to consider it

Foundry may be a good fit if you need:

- access to OpenAI and other models through Azure
- to build and evaluate AI agents with managed tooling
- to keep data inside Azure, where your service already runs

### More information

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## Agent-to-Agent (A2A)

- **Status**: Exploring
- **Category**: framework
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/agent-to-agent>

Agent-to-Agent (A2A) is a framework for letting multiple AI agents communicate and collaborate to complete tasks they could not do on their own.

### What data you can use with it

> Whatever you build with A2A must follow Defra's data rules. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) for what you can put into each type of tool.

### Why we are exploring it

The AI Capability and Enablement team is evaluating A2A. It is not yet a recommendation either way.

Multi-agent patterns are emerging fast. A2A could become a useful way to compose specialist agents, for example one that retrieves data and another that summarises it, rather than building one large agent.

The patterns and trade-offs are still moving quickly, so talk to the team before using it in delivery.

### More information

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## AWS Bedrock AgentCore

- **Status**: Exploring
- **Category**: platform
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/aws-bedrock-agentcore>

[AWS Bedrock](https://digital.defra.gov.uk/ai-toolkit/tools/aws-bedrock) AgentCore is a managed cloud platform for running AI agents in production. It provides hosting, memory, identity and observability for agent-based services.

### What data you can use with it

> What you can put into AgentCore depends on your data's classification and how the tool is set up. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) before you use it.

### Why we are exploring it

The AI Capability and Enablement team is evaluating AgentCore. It is not yet a recommendation either way.

Running agents reliably in production is a hard problem. AgentCore is one of the platforms being assessed as a possible managed answer for teams that already run on AWS.

Talk to the team before using it in delivery.

### More information

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## Claude Code plugin marketplace

- **Status**: Exploring
- **Category**: extension
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/claude-code-marketplace>

The Claude Code plugin marketplace lets teams install third-party extensions that add tools, skills and integrations to Anthropic's coding agent.

### What data you can use with it

> What a plugin can do with your data depends on the plugin and your data's classification. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) before you use it.

### Why we are exploring it

The AI Capability and Enablement team is evaluating the marketplace. Plugins are not yet approved for delivery.

Plugins can speed teams up considerably, but they also expand the trust boundary of the agent. The team is working out which plugins are safe and how to vet them.

Talk to the team before installing plugins for delivery work. They can share which have been vetted so far.

### More information

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## Git AI

- **Status**: Exploring
- **Category**: extension
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/git-ai>

Git AI is an open-source tool that tracks which parts of a codebase were generated by AI, helping teams understand AI-assisted code lineage at review and audit time.

### What data you can use with it

> What you can put into Git AI depends on your data's classification and how the tool is set up. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) before you use it.

### Why we are exploring it

The AI Capability and Enablement team is evaluating Git AI. It is not yet a recommendation either way.

As AI-assisted development grows, knowing what was machine-generated matters for code review, audit and accountability. Git AI is one approach the team is testing.

Talk to the team before using it in delivery.

### More information

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## Langfuse

- **Status**: Exploring
- **Category**: platform
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/langfuse>

Langfuse is an open-source platform for monitoring, tracing and evaluating LLM-based applications. It captures prompts, outputs, costs and latencies so teams can debug and improve over time.

### What data you can use with it

> What you can put into Langfuse depends on your data's classification and how the tool is set up. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) before you use it.

### Why we are exploring it

The AI Capability and Enablement team is evaluating Langfuse. It is not yet a recommendation either way.

Observability is one of the team's workstreams, and Langfuse is being assessed alongside other tools to understand which best supports running AI services in Defra.

Talk to the team before using it in delivery.

### More information

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## LangGraph

- **Status**: Exploring
- **Category**: framework
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/langgraph>

LangGraph is a Python framework for building stateful, multi-actor applications with LLMs. It models work as a graph of nodes with explicit state passed between them.

### What data you can use with it

> Whatever you build with LangGraph must follow Defra's data rules. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) for what you can put into each type of tool.

### Why we are exploring it

The AI Capability and Enablement team is evaluating LangGraph. It is not yet a recommendation either way.

It offers more control than simple chains for complex workflows, and is being considered for proofs of concept where you need to model branching and human-in-the-loop steps explicitly.

Talk to the team before using it in delivery.

### More information

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## Model Context Protocol (MCP)

- **Status**: Trialling
- **Category**: framework
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/model-context-protocol>

Model Context Protocol (MCP) is an open standard from Anthropic that lets AI assistants connect to other tools and systems in a controlled way. An MCP server exposes a tool or system to the model.

We are still trialling MCP. While the trial continues, you can use a small set of low-risk MCP servers that have been approved.

> **Warning:** Only use the approved MCP servers listed on this page.

### What data you can use with it

> What you can expose through MCP depends on your data's classification. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) before you connect anything.
>
> Exclude sensitive, personal or confidential data from prompts and MCP context, and redact secrets and credentials.

### Approved MCP servers

You can use:

- [SonarQube MCP server](https://docs.sonarsource.com/sonarqube-mcp-server)
- [Playwright MCP server](https://github.com/microsoft/playwright-mcp)

Do not use any other MCP server.

### Setting up an approved server

Run approved servers locally by default. Use the configuration from the server's official documentation.

Before you use a server, turn off telemetry and usage-data collection in its configuration.

You can use a hosted version of an approved server if it follows all the guidance on this page. For example, you must be able to turn off telemetry and usage-data collection.

If you are not sure about the safest way to set up or use an approved server, [email the AI Capability and Enablement team](mailto:AICapabilityAndEnablement@defra.gov.uk?subject=Setting%20up%20an%20approved%20MCP%20server).

If you are using a Defra-provisioned GitHub Copilot licence, follow the [MCP setup instructions for Visual Studio Code and Copilot CLI](https://digital.defra.gov.uk/ai-toolkit/tools/github-copilot#adding-an-approved-mcp-server).

### Pinning the server version

A local server runs from a package or container on your machine. If your configuration always starts the latest version, a new release can change what the server does without you knowing.

Pin each server to a specific version. Do not use `latest` or leave the version out.

| Runs with | Pin it like this |
| --- | --- |
| npm | `npx -y PACKAGE@1.2.3` |
| uv | `uvx PACKAGE@1.2.3` |
| pipx | `pipx run --spec PACKAGE==1.2.3 PACKAGE` |
| Docker | `IMAGE:1.2.3` |

For a stricter Docker pin, use the image digest: `IMAGE@sha256:DIGEST`.

Before you move to a new version, read its release notes. Then update the version in your configuration.

### Using MCP safely

Never auto-approve actions: keep a human in the loop and review tool calls before they run. Do not use options that approve every tool call automatically.

Restrict access to only the repositories, projects and workspaces you need.

### Keeping tokens safe

- add servers to your user-level configuration, not to a repository
- do not commit tokens, API keys or other secrets
- use OAuth where the server supports it, so you do not have to manage a static token
- if you need a static token, such as an API key, do not write it into any MCP configuration file, even your user-level one. Use the secure options your tool provides, such as being asked for it when the server starts
- give each static token only the scopes it needs and the shortest expiry you can
- revoke and replace a static token straight away if you think it has been exposed

### Servers we are assessing

We are assessing other MCP servers, such as Atlassian. We are not expanding access yet.

### More information

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## Retrieval-augmented generation (RAG)

- **Status**: Exploring
- **Category**: framework
- **Page**: <https://digital.defra.gov.uk/ai-toolkit/tools/retrieval-augmented-generation>

Retrieval-augmented generation (RAG) is a pattern that combines a language model with a search step. The model retrieves relevant documents first, then uses them to ground its answer.

### What data you can use with it

> RAG works with your own documents, so what you can use depends on the data's classification and where it is stored. Check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) before you use it.

### Why we are exploring it

The AI Capability and Enablement team is evaluating RAG patterns. They are not yet ready for general use.

RAG can reduce hallucination and let teams use models on internal Defra knowledge that is not in the model's training data. The trade-offs sit in retrieval quality, document permissions and evaluation.

Talk to the team before using RAG in delivery. They can advise on retrieval strategy, evaluation and access controls.

### More information

For how Defra handles AI security and data, see [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) and [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe).

## Licence

Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
