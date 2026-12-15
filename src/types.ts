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
}

export interface Lesson {
  id: string
  title: string
  /** Short grammar/culture note shown before the lesson. Supports **bold**. */
  note?: string
  items: Item[]
}

export interface Unit {
  id: string
  title: string
  lessons: Lesson[]
}

export interface Course {
  id: string
  title: string
  units: Unit[]
}
