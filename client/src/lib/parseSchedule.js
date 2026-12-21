// Turns OCR text into classes, for schedules laid out as a list (one subject per row).

const DAY_NAMES = {
  M: 'Mon',
  T: 'Tue',
  W: 'Wed',
  TH: 'Thu',
  F: 'Fri',
  S: 'Sat',
  SAT: 'Sat',
  SUN: 'Sun',
}

// Longer codes come first, so "Th" isn't read as "T".
const DAY_CODE = 'Th|Sat|Sun|M|T|W|F|S'

// Example: "M Th 08:00-09:00 Lec Main Computer Lab". OCR sometimes drops the spaces.
const SCHEDULE_LINE = new RegExp(
  `^((?:(?:${DAY_CODE})\\s*)+)(\\d{1,2}:\\d{2})\\s*-\\s*(\\d{1,2}:\\d{2})\\s*(Lec|Lab)?\\s*(.*)$`,
  'i',
)

const ROW_NUMBER = /^\d+\.?$/ // "10."
const SUBJECT_CODE = /^[A-Z][A-Z ]*\d+[A-Z]*$/i // "COMP 110"

function toBox({ text, poly }) {
  const xs = poly.map((point) => point[0])
  const ys = poly.map((point) => point[1])
  const top = Math.min(...ys)
  const bottom = Math.max(...ys)
  return {
    text: text.trim(),
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    y: (top + bottom) / 2,
    height: bottom - top,
  }
}

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function toTime(minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, '0')
  return `${hours}:${String(minutes % 60).padStart(2, '0')}`
}

// The schedule has no AM/PM, so assume 1:00-6:59 means the afternoon.
function toDayTimes(startText, endText) {
  const HALF_DAY = 12 * 60
  let start = toMinutes(startText)
  let end = toMinutes(endText)
  if (start >= 60 && start < 7 * 60) start += HALF_DAY
  if (end <= start) end += HALF_DAY
  return { start: toTime(start), end: toTime(end) }
}

function parseLine(text) {
  const match = text.match(SCHEDULE_LINE)
  if (!match) return null
  const [, dayText, startText, endText, type = '', room] = match
  const days = dayText
    .match(new RegExp(DAY_CODE, 'gi'))
    .map((code) => DAY_NAMES[code.toUpperCase()])
  const typeName = type.charAt(0).toUpperCase() + type.slice(1).toLowerCase() // "LEC" -> "Lec"
  return { days, ...toDayTimes(startText, endText), type: typeName, room }
}

// Returns [{ subject, section, days, start, end, type, room }].
// Anything that couldn't be read is left empty, so the user can be asked to check it.
export function parseSchedule(items) {
  const boxes = items.map(toBox)
  const findHeader = (name) => boxes.find((box) => box.text.toLowerCase() === name)

  const subjectHeader = findHeader('subject')
  if (!subjectHeader) return []
  const headers = ['subject', 'section', 'units', 'schedule'].map(findHeader).filter(Boolean)

  const inColumn = (name) =>
    boxes.filter((box) => {
      if (box.y <= subjectHeader.y + subjectHeader.height) return false
      const distance = (header) => Math.abs(header.x - box.x)
      const nearest = headers.reduce((a, b) => (distance(b) < distance(a) ? b : a))
      return nearest.text.toLowerCase() === name
    })

  const subjects = inColumn('subject').filter((box) => !ROW_NUMBER.test(box.text))
  const sections = inColumn('section')

  // Closest box at about the same height as the given line.
  const sameRow = (line, candidates) =>
    candidates
      .filter((box) => Math.abs(box.y - line.y) <= line.height)
      .sort((a, b) => Math.abs(a.y - line.y) - Math.abs(b.y - line.y))[0]

  const used = new Set()
  const rows = []

  for (const line of boxes) {
    const schedule = parseLine(line.text)
    if (!schedule) continue
    const subject = sameRow(line, subjects)
    used.add(subject)
    rows.push({
      y: line.y,
      subject: subject?.text ?? '',
      section: sameRow(line, sections)?.text ?? '',
      ...schedule,
    })
  }

  // Keep subjects whose schedule wasn't readable, instead of silently dropping them.
  for (const subject of subjects) {
    if (used.has(subject) || !SUBJECT_CODE.test(subject.text)) continue
    rows.push({
      y: subject.y,
      subject: subject.text,
      section: sameRow(subject, sections)?.text ?? '',
      days: [],
      start: '',
      end: '',
      type: '',
      room: '',
    })
  }

  // y was only needed for sorting.
  rows.sort((a, b) => a.y - b.y)
  rows.forEach((row) => delete row.y)
  return rows
}
