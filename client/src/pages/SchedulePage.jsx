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
    <div className="mx-auto max-w-7xl px-3 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="font-[Shrikhand] text-5xl text-primary sm:text-6xl">Schedulizer</h1>
        <p className="mt-2 text-lg">Turn your class schedule into a wallpaper.</p>
      </header>
      <main className="grid gap-6">
        <Upload
          hasClasses={hasClasses}
          onClasses={(found) => setClasses(found.map(createClass))}
          onStartBlank={() => setClasses([createClass()])}
        />
        {hasClasses && <ScheduleEditor classes={classes} onChange={setClasses} />}
        {hasClasses && <TemplatePicker classes={classes} />}
      </main>
    </div>
  )
}
