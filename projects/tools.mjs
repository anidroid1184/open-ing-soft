// What the checks of every project share: starting the student's program, talking to it and comparing.
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { connect } from 'node:net'
import { join } from 'node:path'

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const short = (text) => { const t = String(text).trimEnd(); return t.length > 400 ? `${t.slice(0, 400)}…` : t }
export function fail(message) { throw new Error(message) }
const clean = (text) => text.replace(/\r/g, '').trimEnd().split('\n').map((l) => l.trimEnd()).join('\n')

/** Everything a check can do with the repository in `folder`. */
export function workspace(folder) {
  const children = new Set()
  const start = (script, args = [], env = {}) => {
    const child = spawn('bash', [script, ...args], { cwd: folder, env: { ...process.env, ...env }, detached: true })
    children.add(child)
    child.on('error', () => {})
    child.stdin.on('error', () => {})
    return child
  }
  const stop = (child) => { children.delete(child); try { process.kill(-child.pid, 'SIGKILL') } catch { /* it had already ended */ } }
  const run = (input = '', { args = [], env, script = 'run.sh', seconds = 20 } = {}) => new Promise((resolve, reject) => {
    if (!existsSync(join(folder, script))) return reject(new Error(`${script} is missing`))
    const child = start(script, args, env)
    let out = '', err = ''
    const timer = setTimeout(() => { stop(child); reject(new Error(`no answer after ${seconds} seconds`)) }, seconds * 1000)
    child.stdout.on('data', (d) => { out += d })
    child.stderr.on('data', (d) => { err += d })
    child.on('close', (code) => { clearTimeout(timer); stop(child); resolve({ out: clean(out), err, code }) })
    child.stdin.end(input)
  })
  const read = (path) => (existsSync(join(folder, path)) ? readFileSync(join(folder, path), 'utf8') : fail(`${path} is missing`))
  return {
    folder, run, read, start, stop,
    stopAll: () => [...children].forEach(stop),
    has: (path) => existsSync(join(folder, path)),
    /** The program must answer exactly `expected`. */
    async expect(input, expected, options) {
      const { out, err } = await run(input, options)
      const want = clean(Array.isArray(expected) ? expected.join('\n') : expected)
      if (out !== want) fail(`input:\n${short([...(options?.args ?? []), input].join('\n'))}\nexpected:\n${short(want)}\ngot:\n${short(out || err || '(nothing)')}`)
    },
    /** A document with enough in it: each section is a list of words, and one of them must be in a heading. */
    document(path, sections, characters) {
      const text = read(path)
      const headings = text.split('\n').filter((l) => /^#{1,6}\s/.test(l)).join('\n').toLowerCase()
      const missing = sections.filter((names) => !names.some((n) => headings.includes(n)))
      if (missing.length) fail(`${path}: no heading for ${missing.map((m) => m.join(' / ')).join(', ')}`)
      if (text.length < characters) fail(`${path}: ${text.length} characters, at least ${characters} expected`)
    },
    async tests() {
      const { code, out, err } = await run('', { script: 'test.sh', seconds: 120 })
      if (code !== 0) fail(`test.sh ended with code ${code}\n${short(out || err)}`)
    },
    commits(least) {
      let n = 0
      try { n = Number(execFileSync('git', ['rev-list', '--count', 'HEAD'], { cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })) } catch { fail('this folder is not a git repository') }
      if (n < least) fail(`${n} commits, at least ${least} expected`)
    },
    tracked: () => execFileSync('git', ['ls-files'], { cwd: folder, encoding: 'utf8' }).split('\n').filter(Boolean),
    /** Starts the server of the student and waits until it listens. */
    async serve(port, env = {}) {
      read('run.sh')
      const child = start('run.sh', [], { PORT: String(port), ...env })
      let err = ''
      child.stderr.on('data', (d) => { err += d })
      child.stdout.resume()
      for (let i = 0; i < 150; i++) {
        if (await listening(port)) return child
        if (child.exitCode !== null) break
        await sleep(200)
      }
      stop(child)
      fail(`the server did not listen on PORT=${port}\n${short(err)}`)
    },
  }
}

const listening = (port) => new Promise((resolve) => {
  const s = connect(port, '127.0.0.1', () => { s.destroy(); resolve(true) })
  s.on('error', () => resolve(false))
})

/** A free port, so that two checks never collide. */
export const freePort = () => new Promise((resolve) => {
  const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)) })
})

export async function request(port, method, path, body, seconds = 5) {
  const res = await fetch(`http://127.0.0.1:${port}${path}`, {
    method, signal: AbortSignal.timeout(seconds * 1000), redirect: 'manual',
    ...(body === undefined ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body), headers: { 'content-type': 'application/json' } }),
  }).catch((e) => fail(`${method} ${path}: ${e.name === 'TimeoutError' ? `no answer after ${seconds} seconds` : e.cause?.code ?? e.message}`))
  const text = await res.text()
  let json
  try { json = JSON.parse(text) } catch { /* not every answer is JSON */ }
  return { status: res.status, text, json, type: res.headers.get('content-type') ?? '' }
}
export const same = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: expected ${JSON.stringify(want)}, got ${short(JSON.stringify(got) ?? 'nothing')}`) }

/** Sends bytes as they are, for what a well behaved client would never send. */
export const raw = (port, text, ms = 3000) => new Promise((resolve, reject) => {
  const s = connect(port, '127.0.0.1', () => s.write(text))
  let out = ''
  const end = () => { clearTimeout(timer); s.destroy(); resolve(out) }
  const timer = setTimeout(end, ms)
  s.on('data', (d) => { out += d.toString('latin1') })
  s.on('end', end)
  s.on('error', (e) => { clearTimeout(timer); out ? resolve(out) : reject(e) })
})

/** A small server that plays the part of something the student's program depends on. */
export const pretend = (answer) => new Promise((resolve) => {
  const s = createServer((req, res) => {
    let body = ''
    req.on('data', (d) => { body += d })
    req.on('end', () => answer(body, res, req))
  }).listen(0, '127.0.0.1', () => resolve({ port: s.address().port, close: () => { s.closeAllConnections(); s.close() } }))
})
