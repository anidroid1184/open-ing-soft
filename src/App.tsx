import { useCallback, useEffect, useState } from 'react'
import { CONTENT } from './content/index.ts'
import { findSection, LEVELS } from './content/route.ts'
import { LOCALES } from './content/types.ts'
import { pointsOf, progressOf, streakOf, update, useStudent } from './game/store.ts'
import { Chigui } from './ui/Chigui.tsx'
import { LANG_NAME } from './ui/Code.tsx'
import { Icon } from './ui/icons.tsx'
import { LOCALE_NAME, Profile, Welcome } from './ui/Panels.tsx'
import { Player } from './ui/Player.tsx'
import { RoutePage, SectionPage } from './ui/Route.tsx'
import { S } from './ui/strings.ts'
import { useText } from './ui/useText.ts'

// The address keeps the open section: #section-1-1
const sectionInAddress = () => {
  const m = /^#section-(\d)-(\d)$/.exec(location.hash)
  return m && findSection(`${m[1]}.${m[2]}`) ? `${m[1]}.${m[2]}` : null
}

export function App() {
  const { t, locale, lang } = useText()
  const student = useStudent()
  const [section, setSection] = useState(sectionInAddress)
  const [stop, setStop] = useState<string | null>(null)
  const [panel, setPanel] = useState<null | 'welcome' | 'profile'>(null)

  useEffect(() => {
    const onHash = () => { setSection(sectionInAddress()); setStop(null) }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => { document.documentElement.lang = locale === 'zh' ? 'zh-Hans' : locale }, [locale])
  useEffect(() => { document.body.classList.toggle('playing', stop !== null) }, [stop])

  const go = (id: string | null) => { location.hash = id ? `section-${id.replace('.', '-')}` : 'route' }
  const resume = () => {
    const next = LEVELS.flatMap((l) => l.sections).find((s) => CONTENT[s.id] && progressOf(student, s.id) < 1)
    go(next?.id ?? '1.3')
  }
  const close = useCallback(() => setStop(null), [])

  return (
    <>
      <nav className="top">
        <button className="brand" onClick={() => go(null)} aria-label={`open-ing-soft, ${t(S.route)}`}><Chigui size={40} /><span>open-ing-soft</span></button>
        <div>
          <button className="pill" onClick={() => setPanel('profile')} translate="no">{LANG_NAME[lang]}</button>
          <label className="pill"><select id="site-language" value={locale} aria-label={t(S.siteLanguage)} onChange={(e) => update({ locale: e.target.value as typeof locale })}>
            {LOCALES.map((l) => <option key={l} value={l}>{LOCALE_NAME[l]}</option>)}
          </select></label>
          <button className="pill score" onClick={() => setPanel('profile')} aria-label={`${t(S.profile)}: ${pointsOf(student)} ${t(S.points)}, ${t(S.streak)} ${streakOf(student)}`}>
            <Icon name="flame" size={18} solid />{streakOf(student)}<Icon name="star" size={18} solid />{pointsOf(student)}
          </button>
        </div>
      </nav>
      {section ? <SectionPage id={section} play={setStop} back={() => go(null)} />
        : <RoutePage open={go} start={() => (student.welcomed ? resume() : setPanel('welcome'))} />}
      {section && stop && <Player key={stop} section={section} stop={stop} onClose={close} />}
      {panel === 'welcome' && <Welcome onClose={() => setPanel(null)} onDone={() => { setPanel(null); go('1.1') }} />}
      {panel === 'profile' && <Profile onClose={() => setPanel(null)} />}
    </>
  )
}
