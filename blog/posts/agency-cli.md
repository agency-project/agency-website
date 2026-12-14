# Agency Can Save You up to 35% of Your Token Bill

[Agency](https://github.com/agency-project/agency) provides transparent monitoring and execution controls for agents. It runs on your machine and connects your harness to the model and to its tools. It can run in the background of an interactive agent session, such as Claude Code or Codex, or be embedded in an agentic workflow through a Python API. Based on Agency, we implemented five cost-optimization techniques that reduce end-to-end LLM costs by up to 35%, without changing the harness or the model you use. The details of these techniques are described in our paper, [System Optimizations for Cost-Efficient Agent Harnesses](https://arxiv.org/abs/2611.12122).
{: .lead }

## How much you can save

We ran Claude Code, Codex and the Agency Native Harness (Agency's own lightweight harness, with 6 tools) with four models: GPT-6-Luna, GPT-6.1-Sol, Claude Sonnet-5.5 and Claude Opus-5.5. The tasks were 40 from SWE-Bench Verified, 40 from SWE-Bench Pro, 20 from TerminalBench 2, and 100 document retrieval tasks from OfficeQA. The figures below compare the cost of each run with the five techniques on against the same run without them (the baseline).

### Larger reductions on retrieval tasks with more file reading

Cost drops on every model and task type, with larger reductions on retrieval tasks with more file reading. Fig. 9 shows the cost ratio of each model on each task, averaged over Claude Code, Codex and the Agency Native Harness; 0.51 means the cost is 51% of the original price. The left three columns are the coding benchmarks (SWE-Bench Verified, SWE-Bench Pro, TerminalBench 2). The right four are OfficeQA in four directory layouts: a flat directory or a depth-10 directory tree, with descriptive plain text or random UUID file names.

![Paper Figure 9: Cost ratio by model and task type](figures/fig9.png)

*Fig. 9. Cost ratio of the combined techniques compared to baseline runs, per model and task, averaged across harnesses.*

### Cost drops 20 to 30% per harness

Averaged across all tasks, cost drops 20 to 30% for each harness, and every model and harness pair costs less than its baseline: cost ratios are 0.65 to 0.86 of the baselines. Accuracy relative to the baseline stays relatively constant, with accuracy ratios of 0.98 for Sol, 0.97 for Sonnet and 0.99 for Opus. Luna suffers from minor degradation in accuracy to 0.93, as it cannot properly use the filesystem metadata tables due to its limited instruction-following capability.

![Paper Figure 8: Cost ratio per model and harness, averaged across tasks](figures/fig8.png)

*Fig. 8. Cost ratio (bars) and accuracy ratio (dots) compared to baseline runs, per model and harness, averaged across tasks. Basic-full is the Agency Native Harness, anonymized for the paper.*

Per task, about 80% of tasks cost less with these techniques. The median cost ratio across tasks is higher than the average cost ratio in Fig. 8, suggesting that cost reductions are concentrated in more expensive, longer tasks with more tool calls. Long agentic sessions are often the more expensive ones, and this is also where these techniques save the most.

![Paper Figure 10: Per-task cost ratio distribution per model and harness](figures/fig10.png)

*Fig. 10. Per-task cost ratio distribution, per model and harness. Boxes span the quartiles, with the median as a line; whiskers span the 5th to 95th percentiles.*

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

Agency also supports the OpenCode, Grok, Kimi and Antigravity CLI harnesses.

## How Agency saves

Many agent executions hold onto unneeded context, accumulate redundant tool outputs, and spend model calls on work that could be more efficiently handled by the system. The five techniques are implemented within Agency's interposition layer:

| Technique | What it does |
|---|---|
| Cross Tool-output Pointers | Replaces duplicate lines in tool outputs with references to older outputs in context, and runs basic tool content cleanup. |
| Context Garbage Collection | Predicts future usage of existing context and prunes useless content line by line. |
| Subtask Stack Machine | Detects subtasks during agent execution and compacts each one when it finishes. |
| Metadata Assisted Search | Creates filesystem metadata databases to reduce exploratory model calls. |
| Tool-call batching | Groups independent tool calls into fewer turns. |

Try Agency on your next task and tell us what works. Issues and pull requests are welcome ([CONTRIBUTING.md](https://github.com/agency-project/agency/blob/main/CONTRIBUTING.md)).

[Documentation](https://github.com/agency-project/agency/blob/main/docs/api/index.md) · [Paper](https://arxiv.org/abs/2611.12122) · [Examples](https://github.com/agency-project/agency/blob/main/examples/README.md) · [GitHub](https://github.com/agency-project/agency)
