import type { Expr, Lang, Stmt } from '../lang/ast.ts'

export const LOCALES = ['es', 'en', 'zh'] as const
export type Locale = (typeof LOCALES)[number]
/** The same text in every language of the site. */
export type Text = Record<Locale, string>
export const tx = (es: string, en: string, zh: string): Text => ({ es, en, zh })

/** Picks a word for the names and texts inside a program. Chinese keeps English names, as real code does. */
export type Word = (es: string, en: string, zh?: string) => string
export type Body = (w: Word) => Stmt[]
export type Inputs = (w: Word) => Record<string, number | string | boolean>[]

export type Step =
  | { kind: 'watch'; title: Text; text: Text; body: Body; notes?: Record<Lang, Text> }
  | { kind: 'predict'; ask?: Text; body: Body; wrong: (string | Text)[]; why?: Text }
  | { kind: 'choose'; ask: Text; right: Text; wrong: Text[]; why?: Text; body?: Body }
  | { kind: 'fill'; ask: Text; body: (w: Word, hole: Expr) => Stmt[]; right: (w: Word) => Expr; wrong: (w: Word) => Expr[]; why?: Text }
  | { kind: 'order'; ask: Text; body: Body }
  | { kind: 'sort'; ask: Text; buckets: Text[]; items: [Text, number][]; why?: Text }
  | { kind: 'code'; ask: Text; start: Body; solution: Body; hint: Text; inputs?: Inputs; needs?: 'if'[] }

export type StopKind = 'exam' | 'lesson' | 'lab' | 'desk' | 'boss' | 'library'
export type Stop = { id: string; kind: Exclude<StopKind, 'exam' | 'library'>; title: Text; steps: Step[] }

/** A question of the exam that is different every time. */
export type Generator = { lesson: number; make: (random: (min: number, max: number) => number) => Step }
export type SectionContent = { stops: Stop[]; exam: Generator[]; examCode: Extract<Step, { kind: 'code' }>[] }
