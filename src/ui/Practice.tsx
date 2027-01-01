import { useState, type CSSProperties, type ReactNode } from 'react'
import { CONTENT } from '../content/index.ts'
import { LABS } from '../content/labs.ts'
import { LEVELS, type Level } from '../content/route.ts'
import { SIMS } from '../content/sims.ts'
import type { Text } from '../content/types.ts'
import { labActivity, QUIZ_SIZE, quizActivity, reviewActivity, stepOf, stopActivity, type Activity } from '../game/activities.ts'
import { dueOf, PASS, share, useStudent } from '../game/store.ts'
import { for_, let_, num, print, ref, set, str, bin } from '../lang/ast.ts'
import { source } from '../lang/judge.ts'
import { run, type Result } from '../lang/run.ts'
import { Editor, Machine, usePlayback } from './Code.tsx'
import { ACCENT } from './Diagram.tsx'
import { Icon } from './icons.tsx'
import { useErrorText } from './steps.tsx'
import { SimCard } from './Simulators.tsx'
import { S } from './strings.ts'
import { useText } from './useText.ts'

type Play = (activity: Activity) => void

export function PageHead({ title, text, children }: { title: Text; text: Text; children?: ReactNode }) {
  const { t } = useText()
  return <header className="page-head"><div><h1>{t(title)}</h1><p>{t(text)}</p></div>{children}</header>
}
export function LevelGroup({ level, children }: { level: Level; children: ReactNode }) {
  const { t } = useText()
  return <section className="group" style={{ '--accent': ACCENT[level.scene] } as CSSProperties}><h2><span>{t(S.level)} {level.id}</span>{t(level.title)}</h2>{children}</section>
}

/** The best result of a lab or a quiz. */
function Best({ id }: { id: string }) {
  const { t } = useText()
  const done = useStudent().done[id]
  if (!done) return <span className="status">{t(S.stNew)}</span>
  const ok = share(done) >= PASS
  return <span className={`status ${ok ? 'passed' : 'review'}`}><Icon name={ok ? 'check' : 'close'} size={16} />{done.right} {t(S.of)} {done.of}</span>
}

export function LabsPage({ play }: { play: Play }) {
  const { t } = useText()
  return (
    <>
      <PageHead title={S.labsTitle} text={S.labsText}>
        <a className="aside-card" href="#workshop"><Icon name="lab" size={28} /><span><strong>{t(S.workshop)}</strong><small>{t(S.workshopText)}</small></span><Icon name="arrow" size={20} /></a>
      </PageHead>
      <main className="groups">
        {LEVELS.map((level) => (
          <LevelGroup key={level.id} level={level}>
            <div className="cards">
              {LABS.filter((l) => l.level === level.id).map((lab) => (
                <button key={lab.id} className="big-card" data-id={lab.id} onClick={() => play(labActivity(lab.id))}>
                  <small>{t(S.guided)}, {lab.steps.length} {t(S.steps)}</small>
                  <strong>{t(lab.title)}</strong><p>{t(lab.about)}</p><Best id={lab.id} />
                </button>
              ))}
            </div>
            <h3>{t(S.simsTitle)}</h3>
            <div className="cards three">{SIMS.filter((x) => x.section[0] === String(level.id)).map((x) => <SimCard key={x.id} id={x.id} />)}</div>
            <h3>{t(S.shortPractice)}</h3>
            <ul className="rows">
              {level.sections.filter((s) => CONTENT[s.id]).map((s) => {
                const stop = CONTENT[s.id].stops.find((x) => x.kind === 'lab')!
                return <li key={s.id}><button onClick={() => play(stopActivity(s.id, stop.id))}><b>{s.id}</b><span><strong>{t(stop.title)}</strong><small>{t(s.title)}</small></span><Best id={stop.id} /></button></li>
              })}
            </ul>
          </LevelGroup>
        ))}
      </main>
    </>
  )
}

export function QuizzesPage({ play }: { play: Play }) {
  const { t } = useText()
  const due = dueOf(useStudent()).filter(stepOf)
  return (
    <>
      <PageHead title={S.quizzesTitle} text={S.quizzesText}>
        <button className="aside-card" onClick={() => play(quizActivity('quiz-all'))}><Icon name="exam" size={28} /><span><strong>{t(S.quizAll)}</strong><small>{QUIZ_SIZE.all} {t(S.questions)}</small><Best id="quiz-all" /></span><Icon name="arrow" size={20} /></button>
      </PageHead>
      <main className="groups">
        <section className="group recall"><div><h2>{t(S.recall)}</h2><p>{due.length ? `${due.length} ${t(S.recallDue)}` : t(S.recallNone)}</p></div>{due.length > 0 && <button className="step" onClick={() => play(reviewActivity(due))}>{t(S.recallStart)}</button>}</section>
        {LEVELS.map((level) => (
          <LevelGroup key={level.id} level={level}>
            <ul className="rows">
              <li className="main-row"><button onClick={() => play(quizActivity(`quiz-${level.id}`))}><b><Icon name="exam" size={20} /></b><span><strong>{t(S.quizLevel)}</strong><small>{QUIZ_SIZE.level} {t(S.questions)}</small></span><Best id={`quiz-${level.id}`} /></button></li>
              {level.sections.filter((s) => CONTENT[s.id]).map((s) => <li key={s.id}><button onClick={() => play(quizActivity(`quiz-${s.id}`))}><b>{s.id}</b><span><strong>{t(s.title)}</strong><small>{QUIZ_SIZE.section} {t(S.questions)}</small></span><Best id={`quiz-${s.id}`} /></button></li>)}
            </ul>
          </LevelGroup>
        ))}
      </main>
    </>
  )
}

export function Workshop() {
  const { t, w, lang, locale } = useText()
  const [code, setCode] = useState(() => source([let_('total', num(0), true), for_('i', num(1), num(4), set('total', bin(ref('total'), '+', ref('i'))), print(str(w('Van', 'So far', '累计')), ref('total')))], lang))
  const [result, setResult] = useState<Result | null>(null)
  const { trace, ended, playing } = usePlayback(result)
  const errorText = useErrorText()
  return (
    <>
      <PageHead title={S.workshop} text={S.workshopText} />
      <main className="groups">
        <div className="split">
          <div>
            <Editor code={code} onChange={(c) => { setCode(c); setResult(null) }} active={playing ? trace?.line : undefined} bad={ended && !playing ? result?.error?.line : undefined} />
            <div className="row"><button className="step" disabled={playing || !code.trim()} onClick={() => { (document.activeElement as HTMLElement | null)?.blur(); setResult(run(code, lang)) }}>{t(S.runCode)}</button></div>
            <p className="hintline">{t(S.simulator)}</p>
          </div>
          <div>
            <Machine trace={trace} />
            {result?.error && ended && !playing && <div className="feedback" role="status"><p><b>{t(S.line)} {result.error.line}{locale === 'zh' ? ' 行：' : ': '}</b>{errorText(result.error)}</p></div>}
          </div>
        </div>
      </main>
    </>
  )
}
