// A static server for ./site: node scripts/serve.mjs <port>. Only this project's ports, 9725 to 9749.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const port = Number(process.argv[2]);
if (!(port >= 9725 && port <= 9749)) throw new Error("name a port from 9725 to 9749");
const root = resolve(import.meta.dirname, "..", "site");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".hdr": "image/vnd.radiance",
  ".webp": "image/webp",
  ".wasm": "application/wasm",
  ".xml": "application/xml",
};

export const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url ?? "/", "http://x").pathname));
  let file = join(root, path);
  if (existsSync(file) && statSync(file).isDirectory()) {
    // as GitHub Pages does: a folder's address ends in a slash, or the page's own links would be read from the wrong place
    if (!path.endsWith("/")) {
      const { search } = new URL(request.url ?? "/", "http://x");
      response.writeHead(301, { location: `${path}/${search}` }).end();
      return;
    }
    file = join(file, "index.html");
  }
  if (!file.startsWith(root) || !existsSync(file)) {
    response.writeHead(404).end("not found");
    return;
  }
  response.writeHead(200, {
    "content-type": TYPES[extname(file)] ?? "application/octet-stream",
    "cache-control": "no-store",
  });
  createReadStream(file).pipe(response);
}).listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}/`));
