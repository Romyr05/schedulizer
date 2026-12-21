import { fitText } from './layout.js'

const OVERLAP_COLOR = { fill: '#e01010', text: '#ffffff' }

// One class in a timetable: the subject with the room under it.
export default function ClassBlock({
  block,
  color,
  text,
  gap = 8,
  radius = 24,
  stroke,
  strokeWidth = 2,
}) {
  const { item, overlaps } = block
  const x = block.x + gap / 2
  const y = block.y + gap / 2
  const width = block.width - gap
  const height = block.height - gap
  const { fill, text: textColor } = overlaps ? OVERLAP_COLOR : color

  const fitted = fitText(item, { ...text, width: width - 10, height: height - 10 })
  const textTop = y + (height - fitted.height) / 2 - (fitted.lines[0]?.size ?? 0) * 0.15

  return (
    <g data-block>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={Math.min(radius, height / 3, width / 5)}
        fill={fill}
        stroke={overlaps ? '#1a1a1a' : stroke}
        strokeWidth={overlaps ? 4 : strokeWidth}
        strokeDasharray={overlaps ? '10 6' : undefined}
      />
      {fitted.lines.map((line, i) => (
        <text
          key={i}
          x={x + width / 2}
          y={textTop + line.bottom}
          fontSize={line.size}
          fontWeight={line.isSubject ? text.subjectWeight : text.roomWeight}
          textAnchor="middle"
          fill={textColor}
        >
          {line.text}
        </text>
      ))}
    </g>
  )
}
