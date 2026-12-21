// Works out where things go. Templates only decide how they look.

import { canPlace, DAYS, findOverlaps, toHours, WEEKDAYS } from '../lib/schedule.js'

// Places classes in a weekly timetable inside `area`: { left, right, top, bottom }.
export function layoutTimetable(classes, area, { everyDay = false, maxHourHeight = 130 } = {}) {
  const placed = classes.filter(canPlace)
  const isUsed = (day) => placed.some((item) => item.days.includes(day))
  const days = DAYS.filter((day) => everyDay || WEEKDAYS.includes(day) || isUsed(day))

  // An empty schedule still shows a normal school day.
  const firstHour = placed.length ? Math.floor(Math.min(...placed.map((c) => toHours(c.start)))) : 8
  const lastHour = placed.length ? Math.ceil(Math.max(...placed.map((c) => toHours(c.end)))) : 17

  const columnWidth = (area.right - area.left) / days.length
  const hourHeight = Math.min((area.bottom - area.top) / (lastHour - firstHour), maxHourHeight)
  const yOf = (hour) => area.top + (hour - firstHour) * hourHeight

  const overlaps = findOverlaps(classes)
  const blocks = placed.flatMap((item) =>
    item.days.map((day) => {
      // Overlapping classes share the column side by side, so none is hidden.
      const rivals = overlaps
        .filter((o) => o.days.includes(day) && (o.first === item || o.second === item))
        .map((o) => (o.first === item ? o.second : o.first))
      const lane = rivals.filter((rival) => placed.indexOf(rival) < placed.indexOf(item)).length
      const width = columnWidth / (rivals.length + 1)
      return {
        key: `${item.id}-${day}`,
        item,
        x: area.left + days.indexOf(day) * columnWidth + lane * width,
        y: yOf(toHours(item.start)),
        width,
        height: (toHours(item.end) - toHours(item.start)) * hourHeight,
        overlaps: rivals.length > 0,
      }
    }),
  )

  return {
    blocks,
    hourHeight,
    columnWidth,
    bottom: yOf(lastHour),
    columns: days.map((day, i) => ({ day, center: area.left + (i + 0.5) * columnWidth })),
    hours: Array.from({ length: lastHour - firstHour }, (_, i) => ({
      hour: firstHour + i,
      y: yOf(firstHour + i),
    })),
  }
}

// Gives each subject its own color, reused if there are more subjects than colors.
export function pickColors(classes, colors) {
  const subjects = [...new Set(classes.map((item) => item.subject))]
  return (item) => colors[subjects.indexOf(item.subject) % colors.length]
}

// SVG text doesn't wrap by itself, so split it into lines of at most `maxLetters`.
export function wrap(text, maxLetters) {
  const lines = []
  for (const word of text.split(' ').filter(Boolean)) {
    const last = lines.at(-1)
    if (last !== undefined && `${last} ${word}`.length <= maxLetters) {
      lines[lines.length - 1] = `${last} ${word}`
    } else {
      lines.push(word)
    }
  }
  return lines
}

// Fits the subject and room in a block. `letterWidth` is the font's average letter width,
// as a fraction of its size.
export function fitText(item, { width, height, subjectSize, roomSize, letterWidth }) {
  const linesAt = (scale) =>
    [
      { text: item.subject, size: subjectSize * scale, isSubject: true },
      { text: item.room, size: roomSize * scale, isSubject: false },
    ].flatMap(({ text, size, isSubject }) => {
      const maxLetters = Math.floor(width / (size * letterWidth))
      return wrap(text, maxLetters).map((line) => ({
        text: line,
        size,
        isSubject,
        tooLong: line.length > maxLetters,
      }))
    })
  const heightOf = (lines) => lines.reduce((sum, line) => sum + line.size, 0)
  const fits = (lines) => heightOf(lines) <= height && !lines.some((line) => line.tooLong)

  // Shrink the text first. If it still doesn't fit, leave out the whole room, because
  // half a room name is misleading.
  let scale = 1
  while (scale > 0.5 && !fits(linesAt(scale))) scale -= 0.05
  let lines = linesAt(scale)
  if (heightOf(lines) > height) lines = lines.filter((line) => line.isSubject)
  while (lines.length > 1 && heightOf(lines) > height) lines.pop()
  return {
    height: heightOf(lines),
    // `bottom` is how far each line's bottom edge is from the top of the text.
    lines: lines.map((line, i) => ({ ...line, bottom: heightOf(lines.slice(0, i + 1)) })),
  }
}

// 13 -> "1:00"
export const hourLabel = (hour) => `${hour % 12 || 12}:00`

// "13:30" -> "1:30PM", "13:00" -> "1PM"
export function shortTime(time) {
  const [hours, minutes] = time.split(':')
  return `${hours % 12 || 12}${minutes === '00' ? '' : `:${minutes}`}${hours < 12 ? 'AM' : 'PM'}`
}
