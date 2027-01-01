// Runs the programs of every lesson with the real Python, Node, Java, C++, Go and Rust, and compares
// them with the simulator. Needs those tools installed. Give a language to check only that one, and the start
// of a section number to check only those: check-compilers.ts rust 3. The guided labs are `labs`.
import { execFile } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { LANGS, type Lang, type Stmt } from '../src/lang/ast.ts'
import { outputOf, source } from '../src/lang/judge.ts'
import { wholeProgram } from '../src/lang/print.ts'
import { CONTENT } from '../src/content/index.ts'
import { LABS } from '../src/content/labs.ts'
import type { SectionContent, Word } from '../src/content/types.ts'
import { PROGRAMS } from '../tests/programs.ts'

const w: Word = (es) => es
const wanted = process.argv[3] ?? ''
const bodies: Stmt[][] = wanted && wanted !== 'programs' ? [] : Object.values(PROGRAMS)
for (const [id, section] of Object.entries({ ...CONTENT, labs: { stops: LABS, exam: [], examCode: [] } as SectionContent })) {
  if (!id.startsWith(wanted)) continue
  for (const step of [...section.stops.flatMap((s) => s.steps), ...section.exam.map((g) => g.make((min) => min)), ...section.examCode]) {
    if (step.kind === 'watch' || step.kind === 'predict' || step.kind === 'order') bodies.push(step.body(w))
    if (step.kind === 'fill') bodies.push(step.body(w, step.right(w)))
    if (step.kind === 'code') bodies.push(step.solution(w))
  }
}

const run = promisify(execFile)
const FILE: Record<Lang, string> = { python: 'main.py', javascript: 'main.js', java: 'Main.java', cpp: 'main.cpp', go: 'main.go', rust: 'main.rs' }
async function execute(lang: Lang, dir: string): Promise<string> {
  const file = join(dir, FILE[lang])
  const sh = async (cmd: string, args: string[]) => (await run(cmd, args, { cwd: dir, encoding: 'utf8' })).stdout
  if (lang === 'python') return sh('python3', [file])
  if (lang === 'javascript') return sh('node', [file])
  if (lang === 'java') return sh('java', ['-Dstdout.encoding=UTF-8', '-Dfile.encoding=UTF-8', file])
  if (lang === 'go') return sh('go', ['run', file])
  await sh(lang === 'cpp' ? 'g++' : 'rustc', [file, '-o', join(dir, 'main')])
  return sh(join(dir, 'main'), [])
}

const only = process.argv[2] as Lang | 'all' | undefined
let failed = 0
for (const lang of only && only !== 'all' ? [only] : LANGS) {
  const base = mkdtempSync(join(tmpdir(), `check-${lang}-`))
  const queue = bodies.map((body, i) => ({ body, i }))
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const dir = join(base, String(job.i))
      mkdirSync(dir)
      const code = wholeProgram(source(job.body, lang), lang)
      writeFileSync(join(dir, FILE[lang]), code)
      const real = await execute(lang, dir).then((o) => o.trimEnd(), (e) => String(e.stderr || e))
      const ours = outputOf(job.body, lang)
      if (real !== ours) { failed++; console.log(`--- ${lang} #${job.i}\n${code}\nreal: ${real}\nours: ${ours}`) }
    }
  }
  await Promise.all(Array.from({ length: availableParallelism() }, worker))
  console.log(`${lang}: ${bodies.length} programs checked`)
}
process.exit(failed ? 1 : 0)
