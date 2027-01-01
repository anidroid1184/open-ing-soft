import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { CASES } from '../content/cases.ts'
import { CONTENT } from '../content/index.ts'
import { findSection, LEVELS, SECTION_COUNT } from '../content/route.ts'
import { moreFor } from '../content/library.ts'
import { notesFor } from '../content/notes.ts'
import { SIMS } from '../content/sims.ts'
import { PROJECTS } from '../content/projects.ts'
import type { StopKind } from '../content/types.ts'
import { PASS, share, stateOf, useStudent, type SectionState } from '../game/store.ts'
import { ACCENT, Diagram, Stack } from './Diagram.tsx'
import { Icon } from './icons.tsx'
import { CaseCard, Resource, useOrder } from './Library.tsx'
import { SimCard } from './Simulators.tsx'
import { S } from './strings.ts'
import { useText } from './useText.ts'

/** Resources of a section that are seen without asking for more. */
const SHOWN = 6
const percent = (n: number) => `${Math.round(n * 100)} %`

function Status({ state }: { state: SectionState }) {
  const { t } = useText()
  const { status, grade, finished, stops } = state
  const text = { soon: t(S.stSoon), new: t(S.stNew), open: `${finished} ${t(S.of)} ${stops}`, review: `${t(S.stReview)} ${percent(grade ?? 0)}`, passed: `${t(S.stPassed)} ${percent(grade ?? 1)}`, skipped: t(S.stSkipped) }[status]
  return <span className={`status ${status}`}>{(status === 'passed' || status === 'skipped') && <Icon name="check" size={16} />}{text}</span>
}

export function RoutePage({ open, start }: { open: (section: string) => void; start: () => void }) {
  const { t } = useText()
  const student = useStudent()
  const states = Object.fromEntries(LEVELS.flatMap((l) => l.sections).map((s) => [s.id, stateOf(student, s.id)]))
  const next = LEVELS.flatMap((l) => l.sections).find((s) => CONTENT[s.id] && states[s.id].progress < 1)?.id
  const layers = LEVELS.map((l) => ({ id: l.id, name: t(l.title), accent: ACCENT[l.scene], href: `#level-${l.id}`, progress: l.sections.reduce((n, s) => n + states[s.id].progress, 0) / l.sections.length }))
  return (
    <>
      <header className="hero">
        <div>
          <h1>{t(S.tagline)}</h1>
          <p>{t(S.intro)}</p>
          <button className="step light" onClick={start}>{t(student.welcomed ? S.continue : S.start)}<Icon name="arrow" size={20} /></button>
          {student.welcomed && next && <small>{next} {t(findSection(next)!.section.title)}</small>}
        </div>
        <Stack layers={layers} />
      </header>
      <main className="plan">
        <h2>{t(S.plan)}</h2>
        {LEVELS.map((level) => (
          <section key={level.id} id={`level-${level.id}`} className="level" style={{ '--accent': ACCENT[level.scene] } as CSSProperties}>
            <div className="about">
              <Diagram name={level.scene} />
              <h3><span>{t(S.level)} {level.id}</span>{t(level.title)}</h3>
              <p><small>{t(S.project)}</small><a href={`#project-${PROJECTS.find((p) => p.level === level.id)!.id}`}>{t(level.project)}</a></p>
            </div>
            <ol>
              {level.sections.map((s) => (
                <li key={s.id}>
                  <button className={`section-row ${s.id === next ? 'next' : ''}`} onClick={() => open(s.id)}>
                    <b>{s.id}</b><span><strong>{t(s.title)}</strong><small>{t(s.about)}</small></span>
                    <Status state={states[s.id]} />
                    <i className="line" style={{ '--p': states[s.id].progress } as CSSProperties} />
                  </button>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </main>
      <footer className="site"><strong>open-ing-soft</strong><p>{LEVELS.length} {t(S.levels)}, {SECTION_COUNT} {t(S.sections)}</p><p>{t(S.footer)}</p></footer>
    </>
  )
}

export function SectionPage({ id, play, back }: { id: string; play: (stop: string) => void; back: () => void }) {
  const { t } = useText()
  const student = useStudent()
  const { level, section } = findSection(id)!
  const content = CONTENT[id]
  const state = stateOf(student, id)
  const top = useRef<HTMLHeadingElement>(null)
  const [all, setAll] = useState(false)
  const books = [...section.library, ...useOrder()(moreFor(id))]
  const notes = notesFor(id)
  const [ideas, mistake] = [notes.slice(0, 3), notes[3]]
  useEffect(() => { scrollTo(0, 0); top.current?.focus({ preventScroll: true }) }, [id])

  const kindName: Record<StopKind, string> = { exam: t(S.exam), lesson: t(S.lesson), lab: t(S.lab), desk: t(S.desk), boss: t(S.boss), library: t(S.library) }
  const next = content?.stops.find((s) => !student.done[s.id])?.id ?? (state.status === 'review' ? content?.stops.at(-1)?.id : undefined)
  return (
    <div style={{ '--accent': ACCENT[level.scene] } as CSSProperties}>
      <header className="section-head">
        <div>
          <button className="plain back" onClick={back}><Icon name="back" size={18} />{t(S.level)} {level.id}: {t(level.title)}</button>
          <h1 ref={top} tabIndex={-1}><span>{section.id}</span> {t(section.title)}</h1>
          <p>{t(section.about)}</p>
          {content && <div className="verdict"><small>{t(S.result)}</small>{state.status === 'new' || state.status === 'open' ? <span className="status">{t(S.notGraded)}</span> : <Status state={state} />}<i className="line" style={{ '--p': state.progress } as CSSProperties} /></div>}
        </div>
        <Diagram name={level.scene} />
      </header>
      <main className="section-body">
        {content ? <section>
          <h2>{t(S.activities)}</h2>
          <ol className="activities">
            {content.stops.map((s, i) => {
              const done = student.done[s.id]
              const poor = done && share(done) < PASS
              return (
                <li key={s.id} className={`${done ? (poor ? 'poor' : 'done') : ''} ${s.id === next ? 'next' : ''} ${s.kind}`}>
                  <button onClick={() => play(s.id)}>
                    <i>{done && !poor ? <Icon name="check" size={18} /> : i + 1}</i>
                    <span><small>{kindName[s.kind]}</small><strong>{t(s.title)}</strong></span>
                    {done && done.of > 0 && <em>{done.right} {t(S.of)} {done.of}<small> {t(S.correctOf)}</small></em>}
                    <Icon name="arrow" size={20} />
                  </button>
                </li>
              )
            })}
          </ol>
          <h2 className="after">{t(S.notes)}</h2>
          <ul className="ideas">{ideas.map((n) => <li key={n.en}>{t(n)}</li>)}</ul>
          <div className="pitfall"><small>{t(S.mistake)}</small><p>{t(mistake)}</p></div>
          {SIMS.filter((x) => x.section === id).map((x) => <SimCard key={x.id} id={x.id} />)}
          {CASES[id] && <><h2 className="after">{t(S.realCase)}</h2><CaseCard it={CASES[id]} /></>}
        </section> : <section className="soon"><h2>{t(S.building)}</h2><p>{t(S.buildingText)}</p></section>}
        <aside>
          {content && <div className="exam-card">
            <h2>{t(student.skipped[id] ? S.examPassed : S.exam)}</h2><p>{t(student.skipped[id] ? S.examPassedText : S.examText)}</p>
            <button className="step quiet" onClick={() => play('exam')}>{t(S.takeExam)}</button>
          </div>}
          {content && <div className="exam-card">
            <h2>{t(S.quizSection)}</h2><p>{t(S.quizSectionText)}</p>
            <button className="step quiet" onClick={() => play('quiz')}>{t(S.takeQuiz)}</button>
          </div>}
          <h2>{t(S.library)}</h2>
          <p>{t(S.libraryText)}</p>
          <ul className="shelf">{books.slice(0, all ? undefined : SHOWN).map((b, i) => <Resource key={i} book={b} />)}</ul>
          {books.length > SHOWN && <button className="plain" aria-expanded={all} onClick={() => setAll(!all)}>{t(all ? S.less : S.more)}{!all && ` (${books.length - SHOWN})`}</button>}
        </aside>
      </main>
    </div>
  )
}
