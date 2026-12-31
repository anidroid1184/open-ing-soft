// Runs the programs of every lesson with the real Python, Node, Java, C++, Go and Rust, and compares
// them with the simulator. Needs those tools installed.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { LANGS, type Lang, type Stmt } from '../src/lang/ast.ts'
import { outputOf, source } from '../src/lang/judge.ts'
import { wholeProgram } from '../src/lang/print.ts'
import { section11 } from '../src/content/section-1-1.ts'
import { section12 } from '../src/content/section-1-2.ts'
import type { Word } from '../src/content/types.ts'

const w: Word = (es) => es
const bodies: Stmt[][] = []
for (const section of [section11, section12]) {
  for (const step of [...section.stops.flatMap((s) => s.steps), ...section.exam.map((g) => g.make((min) => min)), ...section.examCode]) {
    if (step.kind === 'watch' || step.kind === 'predict' || step.kind === 'order') bodies.push(step.body(w))
    if (step.kind === 'fill') bodies.push(step.body(w, step.right(w)))
    if (step.kind === 'code') bodies.push(step.solution(w))
  }
}

const FILE: Record<Lang, string> = { python: 'main.py', javascript: 'main.js', java: 'Main.java', cpp: 'main.cpp', go: 'main.go', rust: 'main.rs' }
const execute = (lang: Lang, dir: string): string => {
  const file = join(dir, FILE[lang])
  const sh = (cmd: string, args: string[]) => execFileSync(cmd, args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  if (lang === 'python') return sh('python3', [file])
  if (lang === 'javascript') return sh('node', [file])
  if (lang === 'java') return sh('java', ['-Dstdout.encoding=UTF-8', '-Dfile.encoding=UTF-8', file])
  if (lang === 'go') return sh('go', ['run', file])
  sh(lang === 'cpp' ? 'g++' : 'rustc', [file, '-o', join(dir, 'main')])
  return sh(join(dir, 'main'), [])
}

const only = process.argv[2] as Lang | undefined
let failed = 0
for (const lang of only ? [only] : LANGS) {
  const base = mkdtempSync(join(tmpdir(), `check-${lang}-`))
  bodies.forEach((body, i) => {
    const dir = join(base, String(i))
    mkdirSync(dir)
    const code = wholeProgram(source(body, lang), lang)
    writeFileSync(join(dir, FILE[lang]), code)
    let real: string
    try { real = execute(lang, dir).trimEnd() } catch (e) { real = String((e as { stderr?: string }).stderr ?? e) }
    const ours = outputOf(body, lang)
    if (real !== ours) { failed++; console.log(`--- ${lang} #${i}\n${code}\nreal: ${real}\nours: ${ours}`) }
  })
  console.log(`${lang}: ${bodies.length} programs checked`)
}
process.exit(failed ? 1 : 0)
