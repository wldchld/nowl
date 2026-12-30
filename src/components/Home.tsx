import type { Course } from '../types'
import { dueItems, learned, lessonStatus, nextLesson } from '../lib/course'
import { meta, patchSettings, progress } from '../lib/state'
import { courses } from '../courses'
import { Icon } from './Icon'

export function Home({ course }: { course: Course }) {
  void progress.value // re-render when progress changes
  const next = nextLesson(course)
  const due = dueItems(course).length
  const known = learned(course).length
  const [one, many] = course.noun ?? ['phrase', 'phrases']
  const lessons = course.units.flatMap((u) => u.lessons)
  const complete = lessons.filter((l) => lessonStatus(course, l).complete).length

  const staleBackup = Object.keys(progress.value.items).length >= 10 && Date.now() - meta.value.lastExport > 14 * 86400000

  return (
    <div class="page">
      <p class="motto">No hearts, no energy, just learning.</p>
      <nav class="courses" aria-label="Course">
        {courses.map((c) => (
          <button key={c.id} type="button" class={c.id === course.id ? 'on' : ''} aria-pressed={c.id === course.id} onClick={() => patchSettings({ course: c.id })}>
            {c.title}
          </button>
        ))}
      </nav>
      <p class="overview">
        {complete} of {lessons.length} lessons · {known} {many} learned
      </p>

      {staleBackup && (
        <a class="backup-nudge" href="#/settings">
          {meta.value.lastExport ? 'No backup for over two weeks.' : 'Progress is only on this device.'} Save or send a link →
        </a>
      )}

      <a class={`review ${due ? 'due' : ''}`} href="#/practice">
        <div>
          <b>Review</b>
          <span>{known === 0 ? 'Opens after your first lesson part' : due ? `${due} ${due === 1 ? `${one} is` : `${many} are`} due` : 'Nothing due. Practice your weakest'}</span>
        </div>
        <Icon name="chevron" />
      </a>

      {course.units.map((u, ui) => (
        <section class="unit" key={u.id}>
          <div class="eyebrow">Unit {String(ui + 1).padStart(2, '0')}</div>
          <h2>{u.title}</h2>
          <ul class="lessons">
            {u.lessons.map((l) => {
              const st = lessonStatus(course, l)
              return (
                <li key={l.id}>
                  <a href={`#/lesson/${course.id}/${l.id}`} class={`lesson-row ${next?.id === l.id ? 'next' : ''}`}>
                    <span class="title">{l.title}</span>
                    <span class="meta">
                      {st.complete ? 'Complete' : st.done ? `Part ${st.done + 1} next` : next?.id === l.id ? 'Start here' : l.reading ? 'Reading · about 3 min' : `${l.items.length} ${many}`}
                    </span>
                    <span class="segs" aria-label={`${st.done} of ${st.total} parts done`}>
                      {Array.from({ length: st.total }, (_, i) => (
                        <i key={i} class={i < st.done ? 'on' : ''} />
                      ))}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
