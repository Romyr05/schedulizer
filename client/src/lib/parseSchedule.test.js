import test from 'node:test'
import assert from 'node:assert/strict'
import { parseSchedule } from './parseSchedule.js'
import { items } from './listSchedule.fixture.js'

const summarize = (c) =>
  [c.subject, c.section, c.days.join('/'), `${c.start}-${c.end}`, c.type, c.room].join(' | ')

// Same items, with one piece of text changed (or removed when `to` is null).
const withText = (from, to) =>
  items.flatMap((item) =>
    item.text !== from ? [item] : to === null ? [] : [{ ...item, text: to }],
  )

test('reads every class in a real schedule', () => {
  // OCR missed the section in rows 1, 3 and 5, so those stay empty.
  assert.deepEqual(parseSchedule(items).map(summarize), [
    'COMP 110 |  | Mon/Thu | 07:00-08:00 | Lec | Main Computer Lab',
    'COMP 110 | 2 | Mon/Thu | 13:30-15:00 | Lab | A12-RM3',
    'COMP 120 |  | Mon/Thu | 10:30-12:00 | Lab | A12-RM3',
    'COMP 120 | 2 | Mon/Thu | 08:30-09:30 | Lec | A12-RM3',
    'MATH 130 |  | Tue/Fri | 07:00-08:00 | Lec | Main Computer Lab',
    'MATH 130 | 2 | Tue/Fri | 13:30-15:00 | Lab | A12-RM3',
    'HIST 140 | 2 | Tue/Fri | 16:30-18:00 | Lec | Rm 1',
    'PHYS 150 | 2 | Tue/Fri | 15:00-16:30 | Lec | C201-RM4',
    'CHEM 160 | 2 | Tue/Fri | 10:30-12:00 | Lab | A1-RM2',
    'CHEM 160 | 2 | Tue/Fri | 08:30-09:30 | Lec | A12-RM3',
  ])
})

test('reads days that have no spaces between them', () => {
  const [first] = parseSchedule(
    withText('M Th 07:00-08:00 Lec Main Computer Lab', 'MTTh07:00-08:00'),
  )
  assert.deepEqual(first.days, ['Mon', 'Tue', 'Thu'])
})

test('handles classes that cross noon or end in the evening', () => {
  const times = (text) => {
    const [first] = parseSchedule(withText('M Th 07:00-08:00 Lec Main Computer Lab', text))
    return `${first.start}-${first.end}`
  }
  assert.equal(times('W 11:30-01:00 Lec Rm 1'), '11:30-13:00')
  assert.equal(times('W 12:00-01:30 Lec Rm 1'), '12:00-13:30')
  assert.equal(times('W 05:30-07:00 Lec Rm 1'), '17:30-19:00')
  assert.equal(times('W 13:00-14:30 Lec Rm 1'), '13:00-14:30')
})

test('keeps a class when its schedule or its subject was not read', () => {
  const noSchedule = parseSchedule(withText('TF 04:30-06:00 Lec Rm 1', null))
  assert.equal(noSchedule.length, 10)
  assert.equal(summarize(noSchedule[6]), 'HIST 140 | 2 |  | - |  | ')

  const noSubject = parseSchedule(withText('HIST 140', null))
  assert.equal(noSubject.length, 10)
  assert.equal(noSubject[6].subject, '')
})

test('returns nothing for a layout it does not know', () => {
  assert.deepEqual(parseSchedule(withText('Subject', null)), [])
  assert.deepEqual(parseSchedule([]), [])
})
