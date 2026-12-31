import type { StopKind } from '../content/types.ts'

const PATHS: Record<string, string> = {
  exam: 'M13 2 4 14h6l-1 8 9-12h-6z',
  lesson: 'M4 5q5-2 8 1 3-3 8-1v13q-5-2-8 1-3-3-8-1zM12 6v13',
  lab: 'M9 3h6M10 3v6l-5 9q-1 3 2 3h10q3 0 2-3l-5-9V3M7.5 15h9',
  desk: 'M4 20 14 4l6 16M8 14h9M4 20h16',
  boss: 'M8 9q4-4 8 0v6q0 5-4 5t-4-5zM8 11H4M8 15l-4 2M16 11h4M16 15l4 2M9 7 7 4M15 7l2-3M12 9v11',
  library: 'M5 4h4v16H5zM9 7h4v13H9zM14 6l4-1 3 14-4 1z',
  check: 'm5 13 5 5 9-11',
  close: 'M6 6l12 12M18 6 6 18',
  back: 'M15 5l-7 7 7 7',
  flame: 'M12 3q6 5 6 11a6 6 0 0 1-12 0q0-3 2-5 1 2 2 2 1-4 2-8z',
  star: 'm12 3 2.7 6 6.3.600-4.8 4.3 1.4 6.3L12 17l-5.6 3.2 1.4-6.3L3 9.6 9.3 9z',
  heart: 'M12 20Q3 13 4 8q2-5 8 0 6-5 8 0 1 5-8 12z',
  build: 'M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6',
  link: 'M9 15 19 5M12 5h7v7M17 14v5H5V7h5',
}
export function Icon({ name, size = 24, solid }: { name: StopKind | keyof typeof PATHS; size?: number; solid?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={solid ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
