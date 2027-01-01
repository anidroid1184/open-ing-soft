// What the simulators compute, without any drawing. tests/sims.test.ts checks it.

/** 1.2 — the price of a ticket, and the road that led to it. */
export type Fare = 'free' | 'half' | 'member' | 'full'
export const fareOf = (age: number, member: boolean): Fare => (age < 6 ? 'free' : age >= 65 ? 'half' : member ? 'member' : 'full')

/** 2.2 — a small Git. */
export type Commit = { id: string; parents: string[]; lane: number }
export type Repo = { commits: Commit[]; branches: Record<string, string>; head: string; note?: 'ahead' | 'nothing' }
export const newRepo = (): Repo => ({ commits: [{ id: 'A', parents: [], lane: 0 }], branches: { main: 'A' }, head: 'main' })
const nextId = (r: Repo) => String.fromCharCode(65 + r.commits.length)
export function commit(r: Repo): Repo {
  const id = nextId(r)
  return { ...r, note: undefined, commits: [...r.commits, { id, parents: [r.branches[r.head]], lane: r.head === 'main' ? 0 : 1 }], branches: { ...r.branches, [r.head]: id } }
}
export const branch = (r: Repo): Repo => ({ ...r, note: undefined, branches: { ...r.branches, feature: r.branches[r.head] }, head: 'feature' })
export const checkout = (r: Repo, head: string): Repo => ({ ...r, head, note: undefined })
export function ancestors(r: Repo, id: string): Set<string> {
  const seen = new Set<string>()
  const todo = [id]
  while (todo.length) { const at = todo.pop()!; if (!seen.has(at)) { seen.add(at); todo.push(...r.commits.find((c) => c.id === at)!.parents) } }
  return seen
}
export function merge(r: Repo): Repo {
  const other = r.head === 'main' ? 'feature' : 'main'
  const [mine, theirs] = [r.branches[r.head], r.branches[other]]
  if (ancestors(r, mine).has(theirs)) return { ...r, note: 'nothing' }
  if (ancestors(r, theirs).has(mine)) return { ...r, note: 'ahead', branches: { ...r.branches, [r.head]: theirs } }
  const id = nextId(r)
  return { ...r, note: undefined, commits: [...r.commits, { id, parents: [mine, theirs], lane: r.head === 'main' ? 0 : 1 }], branches: { ...r.branches, [r.head]: id } }
}

/** 3.4 — a search tree. */
export type Tree = { v: number; l?: Tree; r?: Tree }
export const insert = (t: Tree | undefined, v: number): Tree => (!t ? { v } : v < t.v ? { ...t, l: insert(t.l, v) } : { ...t, r: insert(t.r, v) })
export const height = (t?: Tree): number => (t ? 1 + Math.max(height(t.l), height(t.r)) : 0)
export function pathTo(t: Tree | undefined, v: number): number[] {
  const path: number[] = []
  while (t) { path.push(t.v); if (t.v === v) break; t = v < t.v ? t.l : t.r }
  return path
}

/** 3.5 — every comparison and move of a sort. */
export type SortFrame = { list: number[]; at: number[]; compared: number; moved: number }
export type SortName = 'bubble' | 'insertion' | 'merge'
export function sortFrames(name: SortName, input: number[]): SortFrame[] {
  const a = [...input]
  let [compared, moved] = [0, 0]
  const frames: SortFrame[] = [{ list: [...a], at: [], compared, moved }]
  const shot = (...at: number[]) => frames.push({ list: [...a], at, compared, moved })
  const swap = (i: number, j: number) => { [a[i], a[j]] = [a[j], a[i]]; moved++ }
  if (name === 'bubble') for (let end = a.length - 1, changed = true; changed && end > 0; end--) {
    changed = false
    for (let i = 0; i < end; i++) { compared++; shot(i, i + 1); if (a[i] > a[i + 1]) { swap(i, i + 1); changed = true; shot(i, i + 1) } }
  }
  if (name === 'insertion') for (let i = 1; i < a.length; i++) for (let j = i; j > 0; j--) {
    compared++; shot(j - 1, j)
    if (a[j - 1] <= a[j]) break
    swap(j - 1, j); shot(j - 1, j)
  }
  if (name === 'merge') {
    const split = (from: number, to: number) => {
      if (to - from < 2) return
      const mid = (from + to) >> 1
      split(from, mid); split(mid, to)
      const [left, right] = [a.slice(from, mid), a.slice(mid, to)]
      for (let k = from; k < to; k++) {
        if (left.length && right.length) compared++
        a[k] = !right.length || (left.length && left[0] <= right[0]) ? left.shift()! : right.shift()!
        moved++
        // While two halves are joined, what is missing keeps its place at the end.
        a.splice(k + 1, to - k - 1, ...left, ...right)
        shot(k)
      }
    }
    split(0, a.length)
  }
  frames.push({ list: [...a], at: [], compared, moved })
  return frames
}
export const SHAPES = { random: [7, 2, 11, 5, 9, 1, 12, 4, 10, 3, 8, 6], almost: [1, 2, 3, 5, 4, 6, 7, 8, 10, 9, 11, 12], reversed: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1] }

/** 4.2 — the event loop. A program is a list of things to do. */
export type Task = { log: string } | { timeout: Task[] } | { then: Task[] }
export type LoopFrame = { doing: string; micro: number; tasks: number; out: string[]; turn: 'script' | 'micro' | 'task' | 'end' }
export function loopFrames(script: Task[]): LoopFrame[] {
  const micro: Task[][] = []
  const tasks: Task[][] = []
  const out: string[] = []
  const frames: LoopFrame[] = []
  const shot = (doing: string, turn: LoopFrame['turn']) => frames.push({ doing, turn, micro: micro.length, tasks: tasks.length, out: [...out] })
  const go = (body: Task[], turn: LoopFrame['turn']) => {
    for (const t of body) {
      if ('log' in t) { out.push(t.log); shot(`console.log("${t.log}")`, turn) }
      else if ('timeout' in t) { tasks.push(t.timeout); shot('setTimeout(…, 0)', turn) }
      else { micro.push(t.then); shot('promise.then(…)', turn) }
    }
  }
  go(script, 'script')
  while (micro.length || tasks.length) {
    while (micro.length) go(micro.shift()!, 'micro')
    if (tasks.length) go(tasks.shift()!, 'task')
  }
  shot('', 'end')
  return frames
}
export const PROGRAMS: { code: string; tasks: Task[] }[] = [
  { code: 'console.log("A")\nsetTimeout(() => console.log("B"), 0)\nconsole.log("C")', tasks: [{ log: 'A' }, { timeout: [{ log: 'B' }] }, { log: 'C' }] },
  { code: 'setTimeout(() => console.log("A"), 0)\nPromise.resolve().then(() => console.log("B"))\nconsole.log("C")', tasks: [{ timeout: [{ log: 'A' }] }, { then: [{ log: 'B' }] }, { log: 'C' }] },
  { code: 'console.log("A")\nsetTimeout(() => {\n  console.log("B")\n  Promise.resolve().then(() => console.log("C"))\n}, 0)\nsetTimeout(() => console.log("D"), 0)\nPromise.resolve().then(() => console.log("E"))', tasks: [{ log: 'A' }, { timeout: [{ log: 'B' }, { then: [{ log: 'C' }] }] }, { timeout: [{ log: 'D' }] }, { then: [{ log: 'E' }] }] },
]

/** 5.1 — gates. */
export const GATES = { AND: (a: number, b: number) => a & b, OR: (a: number, b: number) => a | b, XOR: (a: number, b: number) => a ^ b, NAND: (a: number, b: number) => 1 - (a & b) }
export type Gate = keyof typeof GATES
export const ROWS = [[0, 0], [0, 1], [1, 0], [1, 1]]
export const addsRight = (sum: Gate, carry: Gate) => ROWS.every(([a, b]) => GATES[sum](a, b) + 2 * GATES[carry](a, b) === a + b)

/** 5.3 — who uses the processor at each moment. */
export type Job = { name: string; at: number; for: number }
export type Policy = 'fifo' | 'shortest' | 'turns'
export const JOBS: Job[] = [{ name: 'A', at: 0, for: 8 }, { name: 'B', at: 1, for: 4 }, { name: 'C', at: 2, for: 2 }, { name: 'D', at: 3, for: 1 }]
export function schedule(jobs: Job[], policy: Policy, slice: number) {
  const left = new Map(jobs.map((j) => [j.name, j.for]))
  const line: (string | null)[] = []
  const queue: Job[] = []
  let arriving = [...jobs].sort((a, b) => a.at - b.at)
  const arrive = (time: number) => { queue.push(...arriving.filter((j) => j.at <= time)); arriving = arriving.filter((j) => j.at > time) }
  arrive(0)
  while (queue.length || arriving.length) {
    if (!queue.length) { line.push(null); arrive(line.length); continue }
    if (policy === 'shortest') queue.sort((a, b) => a.for - b.for || a.at - b.at)
    const job = queue.shift()!
    for (let n = policy === 'turns' ? slice : Infinity; n > 0 && left.get(job.name)!; n--) { line.push(job.name); left.set(job.name, left.get(job.name)! - 1); arrive(line.length) }
    if (left.get(job.name)) queue.push(job)
  }
  const mean = (f: (j: Job) => number) => jobs.reduce((n, j) => n + f(j), 0) / jobs.length
  return { line, response: mean((j) => line.indexOf(j.name) - j.at), waiting: mean((j) => line.lastIndexOf(j.name) + 1 - j.at - j.for) }
}

/** 5.4 — sending packets when some get lost. Each round is one trip there and back. */
export type Round = { sent: { n: number; lost: boolean }[]; ack: number }
export function rounds(total: number, window: number, lost: number[]): Round[] {
  const pending = new Set(lost)
  const got = new Set<number>()
  const all: Round[] = []
  let ack = 0
  while (ack < total) {
    const sent = []
    for (let n = ack; n < Math.min(total, ack + window); n++) {
      if (got.has(n)) continue
      const gone = pending.delete(n)
      if (!gone) got.add(n)
      sent.push({ n, lost: gone })
    }
    while (got.has(ack)) ack++
    all.push({ sent, ack })
  }
  return all
}

/** 5.5 — two threads that run `counter = counter + 1`. */
export type Race = { counter: number; at: [number, number]; seen: [number, number]; lock: number | null; order: number[] }
export const newRace = (): Race => ({ counter: 0, at: [0, 0], seen: [0, 0], lock: null, order: [] })
/** With a lock there are two more steps: take it at the start and give it back at the end. */
export const raceSteps = (lock: boolean) => (lock ? ['lock', 'read', 'add', 'write', 'unlock'] : ['read', 'add', 'write'])
export function advance(r: Race, thread: 0 | 1, lock: boolean): Race {
  const step = raceSteps(lock)[r.at[thread]]
  if (!step || (step === 'lock' && r.lock !== null)) return r
  const next: Race = { ...r, at: [...r.at], seen: [...r.seen], order: [...r.order, thread] }
  if (step === 'lock') next.lock = thread
  if (step === 'read') next.seen[thread] = r.counter
  if (step === 'add') next.seen[thread]++
  if (step === 'write') next.counter = r.seen[thread]
  if (step === 'unlock') next.lock = null
  next.at[thread]++
  return next
}

/** 6.3 — who has to change when a module changes. */
export const USES: Record<string, string[]> = { web: ['orders'], app: ['orders'], orders: ['payments', 'store'], reports: ['store'], payments: [], store: ['postgres'], postgres: [] }
/** A module that is used through an interface does not pass its changes on. */
export function touched(module: string, interfaces: string[]): string[] {
  const all = [module]
  for (const at of all) if (!interfaces.includes(at)) for (const [user, uses] of Object.entries(USES)) if (uses.includes(at) && !all.includes(user)) all.push(user)
  return all
}

/** 7.3 — one second of a balancer: how many requests each living server takes, and how many are refused. */
export function balance(requests: number, alive: boolean[], capacity: number) {
  const n = alive.filter(Boolean).length
  let i = 0
  const loads = alive.map((on) => (on ? Math.floor(requests / n) + (i++ < requests % n ? 1 : 0) : 0))
  const served = loads.reduce((sum, x) => sum + Math.min(x, capacity), 0)
  return { loads, served, refused: requests - served }
}

/** 7.7 — a cache that throws away what was used longest ago. */
export type CacheFrame = { key: string; hit: boolean; kept: string[]; out?: string }
export function lru(keys: string[], size: number): CacheFrame[] {
  let kept: string[] = []
  return keys.map((key) => {
    const hit = kept.includes(key)
    kept = [key, ...kept.filter((k) => k !== key)]
    const out = kept.length > size ? kept.pop() : undefined
    return { key, hit, kept: [...kept], out }
  })
}
export const REQUESTS = [...'ABCABDABCAEBACBA']
export const hitRate = (frames: CacheFrame[]) => frames.filter((f) => f.hit).length / frames.length

/** 8.1 — going down a curve, step by step. */
export const loss = (x: number) => (x - 2) ** 2 / 4 + 0.5
export function descend(from: number, rate: number, steps = 30): number[] {
  const path = [from]
  for (let i = 0; i < steps; i++) {
    const x = path[path.length - 1]
    const next = x - rate * ((x - 2) / 2)
    path.push(next)
    if (Math.abs(next - 2) < 0.05 || Math.abs(next) > 50) break
  }
  return path
}

/** 8.2 — from scores to probabilities. */
export function softmax(scores: number[], temperature: number): number[] {
  const top = Math.max(...scores)
  const powers = scores.map((s) => Math.exp((s - top) / temperature))
  const sum = powers.reduce((a, b) => a + b, 0)
  return powers.map((p) => p / sum)
}
export function draw(chances: number[], random: number): number {
  let sum = 0
  for (const [i, p] of chances.entries()) { sum += p; if (random < sum) return i }
  return chances.length - 1
}

/** 8.4 — the nearest points. */
export type Point = { x: number; y: number }
export const nearest = (q: Point, all: Point[], k: number) => all.map((p, i) => ({ i, d: Math.hypot(p.x - q.x, p.y - q.y) })).sort((a, b) => a.d - b.d).slice(0, k)

/** 9.2 — a small compiler: text, tokens, tree and result. */
export type Ast = { op: string; l: Ast; r: Ast } | { n: number }
export function tokensOf(text: string): string[] | null {
  const tokens = text.match(/\d+|[-+*/()]/g) ?? []
  return tokens.join('') === text.replace(/\s/g, '') && tokens.length ? tokens : null
}
export function parse(tokens: string[]): Ast | null {
  let i = 0
  const level = (ops: string, inner: () => Ast): Ast => {
    let left = inner()
    while (i < tokens.length && ops.includes(tokens[i])) { const op = tokens[i++]; left = { op, l: left, r: inner() } }
    return left
  }
  const atom = (): Ast => {
    const t = tokens[i++]
    if (t === '(') { const inside = sum(); if (tokens[i++] !== ')') throw new Error(); return inside }
    if (!/^\d+$/.test(t ?? '')) throw new Error()
    return { n: Number(t) }
  }
  const product = () => level('*/', atom)
  const sum = (): Ast => level('+-', product)
  try { const tree = sum(); return i === tokens.length ? tree : null } catch { return null }
}
export function evaluate(t: Ast): number {
  if ('n' in t) return t.n
  const [a, b] = [evaluate(t.l), evaluate(t.r)]
  return t.op === '+' ? a + b : t.op === '-' ? a - b : t.op === '*' ? a * b : a / b
}
