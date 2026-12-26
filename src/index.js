// Ring Rosie Worker: serves the static prototype with security headers, a trace id and one log line per
// request. It holds no data and calls nothing else. The product itself runs in the browser (public/).
import { BUILD } from "./generated/build.js";
import { json, notice, securityHeaders, withHeaders } from "./lib/http.js";
import { log, requestFields, startTrace } from "./lib/trace.js";

/** ok when the page itself can be served, so a broken deploy shows up here and in the smoke test. */
async function health(env, url) {
  const page = await env.ASSETS.fetch(new Request(new URL("/", url))).then((r) => r.ok, () => false);
  const on = env.SITE_ON !== "false";
  return json({ status: page ? (on ? "ok" : "off") : "down", version: BUILD.version, commit: BUILD.commit, checks: { page: page ? "ok" : "failing", site: on ? "on" : "off" } }, page ? 200 : 503);
}

async function route(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") return withHeaders(notice(405, "That method isn’t allowed here."), { Allow: "GET, HEAD" });
  if (url.pathname === "/api/health") return health(env, url);
  if (env.SITE_ON === "false") return withHeaders(notice(503, "Ring Rosie is resting. Please come back later."), { "Retry-After": "3600" });
  const asset = await env.ASSETS.fetch(request);
  if (asset.status === 404) return notice(404, "There’s nothing at this address.");
  return url.pathname.startsWith("/fonts/") && asset.ok ? withHeaders(asset, { "Cache-Control": "public, max-age=2592000" }) : asset;
}

export default {
  async fetch(request, env) {
    const started = Date.now(), url = new URL(request.url), trace = startTrace(request);
    let response, error = null;
    try { response = await route(request, env, url); } catch (e) { error = e.message; response = notice(500, "Something went wrong on our side. Please try again."); }
    response = withHeaders(response, { ...securityHeaders({ upgrade: (env.ENVIRONMENT ?? "production") === "production" }), "X-Trace-Id": trace.traceId, traceparent: trace.traceparent });
    log(response.status >= 500 ? "error" : "info", "request", { ...requestFields(request, url, trace, response.status), status: response.status, duration_ms: Date.now() - started, error, version: BUILD.version });
    return response;
  },
};
