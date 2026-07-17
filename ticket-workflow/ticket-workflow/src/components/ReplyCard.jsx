import { useState } from 'react'

export default function ReplyCard({ reply }) {
  const [copied, setCopied] = useState(false)

  if (!reply) return null

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(reply)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }

  return (
    <div className="card">
      <h3>Step 2 — Personalised Reply</h3>
      <div className="reply-box">{reply}</div>
      <button className="btn-secondary" onClick={handleCopy}>
        {copied ? 'Copied ✓' : 'Copy Reply'}
      </button>
    </div>
  )
}
