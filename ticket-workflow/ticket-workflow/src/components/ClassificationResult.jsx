const URGENCY_CLASS = {
  Low: 'badge--green',
  Medium: 'badge--orange',
  High: 'badge--red',
}

export default function ClassificationResult({ classification }) {
  if (!classification) return null

  const badgeClass = URGENCY_CLASS[classification.urgency] || 'badge--grey'

  return (
    <div className="card">
      <h3>Step 1 — Classification</h3>
      <div className="classification-row">
        <span className="label-chip">{classification.category}</span>
        <span className={`badge ${badgeClass}`}>{classification.urgency} urgency</span>
      </div>
      <p className="reasoning-text">{classification.reasoning}</p>
    </div>
  )
}
