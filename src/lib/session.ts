import type { Course, Item } from '../types'
import { indexOf, dueItems, learned } from './course'
import { norm, shuffle, wordCount } from './text'

export type Ex =
  | { kind: 'intro'; items: Item[] }
  | {
      kind: 'mc'
      item: Item
      /** what the learner sees/hears */
      prompt: 'es' | 'en' | 'audio'
      /** what the options are written in */
      options: string[]
      optionLang: 'es' | 'en'
      answer: string
    }
  | { kind: 'bank'; item: Item; tokens: string[]; accepted: string[] }
  | { kind: 'type'; item: Item; mode: 'translate' | 'listen' }
  | { kind: 'match'; items: Item[] }
  | { kind: 'speak'; item: Item }
  | { kind: 'cloze'; item: Item; mode: 'choose' | 'type'; options: string[] }
  | { kind: 'card'; item: Item }

export interface Built {
  queue: Ex[]
  /** item ids whose strength gets updated when the session ends */
  touched: string[]
}

const isPhrase = (i: Item) => wordCount(i.es) >= 3

// ---------- exercise factories ----------

function distractors(course: Course, item: Item, field: 'es' | 'en', n: number): string[] {
  const wc = wordCount(item.es)
  const pool = indexOf(course).items.filter((o) => o.id !== item.id && norm(o.es) !== norm(item.es) && o.en !== item.en)
  const scored = pool.map((o) => ({
    o,
    score: Math.abs(wordCount(o.es) - wc) * 2 + (o.lessonId === item.lessonId ? 0 : 1.5) + Math.random() * 2,
  }))
  scored.sort((a, b) => a.score - b.score)
  const seen = new Set<string>()
  const out: string[] = []
  for (const { o } of scored) {
    const text = field === 'es' ? o.es : o.en
    const key = norm(text)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(text)
    if (out.length === n) break
  }
  return out
}

export function mc(course: Course, item: Item, prompt: 'es' | 'en' | 'audio', optionLang: 'es' | 'en'): Ex {
  const answer = optionLang === 'es' ? item.es : item.en
  return {
    kind: 'mc',
    item,
    prompt,
    optionLang,
    answer,
    options: shuffle([answer, ...distractors(course, item, optionLang, 3)]),
  }
}

export function bank(course: Course, item: Item): Ex {
  const strip = (w: string) => w.replace(/[¿¡?!.,;:"“”()]/g, '')
  const tokens = item.es.split(/\s+/).map(strip).filter(Boolean)
  const have = new Set(tokens.map(norm))
  const extra: string[] = []
  const pool = shuffle(indexOf(course).items.filter((o) => o.id !== item.id))
  for (const o of pool) {
    for (const w of o.es.split(/\s+/).map(strip).filter((w) => w.length > 1)) {
      if (!have.has(norm(w)) && !extra.some((e) => norm(e) === norm(w))) extra.push(w.toLowerCase())
      if (extra.length >= (tokens.length >= 5 ? 3 : 2)) break
    }
    if (extra.length >= (tokens.length >= 5 ? 3 : 2)) break
  }
  return { kind: 'bank', item, tokens: shuffle([...tokens, ...extra]), accepted: [item.es, ...item.alts] }
}

/** Verb gap-fill. Choosing offers other forms of the same verb first, which is the point of the drill. */
export function clozeEx(course: Course, item: Item, mode: 'choose' | 'type'): Ex {
  const c = item.cloze!
  let options: string[] = []
  if (mode === 'choose') {
    const pool = indexOf(course).items.filter((o) => o.cloze && o.id !== item.id && norm(o.cloze.answer) !== norm(c.answer))
    const scored = pool.map((o) => ({ o, score: (o.cloze!.verb === c.verb ? 0 : 2) + (o.lessonId === item.lessonId ? 0 : 1) + Math.random() * 1.5 }))
    scored.sort((a, b) => a.score - b.score)
    const seen = new Set([norm(c.answer)])
    for (const { o } of scored) {
      if (seen.has(norm(o.cloze!.answer))) continue
      seen.add(norm(o.cloze!.answer))
      options.push(o.cloze!.answer)
      if (options.length === 3) break
    }
    options = shuffle([c.answer, ...options])
  }
  return { kind: 'cloze', item, mode, options }
}

const typeEx = (item: Item, mode: 'translate' | 'listen'): Ex => ({ kind: 'type', item, mode })

/** Exercise for reviewing an item at strength s: easier formats for weak items, recall for strong ones */
export function reviewEx(course: Course, item: Item, s: number): Ex {
  if (item.card) return { kind: 'card', item }
  if (item.cloze) return clozeEx(course, item, s <= 3 ? 'choose' : 'type')
  if (s <= 2) return Math.random() < 0.5 ? mc(course, item, 'en', 'es') : mc(course, item, 'audio', 'es')
  if (s <= 4) return isPhrase(item) ? bank(course, item) : Math.random() < 0.5 ? typeEx(item, 'listen') : mc(course, item, 'en', 'es')
  return Math.random() < 0.5 ? typeEx(item, 'translate') : typeEx(item, 'listen')
}

/** Exercise inserted a few steps after a mistake: always a production task */
export function retryEx(course: Course, item: Item): Ex {
  if (item.card) return { kind: 'card', item }
  if (item.cloze) return clozeEx(course, item, 'type')
  return isPhrase(item) ? bank(course, item) : mc(course, item, 'en', 'es')
}

export const needsAudio = (ex: Ex) => (ex.kind === 'mc' && ex.prompt === 'audio') || (ex.kind === 'type' && ex.mode === 'listen')

/** Silent version of a listening exercise: the sound prompt becomes text ("understand the sentence") */
export function textOnly(ex: Ex): Ex {
  if (ex.kind === 'mc' && ex.prompt === 'audio') {
    // options in English: show the Spanish text. options in Spanish: show the English meaning.
    return { ...ex, prompt: ex.optionLang === 'en' ? 'es' : 'en' }
  }
  if (ex.kind === 'type' && ex.mode === 'listen') return { ...ex, mode: 'translate' }
  return ex
}

// ---------- session builders ----------

/** One short part of a lesson: meet 3-4 phrases, then use them, then recall them (~2 minutes) */
export function buildPart(course: Course, group: Item[], speaking: boolean): Built {
  if (group[0]?.cloze) return buildVerbPart(course, group)
  if (group[0]?.card) return buildCardPart(course, group)
  // 1. Meet the phrases, with immediate recognition checks
  const q: Ex[] = [{ kind: 'intro', items: group }]
  shuffle(group).forEach((it, j) => q.push(mc(course, it, j % 2 === 1 ? 'audio' : 'es', 'en')))

  // spaced review of older phrases rides along (max 2, so a part stays short)
  const review = dueItems(course)
    .filter((x) => !group.some((g) => g.id === x.item.id))
    .slice(0, 2)

  // 2. Production: build or choose the Spanish
  const prod: Ex[] = shuffle(group).map((it, k) => (isPhrase(it) ? bank(course, it) : k % 2 === 0 ? mc(course, it, 'en', 'es') : mc(course, it, 'audio', 'es')))
  const pool = [...group, ...review.map((x) => x.item)]
  if (pool.length >= 4) prod.push({ kind: 'match', items: shuffle(pool).slice(0, 5) })

  // 3. Recall: type it (plus the reviews)
  const rec: Ex[] = shuffle(group).map((it, k) => typeEx(it, k % 2 === 0 ? 'translate' : 'listen'))
  for (const r of review) rec.splice(Math.floor(Math.random() * (rec.length + 1)), 0, reviewEx(course, r.item, r.st.s))

  // 4. One optional speaking exercise
  const talk = group.filter((i) => wordCount(i.es) >= 2)
  const speak: Ex[] = speaking ? [{ kind: 'speak', item: shuffle(talk.length ? talk : group)[0] }] : []

  return { queue: [...q, ...prod, ...rec, ...speak], touched: [...group.map((i) => i.id), ...review.map((x) => x.item.id)] }
}

/** Verb drill part: see the sentences, pick the right form, then type it */
function buildVerbPart(course: Course, group: Item[]): Built {
  const review = dueItems(course)
    .filter((x) => !group.some((g) => g.id === x.item.id))
    .slice(0, 2)
  const q: Ex[] = [{ kind: 'intro', items: group }]
  for (const it of shuffle(group)) q.push(clozeEx(course, it, 'choose'))
  const rec: Ex[] = shuffle(group).map((it) => clozeEx(course, it, 'type'))
  for (const r of review) rec.splice(Math.floor(Math.random() * (rec.length + 1)), 0, reviewEx(course, r.item, r.st.s))
  return { queue: [...q, ...rec], touched: [...group.map((i) => i.id), ...review.map((x) => x.item.id)] }
}

/** Card part: read the facts, answer each, then answer each again mixed with reviews */
function buildCardPart(course: Course, group: Item[]): Built {
  const review = dueItems(course)
    .filter((x) => !group.some((g) => g.id === x.item.id))
    .slice(0, 2)
  const card = (item: Item): Ex => ({ kind: 'card', item })
  const first = shuffle(group).map(card)
  const second = shuffle([...group, ...review.map((x) => x.item)]).map(card)
  return { queue: [{ kind: 'intro', items: group }, ...first, ...second], touched: [...group.map((i) => i.id), ...review.map((x) => x.item.id)] }
}

export function buildPractice(course: Course, speaking: boolean): Built | null {
  let pick = dueItems(course).slice(0, 8)
  if (!pick.length) {
    // nothing due: offer extra practice on the weakest items
    pick = learned(course)
      .sort((a, b) => a.st.s - b.st.s)
      .slice(0, 8)
  }
  if (!pick.length) return null
  const q: Ex[] = shuffle(pick).map((x) => reviewEx(course, x.item, x.st.s))
  // matching and speaking only make sense for phrases
  if (pick.length >= 4 && !pick[0].item.card) q.splice(Math.ceil(q.length / 2), 0, { kind: 'match', items: shuffle(pick.map((x) => x.item)).slice(0, 5) })
  if (speaking && !pick[0].item.card) {
    const sp = pick.map((x) => x.item).find((i) => wordCount(i.es) >= 2)
    if (sp) q.push({ kind: 'speak', item: sp })
  }
  return { queue: q, touched: pick.map((x) => x.item.id) }
}
