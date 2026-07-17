# Smart Support Ticket Workflow — React App

A React web app that runs a support ticket through a 3-step LLM pipeline —
**Classify → Generate Reply → Escalation Check** — entirely in the browser,
with a live session log of every ticket processed.

## Setup

```bash
npm install
cp .env.example .env
# then edit .env and paste your real Groq API key into REACT_APP_GROQ_KEY
npm run dev
```

Get a free Groq API key at https://console.groq.com/keys.

> Note: this project uses **Vite** instead of Create React App for faster
> setup, but keeps the `REACT_APP_` env variable naming convention from the
> spec. `vite.config.js` sets `envPrefix: 'REACT_APP_'` so `.env` variables
> named `REACT_APP_*` are exposed via `import.meta.env.REACT_APP_*` (Vite's
> equivalent of CRA's `process.env`).

## Project Structure

```
src/
  App.jsx                     — orchestrates the 3-step workflow
  prompts.js                  — every prompt template, as named exported functions
  hooks/
    useLLMWorkflow.js         — the ONLY place that calls the LLM API
  components/
    TicketForm.jsx            — ticket submission form + validation + progress
    ClassificationResult.jsx  — Step 1 display (category + urgency badge)
    ReplyCard.jsx              — Step 2 display (reply + copy button)
    EscalationResult.jsx      — Step 3 display (escalation banner)
    TicketLog.jsx              — session log of all processed tickets
```

## How the workflow runs

1. **Ticket Submission** — user fills Customer Name, Email, Subject, Message.
   All fields are validated (non-empty, email must contain `@` and a dot)
   before submission is allowed.
2. **Step 1 — Classification**: an LLM call classifies the ticket into one of
   `Billing / Technical / Account / Feature Request / Other` and rates
   urgency as `Low / Medium / High`, returned as strict JSON.
3. **Step 2 — Reply Generation**: a second LLM call writes a customer-facing
   reply. The system prompt adapts tone based on the Step 1 result — High
   urgency gets a more apologetic, priority-focused tone.
4. **Step 3 — Escalation Decision**: a third LLM call decides whether to
   escalate to a human agent, considering category, urgency, and the
   original message together. **Safety override**: regardless of what the
   LLM's JSON says, the app force-escalates any ticket already marked High
   urgency in Step 1.
5. Each fully processed ticket is appended to the session log (kept in React
   state, so it persists across multiple submissions in the same browser tab).

## Prompt design

All prompts live in `prompts.js` as small, named, reusable functions that
take the dynamic ticket/classification data and return a complete prompt
string. `useLLMWorkflow.js` imports these — it never builds prompt strings
inline, and no component ever calls the LLM API directly.

- Classification and Escalation prompts request **strict JSON only** (no
  markdown fences), which is defensively stripped and parsed with
  `JSON.parse` (never manually reconstructed as a string, which is what
  broke a previous n8n workflow of mine when quotes in the AI output weren't
  escaped correctly).
- The escalation `"escalate"` field is normalised to a real boolean
  (`toBoolean` helper) since LLMs sometimes return `"true"` as a string
  rather than a literal boolean.

## Known limitations

- No backend — the Groq API key is exposed in the browser bundle at build
  time. Fine for this assignment/demo; not meant for production use.
- No `localStorage`/persistence across page refreshes — the log is
  intentionally session-only per the spec.
