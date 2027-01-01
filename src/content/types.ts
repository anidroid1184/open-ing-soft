import type { Expr, Lang, Stmt } from '../lang/ast.ts'
import type { Inputs as Values } from '../lang/run.ts'

export const LOCALES = ['es', 'en', 'zh'] as const
export type Locale = (typeof LOCALES)[number]
/** The same text in every language of the site. */
export type Text = Record<Locale, string>
export const tx = (es: string, en: string, zh: string): Text => ({ es, en, zh })

/** Picks a word for the names and texts inside a program. Chinese keeps English names, as real code does. */
export type Word = (es: string, en: string, zh?: string) => string
export type Body = (w: Word) => Stmt[]
export type Inputs = (w: Word) => Values[]
/** A fragment to read. It is in one language, or in the one that the student picked. */
export type Snippet = { label: string; code: string } | Record<Lang, string>
export type Need = 'if' | 'loop' | 'function'

export type Step =
  | { kind: 'watch'; title: Text; text: Text; body: Body; notes?: Record<Lang, Text> }
  | { kind: 'predict'; ask?: Text; body: Body; wrong: (string | Text)[]; why?: Text }
  | { kind: 'choose'; ask: Text; right: Text; wrong: Text[]; why?: Text; body?: Body; snippet?: Snippet }
  | { kind: 'fill'; ask: Text; body: (w: Word, hole: Expr) => Stmt[]; right: (w: Word) => Expr; wrong: (w: Word) => Expr[]; why?: Text }
  | { kind: 'order'; ask: Text; body: Body }
  | { kind: 'sort'; ask: Text; buckets: Text[]; items: [Text, number][]; why?: Text }
  | { kind: 'code'; ask: Text; start: Body; solution: Body; hint: Text; inputs?: Inputs; needs?: Need[] }
  /** An explanation to read. */
  | { kind: 'read'; title: Text; text: Text; snippet?: Snippet; points?: Text[] }
  /** Steps of a process, to put in order. */
  | { kind: 'sequence'; ask: Text; items: Text[]; why?: Text }
  /** A short answer to type. Any of `accept` is right; spaces and capitals do not matter unless `exact`. */
  | { kind: 'type'; ask: Text; accept: string[]; snippet?: Snippet; prompt?: string; why?: Text; exact?: boolean }
  /** A page that is built and checked in a sealed frame. Each check is an expression that must be true. */
  | { kind: 'web'; ask: Text; start: string; solution: string; checks: [Text, string][]; hint: Text }
  /** A query against a real database. */
  | { kind: 'sql'; ask: Text; setup: string; tables: Text; start: string; solution: string; hint: Text }

export type StopKind = 'exam' | 'lesson' | 'lab' | 'desk' | 'boss' | 'library'
export type Stop = { id: string; kind: Exclude<StopKind, 'exam' | 'library'>; title: Text; steps: Step[] }

/** A question of the exam that is different every time. */
export type Generator = { lesson: number; make: (random: (min: number, max: number) => number) => Step }
export type SectionContent = { stops: Stop[]; exam: Generator[]; examCode: Extract<Step, { kind: 'code' }>[] }
