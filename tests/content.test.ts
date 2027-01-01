import { afterEach, describe, expect, it, vi } from 'vitest'
import { LANGS, str, type Stmt } from '../src/lang/ast.ts'
import { asPrinted, judge, outputOf, source } from '../src/lang/judge.ts'
import { run } from '../src/lang/run.ts'
import { CONTENT } from '../src/content/index.ts'
import { PROJECTS, workflowFor } from '../src/content/projects.ts'
import { LEVELS } from '../src/content/route.ts'
import { gradeOf, repoOf } from '../src/game/github.ts'
import { LABS } from '../src/content/labs.ts'
import { runSql } from '../src/lang/sql.ts'
// @ts-expect-error the grader is plain JavaScript, so that it runs with nothing installed
import { CHECKS } from '../projects/checks.mjs'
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

async function databases(steps: Step[]) {
  for (const s of steps) if (s.kind === 'sql') {
    const [mine, start] = [await runSql(s.setup, s.solution), await runSql(s.setup, s.start)]
    expect(mine.error, s.solution).toBeUndefined()
    expect(mine.rows.length, s.solution).toBeGreaterThan(0)
    expect(JSON.stringify(start.rows), s.solution).not.toBe(JSON.stringify(mine.rows))
  }
}

describe('labs', () => {
  for (const lab of LABS) it(lab.id, async () => {
    lab.steps.forEach((s, i) => { verify(s, `${lab.id}#${i}`); shape(s, `${lab.id}#${i}`) })
    await databases(lab.steps)
  })
  it('two per level, with different names', () => {
    for (let level = 1; level <= 9; level++) expect(LABS.filter((l) => l.level === level).length).toBe(2)
    expect(new Set(LABS.map((l) => l.id)).size).toBe(LABS.length)
  })
})

for (const [id, section] of Object.entries(CONTENT)) {
  describe(`section ${id}`, () => {
    for (const stop of section.stops) it(stop.id, () => stop.steps.forEach((s, i) => { verify(s, `${stop.id}#${i}`); shape(s, `${stop.id}#${i}`) }))
    it('databases', () => databases(section.stops.flatMap((x) => x.steps)))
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

describe('projects', () => {
  it('the page explains exactly what the grader checks', () => {
    expect(PROJECTS.map((p) => p.id)).toEqual(Object.keys(CHECKS))
    for (const p of PROJECTS) {
      expect(p.requirements.map((r) => r.id), p.id).toEqual(Object.keys(CHECKS[p.id]))
      for (const l of LOCALES) for (const text of [p.title, p.about, ...p.rules, ...p.requirements.map((r) => r.text)]) expect(text[l]?.trim(), p.id).toBeTruthy()
      expect(p.files.includes('test.sh'), p.id).toBe('tests' in CHECKS[p.id])
      expect(workflowFor(p.id)).toContain(`project: ${p.id}\n`)
    }
    for (const level of LEVELS) expect(PROJECTS.some((p) => p.level === level.id)).toBe(true)
  })
  it('understands the address of a repository', () => {
    for (const text of ['ana/shop', 'github.com/ana/shop', 'https://github.com/ana/shop.git', ' https://github.com/ana/shop/tree/main?x ', 'https://www.github.com/ana/shop/']) expect(repoOf(text), text).toBe('ana/shop')
    for (const text of ['', 'ana', 'https://example.com/ana/shop', 'github.com/ana']) expect(repoOf(text), text).toBeNull()
  })

  const note = { title: 'open-ing-soft', message: JSON.stringify({ project: 'expenses', ok: ['add'], no: { top: 'x' } }) }
  const run = { id: 1, status: 'completed', html_url: 'https://github.com/r', referenced_workflows: [{ path: 'anidroid1184/open-ing-soft/.github/workflows/grade.yml@main' }] }
  const github = (runs: unknown[], notes: unknown[] = [note]) => vi.stubGlobal('fetch', async (url: string) => Response.json(url.includes('/workflows/') ? { workflow_runs: runs } : url.endsWith('/jobs') ? { jobs: [{ id: 2 }] } : notes))
  afterEach(() => { vi.unstubAllGlobals() })
  it('reads the result of an evaluation', async () => {
    github([run])
    expect(await gradeOf('ana/shop', 'expenses')).toEqual({ ok: ['add'], no: { top: 'x' }, run: run.html_url })
    await expect(gradeOf('ana/shop', 'agent')).rejects.toMatchObject({ trouble: 'other' })
    await expect(gradeOf('ana', 'agent')).rejects.toMatchObject({ trouble: 'address' })
  })
  it('explains what went wrong', async () => {
    const trouble = async (want: string) => expect(gradeOf('ana/shop', 'expenses')).rejects.toMatchObject({ trouble: want })
    github([]); await trouble('never')
    github([{ ...run, status: 'in_progress' }]); await trouble('running')
    github([{ ...run, referenced_workflows: [{ path: 'ana/shop/.github/workflows/grade.yml@main' }] }]); await trouble('copied')
    github([run], []); await trouble('broken')
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 })); await trouble('missing')
    vi.stubGlobal('fetch', async () => new Response('', { status: 403 })); await trouble('busy')
  })
})
