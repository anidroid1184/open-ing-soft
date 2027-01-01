import { describe, expect, it } from 'vitest'
import { CASES } from '../src/content/cases.ts'
import { GLOSSARY } from '../src/content/glossary.ts'
import { moreFor, official } from '../src/content/library.ts'
import { notesFor } from '../src/content/notes.ts'
import { findSection, LEVELS } from '../src/content/route.ts'
import { SIMS } from '../src/content/sims.ts'
import { LOCALES, type Text } from '../src/content/types.ts'
import * as L from '../src/sims/logic.ts'
import { VIEWS } from '../src/sims/views.tsx'

const SECTIONS = LEVELS.flatMap((l) => l.sections)
const full = (t: Text, where: string) => { for (const l of LOCALES) expect(t[l]?.trim(), `${where} ${l}`).toBeTruthy() }

describe('what goes with each section', () => {
  it('has notes, more resources and, sometimes, a real case', () => {
    for (const s of SECTIONS) {
      expect(notesFor(s.id)).toHaveLength(4)
      notesFor(s.id).forEach((n) => full(n, s.id))
      expect(moreFor(s.id).length, s.id).toBeGreaterThanOrEqual(3)
      const links = [...s.library, ...moreFor(s.id)].flatMap((b) => b.url ?? [])
      expect(new Set(links).size, `${s.id} repeats a link`).toBe(links.length)
      for (const url of links) expect(url).toMatch(/^https?:\/\//)
    }
    expect(new Set(official.map((b) => b.url)).size).toBe(official.length)
    for (const [id, c] of Object.entries(CASES)) { expect(findSection(id), id).toBeTruthy(); full(c.title, id); full(c.text, id); expect(c.proof.length).toBeGreaterThan(0) }
  })
  it('a glossary with no repeated terms', () => {
    for (const g of GLOSSARY) { expect(findSection(g.section), g.name.en).toBeTruthy(); full(g.name, g.name.en); full(g.meaning, g.name.en) }
    expect(new Set(GLOSSARY.map((g) => g.name.en)).size).toBe(GLOSSARY.length)
  })
  it('at least one simulator per level, all of them drawn', () => {
    expect(SIMS.map((s) => s.id)).toEqual(Object.keys(VIEWS))
    for (const l of LEVELS) expect(SIMS.some((s) => s.section.startsWith(`${l.id}.`)), `level ${l.id}`).toBe(true)
    for (const s of SIMS) for (const t of [s.title, s.about, s.mission, s.lesson]) full(t, s.id)
  })
})

describe('simulators', () => {
  it('Git: a merge commit only when both branches moved', () => {
    const start = L.branch(L.commit(L.newRepo()))
    const ahead = L.merge(L.checkout(L.commit(start), 'main'))
    expect([ahead.note, ahead.branches.main]).toEqual(['ahead', 'C'])
    const both = L.merge(L.commit(L.checkout(L.commit(start), 'main')))
    expect(both.commits.at(-1)!.parents).toEqual(['D', 'C'])
    expect(L.merge(both).note).toBe('nothing')
  })
  it('search tree: the order of arrival decides the height', () => {
    const grow = (list: number[]) => list.reduce<L.Tree | undefined>((t, v) => L.insert(t, v), undefined)
    expect(L.height(grow([40, 20, 60, 10, 30, 50, 70]))).toBe(3)
    expect(L.height(grow([10, 20, 30, 40, 50, 60, 70]))).toBe(7)
    expect(L.pathTo(grow([40, 20, 60, 10]), 10)).toEqual([40, 20, 10])
  })
  it('the three sorts sort, and never lose a number on the way', () => {
    for (const list of Object.values(L.SHAPES)) for (const name of ['bubble', 'insertion', 'merge'] as const) {
      const sorted = [...list].sort((a, b) => a - b)
      const frames = L.sortFrames(name, list)
      expect(frames.at(-1)!.list).toEqual(sorted)
      for (const f of frames) expect([...f.list].sort((a, b) => a - b)).toEqual(sorted)
    }
    const compared = (['insertion', 'bubble', 'merge'] as const).map((n) => L.sortFrames(n, L.SHAPES.almost).at(-1)!.compared)
    expect(Math.min(...compared)).toBe(compared[0])
  })
  it('the event loop gives the same order as the real one', async () => {
    for (const p of L.PROGRAMS) {
      const out: string[] = []
      new Function('console', 'setTimeout', p.code)({ log: (x: string) => out.push(x) }, setTimeout)
      await new Promise((done) => setTimeout(done, 30))
      expect(L.loopFrames(p.tasks).at(-1)!.out).toEqual(out)
    }
  })
  it('only XOR and AND add', () => {
    const gates = Object.keys(L.GATES) as L.Gate[]
    expect(gates.flatMap((s) => gates.filter((c) => L.addsRight(s, c)).map((c) => s + c))).toEqual(['XORAND'])
  })
  it('the processor gives each job its time', () => {
    for (const policy of ['fifo', 'shortest', 'turns'] as const) for (const slice of [1, 2, 5]) {
      const { line } = L.schedule(L.JOBS, policy, slice)
      for (const j of L.JOBS) expect(line.filter((x) => x === j.name)).toHaveLength(j.for)
    }
    expect(L.schedule(L.JOBS, 'fifo', 1)).toMatchObject({ response: 7, waiting: 7 })
    expect(L.schedule(L.JOBS, 'shortest', 1).response).toBeGreaterThan(1.5)
    expect(L.schedule(L.JOBS, 'turns', 1).response).toBeLessThanOrEqual(1.5)
  })
  it('lost packets are sent again', () => {
    expect(L.rounds(8, 4, [])).toHaveLength(2)
    const trips = L.rounds(8, 4, [1, 4])
    expect(trips.at(-1)!.ack).toBe(8)
    expect(trips.flatMap((r) => r.sent).filter((p) => p.n === 1)).toEqual([{ n: 1, lost: true }, { n: 1, lost: false }])
    for (let w = 4; w <= 8; w++) expect(L.rounds(8, w, [1, 4]).length).toBeLessThanOrEqual(4)
  })
  it('a lock makes the lost increment impossible', () => {
    const ends = (lock: boolean) => {
      const found = new Set<number>()
      const walk = (r: L.Race): void => {
        if (r.at.every((n) => n === L.raceSteps(lock).length)) { found.add(r.counter); return }
        for (const t of [0, 1] as const) { const next = L.advance(r, t, lock); if (next !== r) walk(next) }
      }
      walk(L.newRace())
      return [...found].sort()
    }
    expect(ends(false)).toEqual([1, 2])
    expect(ends(true)).toEqual([2])
  })
  it('an interface stops a change', () => {
    expect(L.touched('postgres', [])).toHaveLength(6)
    expect(L.touched('postgres', ['store'])).toEqual(['postgres', 'store'])
  })
  it('balancer, cache, descent, sampling and vectors', () => {
    expect(L.balance(200, [true, true, true, false], 60)).toMatchObject({ served: 180, refused: 20 })
    expect(L.balance(200, [true, true, true, true, false], 60).refused).toBe(0)
    expect([3, 4, 5].map((n) => L.hitRate(L.lru(L.REQUESTS, n)) >= 0.6)).toEqual([false, true, true])
    expect(L.lru([...'ABCA'], 2).map((f) => f.hit)).toEqual([false, false, false, false])
    expect(L.descend(-6, 2)).toHaveLength(2)
    expect(Math.abs(L.descend(-6, 4.5).at(-1)!)).toBeGreaterThan(50)
    for (const heat of [0.1, 1, 2]) expect(L.softmax([4, 3, 1], heat).reduce((a, b) => a + b)).toBeCloseTo(1)
    expect([0, 0.55, 0.999].map((r) => L.draw([0.5, 0.4, 0.1], r))).toEqual([0, 1, 2])
    expect(L.nearest({ x: 0, y: 0 }, [{ x: 9, y: 0 }, { x: 1, y: 0 }], 1)[0].i).toBe(1)
    expect([L.fareOf(5, true), L.fareOf(65, true), L.fareOf(64, true), L.fareOf(6, false)]).toEqual(['free', 'half', 'member', 'full'])
  })
  it('the small compiler respects the order of operations', () => {
    const value = (s: string) => { const t = L.tokensOf(s); const tree = t && L.parse(t); return tree && L.evaluate(tree) }
    expect(['2+3*4', '(2+3)*4', '10-4-3', '8/2/2'].map(value)).toEqual([14, 20, 3, 2])
    for (const bad of ['2+', '(2', '2 x 3', '', '2 3)', ')']) expect(value(bad), bad).toBeNull()
  })
})
