// Opens every HTML exercise in Chrome: the solution must pass all its checks, and the start must not.
import { chromium } from 'playwright-core'
import { CONTENT } from '../src/content/index.ts'
import { LABS } from '../src/content/labs.ts'
import { sealed } from '../src/lang/page.ts'

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 400, height: 400 } })
await page.route('http://lab.test/', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>' }))
await page.goto('http://lab.test/')
const check = (html: string) => page.evaluate((srcdoc) => new Promise<boolean[]>((done) => {
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', 'allow-scripts')
  addEventListener('message', (e) => { if (e.source === frame.contentWindow) { frame.remove(); done(e.data.results) } })
  frame.srcdoc = srcdoc
  document.body.append(frame)
  setTimeout(() => done([]), 3000)
}), html)

let count = 0
let failed = 0
for (const section of [...Object.values(CONTENT), { stops: LABS }]) for (const stop of section.stops) for (const step of stop.steps) {
  if (step.kind !== 'web') continue
  count++
  const checks = step.checks.map((c) => c[1])
  const solution = await check(sealed(step.solution, checks, 'x'))
  const start = await check(sealed(step.start, checks, 'x'))
  if (solution.length !== checks.length || !solution.every(Boolean) || start.every(Boolean)) { failed++; console.log(stop.id, step.ask.en, { solution, start }) }
}
console.log(`${count} pages checked`)
await browser.close()
process.exit(failed ? 1 : 0)
