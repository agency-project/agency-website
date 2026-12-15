import { useEffect, useState } from 'react'

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  return reduced
}

// ——— Monitoring: model calls, tool calls and system activity on one clock ———

const seconds = 60
const left = 112
const right = 1180
const t = (s: number) => left + (s / seconds) * (right - left)

const modelSpans = [
  [0.5, 6.5, 'LLM'], [9, 15.5, 'LLM'], [22, 27, 'LLM'], [33.5, 41, 'LLM · 31.8K tok'], [47, 52, 'LLM'], [55, 59.5],
] as const
const toolSpans = [
  [6.8, 8.6, 'read'], [15.8, 21.6, 'bash · pytest'], [27.3, 28.6], [28.8, 33.2, 'grep'], [41.3, 46.6, 'bash · pytest'], [52.3, 54.6, 'edit'],
] as const
const cpu = [4, 5, 4, 6, 18, 6, 5, 4, 5, 7, 6, 5, 52, 68, 71, 44, 9, 6, 5, 8, 30, 12, 9, 6, 5, 5, 4, 6, 5, 7, 60, 74, 66, 38, 8, 5, 6, 22, 9, 5, 4]

export function RunTimeline() {
  const reduced = useReducedMotion()
  const sparkline = cpu.map((v, i) => (i ? 'L' : 'M') + t(i * seconds / (cpu.length - 1)).toFixed(1) + ' ' + (228 - v * 0.46).toFixed(1)).join(' ')
  return (
    <svg className="timeline" viewBox="0 0 1200 290" role="img"
      aria-label="Illustration of one agent run over 60 seconds. Model calls, tool calls and CPU usage share one time axis. Most of the CPU load comes from two test runs.">
      {[['Model', 58], ['Tools', 128], ['System', 198]].map(([lane, y]) => (
        <g key={lane}>
          <text className="lane-label" x={0} y={Number(y) + 4}>{lane}</text>
          <line className="lane-rule" x1={left} x2={right} y1={y} y2={y} />
        </g>
      ))}
      {modelSpans.map(([a, b, label], i) => (
        <g key={i}>
          <rect className="span span-model" x={t(a)} y={46} width={t(b) - t(a)} height={24} rx={4} />
          {label && <text className="span-label" x={t(a) + 10} y={62}>{label}</text>}
        </g>
      ))}
      {toolSpans.map(([a, b, label], i) => (
        <g key={i}>
          <rect className="span span-tool" x={t(a)} y={116} width={t(b) - t(a)} height={24} rx={4} />
          {label && t(b) - t(a) > 70 && <text className="span-label span-label-tool" x={t(a) + 10} y={132}>{label}</text>}
        </g>
      ))}
      <path className="cpu" d={sparkline} />
      {[0, 15, 30, 45, 60].map(s => (
        <g key={s}>
          <line className="axis-tick" x1={t(s)} x2={t(s)} y1={252} y2={258} />
          <text className="axis-label" x={t(s)} y={276} textAnchor={s === 0 ? 'start' : s === 60 ? 'end' : 'middle'}>{s}s</text>
        </g>
      ))}
      {!reduced && <line className="playhead" x1={left} x2={left} y1={30} y2={248} />}
    </svg>
  )
}

// ——— Execution controls: every call passes through one layer ———

const routes = [
  { id: 'model', label: 'Model provider', y: 70 },
  { id: 'tools', label: 'Tools', y: 170 },
  { id: 'os', label: 'Operating system', y: 270 },
]

const gate = 560
const travellers = [
  { route: 0, denied: false, delay: 0 },
  { route: 1, denied: false, delay: 1.3 },
  { route: 2, denied: true, delay: 2.4 },
  { route: 1, denied: false, delay: 3.6 },
  { route: 1, denied: true, delay: 4.7 },
  { route: 0, denied: false, delay: 5.9 },
  { route: 2, denied: false, delay: 7 },
]
const cycle = 8.4

function routePath(y: number, stop = false) {
  const start = 'M270 170 C 420 170, 440 ' + y + ', ' + gate + ' ' + y
  return stop ? start : start + ' L 900 ' + y
}

export function ControlGate() {
  const reduced = useReducedMotion()
  return (
    <svg className="gate" viewBox="0 0 1140 340" role="img"
      aria-label="The harness runs inside a sandbox. Its model requests, tool calls and system calls all pass through Agency, which can allow, deny or rewrite each one before it reaches the model provider, the tools or the operating system.">
      <rect className="gate-sandbox" x={20} y={70} width={280} height={200} rx={14} />
      <text className="gate-caption" x={40} y={102}>Sandbox</text>
      <text className="gate-sub" x={40} y={254}>Docker · Podman · chroot</text>
      <rect className="gate-harness" x={50} y={128} width={220} height={84} rx={10} />
      <text className="gate-name" x={160} y={166} textAnchor="middle">Your agent</text>
      <text className="gate-sub" x={160} y={192} textAnchor="middle">Claude Code, Codex</text>

      {routes.map(({ id, y }) => <path key={id} className="gate-route" d={routePath(y)} />)}

      <line className="gate-wall" x1={gate} x2={gate} y1={20} y2={320} />
      <rect className="gate-badge" x={gate - 60} y={0} width={120} height={36} rx={18} />
      <text className="gate-badge-text" x={gate} y={24} textAnchor="middle">Agency</text>

      {routes.map(({ id, label, y }) => (
        <g key={id}>
          <circle className="gate-end" cx={912} cy={y} r={6} />
          <text className="gate-name gate-end-label" x={930} y={y + 5}>{label}</text>
        </g>
      ))}

      {!reduced && travellers.map(({ route, denied, delay }, i) => {
        const y = routes[route].y
        const share = denied ? 0.62 : 1
        return (
          <circle key={i} className={'gate-dot' + (denied ? ' is-denied' : '')} r={4.5}>
            <animateMotion dur={cycle + 's'} begin={delay + 's'} repeatCount="indefinite" path={routePath(y, denied)}
              keyPoints={'0;1;1'} keyTimes={'0;' + (0.42 * share).toFixed(2) + ';1'} calcMode="linear" />
            <animate attributeName="opacity" dur={cycle + 's'} begin={delay + 's'} repeatCount="indefinite"
              values={denied ? '0;1;1;0;0' : '0;1;1;0;0'}
              keyTimes={denied ? '0;0.04;0.26;0.34;1' : '0;0.04;0.38;0.44;1'} />
            {denied && <animate attributeName="r" dur={cycle + 's'} begin={delay + 's'} repeatCount="indefinite"
              values="4.5;4.5;9;9" keyTimes="0;0.26;0.34;1" />}
          </circle>
        )
      })}
    </svg>
  )
}
