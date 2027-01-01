import type { SceneName } from '../content/route.ts'
import type { ReactNode } from 'react'

/** The colour of each level. Green and red are kept for right and wrong. */
export const ACCENT: Record<SceneName, string> = {
  dawn: '#2457d6', workshop: '#0b7285', library: '#5145b8', harbour: '#a4511c', cave: '#46566e',
  studio: '#8a3f86', city: '#1a6a9c', robots: '#6a3fc0', summit: '#80600c',
}

const Box = ({ x, y, w = 64, h = 34, fill, children }: { x: number; y: number; w?: number; h?: number; fill?: boolean; children?: ReactNode }) => (
  <g><rect x={x} y={y} width={w} height={h} rx="3" className={fill ? 'solid' : 'box'} />{children && <text x={x + w / 2} y={y + h / 2 + 4} className={fill ? 'on' : ''}>{children}</text>}</g>
)
const Node = ({ x, y, r = 9, fill }: { x: number; y: number; r?: number; fill?: boolean }) => <circle cx={x} cy={y} r={r} className={fill ? 'solid' : 'box'} />
/** A connection, with a signal that travels along it. */
const Wire = ({ d, late = 0 }: { d: string; late?: number }) => <g><path d={d} className="wire" /><path d={d} className="signal" pathLength={100} style={{ animationDelay: `${late}s` }} /></g>

/** One technical drawing per level: a small picture of what is studied there. */
const DRAWINGS: Record<SceneName, ReactNode> = {
  // Variables in memory, and a loop that goes through them.
  dawn: <>
    <Wire d="M54 74V44H266V74" /><Wire d="M266 126V160H54V126" late={1.5} />
    {['7', '12', 'true', '"a"'].map((v, i) => <Box key={v} x={22 + i * 70} y={76} w={66} h={48} fill={i === 1}>{v}</Box>)}
  </>,
  // The history of a repository.
  workshop: <>
    <Wire d="M24 130H296" /><Wire d="M80 130C100 130 100 70 126 70H196C222 70 222 130 242 130" late={1} />
    {[36, 80, 134, 188, 242, 286].map((x, i) => <Node key={x} x={x} y={130} fill={i > 3} />)}{[126, 161, 196].map((x) => <Node key={x} x={x} y={70} />)}
    <text x="161" y="48">feature</text><text x="36" y="162">main</text>
  </>,
  // A search tree.
  library: <>
    <Wire d="M160 40L90 92L54 150" /><Wire d="M160 40L230 92L266 150" late={1} /><path d="M90 92L126 150M230 92L194 150" className="wire" />
    {[[160, 40, '8'], [90, 92, '3'], [230, 92, '12'], [54, 150, '1'], [126, 150, '6'], [194, 150, '10'], [266, 150, '14']].map(([x, y, v]) => <g key={v}><circle cx={x} cy={y} r="17" className={v === '8' ? 'solid' : 'box'} /><text x={x} y={+y + 4} className={v === '8' ? 'on' : ''}>{v}</text></g>)}
  </>,
  // Browser, server and database.
  harbour: <>
    <Wire d="M100 88H138" /><Wire d="M202 88H240" late={0.6} /><Wire d="M240 112H202" late={1.4} /><Wire d="M138 112H100" late={2} />
    <rect x="20" y="58" width="80" height="84" rx="4" className="box" /><path d="M20 74H100" className="wire" /><path d="M32 90H76M32 104H88M32 118H64" className="wire" />
    <Box x={138} y={72} h={56} fill>API</Box>
    <path d="M240 70V130A30 10 0 0 0 300 130V70" className="box" /><ellipse cx="270" cy="70" rx="30" ry="10" className="box" /><path d="M240 100A30 10 0 0 0 300 100" className="wire" />
  </>,
  // A processor and its pins.
  cave: <>
    {[60, 80, 100, 120, 140].map((y, i) => <Wire key={y} d={i % 2 ? `M30 ${y}H112` : `M112 ${y}H30`} late={i * 0.5} />)}{[60, 80, 100, 120, 140].map((y, i) => <Wire key={y} d={i % 2 ? `M208 ${y}H290` : `M290 ${y}H208`} late={i * 0.4} />)}
    <rect x="112" y="44" width="96" height="112" rx="4" className="box" /><rect x="132" y="66" width="56" height="68" rx="2" className="solid" /><text x="160" y="104" className="on">CPU</text>
  </>,
  // Parts of a design and how they depend on each other.
  studio: <>
    <Wire d="M96 60H160V60H224" /><Wire d="M62 78V122" late={0.8} /><Wire d="M258 78V122" late={1.4} /><path d="M96 140H224" className="wire" strokeDasharray="5 5" />
    {[[28, 42, 1], [224, 42, 0], [28, 122, 0], [224, 122, 0]].map(([x, y, f], i) => <g key={i}><rect x={x} y={y} width="68" height="40" rx="2" className="box" /><rect x={x} y={y} width="68" height="13" rx="2" className={f ? 'solid' : 'box'} /><path d={`M${x + 9} ${y + 23}h36M${x + 9} ${y + 31}h24`} className="wire" /></g>)}
  </>,
  // Many machines that behave as one.
  city: <>
    {[40, 100, 160].map((y, i) => <g key={y}><Wire d={`M74 100C104 100 104 ${y} 134 ${y}`} late={i * 0.7} /><Wire d={`M190 ${y}C218 ${y} 218 100 246 100`} late={i * 0.7 + 1} /><Box x={134} y={y - 16} w={56} h={32} /></g>)}
    <Box x={20} y={80} w={54} h={40} fill>LB</Box><Box x={246} y={80} w={54} h={40}>DB</Box>
  </>,
  // A model that uses tools until the task is finished.
  robots: <>
    <Wire d="M190 82C214 50 238 50 246 70" /><Wire d="M246 134C236 154 212 150 190 120" late={1} /><Wire d="M130 82C106 50 82 50 74 70" late={0.5} /><Wire d="M74 134C84 154 108 150 130 120" late={1.5} />
    <Box x={122} y={78} w={76} h={46} fill>LLM</Box><Box x={218} y={72} w={76} h={60}>tools</Box><Box x={26} y={72} w={76} h={60}>memory</Box>
  </>,
  // Everything learned, holding one piece of work.
  summit: <>
    {[...Array(8)].map((_, i) => <Wire key={i} d={`M${34 + i * 36} 150V126L160 74`} late={i * 0.35} />)}{[...Array(8)].map((_, i) => <Node key={i} x={34 + i * 36} y={156} r={8} />)}
    <Box x={116} y={36} w={88} h={42} fill>v1.0</Box>
  </>,
}
export function Diagram({ name }: { name: SceneName }) {
  return <svg className="diagram" viewBox="0 0 320 200" aria-hidden="true">{DRAWINGS[name]}</svg>
}

/** The whole course as a stack of nine layers. Each one fills up as its sections are finished. */
export function Stack({ layers }: { layers: { id: number; name: string; accent: string; progress: number; href: string }[] }) {
  const y = (i: number) => 452 - i * 50
  return (
    <svg className="stack" viewBox="0 0 560 560" role="group">
      <path d={`M190 ${y(0) + 40}V40`} className="signal up" pathLength={100} />
      {layers.map((l, i) => (
        <a key={l.id} href={l.href} style={{ '--accent': l.accent, '--i': i } as React.CSSProperties}>
          <title>{l.name}</title>
          <g className="slab">
            <path d={`M20 ${y(i) + 14}L190 ${y(i) + 84}V${y(i) + 98}L20 ${y(i) + 28}Z`} className="side" /><path d={`M360 ${y(i) + 14}L190 ${y(i) + 84}V${y(i) + 98}L360 ${y(i) + 28}Z`} className="side dark" />
            <path d={`M190 ${y(i) - 56}L360 ${y(i) + 14}L190 ${y(i) + 84}L20 ${y(i) + 14}Z`} className="top-face" />
            {l.progress > 0 && <path d={`M190 ${y(i) - 56}L360 ${y(i) + 14}L190 ${y(i) + 84}L20 ${y(i) + 14}Z`} className="filled" style={{ opacity: 0.35 + l.progress * 0.65 }} />}
          </g>
          <path d={`M362 ${y(i) + 20}H388`} className="lead-line" />
          <text x="396" y={y(i) + 25}><tspan className="n">{l.id}</tspan> <tspan className="name">{l.name}</tspan></text>
        </a>
      ))}
    </svg>
  )
}
