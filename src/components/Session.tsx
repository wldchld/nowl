import { useEffect, useRef, useState } from 'preact/hooks'
import type { Course } from '../types'
import { indexOf } from '../lib/course'
import { needsAudio, retryEx, textOnly, type Built, type Ex } from '../lib/session'
import { say } from '../lib/speech'
import { settings } from '../lib/state'
import { Icon } from './Icon'
import { CardEx } from './cards'
import { Bank, Cloze, Intro, Match, MC, Speak, Type, type ExResult } from './exercises'

export interface SessionResult {
  errors: Record<string, number>
  touched: string[]
  answered: number
  wrong: number
}

export function Session({ course, built, onDone, onQuit }: { course: Course; built: Built; onDone: (r: SessionResult) => void; onQuit: () => void }) {
  const [queue, setQueue] = useState<Ex[]>(built.queue)
  const [i, setI] = useState(0)
  const [res, setRes] = useState<ExResult | null>(null)
  const errors = useRef<Record<string, number>>({})
  const retries = useRef<Record<string, number>>({})
  const counts = useRef({ answered: 0, wrong: 0 })
  const resRef = useRef(res)
  resRef.current = res

  // Silent mode: from the "Can't listen now" button, or the Listening setting being off
  const [silent, setSilent] = useState(!settings.value.listening)
  const ex = silent ? textOnly(queue[i]) : queue[i]

  const next = () => {
    if (i + 1 >= queue.length) {
      onDone({ errors: errors.current, touched: built.touched, ...counts.current })
    } else {
      setI(i + 1)
      setRes(null)
    }
  }

  const handleResult = (r: ExResult) => {
    setRes(r)
    counts.current.answered++
    const itemIds = r.failed ?? (!r.correct && 'item' in ex ? [ex.item.id] : [])
    if (!r.correct) counts.current.wrong++
    for (const id of itemIds) {
      errors.current[id] = (errors.current[id] ?? 0) + 1
      const item = indexOf(course).byId.get(id)
      // Re-ask missed items a few steps later (at most twice per item)
      if (item && (retries.current[id] ?? 0) < 2) {
        retries.current[id] = (retries.current[id] ?? 0) + 1
        setQueue((q) => {
          const c = [...q]
          c.splice(Math.min(i + 4, c.length), 0, retryEx(course, item))
          return c
        })
      }
    }
    if (r.speak && settings.value.autoplay && !silent) setTimeout(() => say(r.speak!), 250)
  }

  const skip = () => next()

  // Enter = continue (when showing feedback or an intro card)
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.defaultPrevented || e.target instanceof HTMLButtonElement) return
      if (resRef.current || ex?.kind === 'intro') next()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const locked = res !== null
  const props = { locked, onResult: handleResult, onSkip: skip, onNoAudio: () => setSilent(true) }
  const pct = Math.round((i / queue.length) * 100)

  return (
    <div class="session">
      <div class="session-top">
        <button class="icon-btn" onClick={onQuit} aria-label="Quit" type="button">
          <Icon name="close" />
        </button>
        <div class="progressbar">
          <div style={{ width: `${pct}%` }} />
        </div>
        <span class="count">{Math.min(i + 1, queue.length)}/{queue.length}</span>
      </div>
      <div class="session-body" key={`${i}-${silent && needsAudio(queue[i])}`}>
        {ex.kind === 'intro' && <Intro ex={ex} />}
        {ex.kind === 'mc' && <MC ex={ex} {...props} />}
        {ex.kind === 'bank' && <Bank ex={ex} {...props} />}
        {ex.kind === 'type' && <Type ex={ex} {...props} />}
        {ex.kind === 'match' && <Match ex={ex} {...props} />}
        {ex.kind === 'speak' && <Speak ex={ex} {...props} />}
        {ex.kind === 'cloze' && <Cloze ex={ex} {...props} />}
        {ex.kind === 'card' && <CardEx ex={ex} {...props} />}
      </div>
      <div class={`session-foot ${res ? (res.correct ? 'good' : 'bad') : ''}`}>
        {ex.kind === 'intro' ? (
          <button class="btn primary wide" onClick={next} type="button">
            Continue
          </button>
        ) : res ? (
          <>
            <div class="fb-text">
              <b>{res.msg ?? (res.correct ? 'Correct!' : 'Not quite')}</b>
              {res.show && <div class="fb-answer">{res.show}</div>}
            </div>
            <button class={`btn ${res.correct ? 'primary' : 'danger'}`} onClick={next} type="button">
              Continue
            </button>
          </>
        ) : null}
      </div>
    </div>
  )
}
