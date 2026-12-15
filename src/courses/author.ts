import type { Item, Lesson, Question, Unit } from '../types'

/** [spanish, english, tip?]. Use "a|b" in the Spanish to accept alternative answers (first one is shown). */
export type Row = [es: string, en: string, tip?: string]

const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')
const seen = new Set<string>()

export function lesson(id: string, title: string, note: string, rows: Row[]): Lesson {
  const items: Item[] = rows.map(([es, en, tip]) => {
    const [main, ...alts] = es.split('|')
    const itemId = slug(main)
    if (seen.has(itemId)) console.warn(`Duplicate item id: ${itemId} (lesson ${id})`)
    seen.add(itemId)
    return { id: itemId, es: main, alts, en, tip, lessonId: id }
  })
  return { id, title, note: note || undefined, items }
}

export const unit = (id: string, title: string, lessons: Lesson[]): Unit => ({ id, title, lessons })

/** Question helper: correct answer(s) first, then the wrong ones. Options are shuffled when shown. */
export const q = (question: string, right: string | string[], wrong: string[]): Question => ({
  q: question,
  right: Array.isArray(right) ? right : [right],
  wrong,
})

/** A reading lesson: Spanish text, its English translation (revealed on request) and questions */
export const reading = (id: string, title: string, es: string, en: string, qs: Question[]): Lesson => ({
  id,
  title,
  note: undefined,
  items: [],
  reading: { es, en, qs },
})

/**
 * Verb drill lesson. Rows are [sentence with {form|infinitive}, english], e.g.
 * ['Ayer yo {tuve|tener} mucho trabajo', 'Yesterday I had a lot of work'].
 * Each row becomes a phrase (so progress, review and sync work as usual) that is asked as a gap-fill.
 */
export function verbs(id: string, title: string, note: string, rows: [string, string][]): Lesson {
  const items: Item[] = rows.map(([raw, en]) => {
    const m = raw.match(/^(.*)\{([^|}]+)\|([^}]+)\}(.*)$/)
    if (!m) throw new Error(`verbs(): row needs {form|infinitive}: ${raw}`)
    const [, before, answer, verb, after] = m
    const es = before + answer + after
    const itemId = slug(es)
    if (seen.has(itemId)) console.warn(`Duplicate item id: ${itemId} (lesson ${id})`)
    seen.add(itemId)
    return { id: itemId, es, alts: [], en, tip: `${answer} = ${verb}`, lessonId: id, cloze: { before, answer, after, verb } }
  })
  return { id, title, note: note || undefined, items }
}
