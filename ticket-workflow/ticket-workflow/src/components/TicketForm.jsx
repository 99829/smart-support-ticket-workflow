import { useState } from 'react'

const EMAIL_REGEX = /^\S+@\S+\.\S+$/

function StepPill({ label, status }) {
  return (
    <div className={`step-pill step-pill--${status}`}>
      <span className="step-pill__dot" />
      {label}
      {status === 'running' && <span className="step-pill__spinner" />}
      {status === 'done' && <span className="step-pill__check">✓</span>}
    </div>
  )
}

export default function TicketForm({ onSubmit, isProcessing, stepStatus }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [errors, setErrors] = useState({})

  function handleChange(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = 'Customer name is required.'
    if (!form.email.trim()) {
      next.email = 'Email is required.'
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'Enter a valid email (must contain @ and a dot).'
    }
    if (!form.subject.trim()) next.subject = 'Subject is required.'
    if (!form.message.trim()) next.message = 'Message is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit(form)
  }

  return (
    <div className="card">
      <h2>Submit a Support Ticket</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Customer Name</label>
          <input
            id="name"
            type="text"
            value={form.name}
            disabled={isProcessing}
            onChange={(e) => handleChange('name', e.target.value)}
          />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>

        <div className="field">
          <label htmlFor="email">Customer Email</label>
          <input
            id="email"
            type="text"
            value={form.email}
            disabled={isProcessing}
            onChange={(e) => handleChange('email', e.target.value)}
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="field">
          <label htmlFor="subject">Subject</label>
          <input
            id="subject"
            type="text"
            value={form.subject}
            disabled={isProcessing}
            onChange={(e) => handleChange('subject', e.target.value)}
          />
          {errors.subject && <p className="field-error">{errors.subject}</p>}
        </div>

        <div className="field">
          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            rows={5}
            value={form.message}
            disabled={isProcessing}
            onChange={(e) => handleChange('message', e.target.value)}
          />
          {errors.message && <p className="field-error">{errors.message}</p>}
        </div>

        <button type="submit" className="btn-primary" disabled={isProcessing}>
          {isProcessing ? 'Processing…' : 'Submit Ticket'}
        </button>
      </form>

      {isProcessing && (
        <div className="progress-track">
          <StepPill label="1. Classify" status={stepStatus.classify} />
          <StepPill label="2. Generate Reply" status={stepStatus.reply} />
          <StepPill label="3. Escalation Check" status={stepStatus.escalate} />
        </div>
      )}
    </div>
  )
}
