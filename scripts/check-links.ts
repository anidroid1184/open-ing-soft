// Opens every address of the library and of the real cases, and says which ones no longer work: pnpm check:links
import { CASES } from '../src/content/cases.ts'
import { official, moreFor } from '../src/content/library.ts'
import { LEVELS } from '../src/content/route.ts'

const AGENT = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'
const links = new Map<string, string>()
for (const b of official) links.set(b.url!, b.title)
for (const s of LEVELS.flatMap((l) => l.sections)) for (const b of [...s.library, ...moreFor(s.id)]) if (b.url) links.set(b.url, `${s.id} ${b.title}`)
const proofs = new Map<string, string[]>()
for (const [id, c] of Object.entries(CASES)) { links.set(c.url, `${id} case: ${c.title.en}`); proofs.set(c.url, c.proof) }

type Outcome = { state: 'ok' | 'dead' | 'unsure'; note: string }
async function open(url: string, tries = 2): Promise<Outcome> {
  try {
    const video = /youtube\.com\/(watch|playlist)/.test(url)
    const res = await fetch(video ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : url, { headers: { 'user-agent': AGENT, accept: 'text/html,*/*' }, signal: AbortSignal.timeout(25000) })
    const body = await res.text()
    const title = video && res.ok ? JSON.parse(body).title : /<title[^>]*>([^<]*)/i.exec(body)?.[1].trim().replace(/\s+/g, ' ').slice(0, 90) ?? ''
    const lost = res.ok && proofs.get(url)?.filter((p) => !body.replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;|\s+/g, ' ').includes(p))
    if (lost && lost.length) return { state: 'dead', note: `the source no longer says: ${lost.join(', ')}` }
    if (res.ok) return { state: 'ok', note: `${title}${res.url !== url && !video ? ` -> ${res.url}` : ''}` }
    // Many sites refuse programs (403, 429, 503) and still work for people.
    if ([400, 404, 410].includes(res.status)) return { state: 'dead', note: String(res.status) }
    if (tries > 1) return open(url, tries - 1)
    return { state: 'unsure', note: String(res.status) }
  } catch (e) {
    if (tries > 1) return open(url, tries - 1)
    const cause = (e as { cause?: { code?: string } }).cause?.code ?? (e as Error).name
    return { state: cause === 'ENOTFOUND' ? 'dead' : 'unsure', note: cause }
  }
}

const queue = [...links]
const found: Record<Outcome['state'], string[]> = { ok: [], dead: [], unsure: [] }
await Promise.all(Array.from({ length: 12 }, async () => {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const { state, note } = await open(next[0])
    found[state].push(`${state} | ${next[1]} | ${next[0]} | ${note}`)
  }
}))
for (const state of ['ok', 'unsure', 'dead'] as const) console.log(found[state].sort().join('\n'))
console.log(`${links.size} links: ${found.ok.length} work, ${found.unsure.length} refuse programs, ${found.dead.length} are gone`)
process.exit(found.dead.length ? 1 : 0)
