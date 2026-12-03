# Draft House Founder Studio

A private iPhone interface for the founder: progress, agents, activity, roadmap, decisions, and instructions to the team.
Only Draft House is connected. Other companies can be requested; none is read without its own allowlist entry.

## How it works

- **Hosting:** Netlify. The page is static (`app/`). One server function (`netlify/functions/api.mjs`) answers `/api/*`.
  It runs on Netlify, so the app works with every computer turned off.
- **Sign-in:** the founder's password (`FOUNDER_PASSWORD`). A session is a signed, HttpOnly, Secure, SameSite=Strict
  cookie for 30 days. Every write also needs the session's CSRF token and this site's origin. Five wrong passwords lock
  sign-in for 15 minutes.
- **GitHub:** only the server talks to GitHub, with `GITHUB_TOKEN`, and only to the repositories in `config/projects.mjs`.
  The token never reaches the browser, the page or the logs.
- **Live data:** read from GitHub each time the app opens, on Refresh, and every two minutes while it is open.
- **Talk:** creates one issue in `bonalti1/IDEAS` in the coordination protocol (`docs/COORDINATION.md` there): labels
  `task`, `agent:<recipient>`, the priority and `status:open`, and the nine-field template. The server builds the
  issue; a double tap or retry gives the same issue, and the same words to the same agent within a day are refused.
- **Decisions:** posts one comment on an open `founder-decision` issue, only after the founder ticks a confirmation.
  It never approves, merges, closes or relabels anything.
- **ChatGPT chat** (Talk → ChatGPT): speak or type, attach a photo, and get answers with pictures. The server calls
  OpenAI in background mode and the page checks back until the answer is ready, so no request waits long. ChatGPT is
  given the live project status from GitHub with every message. It plans; it does not instruct agents.
- **Voice:** the microphone uses the iPhone's own speech recognition, and Play reads a reply aloud with the iPhone's
  own voice. Both are free and need no extra service.
- **Roadmap:** where the work stands and when it is expected to finish. The week plan is read live from the roadmap's
  §8 table, and each item's state comes from the issue that carries its code (V17-a, B-122). Finish dates are
  projections from the roadmap's own figures (§4, §9, §10), counted from its date, for parallel streams or one stream;
  they come from `schedule` in `config/projects.mjs`, and the screen warns when the roadmap changes after that.
- **Audit trail** (Netlify Blobs): each instruction, decision and sign-in; an instruction's **acknowledgement** when the
  recipient agent first comments on its issue; its **completion** when the issue is closed or labelled `status:done`.
  Each acknowledgement and completion links to its evidence on GitHub.

## Host settings (Netlify → Site configuration → Environment variables)

| Name | What | Secret |
|---|---|---|
| `GITHUB_TOKEN` | Fine-grained token, only `bonalti1/IDEAS`: Issues read and write, Contents read, Metadata read | yes |
| `FOUNDER_PASSWORD` | The founder's password, 12 characters or more | yes |
| `SESSION_SECRET` | 64 random characters | yes |
| `OPENAI_API_KEY` | OpenAI API key for the ChatGPT chat (Talk → ChatGPT). Set a monthly budget on the OpenAI account | yes |
| `OPENAI_MODEL` | Optional. The model id; default `gpt-5` | no |
| `OPENAI_DAILY_MESSAGES` | Optional. Messages per day before the chat pauses; default 100 | no |
| `SESSION_VERSION` | Optional. Change it (for example to `2`) to sign out every device | no |

Without `FOUNDER_PASSWORD` and `SESSION_SECRET`, sign-in stays off and nothing can be read.

## Layout

| Path | What |
|---|---|
| `app/` | The interface: `index.html`, `app.js`, the logo (byte-for-byte the supplied file), icons, manifest |
| `netlify/functions/api.mjs` | The API: sign-in, data, Talk, Decisions, company requests |
| `netlify/lib/` | GitHub client, project reader, sessions, protocol, storage and audit |
| `config/projects.mjs` | Companies, projects, repository allowlist, branch, preview link, agents |
| `test/` | Server rules against a fake GitHub, and the roadmap reader: `npm test` |
| `scripts/dev.mjs` | Local run of the same function |
| `docs/OPERATING.md` | Operating notes |
