import ClassBlock from './ClassBlock.jsx'
import { hourLabel, layoutTimetable, pickColors } from './layout.js'

const AREA = { left: 170, right: 1030, top: 690, bottom: 1790 }
const PAPER = '#fdf0d9'
const INK = '#5c1010'
const TEXT = {
  subjectSize: 32,
  roomSize: 23,
  subjectWeight: 700,
  roomWeight: 500,
  letterWidth: 0.5,
}
const COLORS = [
  { fill: '#8f1414', text: '#fff6e6' },
  { fill: '#f0b83f', text: '#4a0d0d' },
  { fill: '#c2440e', text: '#fff6e6' },
  { fill: '#4d5a2a', text: '#fff6e6' },
  { fill: '#e9a08a', text: '#4a0d0d' },
  { fill: '#6b3a1e', text: '#fff6e6' },
]

export default function WarmTemplate({ classes, subtitle }) {
  const { blocks, columns, hours, bottom } = layoutTimetable(classes, AREA)
  const colorOf = pickColors(classes, COLORS)
  const lines = [...hours, { hour: hours.at(-1).hour + 1, y: bottom }]

  return (
    <svg viewBox="0 0 1080 1920" fontFamily="Barlow Semi Condensed">
      <rect width="1080" height="1920" fill={PAPER} />
      <g fontFamily="Shrikhand" fontSize="150" textAnchor="middle" fill={INK}>
        <text x="540" y="330">
          Class
        </text>
        <text x="540" y="465">
          Schedule
        </text>
      </g>
      <text x="540" y="545" fontSize="36" fontWeight="500" textAnchor="middle" fill={INK}>
        {subtitle}
      </text>

      {columns.map(({ day, center }) => (
        <g key={day} fontSize="28" fontWeight="700" textAnchor="middle">
          <rect x={center - 46} y="602" width="92" height="46" rx="23" fill={INK} />
          <text x={center} y="634" fill={PAPER}>
            {day}
          </text>
        </g>
      ))}

      {lines.map(({ hour, y }) => (
        <g key={hour} fontSize="27" fontWeight="500">
          <line x1={AREA.left} x2={AREA.right} y1={y} y2={y} stroke="#ecd6b4" strokeWidth="2" />
          <text x={AREA.left - 20} y={y + 9} textAnchor="end" fill={INK}>
            {hourLabel(hour)}
          </text>
        </g>
      ))}

      {blocks.map((block) => (
        <ClassBlock key={block.key} block={block} color={colorOf(block.item)} text={TEXT} />
      ))}
    </svg>
  )
}
