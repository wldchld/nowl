import { useState } from 'preact/hooks'
import type { Course } from '../types'
import { findLesson, lessonStatus, nextLesson, partDone, partsOf } from '../lib/course'
import { buildPart, buildPractice, type Built } from '../lib/session'
import { sttAvailable } from '../lib/speech'
import { recordItems, settings, skipItems } from '../lib/state'
import { Icon } from './Icon'
import { CardList } from './cards'
import { Fretboard } from './Fretboard'
import { Speaker } from './exercises'
import { ReadingPage } from './Reading'
import { Session, type SessionResult } from './Session'

/** **bold** support for lesson notes */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</>
}

function Done({ result, title, sub, children }: { result: SessionResult; title: string; sub?: string; children: preact.ComponentChildren }) {
  const acc = result.answered ? Math.round(((result.answered - result.wrong) / result.answered) * 100) : 100
  const missed = Object.keys(result.errors).length
  return (
    <div class="page center">
      <div class="done-mark"><Icon name="check" size={34} /></div>
      <h1>{title}</h1>
      {sub && <p class="sub">{sub}</p>}
      <div class="figures">
        <div><b>{acc}%</b><span>correct</span></div>
        <div><b>{missed}</b><span>to see again</span></div>
      </div>
      <div class="stack">{children}</div>
    </div>
  )
}

export function LessonPage({ course, lessonId }: { course: Course; lessonId: string }) {
  const lesson = findLesson(course, lessonId)
  const [run, setRun] = useState<{ part: number; built: Built } | null>(null)
  const [done, setDone] = useState<{ part: number; result: SessionResult } | null>(null)

  if (!lesson) return <div class="page">Lesson not found. <a href="#/">Back</a></div>
  if (lesson.reading) return <ReadingPage course={course} lesson={lesson} />
  const parts = partsOf(lesson)

  const start = (part: number) => {
    setDone(null)
    setRun({ part, built: buildPart(course, parts[part], settings.value.speaking && sttAvailable) })
  }

  if (run) {
    return (
      <Session
        course={course}
        built={run.built}
        onQuit={() => setRun(null)}
        onDone={(r) => {
          recordItems(course.id, r.errors, r.touched)
          setDone({ part: run.part, result: r })
          setRun(null)
        }}
      />
    )
  }

  if (done) {
    const status = lessonStatus(course, lesson)
    const nextPart = parts.findIndex((p) => !partDone(course.id, p))
    const nxt = nextLesson(course, lesson.id)
    return (
      <Done
        result={done.result}
        title={status.complete ? 'Lesson complete' : `Part ${done.part + 1} of ${parts.length} done`}
        sub={lesson.title}
      >
        {nextPart >= 0 && (
          <button class="btn primary wide" type="button" onClick={() => start(nextPart)}>
            Continue with part {nextPart + 1}
          </button>
        )}
        {nextPart < 0 && nxt && (
          <a class="btn primary wide" href={`#/lesson/${course.id}/${nxt.id}`} onClick={() => setDone(null)}>
            Next: {nxt.title}
          </a>
        )}
        <a class="btn wide" href="#/practice">Practice</a>
        <a class="btn ghost wide" href="#/">Back to contents</a>
      </Done>
    )
  }

  const firstOpen = parts.findIndex((p) => !partDone(course.id, p))
  return (
    <div class="page">
      <a class="back" href="#/"><Icon name="back" size={18} /> Contents</a>
      <h1>{lesson.title}</h1>
      {lesson.note && (
        <div class="note">
          {lesson.note.split('\n\n').map((p, i) => (
            <p key={i}><Rich text={p} /></p>
          ))}
        </div>
      )}
      {lesson.diagram && <Fretboard dots={lesson.diagram} />}

      {parts.map((part, pi) => {
        const isDone = partDone(course.id, part)
        return (
          <section class={`part ${isDone ? 'is-done' : ''}`} key={pi}>
            <header>
              <h2>Part {pi + 1}</h2>
              <span class="status">{isDone ? 'Done' : pi === firstOpen ? 'Up next' : ''}</span>
            </header>
            {part[0].card ? (
              <CardList items={part} />
            ) : (
              <div class="phrases">
                {part.map((it) => (
                  <div class="phrase" key={it.id}>
                    <Speaker text={it.es} />
                    <div>
                      <div class="es">{it.es}</div>
                      <div class="en">{it.en}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button class={`btn ${pi === firstOpen ? 'primary' : ''} wide`} type="button" onClick={() => start(pi)}>
              {isDone ? 'Practice again' : `Start part ${pi + 1}`} <small>· about 2 min</small>
            </button>
          </section>
        )
      })}

      {firstOpen >= 0 && (
        <button
          class="btn ghost wide"
          type="button"
          onClick={() => {
            skipItems(course.id, lesson.items.map((i) => i.id))
            location.hash = '#/'
          }}
        >
          I already know this lesson
        </button>
      )}
    </div>
  )
}

export function PracticePage({ course }: { course: Course }) {
  const [built] = useState(() => buildPractice(course, settings.value.speaking && sttAvailable))
  const [result, setResult] = useState<SessionResult | null>(null)

  if (!built) {
    return (
      <div class="page center">
        <h1>Nothing to review yet</h1>
        <p class="sub">Finish a part of a lesson first. What you learn there comes back here when they are due.</p>
        <div class="stack"><a class="btn primary" href="#/">Go to contents</a></div>
      </div>
    )
  }
  if (result) {
    return (
      <Done result={result} title="Review done">
        <a class="btn primary wide" href="#/">Back to contents</a>
      </Done>
    )
  }
  return (
    <Session
      course={course}
      built={built}
      onQuit={() => (location.hash = '#/')}
      onDone={(r) => {
        recordItems(course.id, r.errors, r.touched)
        setResult(r)
      }}
    />
  )
}
