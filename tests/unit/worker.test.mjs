// API: the Worker's headers, health, refusals, tracing and logs.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ASSETS } from "../../scripts/serve.mjs";
import worker from "../../src/index.js";

const lines = []; console.log = (x) => lines.push(x); console.error = (x) => lines.push(x);
const get = (path, init, env = {}) => worker.fetch(new Request(`https://ring-rosie.test${path}`, init), { ASSETS, ...env });

test("API-01 health reports version and commit", async () => { const r = await get("/api/health"), b = await r.json(); assert.equal(r.status, 200); assert.equal(b.status, "ok"); assert.match(b.version, /^\d+\.\d+\.\d+$/); assert.ok(b.commit); });
test("API-02 health says down when the page can't be served", async () => { const r = await worker.fetch(new Request("https://x.test/api/health"), { ASSETS: { fetch: async () => { throw new Error("gone"); } } }); assert.equal(r.status, 503); assert.equal((await r.json()).status, "down"); });
test("API-03 every kind of response has the security headers and a trace id", async () => {
  for (const [p, init, s] of [["/", {}, 200], ["/nope", {}, 404], ["/", { method: "POST" }, 405], ["/api/health", {}, 200]]) {
    const r = await get(p, init), h = r.headers; assert.equal(r.status, s, p);
    assert.match(h.get("content-security-policy"), /default-src 'none'.*script-src 'self';.*connect-src 'none'.*frame-ancestors 'none'.*upgrade-insecure-requests/);
    assert.match(h.get("strict-transport-security"), /max-age=63072000/); assert.equal(h.get("x-content-type-options"), "nosniff"); assert.match(h.get("permissions-policy"), /microphone=\(self\)/); assert.match(h.get("x-trace-id"), /^[0-9a-f]{32}$/); assert.equal(h.get("set-cookie"), null);
  }
});
test("API-04 nothing outside public/ is served", async () => { for (const p of ["/.env", "/.git/HEAD", "/src/index.js", "/../package.json", "/%2e%2e/package.json", "/..%2fpackage.json", "/api/nope"]) assert.equal((await get(p)).status, 404, p); });
test("API-05 a valid trace is continued, a bad one is replaced", async () => {
  const id = "a".repeat(32); assert.equal((await get("/", { headers: { traceparent: `00-${id}-${"b".repeat(16)}-01` } })).headers.get("x-trace-id"), id);
  for (const t of ["junk", `00-${"0".repeat(32)}-${"b".repeat(16)}-01`]) assert.match((await get("/", { headers: { traceparent: t } })).headers.get("x-trace-id"), /^(?!0{32})[0-9a-f]{32}$/);
});
test("API-06 one log line per request, with nothing personal", async () => {
  lines.length = 0; await get("/someone@example.com?name=Joan", { headers: { "cf-connecting-ip": "203.0.113.9", cookie: "a=secret", "user-agent": "Mozilla/5.0 Private" } });
  assert.equal(lines.length, 1); assert.doesNotMatch(lines[0], /someone|Joan|203\.0|secret|Private/); const l = JSON.parse(lines[0]); assert.equal(l.event, "request"); assert.equal(l.status, 404); assert.match(l.trace_id, /^[0-9a-f]{32}$/);
});
test("API-07 SITE_ON=false closes the site but keeps health readable", async () => { assert.equal((await get("/", {}, { SITE_ON: "false" })).status, 503); const h = await get("/api/health", {}, { SITE_ON: "false" }); assert.equal(h.status, 200); assert.equal((await h.json()).status, "off"); });
test("API-08 fonts are cached, the page is not", async () => { assert.match((await get("/fonts/baloo-2.woff2")).headers.get("cache-control"), /max-age=2592000/); assert.equal((await get("/")).headers.get("cache-control"), null); });
