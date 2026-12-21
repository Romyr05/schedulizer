// "13:00" -> "1:00 PM"
function formatTime(time) {
  const [hours, minutes] = time.split(':')
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`
}

function Cell({ value }) {
  return value ? <td>{value}</td> : <td className="missing">Please check</td>
}

export default function ClassTable({ classes }) {
  return (
    <>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Subject</th>
              <th>Section</th>
              <th>Days</th>
              <th>Time</th>
              <th>Type</th>
              <th>Room</th>
            </tr>
          </thead>
          <tbody>
            {classes.map((item, i) => (
              <tr key={i}>
                <Cell value={item.subject} />
                <Cell value={item.section} />
                <Cell value={item.days.join(', ')} />
                <Cell value={item.start && `${formatTime(item.start)} – ${formatTime(item.end)}`} />
                <Cell value={item.type} />
                <Cell value={item.room} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>If your schedule has no AM or PM, classes starting from 1:00 to 6:59 are shown as PM.</p>
    </>
  )
}
