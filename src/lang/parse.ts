import { LangError, type Expr, type Lang, type Op, type Stmt, type Type } from './ast.ts'

type Token = { t: 'id' | 'num' | 'str' | 'op' | 'template' | 'indent' | 'dedent' | 'nl' | 'end'; v: string; line: number; nl: boolean }

const OPS = ['===', '!==', ':=', '==', '!=', '<=', '>=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '++', '--', '<<', '::', '->',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '(', ')', '{', '}', '[', ']', ',', ';', ':', '.', '&']
const LATER = new Set(['for', 'while', 'loop', 'def', 'function', 'func', 'fn', 'class', 'struct', 'import', 'from', 'return',
  'switch', 'match', 'do', 'try', 'input', 'enum', 'range', 'len', 'format'])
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
      const op = OPS.find((o) => raw.startsWith(o, i))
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

export function parse(source: string, lang: Lang): Stmt[] {
  const toks = tokenize(source, lang)
  const python = lang === 'python'
  const needsSemicolon = lang === 'java' || lang === 'cpp' || lang === 'rust'
  const known = new Set<string>()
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
  const primary = (): Expr => {
    const t = peek()
    if (t.t === 'num') { p++; return { k: 'num', v: Number(t.v), float: t.v.includes('.') } }
    if (t.t === 'str') { p++; return { k: 'str', v: t.v } }
    if (t.t === 'template') { p++; return template(t.v, t.line, lang === 'javascript') }
    if (take('(')) { const e = expr(); expect(')'); return e }
    if (take('-')) return { k: 'neg', a: primary() }
    if (!python && take('!')) return { k: 'not', a: primary(), line: t.line }
    if (t.t === 'id') {
      const [yes, no] = python ? ['True', 'False'] : ['true', 'false']
      if (t.v === yes || t.v === no) { p++; return { k: 'bool', v: t.v === yes } }
      if (/^(true|false)$/i.test(t.v)) throw new LangError('boolCase', t.line, { want: /^t/i.test(t.v) ? yes : no, found: t.v })
      if (LATER.has(t.v) || (is('(', 1) && !known.has(t.v))) throw new LangError('notYet', t.line, { found: t.v })
      p++
      return { k: 'var', n: t.v, line: t.line }
    }
    const line = (t.nl || t.t === 'nl' || t.t === 'end') && p > 0 ? toks[p - 1].line : t.line
    throw new LangError('unexpected', line, { found: show(t) || '…' })
  }
  const product = binary(primary, { '*': '*', '/': '/', '%': '%' })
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
    return { k: 'let', n, e, mut, line, t }
  }
  const typeName = (): Type => {
    take('&')
    const t = peek()
    const type = TYPES[t.v]
    if (!type) throw new LangError('unexpected', t.line, { found: show(t) || '…' })
    p++
    return type
  }

  const simple = (): Stmt => {
    const t = peek()
    const line = t.line
    const out = printStatement()
    if (out) return out
    if (t.t !== 'id') throw new LangError('unexpected', line, { found: show(t) || '…' })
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
      if (peek().t === 'id' && peek(1).t === 'id') {
        const auto = take('auto') || take('var')
        const type = auto ? undefined : typeName()
        if (take('const')) constant = true
        const n = name()
        expect('=')
        return declare(n, expr(), !constant, line, type)
      }
    }

    const n = name()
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
    const parens = lang === 'javascript' || lang === 'java' || lang === 'cpp'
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

  const statement = (): Stmt => {
    if (peek().t === 'indent') throw new LangError('indent', peek().line)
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
  while (peek().t !== 'end') {
    if (!python && take(';')) continue
    program.push(statement())
  }
  return program
}
