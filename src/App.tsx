import { useCallback, useEffect, useState } from 'react'
import { CONTENT } from './content/index.ts'
import { PROJECTS } from './content/projects.ts'
import { findSection, LEVELS } from './content/route.ts'
import { SIMS } from './content/sims.ts'
import { LOCALES } from './content/types.ts'
import { quizActivity, stopActivity, type Activity } from './game/activities.ts'
import { progressOf, update, useStudent } from './game/store.ts'
import { LANG_NAME } from './ui/Code.tsx'
import { Icon } from './ui/icons.tsx'
import { LOCALE_NAME, Profile, Welcome } from './ui/Panels.tsx'
import { Player } from './ui/Player.tsx'
import { LabsPage, QuizzesPage, Workshop } from './ui/Practice.tsx'
import { ProjectPage, ProjectsPage } from './ui/Projects.tsx'
import { RoutePage, SectionPage } from './ui/Route.tsx'
import { LibraryPage } from './ui/Library.tsx'
import { SimPage } from './ui/Simulators.tsx'
import { S } from './ui/strings.ts'
import { useText } from './ui/useText.ts'

// The address keeps the open page: #section-1-1, #labs, #sim-git, #library, #workshop, #quizzes, #projects or #project-search
type Page = { name: 'route' | 'labs' | 'workshop' | 'quizzes' | 'projects' | 'library' } | { name: 'section' | 'project' | 'sim'; id: string }
function pageInAddress(): Page {
  const hash = location.hash.slice(1)
  const section = /^section-(\d)-(\d)$/.exec(hash)
  if (section && findSection(`${section[1]}.${section[2]}`)) return { name: 'section', id: `${section[1]}.${section[2]}` }
  const project = PROJECTS.find((p) => hash === `project-${p.id}`)
  if (project) return { name: 'project', id: project.id }
  if (SIMS.some((x) => x.id === hash)) return { name: 'sim', id: hash }
  return hash === 'library' || hash === 'labs' || hash === 'workshop' || hash === 'quizzes' || hash === 'projects' ? { name: hash } : { name: 'route' }
}
const TABS = [['route', S.navRoute, 'section'], ['labs', S.navLabs, 'workshop sim'], ['quizzes', S.navQuizzes, ''], ['projects', S.navProjects, 'project'], ['library', S.navLibrary, '']] as const

export function App() {
  const { t, locale, lang } = useText()
  const student = useStudent()
  const [page, setPage] = useState(pageInAddress)
  const [activity, setActivity] = useState<Activity | null>(null)
  const [panel, setPanel] = useState<null | 'welcome' | 'profile'>(null)

  useEffect(() => {
    const onHash = () => {
      setPage(pageInAddress())
      setActivity(null)
      // The page of the route may have just been drawn.
      if (/^#level-\d$/.test(location.hash)) requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView())
      else scrollTo({ top: 0, behavior: 'instant' })
    }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => { document.documentElement.lang = locale === 'zh' ? 'zh-Hans' : locale }, [locale])
  useEffect(() => { document.body.classList.toggle('playing', activity !== null) }, [activity])

  const go = (id: string | null) => { location.hash = id ? `section-${id.replace('.', '-')}` : 'route' }
  const resume = () => {
    const next = LEVELS.flatMap((l) => l.sections).find((s) => CONTENT[s.id] && progressOf(student, s.id) < 1)
    go(next?.id ?? '9.4')
  }
  const close = useCallback(() => setActivity(null), [])

  return (
    <>
      <nav className="top"><div className="bar-inner">
        <button className="brand" onClick={() => go(null)} aria-label={`open-ing-soft, ${t(S.route)}`}>open-ing-soft</button>
        <div className="tabs">{TABS.map(([name, label, inside]) => <a key={name} href={`#${name}`} aria-current={page.name === name || inside.split(' ').includes(page.name) ? 'page' : undefined}>{t(label)}</a>)}</div>
        <div>
          <button className="pill" onClick={() => setPanel('profile')} translate="no">{LANG_NAME[lang]}</button>
          <label className="pill"><select id="site-language" value={locale} aria-label={t(S.siteLanguage)} onChange={(e) => update({ locale: e.target.value as typeof locale })}>
            {LOCALES.map((l) => <option key={l} value={l}>{LOCALE_NAME[l]}</option>)}
          </select></label>
          <button className="pill" onClick={() => setPanel('profile')} aria-label={t(S.profile)}><Icon name="user" size={20} /></button>
        </div>
      </div></nav>
      {page.name === 'section' && <SectionPage key={page.id} id={page.id} play={(stop) => setActivity(stop === 'quiz' ? quizActivity(`quiz-${page.id}`) : stopActivity(page.id, stop))} back={() => go(null)} />}
      {page.name === 'labs' && <LabsPage play={setActivity} />}
      {page.name === 'workshop' && <Workshop key={lang} />}
      {page.name === 'quizzes' && <QuizzesPage play={setActivity} />}
      {page.name === 'projects' && <ProjectsPage />}
      {page.name === 'project' && <ProjectPage key={page.id} id={page.id} />}
      {page.name === 'library' && <LibraryPage />}
      {page.name === 'sim' && <SimPage key={page.id} id={page.id} />}
      {page.name === 'route' && <RoutePage open={go} start={() => (student.welcomed ? resume() : setPanel('welcome'))} />}
      {activity && <Player key={activity.id} activity={activity} onClose={close} />}
      {panel === 'welcome' && <Welcome onClose={() => setPanel(null)} onDone={() => { setPanel(null); go('1.1') }} />}
      {panel === 'profile' && <Profile onClose={() => setPanel(null)} />}
    </>
  )
}
