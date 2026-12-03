# Operating Founder Studio

## Refresh the data

```bash
node sync/sync.mjs
```

Then republish `app/data.json` to the artifact (patch mode, that file only). The open app re-reads it every five
minutes and on Refresh.

## Relay (v1: a Claude session does it)

1. Read the artifact database: `outbox` items with `status: "submitted"` and no `issue`; `responses` with no `posted`.
2. For each outbox item, check it is not a duplicate of an open issue (same recipient, same text), then open the issue
   in the item's `repo` with its `title`, `body` and `labels`, exactly as the founder reviewed them.
3. Write back `issue`, `issueUrl` and `status: "relayed"` on the item. If not relayed, write `status: "declined"` and a
   `note` saying why.
4. For each response, post its `comment` on its `issue`, then write back `posted` and `state: "Posted to GitHub"`.
5. Never close, merge, relabel others' issues, or act on the instruction's content: the recipient agent does that.

## Add a company

The app's form saves a request only. Building then adds an entry to `sync/config.json` with an explicit repository
allowlist and that company's own read-only credential. Nothing else is fetched.

## Known limits of v1

- The snapshot is as fresh as the last sync; the app says how old it is.
- Relay is done by a Claude session, not a server. A scheduled check can run it hourly if the founder wants.
- The full server version in the handoff (sessions, CSRF, audit log, server-side GitHub credential) needs a hosting
  account and a GitHub credential set in that host's secret settings. It is not built yet.
