import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import ClassTable from '../components/ClassTable.jsx'
import WeeklyTemplate from '../components/WeeklyTemplate.jsx'
import { parseSchedule } from '../lib/parseSchedule.js'

async function readSchedule(file) {
  if (!file.type.startsWith('image/')) {
    throw new Error('That file is not an image. Choose a PNG or JPG.')
  }
  // Loaded on first use because the OCR code is large.
  const { recognize } = await import('../lib/ocr.js')
  const items = await recognize(file)
  return { items, classes: parseSchedule(items) }
}

export default function UploadPage() {
  const [preview, setPreview] = useState(null)
  const upload = useMutation({
    mutationFn: readSchedule,
    networkMode: 'always', // OCR runs on this device, so don't pause it when offline
  })

  const { items = [], classes = [] } = upload.data ?? {}

  function handleFile(file) {
    if (!file || upload.isPending) return
    if (preview) URL.revokeObjectURL(preview)
    setPreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : null)
    upload.mutate(file)
  }

  return (
    <main className="upload-page">
      <h1>Upload your schedule</h1>
      <p>Your image is read on this device and is never uploaded to a server.</p>

      <label
        className="dropzone"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          handleFile(event.dataTransfer.files[0])
        }}
      >
        <input
          type="file"
          accept="image/*"
          disabled={upload.isPending}
          onChange={(event) => {
            handleFile(event.target.files[0])
            event.target.value = '' // lets the same file be chosen again
          }}
        />
        {preview ? (
          <img src={preview} alt="Your schedule" />
        ) : (
          <span>Choose an image or drop it here</span>
        )}
      </label>

      <div role="status">
        {upload.isPending && <p>Reading your schedule. The first time can take a while.</p>}
        {upload.isSuccess && classes.length > 0 && <p>Found {classes.length} classes.</p>}
        {upload.isSuccess && classes.length === 0 && (
          <p>
            Found {items.length} pieces of text, but no class list. Only schedules with one subject
            per row work for now.
          </p>
        )}
      </div>
      {upload.isError && (
        <p role="alert">Couldn't read the schedule. {upload.error.message}</p>
      )}

      {classes.length > 0 && <ClassTable classes={classes} />}
      <WeeklyTemplate classes={classes} />
      {classes.length === 0 && items.length > 0 && (
        <ul className="results">
          {items.map((item, i) => (
            <li key={i}>{item.text}</li>
          ))}
        </ul>
      )}
    </main>
  )
}
