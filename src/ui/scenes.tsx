import type { ReactNode } from 'react'
import type { SceneName } from '../content/route.ts'

/** Colours of each place: sky from top to horizon, three hills from far to near, and the ground of the route. */
export const PLACES: Record<SceneName, { sky: [string, string]; hills: [string, string, string]; ground: string; dark: boolean; accent: string }> = {
  dawn: { sky: ['#ffb199', '#ffe6b8'], hills: ['#f3c08d', '#b9cf7f', '#8fc46a'], ground: '#7fba5e', dark: false, accent: '#e8503a' },
  workshop: { sky: ['#7cc9f0', '#d9f1f2'], hills: ['#a9d3c4', '#e3bd74', '#d8a24f'], ground: '#cf9443', dark: false, accent: '#1f6f8b' },
  library: { sky: ['#4db6d6', '#c8f0e4'], hills: ['#8fd0c4', '#4fae9c', '#2f9384'], ground: '#25877a', dark: true, accent: '#ffc94d' },
  harbour: { sky: ['#3f9fe0', '#bfe6f7'], hills: ['#86c5e6', '#3d93c9', '#1f78b4'], ground: '#176aa3', dark: true, accent: '#ff7a59' },
  cave: { sky: ['#2a1a33', '#4a2b4f'], hills: ['#5c3560', '#43264a', '#321c39'], ground: '#2a1730', dark: true, accent: '#4fe0c6' },
  studio: { sky: ['#ff9d76', '#ffd9a8'], hills: ['#f5a583', '#e2765f', '#cc5a4c'], ground: '#bf4e43', dark: true, accent: '#ffe08a' },
  city: { sky: ['#e4637a', '#ffb37a'], hills: ['#b3557a', '#7d4478', '#553569'], ground: '#46305c', dark: true, accent: '#ffc15e' },
  robots: { sky: ['#0f3c4d', '#2a7c7c'], hills: ['#1f6468', '#154c55', '#0f3a45'], ground: '#0c313c', dark: true, accent: '#8df0a8' },
  summit: { sky: ['#101a3f', '#3b4d8f'], hills: ['#5a6db0', '#8fa3d6', '#dfe8fb'], ground: '#eef3ff', dark: false, accent: '#e8503a' },
}

const windows = (x: number, y: number, cols: number, rows: number, seed: number) =>
  Array.from({ length: cols * rows }, (_, i) => (
    <rect key={i} className={(i * 7 + seed) % 5 === 0 ? 'blink' : ''} style={{ animationDelay: `${(i * 0.7) % 5}s` }}
      x={x + (i % cols) * 9} y={y + Math.floor(i / cols) * 12} width="5" height="7" fill={(i * 3 + seed) % 4 ? '#ffd98a' : '#0003'} />
  ))

const tree = (x: number, y: number, s: number, c = '#3f8f5b') => (
  <g transform={`translate(${x} ${y}) scale(${s})`} className="sway">
    <rect x="-3" y="-22" width="6" height="22" fill="#7a4a2c" /><circle cx="0" cy="-36" r="18" fill={c} /><circle cx="6" cy="-32" r="12" fill="#0002" />
  </g>
)

const LANDMARKS: Record<SceneName, ReactNode> = {
  dawn: <>
    <circle className="glow" cx="78" cy="104" r="62" fill="#fff3c4" opacity=".5" /><circle cx="78" cy="104" r="40" fill="#fff0b0" />
    <ellipse cx="160" cy="250" rx="1100" ry="96" fill="#8fc46a" />
    <g><rect x="176" y="106" width="74" height="54" fill="#fff4e0" /><path d="M250 106v54h-20v-54z" fill="#ecd2ac" /><path d="m166 110 47-38 47 38z" fill="#e8503a" /><path d="m213 72 47 38h-20z" fill="#b93526" />
      <rect x="204" y="128" width="18" height="32" rx="9" fill="#8a4b2d" /><rect x="184" y="120" width="13" height="13" fill="#7cc9f0" /><rect x="230" y="120" width="12" height="13" fill="#5aa9d2" /></g>
    {tree(284, 162, 1.1)}{tree(146, 166, 0.8, '#5ca75a')}
    <g className="flutter"><path d="M112 56q8-8 12 0 4-8 12 0" fill="none" stroke="#7a4a2c" strokeWidth="3" strokeLinecap="round" /></g>
  </>,
  workshop: <>
    <ellipse cx="160" cy="264" rx="1100" ry="96" fill="#d8a24f" />
    <rect x="98" y="92" width="130" height="84" fill="#1f6f8b" /><path d="M228 92v84h-36V92z" fill="#17566d" /><path d="m88 94 36-34v20l36-20v20l36-20 42 34z" fill="#f6efe0" />
    <rect x="196" y="38" width="18" height="50" fill="#a5452f" />
    {[0, 1, 2].map((i) => <circle key={i} className="smoke" style={{ animationDelay: `${i * 1.3}s` }} cx="205" cy="34" r="9" fill="#fff" />)}
    <rect x="112" y="122" width="40" height="54" fill="#ffcf73" /><rect x="112" y="122" width="40" height="54" fill="none" stroke="#f6efe0" strokeWidth="4" />
    <g className="spin" style={{ transformOrigin: '262px 138px' }}><path d="M262 104l6 12 13-4 1 13 13 3-6 11 10 9-11 6 3 13-13 0-3 12-11-6-9 10-6-12-13 3 1-13-12-4 7-11-9-10 12-5-2-13 13 1z" fill="#e8503a" /><circle cx="262" cy="140" r="12" fill="#fff4e0" /></g>
    {tree(62, 180, 1.05, '#6ea96a')}
  </>,
  library: <>
    <ellipse cx="160" cy="264" rx="1100" ry="96" fill="#2f9384" />
    {[['#e8503a', 74, 150, 150], ['#ffc94d', 90, 124, 132], ['#fff4e0', 80, 98, 140], ['#1f6f8b', 100, 72, 112]].map(([c, x, y, l]) => (
      <g key={String(y)}><rect x={x} y={y} width={l} height="26" rx="5" fill={String(c)} /><rect x={Number(x) + 12} y={Number(y) + 5} width={Number(l) - 12} height="16" fill="#fffaf0" /><rect x={Number(x) + 12} y={Number(y) + 14} width={Number(l) - 12} height="7" fill="#e6dccb" /></g>))}
    <g stroke="#7a4a2c" strokeWidth="5" strokeLinecap="round"><path d="m232 176 16-116M254 178l14-116M236 150h22M239 126h22M243 102h22M246 78h21" /></g>
    <g className="float"><path d="M132 50q14-12 28 0 14-12 28 0v-30q-14-12-28 0-14-12-28 0z" fill="#fff" /><path d="M160 20v30" stroke="#bcd8d2" strokeWidth="3" /></g>
    {tree(44, 178, 1, '#1d7268')}
  </>,
  harbour: <>
    <path className="beam" d="M214 58 20 20v64z" fill="#fff6c8" opacity=".45" />
    <path d="M176 200q4-26 40-30 50-2 84 30z" fill="#e8c98a" />
    <path d="m198 172 8-98h24l8 98z" fill="#fff" /><path d="m203 122 1.8-22h26.4L233 122zM199.5 160l1.7-20h33.6l1.7 20z" fill="#ff7a59" /><path d="m218 74 12 0 8 98h-10z" fill="#0002" />
    <rect x="202" y="52" width="32" height="24" fill="#ffe08a" /><path d="m198 54 20-18 20 18z" fill="#c9452b" />
    <g className="bob"><path d="M66 156h78l-14 24H82z" fill="#a5452f" /><path d="M104 152V84l40 62z" fill="#fff" /><path d="M100 152V96l-30 50z" fill="#ffd9a8" /></g>
    {[0, 1, 2].map((i) => <path key={i} className="wave" style={{ animationDelay: `${i * -1.1}s` }} d={`M${-40 + i * 10} ${182 + i * 7}q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0`} fill="none" stroke="#ffffff90" strokeWidth="3" />)}
  </>,
  cave: <>
    {[[70, 96, 26, '#4fe0c6'], [112, 60, 34, '#8f7bff'], [160, 108, 24, '#ff7ab8'], [206, 74, 32, '#4fe0c6'], [252, 112, 22, '#ffc15e']].map(([x, y, r, c], i) => (
      <g key={i} className="glow" style={{ animationDelay: `${i * -0.9}s` }}><path d={`M${x} ${y}l${r} 30-${Number(r) / 2} ${170 - Number(y)}h-${r}l-${Number(r) / 2}-${170 - Number(y)}z`} fill={String(c)} /><path d={`M${x} ${y}l${r} 30-${Number(r) / 2} ${170 - Number(y)}h-${Number(r) / 2}z`} fill="#0003" /></g>))}
    <ellipse cx="160" cy="270" rx="1100" ry="96" fill="#321c39" />
    <g className="float"><rect x="136" y="142" width="48" height="40" rx="6" fill="#0e3b38" /><rect x="148" y="152" width="24" height="20" rx="3" fill="#4fe0c6" /><path d="M144 142v-8m12 8v-8m12 8v-8m12 8v-8M144 190v-8m12 8v-8m12 8v-8m12 8v-8" stroke="#4fe0c6" strokeWidth="4" /></g>
  </>,
  studio: <>
    <ellipse cx="160" cy="268" rx="1100" ry="96" fill="#cc5a4c" />
    <path d="m92 180 26-120M232 180 206 60M160 176v-20" stroke="#6d2b25" strokeWidth="8" strokeLinecap="round" />
    <rect x="78" y="36" width="168" height="112" rx="6" fill="#fffaf0" /><rect x="78" y="136" width="168" height="12" fill="#6d2b25" />
    <g fill="none" stroke="#1f6f8b" strokeWidth="4" className="draw"><rect x="98" y="54" width="40" height="24" rx="4" /><rect x="186" y="54" width="40" height="24" rx="4" /><rect x="142" y="100" width="40" height="24" rx="4" /><path d="M138 66h48M118 78v34h24M206 78v34h-24" /></g>
    <g className="tilt" style={{ transformOrigin: '232px 128px' }}><path d="m214 134 50-78 14 9-50 78-18 10z" fill="#ffc94d" /><path d="m214 134 14 9-18 10z" fill="#fff4e0" /><path d="m264 56 6-9 14 9-6 9z" fill="#e8503a" /></g>
    {tree(44, 182, 0.95, '#a3463c')}
  </>,
  city: <>
    <circle cx="246" cy="112" r="46" fill="#ffe08a" />
    <rect x="24" y="96" width="48" height="104" fill="#553569" />{windows(31, 104, 4, 7, 1)}
    <rect x="80" y="52" width="58" height="148" fill="#6b3f78" /><rect x="122" y="52" width="16" height="148" fill="#0002" />{windows(88, 62, 4, 10, 3)}
    <path d="M150 200V84l24-18 24 18v116z" fill="#46305c" />{windows(156, 94, 4, 8, 2)}
    <rect x="208" y="120" width="54" height="80" fill="#5f3a72" />{windows(214, 128, 5, 5, 4)}
    <g stroke="#ffc15e" strokeWidth="5" fill="none"><path d="M286 200V44M252 52h62M286 44l-30 8M286 44l24 8" /></g>
    <g className="bob"><path d="M258 54v44" stroke="#ffc15e" strokeWidth="3" /><rect x="244" y="98" width="28" height="16" rx="2" fill="#e8503a" /></g>
  </>,
  robots: <>
    <ellipse cx="160" cy="268" rx="1100" ry="96" fill="#0f3a45" />
    <g stroke="#8df0a8" strokeWidth="3" strokeDasharray="6 7" className="flow" fill="none"><path d="M88 60Q160 8 232 60M88 60q72 34 144 0" /></g>
    {[[58, 96, '#ffc94d', 0], [130, 74, '#8df0a8', -1.2], [204, 96, '#ff9d76', -2.1]].map(([x, y, c, d]) => (
      <g key={String(x)} className="float" style={{ animationDelay: `${d}s` }}>
        <path d={`M${Number(x) + 30} ${y}v-16`} stroke="#d8f5ea" strokeWidth="4" /><circle className="blink" cx={Number(x) + 30} cy={Number(y) - 18} r="6" fill="#ff5b6e" />
        <rect x={x} y={y} width="60" height="46" rx="16" fill={String(c)} /><rect x={Number(x) + 8} y={Number(y) + 10} width="44" height="24" rx="12" fill="#0c313c" />
        <circle cx={Number(x) + 21} cy={Number(y) + 22} r="5" fill="#d8f5ea" /><circle cx={Number(x) + 39} cy={Number(y) + 22} r="5" fill="#d8f5ea" />
        <rect x={Number(x) + 12} y={Number(y) + 50} width="36" height="32" rx="9" fill={String(c)} /><rect x={Number(x) + 30} y={Number(y) + 50} width="18" height="32" rx="9" fill="#0002" />
      </g>))}
  </>,
  summit: <>
    <circle cx="66" cy="44" r="22" fill="#fff6d6" /><circle cx="75" cy="38" r="19" fill="#26346f" />
    <path d="M20 200 150 46l34 40 20-20 106 134z" fill="#5a6db0" /><path d="m150 46 34 40 20-20 106 134H176z" fill="#465796" />
    <path d="m150 46-38 45 18 10 14-12 14 16 14-18 12-1zM204 66l-16 16 16 14 16-8 16 10z" fill="#fff" />
    <path d="M150 48V12" stroke="#fff" strokeWidth="4" /><path className="flag" d="M151 12q16-8 30 0t22 0v20q-12 6-24 0t-28 0z" fill="#e8503a" />
    {[[40, 100, '#ffc94d'], [250, 40, '#8df0a8'], [286, 92, '#ff9d76']].map(([x, y, c], i) => (
      <g key={i} className="firework" style={{ animationDelay: `${i * 1.1}s`, transformOrigin: `${x}px ${y}px` }} stroke={String(c)} strokeWidth="4" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d={`M${x} ${Number(y) - 9}v-11`} transform={`rotate(${a} ${x} ${y})`} />)}
      </g>))}
  </>,
}

const STARS = Array.from({ length: 34 }, (_, i) => ({ left: (i * 37 + 11) % 100, top: (i * 53 + 7) % 62, delay: (i * 0.37) % 4, size: 2 + (i % 3) }))

export function Scene({ name, children, tall }: { name: SceneName; children?: ReactNode; tall?: boolean }) {
  const { sky, hills } = PLACES[name]
  const night = name === 'summit' || name === 'robots'
  return (
    <div className={`scene ${tall ? 'tall' : ''}`} style={{ background: `linear-gradient(${sky[0]}, ${sky[1]})` }}>
      {night && STARS.map((s, i) => <i key={i} className="star" style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }} />)}
      {!night && name !== 'cave' && [0, 1, 2].map((i) => (
        <svg key={i} className="cloud" style={{ top: `${10 + i * 15}%`, animationDuration: `${70 + i * 30}s`, animationDelay: `${-20 - i * 34}s` }} width={130 - i * 24} viewBox="0 0 130 50">
          <path d="M20 46a18 18 0 0 1 2-36 26 26 0 0 1 48-4 20 20 0 0 1 32 12 14 14 0 0 1 8 28z" fill="#fff" opacity=".8" />
        </svg>))}
      <svg className="hills" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 200V90Q150 20 330 84t360-20 300 14 210-34v156z" fill={hills[0]} />
        <path d="M0 200v-70q190-60 400-6t420-20 380 10v86z" fill={hills[1]} />
        <path d="M0 200v-34q240-40 520-10t680-14v58z" fill={hills[2]} />
      </svg>
      {name === 'cave' && <svg className="ceiling" viewBox="0 0 640 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0h640v14l-24 22-18-20-34 40-26-38-40 16-30-18-22 42-30-40-44 20-26-20-34 36-24-34-40 18-30-22-28 44-30-42-46 18-24-20-30 34-20-30-40 16z" fill="#1d0f23" />
      </svg>}
      <svg className="landmark" viewBox="0 0 320 200" aria-hidden="true">{LANDMARKS[name]}</svg>
      {children}
    </div>
  )
}
