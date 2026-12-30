import type { Dot } from '../types'
import { STRING_NAMES } from '../courses/guitar/theory'

export type Mark = Dot & { tone?: 'ask' | 'good' | 'bad' }

/** Neck diagram. With `tapString`, the frets of that string are buttons. */
export function Fretboard({ dots, tapString, onTap, locked }: { dots: Mark[]; tapString?: number; onTap?: (fret: number) => void; locked?: boolean }) {
  const last = Math.max(12, ...dots.map((d) => d.f))
  const frets = Array.from({ length: last + 1 }, (_, f) => f)
  const marked = [3, 5, 7, 9, 12, 15]
  return (
    <div class="fretboard" style={{ '--frets': last }}>
      {[1, 2, 3, 4, 5, 6].map((s) => [
        <span class="sname" key={`n${s}`}>{s === 1 ? 'e' : STRING_NAMES[s].slice(-1)}</span>,
        ...frets.map((f) => {
          const d = dots.find((d) => d.s === s && d.f === f)
          const cls = `fret ${f === 0 ? 'open' : ''}`
          const dot = d && <span class={`dot ${d.root ? 'root' : ''} ${d.tone ?? ''}`}>{d.label}</span>
          return tapString === s ? (
            <button key={`${s}.${f}`} type="button" class={cls} disabled={locked} onClick={() => onTap?.(f)} aria-label={`Fret ${f}`}>
              {dot}
            </button>
          ) : (
            <span key={`${s}.${f}`} class={cls}>{dot}</span>
          )
        }),
      ])}
      <span />
      {frets.map((f) => (
        <span key={f} class={`fnum ${marked.includes(f) ? 'mark' : ''}`}>{f}</span>
      ))}
    </div>
  )
}
