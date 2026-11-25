import './capabilities.css'
import criticalPath from './agency-critical.png'

export function Capabilities() {

  return (
    <section className="landing-band capabilities-band agency-capability-showcase" aria-labelledby="capabilities-title">
      <div className="landing-shell">
        <div className="capability-heading">
          <h2 id="capabilities-title">Capabilities</h2>
        </div>
        <div className="capability-scenes">
          <article className="capability-monitor">
            <div className="capability-copy"><h3>Monitor</h3><p>Inspect model requests, tool calls, and system activity from a recorded execution.</p></div>
            <figure className="trace-panel"><a href={criticalPath} aria-label="Open full-size Critical Path view"><img src={criticalPath} width="2680" height="782" loading="lazy" decoding="async" alt="Agency Critical Path shows measured run metrics and an execution timeline with model, tool, and process activity." /></a></figure>
          </article>
          <article className="capability-modify">
            <div className="capability-copy"><h3>Modify</h3><p>Patch a message block before the next model request to test changes in agent behavior.</p><a className="agency-example-link" href="https://agency-project.github.io/Agency/examples/">Explore examples →</a></div>
            <figure className="context-panel">
              <div><b>Original message</b><span className="context-old">Run the full test suite after every code change.</span></div>
              <svg viewBox="0 0 40 28" aria-hidden="true"><path d="M2 14h33m-9-9 9 9-9 9" /></svg>
              <div><b>Sent to model</b><span className="context-new">Run <mark>targeted tests after each change.</mark> Run the full suite <mark>before finishing.</mark></span></div>

            </figure>
          </article>
          <article className="capability-benchmark">
            <div className="capability-copy"><h3>Benchmark</h3><p>Compare baseline and modified runs on the same task, including execution cost and task results.</p></div>
            <figure className="context-bars">
              <h4>Final context on one SWE-bench Pro task</h4>
              <div><span>Baseline</span><strong>61.3K tokens</strong><i aria-hidden="true" /></div>
              <div><span>Compacted</span><strong>16.3K tokens</strong><i aria-hidden="true" /></div>

            </figure>
          </article>
        </div>
      </div>
    </section>
  )
}
