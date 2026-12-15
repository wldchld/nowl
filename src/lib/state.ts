import { effect, signal } from '@preact/signals'

const KEY = 'nowl.v1'
const DAY = 86400000

/** Local day number (days since 1970, in the user's timezone) */
export const today = () => {
  const d = new Date()
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / DAY)
}

/** s = strength 0..6. Review is due `INTERVALS[s]` days after the last review `t`. */
export interface ItemState {
  s: number
  t: number
}
/**
 * The only thing we track is per-phrase state. A lesson part counts as done when all of its
 * phrases have a state, so "lesson progress" never needs storing (or syncing) separately.
 */
export interface Progress {
  /** `${course}/${item}` -> state */
  items: Record<string, ItemState>
}
export interface Settings {
  voice: string
  rate: number
  speaking: boolean
  /** listening exercises (sound prompts). Off = they become text questions, for when you have no sound */
  listening: boolean
  autoplay: boolean
  course: string
}
export interface Meta {
  lastExport: number
  lastImport: number
}

export const INTERVALS = [0, 1, 3, 7, 16, 35, 90]
export const MAX_S = INTERVALS.length - 1

const defaults = {
  progress: { items: {} } as Progress,
  settings: { voice: '', rate: 0.9, speaking: true, listening: true, autoplay: true, course: 'spanish' } as Settings,
  meta: { lastExport: 0, lastImport: 0 } as Meta,
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return {
      progress: { items: (raw.progress?.items ?? {}) as Progress['items'] },
      settings: { ...defaults.settings, ...raw.settings },
      meta: { ...defaults.meta, ...raw.meta },
    }
  } catch {
    return structuredClone(defaults)
  }
}

const loaded = load()
export const progress = signal<Progress>(loaded.progress)
export const settings = signal<Settings>(loaded.settings)
export const meta = signal<Meta>(loaded.meta)

effect(() => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: 2, progress: progress.value, settings: settings.value, meta: meta.value }))
  } catch {
    /* storage full or blocked: nothing sensible to do */
  }
})

export const patchSettings = (p: Partial<Settings>) => (settings.value = { ...settings.value, ...p })
export const patchMeta = (p: Partial<Meta>) => (meta.value = { ...meta.value, ...p })

export const itemKey = (course: string, item: string) => `${course}/${item}`

export function nextStrength(cur: number, errors: number) {
  if (errors === 0) return cur === 0 ? 2 : Math.min(cur + 1, MAX_S)
  return cur > 2 ? cur - 2 : 1
}

/** Apply session results: errors per item id (0 = clean). */
export function recordItems(course: string, errors: Record<string, number>, touched: string[]) {
  const items = { ...progress.value.items }
  for (const id of touched) {
    const k = itemKey(course, id)
    const cur = items[k]?.s ?? 0
    items[k] = { s: nextStrength(cur, errors[id] ?? 0), t: today() }
  }
  progress.value = { items }
}

/** "I already know this": mark phrases as learned and schedule them for an early review */
export function skipItems(course: string, itemIds: string[]) {
  const items = { ...progress.value.items }
  for (const id of itemIds) {
    const k = itemKey(course, id)
    if (!items[k]) items[k] = { s: 2, t: today() }
  }
  progress.value = { items }
}

/** Mark something without phrases (a reading) as done */
export function markDone(course: string, id: string) {
  const k = itemKey(course, id)
  progress.value = { items: { ...progress.value.items, [k]: { s: 2, t: today() } } }
}

export const isDue = (st: ItemState) => today() >= st.t + INTERVALS[st.s]

/** Merge incoming progress. Never loses information, so it is safe to sync in any direction. */
export function mergeProgress(inc: Progress) {
  const items = { ...progress.value.items }
  let newItems = 0
  for (const [k, v] of Object.entries(inc.items)) {
    const cur = items[k]
    if (!cur) newItems++
    if (!cur || v.t > cur.t || (v.t === cur.t && v.s > cur.s)) items[k] = v
  }
  progress.value = { items }
  patchMeta({ lastImport: Date.now() })
  return { newItems }
}

export function resetProgress() {
  progress.value = { items: {} }
}

/** Ask the browser not to evict our storage (helps on Safari/Chrome). Best effort. */
export function requestPersistence() {
  navigator.storage?.persist?.().catch(() => {})
}
