import { useEffect, useRef, useState } from 'react'
import { ContextCurve } from './ContextCurve'
import { Batching, GarbageCollection, MetadataSearch, Pointers, SubtaskStack } from './OptimizationDiagrams'
import { ControlGate, RunTimeline } from './SystemDiagrams'
import { docs, paper, repository } from '../research'
import liveExecution from '../agency-trajectory.webp'
import criticalPath from '../agency-critical.png'
import bird from '../bird-blue.png'
import claude from '../logos/claude-color.svg'
import codex from '../logos/codex.svg'
import opencode from '../logos/opencode.svg'
import grok from '../logos/grok.svg'
import kimi from '../logos/kimi-color.svg'
import './home.css'

const article = '/blog/agency-cli/'

// Reveal sections once as they scroll into view.
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      node.dataset.seen = 'true'
      observer.disconnect()
    }, { rootMargin: '0px 0px -12% 0px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return ref
}

function Hero() {
  return (
    <section className="h-hero" aria-labelledby="h-hero-title">
      <div className="h-shell">
        <h1 id="h-hero-title">Transparent monitoring, optimizations and execution controls <em>for agents</em></h1>
        <div className="h-hero-foot">
          <p>Agency runs between your agent, its model and its tools. Keep the harness you already use and see, shape and govern every call it makes.</p>
          <div className="h-actions">
            <a className="h-button h-button-primary" href="#start">Get started</a>
            <a className="h-button" href={paper} target="_blank" rel="noopener noreferrer">Read the paper <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>
      <div className="h-shell h-hero-figure">
        <ContextCurve />
      </div>
    </section>
  )
}

function SectionMark({ index, name }: { index: string; name: string }) {
  return <p className="h-mark"><span>{index}</span>{name}</p>
}

const optimizations = [
  {
    name: 'Cross Tool-output Pointers', Diagram: Pointers,
    problem: 'It re-reads what it has already seen.',
    fix: 'Anything the agent has already read comes back as a pointer to the earlier read. Only what changed is new.',
  },
  {
    name: 'Context Garbage Collection', Diagram: GarbageCollection,
    problem: 'It holds on to context it won’t use again.',
    fix: 'Agency predicts which context will be needed later and prunes the rest, line by line.',
  },
  {
    name: 'Subtask Stack Machine', Diagram: SubtaskStack,
    problem: 'It carries the full trail of finished subtasks.',
    fix: 'Subtasks are detected as the agent works, and each one is compacted when it finishes.',
  },
  {
    name: 'Metadata Assisted Search', Diagram: MetadataSearch,
    problem: 'It explores the filesystem one model call at a time.',
    fix: 'A local index of file metadata lets the agent find the right file in fewer calls.',
  },
  {
    name: 'Tool-call Batching', Diagram: Batching,
    problem: 'It makes one tool call per turn when it could make several.',
    fix: 'The model is prompted to make independent calls together, so the context is read once.',
  },
]

function Optimize() {
  const [active, setActive] = useState(0)
  const ref = useReveal<HTMLElement>()
  const { Diagram, fix, name } = optimizations[active]
  return (
    <section ref={ref} id="optimize" className="h-section" aria-labelledby="optimize-title">
      <div className="h-shell">
        <SectionMark index="01" name="Optimize" />
        <div className="h-intro">
          <h2 id="optimize-title">Stop paying twice for the same context.</h2>
          <p>Every turn re-sends the whole context, so each wasted line is paid for again on every turn after it. Agency removes that waste mechanically. No second LLM, and no change to your harness or model.</p>
        </div>

        <dl className="h-stats">
          <div><dt>Lower cost</dt><dd>15–35%</dd><p>across Claude Code, Codex and four models</p></div>
          <div><dt>Accuracy kept</dt><dd>97%</dd><p>of baseline, averaged over all tasks</p></div>
          <div><dt>Extra model calls</dt><dd>0</dd><p>every optimization runs locally</p></div>
        </dl>

        <div className="h-opt">
          <ol className="h-opt-list" aria-label="The five optimizations">
            {optimizations.map((item, index) => (
              <li key={item.name}>
                <button type="button" aria-pressed={active === index} aria-controls="h-opt-panel" onClick={() => setActive(index)}>
                  <span className="h-opt-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="h-opt-problem">{item.problem}</span>
                  <span className="h-opt-name">{item.name}</span>
                </button>
              </li>
            ))}
          </ol>
          <figure className="h-opt-panel" id="h-opt-panel" aria-live="polite">
            <div className="h-opt-diagram" key={active}><Diagram /></div>
            <figcaption><strong>{name}</strong> {fix}</figcaption>
          </figure>
        </div>
        <p className="h-more"><a href={article}>How the optimizations work and the full results <span aria-hidden="true">→</span></a></p>
      </div>
    </section>
  )
}

const screens = [
  { name: 'Live execution', image: liveExecution, width: 1280, height: 720, alt: 'The Agency Web UI showing model requests, tool activity, tokens, CPU and memory for three agents.' },
  { name: 'Critical path', image: criticalPath, width: 2680, height: 782, alt: 'The Agency critical path view showing wall time, the recorded dependency chain and the longest operations.' },
]

function Monitor() {
  const [screen, setScreen] = useState(0)
  const ref = useReveal<HTMLElement>()
  const view = screens[screen]
  return (
    <section ref={ref} id="monitor" className="h-section" aria-labelledby="monitor-title">
      <div className="h-shell">
        <SectionMark index="02" name="Monitor" />
        <div className="h-intro">
          <h2 id="monitor-title">See the whole run.</h2>
          <p>Model calls, tool calls and system activity, on one clock. When a run stalls or costs too much, you can see why.</p>
        </div>
        <figure className="h-timeline">
          <RunTimeline />
          <figcaption>Illustration of one run. Grey: model calls. Amber: tool calls. Line: CPU.</figcaption>
        </figure>
        <ul className="h-points">
          <li><h3>Live</h3><p>Active agents, model requests, tool calls and tokens, as they happen.</p></li>
          <li><h3>Replay</h3><p>Freeze the view or replay recorded events to see how the work unfolded.</p></li>
          <li><h3>Critical path</h3><p>Find the chain of dependent work behind the run’s wall time.</p></li>
        </ul>
        <figure className="h-screen">
          <div className="h-screen-bar">
            <div role="group" aria-label="Web UI views">
              {screens.map(({ name }, index) => (
                <button key={name} type="button" aria-pressed={screen === index} aria-controls="h-screen-image" onClick={() => setScreen(index)}>{name}</button>
              ))}
            </div>
            <span>localhost:7860</span>
          </div>
          <a id="h-screen-image" href={view.image} target="_blank" rel="noopener noreferrer" aria-label={'Open the full-size ' + view.name.toLowerCase() + ' screenshot'}>
            <img key={view.name} src={view.image} width={view.width} height={view.height} alt={view.alt} loading="lazy" decoding="async" />
          </a>
        </figure>
      </div>
    </section>
  )
}

const events = [
  { kind: 'model', target: 'messages · 38.2K tokens', verdict: 'patched' },
  { kind: 'tool', target: 'read_file src/app.ts', verdict: 'allowed' },
  { kind: 'tool', target: 'bash rm -rf ~/.ssh', verdict: 'denied' },
  { kind: 'syscall', target: 'openat ~/.aws/credentials', verdict: 'denied' },
  { kind: 'tool', target: 'bash pytest -q', verdict: 'allowed' },
  { kind: 'syscall', target: 'connect 203.0.113.7:443', verdict: 'denied' },
]

function Control() {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} id="control" className="h-section" aria-labelledby="control-title">
      <div className="h-shell">
        <SectionMark index="03" name="Control" />
        <div className="h-intro">
          <h2 id="control-title">Decide what runs.</h2>
          <p>Your agent runs in a sandbox, and every request it makes passes through Agency first. Allow it, deny it, or rewrite it before it reaches the model, the tools or the operating system.</p>
        </div>
        <div className="h-control">
          <figure className="h-gate"><ControlGate /></figure>
          <figure className="h-log">
            <figcaption>Example policy decisions</figcaption>
            <ol>
              {events.map(({ kind, target, verdict }) => (
                <li key={target} data-verdict={verdict}>
                  <span className="h-log-kind">{kind}</span>
                  <code>{target}</code>
                  <span className="h-log-verdict">{verdict}</span>
                </li>
              ))}
            </ol>
          </figure>
        </div>
        <ul className="h-points">
          <li><h3>Sandboxed</h3><p>Run the harness in Docker, Podman or chroot. Agency observes tools and syscalls with ptrace and cgroups.</p></li>
          <li><h3>Policy hooks</h3><p>Return allow or deny for a tool call or syscall before it executes.</p></li>
          <li><h3>Context patches</h3><p>Replace or remove a message block before the next request reaches the model.</p></li>
        </ul>
      </div>
    </section>
  )
}

const harnesses = [
  { name: 'Claude Code', image: claude },
  { name: 'Codex', image: codex, mono: true },
  { name: 'OpenCode', image: opencode, mono: true },
  { name: 'Grok', image: grok, mono: true },
  { name: 'Kimi', image: kimi, mono: true },
]

const install = `git clone https://github.com/agency-project/agency.git && cd agency
uv sync --locked --python 3.12 --extra cost-optimization
uv run agency install-harnesses`

const launch = `export AGENCY_API_KEY_INPUT="<YOUR_API_KEY>"
uv run agency --llmconfig.model=<YOUR_MODEL_NAME> \\
  --llmconfig.base_url=<YOUR_MODEL_URL> \\
  --pluginconfig.server_enabled=true claude`

function Command({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="h-command">
      <div className="h-command-bar">
        <span>{title}</span>
        <button type="button" onClick={async () => {
          try {
            await navigator.clipboard.writeText(code)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1600)
          } catch { /* leave the code selectable */ }
        }}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <pre><code>{code}</code></pre>
    </div>
  )
}

function Start() {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} id="start" className="h-section h-start" aria-labelledby="start-title">
      <div className="h-shell">
        <div className="h-start-grid">
          <div className="h-intro">
            <h2 id="start-title">Keep the agent you already use.</h2>
            <p>Agency runs on your machine, behind an unmodified CLI in your terminal or inside your own workflow through its Python API. Your settings, CLAUDE.md and MCP servers keep working.</p>
            <ul className="h-harnesses" aria-label="Supported harnesses">
              {harnesses.map(({ name, image, mono }) => (
                <li key={name}><img className={mono ? 'is-mono' : undefined} src={image} alt="" width="22" height="22" />{name}</li>
              ))}
              <li><img className="is-bird" src={bird} alt="" width="22" height="22" />Agency Native</li>
            </ul>
            <p className="h-requirements">Needs Linux, Python 3.12+, Git, uv and an API key for your model provider.</p>
          </div>
          <div className="h-commands">
            <Command title="Install" code={install} />
            <Command title="Run Claude Code through Agency" code={launch} />
            <p>Then open <code>localhost:7860</code> to watch the run and switch optimizations on. <a href={docs}>Read the docs <span aria-hidden="true">→</span></a></p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="h-footer">
      <div className="h-shell">
        <p className="h-sign">
          <img src={bird} alt="" width="40" height="33" />
          <span>Open research from UC Berkeley, Northwestern and UIUC. <a href={paper} target="_blank" rel="noopener noreferrer">System Optimizations for Cost-Efficient Agent Harnesses <span aria-hidden="true">↗</span></a></span>
        </p>
        <nav aria-label="Footer">
          <a href={docs}>Docs</a>
          <a href="/blog/">Blog</a>
          <a href="/?view=research">Research</a>
          <a href={repository} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
        </nav>
      </div>
    </footer>
  )
}

export function Home() {
  return (
    <div className="h-page">
      <Hero />
      <Optimize />
      <Monitor />
      <Control />
      <Start />
      <Footer />
    </div>
  )
}
