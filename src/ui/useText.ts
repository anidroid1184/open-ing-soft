import { useStudent } from '../game/store.ts'
import type { Text, Word } from '../content/types.ts'

export function useText() {
  const { locale, lang } = useStudent()
  const t = (text: Text | string) => (typeof text === 'string' ? text : text[locale])
  const w: Word = (es, en, zh) => ({ es, en, zh: zh ?? en })[locale]
  return { t, w, lang, locale }
}
export const fill = (text: string, data: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, k) => data[k] ?? '')
