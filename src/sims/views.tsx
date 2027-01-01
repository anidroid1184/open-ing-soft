// What each simulator looks like. The sums are in logic.ts.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { useText } from '../ui/useText.ts'
import * as L from './logic.ts'

type View = (p: { solve: () => void }) => ReactNode
const move = (x: number, y: number): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` })

/** Two parts: the drawing, and what can be changed. */
const Board = ({ children, controls }: { children: ReactNode; controls: ReactNode }) => <div className="sim-board"><div className="sim-view">{children}</div><div className="sim-controls">{controls}</div></div>
function Slider({ label, value, min, max, step = 1, show = String(value), set }: { label: string; value: number; min: number; max: number; step?: number; show?: string; set: (n: number) => void }) {
  return <label className="slider"><span>{label}<b>{show}</b></span><input type="range" aria-label={label} {...{ min, max, step, value }} onChange={(e) => set(Number(e.target.value))} /></label>
}
function Pick<T extends string>({ label, options, value, set }: { label: string; options: readonly (readonly [T, string])[]; value: T | null; set: (v: T) => void }) {
  return <div className="pick" role="group" aria-label={label}><span>{label}</span><div>{options.map(([v, name]) => <button key={v} aria-pressed={v === value} onClick={() => set(v)}>{name}</button>)}</div></div>
}
const Stats = ({ of }: { of: [string, ReactNode][] }) => <dl className="stats">{of.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
const Act = ({ children, quiet, ...rest }: { children: ReactNode; quiet?: boolean; onClick: () => void; disabled?: boolean }) => <button className={`step ${quiet ? 'quiet' : ''}`} {...rest}>{children}</button>

/** Moves through frames by itself. `at` is the frame to draw. Once it ends it stays at the end, even if the film changes. */
function useFilm(length: number, ms: number) {
  const [at, setAt] = useState(Infinity)
  const on = at < length - 1
  useEffect(() => {
    if (!on) return
    const timer = setTimeout(() => setAt(at + 1 < length - 1 ? at + 1 : Infinity), ms)
    return () => clearTimeout(timer)
  }, [at, on, ms, length])
  return { at: Math.min(at, length - 1), on, play: () => setAt(0), skip: () => setAt(Infinity) }
}

const Paths: View = ({ solve }) => {
  const { w } = useText()
  const [age, setAge] = useState(30)
  const [member, setMember] = useState(false)
  const [seen, setSeen] = useState<L.Fare[]>([])
  const fare = L.fareOf(age, member)
  const visited = seen.includes(fare) ? seen : [...seen, fare]
  const change = (a: number, m: boolean) => { setAge(a); setMember(m); const all = [...new Set([...visited, L.fareOf(a, m)])]; setSeen(all); if (all.length === 4) solve() }
  const ends: [L.Fare, string, string][] = [['free', w('Gratis', 'Free', '免费'), '0'], ['half', w('Mitad', 'Half', '半价'), '10'], ['member', w('Socio', 'Member', '会员'), '15'], ['full', w('Completa', 'Full', '全价'), '20']]
  const asks = [`age < 6`, `age >= 65`, 'member']
  const reached = ends.findIndex((e) => e[0] === fare)
  const on = (i: number) => (i <= reached ? 'on' : '')
  return (
    <Board controls={<>
      <Slider label={w('Edad', 'Age', '年龄')} value={age} min={0} max={90} set={(a) => change(a, member)} />
      <Pick label={w('¿Es socio?', 'Member?', '会员？')} options={[['yes', w('Sí', 'Yes', '是')], ['no', w('No', 'No', '否')]]} value={member ? 'yes' : 'no'} set={(v) => change(age, v === 'yes')} />
      <Stats of={[[w('Precio', 'Price', '价格'), ends[reached][2]], [w('Finales vistos', 'Endings seen', '已见结局'), `${visited.length} / 4`]]} />
    </>}>
      <svg viewBox="0 0 440 330" className="sim-svg">
        <path d="M110 14V40" className="link on" />
        {asks.map((_, i) => <g key={i}><path d={`M170 ${62 + i * 80}H290`} className={`link ${reached === i ? 'on' : ''}`} /><path d={`M110 ${86 + i * 80}V${120 + i * 80}`} className={`link ${reached > i ? 'on' : ''}`} /><text x="225" y={54 + i * 80} className="tiny">true</text><text x="134" y={108 + i * 80} className="tiny">false</text></g>)}
        {asks.map((a, i) => <g key={a} className={`ask ${on(i)}`}><path d={`M110 ${38 + i * 80}L172 ${62 + i * 80}L110 ${86 + i * 80}L48 ${62 + i * 80}Z`} /><text x="110" y={66 + i * 80}>{a}</text></g>)}
        {ends.map(([id, name], i) => <g key={id} className={`node ${id === fare ? 'on' : visited.includes(id) ? 'seen' : ''}`}><rect x={i < 3 ? 290 : 50} y={i < 3 ? 42 + i * 80 : 280} width="120" height="40" rx="4" /><text x={i < 3 ? 350 : 110} y={i < 3 ? 67 + i * 80 : 305}>{name}</text></g>)}
        <circle r="7" className="token" style={move(reached < 3 ? 290 : 110, reached < 3 ? 62 + reached * 80 : 280)} />
      </svg>
    </Board>
  )
}

const Git: View = ({ solve }) => {
  const { w } = useText()
  const [repo, setRepo] = useState(L.newRepo)
  const full = repo.commits.length >= 9
  const other = repo.head === 'main' ? 'feature' : 'main'
  const act = (next: L.Repo) => { setRepo(next); if (next.commits.some((c) => c.parents.length === 2)) solve() }
  const at = (id: string) => { const i = repo.commits.findIndex((c) => c.id === id); return { x: 40 + i * 46, y: repo.commits[i].lane ? 80 : 170 } }
  return (
    <Board controls={<>
      <div className="row">
        <Act onClick={() => act(L.commit(repo))} disabled={full}>git commit</Act>
        {repo.branches.feature ? <><Act quiet onClick={() => act(L.checkout(repo, other))}>git switch {other}</Act><Act quiet onClick={() => act(L.merge(repo))} disabled={full}>git merge {other}</Act></> : <Act quiet onClick={() => act(L.branch(repo))}>git switch -c feature</Act>}
      </div>
      <p className="hintline" aria-live="polite">{repo.note === 'ahead' ? w('Avance rápido: esta rama no tenía cambios propios, así que solo se movió la etiqueta.', 'Fast forward: this branch had no changes of its own, so only the label moved.', '快进：当前分支没有自己的改动，只移动了标签。') : repo.note === 'nothing' ? w('Ya está todo unido: no hay nada nuevo en la otra rama.', 'Already up to date: there is nothing new in the other branch.', '已是最新：另一个分支没有新内容。') : `${w('Estás en', 'You are on', '当前分支')} ${repo.head}`}</p>
      <button className="plain" onClick={() => setRepo(L.newRepo())}>{w('Empezar de nuevo', 'Start again', '重新开始')}</button>
    </>}>
      <svg viewBox="0 0 440 240" className="sim-svg">
        {repo.commits.flatMap((c) => c.parents.map((p) => { const [a, b] = [at(p), at(c.id)]; return <path key={c.id + p} d={`M${a.x} ${a.y}C${a.x + 26} ${a.y} ${b.x - 26} ${b.y} ${b.x} ${b.y}`} className="link on draw" pathLength={1} /> }))}
        {repo.commits.map((c) => <g key={c.id} className={`node appear ${c.parents.length === 2 ? 'on' : ''}`}><circle cx={at(c.id).x} cy={at(c.id).y} r="15" /><text x={at(c.id).x} y={at(c.id).y + 5}>{c.id}</text></g>)}
        {Object.entries(repo.branches).map(([name, id]) => { const p = at(id); const up = name === 'feature'; return <g key={name} className={`tag ${name === repo.head ? 'on' : ''}`} style={move(Math.min(398, p.x), up ? 34 : 214)}><rect x="-36" y="-14" width="72" height="26" rx="4" /><text y="4">{name}</text></g> })}
      </svg>
    </Board>
  )
}

const TREE_NUMBERS = [10, 20, 30, 40, 50, 60, 70]
const Tree: View = ({ solve }) => {
  const { w } = useText()
  const [order, setOrder] = useState<number[]>([])
  const [find, setFind] = useState<number | null>(null)
  const tree = order.reduce<L.Tree | undefined>((t, v) => L.insert(t, v), undefined)
  const path = find === null ? [] : L.pathTo(tree, find)
  const tap = (v: number) => {
    setFind(v)
    if (order.includes(v)) return
    const next = [...order, v]
    setOrder(next)
    if (next.length === 7 && L.height(next.reduce<L.Tree | undefined>((t, n) => L.insert(t, n), undefined)) === 3) solve()
  }
  const draw = (t: L.Tree, depth: number): ReactNode => {
    const at = (n: L.Tree, d: number) => ({ x: 40 + TREE_NUMBERS.indexOf(n.v) * 60, y: 28 + d * 42 })
    const me = at(t, depth)
    return <g key={t.v}>{[t.l, t.r].map((kid) => kid && <g key={kid.v}><path d={`M${me.x} ${me.y}L${at(kid, depth + 1).x} ${at(kid, depth + 1).y}`} className={`link draw ${path.includes(kid.v) ? 'on' : ''}`} pathLength={1} />{draw(kid, depth + 1)}</g>)}<g className={`node appear ${path.includes(t.v) ? 'on' : ''}`}><circle cx={me.x} cy={me.y} r="16" /><text x={me.x} y={me.y + 5}>{t.v}</text></g></g>
  }
  return (
    <Board controls={<>
      <div className="pick"><span>{w('Inserta o busca', 'Insert or find', '插入或查找')}</span><div className="wrap">{TREE_NUMBERS.map((v) => <button key={v} aria-pressed={order.includes(v)} onClick={() => tap(v)}>{v}</button>)}</div></div>
      <Stats of={[[w('Altura', 'Height', '高度'), L.height(tree)], [w('Comparaciones para llegar', 'Comparisons to get there', '到达所需比较'), path.length]]} />
      <button className="plain" onClick={() => { setOrder([]); setFind(null) }}>{w('Vaciar el árbol', 'Empty the tree', '清空')}</button>
    </>}>
      <svg viewBox={`0 0 440 ${16 + 42 * Math.max(4, L.height(tree))}`} className="sim-svg">{tree ? draw(tree, 0) : <text x="220" y="95" className="empty">{w('Elige el primer número', 'Pick the first number', '选择第一个数字')}</text>}</svg>
    </Board>
  )
}

const Sort: View = ({ solve }) => {
  const { w } = useText()
  const [name, setName] = useState<L.SortName>('bubble')
  const [shape, setShape] = useState<keyof typeof L.SHAPES>('random')
  const [log, setLog] = useState<Record<string, number>>({})
  const frames = L.sortFrames(name, L.SHAPES[shape])
  const film = useFilm(frames.length + 1, 110)
  const frame = frames[film.on ? Math.min(film.at, frames.length - 1) : Object.hasOwn(log, name + shape) ? frames.length - 1 : 0]
  const names = [['bubble', w('Burbuja', 'Bubble', '冒泡')], ['insertion', w('Inserción', 'Insertion', '插入')], ['merge', w('Mezcla', 'Merge', '归并')]] as const
  const all = names.every(([n]) => `${n}almost` in log)
  const sorted = [...frame.list].sort((a, b) => a - b).join() === frame.list.join()
  return (
    <Board controls={<>
      <Pick label={w('Algoritmo', 'Algorithm', '算法')} options={names} value={name} set={(n) => { film.skip(); setName(n) }} />
      <Pick label={w('Lista', 'List', '列表')} options={[['random', w('Al azar', 'Random', '随机')], ['almost', w('Casi ordenada', 'Almost sorted', '几乎有序')], ['reversed', w('Al revés', 'Reversed', '逆序')]]} value={shape} set={(s) => { film.skip(); setShape(s) }} />
      <div className="row"><Act onClick={() => { setLog({ ...log, [name + shape]: frames[frames.length - 1].compared }); film.play() }}>{w('Ordenar', 'Sort', '排序')}</Act></div>
      <Stats of={[[w('Comparaciones', 'Comparisons', '比较'), frame.compared], [w('Movimientos', 'Moves', '移动'), frame.moved]]} />
      {all && !film.on && <Pick label={w('Casi ordenada: ¿cuál comparó menos?', 'Almost sorted: which compared least?', '几乎有序：谁比较最少？')} options={names} value={null} set={(n) => { if (n === 'insertion') solve() }} />}
    </>}>
      <div className="bars">{[...frame.list.entries()].sort((a, b) => a[1] - b[1]).map(([i, v]) => <i key={v} className={film.on && frame.at.includes(i) ? 'hot' : sorted ? 'set' : ''} style={{ height: `${v * 8}%`, left: `${(i * 100) / 12}%` }}><span>{v}</span></i>)}</div>
      <table className="tally-table"><tbody>{names.map(([n, label]) => <tr key={n}><th>{label}</th>{Object.keys(L.SHAPES).map((s) => <td key={s}>{log[n + s] && !(film.on && n + s === name + shape) ? log[n + s] : '·'}</td>)}</tr>)}</tbody></table>
    </Board>
  )
}

const FLEX_GOALS = [{ direction: 'row', justify: 'center', align: 'center' }, { direction: 'row', justify: 'space-between', align: 'flex-end' }, { direction: 'column', justify: 'space-around', align: 'flex-end' }]
const Flex: View = ({ solve }) => {
  const { w } = useText()
  const [css, setCss] = useState({ direction: 'row', justify: 'flex-start', align: 'flex-start' })
  const [round, setRound] = useState(0)
  const goal = FLEX_GOALS[Math.min(round, 2)]
  const same = Object.entries(goal).every(([k, v]) => css[k as keyof typeof css] === v)
  const set = (k: keyof typeof css) => (v: string) => { const next = { ...css, [k]: v }; setCss(next); if (round === 2 && Object.entries(goal).every(([g, x]) => next[g as keyof typeof css] === x)) solve() }
  const names = (list: string[]) => list.map((x) => [x, x] as const)
  const box = (c: typeof css) => ({ flexDirection: c.direction, justifyContent: c.justify, alignItems: c.align }) as CSSProperties
  return (
    <Board controls={<>
      <Pick label="flex-direction" options={names(['row', 'column'])} value={css.direction} set={set('direction')} />
      <Pick label="justify-content" options={names(['flex-start', 'center', 'flex-end', 'space-between', 'space-around'])} value={css.justify} set={set('justify')} />
      <Pick label="align-items" options={names(['flex-start', 'center', 'flex-end'])} value={css.align} set={set('align')} />
      <Stats of={[[w('Diseño', 'Design', '设计'), `${round + 1} / 3`]]} />
      {same && round < 2 && <Act onClick={() => setRound(round + 1)}>{w('Siguiente diseño', 'Next design', '下一个设计')}</Act>}
    </>}>
      <div className={`flex-stage ${same ? 'same' : ''}`}>
        <div className="ghosts" style={box(goal)}>{[1, 2, 3].map((n) => <i key={n} />)}</div>
        <div className="blocks" style={box(css)}>{[1, 2, 3].map((n) => <i key={n}>{n}</i>)}</div>
      </div>
    </Board>
  )
}

const Events: View = ({ solve }) => {
  const { w } = useText()
  const [n, setN] = useState(0)
  const [mine, setMine] = useState<string[]>([])
  const frames = L.loopFrames(L.PROGRAMS[n].tasks)
  const film = useFilm(frames.length, 1100)
  const [shown, setShown] = useState(false)
  const frame = shown ? frames[film.at] : undefined
  const out = frames[frames.length - 1].out
  const ended = shown && !film.on
  const ok = ended && mine.join() === out.join()
  useEffect(() => { if (ok && n === 2) solve() }, [ok, n, solve])
  const turn = { script: w('El programa', 'The program', '主程序'), micro: w('Una promesa', 'A promise', 'Promise'), task: w('Un temporizador', 'A timer', '定时器'), end: w('Terminó', 'Finished', '结束') }
  const again = (next: number) => { setN(next); setMine([]); setShown(false); film.skip() }
  return (
    <Board controls={<>
      <div className="pick"><span>{w('¿En qué orden se verán?', 'In what order will they show?', '输出顺序是？')}</span><div className="wrap">{[...out].sort().map((x) => <button key={x} disabled={shown || mine.includes(x)} onClick={() => setMine([...mine, x])}>{x}</button>)}</div></div>
      <p className="prediction">{out.map((x, i) => <b key={i} className={ended ? (mine[i] === x ? 'yes' : 'no') : ''}>{mine[i] ?? '·'}</b>)}</p>
      <div className="row">
        {!shown && <Act disabled={mine.length < out.length} onClick={() => { setShown(true); film.play() }}>{w('Ejecutar', 'Run', '运行')}</Act>}
        {!shown && mine.length > 0 && <button className="plain" onClick={() => setMine([])}>{w('Borrar', 'Clear', '清除')}</button>}
        {ended && (ok && n < 2 ? <Act onClick={() => again(n + 1)}>{w('Siguiente programa', 'Next program', '下一个程序')}</Act> : !ok && <Act quiet onClick={() => again(n)}>{w('Intentar otra vez', 'Try again', '再试一次')}</Act>)}
      </div>
      <Stats of={[[w('Programa', 'Program', '程序'), `${n + 1} / 3`]]} />
    </>}>
      <pre className="code sim-code">{L.PROGRAMS[n].code}</pre>
      <div className="lanes">
        <div className="lane"><small>{w('Ahora', 'Now', '正在执行')}</small><p key={film.at} className={shown ? 'pulse' : ''}>{frame ? <><b>{turn[frame.turn]}</b> <code>{frame.doing}</code></> : '·'}</p></div>
        <div className="lane"><small>{w('Promesas en espera', 'Promises waiting', '等待的 Promise')}</small><p>{[...Array(frame?.micro ?? 0)].map((_, i) => <i key={i} className="appear" />)}</p></div>
        <div className="lane"><small>{w('Temporizadores en espera', 'Timers waiting', '等待的定时器')}</small><p>{[...Array(frame?.tasks ?? 0)].map((_, i) => <i key={i} className="appear" />)}</p></div>
        <div className="lane dark"><small>{w('Consola', 'Console', '控制台')}</small><p>{frame?.out.map((x) => <code key={x} className="appear">{x}</code>)}</p></div>
      </div>
    </Board>
  )
}

const Gates: View = ({ solve }) => {
  const { w } = useText()
  const [[a, b], setInput] = useState([1, 0])
  const [sum, setSum] = useState<L.Gate>('OR')
  const [carry, setCarry] = useState<L.Gate>('OR')
  const names = (Object.keys(L.GATES) as L.Gate[]).map((g) => [g, g] as const)
  const pick = (s: L.Gate, c: L.Gate) => { setSum(s); setCarry(c); if (L.addsRight(s, c)) solve() }
  const [s, c] = [L.GATES[sum](a, b), L.GATES[carry](a, b)]
  const flip = (i: number) => setInput(i ? [a, 1 - b] : [1 - a, b])
  const wire = (on: number) => `link ${on ? 'on' : ''}`
  return (
    <Board controls={<>
      <Pick label={w('Compuerta de la cifra', 'Gate of the digit', '本位的门')} options={names} value={sum} set={(g) => pick(g, carry)} />
      <Pick label={w('Compuerta de lo que se lleva', 'Gate of the carry', '进位的门')} options={names} value={carry} set={(g) => pick(sum, g)} />
      <table className="truth"><thead><tr><th>A + B</th><th>{w('Debe dar', 'Should give', '应为')}</th><th>{w('Da', 'Gives', '实际')}</th></tr></thead><tbody>{L.ROWS.map(([x, y]) => { const got = L.GATES[sum](x, y) + 2 * L.GATES[carry](x, y); return <tr key={`${x}${y}`} className={x === a && y === b ? 'now' : ''} onClick={() => setInput([x, y])}><td>{x} + {y}</td><td>{x + y}</td><td className={got === x + y ? 'yes' : 'no'}>{got}</td></tr> })}</tbody></table>
    </>}>
      <svg viewBox="0 0 440 240" className="sim-svg">
        <path d="M70 70H200" className={wire(a)} /><path d="M120 70V160H200" className={wire(a)} /><path d="M70 170H150V94H200" className={wire(b)} /><path d="M70 184H200" className={wire(b)} /><path d="M290 82H360" className={wire(s)} /><path d="M290 172H360" className={wire(c)} />
        {[a, b].map((v, i) => <g key={i} role="button" tabIndex={0} aria-label={`${'AB'[i]} = ${v}`} className={`node press ${v ? 'on' : ''}`} onClick={() => flip(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i) } }}><rect x="20" y={i ? 154 : 48} width="52" height="44" rx="4" /><text x="46" y={i ? 181 : 75}>{'AB'[i]}={v}</text></g>)}
        {([[sum, 58], [carry, 148]] as const).map(([g, y], i) => <g key={i} className="gate"><path d={`M200 ${y}H250A40 24 0 0 1 250 ${y + 48}H200Z`} /><text x="240" y={y + 29}>{g}</text></g>)}
        {[s, c].map((v, i) => <g key={i} className={`lamp ${v ? 'on' : ''}`}><circle cx="380" cy={i ? 172 : 82} r="20" /><text x="380" y={(i ? 172 : 82) + 5}>{v}</text></g>)}
        <text x="380" y="46" className="tiny">{w('cifra', 'digit', '本位')}</text><text x="380" y="218" className="tiny">{w('se lleva', 'carry', '进位')}</text>
      </svg>
      <p className="hintline">{w('Toca A o B para cambiar su valor.', 'Tap A or B to change its value.', '点击 A 或 B 改变其值。')}</p>
    </Board>
  )
}

const TONES = ['#2457d6', '#a4511c', '#0b7285', '#8a3f86']
const Cpu: View = ({ solve }) => {
  const { w } = useText()
  const [policy, setPolicy] = useState<L.Policy>('fifo')
  const [slice, setSlice] = useState(4)
  const plan = L.schedule(L.JOBS, policy, slice)
  const film = useFilm(plan.line.length + 1, 170)
  const time = film.at
  const change = (p: L.Policy, s: number) => { setPolicy(p); setSlice(s); film.play(); if (L.schedule(L.JOBS, p, s).response <= 1.5) solve() }
  const one = (n: number) => n.toFixed(2).replace(/0$/, '')
  return (
    <Board controls={<>
      <Pick label={w('Regla', 'Rule', '规则')} options={[['fifo', w('Por llegada', 'First come', '先来先服务')], ['shortest', w('El más corto', 'Shortest', '最短优先')], ['turns', w('Por turnos', 'Turns', '轮转')]]} value={policy} set={(p) => change(p, slice)} />
      {policy === 'turns' && <Slider label={w('Duración del turno', 'Length of a turn', '时间片')} value={slice} min={1} max={5} set={(s) => change(policy, s)} />}
      <Stats of={[[w('Respuesta media', 'Average response', '平均响应'), one(plan.response)], [w('Espera media', 'Average waiting', '平均等待'), one(plan.waiting)]]} />
      <button className="plain" onClick={film.play}>{w('Ver otra vez', 'Watch again', '再看一次')}</button>
    </>}>
      <div className="gantt">{L.JOBS.map((j, k) => <div key={j.name} style={{ '--tone': TONES[k] } as CSSProperties}><b>{j.name}</b><div>{plan.line.map((who, i) => <i key={i} className={`${i < time && who === j.name ? 'run' : ''} ${i < time && i >= j.at && who !== j.name && plan.line.lastIndexOf(j.name) > i ? 'wait' : ''} ${i === j.at ? 'come' : ''}`} />)}</div></div>)}</div>
      <p className="hintline">{w('Color lleno: usa el procesador. Rayas: espera. La línea marca cuándo llegó.', 'Solid: using the processor. Stripes: waiting. The line marks when it arrived.', '实色：占用处理器；条纹：等待；竖线：到达时刻。')}</p>
    </Board>
  )
}

const Tcp: View = ({ solve }) => {
  const { w } = useText()
  const [size, setSize] = useState(2)
  const [lost, setLost] = useState<number[]>([])
  const trips = L.rounds(8, size, lost)
  const film = useFilm(trips.length * 2 + 1, 750)
  const [sent, setSent] = useState(false)
  const trip = sent && film.on ? Math.floor(film.at / 2) : -1
  const there = film.at % 2 === 1
  const ready = !sent ? 0 : film.on ? (trip ? trips[trip - 1].ack : 0) : 8
  const arrived = new Set(!sent ? [] : trips.slice(0, film.on ? trip : undefined).flatMap((r) => r.sent.filter((p) => !p.lost).map((p) => p.n)))
  const won = sent && !film.on && lost.length >= 2 && trips.length <= 4
  useEffect(() => { if (won) solve() }, [won, solve])
  const reset = () => { setSent(false); film.skip() }
  return (
    <Board controls={<>
      <Slider label={w('Ventana: paquetes por viaje', 'Window: packets per trip', '窗口：每次发送的包数')} value={size} min={1} max={8} set={(n) => { setSize(n); reset() }} />
      <div className="row"><Act disabled={film.on} onClick={() => { setSent(true); film.play() }}>{w('Enviar', 'Send', '发送')}</Act></div>
      <Stats of={[[w('Perdidos', 'Lost', '丢失'), lost.length], [w('Viajes', 'Trips', '往返次数'), sent ? (film.on ? trip + 1 : trips.length) : '·'], [w('Entregados en orden', 'Delivered in order', '按序交付'), `${ready} / 8`]]} />
    </>}>
      <svg viewBox="0 0 440 330" className="sim-svg">
        <rect x="10" y="10" width="100" height="306" rx="4" className="zone" /><rect x="330" y="10" width="100" height="306" rx="4" className="zone" />
        <text x="60" y="34" className="tiny">{w('Servidor', 'Server', '服务器')}</text><text x="380" y="34" className="tiny">{w('Navegador', 'Browser', '浏览器')}</text>
        {[...Array(8)].map((_, n) => {
          const now = trip >= 0 ? trips[trip].sent.find((p) => p.n === n) : undefined
          const x = arrived.has(n) ? 380 : now && there ? (now.lost ? 220 : 380) : 60
          return <g key={n} role="button" tabIndex={0} aria-label={`${w('Paquete', 'Packet', '数据包')} ${n + 1}${lost.includes(n) ? `, ${w('se pierde', 'gets lost', '将丢失')}` : ''}`} className={`packet press ${lost.includes(n) ? 'marked' : ''} ${now?.lost && there ? 'gone' : ''} ${n < ready ? 'done' : ''}`} style={move(x, 62 + n * 32)}
            onClick={() => { if (film.on) return; reset(); setLost(lost.includes(n) ? lost.filter((l) => l !== n) : [...lost, n]) }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.dispatchEvent(new MouseEvent('click', { bubbles: true })) }}><rect x="-32" y="-13" width="64" height="26" rx="4" /><text y="5">{n + 1}{lost.includes(n) ? ' ×' : ''}</text></g>
        })}
      </svg>
    </Board>
  )
}

const Race: View = ({ solve }) => {
  const { w } = useText()
  const [lock, setLock] = useState(false)
  const [race, setRace] = useState(L.newRace)
  const [broke, setBroke] = useState(false)
  const steps = L.raceSteps(lock)
  const over = race.at.every((n) => n === steps.length)
  const names: Record<string, string> = { lock: w('tomar el candado', 'take the lock', '获取锁'), read: w('leer el contador', 'read the counter', '读取计数器'), add: w('sumar 1', 'add 1', '加 1'), write: w('guardar', 'write it back', '写回'), unlock: w('soltar el candado', 'release the lock', '释放锁') }
  const go = (t: 0 | 1) => {
    const next = L.advance(race, t, lock)
    setRace(next)
    if (!next.at.every((n) => n === steps.length)) return
    if (!lock && next.counter === 1) setBroke(true)
    // With the lock it only counts if the two threads really took turns or tried to.
    if (lock && broke) solve()
  }
  return (
    <Board controls={<>
      <Pick label={w('Candado', 'Lock', '锁')} options={[['off', w('Sin candado', 'No lock', '无锁')], ['on', w('Con candado', 'With a lock', '有锁')]]} value={lock ? 'on' : 'off'} set={(v) => { setLock(v === 'on'); setRace(L.newRace()) }} />
      <Stats of={[[w('Contador terminó en 1', 'Counter ended at 1', '计数器以 1 结束'), broke ? w('Sí', 'Yes', '是') : w('Todavía no', 'Not yet', '还没有')]]} />
      {over && <p className="hintline">{race.counter === 1 ? w('Un aumento se perdió: los dos leyeron el mismo valor.', 'One increment was lost: both read the same value.', '丢失了一次增加：两个线程读到了相同的值。') : w('Los dos aumentos se guardaron.', 'Both increments were saved.', '两次增加都保存了。')}</p>}
      <button className="plain" onClick={() => setRace(L.newRace())}>{w('Empezar de nuevo', 'Start again', '重新开始')}</button>
    </>}>
      <div className="threads">
        {([0, 1] as const).map((t) => {
          const waiting = steps[race.at[t]] === 'lock' && race.lock !== null
          return <div key={t} className="thread"><h3>{w('Hilo', 'Thread', '线程')} {t + 1}</h3>
            <ol>{steps.map((s, i) => <li key={s} className={i < race.at[t] ? 'past' : i === race.at[t] ? 'here' : ''}>{names[s]}</li>)}</ol>
            <p>{w('Tiene', 'Holds', '持有')} <b key={race.seen[t]} className="pulse">{race.at[t] > steps.indexOf('read') ? race.seen[t] : '·'}</b></p>
            <Act quiet={t === 1} disabled={race.at[t] === steps.length || waiting} onClick={() => go(t)}>{waiting ? w('Espera', 'Waits', '等待') : w('Avanzar', 'Move', '前进')}</Act></div>
        })}
        <div className={`counter ${over ? (race.counter === 2 ? 'yes' : 'no') : ''}`}><small>{w('Contador', 'Counter', '计数器')}</small><b key={race.counter} className="pulse">{race.counter}</b></div>
      </div>
    </Board>
  )
}

const MODULES: Record<string, [number, number]> = { web: [70, 30], app: [210, 30], reports: [360, 110], orders: [140, 110], payments: [60, 200], store: [250, 200], postgres: [250, 285] }
const Impact: View = ({ solve }) => {
  const { w } = useText()
  const [faces, setFaces] = useState<string[]>([])
  const [changed, setChanged] = useState<string | null>(null)
  const hit = changed ? L.touched(changed, faces) : []
  const names: Record<string, string> = { web: 'Web', app: 'App', reports: w('Reportes', 'Reports', '报表'), orders: w('Pedidos', 'Orders', '订单'), payments: w('Pagos', 'Payments', '支付'), store: w('Datos', 'Data', '数据'), postgres: 'PostgreSQL' }
  const check = (c: string | null, f: string[]) => { if (c === 'postgres' && f.length === 1 && L.touched(c, f).length === 2) solve() }
  const used = ['orders', 'payments', 'store', 'postgres']
  return (
    <Board controls={<>
      <div className="pick"><span>{w('Poner una interfaz delante de', 'Put an interface in front of', '在其前面加接口')}</span><div className="wrap">{used.map((m) => <button key={m} aria-pressed={faces.includes(m)} onClick={() => { const next = faces.includes(m) ? faces.filter((x) => x !== m) : [...faces, m]; setFaces(next); check(changed, next) }}>{names[m]}</button>)}</div></div>
      <Stats of={[[w('Cambió', 'Changed', '修改了'), changed ? names[changed] : '·'], [w('Módulos tocados', 'Modules touched', '受影响模块'), hit.length], [w('Interfaces', 'Interfaces', '接口'), faces.length]]} />
      <p className="hintline">{w('Toca un módulo del dibujo para cambiarlo.', 'Tap a module in the drawing to change it.', '点击图中的模块来修改它。')}</p>
    </>}>
      <svg viewBox="0 0 440 320" className="sim-svg">
        {Object.entries(L.USES).flatMap(([from, list]) => list.map((to) => { const [[x1, y1], [x2, y2]] = [MODULES[from], MODULES[to]]; return <path key={from + to} d={`M${x1} ${y1 + 18}L${x2} ${y2 - 18}`} className={`link ${hit.includes(from) && hit.includes(to) && !faces.includes(to) ? 'hit' : ''}`} /> }))}
        {Object.entries(MODULES).map(([m, [x, y]]) => <g key={m} role="button" tabIndex={0} className={`node press ${hit.includes(m) ? 'hit' : ''}`} style={{ transitionDelay: `${Math.max(0, hit.indexOf(m)) * 130}ms` }} onClick={() => { setChanged(m); check(m, faces) }} onKeyDown={(e) => { if (e.key === 'Enter') { setChanged(m); check(m, faces) } }}><rect x={x - 54} y={y - 18} width="108" height="36" rx="4" style={{ transitionDelay: 'inherit' }} /><text x={x} y={y + 5}>{names[m]}</text>{faces.includes(m) && <path d={`M${x - 54} ${y - 23}H${x + 54}`} className="face draw" pathLength={1} />}</g>)}
      </svg>
    </Board>
  )
}

const Balance: View = ({ solve }) => {
  const { w } = useText()
  const CAPACITY = 60
  const [count, setCount] = useState(3)
  const [dead, setDead] = useState<number[]>([])
  const [traffic, setTraffic] = useState(120)
  const alive = [...Array(count)].map((_, i) => !dead.includes(i))
  const r = L.balance(traffic, alive, CAPACITY)
  const check = (n: number, d: number[], q: number) => { const on = [...Array(n)].map((_, i) => !d.includes(i)); if (q >= 200 && on.filter((x) => !x).length === 1 && L.balance(q, on, CAPACITY).refused === 0) solve() }
  const y = (i: number) => 165 + (i - (count - 1) / 2) * 52
  const toggle = (i: number) => { const d = dead.includes(i) ? dead.filter((x) => x !== i) : [...dead, i]; setDead(d); check(count, d, traffic) }
  return (
    <Board controls={<>
      <Slider label={w('Peticiones por segundo', 'Requests per second', '每秒请求数')} value={traffic} min={20} max={300} step={20} set={(q) => { setTraffic(q); check(count, dead, q) }} />
      <Slider label={w('Servidores', 'Servers', '服务器')} value={count} min={1} max={6} set={(n) => { const d = dead.filter((i) => i < n); setCount(n); setDead(d); check(n, d, traffic) }} />
      <Stats of={[[w('Atendidas', 'Served', '已处理'), r.served], [w('Rechazadas', 'Refused', '已拒绝'), <span key="r" className={r.refused ? 'no' : 'yes'}>{r.refused}</span>]]} />
      <p className="hintline">{w(`Cada servidor atiende ${CAPACITY}. Toca uno para apagarlo.`, `Each server takes ${CAPACITY}. Tap one to turn it off.`, `每台服务器处理 ${CAPACITY} 个。点击可关机。`)}</p>
    </>}>
      <svg viewBox="0 0 440 330" className="sim-svg">
        <path d="M20 165H90" className="link on" /><path d="M20 165H90" className="signal" pathLength={100} />
        {alive.map((on, i) => <g key={i}><path d={`M150 165C210 165 210 ${y(i)} 270 ${y(i)}`} className={`link ${on ? 'on' : ''}`} />{on && <path d={`M150 165C210 165 210 ${y(i)} 270 ${y(i)}`} className="signal" pathLength={100} style={{ animationDelay: `${i * 0.35}s` }} />}</g>)}
        <g className="node on"><rect x="90" y="140" width="62" height="50" rx="4" /><text x="121" y="170">LB</text></g>
        {alive.map((on, i) => { const load = r.loads[i] / CAPACITY; return <g key={i} role="button" tabIndex={0} aria-label={`${w('Servidor', 'Server', '服务器')} ${i + 1}`} className={`server press ${on ? (load > 1 ? 'over' : '') : 'off'}`} onClick={() => toggle(i)} onKeyDown={(e) => { if (e.key === 'Enter') toggle(i) }}><rect x="270" y={y(i) - 20} width="150" height="40" rx="4" className="case" /><rect x="270" y={y(i) - 20} width="150" height="40" rx="4" className="load" style={{ transform: `scaleX(${Math.min(1, load)})`, transformOrigin: '270px 0' }} /><text x="345" y={y(i) + 5}>{on ? `${r.loads[i]} / ${CAPACITY}` : w('apagado', 'off', '关机')}</text></g> })}
      </svg>
    </Board>
  )
}

const Cache: View = ({ solve }) => {
  const { w } = useText()
  const [size, setSize] = useState(2)
  const [answer, setAnswer] = useState<number | null>(null)
  const frames = L.lru(L.REQUESTS, size)
  const film = useFilm(frames.length + 1, 420)
  const seen = frames.slice(0, film.at)
  const frame = seen[seen.length - 1]
  const best = [1, 2, 3, 4, 5].find((n) => L.hitRate(L.lru(L.REQUESTS, n)) >= 0.6)
  return (
    <Board controls={<>
      <Slider label={w('Espacios en la caché', 'Slots in the cache', '缓存容量')} value={size} min={1} max={5} set={(n) => { setSize(n); setAnswer(null); film.play() }} />
      <Stats of={[[w('Aciertos', 'Hits', '命中'), seen.filter((f) => f.hit).length], [w('Porcentaje', 'Hit rate', '命中率'), `${seen.length ? Math.round(L.hitRate(seen) * 100) : 0} %`]]} />
      <div className="row"><Act quiet onClick={film.play}>{w('Repetir las peticiones', 'Replay the requests', '重放请求')}</Act><Act disabled={film.on} onClick={() => { setAnswer(size); if (size === best) solve() }}>{w('Este es el menor', 'This is the smallest', '这是最小的')}</Act></div>
      {answer !== null && answer !== best && <p className="hintline">{L.hitRate(frames) < 0.6 ? w('No llega a 60 %.', 'It does not reach 60%.', '未达到 60%。') : w('Cumple, pero hay uno más pequeño.', 'It works, but there is a smaller one.', '满足，但还有更小的。')}</p>}
    </>}>
      <div className="requests">{L.REQUESTS.map((k, i) => <b key={i} className={i < seen.length ? (frames[i].hit ? 'yes' : 'no') : ''}>{k}</b>)}</div>
      <div className="slots-row" style={{ '--n': size } as CSSProperties}>{[...Array(size)].map((_, i) => <span key={i} />)}{frame?.kept.map((k, i) => <b key={k} className={`appear ${i === 0 && frame.hit ? 'yes' : ''}`} style={{ left: `calc(${i} * (100% + 10px) / var(--n))` }}>{k}</b>)}</div>
      <p className="hintline">{w('A la izquierda, lo último que se usó. Lo del final sale cuando falta espacio.', 'On the left, what was used last. What is at the end leaves when space runs out.', '最左是最近使用的。空间不足时，末尾的会被移除。')}{frame?.out ? ` ${w('Salió', 'Out', '移除')}: ${frame.out}.` : ''}</p>
    </Board>
  )
}

const Descent: View = ({ solve }) => {
  const { w } = useText()
  const [rate, setRate] = useState(0.5)
  const path = L.descend(-6, rate)
  const film = useFilm(path.length, 420)
  const [started, setStarted] = useState(false)
  const end = path[path.length - 1]
  const arrived = Math.abs(end - 2) < 0.05
  const px = (x: number) => 220 + (x - 2) * 24
  const py = (x: number) => 290 - Math.min(L.loss(x), 30) * 16
  const curve = [...Array(69)].map((_, i) => -6.5 + i * 0.25).map((x, i) => `${i ? 'L' : 'M'}${px(x)} ${py(x)}`).join('')
  const shown = started ? path.slice(0, film.at + 1) : [-6]
  const clamp = (x: number) => Math.max(-6.6, Math.min(10.6, x))
  return (
    <Board controls={<>
      <Slider label={w('Tasa de aprendizaje', 'Learning rate', '学习率')} value={rate} min={0.1} max={4.5} step={0.1} show={rate.toFixed(1)} set={(r) => { setRate(r); setStarted(false); film.skip() }} />
      <div className="row"><Act disabled={started && film.on} onClick={() => { setStarted(true); film.play(); if (arrived && path.length - 1 <= 6) solve() }}>{w('Entrenar', 'Train', '训练')}</Act></div>
      <Stats of={[[w('Pasos', 'Steps', '步数'), shown.length - 1], [w('Error', 'Error', '误差'), L.loss(shown[shown.length - 1]) > 99 ? '> 99' : L.loss(shown[shown.length - 1]).toFixed(2)]]} />
      {started && !film.on && <p className="hintline">{arrived ? w(`Llegó al fondo en ${path.length - 1} pasos.`, `It reached the bottom in ${path.length - 1} steps.`, `用 ${path.length - 1} 步到达谷底。`) : Math.abs(end) > 12 ? w('Cada paso la aleja más: la tasa es demasiado grande.', 'Every step takes it further away: the rate is too large.', '每一步都越走越远：学习率太大。') : w('No llegó en 30 pasos.', 'It did not arrive in 30 steps.', '30 步内没有到达。')}</p>}
    </>}>
      <svg viewBox="0 0 440 310" className="sim-svg">
        <path d={curve} className="curve" /><path d={`M${px(2)} 296V${py(2) + 8}`} className="link" />
        {shown.slice(1).map((x, i) => <path key={i} d={`M${px(clamp(shown[i]))} ${py(shown[i])}L${px(clamp(x))} ${py(x)}`} className="hop draw" pathLength={1} />)}
        {shown.slice(0, -1).map((x, i) => <circle key={i} cx={px(clamp(x))} cy={py(x)} r="4" className="past-dot" />)}
        <circle r="10" className="token" style={move(px(clamp(shown[shown.length - 1])), py(shown[shown.length - 1]))} />
      </svg>
    </Board>
  )
}

const Sample: View = ({ solve }) => {
  const { w } = useText()
  const [heat, setHeat] = useState(1)
  const [drawn, setDrawn] = useState<number[]>([])
  const [tried, setTried] = useState<string[]>([])
  const words = [[w('pan', 'bread', '面包'), 4], [w('café', 'coffee', '咖啡'), 3.2], [w('fruta', 'fruit', '水果'), 2.4], [w('sopa', 'soup', '汤'), 1.5], [w('arena', 'sand', '沙子'), 0.5]] as const
  const chances = L.softmax(words.map((x) => x[1]), heat)
  const go = () => {
    setDrawn([...Array(10)].map(() => L.draw(chances, Math.random())))
    const all = [...new Set([...tried, heat < 0.4 ? 'low' : heat > 1.5 ? 'high' : ''])]
    setTried(all)
    if (all.includes('low') && all.includes('high')) solve()
  }
  return (
    <Board controls={<>
      <Slider label={w('Temperatura', 'Temperature', '温度')} value={heat} min={0.1} max={2} step={0.1} show={heat.toFixed(1)} set={(n) => { setHeat(n); setDrawn([]) }} />
      <div className="row"><Act onClick={go}>{w('Generar 10 palabras', 'Generate 10 words', '生成 10 个词')}</Act></div>
      <Stats of={[[w('Palabras distintas', 'Different words', '不同的词'), new Set(drawn).size]]} />
      <p className="hintline">{w('Probada a menos de 0,4', 'Tried below 0.4', '已试 0.4 以下')}: {tried.includes('low') ? '✓' : '·'} {w('A más de 1,5', 'Above 1.5', '1.5 以上')}: {tried.includes('high') ? '✓' : '·'}</p>
    </>}>
      <p className="sentence">{w('En el desayuno siempre hay', 'For breakfast there is always', '早餐总是有')} <b>…</b></p>
      <ul className="chances">{words.map(([name], i) => <li key={name}><span>{name}</span><div><i style={{ width: `${chances[i] * 100}%` }} /></div><b>{Math.round(chances[i] * 100)} %</b></li>)}</ul>
      <p className="drawn">{drawn.map((d, i) => <b key={`${i}-${d}-${heat}`} className={`appear ${d === 4 ? 'no' : ''}`} style={{ animationDelay: `${i * 90}ms` }}>{words[d][0]}</b>)}</p>
    </Board>
  )
}

const DOCS: [number, number, 'ship' | 'pay' | 'account'][] = [[88, 70, 'ship'], [130, 110, 'ship'], [70, 128, 'ship'], [150, 62, 'ship'], [330, 84, 'pay'], [372, 130, 'pay'], [300, 138, 'pay'], [200, 250, 'account'], [250, 226, 'account'], [158, 232, 'account']]
const Vector: View = ({ solve }) => {
  const { w } = useText()
  const [q, setQ] = useState<L.Point>({ x: 270, y: 180 })
  const [k, setK] = useState(3)
  const svg = useRef<SVGSVGElement>(null)
  const points = DOCS.map(([x, y]) => ({ x, y }))
  const near = L.nearest(q, points, k)
  const names = { ship: w('envíos', 'shipping', '配送'), pay: w('pagos', 'payments', '支付'), account: w('cuenta', 'account', '账户') }
  const titles = [w('Cuánto tarda el pedido', 'How long an order takes', '订单多久送达'), w('Costo del envío', 'Cost of shipping', '运费'), w('Cambiar la dirección', 'Change the address', '修改地址'), w('Rastrear un paquete', 'Track a parcel', '追踪包裹'), w('Tarjetas aceptadas', 'Accepted cards', '支持的银行卡'), w('Pedir la factura', 'Ask for the invoice', '索取发票'), w('Pagar en cuotas', 'Pay in instalments', '分期付款'), w('Cambiar la clave', 'Change the password', '修改密码'), w('Cerrar la cuenta', 'Close the account', '注销账户'), w('Actualizar el correo', 'Update the email', '更新邮箱')]
  const put = (x: number, y: number) => {
    const next = { x: Math.max(12, Math.min(428, x)), y: Math.max(12, Math.min(288, y)) }
    setQ(next)
    if (L.nearest(next, points, 3).every((n) => DOCS[n.i][2] === 'ship')) solve()
  }
  const drag = (e: PointerEvent) => { if (e.type === 'pointermove' && !e.buttons) return; const box = svg.current!.getBoundingClientRect(); put(((e.clientX - box.left) / box.width) * 440, ((e.clientY - box.top) / box.height) * 300) }
  return (
    <Board controls={<>
      <Slider label={w('Resultados', 'Results', '结果数')} value={k} min={1} max={5} set={setK} />
      <ol className="found">{near.map((n) => <li key={n.i}><strong>{titles[n.i]}</strong><small>{names[DOCS[n.i][2]]}, {w('distancia', 'distance', '距离')} {Math.round(n.d)}</small></li>)}</ol>
    </>}>
      <svg ref={svg} viewBox="0 0 440 300" className="sim-svg map" tabIndex={0} role="application" aria-label={w('Mueve la pregunta con las flechas', 'Move the question with the arrow keys', '用方向键移动问题')} onPointerDown={drag} onPointerMove={drag}
        onKeyDown={(e) => { const d = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key]; if (d) { e.preventDefault(); put(q.x + d[0], q.y + d[1]) } }}>
        {near.map((n) => <path key={n.i} d={`M${q.x} ${q.y}L${points[n.i].x} ${points[n.i].y}`} className="link on" />)}
        {DOCS.map(([x, y, kind], i) => <circle key={i} cx={x} cy={y} r="9" className={`doc ${kind} ${near.some((n) => n.i === i) ? 'on' : ''}`} />)}
        <text x="110" y="34" className="tiny">{names.ship}</text><text x="340" y="52" className="tiny">{names.pay}</text><text x="204" y="284" className="tiny">{names.account}</text>
        <g style={{ transform: `translate(${q.x}px, ${q.y}px)` }} className="query"><circle r="13" /><text y="5">?</text></g>
      </svg>
    </Board>
  )
}

const Compiler: View = ({ solve }) => {
  const { w } = useText()
  const [text, setText] = useState('2 + 3 * 4')
  const tokens = L.tokensOf(text)
  const tree = tokens && L.parse(tokens)
  const change = (value: string) => {
    setText(value)
    const t = L.tokensOf(value)
    const made = t && L.parse(t)
    if (made && L.evaluate(made) === 20 && t.filter((x) => /\d/.test(x)).sort().join() === '2,3,4') solve()
  }
  let leaf = 0
  let deep = 2
  const marks: ReactNode[] = []
  const place = (t: L.Ast, depth: number): { x: number; y: number } => {
    const y = 30 + depth * 58
    deep = Math.max(deep, depth)
    if ('n' in t) { const x = 40 + leaf++ * 76; marks.push(<g key={`${x}-${y}`} className="node appear"><circle cx={x} cy={y} r="18" /><text x={x} y={y + 5}>{t.n}</text></g>); return { x, y } }
    const [a, b] = [place(t.l, depth + 1), place(t.r, depth + 1)]
    const x = (a.x + b.x) / 2
    for (const kid of [a, b]) marks.unshift(<path key={`${x}-${y}-${kid.x}`} d={`M${x} ${y}L${kid.x} ${kid.y}`} className="link on draw" pathLength={1} />)
    marks.push(<g key={`${x}-${y}-op`} className="node on appear"><circle cx={x} cy={y} r="18" /><text x={x} y={y + 5}>{t.op}</text></g>, <text key={`${x}-${y}-r`} x={x + 24} y={y - 10} className="tiny">{Math.round(L.evaluate(t) * 100) / 100}</text>)
    return { x, y }
  }
  if (tree) place(tree, 0)
  return (
    <Board controls={<>
      <label className="field">{w('Escribe una cuenta', 'Write a sum', '输入算式')}<input id="sim-expression" value={text} maxLength={22} autoComplete="off" spellCheck={false} onChange={(e) => change(e.target.value)} /></label>
      <Stats of={[[w('Resultado', 'Result', '结果'), tree ? Math.round(L.evaluate(tree) * 100) / 100 : '·']]} />
      <p className="hintline">{!tokens ? w('Solo números, paréntesis y + - * /', 'Only numbers, parentheses and + - * /', '只支持数字、括号和 + - * /') : !tree ? w('Error de sintaxis: las piezas existen, pero no forman una cuenta.', 'Syntax error: the tokens exist, but they do not make a sum.', '语法错误：记号有效，但不构成算式。') : w('El árbol se resuelve de abajo hacia arriba.', 'The tree is worked out from the bottom up.', '语法树自底向上求值。')}</p>
    </>}>
      <div className="tokens">{tokens?.map((x, i) => <b key={`${i}${x}`} className={`appear ${/\d/.test(x) ? 'number' : ''}`}>{x}</b>)}</div>
      <svg viewBox={`0 0 ${Math.max(440, leaf * 76 + 10)} ${62 + deep * 58}`} className="sim-svg">{marks}</svg>
    </Board>
  )
}

export const VIEWS: Record<string, View> = { 'sim-paths': Paths, 'sim-git': Git, 'sim-tree': Tree, 'sim-sort': Sort, 'sim-flex': Flex, 'sim-events': Events, 'sim-gates': Gates, 'sim-cpu': Cpu, 'sim-tcp': Tcp, 'sim-race': Race, 'sim-impact': Impact, 'sim-balance': Balance, 'sim-cache': Cache, 'sim-descent': Descent, 'sim-sample': Sample, 'sim-vector': Vector, 'sim-compiler': Compiler }

export default function Simulator({ id, solve }: { id: string; solve: () => void }) {
  const Shown = VIEWS[id]
  return <Shown solve={solve} />
}
