import { useMemo, useState, type ReactNode } from 'react'
import { LangError, ref } from '../lang/ast.ts'
import { asPrinted, judge, outputOf, source, type Verdict } from '../lang/judge.ts'
import { printExpr } from '../lang/print.ts'
import { run, type Result } from '../lang/run.ts'
import type { Step, Text } from '../content/types.ts'
import { CodeView, Editor, Machine, Screen, usePlayback, WholeToggle } from './Code.tsx'
import { ERRORS, S, TYPE_NAMES } from './strings.ts'
import { fill, useText } from './useText.ts'

type Of<K extends Step['kind']> = Extract<Step, { kind: K }>
export type Answer = { ok: boolean; answer?: ReactNode; why?: Text }
type Props<K extends Step['kind']> = {
  step: Of<K>
  /** In the exam nothing is corrected until the end. */
  exam: boolean
  answered: Answer | null
  onAnswer: (answer: Answer) => void
}

function shuffled<T>(list: T[]): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function Watch({ step, answered, onAnswer }: Props<'watch'>) {
  const { t, w, lang } = useText()
  const code = source(step.body(w), lang)
  const result = useMemo(() => run(code, lang), [code, lang])
  const [at, setAt] = useState(-1)
  const ended = at >= result.steps.length - 1
  const trace = result.steps[at]
  return (
    <>
      <h2>{t(step.title)}</h2>
      <p className="lead">{t(step.text)}</p>
      {step.notes && <p className="note">{t(step.notes[lang])}</p>}
      <div className="split">
        <div><CodeView code={code} active={trace?.line} condition={trace?.condition} /><WholeToggle code={code} />
          <button className={`step ${ended ? 'quiet' : 'nudge'}`} onClick={() => {
            const next = ended ? 0 : at + 1
            setAt(next)
            if (next >= result.steps.length - 1 && !answered) onAnswer({ ok: true })
          }}>{t(ended ? S.replay : S.play)}</button>
        </div>
        <Machine trace={trace} />
      </div>
    </>
  )
}

type Option = { key: string; label: ReactNode; ok: boolean }
function Options({ options, answered, exam, picked, onPick, mono }: { options: Option[]; answered: Answer | null; exam: boolean; picked: string | null; onPick: (o: Option) => void; mono?: boolean }) {
  return (
    <div className={`options ${mono ? 'mono' : ''}`} translate={mono ? 'no' : undefined}>
      {options.map((o) => (
        <button key={o.key} disabled={answered !== null} onClick={() => onPick(o)}
          className={`option ${picked === o.key ? 'picked' : ''} ${answered && !exam ? (o.ok ? 'good' : picked === o.key ? 'bad' : 'dim') : ''}`}>{o.label}</button>
      ))}
    </div>
  )
}

function Predict({ step, ...rest }: Props<'predict'>) {
  const { t, w, lang } = useText()
  const [picked, setPicked] = useState<string | null>(null)
  const code = source(step.body(w), lang)
  const right = outputOf(step.body(w), lang)
  const options = useMemo(() => shuffled([right, ...step.wrong.map((o) => asPrinted(t(o), lang))].map((text) => ({ key: text, label: text, ok: text === right }))), [step, right])
  return (
    <>
      <h2>{t(step.ask ?? S.predict)}</h2>
      <CodeView code={code} />
      <Options mono options={options} picked={picked} {...rest} onPick={(o) => { setPicked(o.key); rest.onAnswer({ ok: o.ok, answer: <pre translate="no">{right}</pre>, why: step.why }) }} />
    </>
  )
}

function Choose({ step, ...rest }: Props<'choose'>) {
  const { t, w, lang } = useText()
  const [picked, setPicked] = useState<string | null>(null)
  const options = useMemo(() => shuffled([step.right, ...step.wrong].map((text, i) => ({ key: String(i), label: t(text), ok: i === 0 }))), [step, t(step.ask)])
  return (
    <>
      <h2>{t(step.ask)}</h2>
      {step.body && <CodeView code={source(step.body(w), lang)} />}
      <Options options={options} picked={picked} {...rest} onPick={(o) => { setPicked(o.key); rest.onAnswer({ ok: o.ok, answer: t(step.right), why: step.why }) }} />
    </>
  )
}

function Fill({ step, ...rest }: Props<'fill'>) {
  const { t, w, lang } = useText()
  const [picked, setPicked] = useState<string | null>(null)
  const right = printExpr(step.right(w), lang)
  const options = useMemo(() => shuffled([step.right(w), ...step.wrong(w)].map((e, i) => { const label = printExpr(e, lang); return { key: label, label, ok: i === 0 } })), [step, right])
  const code = source(step.body(w, ref('____')), lang)
  return (
    <>
      <h2>{t(step.ask)}</h2>
      <CodeView code={picked ? code.replace('____', picked) : code} />
      <Options mono options={options} picked={picked} {...rest} onPick={(o) => { setPicked(o.key); rest.onAnswer({ ok: o.ok, answer: <pre translate="no">{right}</pre>, why: step.why }) }} />
    </>
  )
}

function Order({ step, answered, exam, onAnswer }: Props<'order'>) {
  const { t, w, lang } = useText()
  const code = source(step.body(w), lang)
  const lines = useMemo(() => {
    const all = code.split('\n').map((text, i) => ({ text, i }))
    let mixed = shuffled(all)
    while (mixed.every((l, i) => l.i === i)) mixed = shuffled(all)
    return mixed
  }, [code])
  const [picked, setPicked] = useState<number[]>([])
  const text = (i: number) => lines.find((l) => l.i === i)!.text
  const check = () => {
    const mine = run(picked.map(text).join('\n'), lang)
    onAnswer({ ok: !mine.error && mine.out === run(code, lang).out, answer: <pre translate="no">{code}</pre> })
  }
  return (
    <>
      <h2>{t(step.ask)}</h2>
      <p className="hintline">{t(S.tapOrder)}</p>
      <div className={`slots ${answered && !exam ? (answered.ok ? 'good' : 'bad') : ''}`} translate="no">
        {lines.map((_, n) => picked[n] === undefined ? <span key={n} className="slot">{n + 1}</span>
          : <button key={n} className="chip in" disabled={!!answered} onClick={() => setPicked(picked.filter((_, k) => k !== n))}>{text(picked[n])}</button>)}
      </div>
      <div className="pile" translate="no">
        {lines.map((l) => <button key={l.i} className="chip" disabled={picked.includes(l.i) || !!answered} onClick={() => setPicked([...picked, l.i])}>{l.text}</button>)}
      </div>
      {!answered && <button className="step" disabled={picked.length < lines.length} onClick={check}>{t(S.check)}</button>}
    </>
  )
}

function Sort({ step, answered, onAnswer }: Props<'sort'>) {
  const { t } = useText()
  const items = useMemo(() => shuffled(step.items), [step])
  const [at, setAt] = useState(0)
  const [misses, setMisses] = useState(0)
  const [placed, setPlaced] = useState<{ text: Text; bucket: number; ok: boolean }[]>([])
  const put = (bucket: number) => {
    const [text, right] = items[at]
    const ok = bucket === right
    const missed = misses + (ok ? 0 : 1)
    setMisses(missed)
    setPlaced([...placed, { text, bucket: right, ok }])
    setAt(at + 1)
    if (at + 1 === items.length) onAnswer({ ok: missed === 0, why: step.why })
  }
  return (
    <>
      <h2>{t(step.ask)}</h2>
      {!answered && <><p className="hintline">{t(S.tapSort)}</p><div className="card" key={at}>{items[at] && t(items[at][0])}</div></>}
      <div className={`buckets n${step.buckets.length}`}>
        {step.buckets.map((b, i) => (
          <button key={i} className="bucket" disabled={!!answered} onClick={() => put(i)}>
            <strong>{t(b)}</strong>
            {placed.filter((p) => p.bucket === i).map((p, k) => <span key={k} className={`chip in ${p.ok ? 'good' : 'bad'}`}>{t(p.text)}</span>)}
          </button>
        ))}
      </div>
    </>
  )
}

export function useErrorText() {
  const { t } = useText()
  return (error: LangError) => {
    const data = Object.fromEntries(Object.entries(error.data).map(([k, v]) => [k, TYPE_NAMES[v] && k !== 'name' && k !== 'op' ? t(TYPE_NAMES[v]) : v]))
    return fill(t(ERRORS[error.code]), data)
  }
}

function Code({ step, exam, answered, onAnswer }: Props<'code'>) {
  const { t, w, lang, locale } = useText()
  const start = source(step.start(w), lang)
  const [code, setCode] = useState(start)
  const [result, setResult] = useState<Result | null>(null)
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [tries, setTries] = useState(0)
  const [hint, setHint] = useState(false)
  const { trace, ended, playing } = usePlayback(result)
  const errorText = useErrorText()
  const settled = verdict && ended && !playing

  const execute = () => {
    ;(document.activeElement as HTMLElement | null)?.blur()
    const v = judge(code, step, lang, w)
    setResult(run(code, lang))
    setVerdict(v)
    if (!v.ok) setTries(tries + 1)
    else if (!exam) onAnswer({ ok: tries === 0 && !hint })
  }
  const edit = (next: string) => { setCode(next); setResult(null); setVerdict(null) }
  const colon = locale === 'zh' ? '：' : ': '
  return (
    <>
      <h2>{t(step.ask)}</h2>
      <div className="split">
        <div>
          <Editor code={code} onChange={edit} active={playing ? trace?.line : undefined} disabled={!!answered}
            bad={settled && !verdict.ok && verdict.reason === 'error' ? verdict.error.line : undefined} />
          <WholeToggle code={code} />
          <div className="row">
            {!answered && <button className="step nudge" onClick={execute} disabled={playing || !code.trim()}>{t(S.runCode)}</button>}
            {!answered && !exam && t(step.hint) && <button className="plain" onClick={() => setHint(true)}>{t(S.hint)}</button>}
            {!answered && code !== start && <button className="plain" onClick={() => edit(start)}>{t(S.reset)}</button>}
          </div>
          {hint && <p className="note">{t(step.hint)}</p>}
        </div>
        <div>
          <Machine trace={trace} />
          {settled && !verdict.ok && !exam && (
            <div className="feedback" role="status">
              {verdict.reason === 'error' && <p><b>{t(S.line)} {verdict.error.line}{locale === 'zh' ? ' 行' : ''}{colon}</b>{errorText(verdict.error)}</p>}
              {verdict.reason === 'if' && <p>{t(S.needsIf)}</p>}
              {verdict.reason === 'output' && <>
                {verdict.inputs && <p>{t(S.hidden)} <code translate="no">{Object.entries(verdict.inputs).map(([n, v]) => `${n} = ${asPrinted(String(v), lang)}`).join(', ')}</code></p>}
                <div className="compare"><Screen label={t(S.expected)} out={verdict.expected} /><Screen label={t(S.got)} out={verdict.got || t(S.nothing)} /></div>
              </>}
            </div>
          )}
          {settled && exam && !verdict.ok && verdict.reason === 'error' && <div className="feedback" role="status"><p>{errorText(verdict.error)}</p></div>}
        </div>
      </div>
      <p className="hintline">{t(S.simulator)}</p>
      {exam && !answered && <button className="step quiet" disabled={!verdict || playing} onClick={() => onAnswer({ ok: verdict?.ok ?? false })}>{t(S.finish)}</button>}
    </>
  )
}

export function StepView(props: Props<Step['kind']>) {
  const { step } = props
  switch (step.kind) {
    case 'watch': return <Watch {...props} step={step} />
    case 'predict': return <Predict {...props} step={step} />
    case 'choose': return <Choose {...props} step={step} />
    case 'fill': return <Fill {...props} step={step} />
    case 'order': return <Order {...props} step={step} />
    case 'sort': return <Sort {...props} step={step} />
    case 'code': return <Code {...props} step={step} />
  }
}
