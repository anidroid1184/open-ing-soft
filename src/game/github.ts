// Reads, from the public API of GitHub, how the last evaluation of a project ended. Nothing is sent and no key is needed.
import { COURSE } from '../content/projects.ts'

export type Graded = { ok: string[]; no: Record<string, string>; run: string }
export type Trouble = 'address' | 'missing' | 'never' | 'running' | 'other' | 'copied' | 'broken' | 'busy' | 'offline'
export class GradeError extends Error { trouble: Trouble; run?: string; constructor(trouble: Trouble, run?: string) { super(trouble); this.trouble = trouble; this.run = run } }

/** Accepts owner/name and the address of the repository, with or without what comes after. */
export function repoOf(text: string): string | null {
  const m = /^(?:https?:\/\/)?(?:www\.)?(?:github\.com\/)?([\w-]+)\/([\w.-]+?)(?:\.git)?(?:[/?#].*)?$/.exec(text.trim())
  return m && m[1].toLowerCase() !== 'github' ? `${m[1]}/${m[2]}` : null
}

async function ask(path: string) {
  let res
  try { res = await fetch(`https://api.github.com/repos/${path}`, { headers: { accept: 'application/vnd.github+json' } }) } catch { throw new GradeError('offline') }
  if (res.status === 403 || res.status === 429) throw new GradeError('busy')
  if (res.status === 404) throw new GradeError('missing')
  if (!res.ok) throw new GradeError('offline')
  return res.json()
}

export async function gradeOf(address: string, project: string): Promise<Graded> {
  const repo = repoOf(address)
  if (!repo) throw new GradeError('address')
  const [run] = (await ask(`${repo}/actions/workflows/open-ing-soft.yml/runs?per_page=1`)).workflow_runs ?? []
  if (!run) throw new GradeError('never')
  if (run.status !== 'completed') throw new GradeError('running', run.html_url)
  // The note must come from the evaluation of the course, not from a copy of it.
  if (!run.referenced_workflows?.some((w: { path: string }) => w.path.startsWith(`${COURSE}/.github/workflows/grade.yml@`))) throw new GradeError('copied', run.html_url)
  const { jobs } = await ask(`${repo}/actions/runs/${run.id}/jobs`)
  for (const job of jobs ?? []) {
    const notes: { title: string; message: string }[] = await ask(`${repo}/check-runs/${job.id}/annotations`)
    const note = notes.find((n) => n.title === 'open-ing-soft')
    if (!note) continue
    let result
    try { result = JSON.parse(note.message) } catch { continue }
    if (result.project !== project) throw new GradeError('other', run.html_url)
    return { ok: result.ok, no: result.no, run: run.html_url }
  }
  throw new GradeError('broken', run.html_url)
}
