import { isList, itemOf, LangError, listOf, type Expr, type Lang, type Stmt, type Type } from './ast.ts'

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
  const functions = new Map(program.flatMap((s) => (s.k === 'fn' ? [[s.n, s] as const] : [])))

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
      case 'list': {
        const types = e.items.map((item) => typeOf(item, scope, line))
        if (typed) types.forEach((x) => { if (x.t !== types[0].t) throw new LangError('operands', line, { op: ',', a: types[0].t, b: x.t }) })
        return { t: listOf(e.t ?? types[0]?.t ?? 'int'), literal: false }
      }
      case 'idx': {
        const a = typeOf(e.a, scope, line)
        const i = typeOf(e.i, scope, line)
        if (typed && !isList(a.t)) throw new LangError('notList', e.line ?? line, {})
        if (typed && i.t !== 'int') throw new LangError('mismatch', line, { name: '[ ]', want: 'int', found: i.t })
        return { t: itemOf(a.t), literal: false }
      }
      case 'len': {
        const a = typeOf(e.a, scope, line)
        if (typed && !isList(a.t)) throw new LangError('notList', e.line ?? line, {})
        return { t: 'int', literal: false }
      }
      case 'call': {
        const f = functions.get(e.f)
        const given = e.args.map((arg) => typeOf(arg, scope, line))
        if (!f) return { t: 'int', literal: false }
        if (typed) {
          if (given.length !== f.params.length) throw new LangError('arguments', e.line ?? line, { name: e.f, want: String(f.params.length), found: String(given.length) })
          f.params.forEach((param, i) => { if (param.t && !fits(param.t, given[i])) throw new LangError('mismatch', e.line ?? line, { name: param.n, want: param.t, found: given[i].t }) })
        }
        return { t: f.ret ?? 'int', literal: false }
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
        if (e.cast) return { t: 'float', literal: false }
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
        if (['+', '-', '*', '/', '%', 'div'].includes(e.op)) {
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
    (lang === 'cpp' && !isList(target) && !isList(from.t) && target !== 'str' && from.t !== 'str')

  const born = (t: Type, line: number, mut = true): Info => ({ t, mut, used: true, line })
  const listNamed = (n: string, scope: Scope, line: number): Info => {
    const info = find(scope, n)
    if (!info) throw new LangError('undefined', line, { name: n })
    if (typed && !isList(info.t)) throw new LangError('notList', line, {})
    if (lang === 'rust' && !info.mut) throw new LangError('notMutable', line, { name: n })
    return info
  }
  const intoList = (info: Info, e: Expr, scope: Scope, line: number, n: string) => {
    const from = typeOf(e, scope, line)
    if (typed && !fits(itemOf(info.t), from)) throw new LangError('mismatch', line, { name: n, want: itemOf(info.t), found: from.t })
  }

  let current: Extract<Stmt, { k: 'fn' }> | null = null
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
      } else if (s.k === 'for' || s.k === 'each') {
        const inner: Scope = { vars: new Map(), up: scope }
        if (s.k === 'for') {
          for (const e of [s.from, s.to]) { const x = typeOf(e, scope, s.line); if (typed && x.t !== 'int') throw new LangError('mismatch', s.line, { name: s.n, want: 'int', found: x.t }) }
          inner.vars.set(s.n, born('int', s.line))
        } else {
          const over = typeOf(s.list, scope, s.line)
          if (typed && !isList(over.t)) throw new LangError('notList', s.line, {})
          inner.vars.set(s.n, { ...born(itemOf(over.t), s.line), used: false })
        }
        walk(s.body, { vars: new Map(), up: inner })
        if (lang === 'go' && !inner.vars.get(s.n)!.used) throw new LangError('unused', s.line, { name: s.n })
      } else if (s.k === 'push') {
        intoList(listNamed(s.n, scope, s.line), s.e, scope, s.line, s.n)
      } else if (s.k === 'pop') {
        listNamed(s.n, scope, s.line)
      } else if (s.k === 'put') {
        typeOf(s.i, scope, s.line)
        intoList(listNamed(s.n, scope, s.line), s.e, scope, s.line, s.n)
      } else if (s.k === 'do') {
        typeOf(s.e, scope, s.line)
      } else if (s.k === 'return') {
        const from = s.e && typeOf(s.e, scope, s.line)
        if (typed && current?.ret && (!from || !fits(current.ret, from))) throw new LangError('mismatch', s.line, { name: current.n, want: current.ret, found: from?.t ?? 'nothing' })
      } else if (s.k === 'fn') {
        current = s
        walk(s.body, { vars: new Map(), up: { vars: new Map(s.params.map((param) => [param.n, born(param.t ?? 'int', s.line, lang !== 'rust')])), up: typed ? null : scope } })
        current = null
      } else {
        const c = typeOf(s.c, scope, s.line)
        if (typed && c.t !== 'bool' && lang !== 'cpp') throw new LangError('condition', s.line, { found: c.t })
        if (s.k === 'while') walk(s.body, { vars: new Map(), up: scope })
        else {
          walk(s.then, { vars: new Map(), up: scope })
          walk(s.other, { vars: new Map(), up: scope })
        }
      }
    }
    if (lang === 'go') {
      for (const [n, info] of scope.vars) if (!info.used) throw new LangError('unused', info.line, { name: n })
    }
  }
  walk(program, { vars: new Map(), up: null })
}
