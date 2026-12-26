# Observability

## Requests

Every request writes one JSON line and carries a trace ID in the `X-Trace-Id` response header.

| Field | Meaning |
|---|---|
| `ts`, `level`, `event` | Time, `info` or `error`, always `request` |
| `trace_id`, `span_id`, `parent_span_id` | W3C trace context, continued from the caller if it sent one |
| `method`, `path`, `status`, `duration_ms` | The request. Unknown paths are logged as `(not served)` |
| `client`, `country`, `colo` | Browser type, country, Cloudflare location |
| `error`, `version` | What failed, and the release |

It never holds an IP address, query text, name or spoken word.

**Where:** Cloudflare → Workers & Pages → ring-rosie → **Observability**. Logs and traces are kept for every request, for as long as the plan allows. To follow one visit's request, search for its trace ID.

## In the page

`window.RR_EVENTS` holds event names and times in memory. Nothing is sent.

| Step | Events |
|---|---|
| Any screen | `screen_*` |
| Ask | `setup_done`, `sample_heard`, `call_heard`, `scam_heard`, `request_app`, `request_refused`, `emergency_heard`, `mic_unavailable` |
| Approve | `reply_changed`, `approved`, `refused` |
| Value and money | `errand_done`, `paywall_seen`, `plan_chosen` |

## Alerts

The daily smoke test checks the site, headers, refusals and certificate. GitHub emails the owner when it fails.

## The real product

Every event carries the channel (phone or app) and one trace ID that follows a request through conversation, decision, approval, order and call back. Alert on wrong orders, purchases outside the rules, refused requests and calls handed to a person. Run a test call every day.
