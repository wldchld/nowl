import type { Item, Lesson, Unit } from '../types'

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
