import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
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

export default function Upload({ hasClasses, onClasses, onStartBlank }) {
  const [preview, setPreview] = useState(null)
  const upload = useMutation({
    mutationFn: readSchedule,
    networkMode: 'always', // OCR runs on this device, so don't pause it when offline
    onSuccess: ({ classes }) => {
      if (classes.length > 0) onClasses(classes)
    },
  })
  const { items = [], classes = [] } = upload.data ?? {}

  function handleFile(file) {
    if (!file || upload.isPending) return
    if (hasClasses && !window.confirm('Replace the classes in your table with this image?')) return
    if (preview) URL.revokeObjectURL(preview)
    setPreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : null)
    upload.mutate(file)
  }

  return (
    <section>
      <h2>Upload your schedule</h2>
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
        {preview && <img src={preview} alt="Your schedule" />}
        <span>
          <strong>{preview ? 'Choose another image' : 'Choose an image'}</strong> or drop it here
        </span>
      </label>

      <div role="status">
        {upload.isPending && <p>Reading your schedule. The first time can take a while.</p>}
        {upload.isSuccess && classes.length > 0 && (
          <p>Found {classes.length} classes. Check them below.</p>
        )}
        {upload.isSuccess && classes.length === 0 && (
          <p>
            This layout can’t be read automatically yet. Only lists with one subject per row work, so
            add your classes by hand.
          </p>
        )}
      </div>
      {upload.isError && (
        <p role="alert">Couldn’t read the schedule. {upload.error.message}</p>
      )}
      {upload.isSuccess && classes.length === 0 && items.length > 0 && (
        <details>
          <summary>Show the text found in your image</summary>
          <p>{items.map((item) => item.text).join(' · ')}</p>
        </details>
      )}

      {!hasClasses && (
        <button type="button" className="secondary" onClick={onStartBlank} disabled={upload.isPending}>
          Start blank
        </button>
      )}
      <p className="hint">Your image is read on this device and is never uploaded to a server.</p>
    </section>
  )
}
