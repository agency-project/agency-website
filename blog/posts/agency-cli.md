# Agency: Bring Your Own Coding Agent, Pay Up to Half as Much

Keep using Claude Code or Codex, with any model you like. Agency sits between your agent and the model and cuts the bill: by up to 49% with GPT-6 Luna, and by 23% on average across every agent and model we tested.
{: .lead }

| up to −49% | −23% | 0 |
|---|---|---|
| cost with GPT-6 Luna, on file-heavy tasks | average cost, 4 models × 3 agents | changes to your agent or model |

[Agency](https://github.com/agency-project/agency) is an open-source platform from the [UC Berkeley Sky Computing Lab](https://sky.cs.berkeley.edu/) for running, debugging, profiling and controlling AI agents. The savings come from our new paper, [System Optimizations for Cost-Efficient Agent Harnesses](https://arxiv.org/abs/2611.12122).

## How much you save

We ran Claude Code, Codex and a minimal agent with four models: GPT-6 Luna, GPT-6.1 Sol, Claude Sonnet 5.5 and Claude Opus 5.5. Each ran 100 coding tasks and 100 tasks that dig answers out of a large folder of documents.

![Paper Figure 9: Cost ratio by model and task type](figures/fig9.png)

*Fig. 9. Cost with Agency as a fraction of the cost without it, averaged over the three agents. 0.51 means you pay 51% of the original bill. No cell goes above 1: every model saves on every kind of task. The left three columns are coding benchmarks (SWE-bench, SWE-bench Pro, Terminal-Bench 2); the right four are document search (OfficeQA Pro), in a flat folder or a nested tree, with readable or random file names.*

Find your model:

| Your model | Coding tasks | Searching through files | Best case |
|---|--:|--:|--:|
| GPT-6 Luna | 4–20% less | 6–49% less | **−49%** |
| GPT-6.1 Sol | 6–14% less | 19–41% less | **−41%** |
| Claude Sonnet 5.5 | 6–11% less | 4–45% less | **−45%** |
| Claude Opus 5.5 | 5–10% less | 6–42% less | **−42%** |

- **Biggest savings when the agent has to hunt for files.** With random file names in nested folders, every model pays 34–49% less.
- **Every agent saves.** Codex costs 25% less on average and Claude Code 19% less. Every agent and model pair we tested costs 15–35% less.

## The longer the session, the more you save

Long sessions are the expensive ones, and that is where Agency saves the most.

![Paper Figure 11: Cost ratio by run size, and context growth in one run](figures/fig11.png)

*Fig. 11. Left: each square groups runs by length (tokens, across) and tool calls (up); greener means a bigger saving. Runs over 1M tokens cost 33% less, runs under 100K tokens 7% less. A few short runs cost slightly more (red), where there is little to trim. Right: in one coding task, the agent's context ends at 16.3K tokens with Agency, instead of 61.3K without.*

Real Claude Code and Codex sessions run 2–3× longer than these benchmark tasks, so we expect bigger savings in daily use. We haven't measured that yet.

## Bring your own agent

Put `agency` in front of the command and work as usual. Pair Claude Code or Codex with any model: Claude Code with GPT, Codex with Claude, or your own vLLM server.

```bash
git clone https://github.com/agency-project/agency.git && cd agency
uv sync --locked --python 3.12
uv run agency install-harnesses claude_code codex

export AGENCY_API_KEY_INPUT="your-api-key"
uv run agency --llmconfig.provider=anthropic --llmconfig.model=claude-sonnet-5-5 claude
```

- **Your setup still works:** settings, `CLAUDE.md`, MCP servers, saved conversations and `--resume`.
- **Your project stays clean:** Agency adds no files to it.
- **You see every step:** a live dashboard at `127.0.0.1:7860` shows each model request and tool call.
- **You pick the model:** OpenAI, Anthropic, Amazon Bedrock or your own vLLM server.

Swap `claude` for `codex` to run Codex. Linux only, experimental. Details in the [tutorial](https://github.com/agency-project/agency/blob/main/docs/guides/interactive-quickstart.md).

To turn on the cost savings, install their extra with `uv sync --locked --python 3.12 --extra cost-optimization`. Then use either:

- **The dashboard:** start with `--pluginconfig.server_enabled=true`, open **Plugins** at `127.0.0.1:7860`, and turn each plugin on or off while your agent runs.
- **The command line:** list the plugins when you start.

```bash
uv run agency --llmconfig.provider=anthropic --llmconfig.model=claude-sonnet-5-5 \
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

## How Agency saves

Every model call re-sends the whole conversation, so most of a long session's bill goes to re-reading it. Agency makes the agent re-read less, and call tools less often:

- **Tool Output Compaction** trims and deduplicates tool output. Agents use only 27% of what their tools return.
- **Context Garbage Collection** drops old lines the agent is unlikely to need again, only when that saves money.
- **Subtask Stack Machine** folds each finished subtask into a short record.
- **Metadata-Assisted Search** gives the agent a searchable table of its files: one query instead of many searches.
- **Tool Call Batching** asks the agent to make independent tool calls in one turn.

For how each one works, read the technical post.

Try `agency claude` or `agency codex` on your next task and tell us what works. Issues and pull requests are welcome ([CONTRIBUTING.md](https://github.com/agency-project/agency/blob/main/CONTRIBUTING.md)). If Agency is useful, star the [GitHub repo](https://github.com/agency-project/agency).
