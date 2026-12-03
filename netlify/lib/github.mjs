// Server-only GitHub client. The token never leaves this module: it is read from the
// hosting environment, sent only to api.github.com, and only for allowlisted repositories.
const API = 'https://api.github.com/';
const cache = new Map(); // url -> { etag, body } for conditional requests (304s do not count against the limit)

export class GitHubError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function client(repos) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new GitHubError(503, 'GitHub is not connected: GITHUB_TOKEN is not set on the host.');
  const allowed = new Set(repos.map((r) => r.toLowerCase()));
  const check = (path) => {
    const m = path.match(/^repos\/([^/]+\/[^/]+)\//);
    if (!m || !allowed.has(m[1].toLowerCase())) throw new GitHubError(400, 'Repository is not on the allowlist.');
  };

  async function call(method, path, body) {
    check(path);
    const url = API + path;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'founder-studio',
    };
    const cached = method === 'GET' ? cache.get(url) : null;
    if (cached) headers['If-None-Match'] = cached.etag;
    if (body) headers['Content-Type'] = 'application/json';
    for (let attempt = 1; ; attempt++) {
      const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(9000) });
      if (res.status === 304 && cached) return cached.body;
      const retryable = res.status >= 500 || (res.status === 403 && res.headers.get('x-ratelimit-remaining') === '0') || res.status === 429;
      if (retryable && attempt < 3 && method === 'GET') { await new Promise((r) => setTimeout(r, 400 * attempt)); continue; }
      if (!res.ok) {
        let msg = `GitHub answered ${res.status}`;
        try { const j = await res.json(); if (j.message) msg += `: ${j.message}`; } catch {}
        throw new GitHubError(res.status, msg);
      }
      const data = res.status === 204 ? null : await res.json();
      const etag = res.headers.get('etag');
      if (method === 'GET' && etag) cache.set(url, { etag, body: data });
      return data;
    }
  }
  return {
    get: (path) => call('GET', path),
    post: (path, body) => call('POST', path, body),
    async pages(path, max = 2) {
      const all = [];
      for (let page = 1; page <= max; page++) {
        const batch = await call('GET', `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
        all.push(...batch);
        if (batch.length < 100) break;
      }
      return all;
    },
    async file(repo, branch, path) {
      const r = await call('GET', `repos/${repo}/contents/${path}?ref=${encodeURIComponent(branch)}`);
      return Buffer.from(r.content, 'base64').toString('utf8');
    },
  };
}
