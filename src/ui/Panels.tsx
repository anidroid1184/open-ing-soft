import { useEffect, useRef, type ReactNode } from 'react'
import { LANGS, type Lang } from '../lang/ast.ts'
import type { Locale } from '../content/types.ts'
import { COLOURS, pointsOf, streakOf, update, useStudent } from '../game/store.ts'
import { Chigui } from './Chigui.tsx'
import { LANG_NAME } from './Code.tsx'
import { Icon } from './icons.tsx'
import { LANGUAGE_ABOUT, S } from './strings.ts'
import { useText } from './useText.ts'

export const LOCALE_NAME: Record<Locale, string> = { es: 'Español', en: 'English', zh: '中文' }

function Panel({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useText()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} className="panel" onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
      <div>
        <header><h2>{title}</h2><button className="round" onClick={() => ref.current?.close()} aria-label={t(S.close)}><Icon name="close" /></button></header>
        {children}
      </div>
    </dialog>
  )
}

function Languages({ onPick }: { onPick?: (l: Lang) => void }) {
  const { t, lang } = useText()
  return (
    <div className="languages">
      {LANGS.map((l) => (
        <button key={l} className={`tile ${l} ${lang === l ? 'on' : ''}`} aria-pressed={lang === l} onClick={() => { update({ lang: l }); onPick?.(l) }}>
          <strong translate="no">{LANG_NAME[l]}</strong><small>{t(LANGUAGE_ABOUT[l])}</small>
        </button>
      ))}
    </div>
  )
}

export function Welcome({ onDone, onClose }: { onDone: () => void; onClose: () => void }) {
  const { t } = useText()
  return (
    <Panel title={t(S.chooseLanguage)} onClose={onClose}>
      <Languages onPick={() => { update({ welcomed: true }); onDone() }} />
      <p className="hintline">{t(S.changeLater)}</p>
    </Panel>
  )
}

export function Profile({ onClose }: { onClose: () => void }) {
  const { t, locale } = useText()
  const s = useStudent()
  const facts: [string, number][] = [[t(S.points), pointsOf(s)], [t(S.streak), streakOf(s)], [t(S.stops), Object.keys(s.done).length], [t(S.skipped), Object.keys(s.skipped).length]]
  return (
    <Panel title={t(S.profile)} onClose={onClose}>
      <div className="me">
        <Chigui size={130} mood="happy" />
        <div>
          <label htmlFor="student-name">{t(S.name)}</label>
          <input id="student-name" value={s.name} maxLength={30} onChange={(e) => update({ name: e.target.value })} />
          <p className="label">{t(S.colour)}</p>
          <div className="colours">{COLOURS.map((c, i) => <button key={c} style={{ background: c }} aria-label={`${t(S.colour)} ${i + 1}`} aria-pressed={s.colour === c} onClick={() => update({ colour: c })} />)}</div>
        </div>
      </div>
      <dl>{facts.map(([k, v]) => <div key={k}><dd>{v}</dd><dt>{k}</dt></div>)}</dl>
      <p className="label">{t(S.siteLanguage)}</p>
      <div className="segments">{(Object.keys(LOCALE_NAME) as Locale[]).map((l) => <button key={l} lang={l} aria-pressed={locale === l} onClick={() => update({ locale: l })}>{LOCALE_NAME[l]}</button>)}</div>
      <p className="label">{t(S.codeLanguage)}</p>
      <Languages />
      <p className="hintline">{t(S.saved)}</p>
    </Panel>
  )
}
