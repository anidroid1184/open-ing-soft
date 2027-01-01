// Grades a project: node projects/grade.mjs <project> [folder]. Needs Node 22, and nothing to install.
// On GitHub it also leaves the result as a note of the run, which is what the site reads.
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { CHECKS } from './checks.mjs'
import { workspace } from './tools.mjs'

const [project, folder = '.'] = process.argv.slice(2)
if (!CHECKS[project]) {
  console.error(`Usage: node projects/grade.mjs <project> [folder]\nProjects: ${Object.keys(CHECKS).join(', ')}`)
  process.exit(2)
}
const ws = workspace(resolve(folder))
process.on('exit', ws.stopAll)
const ok = [], no = {}
let broken
if (existsSync(resolve(folder, 'build.sh'))) {
  const built = await ws.run('', { script: 'build.sh', seconds: 300 }).catch((e) => ({ code: 1, err: e.message }))
  if (built.code !== 0) broken = `build.sh failed\n${built.err}`
}
for (const [id, check] of Object.entries(CHECKS[project])) {
  try {
    if (broken) throw new Error(broken)
    await check(ws)
    ok.push(id)
    console.log(`PASS ${id}`)
  } catch (e) {
    no[id] = String(e.message).slice(0, 500)
    console.log(`FAIL ${id}\n${no[id].replace(/^/gm, '     ')}`)
  }
  ws.stopAll()
}
console.log(`\n${ok.length} of ${ok.length + Object.keys(no).length}`)
if (process.env.GITHUB_ACTIONS) {
  const note = JSON.stringify({ project, ok, no }).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')
  console.log(`::notice title=open-ing-soft::${note}`)
}
process.exit(Object.keys(no).length ? 1 : 0)
