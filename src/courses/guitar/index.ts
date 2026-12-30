import type { Course, Dot } from '../../types'
import { unit as U } from '../author'
import { ask, cards as L, find, name, spelled } from './author'
import { midiAt, noteAt } from './theory'

/**
 * Guitar theory for someone who can already play but only reads tabs. Standard tuning.
 * 4-12 cards per lesson; lessons are cut into short parts automatically.
 */

/** Diagram dot labelled with its note name */
const n = (s: number, f: number, root = false): Dot => ({ s, f, label: noteAt(s, f).split('/')[0], root })
/** Every natural note on the given strings */
const naturals = (...strings: number[]) =>
  strings.flatMap((s) => Array.from({ length: 13 }, (_, f) => f).filter((f) => noteAt(s, f).length === 1).map((f) => n(s, f)))
/** Two dots for "what interval is this?": root marked R */
const pair = (s1: number, f1: number, s2: number, f2: number): Dot[] => [
  { s: s1, f: f1, label: 'R', root: true },
  { s: s2, f: f2, label: '?' },
]
const interval = (dots: Dot[], answer: string, wrong: string[], tip?: string) =>
  ask(`What interval is it from R up to ?`, answer, wrong, { dots, tip })

/** A minor pentatonic, first position of the familiar "box" */
const box: Dot[] = [[6, 5], [6, 8], [5, 5], [5, 7], [4, 5], [4, 7], [3, 5], [3, 7], [2, 5], [2, 8], [1, 5], [1, 8]].map(([s, f]) => n(s, f, (midiAt(s, f) - 45) % 12 === 0))

export const guitar: Course = {
  id: 'guitar',
  title: 'Guitar theory',
  noun: ['card', 'cards'],
  units: [
    U('g1', 'The notes', [
      L('g-alphabet', 'The musical alphabet', 'Music uses seven letters, **A B C D E F G**, then starts over at A.\n\nOne fret is a **half step**, two frets a **whole step**. Most neighbouring letters are a whole step apart. The exceptions are **B–C** and **E–F**, which are only one fret apart. Learn those two and the whole fretboard follows.', [
        ask('Which letter comes after G?', 'A', ['H', 'F', 'C']),
        ask('How far is one fret?', 'A half step', ['A whole step', 'An octave', 'A third']),
        ask('How many frets apart are B and C?', '1', ['2', '3', '0']),
        ask('How many frets apart are E and F?', '1', ['2', '3', '4'], { tip: 'B–C and E–F are the two natural half steps' }),
        ask('How many frets apart are C and D?', '2', ['1', '3', '4']),
        ask('Which pair has no note in between?', 'E and F', ['C and D', 'F and G', 'A and B']),
      ]),
      L('g-sharps', 'Sharps and flats', 'The notes between the letters are named from a neighbour: **♯ (sharp)** is one fret higher, **♭ (flat)** one fret lower. So the fret between C and D is both **C♯** and **D♭**.\n\nThat gives **12 notes** in total. After 12 frets you are back at the same letter, one **octave** higher.', [
        ask('What does ♯ do to a note?', 'Raises it one fret', ['Lowers it one fret', 'Raises it two frets', 'Makes it an octave higher']),
        ask('What does ♭ do to a note?', 'Lowers it one fret', ['Raises it one fret', 'Lowers it two frets', 'Mutes it']),
        ask('Which is the same pitch as F♯?', 'G♭', ['F♭', 'E♯', 'G♯']),
        ask('Which is the same pitch as B♭?', 'A♯', ['B♯', 'C♭', 'G♯']),
        ask('How many different notes are there before they repeat?', '12', ['7', '8', '10']),
        ask('What is fret 12 compared to the open string?', 'The same note, an octave higher', ['A different note', 'A fifth higher', 'Two octaves higher']),
      ]),
      L('g-open', 'Open strings', 'You know these by their tab lines. From the thickest string: **E A D G B E**. In this app, diagrams are drawn like tab: high E on top, low E at the bottom.', [
        name(6, 0), name(5, 0), name(4, 0), name(3, 0), name(2, 0), name(1, 0),
      ], [6, 5, 4, 3, 2, 1].map((s) => n(s, 0))),
    ]),

    U('g2', 'The fretboard', [
      L('g-low-e', 'Low E string', 'Start with the natural notes. From open E: **F** is fret 1 (the E–F half step), then **G** 3, **A** 5, **B** 7, **C** 8, **D** 10, **E** 12.\n\nThese are your root notes for barre chords and power chords.', [
        name(6, 1), name(6, 3), name(6, 5), name(6, 7), name(6, 8), name(6, 10),
        find(6, 'G'), find(6, 'C'), find(6, 'A'),
      ], naturals(6)),
      L('g-a-string', 'A string', 'From open A: **B** 2, **C** 3, **D** 5, **E** 7, **F** 8, **G** 10, **A** 12. The second place to look for a chord root.', [
        name(5, 2), name(5, 3), name(5, 5), name(5, 7), name(5, 8), name(5, 10),
        find(5, 'D'), find(5, 'G'), find(5, 'C'),
      ], naturals(5)),
      L('g-between', 'Sharps and flats on the neck', 'No new memorising: find the natural note, then move one fret up for **♯** or one fret down for **♭**.', [
        name(6, 2), name(6, 4), name(5, 4), name(5, 6),
        find(6, 'B♭'), find(6, 'C♯'), find(5, 'F♯'), find(5, 'E♭'),
      ]),
      L('g-octaves', 'Octave shapes', 'Octave shapes copy the notes you know onto other strings.\n\nFrom the **low E or A** string: skip a string, go **2 frets** up.\nFrom the **D or G** string: skip a string, go **3 frets** up (the B string is tuned differently).\nBoth **E strings** share the same note names.', [
        ask('R is on the low E string. Where is its octave?', 'D string, 2 frets higher', ['A string, 2 frets higher', 'D string, 3 frets higher', 'G string, same fret']),
        ask('R is on the D string. Where is its octave?', 'B string, 3 frets higher', ['B string, 2 frets higher', 'G string, 2 frets higher', 'High E string, same fret']),
        name(4, 5, 'Same note as low E string, fret 3'),
        name(3, 7, 'Same note as A string, fret 5'),
        name(2, 8, 'Same note as D string, fret 5'),
        name(1, 5, 'Same note as low E string, fret 5'),
      ], [n(6, 3, true), n(4, 5, true), n(5, 3), n(3, 5)]),
      L('g-d-g', 'D and G strings', 'Use the octave shapes if you get stuck: the D string copies the low E two frets up, the G string copies the A string two frets up.', [
        name(4, 2), name(4, 7), name(4, 10), name(3, 2), name(3, 4), name(3, 9),
        find(4, 'F'), find(3, 'C'), find(4, 'G'),
      ], naturals(4, 3)),
      L('g-b-e', 'B and high E strings', 'The high E is the low E again. On the B string: **C** 1, **D** 3, **E** 5, **F** 6, **G** 8, **A** 10.', [
        name(2, 1), name(2, 3), name(2, 6), name(2, 10), name(1, 3), name(1, 8),
        find(2, 'E'), find(2, 'G'), find(1, 'B'),
      ], naturals(2, 1)),
    ]),

    U('g3', 'Intervals', [
      L('g-intervals', 'Distances have names', 'An **interval** is the distance between two notes. Count frets on one string:\n\n2 = major second, 3 = **minor third**, 4 = **major third**, 5 = **perfect fourth**, 7 = **perfect fifth**, 12 = **octave**.', [
        interval(pair(6, 3, 6, 5), 'Major second', ['Minor second', 'Minor third', 'Perfect fourth']),
        interval(pair(6, 3, 6, 6), 'Minor third', ['Major second', 'Major third', 'Perfect fourth']),
        interval(pair(5, 3, 5, 7), 'Major third', ['Minor third', 'Perfect fourth', 'Perfect fifth']),
        interval(pair(5, 3, 5, 8), 'Perfect fourth', ['Major third', 'Perfect fifth', 'Minor third']),
        interval(pair(6, 3, 6, 10), 'Perfect fifth', ['Perfect fourth', 'Octave', 'Major sixth']),
        ask('How many frets is a minor third?', '3', ['2', '4', '5']),
        ask('How many frets is a perfect fifth?', '7', ['5', '6', '8']),
      ]),
      L('g-shapes', 'Interval shapes across strings', 'These are shapes your fingers already know. A **power chord** is just a root and its **fifth**: next string, 2 frets up.\n\nThe same fret on the next string is a **fourth**. The one exception is between **G and B**, where everything on the B string sits one fret higher.', [
        interval(pair(6, 3, 5, 5), 'Perfect fifth', ['Perfect fourth', 'Major third', 'Octave'], 'The power chord shape'),
        interval(pair(6, 5, 5, 5), 'Perfect fourth', ['Perfect fifth', 'Major third', 'Major second']),
        interval(pair(5, 5, 4, 4), 'Major third', ['Minor third', 'Perfect fourth', 'Perfect fifth']),
        interval(pair(5, 5, 4, 3), 'Minor third', ['Major third', 'Major second', 'Perfect fourth']),
        interval(pair(3, 5, 2, 6), 'Perfect fourth', ['Major third', 'Perfect fifth', 'Minor third'], 'G to B: one fret higher than usual'),
        interval(pair(3, 5, 2, 5), 'Major third', ['Perfect fourth', 'Minor third', 'Perfect fifth'], 'G and B are tuned a major third apart'),
        ask('A power chord (like E5) contains which notes?', 'Root and fifth', ['Root and third', 'Root, third and fifth', 'Root and fourth']),
      ]),
    ]),

    U('g4', 'Scales', [
      L('g-major', 'The major scale', 'The major scale is a pattern of steps, the same from any starting note: **W W H W W W H** (W = 2 frets, H = 1 fret).\n\nFrom C it uses no sharps or flats: C D E F G A B. From other notes, use **each letter exactly once** and add ♯ or ♭ to keep the pattern.', [
        ask('What is the step pattern of the major scale?', 'W W H W W W H', ['W H W W H W W', 'H W W W H W W', 'W W W H W W H']),
        spelled('Spell the C major scale', 'C', 'majorScale'),
        spelled('Spell the G major scale', 'G', 'majorScale', 'One sharp: F♯'),
        spelled('Spell the D major scale', 'D', 'majorScale', 'Two sharps: F♯ C♯'),
        spelled('Spell the F major scale', 'F', 'majorScale', 'B♭, not A♯: each letter once'),
        spelled('Spell the A major scale', 'A', 'majorScale', 'Three sharps: F♯ C♯ G♯'),
      ], [n(5, 3, true), n(5, 5), n(5, 7), n(5, 8), n(5, 10), n(5, 12), n(5, 14), n(5, 15, true)]),
      L('g-minor', 'The minor scale', 'The **natural minor** scale has a flat 3rd, 6th and 7th compared to major. A minor uses exactly the same notes as C major, just starting from A: that makes it the **relative minor** of C.\n\nThe relative minor always starts on the **6th note** of the major scale.', [
        spelled('Spell the A minor scale', 'A', 'minorScale'),
        spelled('Spell the E minor scale', 'E', 'minorScale'),
        ask('What is the relative minor of C major?', 'A minor', ['E minor', 'C minor', 'D minor']),
        ask('What is the relative minor of G major?', 'E minor', ['D minor', 'B minor', 'G minor']),
        ask('What is the relative minor of D major?', 'B minor', ['A minor', 'F♯ minor', 'D minor']),
        ask('Which degrees are lowered in natural minor?', '3, 6 and 7', ['2, 3 and 6', '3, 5 and 7', 'Only the 3rd']),
      ]),
      L('g-pentatonic', 'Pentatonic scales', 'The **pentatonic box** you have probably soloed with for years has a name. **Minor pentatonic** is degrees **1 ♭3 4 5 ♭7**: the minor scale without its 2nd and 6th.\n\nThe diagram is A minor pentatonic at fret 5; the darker dots are the root, A.', [
        spelled('Spell A minor pentatonic', 'A', 'minorPent'),
        spelled('Spell E minor pentatonic', 'E', 'minorPent'),
        spelled('Spell C major pentatonic', 'C', 'majorPent', 'Same notes as A minor pentatonic'),
        ask('How many different notes are in a pentatonic scale?', '5', ['4', '6', '7']),
        ask('Which degrees make up minor pentatonic?', '1 ♭3 4 5 ♭7', ['1 2 3 5 6', '1 ♭3 ♭5 ♭7', '1 2 ♭3 4 5']),
        ask('This box starts at fret 8 of the low E. What is it?', 'C minor pentatonic', ['A minor pentatonic', 'D minor pentatonic', 'G minor pentatonic'], {
          tip: 'For the minor box, the note under your first finger on the low E is the root',
          dots: box.map((d) => ({ s: d.s, f: d.f + 3, root: d.root })),
          play: box.map((d) => midiAt(d.s, d.f + 3)),
        }),
      ], box),
    ]),

    U('g5', 'Chords', [
      L('g-triads', 'Major and minor chords', 'A basic chord (**triad**) is every other note of a scale: **1, 3, 5**.\n\n**Major** = root, major third (4 frets), fifth. **Minor** = root, minor third (3 frets), fifth. Only the third changes. The six strings of an open chord just repeat these three notes.', [
        spelled('Spell a C major chord', 'C', 'major'),
        spelled('Spell an A minor chord', 'A', 'minor'),
        spelled('Spell a G major chord', 'G', 'major'),
        spelled('Spell an E minor chord', 'E', 'minor'),
        spelled('Spell a D major chord', 'D', 'major'),
        spelled('Spell a D minor chord', 'D', 'minor'),
        ask('What turns a major chord into a minor one?', 'Lower the 3rd by one fret', ['Lower the 5th by one fret', 'Raise the 3rd by one fret', 'Add a 7th']),
      ]),
      L('g-barre', 'Barre chords and movable shapes', 'A barre chord is an open chord shape moved up, with your finger acting as the nut. The **E shape** takes its name from the note on the low E string; the **A shape** from the note on the A string.\n\nThis is where knowing those two strings pays off.', [
        ask('E-shape major barre at fret 3. Which chord?', 'G major', ['F major', 'A major', 'C major']),
        ask('E-shape major barre at fret 5. Which chord?', 'A major', ['G major', 'B major', 'D major']),
        ask('A-shape major barre at fret 3. Which chord?', 'C major', ['G major', 'D major', 'B♭ major']),
        ask('A-shape minor barre at fret 2. Which chord?', 'B minor', ['A minor', 'C minor', 'F♯ minor']),
        ask('E-shape minor barre at fret 2. Which chord?', 'F♯ minor', ['G minor', 'B minor', 'E minor']),
        ask('Where is the A-shape C♯ minor barre?', 'Fret 4', ['Fret 3', 'Fret 6', 'Fret 9']),
      ]),
      L('g-sevenths', 'Seventh chords', 'Add one more third on top of a triad. **maj7** adds the note one fret below the octave. **7** (dominant) and **m7** add the note two frets below it.', [
        spelled('Spell G7', 'G', 'dom7'),
        spelled('Spell Cmaj7', 'C', 'maj7'),
        spelled('Spell Am7', 'A', 'min7'),
        spelled('Spell D7', 'D', 'dom7'),
        ask('Which is C7?', 'C E G B♭', ['C E G B', 'C E♭ G B♭', 'C E G A']),
        ask('What is the difference between Gmaj7 and G7?', 'G7 has its 7th one fret lower', ['G7 has a minor 3rd', 'Gmaj7 has no 5th', 'G7 has a raised 5th']),
      ]),
    ]),

    U('g6', 'Keys and songs', [
      L('g-key-chords', 'The chords in a key', 'Build a triad on each note of a major scale and you always get the same qualities:\n\n**I ii iii IV V vi vii°**: capitals are major, small are minor, ° is diminished (rare in pop and rock).\n\nIn C: C Dm Em F G Am B°.', [
        ask('In a major key, which three chords are major?', 'I, IV and V', ['I, III and V', 'I, ii and V', 'II, IV and vi']),
        ask('What is the V chord in C?', 'G', ['F', 'E', 'A']),
        ask('What is the IV chord in G?', 'C', ['D', 'B', 'A']),
        ask('What is the vi chord in G?', 'Em', ['Am', 'E', 'Dm']),
        ask('What is the ii chord in D?', 'Em', ['E', 'F♯m', 'Bm']),
        ask('What is the V chord in A?', 'E', ['D', 'F♯m', 'G']),
        spelled('Spell a B diminished chord (vii° in C)', 'B', 'dim'),
      ]),
      L('g-progressions', 'Progressions', 'Roman numerals describe a song independently of its key, so you can move it to suit a singer. **I–V–vi–IV** and **I–IV–V** cover an enormous number of songs.', [
        ask('I–IV–V in the key of E is…', 'E A B', ['E G A', 'E F♯ G♯', 'E B C♯']),
        ask('I–V–vi–IV in the key of C is…', 'C G Am F', ['C F Am G', 'C G Em F', 'C Am F G']),
        ask('I–V–vi–IV in the key of G is…', 'G D Em C', ['G C Em D', 'G D Am C', 'G Em C D']),
        ask('G, C and D are I, IV and V in which key?', 'G', ['C', 'D', 'Em']),
        ask('A song goes Am F C G. In C major that is…', 'vi IV I V', ['ii IV I V', 'vi V I IV', 'i IV iii V']),
        ask('A 12-bar blues uses which chords?', 'I, IV and V', ['ii, V and I', 'I, vi and IV', 'i, ♭VII and ♭VI']),
      ]),
      L('g-signatures', 'Which key is it?', 'Each key has its own set of sharps or flats. Going **up a fifth** adds one sharp: C (none), G (1), D (2), A (3), E (4). Going the other way, F has one flat. This ring of keys is the **circle of fifths**.\n\nTo find a song\'s key, look for the chord that feels like home, often the first or last one.', [
        ask('How many sharps or flats does C major have?', 'None', ['One sharp', 'One flat', 'Two sharps']),
        ask('Which major key has one sharp?', 'G', ['F', 'D', 'A']),
        ask('Which major key has one flat?', 'F', ['G', 'B♭', 'C']),
        ask('Which major key has two sharps?', 'D', ['A', 'G', 'E']),
        ask('Which note is sharp in G major?', 'F♯', ['C♯', 'G♯', 'D♯']),
        ask('What is a fifth above D?', 'A', ['G', 'B', 'F♯']),
      ]),
    ]),
  ],
}
