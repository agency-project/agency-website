---
title: "Cut Your Coding Agent's Cost by Up to 50%"
date: 2026-12-13
category: News
description: "Coding agents waste tokens on repeated output, dead context and needless model calls. Agency fixes five of these and cuts cost 15 to 35% across Claude Code, Codex and four models."
listingTitle: "Save Your Token Bill with Agency"
summary: "Run your coding agent, such as Claude Code or Codex, through Agency and cut its cost by up to 35%."
---

Your coding agent is wasting tokens. It re-reads output it has already seen, carries context it will never use again, and spends model calls on work a simple local lookup could do, like finding the right file. Every turn re-sends the full context, so you pay for each wasted line again on every turn after it. The longer the session, the more that waste costs.

We fixed five of these problems in [Agency](https://github.com/agency-project/agency), an interposition layer that runs on your machine between your harness, the model and its tools. Agency sees every model call and tool call your agent makes, and controls how each one runs. That is where we implemented the optimizations, and they are mechanical: none of them calls another LLM, so they add no model cost of their own.

Across Claude Code, Codex and four models, cost dropped 15 to 35%, and three of the four models kept 97 to 99% of their baseline accuracy.

> **No need to change your workflow.** Keep the harness, model, settings and `CLAUDE.md` you already use. If you work in an interactive CLI like Claude Code or Codex, Agency runs behind it in your terminal. If you orchestrate agents in your own workflow, you embed Agency through its Python API.

## What your agent is doing wrong, and how we fixed it <!-- #what-your-agent-is-doing-wrong -->

Take the most common loop in a coding session: the agent edits a line, then re-reads the file to check it. Most edit tools only report that the edit applied, so to see the change in place, and to make sure it did not break the code around it, the agent reads the whole file again.

<!-- pointers -->

That fix is **Cross Tool-output Pointers**: anything the agent has already read comes back as a pointer to the earlier read, so only what changed is new.

Here are the other problems your agent runs into, and how Agency solves them.

| Problem | Why | The fix |
| --- | --- | --- |
| It holds on to context it won't use again. | Old file reads and command output stay in context long after they stop mattering. | **Context Garbage Collection** predicts which context will be needed later and prunes the rest, line by line. |
| It keeps the full trail of finished subtasks. | Once a subtask is done, the steps it took to get there are mostly dead weight. | **Subtask Stack Machine** detects subtasks as the agent works and compacts each one when it finishes. |
| It explores the filesystem one model call at a time. | Finding the right file can take many rounds of listing and searching. | **Metadata Assisted Search** builds filesystem metadata databases, so the agent finds files with fewer exploratory calls. |
| It makes one tool call per turn when it could make several. | Every extra turn re-sends the whole context. | **Tool-call batching** prompts the model to make independent tool calls together in one turn. |

All five run inside Agency as mechanical, system-level methods. No second LLM is involved, and nothing changes in your harness or model. The details are in our paper, [System Optimizations for Cost-Efficient Agent Harnesses](https://arxiv.org/abs/2611.12122).

## Results

We ran Claude Code, Codex and the Agency Native Harness (Agency's own lightweight harness, with minimal tools) with four models: GPT-6-Luna, GPT-6.1-Sol, Claude Sonnet-5.5 and Claude Opus-5.5. The tasks were 40 from SWE-Bench Verified, 40 from SWE-Bench Pro, 20 from TerminalBench 2, and 100 document retrieval tasks from OfficeQA. Every figure below compares runs with all five optimizations on against the same runs with none of them (the baseline). A cost ratio of 0.65 means the run cost 65% of the baseline.

### Every harness and model costs less <!-- #every-harness-costs-less -->

Averaged across all tasks, cost drops about 20 to 30% for each harness, and every model and harness pair costs less than its baseline. Cost ratios range from 0.65 to 0.85. Accuracy does not take a major hit: averaged over all tasks, it stays at 0.97 of baseline (the dots in Fig. 1).

![Cost ratio per model and harness, averaged across tasks](/blog/figures/fig8.png "All five optimizations on vs. baseline: cost ratio (bars) and accuracy ratio (dots), per model and harness, averaged across tasks. Basic-full is the Agency Native Harness, anonymized for the paper.")

### The longest, most expensive sessions save the most <!-- #biggest-savings-on-long-sessions -->

About 80% of tasks cost less with the fixes on. The median cost ratio is higher than the average in Fig. 1, which means the savings are concentrated in longer tasks with more tool calls. Those are the sessions that cost the most, and they are where waste piles up.

![Per-task cost ratio distribution per model and harness](/blog/figures/fig10.png "All five optimizations on vs. baseline: per-task cost ratio distribution, per model and harness. Boxes span the quartiles, with the median as a line; whiskers span the 5th to 95th percentiles.")

### File-heavy retrieval saves even more <!-- #biggest-savings-on-retrieval -->

Cost drops on every model and task type, and most on retrieval tasks that read many files. In Fig. 3, the left three columns are the coding benchmarks (SWE-Bench Verified, SWE-Bench Pro, TerminalBench 2). The right four are OfficeQA in four directory layouts: a flat directory or a depth-10 directory tree, with descriptive plain-text or random UUID file names. Each cell is averaged over Claude Code, Codex and the Agency Native Harness.

![Cost ratio by model and task type](/blog/figures/fig9.png "All five optimizations on vs. baseline: cost ratio per model and task, averaged across harnesses.")

## Try it yourself

Agency runs on your machine. Use it in **Interactive Mode**, where it runs behind an unmodified Claude Code or Codex in your terminal, or in **Agent Workflow Mode**, where you embed it in your own agent through its Python API.

### Installation

You need Python 3.12+ on Linux, Git, [uv](https://docs.astral.sh/uv/getting-started/installation/), and an API key for your model provider.

```bash
git clone https://github.com/agency-project/agency.git && cd agency
uv sync --locked --python 3.12 --extra cost-optimization
uv run agency install-harnesses
```

### Interactive Mode (Unmodified Harness TUI)

Launch your harness wrapped in Agency. For Claude Code:

```bash
export AGENCY_API_KEY_INPUT="<YOUR_API_KEY>"
uv run agency --llmconfig.model=<YOUR_MODEL_NAME> --llmconfig.base_url=<YOUR_MODEL_URL> \
  --pluginconfig.server_enabled=true claude
```

Swap `claude` for `codex`, `grok`, `kimi` or `opencode` to run those CLIs. Your settings, `CLAUDE.md`, MCP servers and `--resume` keep working, and Agency adds no files to your project. See the [interactive quickstart](https://github.com/agency-project/agency/blob/main/docs/guides/interactive-quickstart.md) for more.

### Using the Web UI

Open the Agency Web UI at [localhost:7860](http://localhost:7860/) after launching. It shows the agent overview, traces, system metrics and the plugin menu. Enable the cost optimization plugins from the plugin menu, and turn each one on or off while your agent runs. When you turn on Metadata Assisted Search, set its `root` option to your project folder.

### Agent Workflow Mode (Python API)

To embed Agency in your own agent workflow instead, see [Agent Workflow Mode](https://github.com/agency-project/agency#agent-workflow-mode-python-api) in the README.

## Citation

If you use Agency in your research, please cite [System Optimizations for Cost-Efficient Agent Harnesses](https://arxiv.org/abs/2611.12122):

```bibtex
@misc{agency2026costefficientharnesssystems,
      title={System Optimizations for Cost-Efficient Agent Harnesses},
      author={Jongseok Park and Jiaxiang Yu and Eric Zhou and Tony Hong and Sunga Kim and Yusuf Afifi and Ian Wong and Ion Stoica and Alvin Cheung},
      year={2026},
      eprint={2611.12122},
      archivePrefix={arXiv},
      primaryClass={cs.AI},
      url={https://arxiv.org/abs/2611.12122},
}
```
