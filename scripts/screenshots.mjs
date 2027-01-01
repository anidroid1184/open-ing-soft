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
const PROJECT = {
  done: { ...done, 'lab-1-parking': { right: 5, of: 5 }, 'lab-1-grades': { right: 3, of: 4 }, '1.1-lab': { right: 2, of: 2 }, 'quiz-1': { right: 13, of: 15 }, 'quiz-1.1': { right: 8, of: 8 }, 'quiz-1.2': { right: 4, of: 8 } },
  projects: { expenses: { repo: 'ana/gastos', ok: ['add', 'category', 'errors', 'readme'], no: { top: 'input:\nadd zoo 10\nadd art 10\ntop\nexpected:\nok\nok\nart\ngot:\nok\nok\nzoo' }, run: 'https://github.com/ana/gastos/actions' } },
}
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
  open(1280, 860, '#labs', PROJECT).then((p) => shot(p, 'labs')),
  open(1280, 860, '#labs', { ...PROJECT, lang: 'go' }).then(async (p) => {
    await p.click('[data-id=lab-7-limiter]')
    await p.fill('#code-editor', 'requests := 7\ntokens := 5\nfor i := 0; i < requests; i++ {\n  if tokens > 0 {\n    tokens = tokens - 1\n    fmt.Println(200)\n  } else {\n    fmt.Println(429)\n  }\n}')
    await p.locator('.stage .step').first().click()
    await p.waitForSelector('footer')
    await p.waitForTimeout(7000)
    await shot(p, 'laboratorio')
  }),
  open(1280, 800, '#quizzes', PROJECT).then((p) => shot(p, 'quizzes')),
  open(1280, 800, '#projects', PROJECT).then((p) => shot(p, 'proyectos')),
  open(1280, 1000, '#project-expenses', PROJECT).then((p) => shot(p, 'proyecto')),
  open(390, 844, '#workshop').then(async (p) => {
    await p.locator('.split .step').click()
    await p.waitForTimeout(6000)
    await p.evaluate(() => scrollTo(0, 330))
    await p.waitForTimeout(500)
    await shot(p, 'taller')
  }),
  open(390, 844, '#quizzes', PROJECT).then((p) => shot(p, 'quizzes-telefono')),
  open(390, 844, '#project-expenses', PROJECT).then(async (p) => {
    await p.evaluate(() => document.querySelector('.project aside').scrollIntoView())
    await p.waitForTimeout(700)
    await shot(p, 'proyecto-telefono')
  }),
  open(1280, 800, '').then(async (p) => {
    await p.evaluate(() => document.getElementById('level-8').scrollIntoView())
    await p.waitForTimeout(1200)
    await shot(p, 'nivel')
  }),
])
await browser.close()
