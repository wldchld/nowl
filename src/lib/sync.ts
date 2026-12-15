import type { Course } from '../types'
import { itemKey, today, type Progress } from './state'
import { readKey } from './course'

/**
 * Progress transfer format (v3).
 *
 *   header  'S' ver  exportDay:u16  nItems:u16        (6 bytes)
 *   items   [id:3  state:1]*                          state = strength(3 bits) | daysSinceReview(5 bits, capped at 31)
 *
 * Per phrase studied we need a strength and a last-review date, so 4 bytes per phrase is the floor.
 * Lesson/part completion is not stored: it is derived (a part is done when its phrases are learned).
 * ids are 24-bit hashes of "course/id"; the receiver maps them back using its own course data.
 *
 * Size grows linearly with what you have studied (about 5.4 chars per phrase). Links, copy and files
 * handle any size. For QR codes, big payloads are split into several frames (see `toFrames`).
 */

export function hash32(s: string) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}
const hash24 = (s: string) => hash32(s) & 0xffffff

const b64 = (bytes: Uint8Array) => {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const unb64 = (str: string) => {
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(s, (c) => c.charCodeAt(0))
}

export function encodeProgress(p: Progress): string {
  const now = today()
  const items = Object.entries(p.items)
  const buf = new Uint8Array(6 + items.length * 4)
  const dv = new DataView(buf.buffer)
  buf[0] = 0x53
  buf[1] = 3
  dv.setUint16(2, now)
  dv.setUint16(4, items.length)
  let o = 6
  for (const [k, st] of items) {
    const h = hash24(k)
    buf[o] = h >>> 16
    buf[o + 1] = (h >>> 8) & 255
    buf[o + 2] = h & 255
    buf[o + 3] = (st.s << 5) | Math.min(31, Math.max(0, now - st.t))
    o += 4
  }
  return b64(buf)
}

export function decodeProgress(code: string, courses: Course[]): Progress | null {
  try {
    const lookup = new Map<number, string[]>()
    for (const c of courses)
      for (const u of c.units)
        for (const l of u.lessons)
          for (const id of l.reading ? [readKey(l)] : l.items.map((i) => i.id)) {
            const k = itemKey(c.id, id)
            const h = hash24(k)
            lookup.set(h, [...(lookup.get(h) ?? []), k])
          }
    const buf = unb64(code.trim())
    const dv = new DataView(buf.buffer)
    if (buf[0] !== 0x53 || buf[1] !== 3) return null
    const exportDay = dv.getUint16(2)
    const n = dv.getUint16(4)
    if (buf.length !== 6 + n * 4) return null
    const out: Progress = { items: {} }
    for (let i = 0, o = 6; i < n; i++, o += 4) {
      const h = (buf[o] << 16) | (buf[o + 1] << 8) | buf[o + 2]
      const b = buf[o + 3]
      for (const k of lookup.get(h) ?? []) out.items[k] = { s: Math.min(b >> 5, 6), t: exportDay - (b & 31) }
    }
    return out
  } catch {
    return null
  }
}

export function makeLink(code: string) {
  return `${location.origin}${location.pathname}#sync=${code}`
}

/** Accepts a full link, a "#sync=..." fragment or a bare code */
export function extractCode(text: string) {
  const m = text.match(/sync=([A-Za-z0-9_-]+)/)
  return (m ? m[1] : text.trim()).replace(/\s+/g, '')
}

// ---------- multi-frame QR ----------
// A single QR holds roughly 2.5k characters but gets hard to scan well before that. Up to
// SINGLE_MAX the QR is simply the link (the phone's normal camera app opens it). Beyond that
// the code is cut into frames that the sender cycles through and the in-app scanner reassembles.

export const SINGLE_MAX = 1400
export const FRAME_SIZE = 800

export function toFrames(code: string): string[] {
  const n = Math.ceil(code.length / FRAME_SIZE)
  return Array.from({ length: n }, (_, i) => `SW1.${i + 1}.${n}.${code.slice(i * FRAME_SIZE, (i + 1) * FRAME_SIZE)}`)
}

const FRAME_RE = /^SW1\.(\d+)\.(\d+)\.([A-Za-z0-9_-]+)$/

/** Collects scanned QR texts. Returns {done, code} once all frames are in, else the progress. */
export function makeAssembler() {
  const parts = new Map<number, string>()
  let total = 0
  return (text: string): { kind: 'code'; code: string } | { kind: 'partial'; have: number; total: number } | { kind: 'ignore' } => {
    const m = text.match(FRAME_RE)
    if (!m) return text.includes('sync=') ? { kind: 'code', code: extractCode(text) } : { kind: 'ignore' }
    const [i, n] = [Number(m[1]), Number(m[2])]
    if (n !== total) {
      parts.clear()
      total = n
    }
    parts.set(i, m[3])
    if (parts.size < n) return { kind: 'partial', have: parts.size, total: n }
    return { kind: 'code', code: Array.from({ length: n }, (_, k) => parts.get(k + 1) ?? '').join('') }
  }
}
