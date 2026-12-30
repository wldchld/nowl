/** A position on the neck. String 6 = low E, 1 = high e */
export interface Dot {
  s: number
  f: number
  label?: string
  root?: boolean
}

/** Non-phrase item (guitar course). The item's `en` is the question and `es` the answer. */
export type Card =
  | { kind: 'choice'; wrong: string[]; dots?: Dot[]; play?: number[] }
  /** tap tokens in order: the notes of a chord, the steps of a process. `extra` are wrong tiles */
  | { kind: 'order'; tokens: string[]; extra: string[]; play?: number[] }
  | { kind: 'name'; string: number; fret: number }
  | { kind: 'find'; string: number; note: string }

export interface Item {
  /** Stable id (slug of the Spanish text). Progress is keyed by it, so don't rename casually. */
  id: string
  /** Primary Spanish text, shown to the learner */
  es: string
  /** Other accepted Spanish answers (e.g. with the pronoun dropped) */
  alts: string[]
  /** English meaning (display only) */
  en: string
  tip?: string
  lessonId: string
  /** Verb drill: the sentence with one form blanked out. `es` holds the full sentence. */
  cloze?: { before: string; answer: string; after: string; verb: string }
  card?: Card
}

export interface Question {
  /** Spanish question */
  q: string
  /** Correct option(s). More than one = "choose all that apply" */
  right: string[]
  wrong: string[]
}

/** A short text followed by comprehension questions. Replaces the phrase items of a lesson. */
export interface Reading {
  /** Spanish text, paragraphs separated by a blank line */
  es: string
  en: string
  qs: Question[]
}

export interface Lesson {
  id: string
  title: string
  /** Short explanation shown before the lesson. Supports **bold** and blank-line paragraphs. */
  note?: string
  /** Fretboard shown under the note */
  diagram?: Dot[]
  items: Item[]
  /** Reading lessons have no phrase items. Completion is stored under readKey() */
  reading?: Reading
}

export interface Unit {
  id: string
  title: string
  lessons: Lesson[]
}

export interface Course {
  id: string
  title: string
  /** what an item is called: singular, plural. Default: phrase, phrases */
  noun?: [string, string]
  units: Unit[]
}
