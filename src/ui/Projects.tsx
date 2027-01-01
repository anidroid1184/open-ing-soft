import { useState, type CSSProperties, type FormEvent } from 'react'
import { COURSE, PROJECTS, WORKFLOW, workflowFor } from '../content/projects.ts'
import { LEVELS } from '../content/route.ts'
import { GradeError, gradeOf, repoOf } from '../game/github.ts'
import { projectDone, saveProject, useStudent } from '../game/store.ts'
import type { Lang } from '../lang/ast.ts'
import { CodeView, LANG_NAME } from './Code.tsx'
import { ACCENT, Diagram } from './Diagram.tsx'
import { Icon } from './icons.tsx'
import { PageHead } from './Practice.tsx'
import { S, TROUBLE } from './strings.ts'
import { useText } from './useText.ts'

const RUN: Record<Lang, string> = { python: 'python3 main.py "$@"', javascript: 'node main.js "$@"', java: 'java Main.java "$@"', cpp: './app "$@"', go: './app "$@"', rust: './app "$@"' }
const BUILD: Partial<Record<Lang, string>> = { cpp: 'g++ -O2 -o app main.cpp', go: 'go build -o app main.go', rust: 'rustc -O -o app main.rs' }

function State({ id, of }: { id: string; of: number }) {
  const { t } = useText()
  const s = useStudent()
  const ok = s.projects[id]?.ok
  if (projectDone(s, id)) return <span className="status passed"><Icon name="check" size={16} />{t(S.pDone)}</span>
  return <span className={`status ${ok ? 'open' : ''}`}>{ok ? `${ok.length} ${t(S.of)} ${of}` : t(S.stNew)}</span>
}

export function ProjectsPage() {
  const { t } = useText()
  return (
    <>
      <PageHead title={S.projectsTitle} text={S.projectsText} />
      <main className="groups project-list">
        {PROJECTS.map((p) => {
          const level = LEVELS.find((l) => l.id === p.level)!
          return (
            <a key={p.id} className="project-row" href={`#project-${p.id}`} style={{ '--accent': ACCENT[level.scene] } as CSSProperties}>
              <Diagram name={level.scene} />
              <span><small>{t(S.level)} {p.level}, {p.hours} {t(S.hours)}</small><strong>{t(p.title)}</strong><p>{t(p.about)}</p><State id={p.id} of={p.requirements.length} /></span>
              <Icon name="arrow" size={22} />
            </a>
          )
        })}
      </main>
    </>
  )
}

function File({ name, code }: { name: string; code: string }) {
  const { t } = useText()
  const [copied, setCopied] = useState(false)
  const copy = () => navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) }, () => {})
  return <figure className="snippet file"><figcaption translate="no">{name}<button className="plain" onClick={copy}>{t(copied ? S.copied : S.copy)}</button></figcaption><CodeView code={code.trimEnd()} label={/ya?ml$/.test(name) ? 'YAML' : 'Terminal'} /></figure>
}

export function ProjectPage({ id }: { id: string }) {
  const { t, lang } = useText()
  const project = PROJECTS.find((p) => p.id === id)!
  const level = LEVELS.find((l) => l.id === project.level)!
  const state = useStudent().projects[id]
  const [repo, setRepo] = useState(state?.repo ?? '')
  const [busy, setBusy] = useState(false)
  const [trouble, setTrouble] = useState<GradeError | null>(null)
  const check = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setTrouble(null)
    try { saveProject(id, { repo: repoOf(repo) ?? repo, ...await gradeOf(repo, id) }) } catch (error) { setTrouble(error instanceof GradeError ? error : new GradeError('offline')) }
    setBusy(false)
  }
  return (
    <div style={{ '--accent': ACCENT[level.scene] } as CSSProperties}>
      <header className="section-head">
        <div>
          <a className="plain back" href="#projects"><Icon name="back" size={18} />{t(S.projectsTitle)}</a>
          <h1>{t(project.title)}</h1><p>{t(project.about)}</p>
          <div className="verdict"><small>{t(S.level)} {project.level}, {project.hours} {t(S.hours)}</small><State id={id} of={project.requirements.length} /></div>
        </div>
        <Diagram name={level.scene} />
      </header>
      <main className="section-body project">
        <div>
          <section><h2>{t(S.rules)}</h2><ol className="rules">{project.rules.map((r, i) => <li key={i}>{t(r).split('`').map((part, n) => (n % 2 ? <code key={n} translate="no">{part}</code> : part))}</li>)}</ol>
            {project.starter && <a className="step quiet" href={`https://github.com/${COURSE}/blob/main/${project.starter}`} target="_blank" rel="noreferrer">{t(S.original)}<Icon name="link" size={18} /></a>}
          </section>
          {project.example && <section><h2>{t(S.example)}</h2><CodeView code={project.example.code} label={project.example.label} /></section>}
          <section>
            <h2>{t(S.deliver)}</h2>
            <ol className="rules deliver">
              <li>{t(S.d1)} <a href="https://github.com/new" target="_blank" rel="noreferrer">{t(S.d1link)}</a></li>
              <li>{t(S.d2)} <File name={`run.sh (${LANG_NAME[lang]})`} code={RUN[lang]} />{BUILD[lang] && <>{t(S.d2build)}<File name="build.sh" code={BUILD[lang]!} /></>}
                {project.files.length > 0 && <><p>{t(S.moreFiles)} {project.files.map((f, i) => <span key={f}>{i > 0 && ', '}<code translate="no">{f}</code></span>)}</p>{project.files.includes('test.sh') && <p>{t(S.testNote)}</p>}</>}</li>
              <li>{t(S.d3)}<File name={WORKFLOW} code={workflowFor(id)} /></li>
              <li>{t(S.d4)}</li>
            </ol>
          </section>
        </div>
        <aside>
          <div className="exam-card">
            <form onSubmit={check}>
              <label className="field" htmlFor="repository">{t(S.repository)}<input id="repository" value={repo} placeholder="github.com/…/…" autoCapitalize="off" autoCorrect="off" spellCheck={false} inputMode="url" onChange={(e) => setRepo(e.target.value)} /></label>
              <button className="step" disabled={busy || !repo.trim()}>{t(busy ? S.reading : S.seeResult)}</button>
            </form>
            <div aria-live="polite">{trouble && <div className="feedback"><p>{t(TROUBLE[trouble.trouble])}</p>{trouble.run && <a href={trouble.run} target="_blank" rel="noreferrer">{t(S.seeRun)}</a>}</div>}</div>
            <p className="hintline">{t(S.privacy)}</p>
          </div>
          <h2>{t(S.checked)}</h2>
          <ul className="requirements">{project.requirements.map((r) => {
            const ok = state?.ok?.includes(r.id), why = state?.no?.[r.id]
            return <li key={r.id} className={ok ? 'ok' : why ? 'no' : ''}><Icon name={ok ? 'check' : why ? 'close' : 'dot'} size={20} /><div><strong>{t(r.text)}</strong>{why && <pre translate="no">{why}</pre>}</div></li>
          })}</ul>
          {state?.run && <p><a href={state.run} target="_blank" rel="noreferrer">{t(S.seeRun)}</a></p>}
          <p className="try-here">{t(S.tryHere)}</p>
          <CodeView label="Terminal" code={`git clone https://github.com/${COURSE}\nnode open-ing-soft/projects/grade.mjs ${id} ./my-project`} />
        </aside>
      </main>
    </div>
  )
}
