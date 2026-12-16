# CI/CD and Cloudflare deployment

The platform site (`platform/`, Vite + React) is built by GitHub Actions and served by a
Cloudflare Worker with static assets (config: `wrangler.jsonc`, worker name `learn-anything`).

| Workflow | When | What |
| --- | --- | --- |
| `.github/workflows/ci.yml` | every push and pull request | `npm ci`, type check, tests (if any), `npm run build`, uploads `platform/dist` |
| `.github/workflows/deploy.yml` | push to `claude/project-thread-j7ivxo`, or run by hand | builds and runs `wrangler deploy` to production |
| `.github/workflows/deploy.yml` | pull requests | uploads a preview version with alias `pr-<number>` |

## One-time setup

Add two repository secrets in GitHub under Settings > Secrets and variables > Actions:

- `CLOUDFLARE_ACCOUNT_ID`: shown on the Cloudflare dashboard (Workers & Pages overview, right side).
- `CLOUDFLARE_API_TOKEN`: create at My Profile > API Tokens > Create Token, using the
  "Edit Cloudflare Workers" template.

Until both exist, the deploy workflow skips with a warning instead of failing.
After the first production deploy the site is at `https://learn-anything.<your-subdomain>.workers.dev`.
To change the production branch, edit `on.push.branches` in `deploy.yml`.
