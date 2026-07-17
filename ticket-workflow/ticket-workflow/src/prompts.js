// All prompt templates live here, as named exported functions.
// Each function accepts the dynamic ticket data it needs and returns
// the complete prompt string. useLLMWorkflow.js imports these and
// passes them to the LLM — it never builds prompt strings itself.

/**
 * Step 1 — Classification prompt.
 * Classifies the ticket into one of 5 categories and rates urgency.
 */
export function buildClassificationPrompt() {
  return `You are a support-ticket triage assistant.

Classify the incoming customer support ticket into exactly ONE of these
five categories: "Billing", "Technical", "Account", "Feature Request", "Other".

Also rate the urgency of the ticket as exactly one of: "Low", "Medium", "High",
based on the tone and content of the message (e.g. angry/blocking/losing money
language = High; simple question = Low).

Respond with STRICT JSON ONLY, no markdown fences, no extra text, in exactly
this shape:
{"category": "...", "urgency": "...", "reasoning": "..."}

The "reasoning" field must be a single sentence explaining why you chose that
category and urgency.`
}

export function buildClassificationUserMessage(ticket) {
  return `Customer Name: ${ticket.name}
Subject: ${ticket.subject}
Message: ${ticket.message}`
}

/**
 * Step 2 — Personalised reply generation prompt.
 * Tone adapts based on the category and urgency from Step 1.
 */
export function buildReplyPrompt(classification) {
  const urgencyTone =
    classification.urgency === 'High'
      ? 'Be extra apologetic, empathetic, and reassuring — this customer is upset. Acknowledge the issue explicitly and mention that it is being treated with priority.'
      : classification.urgency === 'Medium'
      ? 'Be warm, clear, and reassuring, with a normal (non-urgent) but attentive tone.'
      : 'Be friendly, helpful, and calm — this is a low-urgency matter.'

  return `You are a professional and empathetic customer support agent for XYZ.

Write a customer-facing reply email responding to the ticket below.
The ticket has already been classified as category "${classification.category}"
with urgency "${classification.urgency}".

${urgencyTone}

Rules:
- Keep the reply between 80 and 120 words.
- Address the customer by name.
- Do not invent specific account details, refund amounts, or timelines you were
  not given — stay general and reassuring instead.
- Sign off as "XYZ Support Team".
- Respond with plain text only (the email body itself), no JSON, no markdown.`
}

export function buildReplyUserMessage(ticket) {
  return `Customer Name: ${ticket.name}
Subject: ${ticket.subject}
Message: ${ticket.message}`
}

/**
 * Step 3 — Escalation decision prompt.
 * Considers category, urgency, and the full message together.
 */
export function buildEscalationPrompt() {
  return `You are an escalation-decision assistant for a customer support team.

Given the ticket's category, urgency, and original message, decide whether
this ticket should be escalated to a human agent instead of being fully
handled by the automated reply.

Escalate to a human if any of the following apply:
- Urgency is High.
- The message suggests legal threats, cancellation intent, repeated complaints,
  or a possible churn risk.
- The category is "Account" or "Billing" AND the tone suggests financial harm.

Respond with STRICT JSON ONLY, no markdown fences, no extra text, in exactly
this shape:
{"escalate": true, "reason": "..."}
or
{"escalate": false, "reason": "..."}

The "reason" field must be a single sentence explaining the decision.`
}

export function buildEscalationUserMessage(ticket, classification) {
  return `Category: ${classification.category}
Urgency: ${classification.urgency}
Customer Name: ${ticket.name}
Subject: ${ticket.subject}
Message: ${ticket.message}`
}
