// An illustrative session: the context re-sent to the model on each turn.
// The baseline only grows. With Agency it grows slower (pointers, batching)
// and drops when finished work is compacted (garbage collection, subtask stack).

const turns = 48
const width = 1200
const floor = 220
const scale = 0.72

const drops = new Map([
  [16, 'context pruned'],
  [29, 'subtask compacted'],
  [40, 'context pruned'],
])

function wobble(t: number) {
  return (Math.sin(t * 1.7) + Math.sin(t * 0.63 + 1)) * 1.6
}

const baseline: number[] = []
const agency: number[] = []
for (let t = 0, b = 14, a = 14; t <= turns; t++) {
  if (t > 0) {
    b += 5.2 + wobble(t) * 0.35
    a += 3.8 + wobble(t + 3) * 0.3
  }
  baseline.push(b)
  agency.push(a)
  if (drops.has(t)) a *= 0.66
}

const x = (t: number) => (t / turns) * width
const y = (v: number) => floor - v * scale

function line(values: number[], stepAt: Map<number, string> = new Map()) {
  let d = ''
  values.forEach((v, t) => {
    d += (t ? ' L' : 'M') + x(t).toFixed(1) + ' ' + y(v).toFixed(1)
    if (stepAt.has(t)) d += ' L' + x(t).toFixed(1) + ' ' + y(v * 0.66).toFixed(1)
  })
  return d
}

function area(path: string) {
  return path + ` L${width} ${floor} L0 ${floor} Z`
}

const baselinePath = line(baseline)
const agencyPath = line(agency, drops)

export function ContextCurve() {
  const endB = baseline[turns]
  const endA = agency[turns]
  return (
    <figure className="curve" aria-labelledby="curve-caption">
      <svg viewBox={`-8 0 ${width + 16} 262`} role="img"
        aria-label={`Illustrative session over ${turns} turns. Without Agency, the context re-sent each turn keeps growing. With Agency it grows more slowly and drops three times as finished work is pruned, leaving much less area under the line.`}>
        <defs>
          <linearGradient id="curve-agency-fill" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="var(--amber)" stopOpacity=".2" />
            <stop offset="1" stopColor="var(--amber)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="curve-ticks" aria-hidden="true">
          {Array.from({ length: turns + 1 }, (_, t) => (
            <line key={t} x1={x(t)} x2={x(t)} y1={floor + 8} y2={floor + (t % 8 ? 12 : 18)} />
          ))}
        </g>
        <line className="curve-floor" x1="0" x2={width} y1={floor} y2={floor} />
        <path className="curve-area-baseline" d={area(baselinePath)} />
        <path className="curve-area-agency" d={area(agencyPath)} fill="url(#curve-agency-fill)" />
        <path className="curve-line-baseline" d={baselinePath} pathLength={1} />
        <path className="curve-line-agency" d={agencyPath} pathLength={1} />
        {[...drops].map(([t, label], i) => (
          <g key={t} className="curve-drop" style={{ animationDelay: 1.1 + i * 0.35 + 's' }}>
            <circle cx={x(t)} cy={y(agency[t])} r="3" />
            <text x={x(t)} y={y(agency[t]) - 16} textAnchor="middle">{label}</text>
          </g>
        ))}
        <g className="curve-labels">
          <text x={width - 6} y={y(endB) - 14} textAnchor="end">Without Agency</text>
          <text className="curve-label-agency" x={width - 6} y={y(endA) - 14} textAnchor="end">With Agency</text>
          <text className="curve-axis" x="0" y={floor + 36}>Turn 1</text>
          <text className="curve-axis" x={width} y={floor + 36} textAnchor="end">Turn {turns}</text>
        </g>
      </svg>
      <figcaption id="curve-caption">
        <span>Context re-sent to the model, turn by turn.</span>
        <strong>You pay for the area under the line.</strong>
        <span className="curve-note">Illustrative session</span>
      </figcaption>
    </figure>
  )
}
