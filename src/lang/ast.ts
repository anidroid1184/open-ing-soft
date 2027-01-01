// The small language that every lesson uses. Lessons are written once with it, printed in the
// language the student picked, and the student's own code is parsed back into the same shape.

export const LANGS = ['python', 'javascript', 'java', 'cpp', 'go', 'rust'] as const
export type Lang = (typeof LANGS)[number]

export type Scalar = 'int' | 'float' | 'str' | 'bool'
/** A list is written as the type of its items between brackets. */
export type Type = Scalar | `[${Scalar}]`
export const itemOf = (t: Type) => t.replace(/[[\]]/g, '') as Scalar
export const listOf = (t: Type) => `[${itemOf(t)}]` as Type
export const isList = (t: Type) => t[0] === '['
/** div is the division that keeps only the whole part. */
export type ArithOp = '+' | '-' | '*' | '/' | '%' | 'div'
export type CompareOp = '==' | '!=' | '<' | '<=' | '>' | '>='
export type LogicOp = 'and' | 'or'
export type Op = ArithOp | CompareOp | LogicOp

export type Expr =
  | { k: 'num'; v: number; float: boolean }
  | { k: 'str'; v: string }
  | { k: 'bool'; v: boolean }
  | { k: 'var'; n: string; line?: number }
  | { k: 'bin'; op: Op; a: Expr; b: Expr; line?: number; cast?: boolean }
  | { k: 'not'; a: Expr; line?: number }
  | { k: 'neg'; a: Expr }
  /** Text with values inside: f"...", `${...}` or the arguments of println! */
  | { k: 'cat'; parts: Expr[] }
  | { k: 'list'; items: Expr[]; t?: Scalar }
  | { k: 'idx'; a: Expr; i: Expr; line?: number }
  | { k: 'len'; a: Expr; line?: number }
  | { k: 'call'; f: string; args: Expr[]; line?: number }

export type Stmt =
  | { k: 'let'; n: string; e: Expr; mut: boolean; t?: Type; line: number }
  | { k: 'set'; n: string; e: Expr; line: number }
  | { k: 'print'; args: Expr[]; sep: string; newline: boolean; line: number }
  | { k: 'if'; c: Expr; then: Stmt[]; other: Stmt[]; line: number }
  | { k: 'while'; c: Expr; body: Stmt[]; line: number }
  /** Counts from `from` up to, but not including, `to`. */
  | { k: 'for'; n: string; from: Expr; to: Expr; body: Stmt[]; line: number }
  | { k: 'each'; n: string; list: Expr; body: Stmt[]; line: number }
  | { k: 'push'; n: string; e: Expr; line: number }
  | { k: 'pop'; n: string; line: number }
  | { k: 'put'; n: string; i: Expr; e: Expr; line: number }
  | { k: 'fn'; n: string; params: Param[]; ret?: Type; body: Stmt[]; line: number }
  | { k: 'return'; e?: Expr; line: number }
  | { k: 'do'; e: Expr; line: number }
export type Param = { n: string; t?: Type }

export type ErrorCode =
  | 'undefined' | 'redeclared' | 'constant' | 'notMutable' | 'mismatch' | 'operands' | 'unused'
  | 'condition' | 'semicolon' | 'expected' | 'unexpected' | 'indent' | 'noIndent' | 'quote'
  | 'curlyQuote' | 'openString' | 'notYet' | 'placeholders' | 'zero' | 'printName' | 'sameLine'
  | 'assignInIf' | 'boolCase' | 'needsLet' | 'endless' | 'range' | 'noReturn' | 'arguments' | 'notList' | 'deep'

export class LangError extends Error {
  code: ErrorCode
  line: number
  data: Record<string, string>
  constructor(code: ErrorCode, line: number, data: Record<string, string> = {}) {
    super(`${code} (line ${line}) ${JSON.stringify(data)}`)
    this.code = code
    this.line = line
    this.data = data
  }
}

// Short builders, so that lessons read almost like code.
export const num = (v: number): Expr => ({ k: 'num', v, float: !Number.isInteger(v) })
export const str = (v: string): Expr => ({ k: 'str', v })
export const bool = (v: boolean): Expr => ({ k: 'bool', v })
export const ref = (n: string): Expr => ({ k: 'var', n })
export const not = (a: Expr): Expr => ({ k: 'not', a })
export const bin = (a: Expr, op: Op, b: Expr): Expr => ({ k: 'bin', op, a, b })
export const let_ = (n: string, e: Expr, mut = false): Stmt => ({ k: 'let', n, e, mut, line: 0 })
export const set = (n: string, e: Expr): Stmt => ({ k: 'set', n, e, line: 0 })
export const print = (...args: Expr[]): Stmt => ({ k: 'print', args, sep: ' ', newline: true, line: 0 })
export const if_ = (c: Expr, then: Stmt[], other: Stmt[] = []): Stmt => ({ k: 'if', c, then, other, line: 0 })

export const list = (...items: Expr[]): Expr => ({ k: 'list', items })
export const nums = (...items: number[]): Expr => list(...items.map(num))
export const strs = (...items: string[]): Expr => list(...items.map(str))
export const empty = (t: Scalar): Expr => ({ k: 'list', items: [], t })
export const idx = (a: Expr, i: Expr): Expr => ({ k: 'idx', a, i })
export const len = (a: Expr): Expr => ({ k: 'len', a })
export const call = (f: string, ...args: Expr[]): Expr => ({ k: 'call', f, args })
export const while_ = (c: Expr, ...body: Stmt[]): Stmt => ({ k: 'while', c, body, line: 0 })
export const for_ = (n: string, from: Expr, to: Expr, ...body: Stmt[]): Stmt => ({ k: 'for', n, from, to, body, line: 0 })
export const each = (n: string, over: Expr, ...body: Stmt[]): Stmt => ({ k: 'each', n, list: over, body, line: 0 })
export const push = (n: string, e: Expr): Stmt => ({ k: 'push', n, e, line: 0 })
export const pop = (n: string): Stmt => ({ k: 'pop', n, line: 0 })
export const put = (n: string, i: Expr, e: Expr): Stmt => ({ k: 'put', n, i, e, line: 0 })
export const fn = (n: string, params: [string, Type][], ret: Type | undefined, ...body: Stmt[]): Stmt => ({ k: 'fn', n, params: params.map(([p, t]) => ({ n: p, t })), ret, body, line: 0 })
export const return_ = (e?: Expr): Stmt => ({ k: 'return', e, line: 0 })
export const do_ = (e: Expr): Stmt => ({ k: 'do', e, line: 0 })
