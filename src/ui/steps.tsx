import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LangError, ref } from '../lang/ast.ts'
import { asPrinted, judge, outputOf, source, type Verdict } from '../lang/judge.ts'
import { printExpr } from '../lang/print.ts'
import { run, type Result } from '../lang/run.ts'
import type { Snippet, Step, Text } from '../content/types.ts'
import { runSql, type Rows } from '../lang/sql.ts'
import { CodeView, Editor, LANG_NAME, Machine, Screen, usePlayback, WholeToggle } from './Code.tsx'
import { Icon } from './icons.tsx'
import { ERRORS, S, TYPE_NAMES } from './strings.ts'
import { fill, useText } from './useText.ts'

type Of<K extends Step['kind']> = Extract<Step, { kind: K }>
/** `solved` replaces the word Correct when a program or a page passed its tests. */
export type Answer = { ok: boolean; answer?: ReactNode; mine?: ReactNode; why?: Text; solved?: Text }
type Props<K extends Step['kind']> = {
  step: Of<K>
  /** In an evaluation there are no hints. */
  evaluation: boolean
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
      <div className="split watch">
        <div><CodeView code={code} active={trace?.line} condition={trace?.condition} /><WholeToggle code={code} />
          <button className={`step ${ended ? 'quiet' : ''}`} onClick={() => {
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
function Options({ options, answered, picked, onPick, mono }: { options: Option[]; answered: Answer | null; picked: string | null; onPick: (o: Option) => void; mono?: boolean }) {
  return (
    <div className={`options ${mono ? 'mono' : ''}`} translate={mono ? 'no' : undefined}>
      {options.map((o) => (
        <button key={o.key} disabled={answered !== null} onClick={() => onPick(o)}
          className={`option ${picked === o.key ? 'picked' : ''} ${answered ? (o.ok ? 'good' : picked === o.key ? 'bad' : 'dim') : ''}`}>{o.label}{answered && (o.ok || picked === o.key) && <Icon name={o.ok ? 'check' : 'close'} size={20} />}</button>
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
      <Options mono options={options} picked={picked} {...rest} onPick={(o) => { setPicked(o.key); rest.onAnswer({ ok: o.ok, mine: <pre translate="no">{o.label}</pre>, answer: <pre translate="no">{right}</pre>, why: step.why }) }} />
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
      <SnippetView snippet={step.snippet} />
      <Options options={options} picked={picked} {...rest} onPick={(o) => { setPicked(o.key); rest.onAnswer({ ok: o.ok, mine: o.label, answer: t(step.right), why: step.why }) }} />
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
      <Options mono options={options} picked={picked} {...rest} onPick={(o) => { setPicked(o.key); rest.onAnswer({ ok: o.ok, mine: <pre translate="no">{o.label}</pre>, answer: <pre translate="no">{right}</pre>, why: step.why }) }} />
    </>
  )
}

function Order({ step, answered, onAnswer }: Props<'order'>) {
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
    onAnswer({ ok: !mine.error && mine.out === run(code, lang).out, mine: <pre translate="no">{picked.map(text).join('\n')}</pre>, answer: <pre translate="no">{code}</pre> })
  }
  return (
    <>
      <h2>{t(step.ask)}</h2>
      <p className="hintline">{t(S.tapOrder)}</p>
      <div className={`slots ${answered ? (answered.ok ? 'good' : 'bad') : ''}`} translate="no">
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

function Code({ step, evaluation, answered, onAnswer }: Props<'code'>) {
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
    else onAnswer({ ok: true, solved: S.solved })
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
            {!answered && <button className="step" onClick={execute} disabled={playing || !code.trim()}>{t(S.runCode)}</button>}
            {!answered && tries > 1 && <button className="plain" onClick={() => onAnswer({ ok: false, solved: S.unsolved, answer: <pre translate="no">{source(step.solution(w), lang)}</pre> })}>{t(S.showSolution)}</button>}
            {!answered && !evaluation && t(step.hint) && <button className="plain" onClick={() => setHint(true)}>{t(S.hint)}</button>}
            {!answered && code !== start && <button className="plain" onClick={() => edit(start)}>{t(S.reset)}</button>}
          </div>
          {hint && <p className="note">{t(step.hint)}</p>}
        </div>
        <div>
          <Machine trace={trace} />
          {settled && !verdict.ok && (
            <div className="feedback" role="status">
              <strong><Icon name="close" size={18} />{t(S.failedTest)}</strong>
              {verdict.reason === 'error' && <p><b>{t(S.line)} {verdict.error.line}{locale === 'zh' ? ' 行' : ''}{colon}</b>{errorText(verdict.error)}</p>}
              {verdict.reason === 'needs' && <p>{t({ if: S.needsIf, loop: S.needsLoop, function: S.needsFunction }[verdict.need])}</p>}
              {verdict.reason === 'output' && <>
                {verdict.inputs && <p>{t(S.hidden)} <code translate="no">{Object.entries(verdict.inputs).map(([n, v]) => `${n} = ${asPrinted(Array.isArray(v) ? `[${v.join(', ')}]` : String(v), lang)}`).join(', ')}</code></p>}
                <div className="compare"><Screen label={t(S.expected)} out={verdict.expected} /><Screen label={t(S.got)} out={verdict.got || t(S.nothing)} /></div>
              </>}
            </div>
          )}
        </div>
      </div>
      <p className="hintline">{t(S.simulator)}</p>
    </>
  )
}

export function SnippetView({ snippet }: { snippet?: Snippet }) {
  const { lang } = useText()
  if (!snippet) return null
  const [label, code] = 'label' in snippet ? [snippet.label, snippet.code] : [LANG_NAME[lang], snippet[lang]]
  return <figure className="snippet"><figcaption translate="no">{label}</figcaption><CodeView code={code} label={label} /></figure>
}

function Read({ step, answered, onAnswer }: Props<'read'>) {
  const { t } = useText()
  return (
    <article className="read">
      <h2>{t(step.title)}</h2>
      {t(step.text).split('\n').map((p, i) => <p key={i}>{p}</p>)}
      <SnippetView snippet={step.snippet} />
      {step.points && <ul>{step.points.map((p, i) => <li key={i}>{t(p)}</li>)}</ul>}
      {!answered && <button className="step" onClick={() => onAnswer({ ok: true })}>{t(S.understood)}</button>}
    </article>
  )
}

function Sequence({ step, answered, onAnswer }: Props<'sequence'>) {
  const { t } = useText()
  const items = useMemo(() => {
    const all = step.items.map((text, i) => ({ text, i }))
    let mixed = shuffled(all)
    while (mixed.every((l, i) => l.i === i)) mixed = shuffled(all)
    return mixed
  }, [step])
  const [picked, setPicked] = useState<number[]>([])
  const list = (order: number[]) => <ol className="plain-list">{order.map((i) => <li key={i}>{t(step.items[i])}</li>)}</ol>
  const check = () => onAnswer({ ok: picked.every((i, n) => i === n), mine: list(picked), answer: list(step.items.map((_, i) => i)), why: step.why })
  return (
    <>
      <h2>{t(step.ask)}</h2>
      <p className="hintline">{t(S.tapSteps)}</p>
      <div className="slots words">
        {items.map((_, n) => picked[n] === undefined ? <span key={n} className="slot">{n + 1}</span>
          : <button key={n} className={`chip in ${answered ? (picked[n] === n ? 'good' : 'bad') : ''}`} disabled={!!answered} onClick={() => setPicked(picked.filter((_, k) => k !== n))}><i>{n + 1}</i>{t(step.items[picked[n]])}</button>)}
      </div>
      {!answered && <div className="pile words">{items.map((l) => <button key={l.i} className="chip" disabled={picked.includes(l.i)} onClick={() => setPicked([...picked, l.i])}>{t(l.text)}</button>)}</div>}
      {!answered && <button className="step" disabled={picked.length < items.length} onClick={check}>{t(S.check)}</button>}
    </>
  )
}

/** Phones add curly quotes, capitals and double spaces. None of that makes an answer wrong. */
export const tidy = (text: string, exact?: boolean) => {
  const clean = text.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").trim().replace(/\s+/g, ' ')
  return exact ? clean.replace(/^\$ /, '') : clean.toLowerCase().replace(/[.。]$/, '')
}
function Type({ step, answered, onAnswer }: Props<'type'>) {
  const { t } = useText()
  const [text, setText] = useState('')
  const check = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim() || answered) return
    // With the exact mode a phone may still put a capital on the first letter of a command.
    const mine = tidy(text, step.exact)
    const ok = step.accept.some((a) => tidy(a, step.exact) === mine || (step.exact && tidy(a, true) === mine[0].toLowerCase() + mine.slice(1)))
    onAnswer({ ok, mine: <code translate="no">{text}</code>, answer: <code translate="no">{step.accept[0]}</code>, why: step.why })
  }
  return (
    <>
      <h2>{t(step.ask)}</h2>
      <SnippetView snippet={step.snippet} />
      <form className={`answer ${step.prompt ? 'prompt' : ''} ${answered ? (answered.ok ? 'good' : 'bad') : ''}`} onSubmit={check}>
        {step.prompt && <span aria-hidden="true">{step.prompt}</span>}
        <input id="typed-answer" value={text} disabled={!!answered} aria-label={t(S.yourAnswer)} placeholder={step.prompt ? '' : t(S.yourAnswer)} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} onChange={(e) => setText(e.target.value)} />
        {!answered && <button className="step" disabled={!text.trim()}>{t(S.check)}</button>}
      </form>
    </>
  )
}

/** The page of the student, with a script at the end that checks it and reports to this window. */
const sealed = (page: string, checks: string[], key: string) => `${page}
<script>
window.addEventListener('load', async () => {
  const results = [];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  ${checks.map((c) => `try { results.push(Boolean(await (async () => (${c}))())); } catch { results.push(false); }`).join('\n  ')}
  parent.postMessage({ key: ${JSON.stringify(key)}, results }, '*');
});
<\/script>`

function Web({ step, evaluation, answered, onAnswer }: Props<'web'>) {
  const { t } = useText()
  const [code, setCode] = useState(step.start)
  const [shown, setShown] = useState<{ key: string; page: string } | null>(null)
  const [results, setResults] = useState<boolean[] | null>(null)
  const [blocked, setBlocked] = useState(false)
  const [tries, setTries] = useState(0)
  const [hint, setHint] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    if (!shown) return
    const timer = setTimeout(() => setBlocked(true), 4000)
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.data?.key !== shown.key || !Array.isArray(e.data.results)) return
      clearTimeout(timer)
      const list = step.checks.map((_, i) => e.data.results[i] === true)
      setResults(list)
      if (list.every(Boolean)) onAnswer({ ok: true, solved: S.solvedPage })
      else setTries((n) => n + 1)
    }
    addEventListener('message', onMessage)
    return () => { clearTimeout(timer); removeEventListener('message', onMessage) }
  }, [shown])
  const execute = () => { setResults(null); setBlocked(false); setShown({ key: String(Math.random()), page: code }) }
  return (
    <>
      <h2>{t(step.ask)}</h2>
      <div className="split">
        <div>
          <Editor code={code} label="HTML" symbols={['<', '>', '/', '"', '=', '{', '}', '(', ')', ':', ';', '-', '.', '#']} disabled={!!answered} onChange={(c) => { setCode(c); setResults(null) }} />
          <div className="row">
            {!answered && <button className="step" onClick={execute}>{t(S.runCode)}</button>}
            {!answered && (tries > 1 || blocked) && <button className="plain" onClick={() => onAnswer({ ok: false, solved: S.unsolved, answer: <pre translate="no">{step.solution}</pre> })}>{t(S.showSolution)}</button>}
            {!answered && !evaluation && <button className="plain" onClick={() => setHint(true)}>{t(S.hint)}</button>}
            {!answered && code !== step.start && <button className="plain" onClick={() => setCode(step.start)}>{t(S.reset)}</button>}
          </div>
          {hint && <p className="note">{t(step.hint)}</p>}
        </div>
        <div className="machine">
          <div className="preview"><small>{t(S.preview)}</small>{shown ? <iframe key={shown.key} ref={frame} title={t(S.preview)} sandbox="allow-scripts" srcDoc={sealed(shown.page, step.checks.map((c) => c[1]), shown.key)} /> : <div />}</div>
          {blocked && !results && <p className="note">{t(S.blocked)}</p>}
          <ul className="checks" aria-label={t(S.checks)}>{step.checks.map(([text], i) => <li key={i} className={results ? (results[i] ? 'ok' : 'no') : ''}><Icon name={results ? (results[i] ? 'check' : 'close') : 'dot'} size={18} />{t(text)}</li>)}</ul>
        </div>
      </div>
    </>
  )
}

function Table({ rows }: { rows: Rows }) {
  const { t } = useText()
  if (rows.error) return <p translate="no">{rows.error}</p>
  if (!rows.rows.length) return <p>{t(S.nothing)}</p>
  return <div className="table" translate="no"><table><thead><tr>{rows.columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead><tbody>{rows.rows.slice(0, 20).map((r, i) => <tr key={i}>{r.map((v, k) => <td key={k}>{v === null ? 'NULL' : String(v)}</td>)}</tr>)}</tbody></table></div>
}
function Sql({ step, evaluation, answered, onAnswer }: Props<'sql'>) {
  const { t } = useText()
  const [code, setCode] = useState(step.start)
  const [rows, setRows] = useState<{ mine: Rows; expected: Rows; ok: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const [tries, setTries] = useState(0)
  const [hint, setHint] = useState(false)
  const execute = async () => {
    setBusy(true)
    const mine = await runSql(step.setup, code)
    const expected = await runSql(step.setup, step.solution)
    const ok = !mine.error && JSON.stringify(mine.rows) === JSON.stringify(expected.rows)
    setBusy(false)
    setRows({ mine, expected, ok })
    if (ok) onAnswer({ ok: true, solved: S.solved })
    else setTries(tries + 1)
  }
  return (
    <>
      <h2>{t(step.ask)}</h2>
      <p className="note" translate="no">{t(step.tables)}</p>
      <div className="split">
        <div>
          <Editor code={code} label="SQL" symbols={['*', ',', '(', ')', '=', '<', '>', "'", '.', ';', '_']} disabled={!!answered} onChange={(c) => { setCode(c); setRows(null) }} />
          <div className="row">
            {!answered && <button className="step" disabled={busy || !code.trim()} onClick={execute}>{t(S.runCode)}</button>}
            {!answered && tries > 1 && <button className="plain" onClick={() => onAnswer({ ok: false, solved: S.unsolved, answer: <pre translate="no">{step.solution}</pre> })}>{t(S.showSolution)}</button>}
            {!answered && !evaluation && <button className="plain" onClick={() => setHint(true)}>{t(S.hint)}</button>}
          </div>
          {hint && <p className="note">{t(step.hint)}</p>}
        </div>
        <div>
          {rows && !rows.ok && <div className="feedback" role="status"><strong><Icon name="close" size={18} />{t(S.failedTest)}</strong>{!rows.mine.error && <><small>{t(S.expected)}</small><Table rows={rows.expected} /></>}</div>}
          {rows && <><small className="over">{t(S.result)}</small><Table rows={rows.mine} /></>}
        </div>
      </div>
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
    case 'read': return <Read {...props} step={step} />
    case 'sequence': return <Sequence {...props} step={step} />
    case 'type': return <Type {...props} step={step} />
    case 'web': return <Web {...props} step={step} />
    case 'sql': return <Sql {...props} step={step} />
    case 'code': return <Code {...props} step={step} />
  }
}
