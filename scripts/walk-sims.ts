// Solves the mission of every simulator in Chrome, at the size of a phone. Run `pnpm build && pnpm exec vite preview` first.
// An argument limits it to one ("sim-git"). SHOTS=folder saves a picture of each one, solved.
import { chromium, type Page } from 'playwright-core'
import { SIMS } from '../src/content/sims.ts'

const site = process.env.SITE ?? 'http://localhost:4173/'
const [width, height] = (process.env.SIZE ?? '390x844').split('x').map(Number)
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] })

const slide = (p: Page, n: number, to: number) => p.locator('.slider input').nth(n).fill(String(to))
const press = (p: Page, name: string) => p.locator('.sim-board button', { hasText: new RegExp(`^${name.replace(/[()+.]/g, '\\$&')}$`) }).first().click()
const WAYS: Record<string, (p: Page) => Promise<void>> = {
  'sim-paths': async (p) => { await press(p, 'Sí'); await slide(p, 0, 70); await slide(p, 0, 3) },
  'sim-git': async (p) => { for (const b of ['git switch -c feature', 'git commit', 'git switch main', 'git commit', 'git merge feature']) await press(p, b) },
  'sim-tree': async (p) => { for (const n of [40, 20, 60, 10, 30, 50, 70]) await press(p, String(n)) },
  'sim-sort': async (p) => { await press(p, 'Casi ordenada'); for (const n of ['Burbuja', 'Inserción', 'Mezcla']) { await press(p, n); await press(p, 'Ordenar') } await p.locator('.pick').nth(2).locator('button').nth(1).click({ timeout: 15000 }) },
  'sim-flex': async (p) => { await p.locator('.pick').nth(1).getByText('center').click(); await p.locator('.pick').nth(2).getByText('center').click(); await press(p, 'Siguiente diseño'); await press(p, 'space-between'); await p.locator('.pick').nth(2).getByText('flex-end').click(); await press(p, 'Siguiente diseño'); await press(p, 'column'); await press(p, 'space-around') },
  'sim-events': async (p) => { for (const [i, order] of ['ACB', 'CBA', 'AEBCD'].entries()) { for (const x of order) await press(p, x); await press(p, 'Ejecutar'); if (i < 2) await p.getByText('Siguiente programa').click({ timeout: 20000 }) } },
  'sim-gates': async (p) => { await p.locator('.pick').nth(0).getByText('XOR', { exact: true }).click(); await p.locator('.pick').nth(1).getByText('AND', { exact: true }).click() },
  'sim-cpu': async (p) => { await press(p, 'Por turnos'); await slide(p, 0, 1) },
  'sim-tcp': async (p) => { await p.locator('.packet').nth(1).click(); await p.locator('.packet').nth(4).click(); await slide(p, 0, 4); await press(p, 'Enviar') },
  'sim-race': async (p) => { const go = (t: number) => p.locator('.thread .step').nth(t).click(); for (const t of [0, 1, 0, 1, 0, 1]) await go(t); await press(p, 'Con candado'); for (const t of [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]) await go(t) },
  'sim-impact': async (p) => { await press(p, 'Datos'); await p.locator('.sim-svg .node', { hasText: 'PostgreSQL' }).click() },
  'sim-balance': async (p) => { await slide(p, 1, 5); await slide(p, 0, 200); await p.locator('.server').nth(1).click() },
  'sim-cache': async (p) => { await slide(p, 0, 4); await p.getByText('Este es el menor').click({ timeout: 15000 }) },
  'sim-descent': async (p) => { await slide(p, 0, 1.6); await press(p, 'Entrenar') },
  'sim-sample': async (p) => { await slide(p, 0, 0.2); await press(p, 'Generar 10 palabras'); await slide(p, 0, 1.9); await press(p, 'Generar 10 palabras') },
  'sim-vector': async (p) => { const box = (await p.locator('.map').boundingBox())!; await p.mouse.click(box.x + box.width * 0.24, box.y + box.height * 0.32) },
  'sim-compiler': async (p) => { await p.fill('#sim-expression', '(2 + 3) * 4') },
}

let problems = 0
const report = (...args: unknown[]) => { problems++; console.log(...args) }
const only = SIMS.filter((s) => s.id.startsWith(process.argv[2] ?? ''))
await Promise.all(only.map(async ({ id }) => {
  const context = await browser.newContext({ viewport: { width, height }, locale: 'es-CO' })
  await context.addInitScript(() => { localStorage['open-ing-soft'] ??= JSON.stringify({ locale: 'es', welcomed: true }) })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => report(id, 'error', String(e)))
  try {
    await page.goto(`${site}#${id}`)
    await page.locator('.sim-board').waitFor()
    if (await page.locator('.mission.done').count()) report(id, 'solved from the start')
    await WAYS[id](page)
    await page.locator('.mission.done').waitFor({ timeout: 20000 })
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (over > 0) report(id, 'wider than the screen by', over)
    if (process.env.SHOTS) { await page.waitForTimeout(1500); await page.screenshot({ path: `${process.env.SHOTS}/${id}-${width}.png`, fullPage: true }) }
  } catch (e) { report(id, String(e).split('\n')[0]) }
  await context.close()
}))
await browser.close()
console.log(`${only.length} simulators, ${problems} problems`)
process.exit(problems ? 1 : 0)
