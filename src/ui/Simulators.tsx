import { lazy, Suspense, useCallback, useState, type CSSProperties } from 'react'
import { SIMS } from '../content/sims.ts'
import { findSection } from '../content/route.ts'
import { finishStop, useStudent } from '../game/store.ts'
import { ACCENT } from './Diagram.tsx'
import { Icon } from './icons.tsx'
import { S } from './strings.ts'
import { useText } from './useText.ts'

const Simulator = lazy(() => import('../sims/views.tsx'))

/** A link to a simulator, in the page of its section and in Labs. */
export function SimCard({ id }: { id: string }) {
  const { t } = useText()
  const done = useStudent().done[id]
  const sim = SIMS.find((s) => s.id === id)!
  return (
    <a className="big-card sim-card" href={`#${id}`}>
      <small>{t(S.simTitle)}</small><strong>{t(sim.title)}</strong><p>{t(sim.about)}</p>
      <span className={`status ${done ? 'passed' : ''}`}>{done && <Icon name="check" size={16} />}{t(done ? S.missionDone : S.stNew)}</span>
    </a>
  )
}

export function SimPage({ id }: { id: string }) {
  const { t } = useText()
  const at = SIMS.findIndex((s) => s.id === id)
  const sim = SIMS[at]
  const next = SIMS[(at + 1) % SIMS.length]
  const { level, section } = findSection(sim.section)!
  const before = Boolean(useStudent().done[id])
  const [now, setNow] = useState(false)
  const solved = before || now
  const solve = useCallback(() => { setNow(true); finishStop(id, 1, 1) }, [id])
  return (
    <div style={{ '--accent': ACCENT[level.scene] } as CSSProperties}>
      <header className="section-head sim-head"><div>
        <a className="plain back" href={`#section-${section.id.replace('.', '-')}`}><Icon name="back" size={18} />{section.id} {t(section.title)}</a>
        <h1>{t(sim.title)}</h1><p>{t(sim.about)}</p>
      </div></header>
      <main className="groups sim-page">
        <div className={`mission ${solved ? 'done' : ''}`} role="status">
          <span className="mark">{solved ? <Icon name="check" size={22} /> : <Icon name="boss" size={22} />}</span>
          <div><small>{t(solved ? S.missionDone : S.mission)}</small><strong>{t(sim.mission)}</strong>{solved && <p>{t(sim.lesson)}</p>}</div>
        </div>
        <Suspense fallback={<p className="hintline">…</p>}><Simulator id={id} solve={solve} /></Suspense>
        <div className="row next-sim">{solved && <span className="status passed"><Icon name="check" size={18} />{t(S.missionDone)}</span>}<a className={`step ${solved ? '' : 'quiet'}`} href={`#${next.id}`}>{t(next.title)}<Icon name="arrow" size={20} /></a></div>
      </main>
    </div>
  )
}
