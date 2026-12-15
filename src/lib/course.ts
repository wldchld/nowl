import type { Course, Item, Lesson } from '../types'
import { itemKey, isDue, progress } from './state'

interface Index {
  items: Item[]
  byId: Map<string, Item>
  lessons: Lesson[]
}
const cache = new WeakMap<Course, Index>()

export function indexOf(course: Course): Index {
  let ix = cache.get(course)
  if (!ix) {
    const lessons = course.units.flatMap((u) => u.lessons)
    const items = lessons.flatMap((l) => l.items)
    ix = { items, byId: new Map(items.map((i) => [i.id, i])), lessons }
    cache.set(course, ix)
  }
  return ix
}

export const findLesson = (course: Course, id: string) => indexOf(course).lessons.find((l) => l.id === id)

/**
 * A lesson is studied in short parts (about two minutes each): 3 parts, or 2 for tiny lessons.
 * Parts are an even split of the lesson's phrases, in order.
 */
export function partsOf(lesson: Lesson): Item[][] {
  const n = lesson.items.length
  const k = n >= 6 ? 3 : Math.min(2, n)
  const out: Item[][] = []
  let start = 0
  for (let p = 0; p < k; p++) {
    const size = Math.ceil((n - start) / (k - p))
    out.push(lesson.items.slice(start, start + size))
    start += size
  }
  return out
}

/** A part is done once every phrase in it has been learned (or the lesson was marked as known) */
export const partDone = (courseId: string, part: Item[]) => part.every((i) => itemKey(courseId, i.id) in progress.value.items)

/** Progress key (without course) that marks a reading lesson as done */
export const readKey = (lesson: Lesson) => `read-${lesson.id}`

export function lessonStatus(course: Course, lesson: Lesson) {
  if (lesson.reading) {
    const done = itemKey(course.id, readKey(lesson)) in progress.value.items ? 1 : 0
    return { done, total: 1, complete: done === 1 }
  }
  const parts = partsOf(lesson)
  const done = parts.filter((p) => partDone(course.id, p)).length
  return { done, total: parts.length, complete: done === parts.length }
}

export function nextLesson(course: Course, after?: string): Lesson | undefined {
  const ls = indexOf(course).lessons
  const start = after ? ls.findIndex((l) => l.id === after) + 1 : 0
  const open = (l: Lesson) => !lessonStatus(course, l).complete
  return ls.slice(start).find(open) ?? ls.slice(0, start).find(open)
}

/** Learned items (ever studied or marked known) with their state */
export function learned(course: Course) {
  const p = progress.value.items
  return indexOf(course)
    .items.map((item) => ({ item, st: p[itemKey(course.id, item.id)] }))
    .filter((x) => x.st)
}

export function dueItems(course: Course) {
  return learned(course)
    .filter((x) => isDue(x.st))
    .sort((a, b) => a.st.t - b.st.t || a.st.s - b.st.s)
}
