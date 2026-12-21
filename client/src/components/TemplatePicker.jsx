import { useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { downloadJpg } from '../lib/downloadJpg.js'
import { canPlace } from '../lib/schedule.js'
import { TEMPLATES } from '../templates/index.js'

export default function TemplatePicker({ classes }) {
  const [selectedId, setSelectedId] = useState(TEMPLATES[0].id)
  const [subtitle, setSubtitle] = useState('')
  const previewRef = useRef(null)
  const download = useMutation({
    mutationFn: () =>
      downloadJpg(previewRef.current.querySelector('svg'), `schedule-${selectedId}.jpg`),
    networkMode: 'always',
  })

  const selected = TEMPLATES.find((template) => template.id === selectedId)
  const leftOut = classes.filter((item) => !canPlace(item)).length

  return (
    <section>
      <h2>Choose a template</h2>
      <div className="picker">
        <div className="preview" ref={previewRef} role="img" aria-label={`${selected.name} schedule`}>
          <selected.Component classes={classes} subtitle={subtitle} />
        </div>

        <div className="options">
          <div className="thumbnails">
            {TEMPLATES.map(({ id, name, Component }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === selectedId}
                onClick={() => setSelectedId(id)}
              >
                <span className="thumbnail" aria-hidden="true">
                  <Component classes={classes} subtitle={subtitle} />
                </span>
                {name}
              </button>
            ))}
          </div>

          {selected.hasSubtitle && (
            <label className="subtitle">
              Text under the title (optional)
              <input
                value={subtitle}
                maxLength={28}
                placeholder="3rd Year, 1st Semester"
                onChange={(event) => setSubtitle(event.target.value)}
              />
            </label>
          )}

          {leftOut > 0 && (
            <p className="hint">
              {leftOut === 1 ? '1 class isn’t' : `${leftOut} classes aren’t`} shown yet. Add the days
              and a valid time.
            </p>
          )}

          <button
            type="button"
            className="primary"
            onClick={() => download.mutate()}
            disabled={download.isPending || leftOut === classes.length}
          >
            {download.isPending ? 'Preparing…' : 'Download JPG'}
          </button>
          {download.isError && (
            <p role="alert">Couldn’t create the image. {download.error.message}</p>
          )}
        </div>
      </div>
    </section>
  )
}
