import { useState, type CSSProperties } from 'react'
import { CASES, type Case } from '../content/cases.ts'
import { GLOSSARY } from '../content/glossary.ts'
import { moreFor, official } from '../content/library.ts'
import { findSection, LEVELS, type Book, type Kind } from '../content/route.ts'
import { ACCENT } from './Diagram.tsx'
import { Icon } from './icons.tsx'
import { PageHead } from './Practice.tsx'
import { KINDS, S } from './strings.ts'
import { useText } from './useText.ts'

const TONGUE = { es: 'español', zh: '中文' }
/** One resource: what it is, in which language, and whether it is free. */
export function Resource({ book }: { book: Book }) {
  const { t } = useText()
  const facts = [book.kind && t(KINDS[book.kind]), book.lang && TONGUE[book.lang], book.url ? (!book.kind || book.kind === 'book') && t(S.free) : t(S.paid), book.part && t(book.part)].filter(Boolean)
  const inside = <><span><strong>{book.title}</strong><small>{facts.join(', ')}</small></span>{book.url && <Icon name="link" size={18} />}</>
  return <li>{book.url ? <a href={book.url} target="_blank" rel="noreferrer">{inside}</a> : <div>{inside}</div>}</li>
}
/** What is in the language of the student goes first. */
export function useOrder() {
  const { locale } = useText()
  return (books: Book[]) => [...books].sort((a, b) => Number(b.lang === locale) - Number(a.lang === locale))
}

export function CaseCard({ it, section }: { it: Case; section?: string }) {
  const { t } = useText()
  return (
    <article className="case"><small>{it.year}{section ? `, ${section} ${t(findSection(section)!.section.title)}` : ''}</small><h3>{t(it.title)}</h3><p>{t(it.text)}</p><a href={it.url} target="_blank" rel="noreferrer">{t(S.source)}: {it.source}<Icon name="link" size={16} /></a></article>
  )
}

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
type Item = Book & { section: string }
const ALL: Item[] = LEVELS.flatMap((l) => l.sections).flatMap((s) => [...s.library.map((b) => ({ ...b, kind: b.kind ?? ('book' as Kind) })), ...moreFor(s.id)].map((b) => ({ ...b, section: s.id })))

function Resources({ query, level }: { query: string; level: number }) {
  const { t, locale } = useText()
  const order = useOrder()
  const [kind, setKind] = useState<Kind | null>(null)
  const [mine, setMine] = useState(false)
  const matches = (b: Book, section: string) => (!kind || b.kind === kind) && (!mine || (locale === 'en' ? !b.lang : b.lang === locale)) && plain(`${b.title} ${b.part ? t(b.part) : ''} ${section && t(findSection(section)!.section.title)}`).includes(plain(query))
  const found = ALL.filter((b) => (!level || b.section.startsWith(`${level}.`)) && matches(b, b.section))
  const docs = level ? [] : official.filter((b) => matches(b, ''))
  return (
    <>
      <div className="filters">
        {[null, ...(Object.keys(KINDS) as Kind[])].map((k) => <button key={k ?? 'all'} aria-pressed={kind === k} onClick={() => setKind(k)}>{t(k ? KINDS[k] : S.allKinds)}</button>)}
        <label className="check"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} />{t(S.onlyMine)}</label>
      </div>
      <p className="hintline" role="status">{found.length + docs.length} {t(S.found)}</p>
      {docs.length > 0 && <section className="group"><h2>{t(S.officialDocs)}</h2><ul className="shelf columns">{order(docs).map((b) => <Resource key={b.url} book={b} />)}</ul></section>}
      {LEVELS.map((l) => {
        const sections = l.sections.map((s) => ({ s, books: order(found.filter((b) => b.section === s.id)) })).filter((x) => x.books.length)
        return sections.length > 0 && <section key={l.id} className="group" style={{ '--accent': ACCENT[l.scene] } as CSSProperties}>
          <h2><span>{t(S.level)} {l.id}</span>{t(l.title)}</h2>
          {sections.map(({ s, books }) => <div key={s.id}><h3><a href={`#section-${s.id.replace('.', '-')}`}>{s.id} {t(s.title)}</a></h3><ul className="shelf columns">{books.map((b, i) => <Resource key={i} book={b} />)}</ul></div>)}
        </section>
      })}
      {!found.length && !docs.length && <p>{t(S.noneFound)}</p>}
    </>
  )
}

function Glossary({ query, level }: { query: string; level: number }) {
  const { t, locale } = useText()
  const [deck, setDeck] = useState<number[] | null>(null)
  const [open, setOpen] = useState(false)
  const words = GLOSSARY.filter((g) => (!level || g.section.startsWith(`${level}.`)) && plain(Object.values(g.name).join(' ') + t(g.meaning)).includes(plain(query)))
  const others = (['es', 'en', 'zh'] as const).filter((l) => l !== locale)
  const deal = () => { setOpen(false); setDeck(words.map((_, i) => i).sort(() => Math.random() - 0.5)) }
  const card = deck && words[deck[0]]
  return (
    <>
      <div className="row"><p className="hintline">{t(S.glossaryText)}</p>{words.length > 0 && <button className="step quiet" onClick={() => (deck ? setDeck(null) : deal())}>{t(deck ? S.listView : S.cards)}</button>}</div>
      {card ? (
        <div className="flash" key={card.name.en}>
          <div className={`flash-card ${open ? 'open' : ''}`}>
            <div><small>{card.section}</small><strong>{t(card.name)}</strong></div>
            <div aria-hidden={!open}><p>{t(card.meaning)}</p><small>{[...new Set([t(card.name), ...others.map((l) => card.name[l])])].join(' · ')}</small></div>
          </div>
          <div className="row">{!open && <button className="step" onClick={() => setOpen(true)}>{t(S.flip)}</button>}{open && <button className="step" autoFocus onClick={() => { if (deck.length > 1) { setDeck(deck.slice(1)); setOpen(false) } else deal() }}>{t(S.nextCard)}<Icon name="arrow" size={20} /></button>}<span className="hintline">{deck.length}</span></div>
        </div>
      ) : (
        <dl className="terms">{[...words].sort((a, b) => t(a.name).localeCompare(t(b.name), locale)).map((g) => <div key={g.name.en}><dt>{t(g.name)}<small>{[...new Set(others.map((l) => g.name[l]))].filter((x) => x !== t(g.name)).join(' · ')}</small></dt><dd>{t(g.meaning)} <a href={`#section-${g.section.replace('.', '-')}`}>{g.section}</a></dd></div>)}</dl>
      )}
      {!words.length && <p>{t(S.noneFound)}</p>}
    </>
  )
}

function Cases({ query, level }: { query: string; level: number }) {
  const { t } = useText()
  const found = Object.entries(CASES).filter(([id, c]) => (!level || id.startsWith(`${level}.`)) && plain(`${c.year} ${t(c.title)} ${t(c.text)}`).includes(plain(query)))
  return <><p className="hintline">{t(S.casesText)}</p><div className="cards case-list">{found.map(([id, c]) => <CaseCard key={id} it={c} section={id} />)}</div>{!found.length && <p>{t(S.noneFound)}</p>}</>
}

export function LibraryPage() {
  const { t } = useText()
  const [view, setView] = useState<'resources' | 'glossary' | 'cases'>('resources')
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState(0)
  const Shown = { resources: Resources, glossary: Glossary, cases: Cases }[view]
  return (
    <>
      <PageHead title={S.libTitle} text={S.libText} />
      <main className="groups library">
        <div className="segments">{([['resources', ALL.length + official.length], ['glossary', GLOSSARY.length], ['cases', Object.keys(CASES).length]] as const).map(([v, n]) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{t(S[v])} <small>{n}</small></button>)}</div>
        <div className="finder">
          <label className="field">{t(S.search)}<input id="library-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
          <label className="field">{t(S.level)}<select id="library-level" value={level} onChange={(e) => setLevel(Number(e.target.value))}><option value={0}>{t(S.allLevels)}</option>{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.id}. {t(l.title)}</option>)}</select></label>
        </div>
        <Shown key={view} query={query.trim()} level={level} />
      </main>
    </>
  )
}
