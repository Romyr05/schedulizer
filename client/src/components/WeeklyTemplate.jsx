import '@fontsource/shrikhand/400.css'
import '@fontsource/barlow-semi-condensed/500.css'
import '@fontsource/barlow-semi-condensed/700.css'

// Phone wallpaper size.
const WIDTH = 1080
const HEIGHT = 1920

// Where the timetable sits inside the wallpaper.
const LEFT = 170
const RIGHT = 1030
const TOP = 690
const BOTTOM = 1790

const BLOCK_GAP = 8
const INK = '#5c1010'
const TITLE_FONT = 'Shrikhand'
const TEXT_FONT = 'Barlow Semi Condensed'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const WEEKEND = ['Sat', 'Sun']

// One color per subject, reused if there are more subjects than colors.
const COLORS = [
  { fill: '#8f1414', text: '#fff6e6' },
  { fill: '#f0b83f', text: '#4a0d0d' },
  { fill: '#c2440e', text: '#fff6e6' },
  { fill: '#4d5a2a', text: '#fff6e6' },
  { fill: '#e9a08a', text: '#4a0d0d' },
  { fill: '#6b3a1e', text: '#fff6e6' },
]

const toHours = (time) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours + minutes / 60
}

// SVG text doesn't wrap by itself, so split it using an estimated letter width.
function wrap(text, fontSize, width) {
  const maxLetters = Math.floor(width / (fontSize * 0.5))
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

function Block({ item, x, y, width, height, color }) {
  const linesAt = (scale) => [
    ...wrap(item.subject, 32 * scale, width).map((text) => ({ text, size: 32 * scale, weight: 700 })),
    ...wrap(item.room, 23 * scale, width).map((text) => ({ text, size: 23 * scale, weight: 500 })),
  ]
  const heightOf = (lines) => lines.reduce((sum, line) => sum + line.size, 0)
  const maxHeight = height - 12

  // Shrink the text to fit a short class, then drop lines only if it still doesn't fit.
  let scale = 1
  while (scale > 0.6 && heightOf(linesAt(scale)) > maxHeight) scale -= 0.05
  const lines = linesAt(scale)
  while (lines.length > 1 && heightOf(lines) > maxHeight) lines.pop()

  let baseline = y + (height - heightOf(lines)) / 2 - 5 * scale

  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx="24" fill={color.fill} />
      {lines.map((line, i) => {
        baseline += line.size
        return (
          <text
            key={i}
            x={x + width / 2}
            y={baseline}
            fontSize={line.size}
            fontWeight={line.weight}
            textAnchor="middle"
            fill={color.text}
          >
            {line.text}
          </text>
        )
      })}
    </g>
  )
}

export default function WeeklyTemplate({ classes }) {
  // A class can only be placed if its days and times are known.
  const placed = classes.filter((item) => item.days.length > 0 && item.start && item.end)
  if (placed.length === 0) return null

  const days = [...WEEKDAYS, ...WEEKEND.filter((day) => placed.some((c) => c.days.includes(day)))]
  const firstHour = Math.floor(Math.min(...placed.map((item) => toHours(item.start))))
  const lastHour = Math.ceil(Math.max(...placed.map((item) => toHours(item.end))))
  const hours = Array.from({ length: lastHour - firstHour + 1 }, (_, i) => firstHour + i)

  const columnWidth = (RIGHT - LEFT) / days.length
  const hourHeight = Math.min((BOTTOM - TOP) / (lastHour - firstHour), 130)
  const yOf = (hour) => TOP + (hour - firstHour) * hourHeight

  const subjects = [...new Set(placed.map((item) => item.subject))]
  const colorOf = (subject) => COLORS[subjects.indexOf(subject) % COLORS.length]

  return (
    <svg
      className="template"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="Weekly class schedule"
      fontFamily={TEXT_FONT}
    >
      <rect width={WIDTH} height={HEIGHT} fill="#fdf0d9" />

      <g fontFamily={TITLE_FONT} fontSize="150" textAnchor="middle" fill={INK}>
        <text x={WIDTH / 2} y="330">Class</text>
        <text x={WIDTH / 2} y="465">Schedule</text>
      </g>

      {days.map((day, i) => {
        const center = LEFT + (i + 0.5) * columnWidth
        return (
          <g key={day}>
            <rect x={center - 46} y={TOP - 88} width="92" height="46" rx="23" fill={INK} />
            <text
              x={center}
              y={TOP - 56}
              fontSize="28"
              fontWeight="700"
              textAnchor="middle"
              fill="#fdf0d9"
            >
              {day}
            </text>
          </g>
        )
      })}

      {hours.map((hour) => (
        <g key={hour}>
          <line x1={LEFT} x2={RIGHT} y1={yOf(hour)} y2={yOf(hour)} stroke="#ecd6b4" strokeWidth="2" />
          <text
            x={LEFT - 20}
            y={yOf(hour) + 9}
            fontSize="27"
            fontWeight="500"
            textAnchor="end"
            fill={INK}
          >
            {hour % 12 || 12}:00
          </text>
        </g>
      ))}

      {placed.flatMap((item, i) =>
        item.days.map((day) => (
          <Block
            key={`${i}-${day}`}
            item={item}
            x={LEFT + days.indexOf(day) * columnWidth + BLOCK_GAP / 2}
            y={yOf(toHours(item.start)) + BLOCK_GAP / 2}
            width={columnWidth - BLOCK_GAP}
            height={(toHours(item.end) - toHours(item.start)) * hourHeight - BLOCK_GAP}
            color={colorOf(item.subject)}
          />
        )),
      )}
    </svg>
  )
}
