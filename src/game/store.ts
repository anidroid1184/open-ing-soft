import { useSyncExternalStore } from 'react'
import { LANGS, type Lang } from '../lang/ast.ts'
import { LOCALES, type Locale } from '../content/types.ts'
import { CONTENT } from '../content/index.ts'

// Only facts are saved: what was finished and when. Points and streaks are worked out from them.
export type Student = {
  name: string
  colour: string
  locale: Locale
  lang: Lang
  welcomed: boolean
  /** Stop id -> how many steps were right at the first try, out of how many. */
  done: Record<string, { right: number; of: number }>
  /** Section id -> the day it was skipped with the exam. */
  skipped: Record<string, string>
  days: string[]
}

export const COLOURS = ['#b9774a', '#d9a05b', '#8c6a5a', '#e58f7b', '#7f9c8a', '#9a86b8']
const KEY = 'open-ing-soft'

function firstLocale(): Locale {
  const wanted = navigator.language.slice(0, 2)
  return LOCALES.find((l) => l === wanted) ?? 'en'
}

function load(): Student {
  const fresh: Student = { name: '', colour: COLOURS[0], locale: firstLocale(), lang: 'python', welcomed: false, done: {}, skipped: {}, days: [] }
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

const BASE = { lesson: 20, lab: 40, desk: 30, boss: 50 }
export function pointsOf(s: Student): number {
  let total = Object.keys(s.skipped).length * 100
  for (const section of Object.values(CONTENT)) {
    for (const stop of section.stops) {
      const done = s.done[stop.id]
      if (done) total += BASE[stop.kind] + done.right * 2
    }
  }
  return total
}
export function streakOf(s: Student): number {
  const day = new Date()
  if (!s.days.includes(dayName(day))) day.setDate(day.getDate() - 1)
  let n = 0
  while (s.days.includes(dayName(day))) { n++; day.setDate(day.getDate() - 1) }
  return n
}
export function progressOf(s: Student, section: string): number {
  if (s.skipped[section]) return 1
  const stops = CONTENT[section]?.stops
  return stops ? stops.filter((stop) => s.done[stop.id]).length / stops.length : 0
}
