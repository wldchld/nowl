import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import type { Item } from '../types'
import type { Ex } from '../lib/session'
import { listenOnce, say, scoreSpeech, sttAvailable, ttsAvailable } from '../lib/speech'
import { judge, norm, shuffle } from '../lib/text'
import { Icon } from './Icon'
import { CardList } from './cards'

export interface ExResult {
  correct: boolean
  /** headline override, e.g. "Almost!" */
  msg?: string
  /** the correct answer shown below the headline */
  show?: string
  /** Spanish text to read aloud after answering */
  speak?: string
  /** for multi-item exercises: item ids that were missed */
  failed?: string[]
}

interface Props<T extends Ex> {
  ex: T
  onResult: (r: ExResult) => void
  onSkip: () => void
  /** turn this and all remaining listening exercises into text ones */
  onNoAudio: () => void
  locked: boolean
}

function NoAudio({ onNoAudio }: { onNoAudio: () => void }) {
  return (
    <button class="btn ghost" onClick={onNoAudio} type="button">
      <Icon name="mute" size={18} /> Can't listen now
    </button>
  )
}

export function Speaker({ text, slow, big }: { text: string; slow?: boolean; big?: boolean }) {
  if (!ttsAvailable) return null
  return (
    <button class={`speaker ${big ? 'big' : ''}`} onClick={() => say(text, slow)} aria-label={slow ? 'Play slowly' : 'Play'} type="button">
      {slow ? <span class="slow">slow</span> : <Icon name="volume" size={big ? 26 : 20} />}
    </button>
  )
}

const full = (i: Item) => `${i.es} — ${i.en}`

// ---------------- intro ----------------
export function Intro({ ex }: { ex: Extract<Ex, { kind: 'intro' }> }) {
  return (
    <div class="ex">
      <h2 class="instr">New</h2>
      {ex.items[0].card ? <CardList items={ex.items} /> : <div class="intro-list">
        {ex.items.map((it) => (
          <div class="intro-card" key={it.id}>
            <Speaker text={it.es} />
            <div class="intro-text">
              <div class="es">{it.es}</div>
              <div class="en">{it.en}</div>
              {it.tip && <div class="tip">{it.tip}</div>}
            </div>
          </div>
        ))}
      </div>}
    </div>
  )
}

// ---------------- multiple choice ----------------
export function MC({ ex, onResult, onNoAudio, locked }: Props<Extract<Ex, { kind: 'mc' }>>) {
  const [sel, setSel] = useState<string | null>(null)
  const isAudio = ex.prompt === 'audio'

  useEffect(() => {
    if (isAudio) say(ex.item.es)
  }, [])

  const pick = (opt: string) => {
    if (locked || sel !== null) return
    setSel(opt)
    onResult({ correct: opt === ex.answer, show: full(ex.item), speak: ex.item.es })
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (n >= 1 && n <= ex.options.length) pick(ex.options[n - 1])
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const instr =
    ex.optionLang === 'en' ? (isAudio ? 'What do you hear?' : 'What does this mean?') : isAudio ? 'Which one did you hear?' : 'How do you say this in Spanish?'

  return (
    <div class="ex">
      <h2 class="instr">{instr}</h2>
      <div class="prompt">
        {isAudio ? (
          <>
            <Speaker text={ex.item.es} big />
            <Speaker text={ex.item.es} slow big />
          </>
        ) : ex.prompt === 'es' ? (
          <>
            <Speaker text={ex.item.es} />
            <span class="prompt-text">{ex.item.es}</span>
          </>
        ) : (
          <span class="prompt-text">{ex.item.en}</span>
        )}
      </div>
      <div class="options">
        {ex.options.map((o, i) => {
          const state = sel === null ? '' : o === ex.answer ? 'right' : o === sel ? 'wrong' : 'dim'
          return (
            <button key={o} class={`option ${state}`} onClick={() => pick(o)} type="button">
              <span class="key">{i + 1}</span>
              {o}
            </button>
          )
        })}
      </div>
      {isAudio && !locked && sel === null && <NoAudio onNoAudio={onNoAudio} />}
    </div>
  )
}

// ---------------- word bank ----------------
export function Bank({ ex, onResult, locked }: Props<Extract<Ex, { kind: 'bank' }>>) {
  const [chosen, setChosen] = useState<number[]>([])
  const toggle = (i: number) => {
    if (locked) return
    setChosen((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))
  }
  const check = () => {
    const answer = chosen.map((i) => ex.tokens[i]).join(' ')
    const ok = ex.accepted.some((a) => norm(a) === norm(answer))
    onResult({ correct: ok, show: ex.item.es, speak: ex.item.es })
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !locked && chosen.length && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        check()
      }
      if (e.key === 'Backspace' && !locked) setChosen((c) => c.slice(0, -1))
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })
  return (
    <div class="ex">
      <h2 class="instr">Write this in Spanish</h2>
      <div class="prompt">
        <span class="prompt-text">{ex.item.en}</span>
      </div>
      <div class="answer-line">
        {chosen.map((i) => (
          <button key={i} class="token" onClick={() => toggle(i)} type="button">
            {ex.tokens[i]}
          </button>
        ))}
      </div>
      <div class="bank">
        {ex.tokens.map((t, i) => (
          <button key={i} class={`token ${chosen.includes(i) ? 'used' : ''}`} onClick={() => toggle(i)} disabled={chosen.includes(i)} type="button">
            {t}
          </button>
        ))}
      </div>
      {!locked && (
        <button class="btn primary wide" disabled={!chosen.length} onClick={check} type="button">
          Check
        </button>
      )}
    </div>
  )
}

// ---------------- typing ----------------
export function Type({ ex, onResult, onNoAudio, locked }: Props<Extract<Ex, { kind: 'type' }>>) {
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const listen = ex.mode === 'listen'

  useEffect(() => {
    if (listen) say(ex.item.es)
    input.current?.focus()
  }, [])

  const submit = (giveUp = false) => {
    if (locked) return
    const v = giveUp ? 'no' : judge(text, [ex.item.es, ...ex.item.alts])
    if (v === 'ok') onResult({ correct: true, show: ex.item.es === text.trim() ? undefined : ex.item.es, speak: ex.item.es })
    else if (v === 'typo') onResult({ correct: true, msg: 'Almost! Watch the spelling', show: ex.item.es, speak: ex.item.es })
    else onResult({ correct: false, show: full(ex.item), speak: ex.item.es })
  }

  return (
    <div class="ex">
      <h2 class="instr">{listen ? 'Type what you hear' : 'Write this in Spanish'}</h2>
      <div class="prompt">
        {listen ? (
          <>
            <Speaker text={ex.item.es} big />
            <Speaker text={ex.item.es} slow big />
          </>
        ) : (
          <span class="prompt-text">{ex.item.en}</span>
        )}
      </div>
      <input
        ref={input}
        class="text-input"
        value={text}
        disabled={locked}
        onInput={(e) => setText((e.target as HTMLInputElement).value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && text.trim()) {
            e.preventDefault() // mark handled so the Continue shortcut ignores this same keypress
            submit()
          }
        }}
        placeholder="Type in Spanish"
        autocomplete="off"
        autocapitalize="off"
        autocorrect="off"
        spellcheck={false}
        lang="es"
      />
      {listen && !locked && <NoAudio onNoAudio={onNoAudio} />}
      {!locked && (
        <div class="row">
          <button class="btn ghost" onClick={() => submit(true)} type="button">
            I don't know
          </button>
          <button class="btn primary" disabled={!text.trim()} onClick={() => submit()} type="button">
            Check
          </button>
        </div>
      )}
    </div>
  )
}

// ---------------- verb gap-fill ----------------
export function Cloze({ ex, onResult, locked }: Props<Extract<Ex, { kind: 'cloze' }>>) {
  const c = ex.item.cloze!
  const [text, setText] = useState('')
  const [sel, setSel] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const typing = ex.mode === 'type'

  useEffect(() => {
    if (typing) input.current?.focus()
  }, [])

  const finish = (v: 'ok' | 'typo' | 'no') => {
    if (v === 'ok') onResult({ correct: true, show: text.trim() === c.answer || !typing ? undefined : ex.item.es, speak: ex.item.es })
    else if (v === 'typo') onResult({ correct: true, msg: 'Almost! Watch the spelling', show: ex.item.es, speak: ex.item.es })
    else onResult({ correct: false, show: full(ex.item), speak: ex.item.es })
  }
  const pick = (o: string) => {
    if (locked || sel !== null) return
    setSel(o)
    finish(norm(o) === norm(c.answer) ? 'ok' : 'no')
  }
  const submit = (giveUp = false) => {
    if (!locked) finish(giveUp ? 'no' : judge(text, [c.answer]))
  }

  useEffect(() => {
    if (typing) return
    const h = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (n >= 1 && n <= ex.options.length) pick(ex.options[n - 1])
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <div class="ex">
      <h2 class="instr">{typing ? 'Type the missing verb' : 'Which form fits?'}</h2>
      <div class="prompt">
        <span class="prompt-text">
          {c.before}
          <span class={`blank ${locked ? 'filled' : ''}`}>{locked ? c.answer : '\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0'}</span>
          {c.after}
        </span>
      </div>
      <div class="sub">{ex.item.en} · verb: <b>{c.verb}</b></div>
      {typing ? (
        <>
          <input
            ref={input}
            class="text-input"
            value={text}
            disabled={locked}
            onInput={(e) => setText((e.target as HTMLInputElement).value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && text.trim()) {
                e.preventDefault()
                submit()
              }
            }}
            placeholder="Type the form"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck={false}
            lang="es"
          />
          {!locked && (
            <div class="row">
              <button class="btn ghost" onClick={() => submit(true)} type="button">I don't know</button>
              <button class="btn primary" disabled={!text.trim()} onClick={() => submit()} type="button">Check</button>
            </div>
          )}
        </>
      ) : (
        <div class="options">
          {ex.options.map((o, i) => {
            const state = sel === null ? '' : norm(o) === norm(c.answer) ? 'right' : o === sel ? 'wrong' : 'dim'
            return (
              <button key={o} class={`option ${state}`} onClick={() => pick(o)} type="button">
                <span class="key">{i + 1}</span>
                {o}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ---------------- match pairs ----------------
export function Match({ ex, onResult, locked }: Props<Extract<Ex, { kind: 'match' }>>) {
  const right = useMemo(() => shuffle(ex.items), [ex])
  const [selL, setSelL] = useState<string | null>(null)
  const [selR, setSelR] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [flash, setFlash] = useState<string | null>(null)
  const failed = useRef<Set<string>>(new Set())

  const attempt = (l: string, r: string) => {
    if (l === r) {
      const nd = [...done, l]
      setDone(nd)
      if (nd.length === ex.items.length) {
        const f = [...failed.current]
        onResult({ correct: f.length === 0, msg: f.length ? 'Done, but a few slipped' : 'Perfect!', failed: f })
      }
    } else {
      failed.current.add(l)
      failed.current.add(r)
      setFlash(l + '|' + r)
      setTimeout(() => setFlash(null), 450)
    }
    setSelL(null)
    setSelR(null)
  }

  const pickL = (id: string, es: string) => {
    if (locked || done.includes(id)) return
    say(es)
    setSelL(id)
    if (selR) attempt(id, selR)
  }
  const pickR = (id: string) => {
    if (locked || done.includes(id)) return
    setSelR(id)
    if (selL) attempt(selL, id)
  }

  return (
    <div class="ex">
      <h2 class="instr">Match the pairs</h2>
      <div class="match">
        <div class="col">
          {ex.items.map((it) => (
            <button
              key={it.id}
              type="button"
              class={`option ${done.includes(it.id) ? 'dim' : ''} ${selL === it.id ? 'selected' : ''} ${flash?.startsWith(it.id + '|') ? 'wrong' : ''}`}
              onClick={() => pickL(it.id, it.es)}
            >
              {it.es}
            </button>
          ))}
        </div>
        <div class="col">
          {right.map((it) => (
            <button
              key={it.id}
              type="button"
              class={`option ${done.includes(it.id) ? 'dim' : ''} ${selR === it.id ? 'selected' : ''} ${flash?.endsWith('|' + it.id) ? 'wrong' : ''}`}
              onClick={() => pickR(it.id)}
            >
              {it.en}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------- speaking ----------------
export function Speak({ ex, onResult, onSkip, locked }: Props<Extract<Ex, { kind: 'speak' }>>) {
  const [state, setState] = useState<'idle' | 'listening' | 'error'>('idle')
  const [msg, setMsg] = useState('')

  const go = async () => {
    if (locked || state === 'listening') return
    setState('listening')
    setMsg('')
    try {
      const alts = await listenOnce()
      const score = scoreSpeech(alts, [ex.item.es, ...ex.item.alts])
      const ok = score >= 0.8
      onResult({ correct: ok, msg: ok ? 'Nice!' : 'Not quite. Heard: "' + alts[0] + '"', show: ex.item.es, speak: ok ? undefined : ex.item.es })
      setState('idle')
    } catch (e) {
      const code = (e as Error).message
      setState('error')
      setMsg(
        code === 'not-allowed' || code === 'service-not-allowed'
          ? 'Microphone blocked. Allow it in the browser, or skip.'
          : code === 'no-speech'
            ? "Didn't catch that. Try again."
            : 'Speech recognition failed (' + code + ').',
      )
    }
  }

  return (
    <div class="ex">
      <h2 class="instr">Say this out loud</h2>
      <div class="prompt">
        <Speaker text={ex.item.es} />
        <span class="prompt-text">{ex.item.es}</span>
      </div>
      <div class="sub">{ex.item.en}</div>
      {!locked && (
        <>
          <button class={`mic ${state === 'listening' ? 'live' : ''}`} onClick={go} type="button" disabled={!sttAvailable}>
            <Icon name="mic" size={34} />
          </button>
          <div class="sub">{!sttAvailable ? 'Speech recognition is not supported in this browser.' : state === 'listening' ? 'Listening…' : msg || 'Tap and speak'}</div>
          <button class="btn ghost" onClick={onSkip} type="button">
            Skip
          </button>
        </>
      )}
    </div>
  )
}
