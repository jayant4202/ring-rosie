// Request tracing: W3C Trace Context IDs and one structured JSON log line per request, in the same shape as
// the other prototypes on jayantgoswami.com. No IP address, cookie, query string, user agent or body is logged.
const TRACEPARENT = /^00-([0-9a-f]{32})-([0-9a-f]{16})-[0-9a-f]{2}$/;
export const randomHex = (bytes) => [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");

/** Continues the caller's trace if it sent a valid `traceparent`, otherwise starts a new one. */
export function startTrace(request) {
  const m = TRACEPARENT.exec((request.headers.get("traceparent") || "").trim().toLowerCase());
  const valid = m && !/^0+$/.test(m[1]) && !/^0+$/.test(m[2]);
  const traceId = valid ? m[1] : randomHex(16), spanId = randomHex(8);
  return { traceId, spanId, parentSpanId: valid ? m[2] : null, traceparent: `00-${traceId}-${spanId}-01` };
}
export function clientClass(ua) {
  if (!ua) return "unknown";
  if (/bot|crawl|spider|slurp|fetch|curl|wget|python|httpclient|headless/i.test(ua)) return "bot";
  return /mozilla|safari|chrome|firefox|edg/i.test(ua) ? "browser" : "other";
}
export function requestFields(request, url, trace, status) {
  return {
    trace_id: trace.traceId, span_id: trace.spanId, parent_span_id: trace.parentSpanId, method: request.method,
    // An address we don't serve can hold anything, such as an email someone pasted, so it isn't kept.
    path: status < 400 ? url.pathname : "(not served)", client: clientClass(request.headers.get("user-agent")), colo: request.cf?.colo ?? null, country: request.cf?.country ?? null,
  };
}
/** Writes one structured log line. Logging must never break a request. */
export function log(level, event, fields = {}) {
  try { console[level === "error" ? "error" : "log"](JSON.stringify({ ts: new Date().toISOString(), level, event, ...fields })); } catch { /* never throw from logging */ }
}
