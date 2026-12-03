// Local run: serves app/ and routes /api/* to the same function Netlify runs.
// Needs GITHUB_TOKEN, FOUNDER_PASSWORD and SESSION_SECRET in the environment, and LOCAL_STORE_DIR for storage.
import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import handler from '../netlify/functions/api.mjs';

const root = resolve(new URL('../app', import.meta.url).pathname);
const port = Number(process.env.PORT || 8766);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname.startsWith('/api/')) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const r = await handler(new Request(url, { method: req.method, headers: req.headers, body: req.method === 'GET' ? undefined : body }), { ip: req.socket.remoteAddress });
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  const f = join(root, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
}).listen(port, () => console.log(`Founder Studio on http://localhost:${port}`));
