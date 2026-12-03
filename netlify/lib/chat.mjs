// ChatGPT planning chat. Server-only OpenAI key; one conversation at a time, kept in Blobs.
// Each send starts an OpenAI response in background mode and returns at once; the app polls
// until it is done, so no request waits longer than the host's function time limit.
import { store } from './store.mjs';

const OPENAI = 'https://api.openai.com/v1/';
const MAX_MESSAGES = 200;

export const chatConfigured = () => !!process.env.OPENAI_API_KEY;
const model = () => process.env.OPENAI_MODEL || 'gpt-5';
const dailyCap = () => Number(process.env.OPENAI_DAILY_MESSAGES || 100);

async function openai(method, path, body) {
  const res = await fetch(OPENAI + path, {
    method,
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(`ChatGPT answered ${res.status}${j.error?.message ? ': ' + j.error.message : ''}`), { status: 502 });
  return j;
}

const empty = () => ({ id: `c${Date.now().toString(36)}`, started: new Date().toISOString(), lastResponseId: null, pending: null, messages: [] });
export async function conversation() { return (await store().get('chat/current')) || empty(); }
async function save(c) { c.messages = c.messages.slice(-MAX_MESSAGES); await store().set('chat/current', c); }
export async function newConversation() { const c = empty(); await save(c); return c; }

// What the page sees: text and image links, never the stored image data.
export const view = (c) => ({ id: c.id, pending: c.pending ? { since: c.pending.since } : null, messages: c.messages });

export function instructions(summary) {
  return [
    'You are ChatGPT, the Draft House founder\'s planning partner inside Founder Studio, a private app.',
    'Talk plainly and briefly; the founder often reads on a phone and may listen to your reply spoken aloud.',
    'When a picture would help (a sketch, a layout, a diagram, a concept), make one with the image tool.',
    'You cannot act on GitHub from here. If the founder wants an agent to do work, say so and suggest sending it from Talk as an instruction.',
    'Never invent project status. Use only the status below, and say when something is not known.',
    '',
    'Current Draft House status from GitHub:',
    summary,
  ].join('\n');
}

export function summarize(p) {
  const open = p.issues.filter((i) => i.state === 'open').map((i) => `- #${i.number} ${i.title} [${[i.kind, i.agent && 'agent:' + i.agent, i.status, i.priority].filter(Boolean).join(', ')}]`);
  const recent = p.activity.slice(0, 8).map((a) => `- ${a.at.slice(0, 16).replace('T', ' ')} UTC ${a.title}`);
  return [`Branch ${p.branch} at ${p.commit.short} (${p.commit.title}).`, 'Open issues:', ...open, 'Latest activity:', ...recent,
    'Roadmap (a proposal, authorizes nothing): ' + p.roadmap.milestones.map((m) => `${m.id} ${m.title} (${m.status})`).join('; ')].join('\n');
}

const today = () => new Date().toISOString().slice(0, 10);
export async function send({ text, image }, summary) {
  const c = await conversation();
  if (c.pending) throw Object.assign(new Error('ChatGPT is still answering.'), { status: 409 });
  const count = (await store().get(`chat/count/${today()}`)) || { n: 0 };
  if (count.n >= dailyCap()) throw Object.assign(new Error(`Today's limit of ${dailyCap()} messages is reached.`), { status: 429 });

  const content = [];
  if (text) content.push({ type: 'input_text', text });
  if (image) content.push({ type: 'input_image', image_url: image });
  const req = {
    model: model(), background: true, store: true,
    instructions: instructions(summary),
    input: [{ role: 'user', content }],
    tools: [{ type: 'image_generation' }],
  };
  if (c.lastResponseId) req.previous_response_id = c.lastResponseId;
  const r = await openai('POST', 'responses', req);

  const mine = { role: 'founder', text: text || '', at: new Date().toISOString(), images: [] };
  if (image) { const key = `chat/img/${c.id}-${Date.now().toString(36)}u`; await store().set(key, { data: image }); mine.images.push(key.slice(9)); }
  c.messages.push(mine);
  c.pending = { responseId: r.id, since: new Date().toISOString() };
  await save(c);
  await store().set(`chat/count/${today()}`, { n: count.n + 1 });
  return view(c);
}

// Called by the page every couple of seconds while an answer is pending.
export async function poll() {
  const c = await conversation();
  if (!c.pending) return view(c);
  const r = await openai('GET', `responses/${encodeURIComponent(c.pending.responseId)}`);
  if (r.status === 'queued' || r.status === 'in_progress') return view(c);
  const reply = { role: 'chatgpt', text: '', at: new Date().toISOString(), images: [] };
  if (r.status === 'completed' || r.status === 'incomplete') {
    let n = 0;
    for (const item of r.output || []) {
      if (item.type === 'message') for (const part of item.content || []) { if (part.type === 'output_text') reply.text += (reply.text ? '\n\n' : '') + part.text; }
      if (item.type === 'image_generation_call' && item.result) {
        const key = `chat/img/${c.id}-${Date.now().toString(36)}g${n++}`;
        await store().set(key, { data: `data:image/png;base64,${item.result}` });
        reply.images.push(key.slice(9));
      }
    }
    if (r.status === 'incomplete') reply.note = 'The answer was cut short.';
    c.lastResponseId = r.id;
  } else {
    reply.error = `ChatGPT could not answer (${r.status}${r.error?.message ? ': ' + r.error.message : ''}).`;
  }
  c.messages.push(reply);
  c.pending = null;
  await save(c);
  return view(c);
}

export async function image(key) {
  if (!/^[a-z0-9]+-[a-z0-9]+[ug]\d*$/.test(key)) return null;
  const rec = await store().get(`chat/img/${key}`);
  const m = rec && String(rec.data).match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
  return m ? { type: m[1], bytes: Buffer.from(m[2], 'base64') } : null;
}
