import { useState, useCallback } from 'react'
import {
  buildClassificationPrompt,
  buildClassificationUserMessage,
  buildReplyPrompt,
  buildReplyUserMessage,
  buildEscalationPrompt,
  buildEscalationUserMessage,
} from '../prompts.js'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'

/**
 * Strips markdown code fences (```json ... ```) that some models wrap
 * around JSON output, then parses it safely. Never manually rebuilds
 * JSON strings — always uses JSON.parse directly on the cleaned text.
 */
function safeParseJSON(raw) {
  const cleaned = raw
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim()
  try { 
    return JSON.parse(cleaned)
  } catch (err) {
    throw new Error('Failed to parse LLM JSON response: ' + raw)
  }
}

/**
 * Normalises a boolean-ish value that may come back as true/false,
 * "true"/"false", or other casing/whitespace variants from the LLM.
 */
function toBoolean(value) {
  return String(value).trim().toLowerCase() === 'true'
}

/**
 * The ONLY place in the app that talks to the LLM API.
 * All 3 workflow steps (classify, reply, escalate) call through this
 * single generic function with their own system prompt + user message.
 */
async function callLLM(systemPrompt, userMessage) {
  const apiKey = import.meta.env.REACT_APP_GROQ_KEY

  if (!apiKey) {
    throw new Error(
      'Missing REACT_APP_GROQ_KEY. Add it to your .env file (see .env.example).'
    )
  }

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.4,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`LLM API error (${res.status}): ${errText}`)
  }

  const data = await res.json()
  return data.choices[0].message.content
}

export function useLLMWorkflow() {
  // status for each of the 3 steps: 'pending' | 'running' | 'done' | 'error'
  const [stepStatus, setStepStatus] = useState({
    classify: 'pending',
    reply: 'pending',
    escalate: 'pending',
  })
  const [log, setLog] = useState([])
  const [workflowError, setWorkflowError] = useState(null)

  const resetStatus = useCallback(() => {
    setStepStatus({ classify: 'pending', reply: 'pending', escalate: 'pending' })
    setWorkflowError(null)
  }, [])

  /** Step 1 — Classification */
  const classifyTicket = useCallback(async (ticket) => {
    const raw = await callLLM(
      buildClassificationPrompt(),
      buildClassificationUserMessage(ticket)
    )
    const parsed = safeParseJSON(raw)
    return {
      category: parsed.category,
      urgency: parsed.urgency,
      reasoning: parsed.reasoning,
    }
  }, [])

  /** Step 2 — Personalised reply generation */
  const generateReply = useCallback(async (ticket, classification) => {
    const raw = await callLLM(
      buildReplyPrompt(classification),
      buildReplyUserMessage(ticket)
    )
    return raw.trim()
  }, [])

  /** Step 3 — Escalation decision */
  const checkEscalation = useCallback(async (ticket, classification) => {
    const raw = await callLLM(
      buildEscalationPrompt(),
      buildEscalationUserMessage(ticket, classification)
    )
    const parsed = safeParseJSON(raw)
    let escalate = toBoolean(parsed.escalate)
    let reason = parsed.reason

    // Hard safety-net rule: High urgency ALWAYS escalates to a human,
    // regardless of what the LLM's JSON says. This overrides the model.
    if (classification.urgency === 'High' && !escalate) {
      escalate = true
      reason = `Auto-escalated: High urgency overrides model decision. (Model reasoning: ${reason})`
    }

    return { escalate, reason }
  }, [])

  /**
   * Runs the full 3-step pipeline in sequence, updating step status
   * as each one starts/finishes, then appends the finished ticket to
   * the session log.
   */
  const processTicket = useCallback(
    async (ticket) => {
      resetStatus()
      try {
        setStepStatus((s) => ({ ...s, classify: 'running' }))
        const classification = await classifyTicket(ticket)
        setStepStatus((s) => ({ ...s, classify: 'done', reply: 'running' }))

        const reply = await generateReply(ticket, classification)
        setStepStatus((s) => ({ ...s, reply: 'done', escalate: 'running' }))

        const escalation = await checkEscalation(ticket, classification)
        setStepStatus((s) => ({ ...s, escalate: 'done' }))

        const entry = {
          id: Date.now(),
          ticket,
          classification,
          reply,
          escalation,
        }
        setLog((prev) => [entry, ...prev])
        return entry
      } catch (err) {
        setWorkflowError(err.message)
        throw err
      }
    },
    [classifyTicket, generateReply, checkEscalation, resetStatus]
  )

  return {
    processTicket,
    stepStatus,
    log,
    workflowError,
  }
}
