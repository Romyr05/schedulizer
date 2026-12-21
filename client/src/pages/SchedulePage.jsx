import { useState } from 'react'
import ScheduleEditor from '../components/ScheduleEditor.jsx'
import TemplatePicker from '../components/TemplatePicker.jsx'
import Upload from '../components/Upload.jsx'
import { createClass } from '../lib/schedule.js'

export default function SchedulePage() {
  // The one list of classes. The table edits it and every template draws from it.
  const [classes, setClasses] = useState([])
  const hasClasses = classes.length > 0

  return (
    <>
      <header>
        <h1>Schedulizer</h1>
        <p>Turn your class schedule into a wallpaper.</p>
      </header>
      <main>
        <Upload
          hasClasses={hasClasses}
          onClasses={(found) => setClasses(found.map(createClass))}
          onStartBlank={() => setClasses([createClass()])}
        />
        {hasClasses && <ScheduleEditor classes={classes} onChange={setClasses} />}
        {hasClasses && <TemplatePicker classes={classes} />}
      </main>
    </>
  )
}
