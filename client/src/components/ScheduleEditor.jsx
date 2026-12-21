import { Plus, Trash2 } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import { createClass, DAYS, findOverlaps, hasValidTime } from '../lib/schedule.js'

const DAY_LETTERS = { Mon: 'M', Tue: 'T', Wed: 'W', Thu: 'Th', Fri: 'F', Sat: 'Sa', Sun: 'Su' }
const NO_TYPE = 'none' // the select can't use an empty value
const MISSING = 'border-amber-500 bg-amber-50 placeholder:text-amber-900'

// On small screens the table becomes cards, so each cell shows its own label.
function Cell({ label, className, children }) {
  return (
    <TableCell
      data-label={label}
      className={cn(
        'max-lg:block max-lg:before:mb-1 max-lg:before:block max-lg:before:text-xs max-lg:before:text-muted-foreground max-lg:before:content-[attr(data-label)]',
        className,
      )}
    >
      {children}
    </TableCell>
  )
}

function TextCell({ label, name, item, onChange, className }) {
  const isMissing = !item[name].trim()
  return (
    <Cell label={label} className={className}>
      <Input
        aria-label={label}
        data-missing={isMissing || undefined}
        className={cn('h-10 bg-card', isMissing && MISSING)}
        value={item[name]}
        placeholder="Check"
        onChange={(event) => onChange({ [name]: event.target.value })}
      />
    </Cell>
  )
}

function DaysCell({ days, onChange }) {
  return (
    <Cell label="Days" className="max-lg:col-span-2">
      <ToggleGroup
        type="multiple"
        variant="outline"
        spacing={1}
        aria-label="Days"
        className="max-lg:w-full"
        value={days}
        // Filtering DAYS keeps the week in order, whatever order they were clicked in.
        onValueChange={(chosen) => onChange({ days: DAYS.filter((day) => chosen.includes(day)) })}
      >
        {DAYS.map((day) => (
          <ToggleGroupItem
            key={day}
            value={day}
            aria-label={day}
            className={cn(
              'h-10 w-9 bg-card px-0 max-lg:flex-1 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground data-[state=on]:bg-primary',
              days.length === 0 && MISSING,
            )}
          >
            {DAY_LETTERS[day]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Cell>
  )
}

function TimeCell({ item, onChange }) {
  const isValid = hasValidTime(item)
  const className = cn('h-10 w-32 bg-card max-lg:flex-1', !isValid && MISSING)
  return (
    <Cell label="Time" className="max-lg:col-span-2">
      <div className="flex items-center gap-1.5">
        <Input
          type="time"
          aria-label="Start time"
          className={className}
          value={item.start}
          onChange={(event) => onChange({ start: event.target.value })}
        />
        to
        <Input
          type="time"
          aria-label="End time"
          className={className}
          value={item.end}
          onChange={(event) => onChange({ end: event.target.value })}
        />
      </div>
      {item.start && item.end && !isValid && (
        <p className="mt-1 text-xs text-destructive">The end must be after the start.</p>
      )}
    </Cell>
  )
}

function TypeCell({ type, onChange }) {
  return (
    <Cell label="Type">
      <Select
        value={type || NO_TYPE}
        onValueChange={(value) => onChange({ type: value === NO_TYPE ? '' : value })}
      >
        <SelectTrigger
          aria-label="Type"
          className="w-24 bg-card data-[size=default]:h-10 max-lg:w-full"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NO_TYPE}>None</SelectItem>
          <SelectItem value="Lec">Lec</SelectItem>
          <SelectItem value="Lab">Lab</SelectItem>
        </SelectContent>
      </Select>
    </Cell>
  )
}

export default function ScheduleEditor({ classes, onChange }) {
  const overlaps = findOverlaps(classes)
  const overlapping = new Set(overlaps.flatMap(({ first, second }) => [first.id, second.id]))

  const update = (id, changes) =>
    onChange(classes.map((item) => (item.id === id ? { ...item, ...changes } : item)))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">
          <h2>Edit your classes</h2>
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-4">
        {overlaps.length > 0 && (
          <Alert variant="destructive" data-overlaps>
            <AlertTitle>Some classes overlap</AlertTitle>
            <AlertDescription>
              {overlaps.map(({ first, second, days }) => (
                <p key={`${first.id}-${second.id}`}>
                  {first.subject || 'A class'} and {second.subject || 'a class'} on{' '}
                  {days.join(', ')}
                </p>
              ))}
            </AlertDescription>
          </Alert>
        )}

        <Table className="max-lg:block">
          <TableHeader className="max-lg:hidden">
            <TableRow>
              <TableHead>Subject</TableHead>
              <TableHead>Section</TableHead>
              <TableHead>Days</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Room</TableHead>
              <TableHead>
                <span className="sr-only">Delete</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="max-lg:grid max-lg:gap-4">
            {classes.map((item) => {
              const change = (changes) => update(item.id, changes)
              const isOverlapping = overlapping.has(item.id)
              return (
                <TableRow
                  key={item.id}
                  data-overlap={isOverlapping || undefined}
                  className={cn(
                    'max-lg:grid max-lg:grid-cols-2 max-lg:rounded-xl max-lg:border max-lg:last:border!',
                    isOverlapping &&
                      'bg-red-100 shadow-[inset_4px_0_0_var(--destructive)] hover:bg-red-100',
                  )}
                >
                  <TextCell
                    label="Subject"
                    name="subject"
                    item={item}
                    onChange={change}
                    className="lg:min-w-36"
                  />
                  <TextCell
                    label="Section"
                    name="section"
                    item={item}
                    onChange={change}
                    className="lg:w-24"
                  />
                  <DaysCell days={item.days} onChange={change} />
                  <TimeCell item={item} onChange={change} />
                  <TypeCell type={item.type} onChange={change} />
                  <TextCell
                    label="Room"
                    name="room"
                    item={item}
                    onChange={change}
                    className="lg:min-w-44"
                  />
                  <TableCell className="max-lg:col-span-2">
                    <Button
                      variant="ghost"
                      className="h-10 text-destructive hover:text-destructive"
                      aria-label={`Delete ${item.subject || 'class'}`}
                      onClick={() => onChange(classes.filter((other) => other.id !== item.id))}
                    >
                      <Trash2 />
                      <span className="lg:hidden">Delete</span>
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>

        <Button
          variant="outline"
          size="lg"
          className="justify-self-start"
          onClick={() => onChange([...classes, createClass()])}
        >
          <Plus /> Add a class
        </Button>
      </CardContent>
    </Card>
  )
}
