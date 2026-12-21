import { createClass, DAYS, findOverlaps, hasValidTime } from '../lib/schedule.js'

const DAY_LETTERS = { Mon: 'M', Tue: 'T', Wed: 'W', Thu: 'Th', Fri: 'F', Sat: 'Sa', Sun: 'Su' }

function TextCell({ label, name, item, onChange }) {
  const value = item[name]
  return (
    <td data-label={label} className={value.trim() ? '' : 'missing'}>
      <input
        aria-label={label}
        value={value}
        placeholder="Check"
        onChange={(event) => onChange({ [name]: event.target.value })}
      />
    </td>
  )
}

function DaysCell({ days, onChange }) {
  const toggle = (day) =>
    // Filtering DAYS keeps the week in order, whatever order they were clicked in.
    onChange({ days: DAYS.filter((d) => (d === day ? !days.includes(d) : days.includes(d))) })

  return (
    <td data-label="Days" className={days.length > 0 ? '' : 'missing'}>
      <div className="days" role="group" aria-label="Days">
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            aria-label={day}
            aria-pressed={days.includes(day)}
            onClick={() => toggle(day)}
          >
            {DAY_LETTERS[day]}
          </button>
        ))}
      </div>
    </td>
  )
}

function TimeCell({ item, onChange }) {
  const endsTooEarly = item.start && item.end && !hasValidTime(item)
  return (
    <td data-label="Time" className={hasValidTime(item) ? '' : 'missing'}>
      <div className="times">
        <input
          type="time"
          aria-label="Start time"
          value={item.start}
          onChange={(event) => onChange({ start: event.target.value })}
        />
        <span>to</span>
        <input
          type="time"
          aria-label="End time"
          value={item.end}
          onChange={(event) => onChange({ end: event.target.value })}
        />
      </div>
      {endsTooEarly && <small>The end must be after the start.</small>}
    </td>
  )
}

export default function ScheduleEditor({ classes, onChange }) {
  const overlaps = findOverlaps(classes)
  const overlapping = new Set(overlaps.flatMap(({ first, second }) => [first.id, second.id]))

  const update = (id, changes) =>
    onChange(classes.map((item) => (item.id === id ? { ...item, ...changes } : item)))

  return (
    <section>
      <h2>Edit your classes</h2>

      <div aria-live="polite">
        {overlaps.map(({ first, second, days }) => (
          <p key={`${first.id}-${second.id}`} className="overlap-message">
            {first.subject || 'A class'} and {second.subject || 'a class'} overlap on{' '}
            {days.join(', ')}.
          </p>
        ))}
      </div>

      <table>
        <thead>
          <tr>
            <th>Subject</th>
            <th>Section</th>
            <th>Days</th>
            <th>Time</th>
            <th>Type</th>
            <th>Room</th>
            <th>
              <span className="visually-hidden">Delete</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {classes.map((item) => {
            const change = (changes) => update(item.id, changes)
            return (
              <tr key={item.id} className={overlapping.has(item.id) ? 'overlap' : ''}>
                <TextCell label="Subject" name="subject" item={item} onChange={change} />
                <TextCell label="Section" name="section" item={item} onChange={change} />
                <DaysCell days={item.days} onChange={change} />
                <TimeCell item={item} onChange={change} />
                <td data-label="Type">
                  <select
                    aria-label="Type"
                    value={item.type}
                    onChange={(event) => change({ type: event.target.value })}
                  >
                    <option value="">None</option>
                    <option>Lec</option>
                    <option>Lab</option>
                  </select>
                </td>
                <TextCell label="Room" name="room" item={item} onChange={change} />
                <td>
                  <button
                    type="button"
                    className="delete"
                    aria-label={`Delete ${item.subject || 'class'}`}
                    onClick={() => onChange(classes.filter((other) => other.id !== item.id))}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <button type="button" className="secondary" onClick={() => onChange([...classes, createClass()])}>
        Add a class
      </button>
    </section>
  )
}
