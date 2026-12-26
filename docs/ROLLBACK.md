# Rollback

**When:** a blank page, a broken journey, a wrong price or claim, or a failed smoke test after a release.

## Fastest first

| Need | Do | Side effect |
|---|---|---|
| Undo the last release | Cloudflare → ring-rosie → **Deployments** → choose the earlier one → **Rollback** | The next push deploys the branch again, so revert the commit too |
| Make it permanent | GitHub Desktop → **History** → right-click the commit → **Revert changes in commit**, then push | A new deploy |
| Take the site offline | Set `SITE_ON` to `"false"` in `wrangler.jsonc` and push | Visitors see a short "resting" page |
| Hide in-app voice | Set `voice.on` to `false` in `public/config.js` and push | The phone journey still works |
| Hide the scam call | Set `flags.scamCall` to `false` | |

0.3.0 is the first hosted version, so there is no earlier deployment to return to. Use `SITE_ON`.

## Which side to roll back

The portfolio only links here. If Ring Rosie is broken, roll back Ring Rosie. If it stays offline for more than a day, also remove its card from the portfolio. If only the card is wrong, change only the portfolio.

## Not undone

The domain, DNS record, certificate, repository settings and stored logs. The prototype and proposal shared through Claude are separate copies: update those too. There is no visitor data to restore.

## Check and record

1. `/api/health` shows the version and commit you expect.
2. Run **Production smoke test** and open every screen.
3. Write the date, reason and versions in VERSION-HISTORY.md, and add the cause to ISSUES.md.
