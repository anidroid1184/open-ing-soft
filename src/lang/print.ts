import { isList, itemOf, listOf, type Expr, type Lang, type Op, type Scalar, type Stmt, type Type } from './ast.ts'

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

const TYPE_NAME: Record<'java' | 'cpp' | 'go' | 'rust', Record<Scalar, string>> = {
  java: { int: 'int', float: 'double', str: 'String', bool: 'boolean' },
  cpp: { int: 'int', float: 'double', str: 'string', bool: 'bool' },
  go: { int: 'int', float: 'float64', str: 'string', bool: 'bool' },
  rust: { int: 'i32', float: 'f64', str: '&str', bool: 'bool' },
}
const BOXED: Record<Scalar, string> = { int: 'Integer', float: 'Double', str: 'String', bool: 'Boolean' }
type Typed = keyof typeof TYPE_NAME
/** How each language names a type. `where` matters only for lists and texts in Rust. */
export function typeName(t: Type, lang: Typed, where: 'here' | 'param' | 'return' = 'here'): string {
  const item = TYPE_NAME[lang][itemOf(t)]
  if (!isList(t)) return lang === 'rust' && t === 'str' && where === 'return' ? "&'static str" : item
  if (lang === 'java') return `List<${BOXED[itemOf(t)]}>`
  if (lang === 'cpp') return `vector<${item}>`
  if (lang === 'go') return `[]${item}`
  return where === 'param' ? `&[${item}]` : `Vec<${item}>`
}
type Env = Map<string, Type>

const LEVEL: Record<Op, number> = {
  or: 1, and: 2, '==': 4, '!=': 4, '<': 4, '<=': 4, '>': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6, div: 6,
}

export function printOp(op: Op, lang: Lang): string {
  if (op === 'and') return lang === 'python' ? 'and' : '&&'
  if (op === 'or') return lang === 'python' ? 'or' : '||'
  if (op === 'div') return lang === 'python' ? '//' : '/'
  if (lang === 'javascript' && (op === '==' || op === '!=')) return `${op}=`
  return op
}

const NONE: Env = new Map()
export function printExpr(e: Expr, lang: Lang, level = 0, env: Env = NONE): string {
  switch (e.k) {
    case 'num': return String(e.v)
    case 'str': return JSON.stringify(e.v)
    case 'bool': return lang === 'python' ? (e.v ? 'True' : 'False') : String(e.v)
    case 'var': return e.n
    case 'neg': return `-${printExpr(e.a, lang, 7, env)}`
    case 'not': {
      if (lang !== 'python') return `!${printExpr(e.a, lang, 7, env)}`
      const text = `not ${printExpr(e.a, lang, 3, env)}`
      return level > 3 ? `(${text})` : text
    }
    case 'bin': {
      if (e.op === 'div' && lang === 'javascript') return `Math.floor(${printExpr(e.a, lang, 6, env)} / ${printExpr(e.b, lang, 7, env)})`
      if (lang === 'java' && (e.op === '==' || e.op === '!=') && typeOfLiteral(e.a, env) === 'str') return `${e.op === '!=' ? '!' : ''}${printExpr(e.a, lang, 9, env)}.equals(${printExpr(e.b, lang, 0, env)})`
      const own = LEVEL[e.op]
      const text = `${printExpr(e.a, lang, own, env)} ${printOp(e.op, lang)} ${printExpr(e.b, lang, own + 1, env)}`
      return own < level ? `(${text})` : text
    }
    case 'cat': return e.parts.map((part) => printExpr(part, lang, 5, env)).join(' + ')
    case 'list': {
      const items = e.items.map((item) => printExpr(item, lang, 0, env)).join(', ')
      if (lang === 'java') return items ? `new ArrayList<>(List.of(${items}))` : 'new ArrayList<>()'
      if (lang === 'cpp') return `{${items}}`
      if (lang === 'go') return `${typeName(listOf(typeOfLiteral(e, env)), 'go')}{${items}}`
      return lang === 'rust' ? `vec![${items}]` : `[${items}]`
    }
    case 'idx': {
      const list = printExpr(e.a, lang, 9, env)
      const i = printExpr(e.i, lang, 0, env)
      if (lang === 'java') return `${list}.get(${i})`
      if (lang === 'rust' && e.i.k !== 'num') return `${list}[${e.i.k === 'var' ? i : `(${i})`} as usize]`
      return `${list}[${i}]`
    }
    case 'len': {
      const list = printExpr(e.a, lang, 9, env)
      if (lang === 'rust') return level > 0 ? `(${list}.len() as i32)` : `${list}.len() as i32`
      return { python: `len(${list})`, javascript: `${list}.length`, java: `${list}.size()`, cpp: `(int)${list}.size()`, go: `len(${list})` }[lang]
    }
    case 'call': return `${e.f}(${e.args.map((arg) => `${lang === 'rust' && isList(typeOfLiteral(arg, env)) ? '&' : ''}${printExpr(arg, lang, 0, env)}`).join(', ')})`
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

function printPrint(args: Expr[], lang: Lang, env: Env): string {
  const list = () => args.map((a) => printExpr(a, lang, 0, env)).join(', ')
  if (lang === 'python') return `print(${list()})`
  if (lang === 'javascript') return `console.log(${list()});`
  if (lang === 'go') return `fmt.Println(${list()})`
  const parts = pieces(args)
  if (lang === 'cpp') {
    const shown = parts.map((p) => (typeof p === 'string' ? JSON.stringify(p) : printExpr(p, lang, 5, env)))
    return `cout << ${shown.join(' << ')} << endl;`
  }
  if (lang === 'java') {
    const alone = parts.length === 1
    const shown = parts.map((p) => (typeof p === 'string' ? JSON.stringify(p) : printExpr(p, lang, alone ? 0 : 7, env)))
    return `System.out.println(${shown.join(' + ')});`
  }
  const format = parts.map((p) => (typeof p === 'string' ? p : '{}')).join('')
  const values = parts.filter((p): p is Expr => typeof p !== 'string').map((p) => `, ${printExpr(p, lang, 0, env)}`)
  return `println!(${JSON.stringify(format)}${values.join('')});`
}

export function typeOfLiteral(e: Expr, env: Env): Type {
  switch (e.k) {
    case 'num': return e.float ? 'float' : 'int'
    case 'str': case 'cat': return 'str'
    case 'bool': case 'not': return 'bool'
    case 'var': return env.get(e.n) ?? 'int'
    case 'neg': return typeOfLiteral(e.a, env)
    case 'list': return listOf(e.t ?? (e.items.length ? typeOfLiteral(e.items[0], env) : 'int'))
    case 'idx': return itemOf(typeOfLiteral(e.a, env))
    case 'len': return 'int'
    case 'call': return env.get(`${e.f}()`) ?? 'int'
    case 'bin': {
      if (!['+', '-', '*', '/', '%', 'div'].includes(e.op)) return 'bool'
      const a = typeOfLiteral(e.a, env)
      const b = typeOfLiteral(e.b, env)
      return a === 'str' || b === 'str' ? 'str' : a === 'float' || b === 'float' ? 'float' : 'int'
    }
  }
}

const MAIN: Record<Lang, string> = { python: '', javascript: '', java: 'public static void main(String[] args) {', cpp: 'int main() {', go: 'func main() {', rust: 'fn main() {' }
/** Compiled languages keep the functions outside main, so main has to be seen when there are functions. */
export const MAIN_START = /^\s*(?:public static void main\(|int main\(|func main\(|fn main\()/m

/** The lines that the student sees: the body of the program, without the wrapper. */
export function printBody(body: Stmt[], lang: Lang): string[] {
  const env: Env = new Map()
  const lines: string[] = []
  const python = lang === 'python'
  const end = python || lang === 'go' ? '' : ';'
  const tab = python ? '    ' : '  '
  const bare = python || lang === 'go' || lang === 'rust'
  const ex = (e: Expr, level = 0) => printExpr(e, lang, level, env)
  const inside = (e: Expr) => (bare ? ex(e) : `(${ex(e)})`)

  const block = (head: string, stmts: Stmt[], pad: string) => {
    lines.push(`${pad}${head}${python ? ':' : ' {'}`)
    walk(stmts, pad + tab)
    if (!python) lines.push(`${pad}}`)
  }

  const walk = (stmts: Stmt[], pad: string) => {
    for (const s of stmts) {
      switch (s.k) {
        case 'let': {
          const type = typeOfLiteral(s.e, env)
          env.set(s.n, type)
          const value = ex(s.e)
          const bareList = s.e.k === 'list' && s.e.items.length === 0
          lines.push(pad + {
            python: `${s.n} = ${value}`,
            javascript: `${s.mut && !isList(type) ? 'let' : 'const'} ${s.n} = ${value};`,
            java: `${typeName(type, 'java')} ${s.n} = ${value};`,
            cpp: `${typeName(type, 'cpp')} ${s.n} = ${value};`,
            go: `${s.n} := ${value}`,
            rust: `let ${s.mut ? 'mut ' : ''}${s.n}${bareList ? `: ${typeName(type, 'rust')}` : ''} = ${value};`,
          }[lang])
          break
        }
        case 'set': lines.push(`${pad}${s.n} = ${ex(s.e)}${end}`); break
        case 'print': lines.push(pad + printPrint(s.args, lang, env)); break
        case 'if': printIf(s, pad); break
        case 'while': block(`${lang === 'go' ? 'for' : 'while'} ${inside(s.c)}`, s.body, pad); break
        case 'for': {
          env.set(s.n, 'int')
          const from = ex(s.from)
          const to = ex(s.to)
          const classic = `${s.n} = ${from}; ${s.n} < ${to}; ${s.n}++`
          block({
            python: `for ${s.n} in range(${from === '0' ? '' : `${from}, `}${to})`,
            javascript: `for (let ${classic})`, java: `for (int ${classic})`, cpp: `for (int ${classic})`,
            go: `for ${classic.replace('=', ':=')}`, rust: `for ${s.n} in ${from}..${s.to.k === 'bin' ? `(${to})` : to}`,
          }[lang], s.body, pad)
          break
        }
        case 'each': {
          const item = itemOf(typeOfLiteral(s.list, env))
          env.set(s.n, item)
          const over = ex(s.list, 9)
          block({
            python: `for ${s.n} in ${over}`, javascript: `for (const ${s.n} of ${over})`,
            java: `for (${typeName(item, 'java')} ${s.n} : ${over})`, cpp: `for (${typeName(item, 'cpp')} ${s.n} : ${over})`,
            go: `for _, ${s.n} := range ${over}`, rust: `for &${s.n} in ${over}.iter()`,
          }[lang], s.body, pad)
          break
        }
        case 'push': {
          const value = ex(s.e)
          lines.push(pad + { python: `${s.n}.append(${value})`, javascript: `${s.n}.push(${value});`, java: `${s.n}.add(${value});`, cpp: `${s.n}.push_back(${value});`, go: `${s.n} = append(${s.n}, ${value})`, rust: `${s.n}.push(${value});` }[lang])
          break
        }
        case 'pop': lines.push(pad + { python: `${s.n}.pop()`, javascript: `${s.n}.pop();`, java: `${s.n}.remove(${s.n}.size() - 1);`, cpp: `${s.n}.pop_back();`, go: `${s.n} = ${s.n}[:len(${s.n})-1]`, rust: `${s.n}.pop();` }[lang]); break
        case 'put': lines.push(pad + (lang === 'java' ? `${s.n}.set(${ex(s.i)}, ${ex(s.e)});` : `${ex({ k: 'idx', a: { k: 'var', n: s.n }, i: s.i })} = ${ex(s.e)}${end}`)); break
        case 'return': lines.push(`${pad}return${s.e ? ` ${ex(s.e)}` : ''}${end}`); break
        case 'do': lines.push(`${pad}${ex(s.e)}${end}`); break
        case 'fn': {
          s.params.forEach((p) => env.set(p.n, p.t ?? 'int'))
          const names = s.params.map((p) => p.n).join(', ')
          const typed = (l: Typed, show: (n: string, t: string) => string) => s.params.map((p) => show(p.n, typeName(p.t ?? 'int', l, 'param'))).join(', ')
          const ret = (l: Typed) => (s.ret ? typeName(s.ret, l, 'return') : 'void')
          block({
            python: `def ${s.n}(${names})`, javascript: `function ${s.n}(${names})`,
            java: `static ${ret('java')} ${s.n}(${typed('java', (n, t) => `${t} ${n}`)})`,
            cpp: `${ret('cpp')} ${s.n}(${typed('cpp', (n, t) => `${t} ${n}`)})`,
            go: `func ${s.n}(${typed('go', (n, t) => `${n} ${t}`)})${s.ret ? ` ${ret('go')}` : ''}`,
            rust: `fn ${s.n}(${typed('rust', (n, t) => `${n}: ${t}`)})${s.ret ? ` -> ${ret('rust')}` : ''}`,
          }[lang], s.body, pad)
          lines.push('')
          break
        }
      }
    }
  }

  const printIf = (first: Extract<Stmt, { k: 'if' }>, pad: string) => {
    let s = first
    lines.push(`${pad}if ${inside(s.c)}${python ? ':' : ' {'}`)
    for (;;) {
      walk(s.then, pad + tab)
      if (s.other.length === 0) break
      const next = s.other[0]
      if (s.other.length === 1 && next.k === 'if') {
        lines.push(python ? `${pad}elif ${inside(next.c)}:` : `${pad}} else if ${inside(next.c)} {`)
        s = next
        continue
      }
      lines.push(python ? `${pad}else:` : `${pad}} else {`)
      walk(s.other, pad + tab)
      break
    }
    if (!python) lines.push(`${pad}}`)
  }

  const functions = body.filter((s) => s.k === 'fn')
  functions.forEach((f) => f.k === 'fn' && f.ret && env.set(`${f.n}()`, f.ret))
  walk(functions, '')
  const rest = body.filter((s) => s.k !== 'fn')
  if (functions.length && MAIN[lang]) {
    lines.push(MAIN[lang])
    const showsBool = (list: Stmt[]): boolean => list.some((s) => (s.k === 'print' ? s.args.some((a) => typeOfLiteral(a, env) === 'bool') : s.k === 'if' ? showsBool([...s.then, ...s.other]) : 'body' in s && showsBool(s.body)))
    if (lang === 'cpp' && showsBool(rest)) lines.push(`${tab}cout << boolalpha;`)
    walk(rest, tab)
    lines.push('}')
  } else walk(rest, '')
  return lines
}

/** What goes before and after the student's lines. Lists need one more import in Java and C++. */
export function wrapperFor(body: string, lang: Lang) {
  const { before, after, indent } = WRAPPER[lang]
  const own = MAIN_START.test(body)
  const lists = /\bList<|\bList\.of|\bArrayList<|\bvector</.test(body)
  const start = own ? { python: [], javascript: [], java: ['public class Main {'], cpp: before.slice(0, 4), go: before.slice(0, 4), rust: [] }[lang] : [...before]
  if (lists && lang === 'java') start.unshift('import java.util.*;', '')
  if (lists && lang === 'cpp') start.splice(2, 0, '#include <vector>')
  return { before: start, after: own ? (lang === 'java' ? ['}'] : []) : after, indent: own ? (lang === 'java' ? '  ' : '') : indent }
}

export function wholeProgram(body: string, lang: Lang): string {
  const { before, after, indent } = wrapperFor(body, lang)
  const inside = body.split('\n').map((line) => (line ? indent + line : line))
  return [...before, ...inside, ...after].join('\n') + '\n'
}
