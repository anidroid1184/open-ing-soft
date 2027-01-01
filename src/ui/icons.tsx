import type { StopKind } from '../content/types.ts'

const PATHS: Record<string, string> = {
  exam: 'M13 2 4 14h6l-1 8 9-12h-6z',
  lesson: 'M4 5q5-2 8 1 3-3 8-1v13q-5-2-8 1-3-3-8-1zM12 6v13',
  lab: 'M9 3h6M10 3v6l-5 9q-1 3 2 3h10q3 0 2-3l-5-9V3M7.5 15h9',
  desk: 'M4 20 14 4l6 16M8 14h9M4 20h16',
  boss: 'M9 4h6v3H9zM15 5.500h3V21H6V5.500h3M9.500 13.500l2 2 3.500-4',
  library: 'M5 4h4v16H5zM9 7h4v13H9zM14 6l4-1 3 14-4 1z',
  check: 'm5 13 5 5 9-11',
  close: 'M6 6l12 12M18 6 6 18',
  back: 'M15 5l-7 7 7 7',
  flame: 'M12 3q6 5 6 11a6 6 0 0 1-12 0q0-3 2-5 1 2 2 2 1-4 2-8z',
  star: 'm12 3 2.7 6 6.3.600-4.8 4.3 1.4 6.3L12 17l-5.6 3.2 1.4-6.3L3 9.6 9.3 9z',
  heart: 'M12 20Q3 13 4 8q2-5 8 0 6-5 8 0 1 5-8 12z',
  build: 'M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6',
  user: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M4.500 20q1-5.500 7.500-5.500t7.500 5.500',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  dot: 'M12 11.900v.200',
  link: 'M9 15 19 5M12 5h7v7M17 14v5H5V7h5',
}
export function Icon({ name, size = 24, solid }: { name: StopKind | keyof typeof PATHS; size?: number; solid?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={solid ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
