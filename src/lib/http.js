// Security headers (portfolio docs/PROTOTYPES.md §2, tightened) and small responses.
export function securityHeaders({ upgrade = true } = {}) {
  return {
    "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
    "Content-Security-Policy": [
      "default-src 'none'", "script-src 'self'", "style-src 'self'", "font-src 'self'", "img-src 'self' data:", "connect-src 'none'",
      "frame-src 'none'", "frame-ancestors 'none'", "base-uri 'none'", "form-action 'self'", "object-src 'none'", ...(upgrade ? ["upgrade-insecure-requests"] : []),
    ].join("; "),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    // The microphone is for in-app voice, on this site only and only after the visitor presses the button.
    "Permissions-Policy": "camera=(), microphone=(self), geolocation=(), payment=(), usb=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
  };
}
export function withHeaders(response, headers) {
  const r = new Response(response.body, response);
  for (const [k, v] of Object.entries(headers)) r.headers.set(k, v);
  return r;
}
export const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
/** `message` is always one of our own sentences, never something a visitor sent. */
export const notice = (status, message) => new Response(`<!DOCTYPE html><html lang="en" data-default-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Ring Rosie</title><script src="/theme.js"></script><link rel="stylesheet" href="/styles.css"></head><body><main class="band stack"><h1>${message}</h1><p><a href="/">Go to Ring Rosie</a></p></main></body></html>`, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
