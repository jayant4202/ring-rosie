# Version history

## 0.5.0 (2027-01-02)

- **What people get:** Rosie does what was said, including corrections, and answers simple questions. Nobody loses their place when using a keyboard or a large text size.
- **Safer:** nothing can be ordered without a finished call or a confirmed list, and nothing mixed with a "no" counts as a yes. More emergencies and scams are recognised, and fewer innocent requests are refused.
- **Why now:** seven testers acting as different visitors broke 0.4.2 with nothing more than Back, the limit slider and everyday words.
- **For engineers:** `newErrand()` is the only way an errand starts, and it records automatic orders at that moment. The fallback to the sample order is gone.
- **For the operator:** two new settings with defaults, `voice.answers` and `voice.selfHarm`. CI blocks on high advisories.
- **Optimised:** the approval text, the notice and the daily total now use one calculation instead of three. Two locked development packages and one helper function were removed.

| Measure | 0.4.2 | 0.5.0 |
|---|---|---|
| Page code, compressed | 28.1 KB | 33.2 KB |
| Rule, Worker and catalogue tests | 245 | 348 |
| Browser journeys, in 5 setups | 42 | 57 |
| Known weaknesses in development packages | 4 packages | 0 |

- **Quality:** see [TESTING](TESTING.md).
- **Rollback:** return to 0.4.2 in Cloudflare (Deployments → 0.4.2 → Rollback), then revert the commit. Every fault in the changelog comes back, including orders nobody asked for, so prefer a fix over a rollback. Reverting also brings back the older development packages. No data, secrets or portfolio change is affected.

## 0.4.2 (2026-12-27)

- **What people get:** the licence terms, one tap from any screen, beside Privacy.
- **For engineers:** the full test catalogue in one document. It listed ranges such as "E2E-01 to 10" before; now each case has its own line, and a test keeps the list complete.
- **For the operator:** two new settings, `links.owner` and `links.licence`, and a local sample phone number.
- **Optimised:** the catalogue can no longer drift from the tests, which removes a manual check from each release. Page code grew by about 1.5 KB for the Licence page.
- **Quality:** see [TESTING](TESTING.md).
- **Rollback:** return to 0.4.1 in Cloudflare (Deployments → 0.4.1 → Rollback), then revert the commit. The Licence page and its link disappear; links to `#licence` open the home screen. No data, secrets or portfolio change is affected.

## 0.4.1 (2026-12-26)

- **What people get:** Rosie waits when a sentence isn't finished, hears times and amounts correctly, and says so when she can't get something.
- **Safer:** a question is never taken as a yes, more emergencies lead to 911, and more scam requests are refused.
- **Why now:** CI failed on 0.4.0. The cause was a slow test machine, but it showed a real fault: a pause after "and" lost the rest of the sentence.
- **For the operator:** two new settings with defaults, `voice.midMs` and `voice.others`. Documents now follow the layout shared by every project.
- **Optimised:** the test that failed no longer depends on the speed of the machine, and one guard decides which screens can open, instead of checks in each.
- **Quality:** see [TESTING](TESTING.md).
- **Rollback:** return to 0.4.0 in Cloudflare (Deployments → 0.4.0 → Rollback), then revert the commit. The faults in the changelog come back, including the "yes?" approval. No data, secrets or portfolio change is affected.

## 0.4.0 (2026-12-26)

- **What people get:** a choice of Dark, Light or System, kept for the next visit. The site opens dark, like the portfolio it is linked from.
- **Why now:** the portfolio's prototype contract requires it before a prototype is linked.
- **Optimised:** the picker is SignalDesk's file, unchanged, so there is one version to maintain. The card snippet and image were removed from this repository because the portfolio owns them.
- **Quality:** 132 rule and Worker tests and 155 browser runs pass. Accessibility passes on every screen in both themes.
- **Rollback:** return to 0.3.0 in Cloudflare (Deployments → 0.3.0 → Rollback), then revert the commit. The picker disappears and the site follows the device again. A saved theme choice stays in the visitor's browser and does nothing. No data, secrets or portfolio change is affected.

## 0.3.0 (2026-12-26)

- **What people get:** a natural conversation. They can ask for several things, pause, and finish with "that's everything". The family then gets a text they answer in their own words, instead of a form.
- **Safer:** an approval counts only for a total the family has seen. "Yes, but no tea" changes the order and asks again.
- **Ready to host:** a Worker with security headers, health check, trace ID and logs; release checks in CI; a deployment guide.
- **Optimised:** the approval form and its settings were removed, headers now have one source, and the old hand-run scripts became automated tests.

| Measure | 0.2.0 | 0.3.0 |
|---|---|---|
| Page code, before compression | 62 KB | 80 KB |
| Automated checks | 0 in CI, 144 by hand | 132 rule tests, 27 journeys in 5 browser setups |
| Lighthouse: speed, accessibility, best practices, search | not measured | 100, 100, 100, 91 (local, two screens; see TESTING.md) |

- **Cost of the change:** the page code grew, mostly from understanding text replies and running the conversation. Sent compressed, scripts stay under the 90 KB budget and has no dependencies.
- **Rollback:** this is the first hosted version, so set `SITE_ON` to `"false"` to take it offline. To hide only in-app voice, set `voice.on` to `false`. Returning to the 0.2.0 code brings back the approval form and the early confirmation, and needs its own hosting files. No stored data, secrets or payments are affected. On the portfolio, remove the card if the site stays offline.

## 0.2.0 (not yet released)

- **What people get:** a second way to ask. Anyone can speak to Rosie in the app, and the family can start before the parent's first call.
- **Safer:** the limit now covers the day, orders cannot be approved twice, and emergency words point to 911.
- **Optimised:** calls and in-app requests share one approval path and one sound control. Code grew from about 36 KB to 62 KB, mostly the language rules and their word lists; still no dependencies.
- **Rollback:** return to 0.1.0, or set `voice.on` to `false` to hide the buttons that open in-app voice. Side effects: 0.1.0 brings back the per-request limit and the double approval. No stored data is affected.

## 0.1.0 (not yet released)

- **What people get:** a two-minute journey with a call they can hear, an approval they can change and a limit that visibly changes how often Rosie asks.
- **Optimised:** about 36 KB of code and three bundled fonts, with no dependencies.
- **Rollback:** nothing earlier to return to. Take the page down, or remove its link. No data, secrets or payments are affected.
