import { useState } from 'react'
import { useLLMWorkflow } from './hooks/useLLMWorkflow.js'
import TicketForm from './components/TicketForm.jsx'
import ClassificationResult from './components/ClassificationResult.jsx'
import ReplyCard from './components/ReplyCard.jsx'
import EscalationResult from './components/EscalationResult.jsx'
import TicketLog from './components/TicketLog.jsx'

export default function App() {
  const { processTicket, stepStatus, log, workflowError } = useLLMWorkflow()
  const [isProcessing, setIsProcessing] = useState(false)
  const [latestResult, setLatestResult] = useState(null)

  async function handleSubmit(ticket) {
    setIsProcessing(true)
    setLatestResult(null)
    try {
      const entry = await processTicket(ticket)
      setLatestResult(entry)
    } catch (err) {
      // workflowError from the hook already holds the message;
      // it's rendered below.
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Smart Support Ticket Workflow</h1>
        <p>Classify → Reply → Escalate — powered by a 3-step LLM pipeline.</p>
      </header>

      <main className="app-main">
        <section className="app-column">
          <TicketForm
            onSubmit={handleSubmit}
            isProcessing={isProcessing}
            stepStatus={stepStatus}
          />

          {workflowError && (
            <div className="card">
              <div className="banner banner--red">Workflow Error</div>
              <p className="reasoning-text">{workflowError}</p>
            </div>
          )}

          {latestResult && !isProcessing && (
            <>
              <ClassificationResult classification={latestResult.classification} />
              <ReplyCard reply={latestResult.reply} />
              <EscalationResult escalation={latestResult.escalation} />
            </>
          )}
        </section>

        <section className="app-column">
          <TicketLog log={log} />
        </section>
      </main>
    </div>
  )
}
