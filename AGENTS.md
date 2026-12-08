<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Deployment

This project is deployed on Vercel under the account `joekarlsson1@gmail.com` (scope: `joekarlsson1gmailcoms-projects`), project name `streamroll`.

- Live URL: https://streamroll.joekarlsson.com
- No environment variables are required — the app is BYOK (users supply their own Runway API key in the browser via `/setup`)
- To deploy to production: push to `main`. Vercel's GitHub integration deploys it and reports the deployment to GitHub, which runs `.github/workflows/indexnow.yml`. Don't use `vercel --prod`: a CLI deploy isn't reported to GitHub, so IndexNow never hears about it.
- For a preview: push a branch, or run `vercel`
- To link on a new machine: `vercel login` with `joekarlsson1@gmail.com`, then `vercel link --scope joekarlsson1gmailcoms-projects`
- To check a deploy went live: wait for its GitHub deployment status (`gh api repos/JoeKarlsson/streamroll/deployments`), then fetch the live page once, not in a loop: on 2026-12-08 fetching it every 15 seconds made Vercel's automatic bot protection challenge the whole home connection for about 10 minutes, so Joe, Gatus and crawlers all got 403s.
