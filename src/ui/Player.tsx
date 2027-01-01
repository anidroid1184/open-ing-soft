import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CONTENT } from '../content/index.ts'
import { findSection } from '../content/route.ts'
import type { Step, Text } from '../content/types.ts'
import { finishStop, PASS, skipSection } from '../game/store.ts'
import { ACCENT } from './Diagram.tsx'
import { Icon } from './icons.tsx'
import { StepView, type Answer } from './steps.tsx'
import { S } from './strings.ts'
import { useText } from './useText.ts'

const EXAM_QUESTIONS = 10
const EXAM_PASS = 0.8

type Queued = { step: Step; first: boolean; lesson?: number }
type Result = { title: Text; ok: boolean; answer?: ReactNode; mine?: ReactNode; why?: Text }

const isGraded = (step: Step) => step.kind !== 'watch' && step.kind !== 'read'
const titleOf = (step: Step): Text => (step.kind === 'watch' || step.kind === 'read' ? step.title : step.ask ?? S.predict)

function examSteps(section: string): Queued[] {
  const { stops, exam, examCode } = CONTENT[section]
  const random = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
  const pool = [...exam]
  while (pool.length > EXAM_QUESTIONS) pool.splice(random(0, pool.length - 1), 1)
  const code = examCode[random(0, examCode.length - 1)]
  const lab = stops.findIndex((s) => s.kind === 'lab')
  return [...pool.map((g) => ({ step: g.make(random), first: true, lesson: g.lesson })), ...(code ? [{ step: code as Step, first: true, lesson: lab }] : [])]
}

export function Player({ section, stop, onClose }: { section: string; stop: string; onClose: () => void }) {
  const { t } = useText()
  const exam = stop === 'exam'
  const content = CONTENT[section]
  const current = content.stops.find((s) => s.id === stop)
  const evaluation = exam || current?.kind === 'boss'
  const { level } = findSection(section)!

  const begin = (): Queued[] => (exam ? examSteps(section) : current!.steps.map((step) => ({ step, first: true })))
  const [queue, setQueue] = useState(begin)
  const [at, setAt] = useState(0)
  const [answered, setAnswered] = useState<Answer | null>(null)
  const [results, setResults] = useState<Result[]>([])
  const [missed, setMissed] = useState<number[]>([])
  const [ended, setEnded] = useState(false)
  const box = useRef<HTMLElement>(null)
  const total = queue.filter((q) => q.first && isGraded(q.step)).length
  const right = results.filter((r) => r.ok).length
  const grade = total ? right / total : 1
  const passed = grade >= (exam ? EXAM_PASS : PASS)

  useEffect(() => { box.current?.scrollTo({ top: 0 }) }, [at, ended])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])

  const item = queue[at]
  const graded = isGraded(item.step)
  const answer = (a: Answer) => {
    if (answered) return
    setAnswered(a)
    if (!graded) return
    if (item.first) setResults([...results, { title: titleOf(item.step), ...a }])
    if (a.ok) return
    if (exam) setMissed([...missed, item.lesson ?? 0])
    // In a lesson, what was missed comes back at the end. An evaluation is answered only once.
    else if (!evaluation && !a.solved) setQueue([...queue, { step: item.step, first: false }])
  }
  const next = () => {
    setAnswered(null)
    if (at + 1 < queue.length) return setAt(at + 1)
    if (exam) { if (passed) skipSection(section) } else finishStop(stop, right, total)
    setEnded(true)
  }
  const again = () => { setQueue(begin()); setAt(0); setResults([]); setMissed([]); setAnswered(null); setEnded(false) }

  const progress = ended ? 1 : (at + (answered ? 1 : 0)) / queue.length
  const good = answered?.ok
  const heading = exam ? (passed ? S.examPassed : S.examFailed) : evaluation ? (passed ? S.bossDone : S.bossLost) : S.done

  return (
    <div className="player" role="dialog" aria-modal="true" style={{ '--accent': ACCENT[level.scene] } as React.CSSProperties}>
      <header>
        <button className="round" onClick={onClose} aria-label={t(S.leave)}><Icon name="close" /></button>
        <div className="bar"><i style={{ width: `${progress * 100}%` }} /></div>
        <div className="tally" aria-live="polite"><span className="ok"><Icon name="check" size={16} />{right}</span><span className="no"><Icon name="close" size={16} />{results.length - right}</span></div>
      </header>
      <main ref={box}>
        {ended ? (
          <div className="end">
            <div className="grade">
              <h2>{t(heading)}</h2>
              {total > 0 && <div className={`dial ${passed || !evaluation ? 'ok' : 'no'}`} style={{ '--g': grade } as React.CSSProperties}><strong>{Math.round(grade * 100)}<small>%</small></strong></div>}
              {total > 0 && <p>{right} {t(S.of)} {total} {t(S.correctOf)}</p>}
              {exam && passed && <p>{t(S.examPassedText)}</p>}
              {evaluation && !exam && !passed && <p>{t(S.bossLostText)}</p>}
              {exam && !passed && missed.length > 0 && <><p>{t(S.examFailedText)}</p><ul>{[...new Set(missed)].sort().map((l) => <li key={l}>{t(content.stops[l].title)}</li>)}</ul></>}
              <div className="row">
                {evaluation && !passed && <button className="step" onClick={again}>{t(S.retake)}</button>}
                <button className={`step ${evaluation && !passed ? 'quiet' : ''}`} onClick={onClose}>{t(S.finish)}</button>
              </div>
            </div>
            {results.length > 0 && <section className="review">
              <h3>{t(S.review)}</h3>
              <ol>{results.map((r, i) => (
                <li key={i} className={r.ok ? 'ok' : 'no'}>
                  <Icon name={r.ok ? 'check' : 'close'} size={20} />
                  <div><strong>{t(r.title)}</strong>{!r.ok && r.mine && <div className="was"><small>{t(S.yours)}</small>{r.mine}</div>}{!r.ok && r.answer && <div className="was"><small>{t(S.answer)}</small>{r.answer}</div>}{!r.ok && r.why && <p>{t(r.why)}</p>}</div>
                </li>
              ))}</ol>
            </section>}
          </div>
        ) : (
          <div className="stage" key={at}>
            {graded && item.first && <p className="count">{t(S.question)} {results.length + (answered ? 0 : 1)} {t(S.of)} {total}</p>}
            <StepView step={item.step} evaluation={evaluation} answered={answered} onAnswer={answer} />
          </div>
        )}
      </main>
      {!ended && answered && (
        <footer className={!graded ? 'neutral' : good ? 'good' : 'bad'} role="status">
          <div>
            {graded && <span className="mark"><Icon name={good ? 'check' : 'close'} size={26} /></span>}
            <div className="say">
              {graded && <strong>{t(answered.solved ?? (good ? S.right : S.wrong))}</strong>}
              {graded && !good && answered.mine && <div className="was"><small>{t(S.yours)}</small>{answered.mine}</div>}
              {graded && !good && answered.answer && <div className="was"><small>{t(S.answer)}</small>{answered.answer}</div>}
              {answered.why && <p>{t(answered.why)}</p>}
            </div>
            <button className="step" autoFocus onClick={next}>{t(at + 1 < queue.length ? S.next : S.finish)}</button>
          </div>
        </footer>
      )}
    </div>
  )
}
