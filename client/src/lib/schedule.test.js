import test from 'node:test'
import assert from 'node:assert/strict'
import { canPlace, createClass, findOverlaps } from './schedule.js'
import { fitText, layoutTimetable, shortTime } from '../templates/layout.js'

const make = (subject, days, start, end) => createClass({ subject, days, start, end, room: 'Rm 1' })
const AREA = { left: 0, right: 500, top: 0, bottom: 1000 }

test('finds classes at the same time on the same day', () => {
  const a = make('A', ['Mon', 'Thu'], '09:00', '10:30')
  const b = make('B', ['Thu'], '10:00', '11:00')
  const overlaps = findOverlaps([a, b])
  assert.equal(overlaps.length, 1)
  assert.deepEqual(overlaps[0].days, ['Thu'])
})

test('back-to-back classes and other days do not overlap', () => {
  const a = make('A', ['Mon'], '09:00', '10:00')
  assert.deepEqual(findOverlaps([a, make('B', ['Mon'], '10:00', '11:00')]), [])
  assert.deepEqual(findOverlaps([a, make('C', ['Tue'], '09:00', '10:00')]), [])
})

test('a class needs days and an end after its start to be drawn', () => {
  assert.equal(canPlace(make('A', ['Mon'], '09:00', '10:00')), true)
  assert.equal(canPlace(make('A', [], '09:00', '10:00')), false)
  assert.equal(canPlace(make('A', ['Mon'], '10:00', '09:00')), false)
  assert.equal(canPlace(make('A', ['Mon'], '', '')), false)
})

test('places blocks by day and time', () => {
  const { blocks, columns, hours } = layoutTimetable(
    [make('A', ['Tue'], '08:00', '09:30'), make('B', ['Mon'], '09:00', '10:00')],
    AREA,
    { maxHourHeight: 100 },
  )
  assert.deepEqual(
    columns.map((c) => c.day),
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  )
  assert.deepEqual(
    hours.map((h) => h.hour),
    [8, 9],
  )
  const { x, y, width, height } = blocks[0]
  assert.deepEqual({ x, y, width, height }, { x: 100, y: 0, width: 100, height: 150 })
})

test('overlapping blocks are marked and placed side by side', () => {
  const { blocks } = layoutTimetable(
    [make('A', ['Mon'], '08:00', '10:00'), make('B', ['Mon'], '09:00', '10:00')],
    AREA,
  )
  assert.deepEqual(
    blocks.map((b) => [b.x, b.width, b.overlaps]),
    [
      [0, 50, true],
      [50, 50, true],
    ],
  )
})

test('weekends show only when used, and an empty schedule still has hours', () => {
  const { columns } = layoutTimetable([make('A', ['Sat'], '08:00', '09:00')], AREA)
  assert.deepEqual(
    columns.map((c) => c.day),
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  )
  assert.equal(layoutTimetable([], AREA).hours.length, 9)
})

test('text shrinks before anything is dropped', () => {
  const options = { subjectSize: 30, roomSize: 20, letterWidth: 0.5 }
  const item = { subject: 'COMP 110', room: 'Lab' }
  const small = fitText(item, { ...options, width: 90, height: 60 })
  assert.deepEqual(
    small.lines.map((l) => l.text),
    ['COMP 110', 'Lab'],
  )

  // Too short even for small text: the whole room goes, not half of it.
  const tiny = fitText({ subject: 'PE 2', room: 'Main Gym' }, { ...options, width: 35, height: 30 })
  assert.deepEqual(
    tiny.lines.map((l) => l.text),
    ['PE 2'],
  )
})

test('formats short times', () => {
  assert.deepEqual(['08:00', '12:00', '13:30', '00:15'].map(shortTime), [
    '8AM',
    '12PM',
    '1:30PM',
    '12:15AM',
  ])
})
