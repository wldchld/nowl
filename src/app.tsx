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
  const parts = route.value.replace(/^#\/?/, '').split('/')
  // a lesson link names its own course (it may be bookmarked), everything else follows the switcher
  const wanted = parts[0] === 'lesson' ? parts[1] : settings.value.course
  const course = courses.find((c) => c.id === wanted) ?? courses[0]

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
            nowl<i>.</i> <small>{course.title}</small>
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
