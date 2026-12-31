import { LangError, type Expr, type Lang, type Stmt, type Type } from './ast.ts'

type Info = { t: Type; mut: boolean; used: boolean; line: number }
type Scope = { vars: Map<string, Info>; up: Scope | null }

const find = (scope: Scope | null, n: string): Info | undefined =>
  scope ? scope.vars.get(n) ?? find(scope.up, n) : undefined

const isNumber = (t: Type) => t === 'int' || t === 'float'

/**
 * The mistakes that a compiler reports before running. Python has no such step, and JavaScript
 * only cares about how names are declared.
 */
export function check(program: Stmt[], lang: Lang): void {
  if (lang === 'python') return
  const typed = lang !== 'javascript'

  const typeOf = (e: Expr, scope: Scope, line: number): { t: Type; literal: boolean } => {
    switch (e.k) {
      case 'num': return { t: e.float ? 'float' : 'int', literal: true }
      case 'str': return { t: 'str', literal: true }
      case 'bool': return { t: 'bool', literal: true }
      case 'cat': e.parts.forEach((part) => typeOf(part, scope, line)); return { t: 'str', literal: false }
      case 'var': {
        const info = find(scope, e.n)
        if (!info) throw new LangError('undefined', e.line ?? line, { name: e.n })
        info.used = true
        return { t: info.t, literal: false }
      }
      case 'neg': {
        const a = typeOf(e.a, scope, line)
        if (typed && !isNumber(a.t)) throw new LangError('operands', line, { op: '-', a: a.t, b: a.t })
        return a
      }
      case 'not': {
        const a = typeOf(e.a, scope, line)
        if (typed && a.t !== 'bool') throw new LangError('operands', line, { op: '!', a: a.t, b: a.t })
        return { t: 'bool', literal: false }
      }
      case 'bin': {
        const a = typeOf(e.a, scope, line)
        const b = typeOf(e.b, scope, line)
        const literal = a.literal && b.literal
        const wrong = () => new LangError('operands', e.line ?? line, { op: e.op, a: a.t, b: b.t })
        if (e.op === 'and' || e.op === 'or') {
          if (typed && (a.t !== 'bool' || b.t !== 'bool')) throw wrong()
          return { t: 'bool', literal: false }
        }
        const numbers = isNumber(a.t) && isNumber(b.t)
        if (numbers && a.t !== b.t) {
          // Go lets a plain number adapt to the other side. Rust never mixes.
          const whole = a.t === 'int' ? a : b
          if (lang === 'rust' || (lang === 'go' && !whole.literal)) throw wrong()
        }
        if (e.op === '+' && (a.t === 'str' || b.t === 'str')) {
          const same = a.t === b.t
          if (typed && lang !== 'java' && (!same || lang === 'rust' || (lang === 'cpp' && literal))) throw wrong()
          return { t: 'str', literal: false }
        }
        if (['+', '-', '*', '/', '%'].includes(e.op)) {
          if (typed && !numbers) throw wrong()
          if (typed && e.op === '%' && lang !== 'java' && lang !== 'rust' && (a.t === 'float' || b.t === 'float')) throw wrong()
          const t = a.t === 'float' || b.t === 'float' || (!typed && e.op === '/') ? 'float' : 'int'
          return { t, literal }
        }
        if (typed && !numbers && a.t !== b.t) throw wrong()
        if (typed && a.t === 'bool' && lang !== 'cpp' && lang !== 'rust' && !['==', '!='].includes(e.op)) throw wrong()
        if (lang === 'java' && a.t === 'str' && !['==', '!='].includes(e.op)) throw wrong()
        return { t: 'bool', literal: false }
      }
    }
  }

  const fits = (target: Type, from: { t: Type; literal: boolean }) =>
    target === from.t ||
    (target === 'float' && from.t === 'int' && (lang === 'java' || lang === 'cpp' || (lang === 'go' && from.literal))) ||
    (lang === 'cpp' && target !== 'str' && from.t !== 'str')

  const walk = (stmts: Stmt[], scope: Scope) => {
    for (const s of stmts) {
      if (s.k === 'let') {
        const from = typeOf(s.e, scope, s.line)
        if (lang !== 'rust' && scope.vars.has(s.n)) throw new LangError('redeclared', s.line, { name: s.n })
        if (typed && s.t && !fits(s.t, from)) throw new LangError('mismatch', s.line, { name: s.n, want: s.t, found: from.t })
        scope.vars.set(s.n, { t: s.t ?? from.t, mut: s.mut, used: false, line: s.line })
      } else if (s.k === 'set') {
        const info = find(scope, s.n)
        if (!info) throw new LangError(lang === 'javascript' ? 'undefined' : 'needsLet', s.line, { name: s.n })
        const before = info.used
        const from = typeOf(s.e, scope, s.line)
        info.used = before
        if (typed && !fits(info.t, from)) throw new LangError('mismatch', s.line, { name: s.n, want: info.t, found: from.t })
        if (!info.mut) throw new LangError(lang === 'rust' ? 'notMutable' : 'constant', s.line, { name: s.n })
        if (!typed) info.t = from.t
      } else if (s.k === 'print') {
        s.args.forEach((a) => typeOf(a, scope, s.line))
      } else {
        const c = typeOf(s.c, scope, s.line)
        if (typed && c.t !== 'bool' && lang !== 'cpp') throw new LangError('condition', s.line, { found: c.t })
        walk(s.then, { vars: new Map(), up: scope })
        walk(s.other, { vars: new Map(), up: scope })
      }
    }
    if (lang === 'go') {
      for (const [n, info] of scope.vars) if (!info.used) throw new LangError('unused', info.line, { name: n })
    }
  }
  walk(program, { vars: new Map(), up: null })
}
