// A real database (SQLite) inside the browser. It is large, so it is loaded only when a lesson needs it.
import type { Database } from 'sql.js'

export type Rows = { columns: string[]; rows: unknown[][]; error?: string }
let engine: Promise<new () => Database> | undefined

export async function runSql(setup: string, query: string): Promise<Rows> {
  engine ??= import('sql.js/dist/sql-asm.js').then(async (m) => (await m.default()).Database)
  const db = new (await engine)()
  try {
    db.run(setup)
    const [last] = db.exec(query).slice(-1)
    return { columns: last?.columns ?? [], rows: last?.values ?? [] }
  } catch (e) {
    return { columns: [], rows: [], error: String((e as Error).message ?? e) }
  } finally {
    db.close()
  }
}
