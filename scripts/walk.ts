// Answers the whole course in Chrome, at the size of a phone. Every stop must end at 100 %, with no errors and nothing wider than the screen.
// Run `pnpm build && pnpm exec vite preview` first. SITE and CHROME change the address and the browser; an argument limits the sections ("4", "4.1", or "labs" for the guided labs).
import { chromium } from 'playwright-core'
import { CONTENT } from '../src/content/index.ts'
import { LABS } from '../src/content/labs.ts'
import type { Stop, Word } from '../src/content/types.ts'
import { outputOf, source } from '../src/lang/judge.ts'
import { printExpr } from '../src/lang/print.ts'

const site = process.env.SITE ?? 'http://localhost:4173/'
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const MIX = [['es', 'python'], ['en', 'rust'], ['zh', 'java'], ['es', 'cpp'], ['en', 'go'], ['zh', 'javascript']] as const
const all: Record<string, Stop[]> = { ...Object.fromEntries(Object.entries(CONTENT).map(([id, { stops }]) => [id, stops])), 'labs-1': LABS.slice(0, 6), 'labs-2': LABS.slice(6, 12), 'labs-3': LABS.slice(12) }
const sections = Object.entries(all).filter(([id]) => id.startsWith(process.argv[2] ?? ''))
const addressOf = (id: string) => (id.startsWith('labs') ? '#labs' : `#section-${id.replace('.', '-')}`)
let problems = 0
let stops = 0
const report = (...args: unknown[]) => { problems++; console.log(...args) }

async function walk(id: string, n: number) {
  const [locale, lang] = MIX[n % MIX.length]
  const w = ((es, en, zh) => ({ es, en, zh: zh ?? en })[locale]) as Word
  const t = (x: unknown) => (typeof x === 'string' ? x : (x as Record<string, string>)[locale])
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' })
  await context.addInitScript((s) => { if (window === top) localStorage['open-ing-soft'] ??= JSON.stringify(s) }, { lang, locale, welcomed: true, done: {} })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => report(id, 'error', String(e)))
  await page.goto(site + addressOf(id))
  const tap = async (selector: string, text: string) => {
    const all = page.locator(selector)
    const texts = await all.evaluateAll((list) => list.map((x) => (x as HTMLButtonElement).disabled ? '' : x.textContent ?? ''))
    const at = texts.findIndex((x) => x.trim() === text.trim())
    if (at < 0) throw new Error(`no "${text}" in ${JSON.stringify(texts)}`)
    await all.nth(at).click()
    await page.waitForTimeout(20)
  }
  for (const [s, stop] of all[id].entries()) {
    stops++
    let step
    try {
      await (id.startsWith('labs') ? page.locator(`[data-id=${stop.id}]`) : page.locator('.activities button').nth(s)).click()
      for (step of stop.steps) {
        const go = () => page.locator('.stage .step').first().click()
        if (step.kind === 'read') await go()
        else if (step.kind === 'watch') for (let i = 0; i < 80 && !(await page.locator('footer').count()); i++) await go()
        else if (step.kind === 'choose') await tap('.option', t(step.right))
        else if (step.kind === 'predict') await tap('.option', outputOf(step.body(w), lang))
        else if (step.kind === 'fill') await tap('.option', printExpr(step.right(w), lang))
        else if (step.kind === 'sequence') { for (const x of step.items) await tap('.pile .chip', t(x)); await go() }
        else if (step.kind === 'order') { for (const x of source(step.body(w), lang).split('\n').filter((line) => line.trim())) await tap('.pile .chip', x); await go() }
        else if (step.kind === 'sort') for (let i = 0; i < step.items.length; i++) {
          const card = (await page.locator('.stage .card').textContent())!.trim()
          await page.locator('.bucket').nth(step.items.find((x) => t(x[0]).trim() === card)![1]).click()
        }
        else if (step.kind === 'type') { await page.fill('#typed-answer', step.accept[0]); await go() }
        else { await page.fill('#code-editor', step.kind === 'code' ? source(step.solution(w), lang) : step.solution); await go() }
        await page.locator('footer .step').waitFor()
        const over = await page.evaluate(() => document.querySelector('.player main')!.scrollWidth - innerWidth)
        if (over > 0) report(stop.id, step.kind, 'wider than the screen by', over, locale, lang)
        await page.locator('footer .step').click()
      }
      const grade = await page.locator('.dial strong').textContent().catch(() => '')
      if (grade !== '100%') report(stop.id, 'ended with', grade)
      await page.locator('.end .row .step').last().click()
    } catch (e) {
      report(stop.id, step?.kind, locale, lang, String(e).slice(0, 300))
      await page.goto(`${site}?${s}${addressOf(id)}`)
    }
  }
  await context.close()
}
const queue = sections.map(([id], n) => [id, n] as const)
await Promise.all(Array.from({ length: 6 }, async () => { for (let next = queue.shift(); next; next = queue.shift()) await walk(...next) }))
console.log(`${stops} stops walked, ${problems} problems`)
await browser.close()
process.exit(problems ? 1 : 0)
