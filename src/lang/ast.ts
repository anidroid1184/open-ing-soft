// The small language that every lesson uses. Lessons are written once with it, printed in the
// language the student picked, and the student's own code is parsed back into the same shape.

export const LANGS = ['python', 'javascript', 'java', 'cpp', 'go', 'rust'] as const
export type Lang = (typeof LANGS)[number]

export type Type = 'int' | 'float' | 'str' | 'bool'
export type ArithOp = '+' | '-' | '*' | '/' | '%'
export type CompareOp = '==' | '!=' | '<' | '<=' | '>' | '>='
export type LogicOp = 'and' | 'or'
export type Op = ArithOp | CompareOp | LogicOp

export type Expr =
  | { k: 'num'; v: number; float: boolean }
  | { k: 'str'; v: string }
  | { k: 'bool'; v: boolean }
  | { k: 'var'; n: string; line?: number }
  | { k: 'bin'; op: Op; a: Expr; b: Expr; line?: number }
  | { k: 'not'; a: Expr; line?: number }
  | { k: 'neg'; a: Expr }
  /** Text with values inside: f"...", `${...}` or the arguments of println! */
  | { k: 'cat'; parts: Expr[] }

export type Stmt =
  | { k: 'let'; n: string; e: Expr; mut: boolean; t?: Type; line: number }
  | { k: 'set'; n: string; e: Expr; line: number }
  | { k: 'print'; args: Expr[]; sep: string; newline: boolean; line: number }
  | { k: 'if'; c: Expr; then: Stmt[]; other: Stmt[]; line: number }

export type ErrorCode =
  | 'undefined' | 'redeclared' | 'constant' | 'notMutable' | 'mismatch' | 'operands' | 'unused'
  | 'condition' | 'semicolon' | 'expected' | 'unexpected' | 'indent' | 'noIndent' | 'quote'
  | 'curlyQuote' | 'openString' | 'notYet' | 'placeholders' | 'zero' | 'printName' | 'sameLine'
  | 'assignInIf' | 'boolCase' | 'needsLet'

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
