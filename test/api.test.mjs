// Server rules, against a fake GitHub: sign-in, CSRF, allowlist, the coordination protocol,
// duplicate prevention, explicit confirmation, the audit trail, and no token in any answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const TOKEN = 'ghp_test_secret_token_never_shown_0000';
process.env.LOCAL_STORE_DIR = mkdtempSync(join(tmpdir(), 'fs-store-'));
process.env.GITHUB_TOKEN = TOKEN;
process.env.FOUNDER_PASSWORD = 'correct horse battery';
process.env.SESSION_SECRET = 'x'.repeat(48);

// Fake GitHub: records every call; answers the reads the app makes.
const calls = [];
let nextIssue = 500;
const decision = { number: 97, title: 'Founder decisions: test', state: 'open', html_url: 'https://github.com/bonalti1/IDEAS/issues/97', labels: [{ name: 'founder-decision' }, { name: 'agent:founder' }], body: 'x', created_at: '2026-12-03T16:00:00Z', updated_at: '2026-12-03T16:00:00Z', comments: 0 };
const task = { ...decision, number: 96, title: 'A task', labels: [{ name: 'task' }, { name: 'agent:building' }] };
const comments = [];
// Fake OpenAI: background responses that finish on the second poll, with text and one picture.
const OPENAI_KEY = 'sk-test-openai-key-never-shown-0000';
const ai = { created: [], polls: 0 };
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(url);
  if (u.host === 'api.openai.com') {
    ai.lastAuth = init.headers?.Authorization;
    if (init.method === 'POST') { const b = JSON.parse(init.body); ai.created.push(b); return new Response(JSON.stringify({ id: `resp_${ai.created.length}`, status: 'queued' })); }
    ai.polls++;
    if (ai.polls % 2 === 1) return new Response(JSON.stringify({ id: u.pathname.split('/').pop(), status: 'in_progress' }));
    return new Response(JSON.stringify({ id: u.pathname.split('/').pop(), status: 'completed', output: [
      { type: 'image_generation_call', result: Buffer.from('PNGDATA').toString('base64') },
      { type: 'message', content: [{ type: 'output_text', text: 'Here is a **sketch** of the plan.' }] }] }));
  }
  calls.push({ method: init.method || 'GET', path: u.pathname + u.search, auth: init.headers?.Authorization, body: init.body });
  const ok = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { etag: '"e1"' } });
  const p = u.pathname;
  if (p.endsWith('/branches/claude%2Ffix-round-91') || p.endsWith('/branches/claude/fix-round-91')) return ok({ commit: { sha: 'ec865c0e715330987d0c2aa626f33c94fa1bd3ed', commit: { message: 'Round 91', committer: { date: '2026-12-03T16:00:00Z' } } } });
  if (p.endsWith('/issues') && init.method === 'POST') { const b = JSON.parse(init.body); const n = nextIssue++; return ok({ number: n, html_url: `https://github.com/bonalti1/IDEAS/issues/${n}`, ...b }, 201); }
  if (/\/issues\/\d+\/comments$/.test(p) && init.method === 'POST') return ok({ html_url: 'https://github.com/bonalti1/IDEAS/issues/97#issuecomment-1' }, 201);
  if (p.endsWith('/issues/97')) return ok(decision);
  if (p.endsWith('/issues/96')) return ok(task);
  if (/\/issues\/\d+$/.test(p)) return ok({ ...task, number: Number(p.split('/').pop()), title: 'Sent', labels: [{ name: 'task' }, { name: 'agent:building' }] });
  if (p.endsWith('/issues/comments')) return ok(comments);
  if (p.endsWith('/issues')) return ok([decision, task]);
  if (p.endsWith('/commits')) return ok([{ sha: 'ec865c0e715330987d0c2aa626f33c94fa1bd3ed', html_url: 'https://github.com/x', commit: { message: 'Round 91', committer: { date: '2026-12-03T16:00:00Z' } } }]);
  if (p.includes('/contents/')) return ok({ content: Buffer.from("This is a proposal for the founder's decision.\n### M1. Premium\n**Total: about 9 days.**\n").toString('base64') });
  return ok({ message: 'Not Found' }, 404);
};

const { default: handler } = await import('../netlify/functions/api.mjs');
const ORIGIN = 'https://studio.example.netlify.app';
let cookie = '', csrf = '';
async function call(path, { method = 'GET', body, origin = ORIGIN, token = csrf, withCookie = true, ip = '1.1.1.1' } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (origin) headers.origin = origin;
  if (token) headers['x-csrf-token'] = token;
  if (withCookie && cookie) headers.cookie = cookie;
  const res = await handler(new Request(ORIGIN + '/api/' + path, { method, headers, body: body ? JSON.stringify(body) : undefined }), { ip });
  const text = await res.text();
  assert.ok(!text.includes(TOKEN), 'the GitHub token must never appear in an answer');
  assert.ok(!text.includes('sk-test-openai'), 'the OpenAI key must never appear in an answer');
  return { status: res.status, body: JSON.parse(text), headers: res.headers };
}
const key = () => crypto.randomUUID();

test('nothing is readable without signing in', async () => {
  assert.equal((await call('data', { withCookie: false })).status, 401);
  assert.equal((await call('talk', { method: 'POST', body: {}, withCookie: false })).status, 401);
  assert.equal(calls.length, 0, 'GitHub is not called for an unauthenticated request');
});

test('a wrong password is refused, and attempts are limited', async () => {
  assert.equal((await call('login', { method: 'POST', body: { password: 'wrong password!!' }, token: '', ip: '9.9.9.9' })).status, 401);
  for (let i = 0; i < 4; i++) await call('login', { method: 'POST', body: { password: 'wrong password!!' }, token: '', ip: '9.9.9.9' });
  assert.equal((await call('login', { method: 'POST', body: { password: 'correct horse battery' }, token: '', ip: '9.9.9.9' })).status, 429);
});

test('sign-in from another site is refused', async () => {
  assert.equal((await call('login', { method: 'POST', body: { password: 'correct horse battery' }, origin: 'https://evil.example', token: '' })).status, 403);
});

test('the right password gives a secure session cookie', async () => {
  const r = await call('login', { method: 'POST', body: { password: 'correct horse battery' }, token: '' });
  assert.equal(r.status, 200);
  const set = r.headers.get('set-cookie');
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/']) assert.ok(set.includes(flag), flag);
  assert.ok(set.startsWith('__Host-fs='));
  cookie = set.split(';')[0];
  csrf = r.body.csrf;
});

test('a forged cookie is refused', async () => {
  const saved = cookie;
  cookie = cookie.slice(0, -3) + 'AAA';
  assert.equal((await call('data')).status, 401);
  cookie = saved;
});

test('live data comes from GitHub with the server token, never from the page', async () => {
  const before = calls.length;
  const r = await call('data');
  assert.equal(r.status, 200);
  assert.equal(r.body.project.commit.short, 'ec865c0');
  assert.equal(r.body.project.roadmap.milestones[0].id, 'M1');
  assert.ok(calls.slice(before).every((c) => c.auth === `Bearer ${TOKEN}` && c.path.startsWith('/repos/bonalti1/IDEAS/')));
});

test('writes need this site and the session CSRF token', async () => {
  const body = { recipient: 'building', priority: 'P3', title: 'Something to do here', text: 'Some instruction text', key: key() };
  assert.equal((await call('talk', { method: 'POST', body, token: 'wrong' })).status, 403);
  assert.equal((await call('talk', { method: 'POST', body, origin: 'https://evil.example' })).status, 403);
  assert.equal((await call('talk', { method: 'POST', body, origin: '' })).status, 403);
});

test('Talk opens one issue in the coordination protocol, once', async () => {
  const k = key();
  const body = { recipient: 'building', priority: 'P3', title: 'TEST: connection check', text: 'No action needed. Comment to acknowledge.', key: k };
  const before = calls.filter((c) => c.method === 'POST').length;
  const r = await call('talk', { method: 'POST', body });
  assert.equal(r.status, 201);
  const post = calls.filter((c) => c.method === 'POST').at(-1);
  const sent = JSON.parse(post.body);
  assert.deepEqual(sent.labels, ['task', 'agent:building', 'P3', 'status:open']);
  for (const f of ['Responsible agent:   Claude Building', 'Objective:           TEST: connection check', 'Priority:            P3', 'Branch and commit:   claude/fix-round-91 @ ec865c0', 'Next agent:          Founder']) assert.ok(sent.body.includes(f), f);
  // The same reviewed send again (a double tap or a retry) returns the same issue and posts nothing.
  const again = await call('talk', { method: 'POST', body });
  assert.equal(again.body.issue, r.body.issue);
  assert.equal(calls.filter((c) => c.method === 'POST').length, before + 1);
  // The same words to the same agent within a day are refused.
  assert.equal((await call('talk', { method: 'POST', body: { ...body, key: key() } })).status, 409);
});

test('Talk refuses what the protocol does not allow', async () => {
  const base = { recipient: 'building', priority: 'P2', title: 'A proper title here', text: 'A proper instruction', key: key() };
  assert.equal((await call('talk', { method: 'POST', body: { ...base, recipient: 'someone' } })).status, 400);
  assert.equal((await call('talk', { method: 'POST', body: { ...base, priority: 'P9' } })).status, 400);
  assert.equal((await call('talk', { method: 'POST', body: { ...base, title: 'two\nlines here' } })).status, 400);
  assert.equal((await call('talk', { method: 'POST', body: { ...base, labels: ['founder-decision'], text: 'x'.repeat(4001) } })).status, 400);
});

test('a decision is posted only when confirmed, only on an open founder decision', async () => {
  const base = { issue: 97, choice: 'Answer', text: '1: default, 2: (c), 3: no', key: key() };
  assert.equal((await call('decision', { method: 'POST', body: base })).status, 400, 'not confirmed');
  assert.equal((await call('decision', { method: 'POST', body: { ...base, issue: 96, confirmed: true } })).status, 400, 'not a founder decision');
  const r = await call('decision', { method: 'POST', body: { ...base, confirmed: true } });
  assert.equal(r.status, 201);
  const post = calls.filter((c) => c.method === 'POST').at(-1);
  assert.ok(post.path.endsWith('/issues/97/comments'));
  assert.equal(JSON.parse(post.body).body, 'Founder (via Founder Studio): Answer.\n\n1: default, 2: (c), 3: no');
});

test('the audit trail records the instruction, then its acknowledgement from the agent', async () => {
  let r = await call('data');
  const sent = r.body.audit.find((a) => a.type === 'instruction');
  assert.ok(sent && sent.issue && sent.recipient === 'building');
  assert.ok(!r.body.audit.some((a) => a.type === 'acknowledged'), 'not acknowledged before the agent says so');
  comments.push({ id: 1, issue_url: `https://api.github.com/repos/bonalti1/IDEAS/issues/${sent.issue}`, html_url: 'https://github.com/c1', created_at: new Date().toISOString(), body: '**Claude Building: acknowledged**\nSeen.' });
  r = await call('data');
  const ack = r.body.audit.filter((a) => a.type === 'acknowledged' && a.issue === sent.issue);
  assert.equal(ack.length, 1);
  assert.equal((await call('data')).body.audit.filter((a) => a.type === 'acknowledged').length, 1, 'recorded once');
  assert.ok(r.body.audit.some((a) => a.type === 'decision' && a.issue === 97));
  assert.ok(!r.body.audit.some((a) => a.type === 'signin'), 'sign-ins stay in the log but are not sent to the page');
});

test('signing out ends the session', async () => {
  const r = await call('logout', { method: 'POST', body: {} });
  assert.ok(r.headers.get('set-cookie').includes('Max-Age=0'));
});

test('without host secrets, sign-in is off rather than open', async () => {
  const saved = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = 'short';
  const r = await call('session', { withCookie: false });
  assert.equal(r.body.configured, false);
  assert.equal((await call('data')).status, 401);
  process.env.SESSION_SECRET = saved;
});

test('ChatGPT stays off until its key is set on the host', async () => {
  await call('login', { method: 'POST', body: { password: 'correct horse battery' }, token: '' }).then((r) => { cookie = r.headers.get('set-cookie').split(';')[0]; csrf = r.body.csrf; });
  delete process.env.OPENAI_API_KEY;
  assert.equal((await call('chat')).status, 503);
});

test('ChatGPT chat: background send, poll, text and a picture, key never shown', async () => {
  process.env.OPENAI_API_KEY = OPENAI_KEY;
  assert.equal((await call('chat', { withCookie: false })).status, 401);
  assert.equal((await call('chat/send', { method: 'POST', body: { text: 'hi' }, token: 'wrong' })).status, 403);
  let r = await call('chat/send', { method: 'POST', body: { text: 'Sketch the next two weeks' } });
  assert.equal(r.status, 200);
  assert.ok(r.body.pending);
  const req = ai.created.at(-1);
  assert.equal(req.background, true);
  assert.deepEqual(req.tools, [{ type: 'image_generation' }]);
  assert.ok(req.instructions.includes('Branch claude/fix-round-91 at ec865c0'), 'the chat knows the live project status');
  assert.equal(req.previous_response_id, undefined);
  assert.equal(ai.lastAuth, `Bearer ${OPENAI_KEY}`);
  assert.equal((await call('chat/send', { method: 'POST', body: { text: 'again' } })).status, 409, 'one answer at a time');
  r = await call('chat/poll');
  assert.ok(r.body.pending, 'still working');
  r = await call('chat/poll');
  assert.equal(r.body.pending, null);
  const reply = r.body.messages.at(-1);
  assert.equal(reply.role, 'chatgpt');
  assert.equal(reply.text, 'Here is a **sketch** of the plan.');
  assert.equal(reply.images.length, 1);
  const img = await handler(new Request(`${ORIGIN}/api/chat/img?k=${reply.images[0]}`, { headers: { cookie } }), {});
  assert.equal(img.status, 200);
  assert.equal(Buffer.from(await img.arrayBuffer()).toString(), 'PNGDATA');
  assert.equal((await handler(new Request(`${ORIGIN}/api/chat/img?k=${reply.images[0]}`), {})).status, 401, 'pictures need the session');
  assert.equal((await call('chat/send', { method: 'POST', body: { text: 'And next?' } })).status, 200);
  assert.equal(ai.created.at(-1).previous_response_id, 'resp_1', 'the conversation continues');
});

test('ChatGPT accepts a photo and refuses anything that is not one', async () => {
  await call('chat/poll'); await call('chat/poll');
  assert.equal((await call('chat/send', { method: 'POST', body: { image: 'data:text/html;base64,PHNjcmlwdD4=' } })).status, 400);
  const r = await call('chat/send', { method: 'POST', body: { text: 'What is this?', image: 'data:image/jpeg;base64,' + Buffer.from('JPEG').toString('base64') } });
  assert.equal(r.status, 200);
  const sent = ai.created.at(-1).input[0].content;
  assert.equal(sent[1].type, 'input_image');
  assert.equal(r.body.messages.at(-1).images.length, 1);
});

test('a new conversation starts clean, and the daily cap holds', async () => {
  await call('chat/poll'); await call('chat/poll');
  const r = await call('chat/new', { method: 'POST', body: {} });
  assert.equal(r.body.messages.length, 0);
  process.env.OPENAI_DAILY_MESSAGES = '3';
  assert.equal((await call('chat/send', { method: 'POST', body: { text: 'over the cap' } })).status, 429);
  delete process.env.OPENAI_DAILY_MESSAGES;
});
