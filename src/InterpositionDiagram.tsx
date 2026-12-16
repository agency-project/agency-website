import logo from './agency-logo.png'
import claude from './logos/claude-color.svg?raw'
import codex from './logos/codex.svg?raw'
import docker from './logos/docker.svg?raw'
import grok from './logos/grok.svg?raw'
import kimi from './logos/kimi-color.svg?raw'
import openai from './logos/openai.svg?raw'
import opencode from './logos/opencode.svg?raw'
import podman from './logos/podman.svg?raw'
import vllm from './logos/vllm-color.svg?raw'

const text = '#f4f6fb'
const muted = '#a5b1c5'
const arrow = '#5b9cf5'

/** Inline a bundled logo SVG so monochrome marks can take the diagram's light fill. */
function Logo({ svg, x, y, size, color = text, label }: { svg: string; x: number; y: number; size: number; color?: string; label: string }) {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1]
  const fillRule = svg.match(/<svg[^>]*fill-rule="([^"]+)"/)?.[1] as 'evenodd' | undefined
  const inner = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>')).replace(/<title>.*?<\/title>/, '')
  return (
    <svg x={x - size / 2} y={y - size / 2} width={size} height={size} viewBox={viewBox} fill={color} fillRule={fillRule} style={{ color }} aria-label={label} role="img" dangerouslySetInnerHTML={{ __html: inner }} />
  )
}

/** Claude Code's pixel mascot, drawn on a 14 × 9 grid. */
function ClaudeCodeMascot({ x, y, size }: { x: number; y: number; size: number }) {
  const u = size / 14
  const at = (gx: number, gy: number, w: number, h: number, fill = '#d97757') => <rect x={x - size / 2 + gx * u} y={y - (9 * u) / 2 + gy * u} width={w * u} height={h * u} fill={fill} />
  return (
    <g role="img" aria-label="Claude Code">
      {at(2, 0, 10, 6)}{at(0, 2, 2, 2)}{at(12, 2, 2, 2)}
      {at(3, 6, 1, 3)}{at(5, 6, 1, 3)}{at(8, 6, 1, 3)}{at(10, 6, 1, 3)}
      {at(4, 1.5, 1, 1.5, '#0b1222')}{at(9, 1.5, 1, 1.5, '#0b1222')}
    </g>
  )
}

function Box({ x, y, w, h, label, size = 22 }: { x: number; y: number; w: number; h: number; label?: string; size?: number }) {
  const className = label ? 'ipd-box ipd-policy' : 'ipd-box'
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" className={className} />
      {label && <text x={x + w / 2} y={y + h / 2} fontSize={size} className="ipd-label">{label}</text>}
    </g>
  )
}

function Panel({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <rect x={x} y={y} width={w} height={h} rx="4" className="ipd-panel" />
}

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={arrow} strokeWidth="4" markerStart="url(#ipd-head)" markerEnd="url(#ipd-head)" />
}

const Dots = ({ x, y }: { x: number; y: number }) => (
  <g fill={muted}>{[-9, 0, 9].map(d => <circle key={d} cx={x} cy={y + d} r="2.6" />)}</g>
)

export function InterpositionDiagram() {
  return (
    <svg className="interposition-diagram" viewBox="20 30 1620 725" role="img" aria-labelledby="ipd-title">
      <title id="ipd-title">Agency's interposition layer sits between the user interface (an unmodified harness TUI or a Python-based agent workflow), off-the-shelf agent harnesses, inference providers, and sandbox containers. Inside it, agent monitoring and control policies cover LLM context, cost reduction, tool and system calls, security, workspace environment, and resource allocation.</title>
      <defs>
        <marker id="ipd-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" fill={arrow} />
        </marker>
      </defs>

      {/* User interface */}
      <Panel x={40} y={72} w={400} h={388} />
      <text x={240} y={124} className="ipd-title">User Interface</text>
      <Box x={64} y={171} w={350} h={111} />
      <text x={239} y={207} className="ipd-label" fontSize="26">Unmodified</text>
      <text x={239} y={247} className="ipd-label" fontSize="26">Harness TUI</text>
      <text x={239} y={302} className="ipd-label ipd-or" fontSize="28">or</text>
      <Box x={64} y={322} w={350} h={115} />
      <text x={239} y={360} className="ipd-label" fontSize="26">Python-based</text>
      <text x={239} y={400} className="ipd-label" fontSize="26">Agent Workflow</text>

      <Arrow x1={452} y1={204} x2={500} y2={204} />

      {/* Agency interposition layer */}
      <rect x={515} y={44} width={611} height={474} className="ipd-agency" />
      <svg x={690} y={58} width={78} height={73} viewBox="328 176 750 704" aria-hidden="true"><image href={logo} width="1442" height="1091" /></svg>
      <text x={776} y={97} className="ipd-wordmark">Agency</text>
      <rect x={548} y={140} width={554} height={349} rx="3" className="ipd-layer" />
      <text x={825} y={175} className="ipd-title" fontSize="31">Interposition Layer</text>
      <Box x={562} y={213} w={250} h={53} label="LLM Context" />
      <Box x={835} y={213} w={253} h={53} label="Cost Reduction" />
      <Box x={562} y={282} w={250} h={54} label="Tool/Sys Calls" />
      <Box x={835} y={282} w={253} h={54} label="Security" />
      <Dots x={687} y={352} />
      <Dots x={961} y={352} />
      <Box x={562} y={372} w={250} h={53} label="Workspace Env." />
      <Box x={835} y={372} w={253} h={53} label="Resource Alloc." />
      <text x={825} y={460} className="ipd-title" fontSize="26">Agent Monitoring and Control Policies</text>

      <Arrow x1={1141} y1={204} x2={1189} y2={204} />

      {/* Agent harnesses */}
      <Panel x={1205} y={72} w={404} h={388} />
      <text x={1407} y={118} className="ipd-title">Agent Harnesses</text>
      <Box x={1230} y={160} w={353} h={270} />
      <text x={1407} y={192} className="ipd-label" fontSize="26">Off-the-shelf</text>
      <text x={1407} y={231} className="ipd-label" fontSize="26">Harnesses</text>
      <ClaudeCodeMascot x={1360} y={303} size={74} />
      <Logo svg={codex} x={1465} y={303} size={56} label="Codex" />
      <Logo svg={opencode} x={1312} y={378} size={54} label="OpenCode" />
      <Logo svg={grok} x={1400} y={378} size={56} label="Grok" />
      <Logo svg={kimi} x={1490} y={378} size={56} label="Kimi" />

      <Arrow x1={644} y1={530} x2={644} y2={562} />
      <Arrow x1={990} y1={530} x2={990} y2={562} />

      {/* Inference providers */}
      <Panel x={264} y={575} w={453} h={163} />
      <Box x={296} y={595} w={389} h={123} />
      <text x={490} y={626} className="ipd-label" fontSize="26">Inference Providers</text>
      <Logo svg={claude} x={408} y={678} size={50} label="Anthropic Claude" />
      <Logo svg={openai} x={493} y={678} size={50} label="OpenAI" />
      <Logo svg={vllm} x={576} y={678} size={48} label="vLLM" />

      {/* Sandbox containers */}
      <Panel x={927} y={575} w={450} h={163} />
      <Box x={959} y={595} w={386} h={123} />
      <text x={1152} y={626} className="ipd-label" fontSize="26">Sandbox Containers</text>
      <Logo svg={podman} x={1034} y={678} size={50} color="#cbbcf6" label="Podman" />
      <Logo svg={docker} x={1123} y={678} size={62} color="#2496ed" label="Docker" />
      <text x={1243} y={680} className="ipd-chroot">chroot</text>
    </svg>
  )
}
