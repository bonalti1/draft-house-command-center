# Draft House Founder Studio

A private iPhone interface for the founder: progress, agents, activity, roadmap, decisions, and instructions to the team.
Only Draft House is connected. Other companies can be requested later; none is fetched without its own allowlist entry.

## Where it runs

- **App:** a private Claude artifact, "Draft House Founder Studio". Only its owner can open it, signed in to Claude
  (Safari or the Claude app on iPhone). No GitHub token is in the page, its files or its database.
- **Data:** `app/data.json`, written by `sync/sync.mjs` from GitHub's REST API (read-only), for the repositories in
  `sync/config.json` only. The app shows the fetch time and marks data older than three hours as out of date.
- **Relay:** Talk and Decisions write to the artifact's own database (owner-only read and write: `outbox`,
  `responses`, `registry`). A Claude session relays each submitted item to GitHub as an issue or comment, then writes
  the issue number back. The app shows *Submitted*, then *Issue opened*, then *Acknowledged* only when the recipient
  agent has actually commented on that issue.

## Layout

| Path | What |
|---|---|
| `app/index.html` | The whole app: seven screens, no framework, no build |
| `app/logo.webp` | The founder's logo, byte-for-byte the supplied file |
| `app/data.json` | The latest GitHub snapshot |
| `sync/config.json` | Companies, projects, repository allowlist, branch, preview link, agent mapping |
| `sync/sync.mjs` | GitHub to `data.json`. Read-only |
| `docs/OPERATING.md` | How to refresh, relay, and add a company |
| `references/` | The founder's visual references |

## Rules it keeps

- Never invents status: agent state comes from signed comments and labelled issues; milestones show *Underway* only
  while an open milestone issue says so; no percentages.
- Never renders markup from GitHub: all text is escaped; links are followed only if they start with `https://`.
- Never approves, merges, closes or grants anything. A founder answer is one comment, reviewed in full before submit.
- Does not change `bonalti1/IDEAS` code or branches. Instructions arrive there as ordinary issues with the existing
  label scheme and nine-field template (`docs/COORDINATION.md` in that repository).
