/** Lowercase, strip accents/punctuation/extra spaces. Accents are intentionally ignored everywhere. */
export const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[¿¡?!.,;:"“”()\-–—/]/g, ' ')
    .replace(/['’`´]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

export const words = (s: string) => norm(s).split(' ').filter(Boolean)
export const wordCount = (s: string) => s.trim().split(/\s+/).length

export function lev(a: string, b: string) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[b.length]
}

/** true if a and b differ only by two adjacent letters swapped (a very common phone typo) */
function swapped(a: string, b: string) {
  if (a.length !== b.length) return false
  const d = [...a].map((c, i) => (c === b[i] ? -1 : i)).filter((i) => i >= 0)
  return d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]]
}

export type Verdict = 'ok' | 'typo' | 'no'

/**
 * Compare typed input with accepted answers.
 * 'typo' = one word has a one-letter slip in the middle (counts as correct, but we show the spelling).
 * Endings are never forgiven: hablo vs habla is a real mistake, not a typo.
 */
export function judge(input: string, answers: string[]): Verdict {
  const n = words(input)
  if (!n.length) return 'no'
  let best: Verdict = 'no'
  for (const a of answers) {
    const t = words(a)
    if (t.join(' ') === n.join(' ')) return 'ok'
    if (t.length !== n.length) continue
    const diff = t.map((w, i) => (w === n[i] ? -1 : i)).filter((i) => i >= 0)
    if (diff.length !== 1) continue
    const w1 = t[diff[0]]
    const w2 = n[diff[0]]
    if (w1.length >= 5 && (lev(w1, w2) <= 1 || swapped(w1, w2)) && w1.slice(-1) === w2.slice(-1)) best = 'typo'
  }
  return best
}

export function similarity(a: string, b: string) {
  const x = norm(a)
  const y = norm(b)
  const m = Math.max(x.length, y.length)
  return m === 0 ? 1 : 1 - lev(x, y) / m
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
