import { useState } from 'react'

const URGENCY_CLASS = {
  Low: 'badge--green',
  Medium: 'badge--orange',
  High: 'badge--red',
}

function LogRow({ entry }) {
  const [expanded, setExpanded] = useState(false)
  const badgeClass = URGENCY_CLASS[entry.classification.urgency] || 'badge--grey'

  return (
    <div className="log-row">
      <div className="log-row__summary">
        <div className="log-row__main">
          <strong>{entry.ticket.name}</strong>
          <span className="log-row__subject">{entry.ticket.subject}</span>
        </div>
        <div className="log-row__badges">
          <span className="label-chip label-chip--small">{entry.classification.category}</span>
          <span className={`badge badge--small ${badgeClass}`}>
            {entry.classification.urgency}
          </span>
          <span
            className={`badge badge--small ${
              entry.escalation.escalate ? 'badge--red' : 'badge--green'
            }`}
          >
            {entry.escalation.escalate ? 'Escalated' : 'Resolved'}
          </span>
        </div>
        <button className="btn-link" onClick={() => setExpanded((e) => !e)}>
          {expanded ? 'Hide Details' : 'View Details'}
        </button>
      </div>

      {expanded && (
        <div className="log-row__details">
          <p>
            <strong>Classification reasoning:</strong> {entry.classification.reasoning}
          </p>
          <p>
            <strong>Reply sent:</strong>
          </p>
          <div className="reply-box reply-box--nested">{entry.reply}</div>
          <p>
            <strong>Escalation reasoning:</strong> {entry.escalation.reason}
          </p>
        </div>
      )}
    </div>
  )
}

export default function TicketLog({ log }) {
  return (
    <div className="card">
      <h2>Session Ticket Log ({log.length})</h2>
      {log.length === 0 ? (
        <p className="empty-log">No tickets processed yet in this session.</p>
      ) : (
        <div className="log-list">
          {log.map((entry) => (
            <LogRow key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  )
}
