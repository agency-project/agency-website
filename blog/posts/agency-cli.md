# Agency Can Save You up to 35% of Your Token Bill

Agency provides transparent monitoring and execution controls for agents. Using these controls, we implemented five cost-optimization techniques that reduce end-to-end LLM costs by up to 35% on your existing coding agent setup, without changing the harness or the model you use.
{: .lead }

[Agency](https://github.com/agency-project/agency) is an interposition layer between the LLM backend, the agent harness and the execution environment. Agency runs on your machine and connects your harness to the model and to its tools. This is how the Web UI can show you every model request and tool call, and how Agency applies the cost optimizations you turn on, with no change to the harness or the model. It can run in the background of an interactive agent session, such as Claude Code or Codex, or be embedded in an agentic workflow through a Python API. The techniques are described in our paper, [System Optimizations for Cost-Efficient Agent Harnesses](https://arxiv.org/abs/2611.12122).

## How much you save

We ran Claude Code, Codex and a lightweight harness with four models: GPT-6 Luna, GPT-6.1 Sol, Claude Sonnet 5.5 and Claude Opus 5.5. The tasks were 100 coding tasks and 100 tasks that search a large folder of documents for answers. With the combined techniques, every model and harness pair cost 15–35% less than without them.

![Paper Figure 9: Cost ratio by model and task type](figures/fig9.png)

*Fig. 9. Cost with the combined techniques as a fraction of the baseline cost, averaged across harnesses. 0.51 means you pay 51% of the original bill. No cell goes above 1: every model saves on every kind of task. The left three columns are coding benchmarks (SWE-bench, SWE-bench Pro, Terminal-Bench 2); the right four are document search (OfficeQA Pro), in a flat directory or a tree, with plaintext or random file names.*

## The longer the session, the more you save

Long sessions are the expensive ones, and that is where the techniques save the most.

![Paper Figure 11: Cost ratio by run size, and context growth in one run](figures/fig11.png)

*Fig. 11. Left: each square groups runs by length (tokens, across) and tool calls (up); greener means a bigger saving. Runs over 1M tokens cost 33% less, runs under 100K tokens 7% less. A few short runs cost slightly more (red), where there is little to trim. Right: in one coding task, the agent's context ends at 16.3K tokens with the techniques, instead of 61.3K without.*

Real-world agent traces are 2 to 3× longer than these benchmark tasks, in both tokens and turns.

## Getting started

You need Python 3.12+ on Linux, Git, [uv](https://docs.astral.sh/uv/getting-started/installation/), and an API key for your model provider.

```bash
git clone https://github.com/agency-project/agency.git && cd agency
uv sync --locked --python 3.12 --extra cost-optimization
uv run agency install-harnesses

export AGENCY_API_KEY_INPUT="<YOUR_API_KEY>"
uv run agency --llmconfig.model=<YOUR_MODEL_NAME> --llmconfig.base_url=<YOUR_MODEL_URL> \
  --pluginconfig.server_enabled=true \
  claude
```

Swap `claude` for `codex` to run Codex. Agency is fully transparent: your settings, `CLAUDE.md`, MCP servers and `--resume` keep working, and Agency adds no files to your project. Details are in the [tutorial](https://github.com/agency-project/agency/blob/main/docs/guides/interactive-quickstart.md).

Open the Agency Web UI at [localhost:7860](http://localhost:7860/). It shows the agent overview, traces, system metrics and the plugin menu. Enable the cost optimization plugins from the plugin menu, and turn each one on or off while your agent runs.

To enable them from the command line instead, list them when you launch:

```bash
uv run agency --llmconfig.model=<YOUR_MODEL_NAME> --llmconfig.base_url=<YOUR_MODEL_URL> \
  --pluginconfig.specs='[
    "plugins.cost_optimization.tool_output_compaction:ToolOutputCompaction",
    "plugins.cost_optimization.mechanical_compaction:MechanicalCompaction",
    "plugins.cost_optimization.subtask_compaction:SubtaskCompaction",
    {"name": "plugins.cost_optimization.filesystem_metadata_index:FilesystemMetadataIndex",
     "options": {"root": "/path/to/your/project"}},
    "plugins.cost_optimization.batched_tool_calls:BatchedToolCalls"
  ]' \
  --cwd /path/to/your/project \
  claude
```

Agency also supports the OpenCode, Grok, Kimi and Antigravity CLI harnesses. For LLM backends, it supports OpenAI-compatible Chat Completions (including OpenAI, vLLM, LiteLLM and OpenRouter), OpenAI Responses, Anthropic, AWS Bedrock, Google Gemini and Z.ai.

## How Agency saves

Many agent executions hold onto unneeded context, accumulate redundant tool outputs, and spend model calls on work that could be more efficiently handled by the system. The five techniques are implemented within Agency's interposition layer:

| Technique | What it does |
|---|---|
| Tool output compaction | Replaces duplicate lines in tool outputs with references to older outputs in context, and runs basic tool content cleanup. |
| Context garbage collection | Predicts future usage of existing context and prunes useless content line by line. |
| Subtask stack machine | Detects subtasks during agent execution and compacts each one when it finishes. |
| Metadata-assisted search | Creates filesystem metadata databases to reduce exploratory model calls. |
| Tool call batching | Groups independent tool calls into fewer turns. |

Try Agency on your next task and tell us what works. Issues and pull requests are welcome ([CONTRIBUTING.md](https://github.com/agency-project/agency/blob/main/CONTRIBUTING.md)).

[Documentation](https://github.com/agency-project/agency/blob/main/docs/api/index.md) · [Paper](https://arxiv.org/abs/2611.12122) · [Examples](https://github.com/agency-project/agency/blob/main/examples/README.md) · [GitHub](https://github.com/agency-project/agency)
