import { useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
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
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">
          <h2>Choose a template</h2>
        </CardTitle>
      </CardHeader>

      <CardContent className="grid items-start gap-8 md:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div
          ref={previewRef}
          data-preview
          role="img"
          aria-label={`${selected.name} schedule`}
          className="border max-md:order-last"
        >
          <selected.Component classes={classes} subtitle={subtitle} />
        </div>

        <div className="grid gap-6">
          <ToggleGroup
            type="single"
            variant="outline"
            aria-label="Template"
            className="grid w-full grid-cols-3 gap-3 lg:grid-cols-5"
            value={selectedId}
            // Clicking the selected template again gives an empty value, so ignore that.
            onValueChange={(id) => id && setSelectedId(id)}
          >
            {TEMPLATES.map(({ id, name, Component }) => (
              <ToggleGroupItem
                key={id}
                value={id}
                className="h-auto flex-col gap-1.5 border-2 p-2 data-[state=on]:border-primary data-[state=on]:bg-accent [&_svg:not([class*='size-'])]:size-full"
              >
                <span className="aspect-9/16 w-full" aria-hidden="true">
                  <Component classes={classes} subtitle={subtitle} />
                </span>
                {name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          {selected.hasSubtitle && (
            <div className="grid max-w-sm gap-2">
              <Label htmlFor="subtitle">Text under the title (optional)</Label>
              <Input
                id="subtitle"
                className="h-10"
                value={subtitle}
                maxLength={28}
                placeholder="3rd Year, 1st Semester"
                onChange={(event) => setSubtitle(event.target.value)}
              />
            </div>
          )}

          {leftOut > 0 && (
            <p data-left-out className="text-muted-foreground">
              {leftOut === 1 ? '1 class isn’t' : `${leftOut} classes aren’t`} shown yet. Add the
              days and a valid time.
            </p>
          )}

          <Button
            size="lg"
            className="h-11 justify-self-start px-5 text-base"
            onClick={() => download.mutate()}
            disabled={download.isPending || leftOut === classes.length}
          >
            <Download /> {download.isPending ? 'Preparing…' : 'Download JPG'}
          </Button>
          {download.isError && (
            <Alert variant="destructive">
              <AlertTitle>Couldn’t create the image</AlertTitle>
              <AlertDescription>{download.error.message}</AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
