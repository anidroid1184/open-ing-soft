import { useEffect, useRef, type ReactNode } from 'react'
import { LANGS, type Lang } from '../lang/ast.ts'
import type { Locale } from '../content/types.ts'
import { LEVELS } from '../content/route.ts'
import { LABS } from '../content/labs.ts'
import { SIMS } from '../content/sims.ts'
import { PROJECTS } from '../content/projects.ts'
import { pointsOf, projectDone, stateOf, streakOf, update, useStudent } from '../game/store.ts'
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
        <button key={l} aria-pressed={lang === l} onClick={() => { update({ lang: l }); onPick?.(l) }}>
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
  const results = Object.values(s.done)
  const of = results.reduce((n, r) => n + r.of, 0)
  const passed = LEVELS.flatMap((l) => l.sections).filter((x) => ['passed', 'skipped'].includes(stateOf(s, x.id).status)).length
  const labs = Object.keys(s.done).filter((id) => id.startsWith('lab-')).length
  const projects = PROJECTS.filter((p) => projectDone(s, p.id)).length
  const facts: [string, string | number][] = [[t(S.skipped), passed], [t(S.score2), of ? `${Math.round((results.reduce((n, r) => n + r.right, 0) / of) * 100)} %` : '0 %'], [t(S.stops), results.length], [t(S.labsDone), `${labs} / ${LABS.length}`], [t(S.simsDone), `${SIMS.filter((x) => s.done[x.id]).length} / ${SIMS.length}`], [t(S.projectsDone), `${projects} / ${PROJECTS.length}`], [t(S.points), pointsOf(s)], [t(S.streak), streakOf(s)]]
  return (
    <Panel title={t(S.profile)} onClose={onClose}>
      <label className="field" htmlFor="student-name">{t(S.name)}<input id="student-name" value={s.name} maxLength={30} onChange={(e) => update({ name: e.target.value })} /></label>
      <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <h3>{t(S.siteLanguage)}</h3>
      <div className="segments">{(Object.keys(LOCALE_NAME) as Locale[]).map((l) => <button key={l} lang={l} aria-pressed={locale === l} onClick={() => update({ locale: l })}>{LOCALE_NAME[l]}</button>)}</div>
      <h3>{t(S.codeLanguage)}</h3>
      <Languages />
      <p className="hintline">{t(S.saved)}</p>
    </Panel>
  )
}
