# Issues

| # | Issue | Status |
|---|---|---|
| 1 | Voices differ by device and may be missing. The text always shows | Known |
| 2 | "First errand", days and times are sample wording, not calculated | Known |
| 3 | No GitHub repository or hosting yet | Done, live since 2026-12-26 |
| 12 | The first smoke run failed because the push came before Cloudflare was connected | Closed. The same checks passed against the live site afterwards |
| 4 | Name, trademark and web address not checked | Open |
| 5 | Call minutes, human help, conversion and customer loss are assumptions | Open, needs a pilot |
| 6 | Rosie understands a fixed list of items and phrases, not open speech | Known, a live model replaces it |
| 7 | An unknown item between known ones is not mentioned | Open. "Milk caviar and bread" skips caviar silently; with a comma or "and" it is mentioned |
| 8 | One request jumped straight to approval, and approval was a form, not a text | Fixed in 0.3.0 |
| 9 | Speech recognition is missing in some browsers and inside some apps | Known, typing takes over |
| 10 | Real microphone, accents, noise and long pauses not tested | Open |
| 11 | Turns end after 1.7 seconds of quiet, which may be short for some parents | Open, `voice.pauseMs` |
