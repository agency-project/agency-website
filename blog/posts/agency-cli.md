# Agency Can Save You up to 35% of Your Token Bill

Agency provides transparent monitoring and execution controls for agents. Using these controls, we implemented five cost-optimization techniques that reduce end-to-end LLM costs by up to 35% on your existing coding agent setup, without changing the harness or the model you use.
{: .lead }

[Agency](https://github.com/agency-project/agency) is an interposition layer between the LLM backend, the agent harness and the execution environment. Agency runs on your machine and connects your harness to the model and to its tools. This is how the Web UI can show you every model request and tool call, and how Agency applies the cost optimizations you turn on, with no change to the harness or the model. It can run in the background of an interactive agent session, such as Claude Code or Codex, or be embedded in an agentic workflow through a Python API. The techniques are described in our paper, [System Optimizations for Cost-Efficient Agent Harnesses](https://arxiv.org/abs/2611.12122).

## How much you save

We ran Claude Code, Codex and the Agency Native Harness with four models: GPT-6 Luna, GPT-6.1 Sol, Claude Sonnet 5.5 and Claude Opus 5.5. The tasks were 40 from SWE-Bench Verified, 40 from SWE-Bench Pro, 20 from TerminalBench 2, and 100 document retrieval tasks from OfficeQA. The figures below compare the cost of each run with the five techniques on against the same run without them (the baseline).

### Larger reductions on retrieval tasks with more file reading

Cost drops on every model and task type, and the most on document retrieval tasks, where the agent reads and searches through many files.

![Paper Figure 9: Cost ratio by model and task type](figures/fig9.png)

*Fig. 9. Cost ratio of the combined techniques compared to baseline runs, averaged over Claude Code, Codex and the Agency Native Harness. 0.51 means the run cost 51% of the baseline. The left three columns are coding benchmarks (SWE-bench, SWE-bench Pro, TerminalBench 2); the right four are OfficeQA document retrieval, in a flat directory or a depth-10 directory tree, with descriptive plaintext or random UUID file names.*

### Cost drops 20 to 30% per harness

Averaged across all tasks, cost drops 20 to 30% for each harness, and every model and harness pair costs less than its baseline.

![Paper Figure 8: Cost ratio per model and harness, averaged across tasks](figures/fig8.png)

*Fig. 8. Cost ratio (bars) of the combined techniques compared to baseline runs, for each model and harness, averaged across tasks. A ratio of 0.75 means the run cost 75% of the baseline. Cost ratios are 0.65 to 0.85 of the baselines. The dots show the accuracy ratio. Basic-full is the Agency Native Harness, anonymized for the paper.*

About 80% of tasks cost less with the techniques. The median cost ratio is higher than the average, so the savings are concentrated in the more expensive, longer tasks with more tool calls.

![Paper Figure 10: Per-task cost ratio distribution per model and harness](figures/fig10.png)

*Fig. 10. Cost ratio of each task, for each model and harness. The box spans the quartiles with the median as a line, and the whiskers the 5th and 95th percentiles. Below the dashed line, a task cost less than its baseline.*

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
| Cross Tool-output Pointers | Replaces duplicate lines in tool outputs with references to older outputs in context, and runs basic tool content cleanup. |
| Context Garbage Collection | Predicts future usage of existing context and prunes useless content line by line. |
| Subtask Stack Machine | Detects subtasks during agent execution and compacts each one when it finishes. |
| Metadata Assisted Search | Creates filesystem metadata databases to reduce exploratory model calls. |
| Tool-call Batching | Groups independent tool calls into fewer turns. |

Try Agency on your next task and tell us what works. Issues and pull requests are welcome ([CONTRIBUTING.md](https://github.com/agency-project/agency/blob/main/CONTRIBUTING.md)).

[Documentation](https://github.com/agency-project/agency/blob/main/docs/api/index.md) · [Paper](https://arxiv.org/abs/2611.12122) · [Examples](https://github.com/agency-project/agency/blob/main/examples/README.md) · [GitHub](https://github.com/agency-project/agency)
