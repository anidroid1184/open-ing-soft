// Everything that opens in the player: the stops of a section, its exam, the guided labs and the quizzes.
import { CONTENT } from '../content/index.ts'
import { LABS } from '../content/labs.ts'
import { findSection, LEVELS } from '../content/route.ts'
import type { Step, Text } from '../content/types.ts'
import { finishStop, skipSection } from './store.ts'

export type Queued = { step: Step; first: boolean; lesson?: number }
export type Activity = {
  id: string
  /** In practice there are hints, and what was missed comes back. The rest are answered only once. */
  kind: 'practice' | 'evaluation' | 'exam' | 'quiz'
  level: number
  begin: () => Queued[]
  /** What to study again, by the `lesson` of each missed question. */
  review: Text[]
  finish: (right: number, of: number, passed: boolean) => void
}

const EXAM_QUESTIONS = 10
const random = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
function pick<T>(from: T[], n: number): T[] {
  const pool = [...from]
  while (pool.length > n) pool.splice(random(0, pool.length - 1), 1)
  return pool
}
const save = (id: string) => (right: number, of: number) => finishStop(id, right, of)
const inOrder = (steps: Step[]) => (): Queued[] => steps.map((step) => ({ step, first: true }))

export function stopActivity(section: string, stop: string): Activity {
  const level = findSection(section)!.level.id
  const { stops, exam, examCode } = CONTENT[section]
  if (stop !== 'exam') {
    const { kind, steps } = stops.find((s) => s.id === stop)!
    return { id: stop, kind: kind === 'boss' ? 'evaluation' : 'practice', level, begin: inOrder(steps), review: [], finish: save(stop) }
  }
  const begin = () => {
    const code = examCode[random(0, examCode.length - 1)]
    const lab = stops.findIndex((s) => s.kind === 'lab')
    return [...pick(exam, EXAM_QUESTIONS).map((g) => ({ step: g.make(random), first: true, lesson: g.lesson })), ...(code ? [{ step: code as Step, first: true, lesson: lab }] : [])]
  }
  return { id: `${section}-exam`, kind: 'exam', level, begin, review: stops.map((s) => s.title), finish: (_r, _o, passed) => { if (passed) skipSection(section) } }
}

export function labActivity(id: string): Activity {
  const lab = LABS.find((l) => l.id === id)!
  return { id, kind: 'practice', level: lab.level, begin: inOrder(lab.steps), review: [], finish: save(id) }
}

/** `quiz-4.1` asks about a section, `quiz-4` about a level and `quiz-all` about the whole course. The questions change every time. */
export const QUIZ_SIZE = { section: 8, level: 15, all: 20 }
export function quizActivity(id: string): Activity {
  const about = id.slice(5)
  const sections = LEVELS.flatMap((l) => l.sections).filter((s) => CONTENT[s.id] && (about === 'all' || s.id === about || s.id.startsWith(`${about}.`)))
  const size = about === 'all' ? QUIZ_SIZE.all : about.includes('.') ? QUIZ_SIZE.section : QUIZ_SIZE.level
  const begin = () => {
    // The same share for each section, and then a few are left out.
    const each = Math.ceil(size / sections.length)
    const all = sections.flatMap((s, i) => pick(CONTENT[s.id].exam, each).map((g) => ({ step: g.make(random), first: true, lesson: sections.length > 1 ? i : g.lesson })))
    return pick(all, size).map((q) => ({ q, at: Math.random() })).sort((a, b) => a.at - b.at).map(({ q }) => q)
  }
  return { id, kind: 'quiz', level: about === 'all' ? 9 : Number(about[0]), begin, review: (sections.length > 1 ? sections : CONTENT[about].stops).map((s) => s.title), finish: save(id) }
}
