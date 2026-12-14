# How Agency Cuts Agent Costs Without Touching the Harness

Jongseok Park<sup>1</sup>, Jiaxiang Yu<sup>1</sup>, Eric Zhou<sup>2</sup>, Tony Hong<sup>3</sup>, Sunga Kim<sup>1</sup>, Yusuf Afifi<sup>1</sup>, Ian Wong<sup>1</sup>, Ion Stoica<sup>1</sup>, Alvin Cheung<sup>1</sup>
{: .by }

<sup>1</sup>UC Berkeley · <sup>2</sup>Northwestern University · <sup>3</sup>UIUC
{: .aff }

[Paper](https://arxiv.org/abs/2611.12122) [Code](https://github.com/agency-project/agency) [Try it](#try-it-yourself)
{: .links }

For today's models, the choice of harness barely changes how many tasks an agent solves, but it does change what the agent costs. Long agent sessions cost 10 to 100 times as much as short ones, and most of that is the model re-reading context it has already seen. We profiled agent traces, found five ways to cut that cost, and built them as system-level techniques on Agency, our harness interposition platform. They run on unmodified Claude Code and Codex.
{: .lead }

| 0.77× | 0.65–0.85× |
|---|---|
| average cost of the combined techniques | cost for every model and harness pair |

## Agency: an interposition layer for agent harnesses

Agency sits between an off-the-shelf harness and its execution environment, in the spirit of Valgrind. It captures every LLM call, child process and file access, and can modify them without changing the harness binary or the LLM backend.

![Paper Figure 7: Agency harness interposition platform architecture](figures/fig7.png)

*Fig. 7. Agency harness interposition platform architecture.*

- **Two engines.** A host engine, and a sandbox engine that runs the harness under `ptrace` and `cgroups`, connected by a Unix domain socket.
- **One format.** Provider-specific LLM call formats are translated into a shared Agency format, logged to SQLite, and passed through user hooks before they are dispatched.
- **Context rewriting by lookup table.** Message blocks are kept as a list of hashes. A hook maps chosen hashes to an empty or compressed block, and Agency applies the same mapping every time the harness sends its history.
- **Transparent.** Claude Code with Haiku 5.5, five SWE-bench Verified tasks run 100 times each with and without Agency: $0.0746 against $0.0766 per run, a −1.50% cost change (95% CI −4.69% to +2.04%).

Optimizations written once as hooks are reused across harnesses and models.

## Where agent cost goes

Each LLM call re-sends the whole context. With R, W, U and O the cache-read, cache-write, uncached-input and output tokens of a call, and p their prices, one call costs:

<div class="eq">C = p<sub>r</sub>R + p<sub>w</sub>W + p<sub>u</sub>U + p<sub>o</sub>O <i>(1)</i></div>

We studied our own benchmark runs (SWE-bench Verified, SWE-bench Pro, Terminal-Bench 2 and OfficeQA Pro) and two public datasets of real Claude Code and Codex sessions (TraceLab and FreeInference).

### Harnesses have little effect on accuracy, but a large effect on cost

![Paper Figure 1: Task accuracy and cost of each model and harness](figures/fig1.png)

*Fig. 1. Task accuracy (bars) and cost (dots) of each model and harness on 100 coding tasks. Accuracy is the ratio of runs that passed.*

**Table 2.** Baseline token usage and tool count across harnesses

| Harness | System prompt | Tool schema | Tools |
|---|--:|--:|--:|
| Claude Code | 4.1K | 8.7K | 18 |
| Codex | 6.1K | 5.3K | 21 |
| Basic-full | 3.4K | 0.82K | 6 |
| Basic-bash | 0 | 0.24K | 1 |

*Inputs tokenized using GPT-6-Luna. Claude Code 2.1.309 and Codex-cli 0.147.0.*

**Observation.** Even Basic-bash, with no system prompt and only a `bash` tool, solves about as many tasks as Claude Code and Codex. Claude Code and Codex easily reach 2× the cost of the Basic harnesses, because of their longer system prompts and tool schemas.

**Takeaway.** Harness-side optimization should target tokens and cost.

### Context reads dominate agent cost

![Paper Figure 2: LLM call cost breakdown by total token length](figures/fig2.png)

*Fig. 2. LLM call cost breakdown on benchmark and public traces across different total token lengths.*

**Observation.** A cache read costs 5–10% of new input and about 1% of output per token, but it is paid on the full context at every call. A `grep` at 100K tokens costs as much as 10K new input and 1K output tokens. The cache-read share grows with context length, from 13% to 53% of cost on benchmarks and from 30% to 73% on public traces.

**Takeaway.** Remove stale context so later calls stop paying for it. Editing the context invalidates the cache after the edit, so what to remove and when must be chosen carefully: **Context Garbage Collection**.

### Tool calls drive cost as much as context

![Paper Figure 3: Average total cost by number of tool calls and tokens](figures/fig3.png)

*Fig. 3. Average total cost of traces by their total number of tool calls and tokens on benchmark and public traces (log scales).*

**Observation.** Every tool call adds a turn, and every turn re-reads the context. At similar context sizes, runs with more tool calls cost 1.6 to 26× more. Tool calls also grow the context, so cost often grows quadratically with the number of tool calls.

**Takeaway.** Many consecutive calls don't depend on each other. Issued together in one turn, they re-read the context once instead of once per call: **Tool Call Batching**.

### Tool call outputs are information sparse

![Paper Figure 4: Tool output token usage per tool type](figures/fig4.png)

*Fig. 4. Tool output token usage breakdown per tool type, averaged over the benchmark traces. A line counts as used if the agent later refers to a value in it.*

**Observation.** The agent later uses only 27% of tool-output tokens, and more than half are never referred to again. File reads, the largest source, are 29% used. 36% of tool outputs are never used at all, yet they stay in the context until the run ends.

**Takeaway.** Remove unused output before it enters the context. Predicting what will be needed is hard, and removing the wrong line costs an extra retrieval turn: **Tool Output Compaction**.

### Filesystem search causes significant tool use

![Paper Figure 5: Share of turns and cost spent on search](figures/fig5.png)

*Fig. 5. Share of turns (bars) and cost (dots) spent on search, such as listing or pattern matching files. OfficeQA Pro in four layouts: flat or a depth-10 tree, with plaintext or UUID file names.*

**Observation.** Across the benchmark traces, search takes about 43% of turns and 28% of cost. On OfficeQA Pro, averaged over Claude Code and Codex, 57–89% of turns are searches, costing 22–50% of a run. Agents make 3–6 search turns per run in a flat directory with plaintext names, and 7–16 in a tree with UUID names. Sessions keep no memory of the corpus: 42% of directory listings repeat one another session already made.

**Takeaway.** Give the agent a way to find the right file in fewer turns: **Metadata-Assisted Search**.

### Independent subtasks bloat context

![Paper Figure 6: Subtask breadth and path length, and savings from pruning](figures/fig6.png)

*Fig. 6. Average breadth and subtask path size (left) and the average token and cost savings of parallel subtask pruning (right), by session context size. Breadth is the number of calls per depth of the turn dependency graph; path length is the number of depths.*

**Observation.** We labelled each turn with the earlier turns it depends on (using GPT-6-Luna) and replayed each subtask with only the context it needs. Sessions under 25K tokens average 1.3 calls per depth and 7 depths; sessions over 100K average 2.7 and 23. Pruning saves 8% of input tokens and 2% of cost in the shortest sessions, and 33% and 30% in the longest.

**Takeaway.** Detect subtask boundaries during normal linear execution and prune finished subtasks, without user decisions or model outputs: **Subtask Stack Machine**.

## Why compressing context often doesn't save money

Compressing context without accounting for cost is likely to have zero or negative benefit:

1. **Compression cost.** Compression only saves cache reads, but replacing context needs cache writes or model output, which cost 12.5–25× and 50–100× a cache read per token (paper Table 1).
2. **Extra turn cost.** If the agent needs information that was removed, it spends extra turns getting it back.

A compression that removes Δ tokens with N turns still to come, leaves L tokens to re-cache, spends C<sub>llm</sub> on model output and adds extra turns E, each costing C<sub>j</sub>, saves:

<div class="eq">S = p<sub>r</sub>NΔ − (p<sub>w</sub>L + C<sub>llm</sub>) − Σ<sub>j∈E</sub> C<sub>j</sub> <i>(2)</i></div>

To make S positive: remove more, remove early so more turns benefit, keep compression cheap, and avoid removing what the agent will need.

## Five techniques

Three compress the context each call re-reads; two reduce the number of turns. "Alone" is the cost ratio with only that technique on (Table 4: Basic-full, GPT-6-Luna).

### Tool Output Compaction

*Compresses context. From: tool call outputs are information sparse. Alone: 0.95× cost on coding tasks.*

![Tool Output Compaction: cross-output line pointers](figures/slide-toc.png)

*Cross-output line pointers. The third read of `run.py` repeats lines the model already saw in call #N, so the harness replaces them with pointers before the model sees the output. (From the Agency slides.)*

Compacts each tool output in the harness before the model sees it, so no cached context is invalidated and every later turn benefits. It is conservative and near-lossless: whitespace and header stripping, format-based compaction, deduplication, and **cross-output line pointers**, which replace lines repeated from an earlier output with a pointer to it. In read-edit-run loops, later outputs then show only what changed. It removes 14% of tokens on average, the lowest of the three, at zero compaction cost.

### Context Garbage Collection

*Compresses context. From: context reads dominate agent cost. Alone: 0.88× cost on coding tasks.*

![Context Garbage Collection: per-line reuse predictor](figures/slide-cgc.png)

*The per-line reuse predictor scores each line of context; lines whose reuse probability P falls below t = 0.3 are removed when the predicted saving is positive. (From the Agency slides.)*

Gradient-boosted decision trees predict each line's reuse probability P from features such as its age, unique identifiers and references, along with the number of turns remaining. Lines with P under a threshold (0.3) are candidates; the harness evaluates Equation 2 and fires only when the predicted saving is positive. Each compaction removes 47% of tokens on average, but stale context has to build up first, so it fires every 6–8 turns.

### Subtask Stack Machine

*Compresses context. From: independent subtasks bloat context. Alone: 0.94× cost on coding tasks.*

![Subtask Stack Machine: subtask boundary detector](figures/slide-ssm.png)

*The subtask boundary detector groups turns into search, edit and test phases and compacts a finished subtask into one block. (From the Agency slides.)*

Treats the context as a stack and "pops" a subtask once it is done, like a depth-first walk of the dependency graph, with no subagents or model-written task lists. Each turn is classified as setup, search, read, edit, test or execute; neighbouring turns in the same phase form a segment. Every T = 6 segments, from the subtask statistics above, the turns are replaced by one summary block that keeps the tool calls, edit outputs up to 300 characters and the last five lines of test output. Each compaction removes 91% of tokens, but it fires only about once every 20 turns, so it mainly helps long runs.

### Metadata-Assisted Search

*Reduces turns. From: filesystem search causes significant tool use. Alone: 0.68× cost on OfficeQA Pro.*

![Metadata-Assisted Search: tree walk versus one SQL query](figures/slide-mas.png)

*Left: the agent walks the directory tree with `tree`, `cd`, `ls`, `grep` and `cat`, hitting false positives. Right: one SQL query over the metadata tables returns the path. (From the Agency slides.)*

Builds SQLite tables describing the filesystem offline: a `files` table with each file's path and attributes, and an `entries` table with each line range and its metadata (function and class signatures for code; sections and headings for documents). One SQL query replaces a chain of `ls`, `find` and `grep` calls. The extractor is rule-based and needs no LLM. On OfficeQA Pro it cuts search calls by up to 80%, and agents reach the target file in 5.6 turns instead of 8.1.

### Tool Call Batching

*Reduces turns. From: tool calls drive cost as much as context. Alone: 1.02× cost on coding tasks.*

A short user prompt asks the model to issue independent tool calls in the same turn. Forcing batches in the harness or suggesting what to batch next was unreliable on smaller models and added output and turns. The prompt cuts agent turns by up to 30%, with 1.8 tool calls per batched turn on average.

The prompt used:

> **Calling tools:**
>
> - Batch as many independent parallel tool calls as you can: make every call you need whose arguments you can write now, without seeing the output of the others, in the same turn, as several tool calls in one response.
> - Examples are reading several files, searching for several names, and running one check while printing a value. Make a call in a later turn only when it needs the output of an earlier one, such as editing a file you have just read, or running a check after the edit it verifies.
> - Think what you need to know next, and ask for all of it in one turn. Don't add a call you don't need: one call is fine when you have only one thing to do.

## Results

All five techniques together, on Claude Code, Codex and Basic-full with GPT-6-Luna, GPT-6.1-Sol, Sonnet 5.5 and Opus 5.5. Tasks: 100 coding tasks (40 SWE-bench Verified, 40 SWE-bench Pro, 20 Terminal-Bench 2) and 100 OfficeQA Pro retrieval tasks in four layouts.

### Cost falls on every model and task, most on retrieval with heavy file search

![Paper Figure 9: Cost ratio by task type and model](figures/fig9.png)

*Fig. 9. Cost ratio of the combined techniques compared to baseline runs, averaged across harnesses. OQ is OfficeQA Pro, in a flat directory or a tree, with plaintext or UUID file names.*

**Observation.** With UUID names in a tree, OfficeQA Pro cost falls to 0.51–0.66× of the baseline; with UUID names in a flat directory, to 0.59–0.77×. With plaintext names in a flat directory, where the baseline already finds files cheaply, it stays at 0.81–0.96×. Coding tasks save less: 0.80–0.92× on SWE-bench, 0.82–0.95× on SWE-bench Pro and 0.90–0.96× on Terminal-Bench 2. No cell exceeds 1.

**Takeaway.** Savings follow search cost. Coding contexts hold fewer prunable tool outputs, so they compact less.

### Cost drops to 0.65–0.85× for every model and harness

![Paper Figure 8: Cost ratio for each model and harness](figures/fig8.png)

*Fig. 8. Cost ratio (bars) and accuracy ratio (dots) of the combined techniques compared to baseline runs for each model and harness, averaged across tasks.*

**Observation.** Averaged over all tasks, cost falls to 0.77× of the baseline. By harness: Basic-full 0.73×, Codex 0.75×, Claude Code 0.81×. By model, savings are largest for GPT-6-Luna (0.70×) and smallest for Opus 5.5 (0.78×).

### Savings concentrate in longer, more expensive tasks

![Paper Figure 10: Per-task cost ratio distribution](figures/fig10.png)

*Fig. 10. Cost ratio distribution of the combined techniques compared to baseline per task, for each model and harness. Boxes span the quartiles with the median as a line; whiskers mark the 5th and 95th percentiles.*

**Observation.** The median task is 8–30% cheaper (medians 0.70–0.92×), and 71% (Luna) to 83% (Sol) of tasks are cheaper. 17–29% of tasks cost more: likely tasks with little to remove, where overheads such as an index lookup or re-reading removed content outweigh the savings.

**Takeaway.** Median ratios are higher than the averages in Fig. 8, so the savings are concentrated in the more expensive, longer tasks.

### Savings grow with run length

![Paper Figure 11: Cost ratio by run size, and context growth in one run](figures/fig11.png)

*Fig. 11. Left: cost ratio by the baseline run's number of tool calls and tokens, averaged over all models and harnesses. Right: context at each model call of one SWE-bench Pro task (GPT-6-Luna on Basic-full), baseline and compacted; triangles mark Subtask Stack Machine compactions.*

**Observation.** By tool calls: tasks with up to 4 calls end at 0.94× of baseline cost, 5–15 calls at 0.76×, and 16 or more at 0.72×. By tokens: under 100K at 0.93×, 100K–1M at 0.76×, and over 1M at 0.67×. In the example run, the baseline context grows to 61.3K tokens over 92 calls; the compacted run compacts three times and ends at 16.3K, sending 2.6M prompt tokens instead of 4.0M (0.66×).

**Takeaway.** The largest reductions land on the most expensive runs. Moving right in the left panel is greener than moving up, so token reduction contributes more than tool-call reduction.

### When each technique fires

![Paper Figure 12: Turn count when each technique fires](figures/fig12.png)

*Fig. 12. Turn count when each technique fires in the combined techniques on Basic-full, as the share of runs that reached the turn in which the technique acted.*

**Observation.** Tool Output Compaction starts in the first turn and fires on 49% of coding runs and 26% of OfficeQA runs. Tool Call Batching is concentrated early on coding tasks (40% of runs in turns 1–5, 21% later), while the agent explores the repository. Metadata-Assisted Search is used in the first turn of 98% of OfficeQA runs, but rarely on coding tasks (0.2 lookups per run against 4.8): the models already know these repositories' layouts and recall files from memory. The two context-rewriting techniques fire later and less often; the Subtask Stack Machine needs six closed segments, and OfficeQA runs end after a median of 7 turns.

### Each technique alone

**Table 4.** Each technique in isolation (Basic-full, GPT-6-Luna)

| Technique | Tasks | Cache read (K) | New input (K) | Output (K) | Steps | Cost ratio |
|---|---|--:|--:|--:|--:|--:|
| Tool Output Compaction | Code | 860 → **806** | 34 → **30** | 11.1 → **11.2** | 32.0 → **32.4** | **0.95** |
| Context Garbage Collection | Code | 860 → **667** | 34 → **34** | 11.1 → **10.3** | 32.0 → **32.5** | **0.88** |
| Subtask Stack Machine | Code | 860 → **644** | 34 → **42** | 11.1 → **11.2** | 32.0 → **32.6** | **0.94** |
| Metadata-Assisted Search | OQ | 567 → **330** | 48 → **35** | 5.4 → **4.3** | 16.7 → **13.5** | **0.68** |
| Tool Call Batching | Code | 860 → **816** | 34 → **40** | 11.1 → **11.1** | 32.0 → **26.0** | **1.02** |

*Each cell is baseline → with the technique. "Code" is the 100-task SWE-bench, SWE-bench Pro and Terminal-Bench 2 set; "OQ" is the 100-task OfficeQA set. Per-run cost in USD is in the paper.*

**Observation.** Cache reads are 47% of a baseline coding run's cost, and the three context techniques save mainly there, cutting cache reads by 6%, 22% and 25%. Output barely changes. Metadata-Assisted Search has the largest single effect: 42% fewer cache reads, 27% less new input, 16.7 → 13.5 steps and 32% lower cost. Tool Call Batching removes 19% of steps but raises new input by 19% and cost by 2%: Luna adds unneeded tool calls to batch, even when the prompt says not to. The Subtask Stack Machine adds 24% new input from its summaries and from 9% more tool calls to re-fetch dropped information, but its 25% fewer cache reads outweigh that.

## Limitations

- **Pricing.** The analysis uses today's provider cost formula (Equation 1), which may change.
- **Future models.** Information-recovery steps and prompt-based turn reduction may behave differently on future models.
- **Hindsight.** The observations are measured in hindsight, so the savings they show are upper bounds; the evaluation results are a proof-of-concept baseline.
- **Short benchmarks.** Benchmark traces are 2–3× shorter than real-world traces in tokens and turns, which leaves fewer opportunities for the techniques.

## Try it yourself

Install Agency with the plugins' extra:

```bash
git clone https://github.com/agency-project/agency && cd agency
uv sync --locked --python 3.12 --extra cost-optimization
uv run agency install-harnesses claude_code codex
export AGENCY_API_KEY_INPUT="your-api-key"
```

**From the dashboard.** Start your agent with the plugin control server on:

```bash
uv run agency \
  --llmconfig.provider=anthropic --llmconfig.model=claude-sonnet-5-5 \
  --pluginconfig.server_enabled=true \
  --cwd /path/to/your/project \
  claude
```

Open the dashboard at `http://127.0.0.1:7860` and go to **Plugins**. Pick your agent, then turn each plugin on or off while it runs, and choose whether a change applies to this run only or to later runs too. Give Metadata-Assisted Search your project folder as its `root` option.

**From the command line.** Or list the plugins when you start:

```bash
uv run agency \
  --llmconfig.provider=anthropic --llmconfig.model=claude-sonnet-5-5 \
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

Swap `claude` for `codex` to use Codex. In the code, Context Garbage Collection is `mechanical_compaction`, and the Metadata-Assisted Search plugin indexes Python and Go code.

## Citation

```bibtex
@article{park2026agency,
  title   = {System Optimizations for Cost-Efficient Agent Harnesses},
  author  = {Park, Jongseok and Yu, Jiaxiang and Zhou, Eric and Hong, Tony and Kim, Sunga
             and Afifi, Yusuf and Wong, Ian and Stoica, Ion and Cheung, Alvin},
  journal = {arXiv preprint arXiv:2611.12122},
  year    = {2026}
}
```

Questions or results from your own sessions? Open an issue on [GitHub](https://github.com/agency-project/agency), and star the repo if it's useful.
