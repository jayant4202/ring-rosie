# Setup

Hosting steps are in [DEPLOYMENT.md](DEPLOYMENT.md). This page covers settings and local work. Ring Rosie has no secrets.

## Run and test locally

Needs Node 22.5 or newer. The preview needs no install:

```bash
npm start
```

The checks need the test tools once:

```bash
npm ci
```

```bash
npx playwright install chromium firefox webkit
```

```bash
npm test
```

```bash
npm run test:e2e
```

Optional, scans for secrets before each commit (needs gitleaks):

```bash
git config core.hooksPath .githooks
```

## Hosting settings, `wrangler.jsonc`

| Setting | Default | Meaning |
|---|---|---|
| `vars.SITE_ON` | `"true"` | `"false"` shows a short "resting" page; the health check still answers |
| `vars.ENVIRONMENT` | `"production"` | Tests use `test`, which only drops the forced upgrade to https |
| `routes` | `ring-rosie.apps.jayantgoswami.com` | Public address |
| `observability` | on, 100% | Logs and traces for every request |

`npm run check:docs` checks the documents.

## Test and CI settings

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | 8813 | Local preview port |
| `E2E_COMMAND` | `npm run dev:e2e` | How the browser tests start the site |
| `SMOKE_BASE_URL` (GitHub variable) | the workers.dev address | Where the live checks run |
| `SITE_HOST` (GitHub variable) | `ring-rosie.apps.jayantgoswami.com` | Host for the certificate check |

## Product settings, `public/config.js`

| Setting | Default | Meaning |
|---|---|---|
| `plan.price`, `plan.minutes`, `plan.freeErrands` | 29, 100, 1 | Price, included minutes, free errands. Screen text says "first errand" |
| `number`, `callerEnds` | sample values | Fridge-card number and caller ending. A local number, because toll-free calls cost more per minute |
| `links.owner`, `links.licence` | owner's site, LICENSE on GitHub | Links on the Licence page |
| `limits.*` | 24, 100, 5, 0 | Name length, highest limit, step, starting limit |
| `timing.charMs`, `minLineMs`, `stepMs`, `textMs` | 48, 1100, 900, 1100 | Reading time per character, shortest line, step delay, gap between texts (ms) |
| `voices` | named voices | Preferred browser voices for Rosie (`r`) and callers (`w`, `m`) |
| `flags.sound`, `flags.scamCall` | true, true | Sound at start, show the scam call |
| `relations`, `requests`, `extras`, `calls`, `week`, `never` | sample data | People, orders, scripts, sample week, refused list |
| `voice.on` | true | Show in-app voice |
| `voice.pauseMs` | 1700 | Quiet that ends a turn. Raise it for people who pause often |
| `voice.midMs` | 4000 | Quiet that ends a turn when the sentence sounds unfinished, such as "milk and" |
| `voice.waitMs` | 9000 | Quiet, with nothing said, that closes the microphone |
| `voice.listenMs` | 30000 | Longest single turn |
| `voice.maxChars`, `voice.maxEach` | 400, 12 | Longest sentence, most of one item |
| `voice.items`, `voice.places`, `voice.samples` | sample data | What people can ask for, and the example buttons |
| `voice.others` | word list | Things Rosie knows but can't get. She says so instead of staying silent |
| `voice.replyWords` | word lists | Words that point at something in a text reply |
| `voice.never`, `voice.emergency`, `voice.rules` | word lists | Always refused; stop and say call 911; cannot be changed by voice |
| `voice.selfHarm` | word list | Stop and give the 988 crisis line |
| `voice.answers` | six questions | Simple questions and Rosie's answer. The first match is used |
| `voice.fixable` | word list | Things a repair visit can be for. "Broken" alone is asked about, not ordered |
| `voice.rides` | 6 to 21, 30, 60 | Ride hours, minutes early, minutes until the ride home |

**Default theme:** `data-default-theme` on `<html>` in `public/index.html` and in `src/lib/http.js`: `dark` (default), `light` or `system`. It is read before the page is drawn, so it cannot live in `config.js`.

Browsers allow the microphone only on https or localhost.
