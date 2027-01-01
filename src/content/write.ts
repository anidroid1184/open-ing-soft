// Short names to write sections with. A text is [Spanish, English, Chinese], or one string when it is
// the same in the three, as code is.
import type { Lang, Stmt } from '../lang/ast.ts'
import type { Body, Inputs, Need, SectionContent, Snippet, Step, Stop, Text } from './types.ts'

export type L = string | [string, string, string]
type B = Stmt[] | Body
const x = (l: L): Text => (typeof l === 'string' ? { es: l, en: l, zh: l } : { es: l[0], en: l[1], zh: l[2] })
const maybe = (l?: L) => (l === undefined ? undefined : x(l))
const body = (b: B): Body => (typeof b === 'function' ? b : () => structuredClone(b))

export const snip = (label: string, code: string): Snippet => ({ label, code })
export const byLang = (python: string, javascript: string, java: string, cpp: string, go: string, rust: string): Record<Lang, string> => ({ python, javascript, java, cpp, go, rust })

export const read = (title: L, text: L, more: { code?: Snippet; points?: L[] } = {}): Step => ({ kind: 'read', title: x(title), text: x(text), snippet: more.code, points: more.points?.map(x) })
export const run = (title: L, text: L, b: B): Step => ({ kind: 'watch', title: x(title), text: x(text), body: body(b) })
export const ask = (question: L, right: L, wrong: L[], why?: L, snippet?: Snippet): Step => ({ kind: 'choose', ask: x(question), right: x(right), wrong: wrong.map(x), why: maybe(why), snippet })
export const predict = (b: B, wrong: L[], why?: L): Step => ({ kind: 'predict', body: body(b), wrong: wrong.map(x), why: maybe(why) })
export const order = (question: L, b: B): Step => ({ kind: 'order', ask: x(question), body: body(b) })
export const sequence = (question: L, items: L[], why?: L): Step => ({ kind: 'sequence', ask: x(question), items: items.map(x), why: maybe(why) })
export const sort = (question: L, buckets: L[], items: [L, number][], why?: L): Step => ({ kind: 'sort', ask: x(question), buckets: buckets.map(x), items: items.map(([l, n]) => [x(l), n]), why: maybe(why) })
export const type = (question: L, accept: string | string[], why?: L, more: { code?: Snippet; prompt?: string; exact?: boolean } = {}): Step => ({ kind: 'type', ask: x(question), accept: [accept].flat(), why: maybe(why), snippet: more.code, prompt: more.prompt, exact: more.exact })
export const code = (question: L, start: B, solution: B, hint: L, inputs?: Inputs, needs?: Need[]): Step => ({ kind: 'code', ask: x(question), start: body(start), solution: body(solution), hint: x(hint), inputs, needs })
export const web = (question: L, start: string, solution: string, checks: [L, string][], hint: L): Step => ({ kind: 'web', ask: x(question), start, solution, checks: checks.map(([l, c]) => [x(l), c]), hint: x(hint) })
export const sql = (question: L, setup: string, tables: L, start: string, solution: string, hint: L): Step => ({ kind: 'sql', ask: x(question), setup, tables: x(tables), start, solution, hint: x(hint) })

export const graded = (step: Step) => step.kind !== 'read' && step.kind !== 'watch'

/** Lessons, then practice, then analysis and design, then the evaluation. */
export function section(id: string, lessons: [L, ...Step[]][], lab: [L, ...Step[]], desk: [L, ...Step[]], test: Step[]): SectionContent {
  const stop = (key: string, kind: Stop['kind'], [title, ...steps]: [L, ...Step[]]): Stop => ({ id: `${id}-${key}`, kind, title: x(title), steps })
  const stops = [
    ...lessons.map((l, i) => stop('abcdef'[i], 'lesson', l)),
    stop('lab', 'lab', lab),
    stop('desk', 'desk', desk),
    stop('boss', 'boss', [['Evaluación de la sección', 'Section evaluation', '本节测评'], ...test]),
  ]
  const pool = stops.flatMap((s, lesson) => s.steps.filter((step) => graded(step) && step.kind !== 'code').map((step) => ({ lesson: Math.min(lesson, stops.length - 2), make: () => step })))
  return { stops, exam: pool, examCode: stops.flatMap((s) => s.steps).filter((s) => s.kind === 'code') }
}
