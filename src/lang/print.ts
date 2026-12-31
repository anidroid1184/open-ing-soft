import type { Expr, Lang, Op, Stmt, Type } from './ast.ts'

/** What surrounds the student's lines in a complete program. */
export const WRAPPER: Record<Lang, { before: string[]; after: string[]; indent: string }> = {
  python: { before: [], after: [], indent: '' },
  javascript: { before: [], after: [], indent: '' },
  java: {
    before: ['public class Main {', '  public static void main(String[] args) {'],
    after: ['  }', '}'],
    indent: '    ',
  },
  cpp: {
    before: ['#include <iostream>', '#include <string>', 'using namespace std;', '', 'int main() {', '  cout << boolalpha;'],
    after: ['}'],
    indent: '  ',
  },
  go: { before: ['package main', '', 'import "fmt"', '', 'func main() {'], after: ['}'], indent: '  ' },
  rust: { before: ['fn main() {'], after: ['}'], indent: '  ' },
}

const TYPE_NAME: Record<'java' | 'cpp', Record<Type, string>> = {
  java: { int: 'int', float: 'double', str: 'String', bool: 'boolean' },
  cpp: { int: 'int', float: 'double', str: 'string', bool: 'bool' },
}

const LEVEL: Record<Op, number> = {
  or: 1, and: 2, '==': 4, '!=': 4, '<': 4, '<=': 4, '>': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6,
}

export function printOp(op: Op, lang: Lang): string {
  if (op === 'and') return lang === 'python' ? 'and' : '&&'
  if (op === 'or') return lang === 'python' ? 'or' : '||'
  if (lang === 'javascript' && (op === '==' || op === '!=')) return `${op}=`
  return op
}

export function printExpr(e: Expr, lang: Lang, level = 0): string {
  switch (e.k) {
    case 'num': return String(e.v)
    case 'str': return JSON.stringify(e.v)
    case 'bool': return lang === 'python' ? (e.v ? 'True' : 'False') : String(e.v)
    case 'var': return e.n
    case 'neg': return `-${printExpr(e.a, lang, 7)}`
    case 'not': {
      if (lang !== 'python') return `!${printExpr(e.a, lang, 7)}`
      const text = `not ${printExpr(e.a, lang, 3)}`
      return level > 3 ? `(${text})` : text
    }
    case 'bin': {
      const own = LEVEL[e.op]
      const text = `${printExpr(e.a, lang, own)} ${printOp(e.op, lang)} ${printExpr(e.b, lang, own + 1)}`
      return own < level ? `(${text})` : text
    }
    case 'cat': return e.parts.map((part) => printExpr(part, lang, 5)).join(' + ')
  }
}

/** Joins neighbours in a print: fixed texts are merged with the spaces between values. */
function pieces(args: Expr[]): (string | Expr)[] {
  const out: (string | Expr)[] = []
  const text = (s: string) => {
    const last = out.length - 1
    if (typeof out[last] === 'string') out[last] += s
    else out.push(s)
  }
  args.forEach((arg, i) => {
    if (i > 0) text(' ')
    if (arg.k === 'str') text(arg.v)
    else out.push(arg)
  })
  return out
}

function printPrint(args: Expr[], lang: Lang): string {
  const list = () => args.map((a) => printExpr(a, lang)).join(', ')
  if (lang === 'python') return `print(${list()})`
  if (lang === 'javascript') return `console.log(${list()});`
  if (lang === 'go') return `fmt.Println(${list()})`
  const parts = pieces(args)
  if (lang === 'cpp') {
    const shown = parts.map((p) => (typeof p === 'string' ? JSON.stringify(p) : printExpr(p, lang, 5)))
    return `cout << ${shown.join(' << ')} << endl;`
  }
  if (lang === 'java') {
    const alone = parts.length === 1
    const shown = parts.map((p) => (typeof p === 'string' ? JSON.stringify(p) : printExpr(p, lang, alone ? 0 : 7)))
    return `System.out.println(${shown.join(' + ')});`
  }
  const format = parts.map((p) => (typeof p === 'string' ? p : '{}')).join('')
  const values = parts.filter((p): p is Expr => typeof p !== 'string').map((p) => `, ${printExpr(p, lang)}`)
  return `println!(${JSON.stringify(format)}${values.join('')});`
}

export function typeOfLiteral(e: Expr, env: Map<string, Type>): Type {
  switch (e.k) {
    case 'num': return e.float ? 'float' : 'int'
    case 'str': case 'cat': return 'str'
    case 'bool': case 'not': return 'bool'
    case 'var': return env.get(e.n) ?? 'int'
    case 'neg': return typeOfLiteral(e.a, env)
    case 'bin': {
      if (!'+-*/%'.includes(e.op)) return 'bool'
      const a = typeOfLiteral(e.a, env)
      const b = typeOfLiteral(e.b, env)
      return a === 'str' || b === 'str' ? 'str' : a === 'float' || b === 'float' ? 'float' : 'int'
    }
  }
}

/** The lines that the student sees: the body of the program, without the wrapper. */
export function printBody(body: Stmt[], lang: Lang): string[] {
  const env = new Map<string, Type>()
  const lines: string[] = []
  const end = lang === 'python' || lang === 'go' ? '' : ';'
  const tab = lang === 'python' ? '    ' : '  '

  const walk = (stmts: Stmt[], pad: string) => {
    for (const s of stmts) {
      if (s.k === 'let') {
        const type = typeOfLiteral(s.e, env)
        env.set(s.n, type)
        const value = printExpr(s.e, lang)
        lines.push(pad + {
          python: `${s.n} = ${value}`,
          javascript: `${s.mut ? 'let' : 'const'} ${s.n} = ${value};`,
          java: `${TYPE_NAME.java[type]} ${s.n} = ${value};`,
          cpp: `${TYPE_NAME.cpp[type]} ${s.n} = ${value};`,
          go: `${s.n} := ${value}`,
          rust: `let ${s.mut ? 'mut ' : ''}${s.n} = ${value};`,
        }[lang])
      } else if (s.k === 'set') {
        lines.push(`${pad}${s.n} = ${printExpr(s.e, lang)}${end}`)
      } else if (s.k === 'print') {
        lines.push(pad + printPrint(s.args, lang))
      } else {
        printIf(s, pad)
      }
    }
  }

  const printIf = (first: Extract<Stmt, { k: 'if' }>, pad: string) => {
    const open = (c: Expr) => {
      const text = printExpr(c, lang)
      return lang === 'python' || lang === 'go' || lang === 'rust' ? text : `(${text})`
    }
    const python = lang === 'python'
    let s = first
    lines.push(`${pad}if ${open(s.c)}${python ? ':' : ' {'}`)
    for (;;) {
      walk(s.then, pad + tab)
      if (s.other.length === 0) break
      const next = s.other[0]
      if (s.other.length === 1 && next.k === 'if') {
        lines.push(python ? `${pad}elif ${open(next.c)}:` : `${pad}} else if ${open(next.c)} {`)
        s = next
        continue
      }
      lines.push(python ? `${pad}else:` : `${pad}} else {`)
      walk(s.other, pad + tab)
      break
    }
    if (!python) lines.push(`${pad}}`)
  }

  walk(body, '')
  return lines
}

export function wholeProgram(body: string, lang: Lang): string {
  const { before, after, indent } = WRAPPER[lang]
  const inside = body.split('\n').map((line) => (line ? indent + line : line))
  return [...before, ...inside, ...after].join('\n') + '\n'
}
