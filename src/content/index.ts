import { section11 } from './section-1-1.ts'
import { section12 } from './section-1-2.ts'
import type { SectionContent } from './types.ts'

/** Sections that can be played. The rest of the route shows its library while it is being written. */
export const CONTENT: Record<string, SectionContent> = { '1.1': section11, '1.2': section12 }
