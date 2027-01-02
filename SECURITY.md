# Security

Report a problem privately to the repo owner, not in a public issue.

## What this prototype holds

No visitor data. It has no accounts, database, secrets or cookies. The browser stores one word, the chosen theme, only after someone picks one. The page makes no network calls after loading.

| Threat | Protection | Checked by |
|---|---|---|
| Script injection through names, speech or replies | Everything typed or spoken is escaped; the page policy allows only this site's own scripts | E2E-08, 20, 27, 44 |
| The page is framed to trick a click | `frame-ancestors 'none'` and `X-Frame-Options: DENY` | Worker tests, E2E-43 |
| Private files are served | Only `public/` is deployed; anything else is a plain 404 | E2E-43, smoke test |
| The microphone listens when it shouldn't | Starts only on a tap, closes after silence and on leaving the screen; allowed for this site only | E2E-03, 04, 06 |
| Personal details in logs | The Worker logs path, status, country and browser type. No IP address, query text, names or words | Worker tests |
| A leaked key | None exist; gitleaks runs before each commit (when hooks are on) and in CI | CI |
| A weak or changed build tool | Exact versions with integrity hashes, CI actions and scanners pinned to checked versions, high advisories fail the build | CI |
| Hidden or look-alike letters that dodge the refusals | Text is normalised before any rule reads it | PERSONA tests |
| Unexpected cost | No paid service is called | `wrangler.jsonc` |

## Microphone and speech

The browser, or the app hosting the page, turns speech into text. Some browsers send the audio to their maker to do that. Ring Rosie never receives or keeps the audio, and typing always works. The Privacy page says so.

## Money rules in the prototype

- An errand exists only after a finished call or a confirmed list. Opening a screen, Back or a new limit can't create or approve one.
- A yes mixed with a 👎, a ❌ or words Rosie can't read is not a yes.
- A read-back needs a clear yes before the family is asked.
- An approval counts only after the total is shown. Any change shows a new total, which needs its own yes.
- Gift cards, transfers and card details are refused by voice and by text, even next to an ordinary request.
- Limits and rules cannot be changed by voice. The limit covers the whole day.

## Rules the real product must keep

- **Money rules live in code, not in the AI's instructions.** The AI proposes, a separate step decides `ok`, `ask` or `never`, and the family approves.
- A phone number alone never proves who is calling or texting, because it can be faked. Approvals need a signed-in link or a registered number plus a check for unusual orders.
- Names, numbers, addresses, recordings and transcripts are personal data: encrypt them in storage and in transit, mask them in logs, and delete recordings after a short set period.
- Recording calls and calling back with an AI voice need consent. Get legal advice for each state.
- Cards are held by a payment provider, never by Ring Rosie.
- Cap minutes per call, per family and per day, and stop when a cap cannot be checked.
