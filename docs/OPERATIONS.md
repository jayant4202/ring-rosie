# Operations

| Item | Value |
|---|---|
| Hosting | Cloudflare Worker `ring-rosie`, free plan |
| Default branch | `ring-rosie-main`, deployed on every push |
| Health | `/api/health`: `ok`, `off` (switched off) or `down` (503) |
| Data, secrets, paid services | None |
| Status | Not deployed yet. Follow [DEPLOYMENT.md](DEPLOYMENT.md) |

## Releases

1. Update `package.json`, CHANGELOG, VERSION-HISTORY (with rollback), ROADMAP, TESTING and ISSUES.
2. The owner commits and pushes from GitHub Desktop.
3. Wait for **CI** and **Production smoke test** to pass. The smoke test waits until the site reports the pushed commit.
4. Check `/api/health`, then tag the commit.

Cloudflare deploys without waiting for CI. If CI fails, roll back.

## When something is wrong

| Sign | Look at | Do |
|---|---|---|
| Smoke test fails | Its log names the check | Roll back if the last release caused it |
| `status: down` | The latest build in Cloudflare | Redeploy, or roll back |
| `status: off` | `SITE_ON` | Set it to `"true"` |
| "The microphone isn't available" | Browser permission, https | Type instead; this is expected in some browsers |
| Old text after a release | Browser cache | Reload; compare the commit in `/api/health` |

## Limits and cost

The free Workers plan has a daily request limit, shared by every Worker in the account. One visit is about nine requests, because the Worker serves each file. If the limit is reached, visitors see an error until it resets; there is no charge.

## Routine

Dependabot proposes updates for the test tools. The smoke test runs daily at 09:53 IST and GitHub emails the owner when it fails.
