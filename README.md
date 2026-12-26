# Ring Rosie

An AI agent that runs errands for an older parent. The parent phones Rosie, or the family talks to her in the app. A son or daughter approves the spending by text.

**Prototype, version 0.3.0.** People, prices, calls, texts and orders are samples. Rosie follows fixed language rules here, not a live AI model. Nothing is ordered and no payment is taken.

**Planned address:** https://ring-rosie.apps.jayantgoswami.com (not live until the steps in [Deployment](docs/DEPLOYMENT.md) are done)

![Rosie texts the family, who change the order and approve it](docs/screens/approved.jpg)

## Journey

1. Set Rosie up: a first name and a daily limit.
2. Ask: hear the parent's call, or tap the microphone once and talk. Rosie keeps listening until you say that's everything, then reads the list back once.
3. Approve: Rosie texts every price and the total. Reply "yes", "no tea" or "not this time".
4. See it handled, then choose the $29 plan, then see the week.

## Run it

Needs Node 22.5 or newer.

```bash
npm start
```

Then open http://localhost:8813. This uses the real Worker code, so headers and refusals match production.

## Change it

Prices, people, scripts, words, limits and timing are all in `public/config.js`. Hosting settings are in `wrangler.jsonc`. Both are described in [Setup](docs/SETUP.md).

## Documents

| Topic | Document |
|---|---|
| Put it online, step by step | [Deployment](docs/DEPLOYMENT.md) |
| How it works, and the proposed product | [Architecture](docs/ARCHITECTURE.md) |
| Settings | [Setup](docs/SETUP.md) |
| Running it day to day | [Operations](docs/OPERATIONS.md), [Observability](docs/OBSERVABILITY.md), [Rollback](docs/ROLLBACK.md) |
| Quality | [Testing](docs/TESTING.md), [Issues](docs/ISSUES.md), [Security](SECURITY.md) |
| Plans and history | [Roadmap](docs/ROADMAP.md), [Version history](docs/VERSION-HISTORY.md), [Changelog](CHANGELOG.md) |
| Fonts and pictures | [Sources](docs/SOURCES.md) |

All rights reserved. See [LICENSE](LICENSE).
