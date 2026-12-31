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
const stop = (page, n) => page.locator('.path li button').nth(n).click()

await Promise.all([
  open(1200, 760, '').then((p) => shot(p, 'inicio')),
  open(390, 844, '#section-1-1').then((p) => shot(p, 'seccion')),
  open(390, 844, '#section-1-1', { lang: 'rust' }).then(async (p) => {
    await stop(p, 2)
    for (let i = 0; i < 6; i++) await p.click('.stage .step')
    await p.waitForTimeout(600)
    await shot(p, 'leccion')
  }),
  open(390, 844, '#section-1-1', { lang: 'go' }).then(async (p) => {
    await stop(p, 6)
    await p.waitForTimeout(600)
    await shot(p, 'jefe')
  }),
  open(390, 844, '').then(async (p) => {
    await p.click('.score')
    await p.waitForTimeout(500)
    await shot(p, 'perfil')
  }),
])
await browser.close()
