# Defra AI Digital Toolkit: Triage, Scoring and Patterns

How Defra's AI Capability and Enablement team (AICE) decides whether AI suits an idea: the five questions of "Check if AI is right for your idea", how its panel scores a request against eight criteria, what happens next, and the reusable patterns it points teams to.

- **Source**: Defra Digital Service Manual, AI digital toolkit, built from <https://github.com/DEFRA/service-manual-ui> at commit `672793025` (full SHA `6727930255716b52da73372ed3c6df5468ac5c81`, 2026-12-09).
- **Built by**: `scripts/uk-defra/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
- **Not a Defra document**: ArcKit's community Defra overlay copies this text; Defra did not make, check or endorse the overlay.

## Check if AI is right for your idea

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/triage/question-1>

| # | Question | Hint |
|---|---|---|
| 1 | What is the problem? | Describe the problem, who or what it affects, and the impact it is having. |
| 2 | Who are the users and how many are affected? | For example, caseworkers, the public or internal teams. Add numbers if you can. |
| 3 | What data would this use? | Tell us the data sources, who owns them, and whether the data is complete or has known quality issues. |
| 4 | How would solving this benefit Defra and users of the services? | For example, faster decisions, smoother work or better service for citizens. |
| 5 | How have you tried to solve the problem so far? | Tell us what you have tried so far, including any AI or automation. Beginners welcome. |

## After the questions

### What happens next

A member of the AI Capability and Enablement team will read your answers and decide the best next step within five working days. That might be:

- a recommended pattern you can use today
- a hands-on session with one of our practitioners
- a referral to another Defra team better placed to help

### While you wait

You can [browse patterns, guidance and tools](https://digital.defra.gov.uk/ai-toolkit) without needing to wait for a reply.

### Contact us

If you need a quicker response, email [AICapabilityAndEnablement@defra.gov.uk](mailto:AICapabilityAndEnablement@defra.gov.uk).

## How we score a request

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/projects/how-we-score>
- **Summary**: A panel scores every request against the same 8 criteria, so we can compare them fairly.

We score against what the team sends us, any documents they attach, and the conversation we have with them. The panel talks each one through and agrees a colour.

### What the colours mean

**Green**

Strong. This part supports using AI here.

**Amber**

Not proven yet. We need to see more before we decide.

**Red**

Weak or missing. It needs a lot of work, or AI is the wrong answer.

The 8 criteria answer 4 questions.

### Is the problem worth solving?

#### Business value

Would AI make a real difference, or would a simpler fix do just as well? We score green when a team can show in numbers what AI would save them.

#### Impact on people

Who is affected, and how do we know? A green score needs research or first-hand experience behind it. A claim with nothing behind it scores red.

### Is it ready to build on?

#### Data readiness

Is the data there, and can we use it? Tidy, well understood data that we can reach scores green. Scattered across formats with no tagging, and it is a red.

#### Process stability

AI is hard to add to a way of working that keeps changing. A process mapped from start to finish, and holding still, is what green looks like. One being redesigned is a red.

### Is AI the right answer?

#### How well AI fits

Language, searching and sorting are what AI is good at, and that work earns a green. A task with one right answer every time scores red, because AI would make it less reliable.

#### Risk

What happens if it gets something wrong? Here green means low risk, so the scale runs the opposite way to the others. We look at safety first, then money, reputation and the law.

### Will it help anyone else?

#### Reuse by other teams

Could another team pick up what we build? If the work leaves behind something someone else could use, that is a green.

#### Reach across Defra

How far does it spread? Work that reaches several organisations in Defra scores green. Work that stays with the team who asked scores red.

### How we read the scores

We look at all 8 scores together. The pattern matters more than the count.

Three patterns come up often:

- The idea would help a lot of people, but the team is not ready. We come back to it later.
- The work is sound, but another Defra team is better placed to build it. We pass it on.
- Only part of the request suits AI. We take that part and refer the rest.

### What we usually see

Some patterns repeat across the requests we have scored so far.

The need is almost always real. Nearly every request scores green or amber for the people it would help, and most would help more than one team. Teams rarely bring us a problem that affects only them.

About half the time, a team can show in numbers what AI would save. The rest have a real problem with no figure attached yet. We ask for one before we score it green.

What holds a request back is usually the data. Data readiness scores red more often than anything else. The idea is sound, but the information it needs is spread out, patchy or hard to reach.

The process underneath is the next most common problem. It is hard to build AI into a way of working that is still being redesigned.

Risk sits in the middle almost every time. Almost nothing we see carries a safety risk. Almost everything puts money or trust at stake if it goes wrong.

Taken together, the ideas are worth doing and would help a lot of people. What usually holds them up is the data and the process underneath.

## Find a pattern that fits

The patterns page asks "Which of these is your team's priority right now?" and recommends a pattern for each answer.

| Priority | Pattern | Why |
|---|---|---|
| Producing higher-quality analysis on complex problems | Agent swarms | Multiple specialist agents working together tend to produce richer analysis than a single agent, especially on complex policy or strategic questions. |
| A single Defra interface to multiple AI providers | AI assistant | The team's prototype Defra-hosted AI stack lets you run multiple providers behind a single interface, with consistent guardrails and monitoring. |
| Reducing the energy use of AI workloads | Green summarisation | Smaller, local models can match cloud LLMs for short summaries. Useful when sustainability matters and the task is constrained. |
| Cutting token cost on AI calls | Token optimisation | Prompt compression techniques can reduce token cost on repeat prompts. Results vary by task; the proof of concept shows where it works and where it does not. |
| Building an AI tool tailored to a Defra role | Interaction designer plugin | A Claude Code plugin that wraps a guided arc and six leaf skills around a Defra designer's workflow. The architecture transfers to other roles too. |
| None of these, or not sure | Talk to AICE | If none of these fits, your work might be a candidate for a new pattern. Email AICE to discuss. |

## Agent swarms

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/patterns/agent-swarms>
- **Summary**: A proof of concept from the AI Capability and Enablement team.

### The problem

Complex tasks such as policy analysis need different types of expertise: researching, drafting, fact-checking and review.

A single AI agent handles these sequentially, with no way to cross-check its own work or build on separate lines of analysis. The result is often shallow and one-dimensional.

### The hypothesis

A swarm of specialist AI agents, coordinated by a central orchestrator, can produce better analysis than a single agent working alone. By giving each agent a distinct role and letting them build on each other's findings, the swarm creates richer, more thorough output.

A human approval step keeps quality under control.

### What we found

We built a managed swarm using Pydantic AI and Amazon Bedrock, the route Defra uses to reach approved models. An orchestrator directed 3 specialist agents to analyse farming policy documents:

- a **critique agent** evaluated writing clarity, structure and tone
- a **gap analysis agent** identified missing information
- an **ambiguity agent** flagged vague language and unclear requirements

The orchestrator chose which agent to engage based on the discussion, not a fixed sequence. All agents shared the full conversation history, so each could reference and build on what others found.

Adding a 'human-in-the-loop' step let reviewers approve the analysis or send it back for further work. Tool call limits prevented runaway execution.

Both matter when several agents act with some autonomy: keep a person accountable for the output, and constrain what the agents can reach.

[Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security) covers the controls to think through before agents touch anything beyond a document. If the documents hold anything sensitive, check [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) first.

### Limitations

This is a proof of concept, not a service.

We tested only 2 Claude model variants, and we have not yet defined how to benchmark the quality of the analysis the swarm produces. The UX patterns for human-supervised agent workflows also need more work.

Talk to AICE before taking anything like this into production.

### Project details

- **Duration**: January 2025 to February 2025
- **Status**: Completed
- [View the agent swarms project on GitHub](https://github.com/DEFRA/ai-spike-agent-swarm)

## AI assistant

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/patterns/ai-assistant>
- **Summary**: A proof of concept from the AI Capability and Enablement team.

### The problem

Getting AI tools into people's hands at Defra is slow and expensive.

Procurement takes time, subscription costs add up, and teams risk being locked into a single vendor. Each tool has different strengths, weaknesses and security controls, and the [tools radar](https://digital.defra.gov.uk/ai-toolkit/tools) shows how many are already in use across Defra.

It is not always clear whether staff can safely upload OFFICIAL files to a given service. The defaults are set out in [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai).

Many people across Defra want to use AI but cannot reach the most capable tools when they need them.

### The hypothesis

A Defra-hosted AI stack could give teams one platform that swaps between leading providers such as Anthropic, OpenAI and Microsoft, alongside locally hosted models.

Hosting it ourselves keeps data in approved tenancies and regions, which matters for OFFICIAL information that public consumer tools cannot take.

It would also give us one place to monitor usage, apply guardrails and enforce safe practice as Defra's use of AI grows.

This is a hypothesis we are testing, not a platform you can use yet.

### What we found

Getting this type of tool through governance is new for Defra, and that is the hard part, not the engineering.

The service must assume sensitive information could be submitted at any time, because we cannot fully control what users type in.

There is no fast route to the data access permissions and assurance an open-ended assistant needs, including a DPIA.

See [Keeping data safe](https://digital.defra.gov.uk/ai-toolkit/guidance/keeping-data-safe) and [Security](https://digital.defra.gov.uk/ai-toolkit/guidance/security), and talk to AICE early.

We are still working out how to support this safely. We are also evaluating off-the-shelf options such as Open WebUI, to see whether an existing tool gets Defra there faster than a bespoke build.

### Project details

- **Duration**: October 2025 to present
- **Status**: In progress
- [View the AI assistant project on GitHub](https://github.com/DEFRA/ai-defra-search-frontend)

## Green summarisation

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/patterns/green-summarisation>
- **Summary**: A proof of concept from the AI Capability and Enablement team.

### The problem

Earlier proofs of concept showed that large language models (LLMs) produce high-quality text summaries. But LLMs run on cloud infrastructure and consume significant energy per call.

Defra owns the government's environmental agenda, so the energy cost of AI is a real consideration here, not a footnote. See [Sustainability](https://digital.defra.gov.uk/ai-toolkit/guidance/sustainability) for how that ties to the Greening Government Commitments.

We wanted to find out whether smaller models, running locally, could do the same job at a fraction of the cost.

### The hypothesis

Non-LLM transformer models can summarise documents and meeting transcripts to a comparable standard, while using fewer resources and running locally.

We set out to answer 3 questions:

- can smaller, local models match LLM summarisation quality?
- how do we measure summary quality objectively?
- what are the cost and speed trade-offs between local models and cloud-based LLMs?

### What we found

Smaller transformer models can summarise text, but quality depends on expectations.

For concise summaries, the tested models produced shorter output that was semantically similar to the LLM baseline. They captured the core meaning.

For longer, more detailed summaries, the transformer models could not match LLMs. Their output length limits made detailed summaries impractical.

Running models locally also keeps the source text on Defra infrastructure. That suits sensitive material such as meeting transcripts, which a public consumer tool should not see.

Check the defaults in [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai) before pointing any tool at real content.

Before this approach goes further, it needs a clear way to measure whether a summary is good enough to trust.

### Limitations

This was a short spike, so the findings are early.

We tested only 2 models, and ran inference on CPU only, so the speed numbers would improve a lot on GPU.

The metrics we used, ROUGE and BERTScore, measure textual overlap but may not capture what makes a summary genuinely useful to a reader.

### Project details

- **Duration**: 8 January 2025 to 14 February 2025
- **Status**: Completed
- [View the green summarisation project on GitHub](https://github.com/DEFRA/ai-spike-green-summarisation)

## Token optimisation

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/patterns/token-optimisation>
- **Summary**: A proof of concept from the AI Capability and Enablement team.

### The problem

LLM API providers charge per token, including the models Defra reaches through Amazon Bedrock. As an AI application scales across the department, input token costs scale with it.

Large prompts also add latency and use up the available context window. Cutting token usage without losing output quality would lower running costs and energy use, which is one of the levers in [Sustainability](https://digital.defra.gov.uk/ai-toolkit/guidance/sustainability).

### The hypothesis

Prompt compression can reduce input tokens by 20 to 60% while preserving output quality.

We tested 2 approaches: caveman compression (removing stopwords such as articles and prepositions) and LLMLingua-2 (a transformer model that identifies and removes non-essential tokens). We also tested an "Oreo" structure that protects system instructions and queries while compressing only the middle content.

### What we found

Caveman compression retained higher output quality than LLMLingua-2, scoring 0.54 on METEOR and 0.88 on BERTScore compared to 0.47 and 0.87. LLMLingua-2 achieved slightly more compression but at a greater quality cost.

The Oreo structure consistently improved results for both methods. Protecting instructions and queries while compressing content gave the best balance of token savings and quality.

One finding cut against the goal. The models produced longer responses when given compressed prompts, which partially offset the input savings.

They appear to compensate for less clear input with more verbose output. So measure total tokens, input and output together, not just the input you saved.

### Limitations

This was a small test: 10 prompts on a single model, GPT-4.

The quality metrics measured textual similarity, not factual accuracy or whether the task was actually completed, so the savings could come at a cost we did not measure.

We did not run a cost-benefit analysis weighing token savings against quality loss. Before relying on compression in a real service, treat output quality as the thing to prove.

### Project details

- **Duration**: January 2025 to February 2025
- **Status**: Completed
- [View the token optimisation project on GitHub](https://github.com/DEFRA/ai-spike-token-optimisation)

## Interaction designer plugin

- **Page**: <https://digital.defra.gov.uk/ai-toolkit/patterns/interaction-designer-plugin>
- **Summary**: An AICE proof of concept. A Claude Code plugin that brings reusable AICE patterns into an interaction designer's workflow.

Give it a verbal brief and it produces a journey doc, page specs and a GOV.UK-styled HTML preview, all in one Claude Code session.

### How it works

Two surfaces, same skills underneath.

- **Orchestrator surface.** `/interaction-designer` walks through an eight-phase arc, calling the leaf skills in a curated order. Good for first-time use.
- **Leaf skills.** `/read-corpus`, `/frame-policy`, `/map-journey`, `/spec-page`, `/preview-spec`, `/wrap-up`. Invoked directly in any order. Good for power users.

A designer who knows the shape can skip the orchestrator and call the leaves directly. The artefacts produced are identical.

### What you get out

By the end of a session:

- A journey doc, from `map-journey`
- One or more page specs, from `spec-page`
- A GOV.UK-styled HTML preview per spec'd page, from `preview-spec`
- `DESIGN_HISTORY.md`, a narrative journal of decisions and reasoning that every skill appends to

The skill outputs are declarative: what was built. The journal is where the reasoning lives. The split is load-bearing.

### How to try it

The repo ships in two modes.

- **Demo mode.** Run `bin/run-demo.sh` from a clone. Claude Code launches isolated from your usual config, with a fictional designer's fixture corpus to work against. No install. Try this first.
- **Plugin mode.** Install via the local marketplace into your normal Claude Code config and run against your own design workspace. Use this once you have decided to keep it.

Both modes share the same plugin source. They differ only in how Claude Code is launched and which workspace it sees.

### Trust at commit time

No skill runs git. Each one ends by suggesting the `git add ... && git commit -m '...'` line for the designer to paste. The designer stays in control of what enters version history.

### More info

- Repo: [DEFRA/interaction-designer-layered](https://github.com/DEFRA/interaction-designer-layered) on GitHub
- Before you point `read-corpus` at real design material, check what you can feed an AI tool in [Using data with AI](https://digital.defra.gov.uk/ai-toolkit/guidance/using-data-with-ai)

## Licence

Contains public sector information licensed under the Open Government Licence v3.0 (<https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>). © Crown copyright, Department for Environment, Food and Rural Affairs (Defra).
