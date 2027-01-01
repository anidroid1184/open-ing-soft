// What each project must do. The names of the requirements are the ones in src/content/projects.ts.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fail, freePort, pretend, raw, request, same, sleep } from './tools.mjs'

const README = [['instal', '安装'], ['uso', 'usar', 'usage', 'use', 'how to', 'cómo', '使用'], ['prueba', 'test', '测试']]

/** The rules of projects/legacy-prices.py, and the new customer type that the project asks for. */
function prices(lines) {
  let total = 0
  const out = lines.map(([q, v, k]) => {
    let x = q * v
    const off = (percent) => { x -= Math.floor((x * percent) / 100) }
    if (k === 'V') off(q > 10 ? 20 : 10)
    else if (k === 'M') { off(30); if (x < 500) x = 500 }
    else if (k === 'E') off(15)
    else if (q > 10) off(5)
    if (x > 10000) x -= 100
    total += x
    return x
  })
  return [...out, `TOTAL ${total}`]
}
const sales = (lines) => lines.map((l) => l.join(' ')).join('\n') + '\n'

async function withServer(ws, work, env) {
  const port = await freePort()
  const child = await ws.serve(port, env)
  try { return await work(port, child) } finally { ws.stop(child) }
}
const SAMPLE = 'checked: ñ 中\n'
const site = (ws, work) => {
  mkdirSync(join(ws.folder, 'public'), { recursive: true })
  writeFileSync(join(ws.folder, 'public', 'grade.txt'), SAMPLE)
  return withServer(ws, work).finally(() => rmSync(join(ws.folder, 'public', 'grade.txt'), { force: true }))
}
const get = (path, method = 'GET', extra = '') => `${method} ${path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n${extra}\r\n`

/** Runs the agent against a model that follows a script, and keeps what it was told. */
async function agent(ws, task, script) {
  const heard = []
  const model = await pretend((body, res) => {
    let said
    try { said = JSON.parse(body) } catch { said = {} }
    heard.push(said)
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify(script[Math.min(heard.length, script.length) - 1]))
  })
  try {
    const { out } = await ws.run(`${task}\n`, { env: { MODEL_URL: `http://127.0.0.1:${model.port}/` }, seconds: 25 })
    return { out, heard }
  } finally { model.close() }
}
const lastMessage = (said) => JSON.stringify(said?.messages?.at(-1) ?? 'no messages')

export const CHECKS = {
  expenses: {
    add: async (ws) => { await ws.expect('add food 12000\nadd bus 3000\nadd food 500\ntotal\n', ['ok', 'ok', 'ok', '15500']) },
    category: async (ws) => { await ws.expect('add food 100\nadd bus 30\nadd food 5\ntotal food\ntotal bus\ntotal rent\n', ['ok', 'ok', 'ok', '105', '30', '0']) },
    top: async (ws) => {
      await ws.expect('top\nadd food 100\nadd bus 300\ntop\nadd food 250\ntop\n', ['none', 'ok', 'ok', 'bus', 'ok', 'food'])
      await ws.expect('add zoo 10\nadd art 10\ntop\n', ['ok', 'ok', 'art'])
    },
    errors: async (ws) => { await ws.expect('add food\nadd food abc\nadd food -5\nadd food 0\nfly\nadd food 7\ntotal\n', ['error', 'error', 'error', 'error', 'error', 'ok', '7']) },
    readme: (ws) => ws.document('README.md', README.slice(0, 2), 400),
  },
  wordtool: {
    count: async (ws) => {
      await ws.expect('hello world\nhello again\n', '2 4', { args: ['count'] })
      await ws.expect('', '0 0', { args: ['count'] })
    },
    top: async (ws) => {
      await ws.expect('The cat. the dog, THE end; cat!\n', ['the 3', 'cat 2'], { args: ['top', '2'] })
      await ws.expect('b a c\n', ['a 1', 'b 1', 'c 1'], { args: ['top', '5'] })
    },
    find: async (ws) => { await ws.expect('one fish\ntwo FISH\nred\nfishing\n', ['1: one fish', '2: two FISH'], { args: ['find', 'fish'] }) },
    exit: async (ws) => {
      for (const [args, zero] of [[['count'], true], [['dance'], false], [[], false], [['top', 'x'], false]]) {
        const { code } = await ws.run('a\n', { args })
        if ((code === 0) !== zero) fail(`"${args.join(' ')}" ended with code ${code}; ${zero ? '0 expected' : 'anything but 0 expected'}`)
      }
    },
    tests: (ws) => ws.tests(),
    readme: (ws) => ws.document('README.md', README, 600),
    history: (ws) => ws.commits(5),
  },
  search: {
    basic: async (ws) => { await ws.expect('doc 1 The cat sleeps\ndoc 2 The dog runs\nsearch cat\nsearch the\nsearch bird\n', ['1', '1 2', 'none']) },
    words: async (ws) => { await ws.expect('doc 1 Hello, WORLD!\ndoc 2 worldwide\nsearch world\nsearch HELLO\n', ['1', '1']) },
    every: async (ws) => { await ws.expect('doc 1 red car\ndoc 2 red bike\ndoc 3 blue car\nsearch red car\nsearch car red bike\n', ['1', 'none']) },
    rank: async (ws) => { await ws.expect('doc 7 tea\ndoc 2 tea tea milk\ndoc 5 tea milk milk milk\ndoc 1 tea\nsearch tea\nsearch tea milk\n', ['2 1 5 7', '5 2']) },
    fast: async (ws) => {
      const index = new Map(), lines = [], want = []
      let seed = 7
      const random = (n) => { seed = (seed * 16807) % 2147483647; return seed % n }
      for (let id = 1; id <= 20000; id++) {
        const text = Array.from({ length: 12 }, () => `w${random(4000)}`)
        lines.push(`doc ${id} ${text.join(' ')}`)
        for (const word of text) { const at = index.get(word) ?? index.set(word, new Map()).get(word); at.set(id, (at.get(id) ?? 0) + 1) }
      }
      for (let i = 0; i < 4000; i++) {
        const word = `w${random(4200)}`
        lines.push(`search ${word}`)
        want.push([...(index.get(word) ?? [])].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([id]) => id).join(' ') || 'none')
      }
      const before = Date.now()
      const { out } = await ws.run(lines.join('\n') + '\n', { seconds: 10 })
      if (out !== want.join('\n')) fail('20000 documents and 4000 searches: some results are wrong')
      console.log(`  ${Date.now() - before} ms`)
    },
    tests: (ws) => ws.tests(),
    design: (ws) => ws.document('README.md', [...README, ['índice', 'indice', 'index', '索引'], ['complejidad', 'complexity', 'costo', 'cost', '复杂度']], 800),
  },
  webapp: {
    page: (ws) => withServer(ws, async (port) => {
      const { status, text, type } = await request(port, 'GET', '/')
      same('GET / status', status, 200)
      if (!type.includes('text/html')) fail(`GET / content-type: ${type || 'none'}`)
      for (const [name, rule] of [['lang in html', /<html[^>]*\slang=/i], ['a title', /<title>[^<]+<\/title>/i], ['viewport', /name=["']?viewport/i], ['an h1', /<h1/i]]) if (!rule.test(text)) fail(`the page has no ${name}`)
    }),
    create: (ws) => withServer(ws, async (port) => {
      const made = await request(port, 'POST', '/api/tasks', { title: 'Milk <b>1</b>' })
      same('POST /api/tasks status', made.status, 201)
      same('title and done', [made.json?.title, made.json?.done], ['Milk <b>1</b>', false])
      const { status, json } = await request(port, 'GET', '/api/tasks')
      same('GET /api/tasks status', status, 200)
      if (!Array.isArray(json)) fail('GET /api/tasks must be a list')
      same('the new task in the list', json.find((t) => t.id === made.json.id), made.json)
    }),
    change: (ws) => withServer(ws, async (port) => {
      const { json } = await request(port, 'POST', '/api/tasks', { title: 'Bread' })
      const done = await request(port, 'PATCH', `/api/tasks/${json?.id}`, { done: true })
      same('PATCH', [done.status, done.json?.done], [200, true])
      same('DELETE status', (await request(port, 'DELETE', `/api/tasks/${json?.id}`)).status, 204)
      if ((await request(port, 'GET', '/api/tasks')).json?.some((t) => t.id === json.id)) fail('the deleted task is still in the list')
    }),
    errors: (ws) => withServer(ws, async (port) => {
      for (const [method, path, body, want] of [['POST', '/api/tasks', { title: '   ' }, 400], ['POST', '/api/tasks', {}, 400], ['POST', '/api/tasks', '{bad', 400], ['PATCH', '/api/tasks/999999', { done: true }, 404], ['DELETE', '/api/tasks/999999', undefined, 404]]) same(`${method} ${path} ${JSON.stringify(body) ?? ''}`, (await request(port, method, path, body)).status, want)
    }),
    persist: async (ws) => {
      const title = `Keep ${Date.now()}`
      await withServer(ws, async (port) => { same('POST status', (await request(port, 'POST', '/api/tasks', { title })).status, 201); await sleep(300) })
      await sleep(300)
      await withServer(ws, async (port) => { if (!(await request(port, 'GET', '/api/tasks')).json?.some((t) => t.title === title)) fail('after a restart the task is gone') })
    },
    tests: (ws) => ws.tests(),
    readme: (ws) => { ws.document('README.md', README, 600); if (!/https:\/\//.test(ws.read('README.md'))) fail('README.md: the link to the published app is missing') },
  },
  httpserver: {
    file: (ws) => site(ws, async (port) => {
      const { status, text, type } = await request(port, 'GET', '/grade.txt')
      same('GET /grade.txt', [status, text], [200, SAMPLE])
      if (!type.includes('text/plain')) fail(`content-type of a .txt: ${type || 'none'}`)
    }),
    home: (ws) => site(ws, async (port) => {
      const { status, type } = await request(port, 'GET', '/')
      same('GET / status (public/index.html)', status, 200)
      if (!type.includes('text/html')) fail(`content-type of /: ${type || 'none'}`)
    }),
    errors: (ws) => site(ws, async (port) => {
      same('GET /nothing-here', (await request(port, 'GET', '/nothing-here')).status, 404)
      same('POST /', (await request(port, 'POST', '/', 'x')).status, 405)
      const answer = await raw(port, 'hello\r\n\r\n')
      if (!/^HTTP\/1\.[01] 400/.test(answer)) fail(`a request that is not HTTP: expected 400, got ${answer.split('\r\n')[0] || 'nothing'}`)
    }),
    head: (ws) => site(ws, async (port) => {
      const [top, body] = (await raw(port, get('/grade.txt', 'HEAD'))).split('\r\n\r\n')
      if (!/^HTTP\/1\.[01] 200/.test(top) || !new RegExp(`content-length: ${Buffer.byteLength(SAMPLE)}\\b`, 'i').test(top)) fail(`HEAD: expected 200 and the content-length of the file, got\n${top}`)
      if (body) fail('HEAD must not send the body')
    }),
    safe: (ws) => site(ws, async (port) => {
      for (const path of ['/../run.sh', '/%2e%2e/run.sh', '/..%2frun.sh', '/a/../../run.sh']) {
        const answer = await raw(port, get(path))
        if (/^HTTP\/1\.[01] 200/.test(answer) || !answer) fail(`${path}: a file outside public must not be served, and there must be an answer`)
      }
      same('the server still works', (await request(port, 'GET', '/grade.txt')).status, 200)
    }),
    many: (ws) => site(ws, async (port) => {
      const idle = raw(port, 'GET / HTTP/1.1\r\n', 4000) // it never finishes asking
      await sleep(200)
      const all = await Promise.all(Array.from({ length: 50 }, () => request(port, 'GET', '/grade.txt', undefined, 3)))
      if (all.some((a) => a.status !== 200)) fail('50 requests at once: some did not get a 200')
      await idle
    }),
    design: (ws) => ws.document('README.md', [...README.slice(1), ['concurren', 'hilos', 'thread', '并发'], ['límite', 'limite', 'limit', '限制']], 800),
  },
  legacy: {
    keep: async (ws) => {
      const cases = [[[1, 100, 'N'], [11, 100, 'N'], [10, 100, 'N']], [[10, 99, 'V'], [11, 99, 'V']], [[1, 100, 'M'], [1, 714, 'M'], [1, 715, 'M'], [3, 999, 'M']], [[1, 10000, 'N'], [1, 10001, 'N'], [1, 10100, 'N'], [200, 77, 'V']], []]
      for (const c of cases) await ws.expect(sales(c).trimStart(), prices(c))
    },
    strange: async (ws) => {
      await ws.expect('1 100 N\nbad line here now\n\n2 50 N\n', prices([[1, 100, 'N'], [2, 50, 'N']]))
      await ws.expect('20 10 X\n0 100 M\n', prices([[20, 10, 'X'], [0, 100, 'M']]))
    },
    student: async (ws) => { const c = [[1, 100, 'E'], [20, 33, 'E'], [1, 20000, 'E'], [1, 99, 'E']]; await ws.expect(sales(c), prices(c)) },
    many: async (ws) => { const c = Array.from({ length: 400 }, (_, i) => [1 + (i * 7) % 23, 1 + (i * 131) % 1900, 'NVMX'[i % 4]]); await ws.expect(sales(c), prices(c)) },
    tests: (ws) => ws.tests(),
    decision: (ws) => ws.document('docs/decision.md', [['contexto', 'context', '背景'], ['decisión', 'decision', '决定', '决策'], ['consecuencia', 'consequence', '后果', '影响']], 700),
    history: (ws) => ws.commits(8),
  },
  production: {
    health: (ws) => withServer(ws, async (port) => { const { status, json } = await request(port, 'GET', '/health'); same('GET /health', [status, json?.status], [200, 'ok']) }, { UPSTREAM_URL: 'http://127.0.0.1:9/' }),
    rate: (ws) => outage(ws, async ({ ask, state }) => {
      state.rate = 4100
      same('GET /rate', (({ status, json }) => [status, json?.rate, json?.stale])(await ask()), [200, 4100, false])
    }),
    stale: (ws) => outage(ws, async ({ ask, state }) => {
      state.rate = 4200
      await ask()
      state.mode = 'down'
      await sleep(1200)
      same('with the dependency down, after a good answer', (({ status, json }) => [status, json?.rate, json?.stale])(await ask()), [200, 4200, true])
      state.mode = 'up'; state.rate = 4300
      await sleep(1200)
      same('when the dependency is back', (({ status, json }) => [status, json?.rate, json?.stale])(await ask()), [200, 4300, false])
    }),
    never: (ws) => outage(ws, async ({ ask, state }) => { state.mode = 'down'; same('down and with nothing saved', (await ask()).status, 503) }),
    slow: (ws) => outage(ws, async ({ ask, state, port }) => {
      state.mode = 'hang'
      const before = Date.now()
      const answer = await ask()
      if (Date.now() - before > 2500) fail(`the dependency hangs and the answer took ${Date.now() - before} ms; 2500 at most`)
      same('status', answer.status, 503)
      ask().catch(() => {})
      const began = Date.now()
      same('GET /health meanwhile', (await request(port, 'GET', '/health')).status, 200)
      if (Date.now() - began > 500) fail('/health waits for the dependency')
    }),
    container: (ws) => {
      const file = ws.read('Dockerfile')
      if (!/^FROM\s+\S+:(?!latest\b)\S+/im.test(file)) fail('Dockerfile: FROM needs a version, and not latest')
      if (!/^USER\s+(?!root\b|0\b)\S+/im.test(file)) fail('Dockerfile: USER is missing, or it is root')
    },
    tests: (ws) => ws.tests(),
    runbook: (ws) => ws.document('docs/runbook.md', [['síntoma', 'sintoma', 'symptom', '症状'], ['diagn', '诊断'], ['recupera', 'recover', '恢复'], ['aprend', 'lesson', 'learn', '教训', '总结']], 900),
  },
  agent: {
    answer: async (ws) => { const { out } = await agent(ws, 'Say hi', [{ answer: 'hi there' }]); same('the printed answer', out, 'hi there') },
    tools: async (ws) => {
      const { out, heard } = await agent(ws, 'How much is (2 + 3) * 4?', [{ tool: 'add', args: { a: 2, b: 3 } }, { tool: 'multiply', args: { a: 5, b: 4 } }, { answer: '20' }])
      same('the printed answer', out, '20')
      if (!lastMessage(heard[1]).includes('5')) fail(`the result of add, 5, must reach the model; it got ${lastMessage(heard[1])}`)
      if (!lastMessage(heard[2]).includes('20')) fail(`the result of multiply, 20, must reach the model; it got ${lastMessage(heard[2])}`)
      if (!JSON.stringify(heard[2]?.messages ?? '').includes('How much is')) fail('the task must stay in the messages')
    },
    notes: async (ws) => {
      const secret = `blue-${Date.now() % 10000}`
      const path = join(mkdtempSync(join(tmpdir(), 'notes-')), 'notes.txt')
      writeFileSync(path, `the sky is grey\nthe door code is ${secret}\n`)
      const heard = []
      const model = await pretend((body, res) => { heard.push(JSON.parse(body)); res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(heard.length === 1 ? { tool: 'search_notes', args: { text: 'DOOR' } } : { answer: 'done' })) })
      try { await ws.run('What is the door code?\n', { env: { MODEL_URL: `http://127.0.0.1:${model.port}/`, NOTES: path } }) } finally { model.close() }
      const got = lastMessage(heard[1])
      if (!got.includes(secret) || got.includes('grey')) fail(`search_notes must give only the lines with the text; the model got ${got}`)
    },
    unknown: async (ws) => {
      const { out, heard } = await agent(ws, 'Delete it', [{ tool: 'delete_all', args: {} }, { answer: 'I cannot do that' }])
      same('the printed answer', out, 'I cannot do that')
      if (!/error|unknown|denied|not allowed/i.test(lastMessage(heard[1]))) fail(`a tool that does not exist must go back to the model as an error; it got ${lastMessage(heard[1])}`)
    },
    limit: async (ws) => {
      const { out, heard } = await agent(ws, 'Go on', [{ tool: 'add', args: { a: 1, b: 1 } }])
      same('the output', out, 'limit')
      if (heard.length > 8) fail(`the model was called ${heard.length} times; 8 at most`)
    },
    tests: (ws) => ws.tests(),
    evals: (ws) => {
      let cases
      try { cases = JSON.parse(ws.read('evals/cases.json')) } catch (e) { fail(`evals/cases.json: ${e.message}`) }
      if (!Array.isArray(cases) || cases.length < 10 || cases.some((c) => !c.task || !c.expected)) fail('evals/cases.json: a list of 10 or more cases, each with task and expected')
    },
  },
  final: {
    readme: (ws) => ws.document('README.md', [...README, ['por qué', 'porque', 'why', 'problema', 'problem', '为什么', '问题'], ['futuro', 'future', 'roadmap', 'planes', '计划']], 1500),
    architecture: (ws) => ws.document('docs/architecture.md', [['contexto', 'context', '背景'], ['component', '组件'], ['dato', 'data', '数据'], ['decisi', '决策', '决定']], 1500),
    defence: (ws) => ws.document('docs/defence.md', [['problema', 'problem', '问题'], ['alternativa', 'alternative', '替代', '方案'], ['medi', 'metric', 'métrica', 'measure', '指标', '测量'], ['límite', 'limite', 'limit', 'limitación', '局限', '限制']], 1500),
    tests: (ws) => ws.tests(),
    pipeline: (ws) => {
      const files = ws.tracked().filter((f) => /^\.github\/workflows\/.+\.ya?ml$/.test(f) && !f.endsWith('open-ing-soft.yml'))
      if (!files.some((f) => /test/i.test(ws.read(f)))) fail('no workflow of your own in .github/workflows runs the tests')
    },
    open: (ws) => { for (const names of [['LICENSE', 'LICENSE.md', 'LICENSE.txt'], ['CONTRIBUTING.md', 'CONTRIBUTING']]) if (!names.some(ws.has)) fail(`${names[0]} is missing`) },
    secrets: (ws) => {
      const files = ws.tracked()
      const env = files.find((f) => /(^|\/)\.env(\.(?!example|sample|template).+)?$/.test(f) || /\.(pem|p12)$/.test(f))
      if (env) fail(`${env} must not be in the repository`)
      const key = /AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|sk-[A-Za-z0-9_-]{32,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/
      const found = files.filter((f) => /\.(md|txt|json|ya?ml|toml|py|js|ts|tsx|jsx|java|go|rs|c|cpp|h|sh|html)$/.test(f)).find((f) => ws.has(f) && key.test(ws.read(f)))
      if (found) fail(`${found}: it looks like it holds a key`)
    },
    history: (ws) => ws.commits(25),
  },
}

async function outage(ws, work) {
  const state = { mode: 'up', rate: 4000 }
  const other = await pretend((_, res) => {
    if (state.mode === 'hang') return
    if (state.mode === 'down') { res.statusCode = 500; return res.end('down') }
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ rate: state.rate }))
  })
  try { await withServer(ws, (port) => work({ state, port, ask: () => request(port, 'GET', '/rate', undefined, 8) }), { UPSTREAM_URL: `http://127.0.0.1:${other.port}/` }) } finally { other.close() }
}
