import { signal } from '@preact/signals'
import { courses } from './courses'
import { Home } from './components/Home'
import { LessonPage, PracticePage } from './components/Pages'
import { SettingsPage, flash, importCode } from './components/SettingsPage'
import { Icon } from './components/Icon'
import { settings } from './lib/state'

const route = signal(location.hash)
addEventListener('hashchange', () => {
  route.value = location.hash
  scrollTo(0, 0)
})

// A shared link like  https://app/#sync=CODE  imports progress, then cleans the URL
if (location.hash.startsWith('#sync=')) {
  importCode(location.hash)
  history.replaceState(null, '', location.pathname + location.search)
  route.value = ''
}

export function App() {
  const course = courses.find((c) => c.id === settings.value.course) ?? courses[0]
  const parts = route.value.replace(/^#\/?/, '').split('/')

  let page
  if (parts[0] === 'lesson') page = <LessonPage key={parts[2]} course={course} lessonId={parts[2]} />
  else if (parts[0] === 'practice') page = <PracticePage course={course} />
  else if (parts[0] === 'settings') page = <SettingsPage />
  else page = <Home course={course} />

  const inSession = parts[0] === 'practice'
  return (
    <>
      {!inSession && parts[0] !== 'lesson' && (
        <header class="topbar">
          <a href="#/" class="logo">
            stepwise<i>.</i> <small>{course.title}</small>
          </a>
          <a href="#/settings" class="icon-btn" aria-label="Settings and sync"><Icon name="sliders" /></a>
        </header>
      )}
      {page}
      {flash.value && (
        <div class="toast" onClick={() => (flash.value = '')}>
          {flash.value}
        </div>
      )}
    </>
  )
}
