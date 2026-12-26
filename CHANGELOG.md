# Changelog

## 0.4.0 (not yet released)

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
