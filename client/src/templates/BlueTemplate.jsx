import { canPlace, DAYS, findOverlaps, toHours } from '../lib/schedule.js'
import { shortTime } from './layout.js'

const PAPER = '#fffbf5'
const INK = '#1b5bb0'
const OVERLAP = '#d3180c'
const TOP = 850
const BOTTOM = 1820
const TIME_X = 350
const CLASS_X = 600
const RIGHT = 1045
const DAY_NAMES = {
  Mon: 'Mon',
  Tue: 'Tues',
  Wed: 'Wed',
  Thu: 'Thurs',
  Fri: 'Fri',
  Sat: 'Sat',
  Sun: 'Sun',
}

export default function BlueTemplate({ classes, subtitle }) {
  const overlaps = findOverlaps(classes)
  const isOverlapping = (item, day) =>
    overlaps.some((o) => o.days.includes(day) && (o.first === item || o.second === item))

  const days = DAYS.map((day) => ({
    day,
    items: classes
      .filter((item) => canPlace(item) && item.days.includes(day))
      .sort((a, b) => toHours(a.start) - toHours(b.start)),
  })).filter(({ items }) => items.length > 0)

  // Each day takes at least two rows, so its oval has room, plus a gap of one row.
  const rowsOf = ({ items }) => Math.max(items.length, 2)
  const totalRows = days.reduce((sum, day) => sum + rowsOf(day) + 1, 0)
  const rowHeight = Math.min((BOTTOM - TOP) / totalRows, 40)
  const fontSize = rowHeight * 0.68

  const placedDays = days.map((entry, i) => ({
    ...entry,
    top: TOP + days.slice(0, i).reduce((sum, day) => sum + (rowsOf(day) + 1) * rowHeight, 0),
  }))

  return (
    <svg viewBox="0 0 1080 1920" fontFamily="Arimo" fill={INK}>
      <rect width="1080" height="1920" fill={PAPER} />
      {/* Stretched sideways for the wide look. */}
      <g fontFamily="Federo" fontSize="150" textAnchor="middle">
        <text transform="translate(566 540) scale(1.2 1)">Weekly</text>
        <text transform="translate(566 686) scale(1.2 1)">Schedule</text>
      </g>
      <text x="566" y="768" fontSize="28" fontStyle="italic" textAnchor="middle">
        {subtitle.toUpperCase()}
      </text>

      {placedDays.map(({ day, items, top }) => {
        const middle = top + (rowsOf({ items }) * rowHeight) / 2
        const firstRow = middle - (items.length * rowHeight) / 2
        const ovalHeight = Math.min(34, rowHeight * 0.95)
        return (
          <g key={day}>
            <ellipse
              cx="210"
              cy={middle}
              rx="98"
              ry={ovalHeight}
              fill="none"
              stroke={INK}
              strokeWidth="2"
            />
            <text
              x="210"
              y={middle + ovalHeight * 0.45}
              fontFamily="Instrument Serif"
              fontSize={ovalHeight * 1.5}
              textAnchor="middle"
            >
              {DAY_NAMES[day]}
            </text>
            {items.map((item, i) => {
              const label = [item.subject, item.room].filter(Boolean).join(', ')
              // Shrink long names to fit the space on the right.
              const labelSize = Math.min(fontSize, (RIGHT - CLASS_X) / (label.length * 0.56))
              const y = firstRow + (i + 0.72) * rowHeight
              return (
                <g key={item.id} fill={isOverlapping(item, day) ? OVERLAP : INK}>
                  <text x={TIME_X} y={y} fontSize={Math.min(fontSize, 25)}>
                    {shortTime(item.start)} - {shortTime(item.end)}
                  </text>
                  <text x={CLASS_X} y={y} fontSize={labelSize}>
                    {label}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
