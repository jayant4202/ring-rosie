# Changelog

## 0.5.0 - 2027-01-02

Seven testers, each acting as a different kind of visitor, used the live site from start to finish. Every fault below was reproduced, fixed and given a test.

### Fixed: money
- Back after a new setup or **Start again** could show, or even order, groceries and rides nobody had asked for.
- "yes 👎" and "👍👎" approved spending.
- Moving the limit while a text was waiting could approve it, and quoted the old total.
- "I've gone ahead" was shown before the order was recorded. Unopened orders vanished, didn't count towards the daily limit, and allowed a second free errand.
- A booked ride was taken back and asked for again when something else was ordered.
- "Yes" to "Anything else?" could confirm a list that had not been read back.

### Fixed: safety
- "I took too many pills" ordered a prescription. It now leads to 911, as do many other everyday ways to describe an emergency. Words about self-harm lead to the 988 crisis line.
- Emergencies were ignored in the family's text thread, and the family was never told about one.
- "Send $500 to my grandson", prepaid cards, card numbers, bail money and disguised spellings are now refused. "A pin for my hat" no longer is.
- A scam story about a broken computer, or "I think I have broken it", no longer orders a repair.

### Fixed: understanding
- "Milk, no sorry, tea", "scratch the bread", "everything except the tea" and "do the food, not the ride" did the opposite of what was said.
- Talking about groceries changed the time of a ride. "Day after tomorrow" became tomorrow, and "the doctor next Tuesday" became "Dr. Next".
- Six eggs became twelve without a word. Rosie now says when she rounds up or reaches the most she can order.
- Simple questions, such as "are you a real person?", get an answer.

### Fixed: using it
- **Change something** repeated the question instead of asking what to change.
- Keyboard and screen-reader users lost their place after every answer. At 200% zoom the text box scrolled away.
- Back to a finished call played the whole call again. **Skip to the end** stayed on screen afterwards and did nothing.
- A reload quietly changed the parent's name to Joan. It now says the setup was cleared.
- Very long words made the page scroll sideways.

### Added
- Rosie explains why she asks when the daily limit is partly used.
- **Stop the plan** on the week page, and a line saying nothing was charged.
- Settings `voice.answers` and `voice.selfHarm`.

### Changed
- The list on the week page is called "An example week", because it is one.

### Security
- Development tools with known weaknesses were updated (`ws`, `glob`, `minimatch`). None of them is part of the site.
- CI now fails on high as well as critical advisories, and its actions and scanners are pinned to exact, checked versions.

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
