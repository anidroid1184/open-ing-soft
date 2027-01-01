import { section11 } from './section-1-1.ts'
import { section12 } from './section-1-2.ts'
import { level1 } from './sections/level-1.ts'
import { level2 } from './sections/level-2.ts'
import { level3 } from './sections/level-3.ts'
import { level4 } from './sections/level-4.ts'
import { level5 } from './sections/level-5.ts'
import { level6 } from './sections/level-6.ts'
import { level7 } from './sections/level-7.ts'
import { level8 } from './sections/level-8.ts'
import { level9 } from './sections/level-9.ts'
import type { SectionContent } from './types.ts'

/** Every section that can be played, by its number. */
export const CONTENT: Record<string, SectionContent> = { '1.1': section11, '1.2': section12, ...level1, ...level2, ...level3, ...level4, ...level5, ...level6, ...level7, ...level8, ...level9 }
