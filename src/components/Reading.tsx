import { useMemo, useState } from 'preact/hooks'
import type { Course, Lesson } from '../types'
import { nextLesson } from '../lib/course'
import { markDone } from '../lib/state'
import { shuffle } from '../lib/text'
import { readKey } from '../lib/course'
import { Icon } from './Icon'
import { Speaker } from './exercises'

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x))

/** A text followed by comprehension questions. Answers are marked straight away, no retries. */
export function ReadingPage({ course, lesson }: { course: Course; lesson: Lesson }) {
  const r = lesson.reading!
  const options = useMemo(() => r.qs.map((q) => shuffle([...q.right, ...q.wrong])), [lesson])
  const [showEn, setShowEn] = useState(false)
  const [picked, setPicked] = useState<string[][]>(() => r.qs.map(() => []))
  const [checked, setChecked] = useState<boolean[]>(() => r.qs.map(() => false))
  const [finished, setFinished] = useState(false)

  const set = <T,>(arr: T[], i: number, v: T) => arr.map((x, j) => (j === i ? v : x))
  const correct = r.qs.filter((q, i) => checked[i] && same(picked[i], q.right)).length
  const allChecked = checked.every(Boolean)
  const nxt = nextLesson(course, lesson.id)

  const pick = (qi: number, o: string) => {
    if (checked[qi]) return
    const multi = r.qs[qi].right.length > 1
    if (!multi) {
      setPicked(set(picked, qi, [o]))
      setChecked(set(checked, qi, true))
    } else {
      const cur = picked[qi]
      setPicked(set(picked, qi, cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]))
    }
  }

  if (finished) {
    return (
      <div class="page center">
        <div class="done-mark"><Icon name="check" size={34} /></div>
        <h1>Reading done</h1>
        <p class="sub">{lesson.title}</p>
        <div class="figures">
          <div><b>{correct}/{r.qs.length}</b><span>correct</span></div>
        </div>
        <div class="stack">
          {nxt && <a class="btn primary wide" href={`#/lesson/${course.id}/${nxt.id}`}>Next: {nxt.title}</a>}
          <a class="btn wide" href="#/">Back to contents</a>
        </div>
      </div>
    )
  }

  return (
    <div class="page">
      <a class="back" href="#/"><Icon name="back" size={18} /> Contents</a>
      <h1>{lesson.title}</h1>
      <p class="note">Read the text, then answer the questions. You can listen to it, or show the English if you get stuck.</p>

      <article class="reading">
        <div class="reading-tools">
          <Speaker text={r.es.replace(/\n+/g, ' ')} />
          <button class="btn ghost" type="button" onClick={() => setShowEn(!showEn)}>{showEn ? 'Hide English' : 'Show English'}</button>
        </div>
        {r.es.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}
        {showEn && <div class="reading-en">{r.en.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>}
      </article>

      {r.qs.map((q, qi) => {
        const multi = q.right.length > 1
        const done = checked[qi]
        return (
          <section class="question" key={qi}>
            <h2>{qi + 1}. {q.q}</h2>
            {multi && !done && <p class="sub">Choose all that apply.</p>}
            <div class="options">
              {options[qi].map((o, oi) => {
                const sel = picked[qi].includes(o)
                const isRight = q.right.includes(o)
                const cls = done ? (isRight ? 'right' : sel ? 'wrong' : 'dim') : sel ? 'selected' : ''
                return (
                  <button class={`option ${cls}`} type="button" key={o} onClick={() => pick(qi, o)}>
                    <span class="key">{'abcdef'[oi]}</span>
                    {o}
                  </button>
                )
              })}
            </div>
            {multi && !done && (
              <button class="btn wide" type="button" disabled={!picked[qi].length} onClick={() => setChecked(set(checked, qi, true))}>Check</button>
            )}
            {done && <p class={`verdict ${same(picked[qi], q.right) ? 'ok' : 'no'}`}>{same(picked[qi], q.right) ? 'Correct' : 'Not quite. The right answer is highlighted.'}</p>}
          </section>
        )
      })}

      <button
        class="btn primary wide"
        type="button"
        disabled={!allChecked}
        onClick={() => {
          markDone(course.id, readKey(lesson))
          setFinished(true)
        }}
      >
        {allChecked ? 'Finish' : `Answer all questions (${checked.filter(Boolean).length}/${r.qs.length})`}
      </button>
    </div>
  )
}
