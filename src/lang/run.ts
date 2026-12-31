import { LangError, type Expr, type Lang, type Stmt, type Type } from './ast.ts'
import { check } from './check.ts'
import { parse } from './parse.ts'

export type Value = { t: Type; v: number | string | boolean }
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
export function run(source: string, lang: Lang, inputs: Record<string, number | string | boolean> = {}): Result {
  const steps: Step[] = []
  let out = ''
  try {
    const program = parse(source, lang)
    check(program, lang)
    for (const [n, v] of Object.entries(inputs)) {
      const first = program.find((s) => s.k === 'let' && s.n === n)
      if (first?.k !== 'let') continue
      first.e = typeof v === 'number' ? { k: 'num', v, float: first.e.k === 'num' && first.e.float }
        : typeof v === 'string' ? { k: 'str', v } : { k: 'bool', v }
    }
    // One list of scopes: a variable born inside an if disappears with it, except in Python.
    const scopes: Map<string, Value>[] = [new Map()]
    const scopeOf = (n: string) => scopes.findLast((s) => s.has(n))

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
      if (y === 0 && (e.op === '/' || e.op === '%') && (lang === 'python' || (!dynamic && !float))) throw new LangError('zero', e.line ?? line)
      switch (e.op) {
        case '+': return { t: float ? 'float' : 'int', v: x + y }
        case '-': return { t: float ? 'float' : 'int', v: x - y }
        case '*': return { t: float ? 'float' : 'int', v: x * y }
        case '/': return dynamic || float ? { t: 'float', v: x / y } : { t: 'int', v: Math.trunc(x / y) }
        default: return { t: float ? 'float' : 'int', v: lang === 'python' ? ((x % y) + y) % y : x % y }
      }
    }

    /** A whole number kept in a decimal variable becomes decimal, and the other way round in C++. */
    const store = (value: Value, type: Type | undefined): Value => {
      if (!type || type === value.t || lang === 'python' || lang === 'javascript') return value
      if (type === 'float') return { t: 'float', v: Number(value.v) }
      if (type === 'int') return { t: 'int', v: Math.trunc(Number(value.v)) }
      return { t: 'bool', v: Boolean(value.v) }
    }

    const record = (line: number, extra: Partial<Step> = {}) => {
      const vars = scopes.flatMap((s) => [...s].map(([n, value]) => ({ n, value })))
      steps.push({ line, vars, out, ...extra })
    }

    const exec = (stmts: Stmt[]) => {
      for (const s of stmts) {
        if (s.k === 'let') {
          scopes[scopes.length - 1].set(s.n, store(evaluate(s.e, s.line), s.t))
          record(s.line, { touched: s.n })
        } else if (s.k === 'set') {
          const value = evaluate(s.e, s.line)
          const scope = scopeOf(s.n)
          if (!scope) throw new LangError('undefined', s.line, { name: s.n })
          scope.set(s.n, store(value, scope.get(s.n)!.t))
          record(s.line, { touched: s.n })
        } else if (s.k === 'print') {
          out += s.args.map((a) => show(evaluate(a, s.line), lang)).join(s.sep) + (s.newline ? '\n' : '')
          record(s.line)
        } else {
          const condition = truthy(evaluate(s.c, s.line))
          record(s.line, { condition })
          if (lang !== 'python') scopes.push(new Map())
          exec(condition ? s.then : s.other)
          if (lang !== 'python') scopes.pop()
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
