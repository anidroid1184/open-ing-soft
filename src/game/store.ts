import { useSyncExternalStore } from 'react'
import { LANGS, type Lang } from '../lang/ast.ts'
import { LOCALES, type Locale } from '../content/types.ts'
import { CONTENT } from '../content/index.ts'

// Only facts are saved: what was finished and when. Points and streaks are worked out from them.
export type Student = {
  name: string
  locale: Locale
  lang: Lang
  welcomed: boolean
  /** Stop id -> how many steps were right at the first try, out of how many. */
  done: Record<string, { right: number; of: number }>
  /** Section id -> the day it was skipped with the exam. */
  skipped: Record<string, string>
  days: string[]
  /** Project id -> the repository, and how its last evaluation ended. */
  projects: Record<string, ProjectState>
  /** Missed questions, as stop#step. `due` is the day to ask again and `box` counts the reviews that went well. */
  missed: Record<string, { box: number; due: string }>
}
export type ProjectState = { repo: string; ok?: string[]; no?: Record<string, string>; run?: string }

const KEY = 'open-ing-soft'

function firstLocale(): Locale {
  const wanted = navigator.language.slice(0, 2)
  return LOCALES.find((l) => l === wanted) ?? 'en'
}

function load(): Student {
  const fresh: Student = { name: '', locale: firstLocale(), lang: 'python', welcomed: false, done: {}, skipped: {}, days: [], projects: {}, missed: {} }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    const student = { ...fresh, ...saved }
    if (!LANGS.includes(student.lang)) student.lang = fresh.lang
    if (!LOCALES.includes(student.locale)) student.locale = fresh.locale
    return student
  } catch {
    return fresh
  }
}

let student = load()
const listeners = new Set<() => void>()

export function update(change: Partial<Student>) {
  student = { ...student, ...change }
  try { localStorage.setItem(KEY, JSON.stringify(student)) } catch { /* private window: it lasts until the page closes */ }
  listeners.forEach((f) => f())
}
export const useStudent = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => student)

const dayName = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const today = () => dayName(new Date())
const withToday = () => (student.days.includes(today()) ? student.days : [...student.days, today()])

export function finishStop(id: string, right: number, of: number) {
  const before = student.done[id]
  const best = before && before.right > right ? before : { right, of }
  update({ done: { ...student.done, [id]: best }, days: withToday() })
}
export const skipSection = (id: string) => update({ skipped: { ...student.skipped, [id]: today() }, days: withToday() })

export function saveProject(id: string, state: ProjectState) {
  update({ projects: { ...student.projects, [id]: state }, days: withToday() })
}

const WAIT = [0, 3, 7]
/** A question that was missed is asked again today, after 3 days and after 7. If it is missed again, it starts over. */
export function noteAnswer(key: string, ok: boolean, reviewing: boolean) {
  const missed = { ...student.missed }
  if (!ok) missed[key] = { box: 0, due: today() }
  else if (!reviewing || !missed[key]) return
  else {
    const box = missed[key].box + 1
    const day = new Date()
    day.setDate(day.getDate() + (WAIT[box] ?? 0))
    if (box < WAIT.length) missed[key] = { box, due: dayName(day) }
    else delete missed[key]
  }
  update({ missed })
}
export const dueOf = (s: Student) => Object.entries(s.missed).filter(([, m]) => m.due <= today()).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([key]) => key)

/** A project is approved when everything that it asks for is right. */
export const projectDone = (s: Student, id: string) => { const p = s.projects[id]; return Boolean(p?.ok?.length && !Object.keys(p.no ?? {}).length) }

const BASE = { lesson: 20, lab: 40, desk: 30, boss: 50 }
export function pointsOf(s: Student): number {
  let total = Object.keys(s.skipped).length * 100
  for (const section of Object.values(CONTENT)) {
    for (const stop of section.stops) {
      const done = s.done[stop.id]
      if (done) total += BASE[stop.kind] + done.right * 2
    }
  }
  for (const [id, done] of Object.entries(s.done)) if (/^(lab|quiz|sim)-/.test(id)) total += (id[0] === 'l' ? 60 : id[0] === 's' ? 40 : 20) + done.right * 2
  for (const p of Object.values(s.projects)) total += (p.ok?.length ?? 0) * 40
  return total
}
export function streakOf(s: Student): number {
  const day = new Date()
  if (!s.days.includes(dayName(day))) day.setDate(day.getDate() - 1)
  let n = 0
  while (s.days.includes(dayName(day))) { n++; day.setDate(day.getDate() - 1) }
  return n
}
/** The share of right answers that approves an evaluation. */
export const PASS = 0.7
export const share = (r?: { right: number; of: number }) => (r && r.of ? r.right / r.of : 0)

export type SectionState = { finished: number; stops: number; progress: number; grade: number | null; status: 'soon' | 'new' | 'open' | 'review' | 'passed' | 'skipped' }
/** Where the student is in a section. It is passed when its evaluation is, and everything else is done. */
export function stateOf(s: Student, section: string): SectionState {
  const stops = CONTENT[section]?.stops
  if (!stops) return { finished: 0, stops: 0, progress: 0, grade: null, status: 'soon' }
  const result = s.done[stops.find((stop) => stop.kind === 'boss')!.id]
  const grade = result ? share(result) : null
  const failed = grade !== null && grade < PASS
  const finished = stops.filter((stop) => s.done[stop.id]).length - (failed ? 1 : 0)
  if (s.skipped[section]) return { finished, stops: stops.length, progress: 1, grade, status: 'skipped' }
  const status = finished === stops.length ? 'passed' : failed ? 'review' : finished ? 'open' : 'new'
  return { finished, stops: stops.length, progress: finished / stops.length, grade, status }
}
export const progressOf = (s: Student, section: string) => stateOf(s, section).progress
