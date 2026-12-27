# Changelog

## 0.4.2 - 2026-12-27

### Added
- A Licence page, linked beside Privacy in the footer of every screen.
- Every test case is listed in `docs/engineering/TESTING.md`. A new test (DOC-01) fails if one is missing.
- A Tests section in the README.

### Changed
- The sample phone number is a local one, because toll-free calls cost more per minute.

## 0.4.1 - 2026-12-26

A deliberate attempt to break 0.4.0 found these faults. Each has a test.

### Fixed
- Safety: "yes?" approved spending. A reply that ends in a question mark is now answered with the prices.
- Safety: common ways of describing an emergency, such as "I smell gas" or "I can't get up", were missed. So were scam requests for dollars, bank cards and codes.
- A pause after "milk and" ended the turn and lost the rest. This also failed CI on 0.4.0.
- The last screen could say groceries were ordered when nobody had approved them.
- Back got stuck on the pricing screen.
- Changing the list after the text was sent could still show, and approve, the old order.
- Leaving the conversation while Rosie answered caused an error.
- "Ten thirty" was heard as 10am. A second ride replaced the first without a word.
- Items were lost or wrong: "orange juice and milk", "almond milk", "how much is milk?", "half a dozen eggs", "another milk".
- Many natural ways to say yes, no or "that's all" were not understood.
- A name such as `$&` was shown wrongly.
- The Privacy link was too small to tap easily.

### Added
- `voice.midMs` and `voice.others` settings.
- 112 rule tests and 10 browser tests.
- `docs/README.md`, an index for each section, `PRIVACY.md`, a decisions page and `npm run check:docs`, also in CI.

### Changed
- Documents moved to `docs/product/` and `docs/engineering/`, the layout every project now shares. `SOURCES.md` is at the root.

## 0.4.0 - 2026-12-26

### Added
- Theme picker: Dark (default), Light and System, remembered in the browser, as on jayantgoswami.com.
- Four theme tests in every browser setup.

### Changed
- The site opens dark. Before, it followed the device.
- The "nothing here" page uses the site's design and theme.

### Removed
- The portfolio card snippet and preview image. The portfolio repository now holds both.

## 0.3.0 - 2026-12-26

### Added
- Approval by text: Rosie texts the items, prices and total, and the family answers in words or with a quick reply.
- Changes by text, such as "yes, but no tea" or "skip the rides". The new total needs its own yes.
- Hands-free conversation: one tap, then Rosie listens, answers and listens again.
- Privacy page, and a Cloudflare Worker with security headers, a health check, a trace ID and one log line per request.
- Automated checks: 132 rule and Worker tests, 27 browser journeys in five browser setups, accessibility, Lighthouse, secret scan, dependency audit, static analysis and a daily live check.
- `SITE_ON` switch to take the site offline without a code change, and a deployment guide.

### Changed
- Rosie collects as many requests as needed and reads them back once, after "that's everything".
- Requests inside the daily limit now arrive as a text with nothing to approve.

### Fixed
- One request was enough to jump to approval.
- "Yes" in the middle of a conversation counted as the final confirmation.
- "thats all", without the apostrophe, was not understood.

### Removed
- The approval form with checkboxes, and `public/_headers` (the Worker sets the headers).

## 0.2.0 (not yet released)

- Added in-app voice: speak, type or tap an example. Requests use the same approval, limit and refusals as a phone call.
- Changed the spending limit to cover the whole day, so several small requests cannot pass it.
- Fixed: going back could approve the same order twice; reloading during approval showed a request nobody made; free errands were unlimited; a paying family was asked to pay again; "I don't need milk, bread or eggs, just tea" dropped the tea.
- Emergency words now stop the request and tell the caller to phone 911.
- Added the test scripts to `tests/`.

## 0.1.0 (not yet released)

- First version of the full journey, with a call you can hear and read.
- Spending limit that decides which requests need approval, and a fixed list Rosie always refuses.
- Fixed before release: calls raced ahead when a browser reported speech as finished at once; the next button sat above the conversation on phones; a skipped heading level; novelty browser voices could be chosen.
