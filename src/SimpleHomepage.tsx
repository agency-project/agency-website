import { SimpleCapabilities } from './SimpleCapabilities'
import { useLayoutEffect, useRef } from 'react'
import logo from './agency-logo.png'
import githubIcon from './logos/github-mark.svg'
import agencyDemo from './agency-demo.webp'
import architecture from './agency-architecture.svg'

import { docs, repository, paper } from './research'
import './simple-homepage.css'

export function SimpleHomepage() {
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
    <div ref={opening} className="simple-site">
      <a className="skip-link" href="#simple-main">Skip to content</a>
      <header ref={navigation} className="simple-nav">
        <a className="simple-brand" href="?view=simple">
          <svg viewBox="328 176 750 704" aria-hidden="true"><image href={logo} width="1442" height="1091" /></svg>
          Agency
        </a>
        <nav aria-label="Main navigation">
          <a href="https://agency-project.github.io/Agency/docs/getting-started.html">Get started</a><a href={docs}>Docs</a><a href="https://agency-project.github.io/Agency/docs/api/">API</a><a className="simple-github-link" href={repository} aria-label="GitHub" title="GitHub"><img src={githubIcon} alt="" width="24" height="24" /></a>
        </nav>
      </header>
      <main id="simple-main">
        <section className="simple-intro">
          <div className="simple-title">
            <svg viewBox="328 176 750 704" aria-hidden="true"><image href={logo} width="1442" height="1091" /></svg>
            <h1>Agency</h1>
          </div>
          <h2>The performance toolkit <em>for AI agents.</em></h2>
          <p>Profile LLM requests, tool calls, and system activity across existing AI agent harnesses. Monitor execution, identify bottlenecks, and experiment with optimizations without modifying the harness or model.</p>
          <div className="simple-actions"><a className="button button-primary" href="https://agency-project.github.io/Agency/docs/getting-started.html">Get started →</a><a href={paper}>Read the paper ↗</a></div>
        </section>
        <section className="simple-section simple-demo-section" id="profiler" aria-label="Agency Profiler demo and features">
          <figure className="simple-demo">
            <img src={agencyDemo} alt="Recorded Agency Profiler demonstration showing agent activity, model requests, and tool calls." loading="lazy" />
          </figure>
          <p className="simple-guide-link"><a href="https://agency-project.github.io/Agency/docs/guides/profiling.html">Read profiling guide →</a></p>
          <div className="simple-features">
            <h2>Features</h2>
            <ul>
              <li><strong>Live Execution Monitoring:</strong> Monitor running agents, LLM requests, tool calls, and system resource usage.</li>
              <li><strong>Execution Tracing &amp; Replay:</strong> Inspect individual events and replay recorded agent executions.</li>
              <li><strong>Performance Profiling:</strong> Analyze latency, CPU and memory usage, and execution bottlenecks.</li>
              <li><strong>Runtime Control:</strong> Pause, resume, and interact with running agents.</li>
              <li><strong>Critical Path Analysis:</strong> Examine execution dependencies and identify operations contributing to latency.</li>
            </ul>
          </div>
        </section>
        <SimpleCapabilities />
        <section className="simple-section simple-architecture-section" aria-labelledby="architecture-title">
          <h2 id="architecture-title">Architecture</h2>
          <a className="simple-architecture-image" href={architecture} target="_blank" rel="noopener noreferrer" aria-label="Open full-size Agency architecture diagram">
            <img src={architecture} width="1672" height="941" loading="lazy" decoding="async" alt="Agency architecture: your workflow submits agents to the Agency host and receives results. The host contains a per-agent runtime with Router, Policy, and Events, plus an Orchestrator. It connects to model providers, the Profiler, and a sandbox over a local socket. The sandbox contains a daemon bridge, agent harnesses, and isolation for files, processes, and limits." />
          </a>
          <div className="simple-documentation-links">
            <a href="https://agency-project.github.io/Agency/docs/architecture/">Architecture documentation →</a>
          </div>
        </section>
      </main>
      <footer className="simple-footer simple-doc-footer" aria-label="Documentation links">
        <nav aria-labelledby="footer-documentation">
          <h2 id="footer-documentation">Documentation</h2>
          <a href="https://agency-project.github.io/Agency/docs/getting-started.html">Getting Started</a>
          <a href="https://agency-project.github.io/Agency/docs/guides/configuration.html">Configuration</a>
          <a href="https://agency-project.github.io/Agency/docs/guides/profiling.html">Profiling</a>
        </nav>
        <nav aria-labelledby="footer-developers">
          <h2 id="footer-developers">Developers</h2>
          <a href="https://agency-project.github.io/Agency/examples/">Examples</a>
          <a href="https://agency-project.github.io/Agency/docs/api/">API Reference</a>
          <a href="https://agency-project.github.io/Agency/docs/architecture/">Architecture</a>
        </nav>
      </footer>
    </div>
  )
}
