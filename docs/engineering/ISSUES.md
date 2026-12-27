# Issues

## Open

| # | Severity | Issue | Plan |
|---|---|---|---|
| 10 | High | A real microphone, accents, noise and long pauses are not tested | Three requests each on iPhone, Android and a laptop |
| 6 | Medium | Rosie understands a fixed list of items and phrases, not open speech | A live model replaces the rules |
| 5 | Medium | Call minutes, human help, conversion and customer loss are assumptions | Pilot |
| 4 | Medium | Name, trademark and web address not checked | Owner |
| 11 | Medium | A finished sentence ends after 1.7 seconds of quiet, which may be short for some parents. Unfinished sentences now wait 4 seconds | Tune `voice.pauseMs` with real parents |
| 7 | Low | An unknown item said straight after a known one, with no pause or "and", is left out without a word: "milk caviar and bread". Other positions are now mentioned | Kept. Guessing would make Rosie object to "tea bags" |
| 9 | Low | Speech recognition is missing in some browsers and inside some apps | Known. Typing takes over |
| 1 | Low | Voices differ by device and may be missing | Known. The text always shows |
| 2 | Low | "First errand", days and times are sample wording, not calculated | Known |

## Fixed, newest first

| # | Issue | Fixed in |
|---|---|---|
| 22 | The footer had no licence link | 0.4.2, E2E-45 |
| 23 | The test catalogue gave ranges, not each case | 0.4.2, DOC-01 |
| 13 | "Yes?" approved spending | 0.4.1, E2E-62 |
| 14 | Common descriptions of an emergency, and some scam requests, were missed | 0.4.1, BREAK and E2E-69 |
| 15 | A pause after "and" ended the turn and lost the rest. It also failed CI on a slow machine | 0.4.1, E2E-02 and 60 |
| 16 | The last screen could say "ordered" without an approval | 0.4.1, E2E-61 |
| 17 | Back got stuck on the pricing screen | 0.4.1, E2E-63 |
| 18 | An order changed after sending could be approved from the old text | 0.4.1, E2E-64 |
| 19 | Leaving while Rosie talked caused an error | 0.4.1, E2E-65 |
| 20 | Times, amounts, second rides and unknown items were misheard or lost | 0.4.1, BREAK |
| 21 | Odd names were shown wrongly; the Privacy link was too small to tap | 0.4.1, E2E-66 and 67 |
| 8 | One request jumped straight to approval, and approval was a form, not a text | 0.3.0 |
| 12 | The first smoke run failed because the push came before Cloudflare was connected | Closed. The same checks passed afterwards |
| 3 | No GitHub repository or hosting | 0.3.0, live since 26 December 2026 |
