import { itemOf, LangError, type Expr, type Lang, type Stmt, type Type } from './ast.ts'
import { check } from './check.ts'
import { parse } from './parse.ts'

export type Value = { t: Type; v: number | string | boolean | Value[] }
export type Inputs = Record<string, number | string | boolean | (number | string | boolean)[] | undefined>
const MAX_STEPS = 20000
const MAX_SHOWN = 400
const MAX_DEPTH = 200
export type Step = {
  line: number
  vars: { n: string; value: Value }[]
  out: string
  /** The variable that this line filled or changed. */
  touched?: string
  /** The result of a condition. */
  condition?: boolean
}
export type Result = { out: string; steps: Step[]; error?: LangError }

export function show(value: Value, lang: Lang): string {
  if (Array.isArray(value.v)) return `[${value.v.map((item) => (item.t === 'str' ? `"${item.v}"` : show(item, lang))).join(', ')}]`
  if (value.t === 'float') {
    const text = String(Number((value.v as number).toPrecision(12)))
    const pointZero = lang === 'python' || lang === 'java'
    return pointZero && !text.includes('.') ? `${text}.0` : text
  }
  if (value.t === 'bool') return lang === 'python' ? (value.v ? 'True' : 'False') : String(value.v)
  return String(value.v)
}

const truthy = (value: Value) => (value.t === 'str' ? value.v !== '' : Boolean(value.v))
const isNumber = (value: Value) => value.t === 'int' || value.t === 'float'

/**
 * Runs a program and records every line. `inputs` replaces the first value of a variable, so that
 * a task can be tried with other data than the one the student sees.
 */
export function run(source: string, lang: Lang, inputs: Inputs = {}): Result {
  const steps: Step[] = []
  let out = ''
  try {
    const program = parse(source, lang)
    check(program, lang)
    for (const [n, v] of Object.entries(inputs)) {
      if (v === undefined) continue
      const first = program.find((s) => s.k === 'let' && s.n === n)
      if (first?.k !== 'let') continue
      const literal = (x: number | string | boolean, float = false): Expr => (typeof x === 'number' ? { k: 'num', v: x, float } : typeof x === 'string' ? { k: 'str', v: x } : { k: 'bool', v: x })
      if (Array.isArray(v)) {
        const old = first.e.k === 'list' ? first.e.items[0] : undefined
        first.e = { k: 'list', items: v.map((x) => literal(x, old?.k === 'num' && old.float)), t: first.e.k === 'list' ? first.e.t : undefined }
      } else first.e = typeof v === 'number' ? { k: 'num', v, float: first.e.k === 'num' && first.e.float }
        : typeof v === 'string' ? { k: 'str', v } : { k: 'bool', v }
    }
    // One list of scopes: a variable born inside an if disappears with it, except in Python.
    let scopes: Map<string, Value>[] = [new Map()]
    const globals = scopes
    const functions = new Map(program.flatMap((s) => (s.k === 'fn' ? [[s.n, s] as const] : [])))
    let depth = 0
    let count = 0
    const scopeOf = (n: string) => scopes.findLast((s) => s.has(n))
    const listOfName = (n: string, line: number): Value[] => {
      const value = scopeOf(n)?.get(n)
      if (!value) throw new LangError('undefined', line, { name: n })
      if (!Array.isArray(value.v)) throw new LangError('notList', line, {})
      return value.v
    }
    const place = (list: Value[], i: Value, line: number): number => {
      const at = lang === 'python' && (i.v as number) < 0 ? list.length + (i.v as number) : (i.v as number)
      if (i.t !== 'int' || at < 0 || at >= list.length) throw new LangError('range', line, { found: String(i.v), want: String(list.length) })
      return at
    }
    const callFunction = (e: Extract<Expr, { k: 'call' }>, line: number): Value | undefined => {
      const f = functions.get(e.f)
      if (!f) throw new LangError('undefined', e.line ?? line, { name: e.f })
      if (f.params.length !== e.args.length) throw new LangError('arguments', e.line ?? line, { name: e.f, want: String(f.params.length), found: String(e.args.length) })
      const values = e.args.map((arg) => evaluate(arg, line))
      if (depth >= MAX_DEPTH) throw new LangError('deep', e.line ?? line, { name: e.f })
      const before = scopes
      scopes = [...(lang === 'python' || lang === 'javascript' ? globals.slice(0, 1) : []), new Map(f.params.map((param, i) => [param.n, store(values[i], param.t)]))]
      depth++
      const result = exec(f.body)
      depth--
      scopes = before
      const value = result?.value
      return value && store(value, f.ret)
    }

    const evaluate = (e: Expr, line: number): Value => {
      switch (e.k) {
        case 'num': return { t: e.float ? 'float' : 'int', v: e.v }
        case 'str': return { t: 'str', v: e.v }
        case 'bool': return { t: 'bool', v: e.v }
        case 'cat': return { t: 'str', v: e.parts.map((part) => show(evaluate(part, line), lang)).join('') }
        case 'var': {
          const value = scopeOf(e.n)?.get(e.n)
          if (!value) throw new LangError('undefined', e.line ?? line, { name: e.n })
          return value
        }
        case 'list': return { t: `[${e.t ?? 'int'}]`, v: e.items.map((item) => evaluate(item, line)) }
        case 'idx': {
          const a = evaluate(e.a, line)
          if (!Array.isArray(a.v)) throw new LangError('notList', e.line ?? line, {})
          return a.v[place(a.v, evaluate(e.i, line), e.line ?? line)]
        }
        case 'len': {
          const a = evaluate(e.a, line)
          if (!Array.isArray(a.v)) throw new LangError('notList', e.line ?? line, {})
          return { t: 'int', v: a.v.length }
        }
        case 'call': {
          const value = callFunction(e, line)
          if (!value) throw new LangError('noReturn', e.line ?? line, { name: e.f })
          return value
        }
        case 'neg': {
          const a = evaluate(e.a, line)
          if (!isNumber(a)) throw new LangError('operands', line, { op: '-', a: a.t, b: a.t })
          return { t: a.t, v: -(a.v as number) }
        }
        case 'not': return { t: 'bool', v: !truthy(evaluate(e.a, line)) }
        case 'bin': {
          const a = evaluate(e.a, line)
          if (e.op === 'and') return truthy(a) ? evaluate(e.b, line) : a
          if (e.op === 'or') return truthy(a) ? a : evaluate(e.b, line)
          const b = evaluate(e.b, line)
          return operate(e, a, b, line)
        }
      }
    }

    const operate = (e: Extract<Expr, { k: 'bin' }>, a: Value, b: Value, line: number): Value => {
      const wrong = () => new LangError('operands', e.line ?? line, { op: e.op, a: a.t, b: b.t })
      const numbers = isNumber(a) && isNumber(b)
      const x = a.v as number
      const y = b.v as number
      if (e.op === '==' || e.op === '!=') {
        const same = (numbers || a.t === b.t) && a.v === b.v
        return { t: 'bool', v: same === (e.op === '==') }
      }
      if (e.op === '<' || e.op === '<=' || e.op === '>' || e.op === '>=') {
        if (lang === 'python' && !numbers && a.t !== b.t) throw wrong()
        return { t: 'bool', v: { '<': x < y, '<=': x <= y, '>': x > y, '>=': x >= y }[e.op] }
      }
      if (e.op === '+' && (a.t === 'str' || b.t === 'str')) {
        if (lang === 'python' && a.t !== b.t) throw wrong()
        return { t: 'str', v: show(a, lang) + show(b, lang) }
      }
      if (!numbers) throw wrong()
      const dynamic = lang === 'python' || lang === 'javascript'
      const float = a.t === 'float' || b.t === 'float'
      if (y === 0 && (e.op === '/' || e.op === '%' || e.op === 'div') && (lang === 'python' || (!dynamic && !float))) throw new LangError('zero', e.line ?? line)
      switch (e.op) {
        case '+': return { t: float ? 'float' : 'int', v: x + y }
        case '-': return { t: float ? 'float' : 'int', v: x - y }
        case '*': return { t: float ? 'float' : 'int', v: x * y }
        case 'div': return { t: 'int', v: Math.floor(x / y) }
        case '/': return dynamic || float ? { t: 'float', v: x / y } : { t: 'int', v: Math.trunc(x / y) }
        default: return { t: float ? 'float' : 'int', v: lang === 'python' ? ((x % y) + y) % y : x % y }
      }
    }

    /** A whole number kept in a decimal variable becomes decimal, and the other way round in C++. */
    const store = (value: Value, type: Type | undefined): Value => {
      if (!type || type === value.t || Array.isArray(value.v) || itemOf(type) !== type || lang === 'python' || lang === 'javascript') return value
      if (type === 'float') return { t: 'float', v: Number(value.v) }
      if (type === 'int') return { t: 'int', v: Math.trunc(Number(value.v)) }
      return { t: 'bool', v: Boolean(value.v) }
    }

    const record = (line: number, extra: Partial<Step> = {}) => {
      if (++count > MAX_STEPS) throw new LangError('endless', line)
      if (steps.length >= MAX_SHOWN) return
      const vars = scopes.flatMap((s) => [...s].map(([n, value]) => ({ n, value: Array.isArray(value.v) ? { t: value.t, v: [...value.v] } : value })))
      steps.push({ line, vars, out, ...extra })
    }

    type Returned = { value?: Value }
    const inside = (stmts: Stmt[], born?: [string, Value]): Returned | undefined => {
      if (lang === 'python') {
        if (born) scopes[scopes.length - 1].set(...born)
        return exec(stmts)
      }
      scopes.push(new Map(born ? [born] : []))
      const result = exec(stmts)
      scopes.pop()
      return result
    }
    const exec = (stmts: Stmt[]): Returned | undefined => {
      for (const s of stmts) {
        switch (s.k) {
          case 'fn': break
          case 'let': {
            const value = evaluate(s.e, s.line)
            scopes[scopes.length - 1].set(s.n, store(value, s.t))
            record(s.line, { touched: s.n })
            break
          }
          case 'set': {
            const value = evaluate(s.e, s.line)
            const scope = scopeOf(s.n)
            if (!scope) throw new LangError('undefined', s.line, { name: s.n })
            scope.set(s.n, store(value, scope.get(s.n)!.t))
            record(s.line, { touched: s.n })
            break
          }
          case 'print':
            out += s.args.map((a) => show(evaluate(a, s.line), lang)).join(s.sep) + (s.newline ? '\n' : '')
            record(s.line)
            break
          case 'push': listOfName(s.n, s.line).push(evaluate(s.e, s.line)); record(s.line, { touched: s.n }); break
          case 'pop': {
            const list = listOfName(s.n, s.line)
            if (!list.length && lang !== 'javascript' && lang !== 'rust') throw new LangError('range', s.line, { found: '0', want: '0' })
            list.pop()
            record(s.line, { touched: s.n })
            break
          }
          case 'put': {
            const list = listOfName(s.n, s.line)
            const at = place(list, evaluate(s.i, s.line), s.line)
            list[at] = store(evaluate(s.e, s.line), list[at].t)
            record(s.line, { touched: s.n })
            break
          }
          case 'do':
            if (s.e.k === 'call') callFunction(s.e, s.line)
            else evaluate(s.e, s.line)
            record(s.line)
            break
          case 'return': {
            const value = s.e && evaluate(s.e, s.line)
            record(s.line)
            return { value }
          }
          case 'while':
            for (;;) {
              const condition = truthy(evaluate(s.c, s.line))
              record(s.line, { condition })
              if (!condition) break
              const result = inside(s.body)
              if (result) return result
            }
            break
          case 'for': {
            const from = evaluate(s.from, s.line).v as number
            const to = evaluate(s.to, s.line).v as number
            for (let i = from; i < to; i++) {
              const born: [string, Value] = [s.n, { t: 'int', v: i }]
              if (lang === 'python') scopes[scopes.length - 1].set(...born)
              record(s.line, { condition: true, touched: s.n })
              const result = inside(s.body, born)
              if (result) return result
            }
            break
          }
          case 'each': {
            const over = evaluate(s.list, s.line)
            if (!Array.isArray(over.v)) throw new LangError('notList', s.line, {})
            for (const value of [...over.v]) {
              if (lang === 'python') scopes[scopes.length - 1].set(s.n, value)
              record(s.line, { condition: true, touched: s.n })
              const result = inside(s.body, [s.n, value])
              if (result) return result
            }
            break
          }
          case 'if': {
            const condition = truthy(evaluate(s.c, s.line))
            record(s.line, { condition })
            const result = inside(condition ? s.then : s.other)
            if (result) return result
          }
        }
      }
    }
    exec(program)
    return { out, steps }
  } catch (error) {
    if (error instanceof LangError) return { out, steps, error }
    throw error
  }
}
