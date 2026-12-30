/** Just enough music theory to generate (and test) the guitar course. */

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const NATURAL = [0, 2, 4, 5, 7, 9, 11]

/** The 12 pitches, as shown on answer buttons */
export const CHROMA = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B']

/** Open strings as MIDI numbers, standard tuning. String 6 = low E, string 1 = high e */
export const OPEN: Record<number, number> = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }
export const STRING_NAMES: Record<number, string> = { 6: 'low E', 5: 'A', 4: 'D', 3: 'G', 2: 'B', 1: 'high E' }

export const midiAt = (string: number, fret: number) => OPEN[string] + fret
export const noteAt = (string: number, fret: number) => CHROMA[midiAt(string, fret) % 12]

/** 0..11 for "C", "F♯", "B♭" or a button label like "C♯/D♭" */
export function pitch(name: string) {
  const n = name.split('/')[0]
  const acc = [...n.slice(1)].reduce((a, c) => a + (c === '♯' ? 1 : c === '♭' ? -1 : 0), 0)
  return (NATURAL[LETTERS.indexOf(n[0])] + acc + 12) % 12
}

/**
 * Spell notes above a root. Each interval is [semitones, letter steps]: a third is always two
 * letters up, which is why F major has B♭ and not A♯.
 */
export function spell(root: string, intervals: [semis: number, steps: number][]) {
  return intervals.map(([semis, steps]) => {
    const i = (LETTERS.indexOf(root[0]) + steps) % 7
    const diff = ((pitch(root) + semis - NATURAL[i] + 18) % 12) - 6
    return LETTERS[i] + (diff > 0 ? '♯'.repeat(diff) : '♭'.repeat(-diff))
  })
}

export const SHAPES = {
  major: [[0, 0], [4, 2], [7, 4]],
  minor: [[0, 0], [3, 2], [7, 4]],
  dim: [[0, 0], [3, 2], [6, 4]],
  dom7: [[0, 0], [4, 2], [7, 4], [10, 6]],
  maj7: [[0, 0], [4, 2], [7, 4], [11, 6]],
  min7: [[0, 0], [3, 2], [7, 4], [10, 6]],
  majorScale: [[0, 0], [2, 1], [4, 2], [5, 3], [7, 4], [9, 5], [11, 6]],
  minorScale: [[0, 0], [2, 1], [3, 2], [5, 3], [7, 4], [8, 5], [10, 6]],
  minorPent: [[0, 0], [3, 2], [5, 3], [7, 4], [10, 6]],
  majorPent: [[0, 0], [2, 1], [4, 2], [7, 4], [9, 5]],
} satisfies Record<string, [number, number][]>

/** Ascending MIDI numbers for spelled notes, starting around the middle of the guitar */
export function voicing(notes: string[]) {
  let last = 47
  return notes.map((n) => {
    let m = last + 1
    while (m % 12 !== pitch(n)) m++
    return (last = m)
  })
}
