import ClassBlock from './ClassBlock.jsx'
import { hourLabel, layoutTimetable, pickColors } from './layout.js'

const AREA = { left: 226, right: 1020, top: 705, bottom: 1800 }
const PAPER = '#f7f1de'
const INK = '#960000'
const TEXT = {
  subjectSize: 32,
  roomSize: 24,
  subjectWeight: 900,
  roomWeight: 400,
  letterWidth: 0.47,
}
const COLORS = ['#b50000', '#a63641', '#960000', '#be0027', '#ad2f2b', '#d10000'].map((fill) => ({
  fill,
  text: PAPER,
}))

function Bow() {
  return (
    <g fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
      <path d="M838 176 C 790 158, 752 182, 776 200 C 796 212, 826 192, 838 176" />
      <path d="M838 176 C 862 130, 924 128, 916 162 C 908 192, 862 184, 838 176" />
      <path d="M838 176 C 838 222, 872 262, 842 306" />
      <path d="M838 176 C 892 188, 962 200, 968 250" />
    </g>
  )
}

export default function RedTemplate({ classes, subtitle }) {
  const { blocks, columns, hours, hourHeight, bottom } = layoutTimetable(classes, AREA)
  const colorOf = pickColors(classes, COLORS)

  return (
    <svg viewBox="0 0 1080 1920" fontFamily="Londrina Solid" fontWeight="900">
      <rect width="1080" height="1920" fill={PAPER} />
      <g
        fontFamily="Pacifico"
        fontWeight="400"
        fontSize="150"
        textAnchor="middle"
        fill={INK}
        stroke={INK}
        strokeWidth="7"
        strokeLinejoin="round"
      >
        <text x="545" y="275">
          Weekly
        </text>
        <text x="535" y="425">
          Schedule
        </text>
      </g>
      <Bow />

      {subtitle && (
        <g>
          <rect
            x="290"
            y="500"
            width="500"
            height="68"
            rx="34"
            fill="none"
            stroke={INK}
            strokeWidth="2"
          />
          <text x="540" y="546" fontSize="36" textAnchor="middle" fill={INK}>
            {subtitle}
          </text>
        </g>
      )}

      {[{ day: 'Time', center: 118 }, ...columns].map(({ day, center }) => (
        <g key={day} fontSize="28" textAnchor="middle">
          <rect x={center - 43} y="636" width="86" height="46" rx="23" fill={INK} />
          <text x={center} y="669" fill={PAPER}>
            {day.toUpperCase()}
          </text>
        </g>
      ))}

      <line x1="212" x2="212" y1={AREA.top} y2={bottom} stroke={INK} strokeWidth="2" />
      {hours.map(({ hour, y }) => (
        <text
          key={hour}
          x="118"
          y={y + hourHeight / 2 + 10}
          fontSize="29"
          textAnchor="middle"
          fill={INK}
        >
          {hourLabel(hour)} - {hourLabel(hour + 1)}
        </text>
      ))}

      {blocks.map((block) => (
        <ClassBlock
          key={block.key}
          block={block}
          color={colorOf(block.item)}
          text={TEXT}
          radius={34}
          stroke="#7a0000"
        />
      ))}
    </svg>
  )
}
