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
| 24 | Medium | Who pays the store and the driver, and when, is not explained on the approval screen | Decide with the payment design, before the pilot |
| 25 | Low | "Bananas" with no number means four, Rosie's usual amount. She reads it back | Ask the pilot families |
| 26 | Low | The daily limit counts what Rosie ordered without asking, not what the family approved | Kept. The wording says "without asking" |
| 27 | Low | **Start again** clears everything without asking first | Kept. Nothing real is lost |
| 28 | Low | Each new tab has its own free errand | Needs accounts |
| 1 | Low | Voices differ by device and may be missing | Known. The text always shows |
| 2 | Low | "First errand", days and times are sample wording, not calculated | Known |

## Fixed, newest first

| # | Issue | Fixed in |
|---|---|---|
| 29 | Critical | Back or **Start again** could show or place an order nobody asked for | 0.5.0, E2E-70, 71 |
| 30 | Critical | "yes 👎" approved spending | 0.5.0, E2E-82 and PERSONA |
| 31 | Critical | "I took too many pills" ordered a prescription; other emergencies were missed | 0.5.0, E2E-81 and PERSONA |
| 32 | High | Automatic orders were not recorded until the text was opened, so the limit and the free errand could be passed | 0.5.0, E2E-73, 76 |
| 33 | High | A booked ride was taken back and asked for again | 0.5.0, E2E-74 |
| 34 | High | Moving the limit approved a waiting text, with the wrong total | 0.5.0, E2E-72 |
| 35 | High | Corrections and exclusions did the opposite of what was said | 0.5.0, PERSONA |
| 36 | High | Some money requests passed without a warning, and some innocent ones were refused | 0.5.0, PERSONA |
| 37 | High | **Change something** repeated the question; focus was lost after every answer | 0.5.0, E2E-78, 79 |
| 38 | High | A reload changed the parent's name to Joan | 0.5.0, E2E-80 |
| 39 | Medium | Back replayed a finished call; **Skip to the end** never went away | 0.5.0, E2E-77 |
| 40 | Medium | Development packages with known weaknesses; CI tools not pinned | 0.5.0, CI |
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
