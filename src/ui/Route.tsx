import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { CONTENT } from '../content/index.ts'
import { findSection, LEVELS, SECTION_COUNT, type Level } from '../content/route.ts'
import type { StopKind } from '../content/types.ts'
import { progressOf, useStudent } from '../game/store.ts'
import { Chigui } from './Chigui.tsx'
import { Icon } from './icons.tsx'
import { PLACES, Scene } from './scenes.tsx'
import { S } from './strings.ts'
import { useText } from './useText.ts'

const STEP = 128
type Node = { key: string; face: ReactNode; title: string; about: string; state: 'open' | 'now' | 'done' | 'soon'; progress?: number; onClick: () => void; big?: boolean }

const xOf = (i: number) => Math.round(Math.sin(i * 1.15 + 0.5) * 74)

/** A winding path of round platforms. The route and each section use the same one. */
function Path({ nodes }: { nodes: Node[] }) {
  const here = nodes.findIndex((n) => n.state === 'now')
  const points = nodes.map((_, i) => ({ x: 180 + xOf(i), y: 64 + i * STEP }))
  const line = points.map((p, i) => {
    if (i === 0) return `M${p.x} ${p.y}`
    const q = points[i - 1]
    return `C${q.x} ${q.y + 64} ${p.x} ${p.y - 64} ${p.x} ${p.y}`
  }).join('')
  return (
    <div className="path" style={{ height: nodes.length * STEP + 16 }}>
      <svg width="360" height={nodes.length * STEP} aria-hidden="true"><path className="road" d={line} /><path className="dots" d={line} /></svg>
      <ol>
        {nodes.map((n, i) => (
          <li key={n.key} className={`${n.state} ${xOf(i) > 0 ? 'right' : 'left'}`} style={{ top: points[i].y - 44, '--x': `${points[i].x - 180}px`, '--p': n.progress ?? 0 } as CSSProperties}>
            <button onClick={n.onClick}>
              <span className={`disc ${n.big ? 'big' : ''}`}><span className="face">{n.state === 'done' ? <Icon name="check" size={34} /> : n.face}</span></span>
              <span className="label"><strong>{n.title}</strong><small>{n.about}</small></span>
            </button>
            {i === here && <span className="walker"><Chigui size={84} mood="happy" /></span>}
          </li>
        ))}
      </ol>
    </div>
  )
}

const placeStyle = (level: Level): CSSProperties => {
  const p = PLACES[level.scene]
  return { '--ground': p.ground, '--accent': p.accent, '--on': p.dark ? '#fff' : '#1b2b33' } as CSSProperties
}

export function RoutePage({ open, start }: { open: (section: string) => void; start: () => void }) {
  const { t, locale } = useText()
  const student = useStudent()
  const next = LEVELS.flatMap((l) => l.sections).find((s) => CONTENT[s.id] && progressOf(student, s.id) < 1)?.id
  return (
    <>
      <section className="hero">
        <Scene name="dawn" tall>
          <div className="intro">
            <h1>open-ing-soft</h1>
            <p>{t(S.tagline)}</p>
            <button className="step nudge" onClick={start}>{t(student.welcomed ? S.continue : S.start)}</button>
          </div>
          <div className="greeter"><Chigui size={190} mood="happy" /></div>
        </Scene>
      </section>
      {LEVELS.map((level, i) => (
        <section key={level.id} className={`level ${level.scene}`} style={placeStyle(level)} id={`level-${level.id}`}>
          {i > 0 && <Scene name={level.scene} />}
          <div className="ground">
            <div className="plate">
              <span className="number">{level.id}</span>
              <div><h2>{t(level.title)}</h2><p>{level.sections.length} {t(S.sections)}</p></div>
            </div>
            <Path nodes={level.sections.map((s) => {
              const progress = progressOf(student, s.id)
              return {
                key: s.id, face: s.id, title: t(s.title), about: t(s.about), progress, onClick: () => open(s.id),
                state: !CONTENT[s.id] ? 'soon' : progress === 1 ? 'done' : s.id === next ? 'now' : 'open',
              }
            })} />
            <div className="goal"><Icon name="star" size={30} solid /><p><small>{t(S.project)}</small><strong>{t(level.project)}</strong></p></div>
          </div>
        </section>
      ))}
      <footer className="site"><Chigui size={110} /><p>{LEVELS.length} {locale === 'zh' ? '级' : locale === 'es' ? 'niveles' : 'levels'}, {SECTION_COUNT} {t(S.sections)}</p><p>{t(S.footer)}</p></footer>
    </>
  )
}

export function SectionPage({ id, play, back }: { id: string; play: (stop: string) => void; back: () => void }) {
  const { t } = useText()
  const student = useStudent()
  const found = findSection(id)!
  const { level, section } = found
  const content = CONTENT[id]
  const top = useRef<HTMLHeadingElement>(null)
  useEffect(() => { scrollTo(0, 0); top.current?.focus({ preventScroll: true }) }, [id])

  const kindName: Record<StopKind, string> = { exam: t(S.exam), lesson: t(S.lesson), lab: t(S.lab), desk: t(S.desk), boss: t(S.boss), library: t(S.library) }
  const next = content?.stops.find((s) => !student.done[s.id])?.id
  const nodes: Node[] = content ? content.stops.map((s) => ({
    key: s.id, face: <Icon name={s.kind} size={34} />, title: t(s.title), about: kindName[s.kind], onClick: () => play(s.id), big: s.kind === 'boss',
    state: student.done[s.id] ? 'done' : s.id === next ? 'now' : 'open',
  })) : []
  return (
    <section className={`level ${level.scene}`} style={placeStyle(level)}>
      <Scene name={level.scene} />
      <div className="ground">
        <div className="plate">
          <button className="round" onClick={back} aria-label={t(S.back)}><Icon name="back" /></button>
          <div><h1 ref={top} tabIndex={-1}>{section.id} {t(section.title)}</h1><p>{t(section.about)}</p></div>
        </div>
        {content ? <>
          <button className={`ticket ${student.skipped[id] ? 'won' : ''}`} onClick={() => play('exam')}>
            <Icon name={student.skipped[id] ? 'check' : 'exam'} size={30} />
            <span><strong>{t(student.skipped[id] ? S.examPassed : S.exam)}</strong><small>{t(S.examText)}</small></span>
          </button>
          <Path nodes={nodes} />
        </> : <div className="soon-card"><Chigui size={120} mood="think" /><div><h2>{t(S.building)}</h2><p>{t(S.buildingText)}</p></div></div>}
        <div className="shelf">
          <h2>{t(S.library)}</h2>
          <p>{t(S.libraryText)}</p>
          <ul>{section.library.map((b, i) => {
            const inside = <><i style={{ '--h': (i * 67 + level.id * 40) % 360 } as CSSProperties} /><span><strong>{b.title}{b.lang ? ' (es)' : ''}</strong><small>{b.url ? [t(S.free), b.part && t(b.part)].filter(Boolean).join(' · ') : t(S.paid)}</small></span>{b.url && <Icon name="link" size={20} />}</>
            return <li key={i}>{b.url ? <a href={b.url} target="_blank" rel="noreferrer">{inside}</a> : <div>{inside}</div>}</li>
          })}</ul>
        </div>
      </div>
    </section>
  )
}
