import { ask as baseAsk, type Draft } from '../cards'
import type { Dot } from '../../types'
import { CHROMA, SHAPES, STRING_NAMES, midiAt, noteAt, pitch, spell, voicing } from './theory'

export { cards } from '../cards'

/** Multiple choice; a fretboard diagram can also be heard */
export const ask = (question: string, answer: string, wrong: string[], extra: { tip?: string; dots?: Dot[]; play?: number[] } = {}): Draft =>
  baseAsk(question, answer, wrong, { ...extra, play: extra.play ?? extra.dots?.map((d) => midiAt(d.s, d.f)) })

/** See a position, name the note */
export const name = (string: number, fret: number, tip?: string): Draft => ({
  key: `name ${string} ${fret}`,
  question: `${STRING_NAMES[string]} string, ${fret === 0 ? 'open' : `fret ${fret}`}`,
  answer: noteAt(string, fret),
  tip,
  card: { kind: 'name', string, fret },
})

/** "Fret 8", or "Open or fret 12" for the open string's own note */
const where = (string: number, note: string) => {
  const f = (pitch(note) - (midiAt(string, 0) % 12) + 12) % 12
  return f === 0 ? 'Open or fret 12' : `Fret ${f}`
}

/** Given a note and a string, tap the fret. `note` is one of CHROMA or a single spelling such as "B♭" */
export const find = (string: number, note: string, tip?: string): Draft => ({
  key: `find ${string} ${note}`,
  question: `Find ${note} on the ${STRING_NAMES[string]} string`,
  answer: note,
  tip: tip ?? where(string, note),
  card: { kind: 'find', string, note },
})

/** Wrong tiles for spelling: the same letters with a different accidental, then other notes */
function decoys(notes: string[]) {
  const alter = (n: string) => (n.length > 1 ? n[0] : ['E', 'B'].includes(n) ? `${n}♭` : `${n}♯`)
  const pool = [...notes.map(alter), ...CHROMA.filter((c) => c.length === 1)]
  return [...new Set(pool)].filter((n) => !notes.includes(n)).slice(0, 4)
}

/** Tap the notes of a chord or scale in order */
export function spelled(question: string, root: string, shape: keyof typeof SHAPES, tip?: string): Draft {
  const notes = spell(root, SHAPES[shape] as [number, number][])
  return { key: question, question, answer: notes.join(' '), tip, card: { kind: 'order', tokens: notes, extra: decoys(notes), play: voicing(notes) } }
}
