// Founder Studio API. Every route but sign-in requires the founder's session; every write also
// requires the same-origin CSRF token. GitHub is reached only from here, with the host's token.
import projectsConfig from '../../config/projects.mjs';
import { client, GitHubError } from '../lib/github.mjs';
import { readProject, whoSaid } from '../lib/project.mjs';
import { audit, auditList, hit, store } from '../lib/store.mjs';
import { checkPassword, checkWrite, clearCookie, clientKey, issueSession, passwordConfigured, readSession } from '../lib/auth.mjs';
import { chatConfigured, conversation, image, newConversation, poll, send, summarize, view } from '../lib/chat.mjs';
import { decisionComment, instructionIssue, normalize, validateDecision, validateInstruction } from '../lib/protocol.mjs';

const projects = projectsConfig.companies.filter((c) => c.enabled).flatMap((c) => c.projects.map((p) => ({ ...p, companyId: c.id, companyName: c.name })));
const repos = [...new Set(projects.map((p) => p.repo))];
const findProject = (company, project) => projects.find((p) => p.companyId === company && p.id === project) || projects[0];

const json = (status, body, headers = {}) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
});
async function readBody(req, max = 16384) {
  const text = await req.text();
  if (text.length > max) throw Object.assign(new Error('Request too large.'), { status: 413 });
  try { return JSON.parse(text || '{}'); } catch { throw Object.assign(new Error('Bad request.'), { status: 400 }); }
}

// Acknowledged: the recipient agent has commented on the issue. Completed: the issue is closed or
// labelled status:done. Each is written to the audit trail once, when first seen, with its evidence.
async function trail(project, data) {
  const records = await auditList(200);
  const sent = records.filter((r) => r.type === 'instruction' && r.repo === project.repo);
  const seen = new Set(records.filter((r) => r.type === 'acknowledged' || r.type === 'completed').map((r) => `${r.type}:${r.issue}`));
  for (const s of sent) {
    const issue = data.issues.find((i) => i.number === s.issue);
    const ack = data.activity.find((a) => a.type === 'comment' && a.issue === s.issue && a.agent === s.recipient);
    if (ack && !seen.has(`acknowledged:${s.issue}`)) { records.push(await audit({ type: 'acknowledged', repo: s.repo, issue: s.issue, agent: s.recipient, evidence: ack.url, reportedAt: ack.at })); seen.add(`acknowledged:${s.issue}`); }
    if (issue && (issue.state === 'closed' || issue.status === 'done') && !seen.has(`completed:${s.issue}`)) { records.push(await audit({ type: 'completed', repo: s.repo, issue: s.issue, agent: s.recipient, evidence: issue.url, reportedAt: issue.closed || issue.updated })); seen.add(`completed:${s.issue}`); }
  }
  return records.filter((r) => r.type !== 'signin' && r.type !== 'signin-failed').slice(-120);
}

async function route(req, context) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api\/?/, '');
  const method = req.method;

  if (path === 'session' && method === 'GET') {
    const s = passwordConfigured() ? readSession(req) : null;
    return json(200, { configured: passwordConfigured(), authenticated: !!s, csrf: s ? s.csrf : null });
  }
  if (path === 'login' && method === 'POST') {
    if (!passwordConfigured()) return json(503, { error: 'Sign-in is not configured on the host yet.' });
    if (req.headers.get('origin') !== url.origin) return json(403, { error: 'This request did not come from the app.' });
    const who = clientKey(req, context);
    if (!(await hit(`signin:${who}`, 5, 900))) return json(429, { error: 'Too many attempts. Try again in 15 minutes.' });
    const { password } = await readBody(req);
    if (typeof password !== 'string' || !checkPassword(password)) {
      await audit({ type: 'signin-failed', client: who });
      return json(401, { error: 'That password is not right.' });
    }
    const { payload, cookie } = issueSession();
    await audit({ type: 'signin', client: who });
    return json(200, { authenticated: true, csrf: payload.csrf }, { 'set-cookie': cookie });
  }

  // Everything below is founder-only.
  const session = passwordConfigured() ? readSession(req) : null;
  if (!session) return json(401, { error: 'Sign in to continue.' });

  if (path === 'logout' && method === 'POST') {
    const bad = checkWrite(req, session);
    if (bad) return json(403, { error: bad });
    return json(200, { authenticated: false }, { 'set-cookie': clearCookie });
  }

  if (path === 'data' && method === 'GET') {
    const p = findProject(url.searchParams.get('company'), url.searchParams.get('project'));
    const gh = client(repos);
    const followed = (await auditList(200)).filter((r) => r.type === 'instruction' && r.repo === p.repo).map((r) => r.issue);
    const data = await readProject(gh, p, followed);
    const companies = projectsConfig.companies.map((c) => ({ id: c.id, name: c.name, enabled: c.enabled, projects: c.projects.map((x) => ({ id: x.id, name: x.name })) }));
    const requests = [];
    for (const k of await store().list('company/')) requests.push(await store().get(k));
    return json(200, { fetchedAt: new Date().toISOString(), companies, project: data, audit: await trail(p, data), requests: requests.filter(Boolean) });
  }

  // ChatGPT planning chat. Reads need the session; sends also need the CSRF token.
  if (path.startsWith('chat')) {
    if (!chatConfigured()) return json(503, { error: 'ChatGPT is not connected: OPENAI_API_KEY is not set on the host.' });
    if (method === 'GET' && path === 'chat') return json(200, view(await conversation()));
    if (method === 'GET' && path === 'chat/poll') return json(200, await poll());
    if (method === 'GET' && path === 'chat/img') {
      const img = await image(url.searchParams.get('k') || '');
      return img ? new Response(img.bytes, { headers: { 'content-type': img.type, 'cache-control': 'private, max-age=86400' } }) : json(404, { error: 'Not found.' });
    }
    if (method !== 'POST') return json(404, { error: 'Not found.' });
    const badChat = checkWrite(req, session);
    if (badChat) return json(403, { error: badChat });
    if (path === 'chat/new') return json(200, view(await newConversation()));
    if (path === 'chat/send') {
      if (!(await hit('chat', 60, 3600))) return json(429, { error: 'Too many messages this hour.' });
      const b = await readBody(req, 6_000_000);
      const text = typeof b.text === 'string' ? b.text.trim().slice(0, 8000) : '';
      const img = typeof b.image === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.image) && b.image.length < 5_500_000 ? b.image : null;
      if (!text && !img) return json(400, { error: 'Write, say or attach something first.' });
      const p = findProject(b.company, b.project);
      const data = await readProject(client(repos), p);
      return json(200, await send({ text, image: img }, summarize(data)));
    }
    return json(404, { error: 'Not found.' });
  }

  const bad = method === 'POST' ? checkWrite(req, session) : 'Not found.';
  if (bad) return json(bad === 'Not found.' ? 404 : 403, { error: bad });
  if (!(await hit('writes', 30, 3600))) return json(429, { error: 'Too many submissions this hour.' });
  const body = await readBody(req);

  if (path === 'talk') {
    const p = findProject(body.company, body.project);
    const problem = validateInstruction(body, p.agents);
    if (problem) return json(400, { error: problem });
    const done = await store().get(`idem/${body.key}`);
    if (done) return json(200, done); // the same reviewed instruction, sent twice: one issue only
    const agent = p.agents.find((a) => a.id === body.recipient);
    const hash = normalize(`${agent.id}|${body.text}`);
    const recent = (await auditList(200)).find((r) => r.type === 'instruction' && r.hash === hash && Date.now() - Date.parse(r.at) < 864e5);
    if (recent) return json(409, { error: `Already sent in the last 24 hours as issue ${recent.issue}.`, issue: recent.issue });
    const gh = client(repos);
    const branch = await gh.get(`repos/${p.repo}/branches/${encodeURIComponent(p.branch)}`);
    const issueSpec = instructionIssue({ branch: p.branch, commit: { short: branch.commit.sha.slice(0, 7) } }, agent, { title: body.title.trim(), text: body.text.trim(), priority: body.priority });
    const created = await gh.post(`repos/${p.repo}/issues`, issueSpec);
    const rec = await audit({ type: 'instruction', repo: p.repo, issue: created.number, url: created.html_url, recipient: agent.id, title: issueSpec.title, priority: body.priority, labels: issueSpec.labels, hash });
    const result = { ok: true, issue: created.number, url: created.html_url, record: rec };
    await store().set(`idem/${body.key}`, result);
    return json(201, result);
  }

  if (path === 'decision') {
    const p = findProject(body.company, body.project);
    const problem = validateDecision(body);
    if (problem) return json(400, { error: problem });
    const done = await store().get(`idem/${body.key}`);
    if (done) return json(200, done);
    const gh = client(repos);
    const issue = await gh.get(`repos/${p.repo}/issues/${body.issue}`);
    const isDecision = issue.labels.some((l) => (l.name || l) === 'founder-decision');
    if (!isDecision || issue.state !== 'open' || issue.pull_request) return json(400, { error: 'That is not an open founder decision.' });
    const comment = decisionComment(body.choice, body.text.trim());
    const posted = await gh.post(`repos/${p.repo}/issues/${body.issue}/comments`, { body: comment });
    const rec = await audit({ type: 'decision', repo: p.repo, issue: body.issue, url: posted.html_url, choice: body.choice, title: issue.title });
    const result = { ok: true, url: posted.html_url, record: rec };
    await store().set(`idem/${body.key}`, result);
    return json(201, result);
  }

  if (path === 'company') {
    const s = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
    const rec = { name: s(body.name, 60), project: s(body.project, 60), repo: s(body.repo, 100), branch: s(body.branch, 100) || 'main', preview: /^https:\/\//.test(body.preview || '') ? s(body.preview, 300) : '', status: 'pending', at: new Date().toISOString() };
    if (rec.name.length < 2 || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(rec.repo) || !/^[A-Za-z0-9._\/-]+$/.test(rec.branch)) return json(400, { error: 'Check the name, repository (owner/name) and branch.' });
    await store().set(`company/${rec.at}`, rec);
    await audit({ type: 'company-request', name: rec.name, repo: rec.repo });
    return json(201, { ok: true });
  }
  return json(404, { error: 'Not found.' });
}

export default async (req, context) => {
  try {
    return await route(req, context);
  } catch (e) {
    const status = e instanceof GitHubError ? (e.status === 401 || e.status === 403 ? 502 : e.status >= 500 ? 502 : e.status) : e.status || 500;
    if (!e.status) console.error('founder-studio error:', e.message); // never logs request bodies or secrets
    return json(status, { error: e instanceof GitHubError ? e.message : e.status ? e.message : 'Something went wrong on the server.' });
  }
};

export const config = { path: '/api/*' };
