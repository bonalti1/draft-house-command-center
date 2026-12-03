# Operating Founder Studio

## Deploys

Netlify builds from `main` of this repository. A push to `main` is live in about a minute. Nothing needs a computer on.

## Change the password, or sign out every device

1. Netlify → Site configuration → Environment variables: change `FOUNDER_PASSWORD`, or set `SESSION_VERSION` to a new value.
2. Deploys → Trigger deploy → Deploy site. Old sessions stop working.

## Replace the GitHub token

Create the new fine-grained token (only `bonalti1/IDEAS`: Issues read and write, Contents read, Metadata read), put it
in `GITHUB_TOKEN`, trigger a deploy, then delete the old token on GitHub.

## Follow the project's branch

`config/projects.mjs` names the branch the app reads (`claude/fix-round-91` today). When Building moves to a new round
branch, change it there and push.

## Add a company

The app's form saves a request only. Add the company to `config/projects.mjs` with its own repository, keep it
`enabled: false` until a read-only token for that repository is set on the host, then enable it. Nothing else is read.

## Run locally

```bash
GITHUB_TOKEN=... FOUNDER_PASSWORD=... SESSION_SECRET=... LOCAL_STORE_DIR=/tmp/fs-store node scripts/dev.mjs
```

## Tests

```bash
npm test
```
