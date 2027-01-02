# Architecture

## Prototype

```mermaid
flowchart LR
  V[Visitor's browser] -->|request| W[Worker: src/index.js]
  W -->|headers, trace ID, one log line| V
  W --> A[Static files: public/]
  W --> H[/api/health/]
```

| Part | Job |
|---|---|
| `public/config.js` | Every price, person, script, word list, limit and timing |
| `public/voice.js` | What a sentence means. Pure functions with no screen or network access |
| `public/app.js` | Screens, call player, conversation, text thread, spending rule |
| `public/theme.js` | Theme picker, copied from SignalDesk. Runs before the page is drawn |
| `src/index.js` | Serves `public/`, adds security headers, reports health, obeys `SITE_ON` |
| `src/lib/trace.js` | Trace ID (W3C `traceparent`) and the log line |
| `scripts/serve.mjs` | Runs the same Worker locally without Cloudflare |

**One conversation, one confirmation.** `hear(text, state)` adds to the list until the person says that's everything. Rosie then reads the list back once, and only a yes to that read-back confirms it. Anything else Rosie says cancels the read-back.

**Two ways in, one path.** A phone call and an in-app conversation produce the same list of requests, so limits, refusals and approval never depend on how it arrived.

**Spending rule.** `decide()` returns `never`, `ok` or `ask`. `never` always wins. `split()` adds up the whole day before testing the next request.

**One start for every errand.** `newErrand()` runs only when a call has finished or a read-back is confirmed. It decides once what is inside the limit, orders and counts that part immediately, and leaves the rest waiting for a yes. Opening a screen, pressing Back or moving the limit cannot create or approve anything.

**Approval by text.** `reply(text, groups, off)` turns an answer into yes, no, change or question. A change is applied and priced, then asked again. A yes that comes with a change is never treated as approval of the old total.

**Speech.** The hosting page's dictation if there is one, otherwise the browser's speech recognition, otherwise typing. Rosie does not listen while she speaks.

## Proposed product (not built)

1. **Voice agent (maker):** serves the phone line and the app, talks to the parent or family, says it is an AI, and produces a structured request.
2. **Checker:** compares the request with the transcript and rejects anything not said or not read back.
3. **Policy step (plain code):** returns `ok`, `ask` or `never`.
4. **Approval:** a text to the family with items, prices and the total. They answer in their own words; the policy step re-prices any change and asks again.
5. **Fulfilment:** a person at first, partner connections later.
6. **Orchestrator:** a durable workflow that owns each request's state, retries, time limits, handoff to a person and the call back.

## Data dictionary (proposed)

| Table | Main fields | Notes |
|---|---|---|
| `families` | id, plan, status, created_at | One paying account |
| `members` | id, family_id, role, name_enc, phone_enc, phone_hash | Encrypted; the hash is for lookup only |
| `rules` | family_id, limit_cents, updated_at | One row per change, so history is kept |
| `requests` | id, family_id, kind, state, cost_cents, decision, trace_id | Money in whole cents |
| `request_items` | id, request_id, label, cost_cents, approved | |
| `approvals` | id, request_id, member_id, answer, answered_at | Never edited after writing |
| `sessions` | id, channel (`phone` or `app`), family_id, seconds, consent, recording_ref, delete_after | Recording kept apart from logs |
| `audit_log` | id, trace_id, actor, action, at | Append only, no personal details |

Every table uses text ids and a `created_at`, and changes through numbered migrations, so new request kinds need no new tables.
