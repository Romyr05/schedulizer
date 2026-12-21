import ClassBlock from './ClassBlock.jsx'
import { hourLabel, layoutTimetable, pickColors } from './layout.js'

const AREA = { left: 208, right: 1020, top: 680, bottom: 1800 }
const PAPER = '#feeedb'
const INK = '#6e0d12'
const PILL = '#9c1c05'
const TEXT = {
  subjectSize: 35,
  roomSize: 27,
  subjectWeight: 400,
  roomWeight: 400,
  letterWidth: 0.47,
}
const COLORS = [
  { fill: '#c14205', text: '#fff3e2' },
  { fill: '#fdd17c', text: INK },
  { fill: '#a63641', text: '#fff3e2' },
  { fill: '#924a17', text: '#fff3e2' },
  { fill: '#edb344', text: '#5a0a0e' },
  { fill: '#9c1c05', text: '#fff3e2' },
]

export default function CreamTemplate({ classes, subtitle }) {
  const { blocks, columns, hours, hourHeight, bottom } = layoutTimetable(classes, AREA)
  const colorOf = pickColors(classes, COLORS)

  return (
    <svg viewBox="0 0 1080 1920" fontFamily="Instrument Serif">
      <rect width="1080" height="1920" fill={PAPER} />
      <g stroke={INK} strokeWidth="6">
        {[0, 45, 90, 135].map((angle) => (
          <line
            key={angle}
            x1="496"
            x2="584"
            y1="182"
            y2="182"
            transform={`rotate(${angle} 540 182)`}
          />
        ))}
      </g>
      {/* Squeezed sideways for the tall, narrow look. */}
      <text
        transform="translate(540 400) scale(0.72 1.2)"
        fontFamily="Italiana"
        fontSize="112"
        textAnchor="middle"
        fill={INK}
      >
        CLASS SCHEDULE
      </text>

      {subtitle && (
        <g>
          <rect
            x="300"
            y="454"
            width="480"
            height="76"
            rx="38"
            fill="none"
            stroke={INK}
            strokeWidth="1.5"
          />
          <text x="540" y="504" fontSize="36" textAnchor="middle" fill={INK}>
            {subtitle}
          </text>
        </g>
      )}

      {[{ day: 'Time', center: 112 }, ...columns].map(({ day, center }) => (
        <g key={day} fontSize="25" textAnchor="middle">
          <rect x={center - 43} y="592" width="86" height="40" rx="20" fill={PILL} />
          <text x={center} y="620" fill={PAPER}>
            {day.toUpperCase()}
          </text>
        </g>
      ))}

      <line x1="194" x2="194" y1={AREA.top} y2={bottom} stroke={INK} strokeWidth="1.5" />
      {hours.map(({ hour, y }) => (
        <text
          key={hour}
          x="106"
          y={y + hourHeight / 2 + 8}
          fontSize="26"
          textAnchor="middle"
          fill={INK}
        >
          {hourLabel(hour)} – {hourLabel(hour + 1)}
        </text>
      ))}

      {blocks.map((block) => (
        <ClassBlock
          key={block.key}
          block={block}
          color={colorOf(block.item)}
          text={TEXT}
          gap={10}
          radius={36}
          stroke={INK}
          strokeWidth={1.5}
        />
      ))}
    </svg>
  )
}
