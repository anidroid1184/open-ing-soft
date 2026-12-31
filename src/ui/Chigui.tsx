import { useStudent } from '../game/store.ts'

export type Mood = 'calm' | 'happy' | 'think' | 'sad'

/** Chigui, the capybara that keeps the student company. */
export function Chigui({ mood = 'calm', size = 160, colour }: { mood?: Mood; size?: number; colour?: string }) {
  const own = useStudent().colour
  const fur = colour ?? own
  const dark = `color-mix(in oklab, ${fur} 72%, #2a1208)`
  const light = `color-mix(in oklab, ${fur} 70%, #fff2dc)`
  return (
    <svg className={`chigui ${mood}`} width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <ellipse cx="100" cy="190" rx="66" ry="8" fill="#0003" />
      <g className="body">
        <path d="M44 188c-8-48 12-86 56-86s64 38 56 86z" fill={fur} />
        <path d="M70 188c-4-34 6-58 30-58s34 24 30 58z" fill={light} opacity=".55" />
        <path d="M128 104c22 12 34 42 28 84h-18c6-36 4-62-10-84z" fill={dark} opacity=".35" />
        <g className="arm left"><rect x="52" y="140" width="20" height="44" rx="10" fill={dark} /></g>
        <g className="arm right"><rect x="128" y="140" width="20" height="44" rx="10" fill={dark} /></g>
        <ellipse cx="76" cy="187" rx="18" ry="8" fill={dark} /><ellipse cx="124" cy="187" rx="18" ry="8" fill={dark} />
      </g>
      <g className="head">
        <g className="ear"><ellipse cx="58" cy="42" rx="13" ry="15" fill={dark} /><ellipse cx="59" cy="44" rx="6" ry="8" fill={light} /></g>
        <g className="ear"><ellipse cx="142" cy="42" rx="13" ry="15" fill={dark} /><ellipse cx="141" cy="44" rx="6" ry="8" fill={light} /></g>
        <rect x="46" y="32" width="108" height="98" rx="42" fill={fur} />
        <path d="M66 92q34-20 68 0v14q0 28-34 28t-34-28z" fill={light} />
        <path d="M82 92q18-8 36 0-2 15-18 15T82 92z" fill="#3a1f16" />
        <ellipse cx="93" cy="94" rx="4" ry="2" fill="#fff6" />
        <g className="eyes" fill="#24120c">
          <ellipse cx="72" cy="74" rx="7" ry="8.5" /><ellipse cx="128" cy="74" rx="7" ry="8.5" />
          <circle cx="74.5" cy="71" r="2.6" fill="#fff" /><circle cx="130.5" cy="71" r="2.6" fill="#fff" />
        </g>
        <path className="mouth" d={mood === 'sad' ? 'M88 122q12-9 24 0' : mood === 'happy' ? 'M86 112q14 18 28 0z' : 'M90 114q10 7 20 0'}
          fill={mood === 'happy' ? '#8c2f2f' : 'none'} stroke="#3a1f16" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="62" cy="94" r="7" fill="#ff7a66" opacity=".35" /><circle cx="138" cy="94" r="7" fill="#ff7a66" opacity=".35" />
        <g className="fruit">
          <circle cx="100" cy="18" r="16" fill="#ff9a2e" /><path d="M112 8a16 16 0 0 1-14 26 16 16 0 0 0 14-26z" fill="#e87a12" />
          <circle cx="94" cy="12" r="3.5" fill="#ffd08a" /><path d="M100 4q8-10 16-5-5 9-16 5z" fill="#3f9b57" />
        </g>
      </g>
    </svg>
  )
}

/** The bug that guards the end of a section. It loses a piece of shell with every right answer. */
export function Bug({ damage, hurt, size = 170 }: { damage: number; hurt: number; size?: number }) {
  const beaten = damage >= 1
  return (
    <svg key={hurt} className={`bug ${beaten ? 'beaten' : hurt ? 'hit' : ''}`} width={size} height={size * 0.8} viewBox="0 0 200 160" aria-hidden="true">
      <ellipse cx="100" cy="152" rx="70" ry="7" fill="#0003" />
      <g stroke="#3b1735" strokeWidth="7" strokeLinecap="round" fill="none" className="legs">
        <path d="M52 100 24 92M50 116 20 124M58 132 36 148M148 100l28-8M150 116l30 8M142 132l22 16" />
        <path d="M80 34Q68 12 52 12M120 34q12-22 28-22" />
      </g>
      <circle cx="52" cy="12" r="6" fill="#ff5b6e" /><circle cx="148" cy="12" r="6" fill="#ff5b6e" />
      <ellipse cx="100" cy="98" rx="56" ry="50" fill="#7b2d73" /><path d="M100 48a56 50 0 0 1 0 100 70 60 0 0 0 0-100z" fill="#5d1f58" />
      <path d="M100 50v96" stroke="#3b1735" strokeWidth="4" />
      {[[72, 84], [128, 84], [66, 112], [134, 112], [84, 132], [116, 132]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="9" fill={i / 6 < damage ? '#3b1735' : '#ffb84d'} />
      ))}
      <ellipse cx="100" cy="46" rx="34" ry="26" fill="#5d1f58" />
      <ellipse cx="86" cy="44" rx="10" ry="12" fill="#fff" /><ellipse cx="114" cy="44" rx="10" ry="12" fill="#fff" />
      {beaten ? <path d="m81 39 10 10m0-10-10 10m18 0 10-10m0 10-10-10" transform="translate(5)" stroke="#24120c" strokeWidth="3.5" strokeLinecap="round" />
        : <><circle cx="89" cy="46" r="4.5" fill="#24120c" /><circle cx="111" cy="46" r="4.5" fill="#24120c" /><path d="m74 30 18 6m34-6-18 6" stroke="#24120c" strokeWidth="4" strokeLinecap="round" /></>}
      <path d={beaten ? 'M90 62q10-6 20 0' : 'M88 60h24l-4 6-4-6-4 6-4-6-4 6z'} fill={beaten ? 'none' : '#fff'} stroke="#24120c" strokeWidth="2.5" />
    </svg>
  )
}
