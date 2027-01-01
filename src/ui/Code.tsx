import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '../lang/ast.ts'
import { wrapperFor } from '../lang/print.ts'
import { show, type Result, type Step as Trace } from '../lang/run.ts'
import { S } from './strings.ts'
import { useText } from './useText.ts'

export const LANG_NAME: Record<Lang, string> = { python: 'Python', javascript: 'JavaScript', java: 'Java', cpp: 'C++', go: 'Go', rust: 'Rust' }

const WORDS = /^(for|while|in|of|range|def|function|return|break|continue|try|except|catch|throw|raise|match|impl|struct|enum|interface|type|trait|pub|let|async|await|export|new|this|self|None|null|nil|undefined|with|as|private|FROM|RUN|COPY|CMD|WORKDIR|EXPOSE|SELECT|WHERE|JOIN|ON|GROUP|BY|ORDER|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|PRIMARY|KEY|REFERENCES|NOT|NULL|AND|OR|LIMIT|HAVING|AS|DESC|BEGIN|COMMIT|if|else|elif|let|const|var|mut|int|double|String|string|bool|boolean|and|or|not|true|false|True|False|fn|func|main|public|static|void|class|using|namespace|package|import|include|auto|final)$/
const TOKEN = /(#include|#(?=\W).*|(?<!:)\/\/.*|-- .*)|("(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?|`[^`]*`?)|(____)|([\p{L}_][\p{L}\p{N}_]*!?)|(\d[\d.]*)|(\s+|.)/gu

/** Languages that write notes with #. In the rest # means something else. */
const HASH = /^(python|Python|Terminal|YAML|Dockerfile|Nginx|Assembly)$/
export function Highlighted({ text, lang }: { text: string; lang: string }) {
  return [...text.matchAll(TOKEN)].map((m, i) => {
    const comment = m[1] && (m[1] === '#include' ? 'word' : HASH.test(lang) || !m[1].startsWith('#') ? 'comment' : '')
    const kind = comment || (m[2] ? 'text' : m[3] ? 'hole' : m[4] ? (WORDS.test(m[4]) ? 'word' : '') : m[5] ? 'number' : '')
    return kind ? <span key={i} className={`c-${kind}`}>{m[0]}</span> : m[0]
  })
}

export function CodeView({ code, active, condition, label }: { code: string; active?: number; condition?: boolean; label?: string }) {
  const { lang } = useText()
  return (
    <pre className="code" translate="no" data-label={label}><code>
      {code.split('\n').map((line, i) => (
        <span key={i} className={`line ${active === i + 1 ? 'active' : ''} ${active === i + 1 && condition !== undefined ? (condition ? 'yes' : 'no') : ''}`}>
          <i>{i + 1}</i><b><Highlighted text={line} lang={label ?? lang} />{line ? '' : ' '}</b>
        </span>
      ))}
    </code></pre>
  )
}

/** The part of the program that the student does not touch, for whoever wants to see it. */
export function WholeToggle({ code }: { code: string }) {
  const { t, lang } = useText()
  const [open, setOpen] = useState(false)
  const { before, after, indent } = wrapperFor(code, lang)
  if (!before.length) return null
  return (
    <div className="whole">
      <button className="plain" onClick={() => setOpen(!open)}>{t(open ? S.hideWhole : S.whole)}</button>
      {open && <CodeView code={[...before, ...code.split('\n').map((l) => indent + l), ...after].join('\n')} />}
    </div>
  )
}

export function Screen({ out, label }: { out: string; label?: string }) {
  const { t } = useText()
  return <div className="screen"><small>{label ?? t(S.screen)}</small><output translate="no">{out.trimEnd() || ' '}</output></div>
}

/** The inside of the computer: one box per variable, and what has been shown so far. */
export function Machine({ trace }: { trace?: Trace }) {
  const { t, lang } = useText()
  const vars = trace?.vars ?? []
  return (
    <div className="machine">
      <div className="memory">
        <small>{t(S.memory)}</small>
        <div className="boxes" translate="no">
          {vars.length === 0 && <p className="hintline" translate="yes">{t(S.emptyMemory)}</p>}
          {vars.map(({ n, value }) => (
            <div key={n} className={`box ${Array.isArray(value.v) ? 't-list' : `t-${value.t}`}`}>
              <div className="inside"><span key={`${n}${show(value, lang)}`} className="drop">{value.t === 'str' ? `"${value.v}"` : show(value, lang)}</span></div>
              <em>{n}</em>
            </div>
          ))}
        </div>
      </div>
      <Screen out={trace?.out ?? ''} />
    </div>
  )
}

/** Runs the lines one at a time, at a pace that can be followed. */
export function usePlayback(result: Result | null) {
  const [at, setAt] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const last = (result?.steps.length ?? 0) - 1
  useEffect(() => { setAt(-1); setPlaying(result !== null) }, [result])
  useEffect(() => {
    if (!playing) return
    if (at >= last) { setPlaying(false); return }
    const timer = setTimeout(() => setAt(at + 1), at < 0 ? 200 : last > 120 ? 25 : last > 40 ? 70 : last > 16 ? 160 : last > 8 ? 320 : 560)
    return () => clearTimeout(timer)
  }, [playing, at, last])
  return { trace: at >= 0 ? result?.steps[at] : undefined, ended: at >= last, playing }
}

const SYMBOLS: Record<Lang, string[]> = {
  python: ['    ', '"', '=', '(', ')', ':', '[', ']', '+', '-', '*', '/', '%', '<', '>', '_'],
  javascript: ['"', '=', '(', ')', ';', '{', '}', '[', ']', '+', '-', '*', '/', '%', '<', '>', '&', '|', '!', '_'],
  java: ['"', '=', '(', ')', ';', '{', '}', '[', ']', '+', '-', '*', '/', '%', '<', '>', '&', '|', '!', '_'],
  cpp: ['<<', '"', '=', ';', '(', ')', '{', '}', '[', ']', '+', '-', '*', '/', '%', '<', '>', '&', '|', '!', '_'],
  go: [':=', '"', '=', '(', ')', '{', '}', '[', ']', '+', '-', '*', '/', '%', '<', '>', '&', '|', '!', '_'],
  rust: ['{}', '"', '=', '(', ')', ';', '{', '}', '[', ']', '!', '+', '-', '*', '/', '%', '<', '>', '&', '|', '_'],
}

export function Editor({ code, onChange, active, bad, disabled, label, symbols }: { label?: string; symbols?: string[]; code: string; onChange: (code: string) => void; active?: number; bad?: number; disabled?: boolean }) {
  const { t, lang } = useText()
  const area = useRef<HTMLTextAreaElement>(null)
  const cursor = useRef<number | null>(null)
  const lines = useMemo(() => code.split('\n'), [code])

  // Typing goes through here so that the cursor stays where the student expects it.
  useEffect(() => {
    if (cursor.current !== null && area.current) area.current.setSelectionRange(cursor.current, cursor.current)
    cursor.current = null
  }, [code])
  const insert = (text: string) => {
    const el = area.current
    if (!el) return
    const { selectionStart: a, selectionEnd: b } = el
    cursor.current = a + text.length
    onChange(code.slice(0, a) + text + code.slice(b))
    el.focus()
  }
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault()
      const line = code.slice(0, e.currentTarget.selectionStart).split('\n').at(-1) ?? ''
      const pad = /^ */.exec(line)![0]
      insert(`\n${pad}${/[:{]\s*$/.test(line) ? (lang === 'python' ? '    ' : '  ') : ''}`)
    }
  }
  return (
    <div className="editor">
      <div className="paper" style={{ '--rows': Math.max(lines.length, 3) } as React.CSSProperties}>
        <pre aria-hidden="true" className="code" translate="no"><code>
          {lines.map((line, i) => (
            <span key={i} className={`line ${active === i + 1 ? 'active' : ''} ${bad === i + 1 ? 'bad' : ''}`}><i>{i + 1}</i><b><Highlighted text={line} lang={label ?? lang} />{line ? '' : ' '}</b></span>
          ))}
        </code></pre>
        <textarea id="code-editor" ref={area} value={code} disabled={disabled} aria-label={t(S.editor)} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" wrap="off"
          onKeyDown={onKeyDown} onChange={(e) => onChange(e.target.value)} />
      </div>
      {!disabled && <div className="symbols" translate="no">
        {(symbols ?? SYMBOLS[lang]).map((s) => <button key={s} onPointerDown={(e) => e.preventDefault()} onClick={() => insert(s)}>{s.trim() || '⇥'}</button>)}
      </div>}
    </div>
  )
}
