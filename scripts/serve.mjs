// Local server with no dependencies: runs the real Worker (src/index.js) on Node with files from public/.
// `npx wrangler dev` runs the same code on Cloudflare's own runtime.
import "./build.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const { default: worker } = await import("../src/index.js");
const root = fileURLToPath(new URL("../public", import.meta.url));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8" };
export const ASSETS = {
  async fetch(request) {
    try {
      const path = normalize(decodeURIComponent(new URL(request.url).pathname)), file = join(root, path === sep ? "index.html" : path);
      if (!file.startsWith(root + sep)) throw new Error("outside");
      return new Response(await readFile(file), { headers: { "content-type": TYPES[extname(file)] || "application/octet-stream" } });
    } catch { return new Response(null, { status: 404 }); }
  },
};
export function serve(port, vars = {}) {
  const env = { ENVIRONMENT: "development", ...process.env, ASSETS, ...vars };
  const server = createServer(async (req, res) => {
    const response = await worker.fetch(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: Object.entries(req.headers).filter(([, v]) => typeof v === "string") }), env);
    res.writeHead(response.status, Object.fromEntries(response.headers)).end(req.method === "HEAD" ? undefined : Buffer.from(await response.arrayBuffer()));
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 8813;
  await serve(port);
  console.log(`Ready on http://localhost:${port}`);
}
