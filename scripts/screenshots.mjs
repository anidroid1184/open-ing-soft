// Takes the pictures of the README. Run `pnpm build && pnpm exec vite preview` first, in another terminal.
// CHROME and SITE change the browser and the address.
import { chromium } from 'playwright-core'

const site = process.env.SITE ?? 'http://localhost:4173/'
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const done = { '1.1-a': { right: 4, of: 4 }, '1.1-b': { right: 4, of: 5 } }

async function open(width, height, hash, state = {}) {
  const context = await browser.newContext({ viewport: { width, height }, locale: 'es-CO', deviceScaleFactor: width < 500 ? 2 : 1 })
  await context.addInitScript((s) => { localStorage['open-ing-soft'] = JSON.stringify(s) }, { lang: 'python', welcomed: true, done, ...state })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  await page.goto(site + hash)
  await page.waitForTimeout(800)
  return page
}
const shot = (page, name) => page.screenshot({ path: `docs/img/${name}.png` })
const activity = (page, n) => page.locator('.activities button').nth(n).click()
const next = (page) => page.locator('footer .step').click()

await Promise.all([
  open(1280, 800, '').then((p) => shot(p, 'inicio')),
  open(390, 844, '#section-5-1').then((p) => shot(p, 'seccion')),
  open(1280, 940, '#section-3-5', { lang: 'rust' }).then(async (p) => {
    await activity(p, 1)
    for (let i = 0; i < 6; i++) await p.click('.stage .step')
    await p.waitForTimeout(600)
    await shot(p, 'leccion')
  }),
  open(390, 844, '#section-2-2').then(async (p) => {
    await activity(p, 5)
    await p.locator('.option').first().click()
    await p.waitForTimeout(500)
    await shot(p, 'respuesta')
  }),
  open(390, 844, '#section-5-4').then(async (p) => {
    // An evaluation with every answer typed or picked at random, to show the results page.
    await activity(p, 5)
    while (!(await p.locator('.end').count())) {
      if (await p.locator('#typed-answer').count()) { await p.fill('#typed-answer', '443'); await p.click('.answer .step') }
      else if (await p.locator('.option').count()) await p.locator('.option').first().click()
      else while (!(await p.locator('footer .step').count())) { await p.locator('.bucket').first().click(); await p.waitForTimeout(40) }
      await next(p)
      await p.waitForTimeout(150)
    }
    await p.waitForTimeout(900)
    await shot(p, 'resultado')
  }),
  open(1280, 800, '#section-4-4').then(async (p) => {
    await activity(p, 3)
    await p.fill('#code-editor', 'SELECT status, COUNT(*)\nFROM orders\nGROUP BY status\nORDER BY status')
    await p.locator('.stage .step').first().click()
    await p.waitForSelector('.table')
    await p.waitForTimeout(600)
    await shot(p, 'sql')
  }),
  open(1280, 800, '').then(async (p) => {
    await p.evaluate(() => document.getElementById('level-8').scrollIntoView())
    await p.waitForTimeout(1200)
    await shot(p, 'nivel')
  }),
])
await browser.close()
