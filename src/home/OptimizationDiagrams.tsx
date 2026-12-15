// Small, front-facing diagrams for the five cost optimizations.
// Each one draws the same idea twice: without Agency (muted) and with it (amber).

const W = 520
const H = 300

function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <svg className="opt-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {children}
    </svg>
  )
}

function Heading({ x, y, children, agency = false }: { x: number; y: number; children: string; agency?: boolean }) {
  return <text className={'opt-heading' + (agency ? ' is-agency' : '')} x={x} y={y}>{children}</text>
}

const widths = [0.92, 0.7, 0.84, 0.5, 0.76, 0.96, 0.62, 0.8, 0.44, 0.88, 0.72, 0.58, 0.9, 0.66, 0.78, 0.52, 0.86, 0.68, 0.94, 0.6, 0.82, 0.74]

export function Pointers() {
  const changed = 11
  return (
    <Frame label="A re-read of a 1,753-line file. Without Agency all 1,753 lines are appended again. With Agency the unchanged lines become two pointers to the earlier read, so only 3 lines are added.">
      <Heading x={24} y={30}>Without Agency</Heading>
      {widths.map((w, i) => (
        <rect key={i} className={i === changed ? 'opt-bar is-agency' : 'opt-bar'} x={24} y={48 + i * 9.4} width={200 * w} height={4} rx={2} />
      ))}
      <text className="opt-figure" x={24} y={283}>+1,753 lines</text>

      <Heading x={292} y={30} agency>With Agency</Heading>
      <g className="opt-reveal">
        <rect className="opt-pointer" x={292} y={48} width={204} height={98} rx={6} />
        <text className="opt-pointer-text" x={306} y={102}>↑ lines 1–484 · unchanged</text>
        <rect className="opt-bar is-agency" x={292} y={155} width={200 * widths[changed]} height={4} rx={2} />
        <rect className="opt-pointer" x={292} y={168} width={204} height={86} rx={6} />
        <text className="opt-pointer-text" x={306} y={216}>↑ lines 486–1,753 · unchanged</text>
      </g>
      <text className="opt-figure is-agency" x={292} y={283}>+3 lines</text>
    </Frame>
  )
}

const scores = [0.9, 0.15, 0.7, 0.1, 0.25, 0.85, 0.05, 0.6, 0.2, 0.95, 0.12, 0.75, 0.3, 0.08, 0.8, 0.65]
const threshold = 0.35

export function GarbageCollection() {
  return (
    <Frame label="Each line of context gets a predicted chance of being used again. Lines below the threshold are pruned; the rest stay.">
      <Heading x={24} y={30}>Reuse</Heading>
      <Heading x={128} y={30}>Context</Heading>
      {scores.map((score, i) => {
        const pruned = score < threshold
        const y = 48 + i * 14.6
        return (
          <g key={i} className={pruned ? 'opt-pruned' : undefined} style={{ animationDelay: 0.2 + i * 0.05 + 's' }}>
            <rect className="opt-track" x={24} y={y} width={80} height={4} rx={2} />
            <rect className={'opt-score' + (pruned ? '' : ' is-agency')} x={24} y={y} width={80 * score} height={4} rx={2} />
            <rect className="opt-bar opt-line" x={128} y={y} width={300 * widths[i + 3]} height={4} rx={2} />
          </g>
        )
      })}
      <line className="opt-threshold" x1={24 + 80 * threshold} x2={24 + 80 * threshold} y1={40} y2={282} />
      <text className="opt-figure is-agency" x={128} y={290}>Prune what won’t be read again</text>
    </Frame>
  )
}

const segments = [
  { name: 'search', turns: 6 },
  { name: 'edit', turns: 5 },
  { name: 'test', turns: 7 },
  { name: 'edit', turns: 4, open: true },
]

export function SubtaskStack() {
  let before = 24
  let after = 24
  return (
    <Frame label="A session splits into subtasks: search, edit, test, then a new edit. Without Agency every turn stays in context. With Agency each finished subtask is compacted to a short summary and only the open subtask stays in full.">
      <Heading x={24} y={30}>Without Agency</Heading>
      <Heading x={24} y={170} agency>With Agency</Heading>
      {segments.map(({ name, turns, open }, i) => {
        const x = before
        before += turns * 21 + 12
        const ax = after
        after += open ? turns * 21 + 12 : 72
        return (
          <g key={i}>
            <text className="opt-tag" x={x} y={62}>{name}</text>
            {Array.from({ length: turns }, (_, k) => (
              <rect key={k} className="opt-turn" x={x + k * 21} y={74} width={15} height={42} rx={3} />
            ))}
            <text className="opt-tag" x={ax} y={202}>{name}</text>
            {open
              ? Array.from({ length: turns }, (_, k) => (
                <rect key={k} className="opt-turn is-open" x={ax + k * 21} y={214} width={15} height={42} rx={3} />
              ))
              : <g className="opt-reveal" style={{ animationDelay: 0.2 + i * 0.15 + 's' }}>
                <rect className="opt-summary" x={ax} y={226} width={60} height={18} rx={9} />
                <text className="opt-summary-text" x={ax + 30} y={239} textAnchor="middle">✓ done</text>
              </g>}
          </g>
        )
      })}
      <text className="opt-figure" x={24} y={140}>22 turns carried</text>
      <text className="opt-figure is-agency" x={24} y={283}>3 summaries + the open subtask</text>
    </Frame>
  )
}

const hops = ['ls  /', 'ls  src/', 'grep  "Compare Runs"', 'ls  src/web/', 'grep  -r  nav', 'read  investigator.js']

export function MetadataSearch() {
  return (
    <Frame label="Finding a file. Without Agency the agent lists directories and searches in six model turns. With Agency it queries a local metadata index and reads the file in two.">
      <Heading x={24} y={30}>Without Agency</Heading>
      <line className="opt-spine" x1={34} x2={34} y1={56} y2={56 + 5 * 38} />
      {hops.map((hop, i) => (
        <g key={hop}>
          <circle className={'opt-node' + (i === hops.length - 1 ? ' is-target' : '')} cx={34} cy={56 + i * 38} r={5} />
          <text className="opt-hop" x={52} y={60 + i * 38}>{hop}</text>
        </g>
      ))}

      <Heading x={310} y={30} agency>With Agency</Heading>
      <g className="opt-reveal">
        <path className="opt-spine is-agency" d="M320 56 V246" />
        <circle className="opt-node is-agency" cx={320} cy={56} r={5} />
        <text className="opt-hop" x={338} y={60}>index  "Compare Runs"</text>
        <ellipse className="opt-db" cx={392} cy={130} rx={46} ry={10} />
        <path className="opt-db" d="M346 130 v36 a46 10 0 0 0 92 0 v-36" />
        <text className="opt-hop is-muted" x={392} y={157} textAnchor="middle">metadata</text>
        <circle className="opt-node is-target" cx={320} cy={246} r={5} />
        <text className="opt-hop" x={338} y={250}>read  investigator.js</text>
      </g>
      <text className="opt-figure" x={24} y={290}>6 turns</text>
      <text className="opt-figure is-agency" x={310} y={290}>2 turns</text>
    </Frame>
  )
}

export function Batching() {
  const context = 250
  return (
    <Frame label="Three independent tool calls. Without Agency they take three turns, and each turn re-sends the full context. Batched, they run together in one turn with one context read.">
      <Heading x={24} y={30}>Without Agency</Heading>
      {[0, 1, 2].map(i => (
        <g key={i}>
          <rect className="opt-context" x={24} y={46 + i * 30} width={context} height={14} rx={3} />
          <rect className="opt-call" x={24 + context + 10} y={46 + i * 30} width={56} height={14} rx={3} />
        </g>
      ))}
      <text className="opt-figure" x={24} y={150}>3 turns · 3 context reads</text>

      <Heading x={24} y={190} agency>With Agency</Heading>
      <g className="opt-reveal">
        <rect className="opt-context is-agency" x={24} y={214} width={context} height={14} rx={3} />
        {[0, 1, 2].map(i => (
          <rect key={i} className="opt-call is-agency" x={24 + context + 10 + i * 64} y={214} width={56} height={14} rx={3} />
        ))}
      </g>
      <text className="opt-figure is-agency" x={24} y={260}>1 turn · 1 context read</text>
      <text className="opt-legend" x={24 + context - 2} y={40} textAnchor="end">context</text>
      <text className="opt-legend" x={24 + context + 10} y={40}>tool call</text>
    </Frame>
  )
}
