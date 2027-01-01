import { LangError, listOf, type Expr, type Lang, type Op, type Param, type Scalar, type Stmt, type Type } from './ast.ts'
import { MAIN_START } from './print.ts'

type Token = { t: 'id' | 'num' | 'str' | 'op' | 'template' | 'indent' | 'dedent' | 'nl' | 'end'; v: string; line: number; nl: boolean }

const OPS = ['//=', '===', '!==', ':=', '==', '!=', '<=', '>=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '++', '--', '<<', '::', '->', '=>', '..=', '..',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '(', ')', '{', '}', '[', ']', ',', ';', ':', '.', '&']
const LATER = new Set(['loop', 'class', 'struct', 'import', 'from', 'switch', 'match', 'do', 'try', 'input', 'enum', 'format', 'lambda', 'break', 'continue'])
const PRINT_WORD: Record<Lang, string> = {
  python: 'print()', javascript: 'console.log()', java: 'System.out.println()', cpp: 'cout <<', go: 'fmt.Println()', rust: 'println!()',
}
const PRINT_HEADS = new Set(['print', 'printf', 'console', 'System', 'cout', 'fmt', 'println', 'echo', 'std'])

const isId = (c: string | undefined) => !!c && /[\p{L}_]/u.test(c)
const isIdPart = (c: string | undefined) => !!c && /[\p{L}\p{N}_]/u.test(c)

function tokenize(source: string, lang: Lang): Token[] {
  const out: Token[] = []
  const python = lang === 'python'
  const indents = [0]
  source.replace(/\r/g, '').split('\n').forEach((raw, index) => {
    const line = index + 1
    let i = 0
    const at = out.length
    const push = (t: Token['t'], v: string) => out.push({ t, v, line, nl: out.length === at })
    while (i < raw.length) {
      const c = raw[i]
      if (/\s/.test(c)) { i++; continue }
      if (python ? c === '#' : raw.startsWith('//', i)) break
      if (python && out.length === at) {
        const width = raw.slice(0, i).replace(/\t/g, '    ').length
        if (width > indents[indents.length - 1]) {
          indents.push(width)
          out.push({ t: 'indent', v: '', line, nl: false })
        }
        while (width < indents[indents.length - 1]) {
          indents.pop()
          out.push({ t: 'dedent', v: '', line, nl: false })
        }
        if (width !== indents[indents.length - 1]) throw new LangError('indent', line)
      }
      if ('“”‘’«»＂'.includes(c)) throw new LangError('curlyQuote', line, { found: c })
      const template = (python && /^[fF]["']/.test(raw.slice(i))) || (lang === 'javascript' && c === '`')
      // A lifetime of Rust, like &'static str, says nothing that this simulator needs.
      if (lang === 'rust' && raw.startsWith("'static", i)) { i += 7; continue }
      if (c === '"' || c === "'" || template) {
        if (template && c !== '`') i++
        const quote = raw[i]
        if (quote === "'" && !python && lang !== 'javascript') throw new LangError('quote', line)
        let text = ''
        i++
        while (i < raw.length && raw[i] !== quote) {
          if (raw[i] === '\\' && i + 1 < raw.length) {
            text += { n: '\n', t: '\t' }[raw[i + 1]] ?? raw[i + 1]
            i += 2
          } else text += raw[i++]
        }
        if (i >= raw.length) throw new LangError('openString', line)
        i++
        push(template ? 'template' : 'str', text)
        continue
      }
      if (/\d/.test(c)) {
        const m = /^\d[\d_]*(\.\d+)?/.exec(raw.slice(i))!
        i += m[0].length
        if (isId(raw[i])) throw new LangError('unexpected', line, { found: m[0] + raw[i] })
        push('num', m[0].replace(/_/g, ''))
        continue
      }
      if (isId(c)) {
        let j = i
        while (isIdPart(raw[j])) j++
        push('id', raw.slice(i, j))
        i = j
        continue
      }
      const op = python && raw.startsWith('//', i) && !raw.startsWith('//=', i) ? '//' : OPS.find((o) => raw.startsWith(o, i))
      if (!op) throw new LangError('unexpected', line, { found: c })
      push('op', op)
      i += op.length
    }
    if (python && out.length > at) out.push({ t: 'nl', v: '', line, nl: false })
  })
  const last = out.length ? out[out.length - 1].line : 1
  if (python) while (indents.length > 1) { indents.pop(); out.push({ t: 'dedent', v: '', line: last, nl: false }) }
  out.push({ t: 'end', v: '', line: last, nl: true })
  return out
}

const TYPES: Record<string, Type> = {
  int: 'int', i32: 'int', i64: 'int', u32: 'int', long: 'int', float: 'float', double: 'float', f64: 'float', f32: 'float',
  float64: 'float', String: 'str', string: 'str', str: 'str', bool: 'bool', boolean: 'bool',
}

const SCALARS: Record<string, Scalar> = { int: 'int', i32: 'int', Integer: 'int', double: 'float', float64: 'float', f64: 'float', Double: 'float', string: 'str', String: 'str', str: 'str', bool: 'bool', boolean: 'bool', Boolean: 'bool' }

export function parse(source: string, lang: Lang): Stmt[] {
  const toks = tokenize(source, lang)
  const python = lang === 'python'
  const needsSemicolon = lang === 'java' || lang === 'cpp' || lang === 'rust'
  let known = new Set<string>()
  const functions = new Set([...source.matchAll(/(?:\bdef|\bfunction|\bfunc|\bfn|\bstatic\s+[\w<>]+|^\s*(?:int|double|bool|string|void|vector<\w+>))\s+([\p{L}_][\p{L}\p{N}_]*)\s*\(/gmu)].map((m) => m[1]))
  functions.delete('main')
  let p = 0

  const peek = (n = 0) => toks[Math.min(p + n, toks.length - 1)]
  const is = (v: string, n = 0) => (peek(n).t === 'op' || peek(n).t === 'id') && peek(n).v === v
  const take = (v: string) => is(v) && (p++, true)
  const show = (t: Token) => (t.t === 'end' || t.t === 'nl' || t.t === 'dedent' ? '' : t.v)
  const expect = (v: string) => {
    if (take(v)) return
    // The mistake is usually at the end of the previous line, not where the next one starts.
    const token = peek()
    const line = (token.nl || token.t === 'nl' || token.t === 'end') && p > 0 ? toks[p - 1].line : token.line
    throw new LangError('expected', line, { want: v, found: show(token) })
  }
  const name = (): string => {
    const t = peek()
    if (t.t !== 'id') throw new LangError('unexpected', t.line, { found: show(t) || '…' })
    p++
    return t.v
  }

  // --- expressions, from the loosest operator to the tightest ---
  const binary = (next: () => Expr, table: Record<string, Op>, once = false) => (): Expr => {
    let a = next()
    while ((peek().t === 'op' || peek().t === 'id') && Object.hasOwn(table, peek().v)) {
      const line = peek().line
      const op = table[toks[p++].v]
      a = { k: 'bin', op, a, b: next(), line }
      if (once) break
    }
    return a
  }
  const items = (close: string): Expr[] => {
    const list: Expr[] = []
    while (!is(close)) {
      list.push(expr())
      if (!take(',')) break
    }
    expect(close)
    return list
  }
  const listType = (): Scalar => {
    const t = peek()
    const type = SCALARS[t.v]
    if (!type) throw new LangError('unexpected', t.line, { found: show(t) || '…' })
    p++
    return type
  }
  /** What can follow a value: an index, its size, or a cast that Rust asks for. */
  const primary = (): Expr => {
    let e = atom()
    for (;;) {
      const line = peek().line
      if (is('[') && !peek().nl) {
        p++
        const i = expr()
        expect(']')
        e = { k: 'idx', a: e, i, line }
      } else if (is('.') && !peek().nl) {
        p++
        const word = name()
        if (lang === 'java' && word === 'get') { expect('('); const i = expr(); expect(')'); e = { k: 'idx', a: e, i, line } }
        else if (lang === 'java' && word === 'equals') { expect('('); const b = expr(); expect(')'); e = { k: 'bin', op: '==', a: e, b, line } }
        else if (lang === 'javascript' && word === 'length') e = { k: 'len', a: e, line }
        else if (((lang === 'java' || lang === 'cpp') && word === 'size') || (lang === 'rust' && word === 'len')) { expect('('); expect(')'); e = { k: 'len', a: e, line } }
        else if (lang === 'rust' && word === 'iter') { expect('('); expect(')') }
        else throw new LangError('notYet', line, { found: `.${word}` })
      } else if (lang === 'rust' && is('as') && ['usize', 'i32', 'f64'].includes(peek(1).v)) {
        const float = peek(1).v === 'f64'
        p += 2
        if (float) e = { k: 'bin', op: '*', a: { k: 'num', v: 1, float: true }, b: e, line, cast: true }
      } else return e
    }
  }
  const atom = (): Expr => {
    const t = peek()
    if (t.t === 'num') { p++; return { k: 'num', v: Number(t.v), float: t.v.includes('.') } }
    if (t.t === 'str') { p++; return { k: 'str', v: t.v } }
    if (t.t === 'template') { p++; return template(t.v, t.line, lang === 'javascript') }
    if (lang === 'cpp' && is('(') && is('int', 1) && is(')', 2)) { p += 3; return primary() }
    if (take('(')) { const e = expr(); expect(')'); return e }
    if ((python || lang === 'javascript') && take('[')) return { k: 'list', items: items(']') }
    if (lang === 'cpp' && take('{')) return { k: 'list', items: items('}') }
    if (lang === 'go' && is('[') && is(']', 1)) { p += 2; const type = listType(); expect('{'); return { k: 'list', items: items('}'), t: type } }
    if (lang === 'rust' && is('&')) { p++; take('mut'); return primary() }
    if (take('-')) return { k: 'neg', a: primary() }
    if (!python && take('!')) return { k: 'not', a: primary(), line: t.line }
    if (t.t === 'id') {
      const [yes, no] = python ? ['True', 'False'] : ['true', 'false']
      if (t.v === yes || t.v === no) { p++; return { k: 'bool', v: t.v === yes } }
      if (/^(true|false)$/i.test(t.v)) throw new LangError('boolCase', t.line, { want: /^t/i.test(t.v) ? yes : no, found: t.v })
      if (lang === 'rust' && is('vec') && is('!', 1)) { p += 2; expect('['); return { k: 'list', items: items(']') } }
      if (lang === 'rust' && is('Vec') && is('::', 1)) { p += 2; expect('new'); expect('('); expect(')'); return { k: 'list', items: [] } }
      if (lang === 'java' && is('new')) {
        p++
        expect('ArrayList')
        if (take('<')) { if (!is('>')) listType(); expect('>') }
        expect('(')
        if (take(')')) return { k: 'list', items: [] }
        const inside = expr()
        expect(')')
        return inside
      }
      if (lang === 'java' && (is('List') || is('Arrays')) && is('.', 1)) { p += 2; if (!take('of')) expect('asList'); expect('('); return { k: 'list', items: items(')') } }
      if ((python || lang === 'go') && is('len') && is('(', 1)) { p += 2; const a = expr(); expect(')'); return { k: 'len', a, line: t.line } }
      if (lang === 'javascript' && is('Math') && is('.', 1)) {
        p += 2
        if (!take('floor')) expect('trunc')
        expect('(')
        const e = expr()
        expect(')')
        if (e.k === 'bin' && e.op === '/') return { ...e, op: 'div' }
        throw new LangError('notYet', t.line, { found: 'Math.floor' })
      }
      if (functions.has(t.v) && is('(', 1)) { p += 2; return { k: 'call', f: t.v, args: items(')'), line: t.line } }
      if (LATER.has(t.v) || (is('(', 1) && !known.has(t.v))) throw new LangError('notYet', t.line, { found: t.v })
      p++
      return { k: 'var', n: t.v, line: t.line }
    }
    const line = (t.nl || t.t === 'nl' || t.t === 'end') && p > 0 ? toks[p - 1].line : t.line
    throw new LangError('unexpected', line, { found: show(t) || '…' })
  }
  const product = binary(primary, python ? { '*': '*', '/': '/', '//': 'div', '%': '%' } : { '*': '*', '/': '/', '%': '%' })
  const sum = binary(product, { '+': '+', '-': '-' })
  const compare = binary(sum, lang === 'javascript'
    ? { '===': '==', '!==': '!=', '==': '==', '!=': '!=', '<': '<', '<=': '<=', '>': '>', '>=': '>=' }
    : { '==': '==', '!=': '!=', '<': '<', '<=': '<=', '>': '>', '>=': '>=' }, true)
  const negated = (): Expr => {
    const line = peek().line
    return python && take('not') ? { k: 'not', a: negated(), line } : compare()
  }
  const both = binary(negated, python ? { and: 'and' } : { '&&': 'and' })
  const expr = binary(both, python ? { or: 'or' } : { '||': 'or' })

  /** Text with values inside. Each value is parsed as a normal expression. */
  const template = (text: string, line: number, dollar: boolean): Expr => {
    const parts: Expr[] = []
    const pattern = dollar ? /\$\{([^}]*)\}/g : /\{([^}]*)\}/g
    let from = 0
    for (const m of text.matchAll(pattern)) {
      if (m.index > from) parts.push({ k: 'str', v: text.slice(from, m.index) })
      parts.push(single(m[1], line))
      from = m.index + m[0].length
    }
    if (from < text.length) parts.push({ k: 'str', v: text.slice(from) })
    return { k: 'cat', parts }
  }
  const single = (text: string, line: number): Expr => {
    const [stmt] = parse(python ? `print(${text})` : 'console.log(' + text + ')', python ? 'python' : 'javascript')
    if (stmt?.k !== 'print' || stmt.args.length !== 1) throw new LangError('unexpected', line, { found: text })
    return stmt.args[0]
  }

  // --- statements ---
  const args = (): Expr[] => {
    expect('(')
    const list: Expr[] = []
    while (!is(')')) {
      list.push(expr())
      if (!take(',')) break
    }
    expect(')')
    return list
  }
  const printed = (list: Expr[], line: number, sep = ' ', newline = true): Stmt => ({ k: 'print', args: list, sep, newline, line })

  const printStatement = (): Stmt | null => {
    const line = peek().line
    if (python && is('print') && is('(', 1)) { p++; return printed(args(), line) }
    if (lang === 'javascript' && is('console')) { p++; expect('.'); expect('log'); return printed(args(), line) }
    if (lang === 'go' && is('fmt')) { p++; expect('.'); expect('Println'); return printed(args(), line) }
    if (lang === 'java' && is('System')) {
      p++
      for (const word of ['.', 'out', '.']) expect(word)
      const newline = !take('print')
      if (newline) expect('println')
      return printed(args(), line, '', newline)
    }
    if (lang === 'cpp' && (is('cout') || is('std'))) {
      if (take('std')) expect('::')
      expect('cout')
      const list: Expr[] = []
      let newline = false
      if (!is('<<')) expect('<<')
      while (take('<<')) {
        if (is('std') && is('::', 1)) p += 2
        if (take('endl')) { newline = true; continue }
        if (take('boolalpha')) continue
        const e = sum()
        if (e.k === 'str' && e.v.endsWith('\n') && !is('<<')) { newline = true; e.v = e.v.slice(0, -1) }
        list.push(e)
      }
      return printed(list, line, '', newline)
    }
    if (lang === 'rust' && (is('println') || is('print'))) {
      const newline = is('println')
      p++
      expect('!')
      expect('(')
      if (take(')')) return printed([], line, '', newline)
      const format = peek()
      if (format.t !== 'str') throw new LangError('placeholders', line)
      p++
      const values: Expr[] = []
      while (take(',')) if (!is(')')) values.push(expr())
      expect(')')
      const parts: Expr[] = []
      let from = 0
      let used = 0
      for (const m of format.v.matchAll(/\{([^}]*)\}/g)) {
        if (m.index > from) parts.push({ k: 'str', v: format.v.slice(from, m.index) })
        const inside = m[1].trim()
        if (inside === '') {
          if (used >= values.length) throw new LangError('placeholders', line)
          parts.push(values[used++])
        } else if (/^[\p{L}_][\p{L}\p{N}_]*$/u.test(inside)) parts.push({ k: 'var', n: inside, line })
        else throw new LangError('placeholders', line)
        from = m.index + m[0].length
      }
      if (used !== values.length) throw new LangError('placeholders', line)
      if (from < format.v.length) parts.push({ k: 'str', v: format.v.slice(from) })
      return printed(parts, line, '', newline)
    }
    return null
  }

  const declare = (n: string, e: Expr, mut: boolean, line: number, t?: Type): Stmt => {
    known.add(n)
    if (e.k === 'list' && !e.t && t?.[0] === '[') e.t = t.replace(/[[\]]/g, '') as Scalar
    return { k: 'let', n, e, mut, line, t }
  }
  const typeName = (): Type => {
    if (take('&')) { if (take("'")) name(); take('mut') }
    if (is('List') || is('ArrayList') || is('vector') || is('Vec')) { p++; expect('<'); take('&'); const type = listType(); expect('>'); return listOf(type) }
    if (take('[')) { if (lang === 'go') expect(']'); take('&'); const type = listType(); if (lang === 'rust') expect(']'); return listOf(type) }
    const t = peek()
    const type = TYPES[t.v]
    if (!type) throw new LangError('unexpected', t.line, { found: show(t) || '…' })
    p++
    return type
  }

  /** xs.append(1), xs.pop() and their relatives. */
  const change = (line: number): Stmt => {
    const n = name()
    expect('.')
    const word = name()
    expect('(')
    if (word === { python: 'append', javascript: 'push', java: 'add', cpp: 'push_back', go: '', rust: 'push' }[lang]) { const e = expr(); expect(')'); return { k: 'push', n, e, line } }
    if (lang === 'java' && word === 'set') { const i = expr(); expect(','); const e = expr(); expect(')'); return { k: 'put', n, i, e, line } }
    if (lang === 'java' && word === 'remove') { expr(); expect(')'); return { k: 'pop', n, line } }
    if (word === { python: 'pop', javascript: 'pop', java: 'removeLast', cpp: 'pop_back', go: '', rust: 'pop' }[lang]) { expect(')'); return { k: 'pop', n, line } }
    throw new LangError('notYet', line, { found: `.${word}` })
  }

  const simple = (): Stmt => {
    const t = peek()
    const line = t.line
    const out = printStatement()
    if (out) return out
    if (t.t !== 'id') throw new LangError('unexpected', line, { found: show(t) || '…' })
    if (take('return')) return is(';') || is('}') || peek().nl || peek().t === 'nl' ? { k: 'return', line } : { k: 'return', e: expr(), line }
    if (LATER.has(t.v)) throw new LangError('notYet', line, { found: t.v })
    if (!known.has(t.v) && !is('=', 1) && PRINT_HEADS.has(t.v)) throw new LangError('printName', line, { want: PRINT_WORD[lang], found: t.v })

    if (lang === 'javascript' && (is('let') || is('const') || is('var'))) {
      const mut = toks[p++].v !== 'const'
      const n = name()
      expect('=')
      return declare(n, expr(), mut, line)
    }
    if (lang === 'rust' && take('let')) {
      const mut = take('mut')
      const n = name()
      const type = take(':') ? typeName() : undefined
      expect('=')
      return declare(n, expr(), mut, line, type)
    }
    if (lang === 'go' && take('var')) {
      const n = name()
      const type = is('=') ? undefined : typeName()
      expect('=')
      return declare(n, expr(), true, line, type)
    }
    if (lang === 'go' && is(':=', 1)) {
      const n = name()
      p++
      return declare(n, expr(), true, line)
    }
    if (lang === 'java' || lang === 'cpp') {
      let constant = take('final') || take('const')
      if (is('std') && is('::', 1)) p += 2
      if (peek().t === 'id' && (peek(1).t === 'id' || (/^(List|ArrayList|vector)$/.test(peek().v) && is('<', 1)))) {
        const auto = take('auto') || take('var')
        const type = auto ? undefined : typeName()
        if (take('const')) constant = true
        const n = name()
        expect('=')
        return declare(n, expr(), !constant, line, type)
      }
    }

    if (functions.has(t.v) && is('(', 1)) return { k: 'do', e: primary(), line }
    if (known.has(t.v) && is('.', 1)) return change(line)
    if (known.has(t.v) && is('[', 1)) {
      const n = name()
      p++
      const i = expr()
      expect(']')
      for (const op of ['+', '-', '*', '/', '%'] as const) {
        if (take(`${op}=`)) return { k: 'put', n, i, e: { k: 'bin', op, a: { k: 'idx', a: { k: 'var', n, line }, i, line }, b: expr(), line }, line }
      }
      if (!python && lang !== 'rust' && (is('++') || is('--'))) {
        const op = toks[p++].v === '++' ? '+' : '-'
        return { k: 'put', n, i, e: { k: 'bin', op, a: { k: 'idx', a: { k: 'var', n, line }, i, line }, b: { k: 'num', v: 1, float: false }, line }, line }
      }
      expect('=')
      return { k: 'put', n, i, e: expr(), line }
    }

    const n = name()
    if (lang === 'go' && is('=') && is('append', 1) && is('(', 2) && is(n, 3)) { p += 4; expect(','); const e = expr(); expect(')'); return { k: 'push', n, e, line } }
    if (lang === 'go' && is('=') && is(n, 1) && is('[', 2) && is(':', 3)) {
      p += 4
      const size = expr()
      expect(']')
      if (size.k === 'bin' && size.op === '-' && size.a.k === 'len') return { k: 'pop', n, line }
      throw new LangError('notYet', line, { found: '[:]' })
    }
    if (python && take('//=')) return { k: 'set', n, e: { k: 'bin', op: 'div', a: { k: 'var', n, line }, b: expr(), line }, line }
    if (python && take(':')) {
      const type = typeName()
      expect('=')
      return known.has(n) ? { k: 'set', n, e: expr(), line } : declare(n, expr(), true, line, type)
    }
    if (take('=')) {
      const e = expr()
      if (python && !known.has(n)) return declare(n, e, true, line)
      return { k: 'set', n, e, line }
    }
    for (const op of ['+', '-', '*', '/', '%'] as const) {
      if (take(`${op}=`)) return { k: 'set', n, e: { k: 'bin', op, a: { k: 'var', n, line }, b: expr(), line }, line }
    }
    if (!python && lang !== 'rust' && (is('++') || is('--'))) {
      const op = toks[p++].v === '++' ? '+' : '-'
      return { k: 'set', n, e: { k: 'bin', op, a: { k: 'var', n, line }, b: { k: 'num', v: 1, float: false }, line }, line }
    }
    if (is('(')) throw new LangError('notYet', line, { found: n })
    if (peek().t === 'id' && !peek().nl) throw new LangError('unexpected', line, { found: peek().v })
    expect('=')
    throw new LangError('unexpected', line)
  }

  const block = (): Stmt[] => {
    const body: Stmt[] = []
    if (python) {
      const colon = toks[p - 1].line
      if (peek().t !== 'nl') throw new LangError('unexpected', peek().line, { found: show(peek()) })
      p++
      if (peek().t !== 'indent') throw new LangError('noIndent', peek().t === 'end' ? colon : peek().line)
      p++
      while (peek().t !== 'dedent' && peek().t !== 'end') body.push(statement())
      if (peek().t === 'dedent') p++
      return body
    }
    if (lang === 'go' && is('{') && peek().nl) throw new LangError('sameLine', peek().line, { want: '{' })
    expect('{')
    while (!is('}')) {
      if (peek().t === 'end') throw new LangError('expected', peek().line, { want: '}', found: '' })
      body.push(statement())
    }
    p++
    return body
  }

  const ifStatement = (): Stmt => {
    const line = toks[p - 1].line
    if (parens) expect('(')
    const c = expr()
    if (is('=')) throw new LangError('assignInIf', line)
    if (parens) expect(')')
    if (python) expect(':')
    const then = block()
    let other: Stmt[] = []
    if (python && take('elif')) other = [ifStatement()]
    else if (is('else')) {
      if (lang === 'go' && peek().nl) throw new LangError('sameLine', peek().line, { want: '} else' })
      p++
      if (python) { expect(':'); other = block() }
      else other = take('if') ? [ifStatement()] : block()
    }
    return { k: 'if', c, then, other, line }
  }

  const parens = lang === 'javascript' || lang === 'java' || lang === 'cpp'
  const whileStatement = (line: number): Stmt => {
    if (parens) expect('(')
    const c = expr()
    if (is('=')) throw new LangError('assignInIf', line)
    if (parens) expect(')')
    if (python) expect(':')
    return { k: 'while', c, body: block(), line }
  }
  const forStatement = (): Stmt => {
    const line = toks[p - 1].line
    if (python || lang === 'rust') {
      take('&')
      const n = name()
      known.add(n)
      expect('in')
      if (python && take('range')) {
        const list = args()
        if (list.length < 1 || list.length > 2) throw new LangError('notYet', line, { found: 'range' })
        expect(':')
        const [from, to]: Expr[] = list.length === 1 ? [{ k: 'num', v: 0, float: false }, list[0]] : list
        return { k: 'for', n, from, to, body: block(), line }
      }
      const first = is('(') && lang === 'rust' ? primary() : expr()
      if (lang === 'rust' && (is('..') || is('..='))) {
        const closed = toks[p++].v === '..='
        let to = expr()
        if (closed) to = { k: 'bin', op: '+', a: to, b: { k: 'num', v: 1, float: false }, line }
        return { k: 'for', n, from: first, to, body: block(), line }
      }
      if (python) expect(':')
      return { k: 'each', n, list: first, body: block(), line }
    }
    if (parens) expect('(')
    // Go writes while as for, and walks a list with range.
    if (lang === 'go' && !is(':=', 1) && !is(',', 1)) return whileStatement(line)
    if (lang === 'go' && is(',', 1)) {
      expect('_')
      p++
      const n = name()
      known.add(n)
      expect(':=')
      expect('range')
      const over = expr()
      return { k: 'each', n, list: over, body: block(), line }
    }
    if (lang !== 'go') {
      if (lang === 'javascript') { if (!take('let') && !take('var')) expect('const') }
      else { take('const'); if (!take('auto') && !take('var')) typeName(); take('&') }
    }
    const n = name()
    known.add(n)
    if (lang === 'javascript' ? take('of') : lang !== 'go' && take(':')) {
      const over = expr()
      expect(')')
      return { k: 'each', n, list: over, body: block(), line }
    }
    if (!take(':=')) expect('=')
    if (lang === 'go' && take('range')) {
      const to = expr()
      return { k: 'for', n, from: { k: 'num', v: 0, float: false }, to, body: block(), line }
    }
    const from = expr()
    expect(';')
    const c = expr()
    if (c.k !== 'bin' || c.a.k !== 'var' || c.a.n !== n || (c.op !== '<' && c.op !== '<=')) throw new LangError('notYet', line, { found: 'for' })
    expect(';')
    if (take('++')) expect(n)
    else {
      expect(n)
      if (take('+=')) { if (peek().v !== '1') throw new LangError('notYet', line, { found: '+=' }); p++ } else expect('++')
    }
    if (parens) expect(')')
    const to: Expr = c.op === '<=' ? { k: 'bin', op: '+', a: c.b, b: { k: 'num', v: 1, float: false }, line } : c.b
    return { k: 'for', n, from, to, body: block(), line }
  }

  const functionStatement = (): Stmt => {
    const line = peek().line
    let ret: Type | undefined
    if (python || lang === 'javascript' || lang === 'go' || lang === 'rust') p++
    else {
      take('public')
      take('static')
      if (!take('void')) ret = typeName()
    }
    const n = name()
    expect('(')
    const outer = known
    known = new Set(python ? outer : [])
    const params: Param[] = []
    while (!is(')')) {
      let t: Type | undefined
      if (lang === 'java' || lang === 'cpp') { take('const'); t = typeName(); take('&') }
      const param = name()
      if ((python || lang === 'rust') && take(':')) t = typeName()
      if (lang === 'go') t = typeName()
      if (lang === 'rust' && !t) expect(':')
      known.add(param)
      params.push({ n: param, t })
      if (!take(',')) break
    }
    expect(')')
    if ((python || lang === 'rust') && take('->')) ret = typeName()
    if (lang === 'go' && !is('{')) ret = typeName()
    if (python) expect(':')
    const body = block()
    known = outer
    return { k: 'fn', n, params, ret, body, line }
  }
  const startsFunction = () => {
    if (is('def') || is('function') || is('func') || is('fn')) return true
    if (lang === 'java') return is('static') || is('public')
    if (lang !== 'cpp' || peek().t !== 'id' || is('return')) return false
    let q = 1
    if (is('<', q)) q += 3
    return peek(q).t === 'id' && functions.has(peek(q).v) && is('(', q + 1)
  }

  const statement = (): Stmt => {
    if (peek().t === 'indent') throw new LangError('indent', peek().line)
    if (startsFunction()) return functionStatement()
    if (lang !== 'go' && take('while')) return whileStatement(toks[p - 1].line)
    if (take('for')) return forStatement()
    if (take('if')) return ifStatement()
    if (is('else') || is('elif')) throw new LangError('unexpected', peek().line, { found: peek().v })
    const s = simple()
    const after = peek()
    if (python) {
      if (after.t !== 'nl') throw new LangError('unexpected', after.line, { found: show(after) })
      p++
    } else if (!take(';')) {
      if (needsSemicolon) throw new LangError('semicolon', toks[p - 1].line)
      if (!after.nl && !is('}')) throw new LangError('unexpected', after.line, { found: show(after) })
    }
    return s
  }

  const program: Stmt[] = []
  const wrapped = MAIN_START.test(source)
  while (peek().t !== 'end') {
    if (!python && take(';')) continue
    if (wrapped) {
      // The student sees main: its lines are the program, and the functions stay around it.
      const start = p
      while (peek().t === 'id' && !is('main')) p++
      if (take('main')) {
        while (!is('{') && peek().t !== 'end') p++
        program.push(...block())
        continue
      }
      p = start
    }
    program.push(statement())
  }
  return program
}
