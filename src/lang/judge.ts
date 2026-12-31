import type { Lang, Stmt } from './ast.ts'
import { printBody } from './print.ts'
import { run } from './run.ts'
import type { Step, Word } from '../content/types.ts'

export const source = (body: Stmt[], lang: Lang) => printBody(body, lang).join('\n')
export const outputOf = (body: Stmt[], lang: Lang, inputs = {}) => run(source(body, lang), lang, inputs).out.trimEnd()

/** Python writes True and False with a capital letter; the options have to match it. */
export const asPrinted = (text: string, lang: Lang) =>
  lang === 'python' ? text.replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False') : text

export type Verdict =
  | { ok: true }
  | { ok: false; reason: 'output'; expected: string; got: string; inputs: Record<string, number | string | boolean> | null }
  | { ok: false; reason: 'if' }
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
  if (step.needs?.includes('if') && !/\bif\b/.test(code)) return { ok: false, reason: 'if' }
  return { ok: true }
}
