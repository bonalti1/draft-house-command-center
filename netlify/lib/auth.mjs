// Founder-only sessions: a signed, HttpOnly, Secure, SameSite=Strict cookie, and a CSRF token
// that every write must echo in a header. Secrets come only from the hosting environment.
import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const COOKIE = '__Host-fs';
const MAX_AGE = 30 * 24 * 3600; // 30 days

const b64 = (s) => Buffer.from(s).toString('base64url');
const digest = (s) => createHash('sha256').update(String(s)).digest();
function secret() {
  const s = process.env.SESSION_SECRET || '';
  if (s.length < 32) throw Object.assign(new Error('Sign-in is not configured on the host.'), { status: 503 });
  return s;
}
const sign = (data) => createHmac('sha256', secret()).update(data).digest('base64url');
const sameBytes = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

export function passwordConfigured() {
  return (process.env.FOUNDER_PASSWORD || '').length >= 12 && (process.env.SESSION_SECRET || '').length >= 32;
}
export function checkPassword(given) {
  const want = process.env.FOUNDER_PASSWORD || '';
  if (want.length < 12) return false;
  return timingSafeEqual(digest(given), digest(want));
}

export function issueSession() {
  const now = Math.floor(Date.now() / 1000);
  const payload = { v: process.env.SESSION_VERSION || '1', iat: now, exp: now + MAX_AGE, csrf: randomBytes(24).toString('base64url') };
  const data = b64(JSON.stringify(payload));
  const value = `${data}.${sign(data)}`;
  return { payload, cookie: `${COOKIE}=${value}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Strict` };
}
export const clearCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

export function readSession(req) {
  const raw = (req.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(COOKIE + '='));
  if (!raw) return null;
  const [data, mac] = raw.slice(COOKIE.length + 1).split('.');
  if (!data || !mac || !sameBytes(mac, sign(data))) return null;
  let p;
  try { p = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')); } catch { return null; }
  if (p.v !== (process.env.SESSION_VERSION || '1') || p.exp < Date.now() / 1000) return null;
  return p;
}

// A write must come from this site, with the session's CSRF token.
export function checkWrite(req, session) {
  const origin = req.headers.get('origin');
  const self = new URL(req.url).origin;
  if (!origin || origin !== self) return 'This request did not come from the app.';
  const token = req.headers.get('x-csrf-token') || '';
  if (!session || !sameBytes(token, session.csrf)) return 'The page is out of date. Reload and try again.';
  return null;
}

export const clientKey = (req, context) => createHash('sha256').update(String(context?.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown')).digest('hex').slice(0, 24);
