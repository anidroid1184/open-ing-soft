import type { Lang, Stmt } from './ast.ts'
import { printBody } from './print.ts'
import { run, type Inputs } from './run.ts'
import { parse } from './parse.ts'
import type { Need, Step, Word } from '../content/types.ts'

export const source = (body: Stmt[], lang: Lang) => printBody(body, lang).join('\n')
export const outputOf = (body: Stmt[], lang: Lang, inputs = {}) => run(source(body, lang), lang, inputs).out.trimEnd()

/** Python writes True and False with a capital letter; the options have to match it. */
export const asPrinted = (text: string, lang: Lang) =>
  lang === 'python' ? text.replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False') : text

export type Verdict =
  | { ok: true }
  | { ok: false; reason: 'output'; expected: string; got: string; inputs: Inputs | null }
  | { ok: false; reason: 'needs'; need: Need }
  | { ok: false; reason: 'error'; error: NonNullable<ReturnType<typeof run>['error']> }

const clean = (text: string) => text.trimEnd().split('\n').map((line) => line.trimEnd()).join('\n')

/** Compares the student's program with the solution, also with values the student has not seen. */
export function judge(code: string, step: Extract<Step, { kind: 'code' }>, lang: Lang, w: Word): Verdict {
  const solution = step.solution(w)
  for (const inputs of [null, ...(step.inputs?.(w) ?? [])]) {
    const mine = run(code, lang, inputs ?? {})
    if (mine.error) return { ok: false, reason: 'error', error: mine.error }
    const expected = outputOf(solution, lang, inputs ?? {})
    if (clean(mine.out) !== clean(expected)) return { ok: false, reason: 'output', expected, got: clean(mine.out), inputs }
  }
  const used = new Set<string>()
  const look = (stmts: Stmt[]) => stmts.forEach((s) => {
    used.add(s.k === 'while' || s.k === 'for' || s.k === 'each' ? 'loop' : s.k === 'fn' ? 'function' : s.k)
    if (s.k === 'if') look([...s.then, ...s.other])
    if ('body' in s) look(s.body)
  })
  look(parse(code, lang))
  const need = step.needs?.find((n) => !used.has(n))
  if (need) return { ok: false, reason: 'needs', need }
  return { ok: true }
}
