# Testing

## Strategy

| Layer | Tool | Covers | Where |
|---|---|---|---|
| Rules | node:test | What a sentence or a text reply means, prices, refusals, random input | `tests/unit/` |
| Worker | node:test | Headers, refusals, health, switch, logs, trace ID | `tests/unit/worker.test.mjs` |
| Journeys | Playwright | Whole flow in Chromium, Firefox, WebKit and two phone sizes, with a simulated microphone | `tests/e2e/` |
| Accessibility | axe | Every screen, light and dark | `quality.spec.js` |
| Speed | Lighthouse | Home and voice screens | `lighthouserc.json` |
| Live | `scripts/smoke.sh` | The deployed site, after each push and daily | `smoke.yml` |

## Case catalogue

| IDs | What must hold |
|---|---|
| TALK-01 to 11 | Rosie collects several requests, reads back once, and only a yes to the read-back confirms |
| REPLY | Yes, no, changes, questions and refusals by text; only plain yes words approve |
| VOICE | Spoken phrases, amounts, days, corrections, scams, emergencies, 60,000 random turns |
| API-01 to 08 | Worker behaviour |
| E2E-01 to 10 | Hands-free conversation, silence, interruption, echo, no microphone, leaving, parent talking, odd input, changed list, daily limit |
| BREAK | 112 things people really say that once broke Rosie: emergencies, scams, amounts, times, lost items, yes and no |
| E2E-60 to 69 | Attempts to break the journey: pauses, skipped screens, Back, old orders, odd names, small targets |
| E2E-20 to 28 | Phone journey, changing the order by text, refusal, empty order, double yes, early yes, partial limit, scam reply, unknown address |
| E2E-50 to 53 | Theme: dark first, choice kept, system follows the device, keyboard, open tabs in step |
| E2E-40 to 44 | Accessibility, 320 to 1440 px, keyboard, headers and 404s, no outside requests or cookies |

## Results for 0.4.1, 26 December 2026

| Check | Result |
|---|---|
| Rule and Worker tests | 244 of 244 passed |
| Browser journeys, 41 in 5 setups | 205 of 205 passed |
| Accessibility, every screen, both themes | No issues |
| Cloudflare local runtime | 27 of 27 passed |
| Lighthouse, home and voice screens, phone settings | 100 speed, 100 accessibility, 100 best practices, 91 search (see 0.3.0) |
| Scripts, compressed | 29 KB |
| Live 0.4.0, read-only attack | Hidden files, unknown paths, other methods, old TLS and other origins are all refused |

**Why CI failed on 0.4.0:** E2E-02 in WebKit. The test machine paused for longer than the test's 250 ms silence, so the turn ended after "milk and". The test now runs on the page's own clock, and Rosie waits longer after an unfinished sentence.

**Not tested in 0.4.1:** a real microphone or voice, real phones, screen readers, this version in CI or live.

## Results for 0.4.0, 26 December 2026

| Check | Result |
|---|---|
| Rule and Worker tests | 132 of 132 passed |
| Browser journeys, 31 in 5 setups | 155 of 155 passed |
| Accessibility, 12 screens, theme menu and 404 page, both themes | No issues |
| Cloudflare local runtime, 27 live checks | 27 of 27 passed |
| Lighthouse, home and voice screens, phone settings | 100 speed, 100 accessibility, 100 best practices, 91 search (see 0.3.0) |

**Also checked on the live 0.3.0 site:** 27 of 27 smoke checks including the certificate, commit `99f9737`, and every CI job (build, secret scan, static analysis, tests, browsers, Lighthouse) green.

**Not tested in 0.4.0:** a real microphone or voice, real phones, screen readers.

## Results for 0.3.0, 26 December 2026, on the development Mac

| Check | Result |
|---|---|
| Rule and Worker tests | 132 of 132 passed |
| Browser journeys, 27 in 5 setups | 135 of 135 passed |
| Accessibility, 12 screens, light and dark, 5 setups | No issues |
| Live-check script against Cloudflare's local runtime | 26 of 26 passed |
| Deploy rehearsal without upload | Passed, Worker 5.6 KB |
| Lighthouse, home and voice screens, phone settings | 100 speed, 100 accessibility, 100 best practices, 91 search. The page policy (`connect-src 'none'`) stops Lighthouse reading `robots.txt` from the page; the file itself is served correctly |

**Found while testing, then fixed:** the "That's everything" button slid below a long conversation; old messages faded in again on every turn; the text notification stretched on the call screen; the closing message was one long block.

**Not tested in 0.3.0:** a real microphone or voice, accents, noise, real phones, screen readers, dictation inside Claude, the live address, GitHub CI, the secret scan and static analysis (they first run in CI), real families.

## Launch checklist (portfolio PROTOTYPES.md §5)

| Item | Status | Evidence |
|---|---|---|
| Security headers | Pass | Live smoke test |
| No secret in the code | Pass | gitleaks in CI |
| Spend ceiling and rate limits | Not needed | No paid service is called |
| Turnstile on the first paid action | Not needed | There is no paid action |
| Personal data | Pass | None stored; Privacy page included |
| Threat model | Pass | SECURITY.md |
| Theme picker | Pass | E2E-40, 50 to 53 |
| Card on the portfolio | Pass | Live since portfolio 2.3.0 |
| Portfolio changelog and roadmap | Pass | Portfolio 2.3.0 |
| Phone and VPN check | Owner to confirm | |
| Portfolio tests for the card | Pass | Portfolio 2.3.0 |
| Rollback plan | Pass | Both repositories |

## Results for 0.2.0, 26 December 2026, built-in Chromium

| Check | Result |
|---|---|
| Phone journey, `tests/journey.js` | 38 of 38 passed |
| In-app voice and break-the-flow, `tests/voice-journey.js` | 36 of 36 passed, with a simulated microphone |
| Spoken phrases, `tests/voice-phrases.js` | 70 of 70 passed |
| 60,000 random spoken turns | No crash, no bad price, no gift card request missed |
| Accessibility (axe 4.10.2), 11 screens at 360 light, 720 dark, 1200 light | No issues, no sideways scrolling |
| Page policy (CSP) on the voice screen | No violations |

One older check failed at first because it approved the same errand twice, which 0.2.0 blocks. The check was corrected.

**Broken on purpose, then fixed:** many small requests under the limit, approving twice with Back, reloading during approval, endless free errands, a paying family asked to pay again, a "don't need" list that swallowed the next item.

**Held:** gift cards inside a grocery order, a blocked or missing microphone, silence, very long or markup input, emergency words, tapping the microphone repeatedly, leaving while it listens.

**Not tested in 0.2.0:** a real microphone or voice, accents, noise, Safari, Firefox, real phones, screen readers, Lighthouse, CI.

**Known gap:** an unknown item said in the same breath as known ones ("milk caviar and bread") is left off the read-back without a mention.

## Results for 0.1.0, 24 December 2026, built-in Chromium

| Check | Result |
|---|---|
| Journey checks | 38 of 38 passed on the final code |
| 15,000 random spending-rule checks | None went over the limit or allowed a refused request |
| Accessibility (axe 4.10.2), ten screens at 375 and 1100 px, light | No issues after fixing one heading level. Earlier runs at 360 px and at 720 px dark found only that heading |
| Sideways scrolling, same sizes | None |
| Page policy (CSP) on the week screen | No violations, three fonts loaded |
| Call pacing with speech unavailable | About 2 to 4 seconds a line |

The final pacing change came after the last axe run; it changes timing only.

Covered: empty and markup names, changing parent, call playback, skip, sound switch, removing items, delivery fee dropped with an empty basket, refusing, paywall wording, limits of 0, 30, 35 and 100, scam refusal, unknown addresses, events, no outside requests.
