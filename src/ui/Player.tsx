import { useEffect, useMemo, useRef, useState } from 'react'
import { CONTENT } from '../content/index.ts'
import { PLACES } from './scenes.tsx'
import { findSection } from '../content/route.ts'
import type { Step } from '../content/types.ts'
import { finishStop, skipSection } from '../game/store.ts'
import { Bug, Chigui } from './Chigui.tsx'
import { Icon } from './icons.tsx'
import { StepView, type Answer } from './steps.tsx'
import { S } from './strings.ts'
import { useText } from './useText.ts'

const HEARTS = 3
const EXAM_QUESTIONS = 10
const EXAM_PASS = 9

type Queued = { step: Step; first: boolean; lesson?: number }

function examSteps(section: string): Queued[] {
  const { exam, examCode } = CONTENT[section]
  const random = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
  const pool = [...exam]
  while (pool.length > EXAM_QUESTIONS) pool.splice(random(0, pool.length - 1), 1)
  const code = examCode[random(0, examCode.length - 1)]
  return [...pool.map((g) => ({ step: g.make(random), first: true, lesson: g.lesson })), { step: code, first: true, lesson: 3 }]
}

export function Confetti() {
  const bits = useMemo(() => Array.from({ length: 60 }, (_, i) => ({ x: Math.random() * 100, d: Math.random() * 0.9, r: Math.random() * 720 - 360, c: ['#ff7a59', '#ffc94d', '#4fb8a6', '#4aa3e0', '#e26fa5'][i % 5], s: 1.8 + Math.random() * 1.6 })), [])
  return <div className="confetti" aria-hidden="true">{bits.map((b, i) => <i key={i} style={{ left: `${b.x}%`, background: b.c, animationDelay: `${b.d}s`, animationDuration: `${b.s}s`, '--r': `${b.r}deg` } as React.CSSProperties} />)}</div>
}

export function Player({ section, stop, onClose }: { section: string; stop: string; onClose: () => void }) {
  const { t } = useText()
  const exam = stop === 'exam'
  const content = CONTENT[section]
  const current = content.stops.find((s) => s.id === stop)
  const boss = current?.kind === 'boss'
  const place = PLACES[findSection(section)!.level.scene]

  const begin = (): Queued[] => (exam ? examSteps(section) : current!.steps.map((step) => ({ step, first: true })))
  const [queue, setQueue] = useState(begin)
  const [at, setAt] = useState(0)
  const [answered, setAnswered] = useState<Answer | null>(null)
  const [right, setRight] = useState(0)
  const [hearts, setHearts] = useState(HEARTS)
  const [missed, setMissed] = useState<number[]>([])
  const [end, setEnd] = useState<null | 'done' | 'lost' | 'passed' | 'failed'>(null)
  const box = useRef<HTMLElement>(null)
  const total = queue.filter((q) => q.first).length

  useEffect(() => { box.current?.scrollTo({ top: 0 }) }, [at, end])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])

  const item = queue[at]
  const answer = (a: Answer) => {
    if (answered) return
    setAnswered(a)
    if (a.ok && item.first) setRight(right + 1)
    if (!a.ok) {
      if (exam) setMissed([...missed, item.lesson ?? 0])
      // What was missed comes back at the end. Code is already solved when it gets here.
      else if (item.step.kind !== 'code') {
        setQueue([...queue, { step: item.step, first: false }])
        if (boss) setHearts(hearts - 1)
      }
    }
  }
  const next = () => {
    setAnswered(null)
    if (boss && hearts <= 0) return setEnd('lost')
    if (at + 1 < queue.length) return setAt(at + 1)
    if (exam) {
      const passed = right >= EXAM_PASS
      if (passed) skipSection(section)
      return setEnd(passed ? 'passed' : 'failed')
    }
    finishStop(stop, right, total)
    setEnd('done')
  }
  const again = () => { setQueue(begin()); setAt(0); setRight(0); setHearts(HEARTS); setMissed([]); setAnswered(null); setEnd(null) }

  const progress = end ? 1 : (at + (answered ? 1 : 0)) / queue.length
  const watching = item.step.kind === 'watch'
  const solvedCode = item.step.kind === 'code' && !exam
  const good = answered && (answered.ok || solvedCode)

  return (
    <div className="player" role="dialog" aria-modal="true" style={{ '--accent': place.accent } as React.CSSProperties}>
      <header>
        <button className="round" onClick={onClose} aria-label={t(S.leave)}><Icon name="close" /></button>
        <div className="bar"><i style={{ width: `${progress * 100}%` }} /></div>
        {boss && <div className="hearts" aria-label={`${hearts}/${HEARTS}`}>{Array.from({ length: HEARTS }, (_, i) => <span key={i} className={i < hearts ? '' : 'gone'}><Icon name="heart" size={22} solid /></span>)}</div>}
      </header>
      <main ref={box}>
        {end ? (
          <div className="end">
            {(end === 'done' || end === 'passed') && <Confetti />}
            {boss ? <Bug damage={end === 'done' ? 1 : right / total} hurt={0} size={200} /> : <Chigui mood={end === 'failed' ? 'think' : 'happy'} size={200} />}
            <h2>{t(end === 'passed' ? S.examPassed : end === 'failed' ? S.examFailed : end === 'lost' ? S.bossLost : boss ? S.bossDone : S.done)}</h2>
            {end === 'passed' && <p>{t(S.examPassedText)}</p>}
            {end === 'lost' && <p>{t(S.bossLostText)}</p>}
            {end !== 'lost' && <p className="big">{right}/{total}<small>{t(S.score)}</small></p>}
            {end === 'failed' && <><p>{t(S.examFailedText)}</p><ul>{[...new Set(missed)].sort().map((l) => <li key={l}>{t(content.stops[l].title)}</li>)}</ul></>}
            <div className="row">
              {(end === 'lost' || end === 'failed') && <button className="step" onClick={again}>{t(S.retry)}</button>}
              <button className={`step ${end === 'lost' || end === 'failed' ? 'quiet' : ''}`} onClick={onClose}>{t(S.finish)}</button>
            </div>
          </div>
        ) : (
          <div className="stage" key={at}>
            {boss && <Bug damage={right / total} hurt={answered?.ok ? at + 1 : 0} size={132} />}
            <StepView step={item.step} exam={exam} answered={answered} onAnswer={answer} />
          </div>
        )}
      </main>
      {!end && answered && (
        <footer className={exam || watching ? 'neutral' : good ? 'good' : 'bad'} role="status">
          <div>
            {!watching && <Chigui mood={exam ? 'calm' : good ? 'happy' : 'sad'} size={76} />}
            <div className="say">
              {!watching && <strong>{t(exam ? S.answered : solvedCode ? S.solved : good ? S.right : S.wrong)}</strong>}
              {!exam && !good && answered.answer && <div>{t(S.answer)} {answered.answer}</div>}
              {!exam && answered.why && <p>{t(answered.why)}</p>}
            </div>
            <button className="step" autoFocus onClick={next}>{t(at + 1 < queue.length || (!answered.ok && !exam && !solvedCode) ? S.next : S.finish)}</button>
          </div>
        </footer>
      )}
    </div>
  )
}
