import { useLayoutEffect, useRef, useState } from 'react'
import logo from './agency-logo.png'
import githubIcon from './logos/github-mark.svg'
import agencyDemo from './agency-demo.webp'
import { InterpositionDiagram } from './InterpositionDiagram'

import { docs, repository, paper } from './links'
import './homepage.css'
import './readme.css'

const examples = 'https://agency-project.github.io/Agency/examples/'
const costPassesPr = repository + '/pull/114'

const install = `git clone https://github.com/agency-project/Agency.git
cd agency
uv sync --locked --python 3.12
agency install-harnesses`

const interactive = `export AGENCY_API_KEY_INPUT="<YOUR_API_KEY>"

uv run agency --llmconfig.model=<YOUR_MODEL_NAME> --llmconfig.base_url=<YOUR_MODEL_URL> <harness>

# e.g., Claude Code
uv run agency --llmconfig.model=<YOUR_MODEL_NAME> --llmconfig.base_url=<YOUR_MODEL_URL> claude

# e.g., Codex
uv run agency --llmconfig.model=<YOUR_MODEL_NAME> --llmconfig.base_url=<YOUR_MODEL_URL> codex`

const workflow = `export OPENAI_API_KEY="your-api-key"
export OPENAI_MODEL="your-model-name"

uv run python examples/quickstart.py`

const citation = `@misc{agency2026costefficientharnesssystems,
      title={System Optimizations for Cost-Efficient Agent Harnesses},
      author={Jongseok Park and Jiaxiang Yu and Eric Zhou and Tony Hong and Sunga Kim and Yusuf Afifi and Ian Wong and Ion Stoica and Alvin Cheung},
      year={2026},
      eprint={2611.12122},
      archivePrefix={arXiv},
      primaryClass={cs.AI},
      url={https://arxiv.org/abs/2611.12122},
}`

const passes = [
  ['Cross-tool Pointers', 'Replace any duplicate lines in tool outputs with references to older outputs in context. Also run basic tool content cleanup.'],
  ['Context garbage collection', 'Predict future usage of existing context and prune useless content line-by-line.'],
  ['Subtask stack machine', 'Automatically detect subtasks during agent execution and compact when finished.'],
  ['Metadata-assisted search', 'Automatically create filesystem metadata databases to reduce exploratory model calls.'],
  ['Tool call batching', 'Groups independent tool calls into fewer turns.'],
]

const support = [
  ['Harnesses', 'Claude Code, Codex, OpenCode, Grok, Kimi, Antigravity CLI, Native (Lightweight, For workflows)'],
  ['LLM Backends', 'OpenAI-compatible Chat Completions (including OpenAI, vLLM, LiteLLM, and OpenRouter), OpenAI Responses, Anthropic, AWS Bedrock, Google Gemini, Z.ai'],
  ['Sandboxes', 'Docker, Podman, chroot (Can run inside containers), Host (For interactive)'],
]

function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }
  return (
    <div className="readme-code">
      <button type="button" onClick={copy} aria-label={'Copy ' + label}>{copied ? 'Copied' : 'Copy'}</button>
      <pre><code>{code}</code></pre>
    </div>
  )
}

function Table({ head, rows }: { head: [string, string]; rows: string[][] }) {
  return (
    <div className="readme-table">
      <table>
        <thead><tr><th scope="col">{head[0]}</th><th scope="col">{head[1]}</th></tr></thead>
        <tbody>{rows.map(([name, value]) => <tr key={name}><th scope="row">{name}</th><td>{value}</td></tr>)}</tbody>
      </table>
    </div>
  )
}

export function Homepage() {
  const opening = useRef<HTMLDivElement>(null)
  const navigation = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const header = navigation.current
    const site = opening.current
    if (!header || !site) return
    const measure = () => site.style.setProperty('--navigation-height', header.getBoundingClientRect().height + 'px')
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={opening} className="agency-site">
      <a className="skip-link" href="#agency-main">Skip to content</a>
      <header ref={navigation} className="agency-nav">
        <a className="agency-brand" href="./">
          <svg viewBox="328 176 750 704" aria-hidden="true"><image href={logo} width="1442" height="1091" /></svg>
          Agency
        </a>
        <nav aria-label="Main navigation">
          <a href="#getting-started">Get started</a><a href={docs}>Docs</a><a href="https://agency-project.github.io/Agency/docs/api/">API</a><a href="/blog/">Blog</a><a className="agency-github-link" href={repository} aria-label="GitHub" title="GitHub"><img src={githubIcon} alt="" width="24" height="24" /></a>
        </nav>
      </header>
      <main id="agency-main" className="agency-readme">
        <section className="agency-intro">
          <div className="agency-title">
            <svg viewBox="328 176 750 704" aria-hidden="true"><image href={logo} width="1442" height="1091" /></svg>
            <h1>Agency</h1>
          </div>
          <h2>Transparent monitoring and execution controls <em>for agents.</em></h2>
          <div className="agency-actions"><a className="button button-primary" href={docs}>Documentation →</a><a href={paper}>Paper ↗</a><a href={examples}>Examples →</a></div>
        </section>

        <section className="agency-section" aria-labelledby="overview">
          <h2 id="overview">Agency Overview</h2>
          <p>Agency provides an interposition layer between the LLM backend, agent harness, and the execution environment. With a common abstracted representation of agent data and actions, Agency enables full visibility and control of agent system states and actions across a wide variety of popular agent harnesses and models.</p>
          <figure className="readme-diagram"><InterpositionDiagram /></figure>
          <p>Agency is fully transparent, and can execute in the background of an interactive agent session (e.g., Claude Code or Codex), or embedded in an agentic workflow using a Python API.</p>
          <p>Once Agency is running in the background, you can use its Web UI to access the profiler, system metrics, and execution modifier plugin features of Agency. Follow the <a href="#getting-started">Getting started</a> section for more details.</p>
        </section>

        <section className="agency-section" aria-labelledby="cost">
          <h2 id="cost">Agency can save you <em>half</em> of your token bill!</h2>
          <p>Using the monitoring and control capabilities of Agency, we implemented 5 agent cost-optimization techniques. Our monitoring finds that many agent executions hold onto unneeded context, accumulate redundant tool outputs, and spend model calls on work that could be more efficiently handled by the system.</p>
          <p>Agency can reduce end-to-end LLM costs by <strong>up to half</strong> on your existing coding agent setup, without changing the harness or the model you use. Simply launch your favorite harness wrapped in Agency and enable the cost optimization plugins in the Agency Web UI.</p>
          <p className="readme-callout"><strong>Currently the techniques are staged in <a href={costPassesPr}>PR #114</a>. Please switch to the PR branch to use them, and feel free to leave feedback!</strong></p>
          <p>Below are the available cost optimization techniques in PR #114. These techniques are implemented within Agency's interposition layer as shown in the figure above. More to come!</p>
          <Table head={['Pass', 'What it does']} rows={passes} />
        </section>

        <section className="agency-section" aria-labelledby="getting-started">
          <h2 id="getting-started">Getting started</h2>
          <h3>Requirements</h3>
          <ul>
            <li>Python 3.12+ on Linux</li>
            <li>Git and <a href="https://docs.astral.sh/uv/getting-started/installation/">uv</a></li>
            <li>API key for your configured model provider</li>
          </ul>
          <h3>Installation</h3>
          <CodeBlock code={install} label="installation commands" />
          <h3>Interactive Mode (Unmodified Harness TUI)</h3>
          <CodeBlock code={interactive} label="interactive mode commands" />
          <h3>Agent Workflow Mode (Python API)</h3>
          <CodeBlock code={workflow} label="agent workflow commands" />
          <h3>Using the Web UI</h3>
          <p>The default Agency Web UI is on port 7860. Open <a href="http://localhost:7860/">localhost:7860</a> after launching. Agent overview, traces, system metrics, and plugin menu are provided to monitor and control your agent execution.</p>
          <figure className="agency-demo">
            <img src={agencyDemo} alt="Agency live execution: the Web UI showing agent activity, model requests, and tool calls." loading="lazy" />
          </figure>
        </section>

        <section className="agency-section" aria-labelledby="support">
          <h2 id="support">Support List</h2>
          <Table head={['Component', 'Supported']} rows={support} />
          <p className="readme-note">The chroot sandbox requires passwordless root access.</p>
        </section>

        <section className="agency-section" aria-labelledby="citation">
          <h2 id="citation">Citation</h2>
          <p>If you use Agency in your research, please cite <a href={paper}>System Optimizations for Cost-Efficient Agent Harnesses</a>:</p>
          <CodeBlock code={citation} label="BibTeX citation" />
        </section>
      </main>
      <footer className="agency-footer agency-doc-footer" aria-label="Documentation links">
        <nav aria-labelledby="footer-documentation">
          <h2 id="footer-documentation">Documentation</h2>
          <a href="https://agency-project.github.io/Agency/docs/getting-started.html">Getting Started</a>
          <a href="https://agency-project.github.io/Agency/docs/guides/configuration.html">Configuration</a>
          <a href="https://agency-project.github.io/Agency/docs/guides/profiling.html">Profiling</a>
        </nav>
        <nav aria-labelledby="footer-developers">
          <h2 id="footer-developers">Developers</h2>
          <a href={examples}>Examples</a>
          <a href="https://agency-project.github.io/Agency/docs/api/">API Reference</a>
          <a href="https://agency-project.github.io/Agency/docs/architecture/">Architecture</a>
        </nav>
      </footer>
    </div>
  )
}
