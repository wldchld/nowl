import { useEffect, useMemo, useState } from 'preact/hooks'
import type { Item } from '../types'
import type { Ex } from '../lib/session'
import { pluck, pluckAvailable } from '../lib/pluck'
import { shuffle } from '../lib/text'
import { CHROMA, midiAt, noteAt, pitch } from '../courses/guitar/theory'
import { Fretboard, type Mark } from './Fretboard'
import { Icon } from './Icon'
import type { ExResult } from './exercises'

/** What a card sounds like, if it has a sound */
function soundOf({ card }: Item): number[] | undefined {
  if (!card) return
  if (card.kind === 'name') return [midiAt(card.string, card.fret)]
  if (card.kind === 'find') return [midiAt(card.string, (pitch(card.note) - (midiAt(card.string, 0) % 12) + 12) % 12)]
  return card.play
}

function Play({ notes }: { notes?: number[] }) {
  if (!notes || !pluckAvailable) return null
  return (
    <button class="speaker" type="button" aria-label="Play" onClick={() => pluck(notes)}>
      <Icon name="volume" />
    </button>
  )
}

/** Question and answer side by side, for reading before being asked */
export function CardList({ items }: { items: Item[] }) {
  const positions: Mark[] = items.flatMap(({ card, es }) => (card?.kind === 'name' ? [{ s: card.string, f: card.fret, label: es.split('/')[0] }] : []))
  return (
    <div class="facts">
      {positions.length > 0 && <Fretboard dots={positions} />}
      <div class="phrases">
        {items.map((it) => (
          <div class="phrase" key={it.id}>
            <Play notes={soundOf(it)} />
            <div class="fact">
              <div class="en">{it.en}</div>
              {it.card?.kind === 'choice' && it.card.dots && <Fretboard dots={it.card.dots} />}
              <div class="es">{it.es}</div>
              {it.tip && <div class="en">{it.tip}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

interface Props {
  ex: Extract<Ex, { kind: 'card' }>
  onResult: (r: ExResult) => void
  locked: boolean
}

export function CardEx({ ex, onResult, locked }: Props) {
  const { item } = ex
  const card = item.card!
  /** what was picked: option text, or fret number as text */
  const [sel, setSel] = useState<string | null>(null)
  const [chosen, setChosen] = useState<number[]>([])
  const options = useMemo(() => (card.kind === 'choice' ? shuffle([item.es, ...card.wrong]) : card.kind === 'name' ? CHROMA : []), [item])
  const tiles = useMemo(() => (card.kind === 'order' ? shuffle([...card.tokens, ...card.extra]) : []), [item])

  const finish = (correct: boolean) => {
    const notes = soundOf(item)
    if (notes) pluck(notes)
    onResult({ correct, show: [`${item.en}: ${item.es}`, item.tip].filter(Boolean).join('. ') })
  }
  const pick = (value: string, correct: boolean) => {
    if (locked || sel !== null) return
    setSel(value)
    finish(correct)
  }
  const check = () => {
    if (card.kind === 'order' && !locked) finish(chosen.map((i) => tiles[i]).join('|') === card.tokens.join('|'))
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (card.kind === 'choice') {
        const o = options[Number(e.key) - 1]
        if (o) pick(o, o === item.es)
      }
      if (card.kind === 'order' && !locked) {
        if (e.key === 'Enter' && chosen.length && !(e.target instanceof HTMLButtonElement)) {
          e.preventDefault() // so the Continue shortcut ignores this same keypress
          check()
        }
        if (e.key === 'Backspace') setChosen((c) => c.slice(0, -1))
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const state = (o: string) => (sel === null ? '' : o === item.es ? 'right' : o === sel ? 'wrong' : 'dim')

  if (card.kind === 'choice' || card.kind === 'name') {
    const naming = card.kind === 'name'
    return (
      <div class="ex">
        <h2 class="instr">{naming ? 'Which note is this?' : 'Choose one'}</h2>
        <div class="prompt">
          {!naming && <span class="prompt-text">{item.en}</span>}
          {/* playing a "name the note" or interval card gives nothing away unless you have perfect pitch */}
          <Play notes={soundOf(item)} />
        </div>
        {naming && <Fretboard dots={[{ s: card.string, f: card.fret, label: '?', tone: 'ask' }]} />}
        {card.kind === 'choice' && card.dots && <Fretboard dots={card.dots} />}
        <div class={naming ? 'notes-grid' : 'options'}>
          {options.map((o, i) => (
            <button key={o} type="button" class={`option ${state(o)}`} onClick={() => pick(o, o === item.es)}>
              {!naming && <span class="key">{i + 1}</span>}
              {o}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (card.kind === 'find') {
    const fits = (f: number) => pitch(noteAt(card.string, f)) === pitch(card.note)
    const marks: Mark[] = !locked
      ? []
      : [
          ...Array.from({ length: 13 }, (_, f) => f)
            .filter(fits)
            .map((f): Mark => ({ s: card.string, f, label: card.note.split('/')[0], tone: 'good' })),
          ...(sel !== null && !fits(Number(sel)) ? [{ s: card.string, f: Number(sel), label: noteAt(card.string, Number(sel)).split('/')[0], tone: 'bad' } as Mark] : []),
        ]
    return (
      <div class="ex">
        <h2 class="instr">Tap the fret</h2>
        <div class="prompt"><span class="prompt-text">{item.en}</span></div>
        <Fretboard dots={marks} tapString={card.string} locked={locked} onTap={(f) => pick(String(f), fits(f))} />
      </div>
    )
  }

  return (
    <div class="ex">
      <h2 class="instr">Tap in order</h2>
      <div class="prompt"><span class="prompt-text">{item.en}</span></div>
      <div class="answer-line">
        {chosen.map((i) => (
          <button key={i} class="token" type="button" onClick={() => !locked && setChosen((c) => c.filter((x) => x !== i))}>
            {tiles[i]}
          </button>
        ))}
      </div>
      <div class="bank">
        {tiles.map((t, i) => (
          <button key={i} type="button" class={`token ${chosen.includes(i) ? 'used' : ''}`} disabled={chosen.includes(i)} onClick={() => !locked && setChosen((c) => [...c, i])}>
            {t}
          </button>
        ))}
      </div>
      {!locked && (
        <button class="btn primary wide" type="button" disabled={!chosen.length} onClick={check}>
          Check
        </button>
      )}
    </div>
  )
}
