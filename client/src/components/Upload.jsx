import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
  const [waitingFile, setWaitingFile] = useState(null) // chosen, but not confirmed yet
  const upload = useMutation({
    mutationFn: readSchedule,
    networkMode: 'always', // OCR runs on this device, so don't pause it when offline
    onSuccess: ({ classes }) => {
      if (classes.length > 0) onClasses(classes)
    },
  })
  const { items = [], classes = [] } = upload.data ?? {}

  function read(file) {
    if (preview) URL.revokeObjectURL(preview)
    setPreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : null)
    upload.mutate(file)
  }

  function handleFile(file) {
    if (!file || upload.isPending) return
    if (hasClasses) setWaitingFile(file)
    else read(file)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">
          <h2>Upload your schedule</h2>
        </CardTitle>
        <CardDescription>
          Your image is read on this device and is never uploaded to a server.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-4">
        <label
          data-dropzone
          className="grid min-h-44 cursor-pointer place-content-center justify-items-center gap-3 rounded-xl border-2 border-dashed border-input p-4 text-center text-base hover:border-primary hover:bg-accent focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/50"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault()
            handleFile(event.dataTransfer.files[0])
          }}
        >
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={upload.isPending}
            onChange={(event) => {
              handleFile(event.target.files[0])
              event.target.value = '' // lets the same file be chosen again
            }}
          />
          {preview && <img src={preview} alt="Your schedule" className="max-h-64 max-w-full" />}
          <span>
            <strong>{preview ? 'Choose another image' : 'Choose an image'}</strong> or drop it here
          </span>
        </label>

        <div role="status" className="text-base empty:hidden">
          {upload.isPending && 'Reading your schedule. The first time can take a while.'}
          {upload.isSuccess &&
            classes.length > 0 &&
            `Found ${classes.length} classes. Check them below.`}
          {upload.isSuccess &&
            classes.length === 0 &&
            'This layout can’t be read automatically yet. Only lists with one subject per row work, so add your classes by hand.'}
        </div>

        {upload.isError && (
          <Alert variant="destructive">
            <AlertTitle>Couldn’t read the schedule</AlertTitle>
            <AlertDescription>{upload.error.message}</AlertDescription>
          </Alert>
        )}

        {upload.isSuccess && classes.length === 0 && items.length > 0 && (
          <details>
            <summary className="cursor-pointer">Show the text found in your image</summary>
            <p className="mt-2 text-muted-foreground">
              {items.map((item) => item.text).join(' · ')}
            </p>
          </details>
        )}

        {!hasClasses && (
          <Button
            variant="outline"
            size="lg"
            className="justify-self-start"
            onClick={onStartBlank}
            disabled={upload.isPending}
          >
            Start blank
          </Button>
        )}
      </CardContent>

      <AlertDialog
        open={waitingFile !== null}
        onOpenChange={(open) => {
          if (!open) setWaitingFile(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace your classes?</AlertDialogTitle>
            <AlertDialogDescription>
              The classes read from this image will replace the ones in your table, including your
              edits.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep my classes</AlertDialogCancel>
            <AlertDialogAction onClick={() => read(waitingFile)}>Replace</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
