import { describe, expect, it } from 'vitest'
import { LANGS, str, type Stmt } from '../src/lang/ast.ts'
import { asPrinted, judge, outputOf, source } from '../src/lang/judge.ts'
import { run } from '../src/lang/run.ts'
import { CONTENT } from '../src/content/index.ts'
import { runSql } from '../src/lang/sql.ts'
import { PROGRAMS } from './programs.ts'
import { LOCALES, type Step, type Word } from '../src/content/types.ts'

const text = (t: string | Record<string, string>, l: string) => (typeof t === 'string' ? t : t[l])

function verify(step: Step, where: string) {
  for (const locale of LOCALES) {
    const w: Word = (es, en, zh) => ({ es, en, zh: zh ?? en })[locale]
    for (const lang of LANGS) {
      const label = `${where} ${step.kind} ${locale} ${lang}`
      const clean = (body: Stmt[]) => {
        const result = run(source(body, lang), lang)
        expect(result.error, `${label}\n${source(body, lang)}`).toBeUndefined()
        return result.out.trimEnd()
      }
      if (step.kind === 'watch' || step.kind === 'order') clean(step.body(w))
      if (step.kind === 'predict') {
        const right = clean(step.body(w))
        const wrong = step.wrong.map((o) => asPrinted(text(o, locale), lang))
        expect(new Set([right, ...wrong]).size, `${label}: ${right} / ${wrong}`).toBe(wrong.length + 1)
      }
      if (step.kind === 'fill') {
        const right = clean(step.body(w, step.right(w)))
        for (const wrong of step.wrong(w)) expect(outputOf(step.body(w, wrong), lang), label).not.toBe(right)
      }
      if (step.kind === 'code') {
        clean(step.solution(w))
        expect(judge(source(step.solution(w), lang), step, lang, w), label).toEqual({ ok: true })
        expect(judge(source(step.start(w), lang), step, lang, w).ok, `${label}: solved from the start`).toBe(false)
      }
    }
  }
}

/** Every text exists in every language, and no question has two equal options. */
function shape(step: Step, where: string) {
  const texts = (v: unknown): void => {
    if (!v || typeof v !== 'object') return
    if ('es' in v && 'en' in v && 'zh' in v) for (const l of LOCALES) expect((v as Record<string, string>)[l]?.trim(), `${where} ${l}`).toBeTruthy()
    else Object.values(v).forEach(texts)
  }
  texts(step)
  for (const l of LOCALES) {
    const distinct = (list: Record<string, string>[]) => expect(new Set(list.map((t) => t[l])).size, `${where} ${l} repeats: ${list.map((t) => t[l])}`).toBe(list.length)
    if (step.kind === 'choose') { distinct([step.right, ...step.wrong]); expect(step.wrong.length, where).toBeGreaterThan(1) }
    if (step.kind === 'sequence') distinct(step.items)
    if (step.kind === 'sort') { distinct(step.items.map((i) => i[0])); distinct(step.buckets); expect(new Set(step.items.map((i) => i[1])), where).toEqual(new Set(step.buckets.keys())) }
  }
}

for (const [id, section] of Object.entries(CONTENT)) {
  describe(`section ${id}`, () => {
    for (const stop of section.stops) it(stop.id, () => stop.steps.forEach((s, i) => { verify(s, `${stop.id}#${i}`); shape(s, `${stop.id}#${i}`) }))
    it('databases', async () => { for (const s of section.stops.flatMap((x) => x.steps)) if (s.kind === 'sql') { const [mine, start] = [await runSql(s.setup, s.solution), await runSql(s.setup, s.start)]; expect(mine.error, s.solution).toBeUndefined(); expect(mine.rows.length, s.solution).toBeGreaterThan(0); expect(JSON.stringify(start.rows), s.solution).not.toBe(JSON.stringify(mine.rows)) } })
    it('exam', () => {
      for (let seed = 1; seed <= 25; seed++) {
        let n = seed
        const random = (min: number, max: number) => { n = (n * 16807) % 2147483647; return min + (n % (max - min + 1)) }
        section.exam.forEach((g, i) => verify(g.make(random), `exam#${i} seed ${seed}`))
      }
      section.examCode.forEach((s, i) => verify(s, `examCode#${i}`))
      expect(section.exam.length).toBeGreaterThanOrEqual(10)
    })
  })
}

it('every piece of the language runs in every language', () => {
  for (const [name, body] of Object.entries(PROGRAMS)) for (const lang of LANGS) {
    const result = run(source(body, lang), lang)
    expect(result.error, `${name} ${lang}\n${source(body, lang)}`).toBeUndefined()
    expect(result.out.toLowerCase(), `${name} ${lang}`).toBe(run(source(body, 'python'), 'python').out.toLowerCase())
  }
})

it('student mistakes are explained, not just rejected', () => {
  const code = (src: string, lang: (typeof LANGS)[number]) => run(src, lang).error?.code
  expect(code('int x = 3', 'java')).toBe('semicolon')
  expect(code('let x = 1;\nx = 2;', 'rust')).toBe('notMutable')
  expect(code('const x = 1\nx = 2', 'javascript')).toBe('constant')
  expect(code('x := 1', 'go')).toBe('unused')
  expect(code('print(edad)', 'python')).toBe('undefined')
  expect(code('print("a" + 1)', 'python')).toBe('operands')
  expect(code('int x = "a";', 'cpp')).toBe('mismatch')
  expect(code('if 1 < 2:\nprint(1)', 'python')).toBe('noIndent')
  expect(code('print(“hola”)', 'python')).toBe('curlyQuote')
  expect(code('while True:\n    print(1)', 'python')).toBe('endless')
  expect(code('class A:\n    print(1)', 'python')).toBe('notYet')
  expect(code('xs = [1]\nprint(xs[3])', 'python')).toBe('range')
  expect(code('x = 1\nif x = 1:\n    print(1)', 'python')).toBe('assignInIf')
  expect(code('print("hola)', 'python')).toBe('openString')
  expect(code('println!("{}");', 'rust')).toBe('placeholders')
  expect(code('print(true)', 'python')).toBe('boolCase')
  expect(code('println("a");', 'java')).toBe('printName')
  expect(code('x = 5;', 'java')).toBe('needsLet')
})

it('other ways to write the same are accepted', () => {
  expect(run('x = 2\nprint(f"hay {x + 1} aquí")', 'python').out).toBe('hay 3 aquí\n')
  expect(run('let x = 2\nconsole.log(`hay ${x}`)', 'javascript').out).toBe('hay 2\n')
  expect(run('let x = 2;\nprintln!("hay {x}");', 'rust').out).toBe('hay 2\n')
  expect(run('std::cout << 7 / 2 << "\\n";', 'cpp').out).toBe('3\n')
  expect(run('int x = 3; x++; x += 2;\nSystem.out.println("x" + x + 1);', 'java').out).toBe('x61\n')
  expect(run('print(7 / 2, 8 / 2)', 'python').out).toBe('3.5 4.0\n')
  expect(source([{ k: 'print', args: [str('a "b"')], sep: ' ', newline: true, line: 0 }], 'go')).toBe('fmt.Println("a \\"b\\"")')
})
