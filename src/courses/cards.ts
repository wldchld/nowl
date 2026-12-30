/** Builders for card lessons (questions and answers rather than phrases), used by several courses. */
import type { Card, Dot, Item, Lesson } from '../types'

/** A card before it knows which lesson it is in. `answer` doubles as Item.es, `question` as Item.en */
export interface Draft {
  key: string
  question: string
  answer: string
  tip?: string
  card: Card
}

const slug = (s: string) =>
  s
    .replace(/♯/g, ' sharp ')
    .replace(/♭/g, ' flat ')
    .replace(/°/g, ' dim ')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')

/** Multiple choice. `dots` puts a fretboard diagram next to the question. */
export function ask(question: string, answer: string, wrong: string[], extra: { tip?: string; dots?: Dot[]; play?: number[] } = {}): Draft {
  const { tip, dots, play } = extra
  const where = dots?.map((d) => `${d.s}.${d.f}`).join(' ') ?? ''
  return { key: `${question} ${answer} ${where}`, question, answer, tip, card: { kind: 'choice', wrong, dots, play } }
}

/** Tap the steps in the right order */
export const order = (question: string, steps: string[], tip?: string): Draft => ({
  key: question,
  question,
  answer: steps.join(' → '),
  tip,
  card: { kind: 'order', tokens: steps, extra: [] },
})

const seen = new Set<string>()

export function cards(id: string, title: string, note: string, drafts: Draft[], diagram?: Dot[]): Lesson {
  const items: Item[] = drafts.map(({ key, question, answer, tip, card }) => {
    const itemId = slug(key)
    if (seen.has(itemId)) console.warn(`Duplicate item id: ${itemId} (lesson ${id})`)
    seen.add(itemId)
    return { id: itemId, es: answer, alts: [], en: question, tip, lessonId: id, card }
  })
  return { id, title, note, items, diagram }
}
