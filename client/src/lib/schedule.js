// Rules about classes, shared by the table and the templates.
// A class is { id, subject, section, days, start, end, type, room }, with times as "13:00".

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
export const DAYS = [...WEEKDAYS, 'Sat', 'Sun']

let nextId = 1

export function createClass(values = {}) {
  return {
    id: nextId++,
    subject: '',
    section: '',
    days: [],
    start: '',
    end: '',
    type: '',
    room: '',
    ...values,
  }
}

// "13:30" -> 13.5
export function toHours(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours + minutes / 60
}

export function hasValidTime(item) {
  return Boolean(item.start && item.end) && toHours(item.end) > toHours(item.start)
}

// A class can only be drawn once its days and times are known.
export function canPlace(item) {
  return item.days.length > 0 && hasValidTime(item)
}

// Returns [{ first, second, days }] for every pair of classes at the same time.
export function findOverlaps(classes) {
  const placeable = classes.filter(canPlace)
  const overlaps = []
  placeable.forEach((first, i) => {
    for (const second of placeable.slice(i + 1)) {
      const days = first.days.filter((day) => second.days.includes(day))
      const sameTime =
        toHours(first.start) < toHours(second.end) && toHours(second.start) < toHours(first.end)
      if (days.length > 0 && sameTime) overlaps.push({ first, second, days })
    }
  })
  return overlaps
}
