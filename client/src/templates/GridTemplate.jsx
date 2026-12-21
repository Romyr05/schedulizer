import ClassBlock from './ClassBlock.jsx'
import { hourLabel, layoutTimetable } from './layout.js'

const AREA = { left: 130, right: 1055, top: 80, bottom: 1395 }
const TIME_LEFT = 25
const HEADER_TOP = 30
const INK = '#111111'
const TIME_COLOR = '#7a0000'
const TEXT = {
  subjectSize: 21,
  roomSize: 17,
  subjectWeight: 700,
  roomWeight: 400,
  letterWidth: 0.58,
}
const COLOR = { fill: '#ffffff', text: INK }
const DAY_NAMES = {
  Mon: 'MONDAY',
  Tue: 'TUESDAY',
  Wed: 'WEDNESDAY',
  Thu: 'THURSDAY',
  Fri: 'FRIDAY',
  Sat: 'SATURDAY',
  Sun: 'SUNDAY',
}

export default function GridTemplate({ classes }) {
  const { blocks, columns, columnWidth, hours, hourHeight, bottom } = layoutTimetable(
    classes,
    AREA,
    {
      everyDay: true,
      maxHourHeight: 200,
    },
  )

  return (
    <svg viewBox="0 0 1080 1420" fontFamily="Arimo">
      <rect width="1080" height="1420" fill="#ffffff" />

      <g fontSize="18" fontWeight="700" textAnchor="middle" fill={INK}>
        <text x={(TIME_LEFT + AREA.left) / 2} y="62">
          TIME
        </text>
        {columns.map(({ day, center }) => (
          <text key={day} x={center} y="62">
            {DAY_NAMES[day]}
          </text>
        ))}
      </g>

      {/* A line every 15 minutes, like the original timetable. */}
      {hours.flatMap(({ hour, y }) =>
        [0, 1, 2, 3].map((quarter) => (
          <line
            key={`${hour}-${quarter}`}
            x1={AREA.left}
            x2={AREA.right}
            y1={y + (quarter * hourHeight) / 4}
            y2={y + (quarter * hourHeight) / 4}
            stroke={quarter === 0 ? INK : '#b5b5b5'}
            strokeWidth="1.5"
          />
        )),
      )}
      {hours.map(({ hour, y }) => (
        <g key={hour}>
          <line x1={TIME_LEFT} x2={AREA.left} y1={y} y2={y} stroke={TIME_COLOR} strokeWidth="2.5" />
          <text
            x={(TIME_LEFT + AREA.left) / 2}
            y={y + hourHeight / 2 + 6}
            fontSize="17"
            fontWeight="700"
            textAnchor="middle"
            fill={TIME_COLOR}
          >
            {hourLabel(hour)}-{hourLabel(hour + 1)}
          </text>
        </g>
      ))}

      {blocks.map((block) => (
        <ClassBlock
          key={block.key}
          block={block}
          color={COLOR}
          text={TEXT}
          gap={0}
          radius={0}
          stroke={INK}
          strokeWidth={1.5}
        />
      ))}

      <g stroke={INK} strokeWidth="2" fill="none">
        <rect
          x={TIME_LEFT}
          y={HEADER_TOP}
          width={AREA.right - TIME_LEFT}
          height={bottom - HEADER_TOP}
        />
        {columns.map(({ day, center }) => (
          <line
            key={day}
            x1={center - columnWidth / 2}
            x2={center - columnWidth / 2}
            y1={HEADER_TOP}
            y2={bottom}
          />
        ))}
      </g>
    </svg>
  )
}
