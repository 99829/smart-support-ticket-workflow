export default function EscalationResult({ escalation }) {
  if (!escalation) return null

  return (
    <div className="card">
      <h3>Step 3 — Escalation Decision</h3>
      <div className={`banner ${escalation.escalate ? 'banner--red' : 'banner--green'}`}>
        {escalation.escalate
          ? 'Escalated to Human Agent'
          : 'No Escalation Needed'}
      </div>
      <p className="reasoning-text">{escalation.reason}</p>
    </div>
  )
}
