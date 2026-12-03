// Durable storage: Netlify Blobs on the host; a local folder when LOCAL_STORE_DIR is set (tests).
import { getStore } from '@netlify/blobs';
import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

function local(dir) {
  mkdirSync(dir, { recursive: true });
  const f = (k) => join(dir, encodeURIComponent(k));
  return {
    async get(k) { return existsSync(f(k)) ? JSON.parse(readFileSync(f(k), 'utf8')) : null; },
    async set(k, v) { writeFileSync(f(k), JSON.stringify(v)); },
    async list(prefix) { return readdirSync(dir).map(decodeURIComponent).filter((k) => k.startsWith(prefix)).sort(); },
  };
}
function blobs() {
  const s = getStore({ name: 'founder-studio', consistency: 'strong' });
  return {
    get: (k) => s.get(k, { type: 'json' }),
    set: (k, v) => s.setJSON(k, v),
    async list(prefix) { const { blobs } = await s.list({ prefix }); return blobs.map((b) => b.key).sort(); },
  };
}
let kv;
export const store = () => (kv ||= process.env.LOCAL_STORE_DIR ? local(process.env.LOCAL_STORE_DIR) : blobs());

// Audit trail: one record per event, append-only, newest last by key.
export async function audit(event) {
  const at = new Date().toISOString();
  const key = `audit/${at}-${Math.random().toString(36).slice(2, 8)}`;
  const rec = { at, ...event };
  await store().set(key, rec);
  return rec;
}
export async function auditList(limit = 100) {
  const keys = (await store().list('audit/')).slice(-limit);
  return (await Promise.all(keys.map((k) => store().get(k)))).filter(Boolean);
}

// Fixed-window counter, for sign-in attempts and write limits.
export async function hit(key, limit, windowSec) {
  const now = Date.now();
  const k = `limit/${key}`;
  const cur = (await store().get(k)) || { start: now, n: 0 };
  if (now - cur.start > windowSec * 1000) { cur.start = now; cur.n = 0; }
  cur.n += 1;
  await store().set(k, cur);
  return cur.n <= limit;
}
