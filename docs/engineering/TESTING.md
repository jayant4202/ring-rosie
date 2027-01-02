# Testing

The one place for how Ring Rosie is tested: the strategy, every test case, and the results of each release. The test code is in [`tests/`](../../tests/).

## Strategy

| Layer | Tool | Covers | Where |
|---|---|---|---|
| Rules | node:test | What a sentence or a text reply means, prices, refusals, random input | `tests/unit/` |
| Worker | node:test | Headers, refusals, health, switch, logs, trace ID | `tests/unit/worker.test.mjs` |
| Journeys | Playwright | Whole flow in Chromium, Firefox, WebKit and two phone sizes, with a simulated microphone | `tests/e2e/` |
| Accessibility | axe | Every screen, light and dark | `quality.spec.js` |
| Speed | Lighthouse | Home and voice screens | `lighthouserc.json` |
| Live | `scripts/smoke.sh` | The deployed site, after each push and daily | `smoke.yml` |

## Run the tests

| Command | Runs |
|---|---|
| `npm test` | Rules, replies, Worker and catalogue check |
| `npm run test:e2e` | Browser journeys in five setups |
| `npm run lighthouse` | Speed and quality budgets |
| `npm run check:docs` | Links, indexes and release records |
| `npm run smoke` | The live site, read-only |

A release goes out only when all of them pass. CI runs the first four, with the secret scan, dependency audit and static analysis; the smoke test runs after each push and daily.

## Test cases

A test fails if a numbered case is missing here.

### Conversation rules

| ID | What must hold | File |
|---|---|---|
| TALK-01 | One request is never treated as the whole list | `conversation.test.mjs` |
| TALK-02 | Three requests, then done, one read-back, then yes | `conversation.test.mjs` |
| TALK-03 | A yes before the read-back means keep going, not order | `conversation.test.mjs` |
| TALK-04 | Every common way to finish, such as "that's all" or "I'm done", ends the list | `conversation.test.mjs` |
| TALK-05 | Done in the same breath still gets a read-back | `conversation.test.mjs` |
| TALK-06 | A change after the read-back is read back again | `conversation.test.mjs` |
| TALK-07 | No to the read-back asks what to change | `conversation.test.mjs` |
| TALK-08 | Mumbling never confirms | `conversation.test.mjs` |
| TALK-09 | No gets out of a ride question | `conversation.test.mjs` |
| TALK-10 | Done with nothing asked for | `conversation.test.mjs` |
| TALK-11 | A scam in the middle is refused, the rest is kept | `conversation.test.mjs` |

Groups without a number:

| Group | What must hold | File |
|---|---|---|
| VOICE | Spoken phrases, amounts, days and corrections are understood; 60,000 random turns never crash, misprice or confirm by themselves | `voice.test.mjs` |
| REPLY | Yes, no, changes, questions and refusals by text; only plain yes words approve | `conversation.test.mjs` |
| BREAK | 112 things people really say that once broke Rosie: emergencies, scams, amounts, times, lost items | `regression.test.mjs` |
| PERSONA | 102 sentences and replies that testers found misheard: corrections, amounts, rides, questions, emergencies, scams | `personas.test.mjs` |

### Worker and documents

| ID | What must hold | File |
|---|---|---|
| API-01 | Health reports version and commit | `worker.test.mjs` |
| API-02 | Health says down when the page can't be served | `worker.test.mjs` |
| API-03 | Every kind of response has the security headers and a trace id | `worker.test.mjs` |
| API-04 | Nothing outside public/ is served | `worker.test.mjs` |
| API-05 | A valid trace is continued, a bad one is replaced | `worker.test.mjs` |
| API-06 | One log line per request, with nothing personal | `worker.test.mjs` |
| API-07 | SITE_ON=false closes the site but keeps health readable | `worker.test.mjs` |
| API-08 | Fonts are cached, the page is not | `worker.test.mjs` |
| DOC-01 | Every numbered test is in the catalogue once, and nothing else is | `docs.test.mjs` |

### Voice in the app

| ID | What must hold | File |
|---|---|---|
| E2E-01 | One tap, three requests, done, read back, yes, then a text that gets approved | `voice.spec.js` |
| E2E-02 | A short silence ends a turn; words still arriving do not | `voice.spec.js` |
| E2E-03 | Rosie doesn't listen to herself, and can be interrupted | `voice.spec.js` |
| E2E-04 | Silence closes the microphone politely, and nothing is lost | `voice.spec.js` |
| E2E-05 | With the microphone missing or blocked, typing takes over | `voice.spec.js` |
| E2E-06 | Leaving stops the microphone and ignores late words | `voice.spec.js` |
| E2E-07 | The parent talks: refusal, warning, and the family's text says who asked | `voice.spec.js` |
| E2E-08 | Odd input: markup, nothing, very long, emergency, clear | `voice.spec.js` |
| E2E-09 | Changing the list after the text was sent replaces it | `voice.spec.js` |
| E2E-10 | The daily limit adds up across requests, and a paying family isn't asked to pay again | `voice.spec.js` |

### Phone journey and approval

| ID | What must hold | File |
|---|---|---|
| E2E-20 | The whole phone journey | `journey.spec.js` |
| E2E-21 | Changing the order by text always shows a new total before a yes counts | `journey.spec.js` |
| E2E-22 | No means nothing is ordered, and the paywall doesn't claim otherwise | `journey.spec.js` |
| E2E-23 | Taking everything off can't be approved | `journey.spec.js` |
| E2E-24 | Back, a second yes and a reload can't order twice | `journey.spec.js` |
| E2E-25 | A yes typed before the total arrives is not an approval | `journey.spec.js` |
| E2E-26 | A limit covers part of the order; only the rest is asked | `journey.spec.js` |
| E2E-27 | Replies are text, and gift cards are refused there too | `journey.spec.js` |
| E2E-28 | Unknown addresses go home, and events carry no words | `journey.spec.js` |

### Accessibility, layout, security and privacy

| ID | What must hold | File |
|---|---|---|
| E2E-40 | Accessibility on every screen, light and dark | `quality.spec.js` |
| E2E-41 | Nothing scrolls sideways from 320 px | `quality.spec.js` |
| E2E-42 | Works by keyboard: approve by text and land on the next step | `quality.spec.js` |
| E2E-43 | Headers, 404s and health on the real runtime | `quality.spec.js` |
| E2E-44 | No request leaves the site, no cookie, nothing stored, no policy violation | `quality.spec.js` |
| E2E-45 | Privacy and Licence are in the footer of every screen, and the licence files open | `quality.spec.js` |

### Theme

| ID | What must hold | File |
|---|---|---|
| E2E-50 | Dark is the default, a choice is remembered and reaches the 404 page | `theme.spec.js` |
| E2E-51 | System follows the device | `theme.spec.js` |
| E2E-52 | The menu works from the keyboard and has readable contrast | `theme.spec.js` |
| E2E-53 | Open tabs stay in step, a bad saved value falls back to dark, and changing theme keeps your place | `theme.spec.js` |

### Attempts to break it

| ID | What must hold | File |
|---|---|---|
| E2E-60 | A pause after “and” doesn't cut the sentence, even if the browser stops listening | `break.spec.js` |
| E2E-61 | Nothing says ordered before a yes | `break.spec.js` |
| E2E-62 | A question mark is not a yes | `break.spec.js` |
| E2E-63 | Back works after approving, and three taps approve once | `break.spec.js` |
| E2E-64 | A list being changed can't be approved from the old text | `break.spec.js` |
| E2E-65 | Leaving while Rosie talks causes no error | `break.spec.js` |
| E2E-66 | Odd names are shown exactly as typed | `break.spec.js` |
| E2E-67 | Every button and link is easy to tap, from 280 px wide | `break.spec.js` |
| E2E-68 | An amount change by text is explained, not mistaken for a yes or a no | `break.spec.js` |
| E2E-69 | An emergency said in passing still gets 911 | `break.spec.js` |

### Found by the persona testers

| ID | What must hold | File |
|---|---|---|
| E2E-70 | Back after a new setup can't order or ask for something nobody requested | `personas.spec.js` |
| E2E-71 | Start again, then Back or a typed address, shows no approval | `personas.spec.js` |
| E2E-72 | Moving the limit never approves a text that is waiting, or changes its total | `personas.spec.js` |
| E2E-73 | What Rosie says she has ordered stays ordered, counts towards the day, and is told even if the text wasn't opened | `personas.spec.js` |
| E2E-74 | A booked ride is never taken back when something else is asked for | `personas.spec.js` |
| E2E-75 | The part already ordered can't be changed by text, and Rosie says why | `personas.spec.js` |
| E2E-76 | The one free errand is one, however it was ordered | `personas.spec.js` |
| E2E-77 | Back to a finished call shows it finished, and doesn't ring or order again | `personas.spec.js` |
| E2E-78 | Change something asks what to change, and the keyboard stays in place | `personas.spec.js` |
| E2E-79 | At 200% zoom the box you type in stays on screen with Rosie's answer | `personas.spec.js` |
| E2E-80 | A reload says the setup is gone instead of showing someone else's name | `personas.spec.js` |
| E2E-81 | An emergency reaches the family, by voice and by text | `personas.spec.js` |
| E2E-82 | A thumbs-down next to a yes doesn't spend | `personas.spec.js` |
| E2E-83 | Very long words and odd names don't break the page | `personas.spec.js` |
| E2E-84 | The plan can be stopped, and nothing claims a charge | `personas.spec.js` |

## Persona testing

Before a minor release, testers act as the people below and use the whole product by hand, from opening it to every feature. They report faults, and also anything that works but feels wrong to that person. Each fault is reproduced, fixed and turned into a numbered case or a PERSONA sentence.

| Persona | Skill | How they behave | What they catch |
|---|---|---|---|
| Joan, 78 | Points and taps, nothing more | Reads everything, worries about breaking things, chats to Rosie, presses Back when unsure | Fear, jargon, orders made by accident |
| Walter, 81, and Theo, 19 | Talks to a phone; lives on one | Long stories, corrections, slang, half sentences, second-language words | Misheard requests, wrong amounts and times |
| Priya, 44 | Everyday user, always in a hurry | Skims, taps twice, shorthand replies, switches apps, reloads | Lost state, unclear buttons, wrong totals |
| Elena, 58 | Keyboard, screen reader, 200% zoom | Never uses a mouse, follows focus and announcements | Lost focus, silent changes, content off screen |
| Marcus, 52 | Accountant who will pay the bill | Checks every sum and claim, tests the limit's edges | Money errors, unproven claims, missing cancel |
| Zed, 29 | Reverse engineer | Reads the code, edits the address, mixes Back and limits, fuzzes input | Broken promises, skipped approvals, word-list gaps |
| Security reviewer | Attacks for a living | Requests, headers, logs, build pipeline | Weaknesses outside the screens |

The testers are AI agents driving a real browser on the live site. They find faults well, but they do not replace five real parents, which stays on the [roadmap](../product/ROADMAP.md).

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

## Results for 0.5.0, 2 January 2027, on the development Mac

| Check | Result |
|---|---|
| Rule, Worker and catalogue tests | 348 of 348 passed |
| Browser journeys, 57 in 5 setups 285 of 285 passed. Firefox was repeated: with other work filling the Mac, 11 and then 3 cases ran out of time |
| Accessibility, every screen, both themes No issues |
| Random clicking, 45 sessions, 1,396 actions | No error, blank screen or order without a request. Only 13 actions ended on an ordered screen |
| Random sentences, 1.75 million (reverse engineer, on 0.4.2) | No crash or bad price; 10 wrong confirmations, now fixed |
| Known weaknesses in development packages | None in 393 packages |
| Lighthouse, home and voice screens, phone settings 98 and 99 speed on a busy Mac, 100 accessibility, 100 best practices, 91 search (see 0.3.0) |
| Document check | Passed |

**Also fixed in the tests:** E2E-03 depended on the speed of the machine.

**Found by the persona testers on the live 0.4.2, then fixed:** see the [changelog](../../CHANGELOG.md). Kept as open: see [ISSUES](ISSUES.md).

**Not tested in 0.5.0:** a real microphone or voice, real phones, a real screen reader, real older adults, installing the updated development packages from the lock file (CI does that first), this version in CI or live.

## Results for 0.4.2, 27 December 2026

| Check | Result |
|---|---|
| Rule, Worker and catalogue tests | 245 of 245 passed |
| Browser journeys, 42 in 5 setups | 210 of 210 passed |
| Accessibility, every screen including Licence, both themes | No issues |
| Document check | Passed |

**Found while testing, then fixed:** links inside the Licence text were too small to tap at 280 px.

**Not tested in 0.4.2:** a real microphone or voice, real phones, screen readers, Lighthouse, this version in CI or live.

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
