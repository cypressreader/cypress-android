# World Edition: the edition file

The World Edition tab reads one file, `world-edition.json`, which sits beside the app
(`www/world-edition.json`, copied to `docs/app/world-edition.json` like `index.html`).
Today it is a hand-made sample for Tuesday, November 24, 2026. The daily pipeline will
later write a file in this same format. The app code is `renderWE` in `www/index.html`.

The rule behind the format: **the pipeline reads the edition first and decides; the app only
enforces.** Anything a phone cannot judge (is there a logo in the photo, is this a heavy day,
which shape fits) is decided upstream and written into the file. The app never guesses.

## Top level

| Field | Type | Meaning |
|---|---|---|
| `format` | number | `1`. Raise it when a change would break an older app. |
| `date` | `YYYY-MM-DD` | The edition's date, shown on the cover. |
| `issue` | number | Issue number, shown as "No. 1". |
| `sampled` | number | How many outlets were counted. Used in "8 of 25 outlets". |
| `sample` | boolean | `true` only for a hand-made sample. Stories without a count then say "Chosen by hand for this sample edition". Leave out in real editions. |
| `method` | string[] | The paragraphs of "How this edition was picked". Printed as written. |
| `editions` | Edition[] | One per region. Order is the order in the edition switcher. |

## Edition

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Short id (`us`, `int`). Remembered on the phone as the reader's choice. |
| `name` | string | Shown under the masthead: "US Edition". |
| `regions` | string[] | Country codes (`US`, `GB`) whose readers get this edition as the first guess. The app reads the country from the phone's language setting, never from location. |
| `fallback` | boolean | `true` on the one edition used when no `regions` match. |
| `cover` | Cover | See below. |
| `sections` | Section[] | The ten sections, always all ten, always in the same order. A section that ran short has fewer stories; an absent one has `"stories": []` and is skipped, keeping its number. |

## Cover

| Field | Type | Meaning |
|---|---|---|
| `lead` | `[section, story]` | Index of the lead story. Its headline is the cover. |
| `mood` | `"ordinary"` or `"heavy"` | Heavy day: no photo, no shape, gray accent. |
| `shape` | string or `null` | A name from the fixed library: `ring arc rise fall wave grid bar split cross plus tri square diamond peak dip ripple rays bars stack zigzag frame half spiral horizon` (24). Shown only on a type day that is not heavy. Unknown names show nothing. |
| `art` | `true` or absent | Draw the cover instead of photographing it: the third cover state. Used when no photo passes the checklist. The art is built from the day's cues only (accent, shape, mood) and never shows the event or anyone in it. |
| `artNote` | string | Why the cover is drawn (for the report; never shown). |
| `motif` | string | What a drawn cover draws, chosen to match the **lead story** (issue 51: the cover image must be about the lead, never a generic graphic). The app's library: `chip` (a processor with a climbing share-price line - technology, chips, AI, markets). With no motif the app falls back to the globe, which says nothing about any story: a drawn cover should always name one, and a new kind of lead needs a new motif added to `weArt`. |
| `accent` | `{night, day}` or `null` | Two `#rrggbb` colors, sampled from the lead photo upstream and adjusted to be readable on each look. `null` uses the house color for the weekday. |
| `photo` | Photo or `null` | The best photo among all outlets' versions of the lead story, or `null`. |
| `logo` | string | Where the name sits today: `top` (big "CyPress" with "The World Edition" under it), `corner` (small, bottom right, for photo days) or `ghost` (very large and faint behind the page). The art director sets it; it should move from day to day. |
| `photoNote` | string | Optional. Why there is no photo. For people, not read by the app. |

### Photo

The photo is shown from the publisher's own address. It is never copied and never stored.

| Field | Type | Meaning |
|---|---|---|
| `url` | string | Must be `https`. |
| `credit` | string | The publisher's own credit line. Empty means no photo. |
| `w`, `h` | number | Pixel size as the pipeline measured it. The app measures again when the photo arrives. |
| `focus` | `[x, y]` | The focal point of the crop, in percent from the left and top. The app crops around it. Missing means the center, which the art director should never rely on. |
| `by` | string | Optional. Who chose the photo and crop. For people, not read by the app. |
| `people` | boolean | `false` only if no identifiable person is in the picture. Anything else counts as `true`. |
| `clear` | string[] | Each check the pipeline passed: `logo`, `text`, `child`, `body`, `grief`, `mugshot`. A missing name fails. |

The app shows the photo only if **all** of this holds, and otherwise shows the type cover:
the day is not heavy; `url` is https; `credit` is not empty; the long side is 1,600 px or
more (declared, and measured again on arrival); all six `clear` checks are present; and not
(`people` with an accusation word in the headline: scandal, charged, accused, alleged,
indicted, arrested, convicted, guilty, suspect, fraud). The cover is complete as a type cover
first; a photo that is late by more than 6 seconds, fails to load, or arrives too small is
dropped and the cover does not change.

## Section and story

Section: `{ "name": "Home", "stories": [Story] }`. The first story is the section's lead.

| Field | Type | Meaning |
|---|---|---|
| `t` | string | The publisher's own headline, word for word. Never shortened. |
| `o` | string | The outlet's name, for the credit. |
| `l` | string | Link to the story. |
| `n` | number | Optional. How many of `sampled` outlets reported it. |
| `why` | string | Optional. Replaces the automatic "Reported by n of N outlets checked". |
| `dek` | string | Optional. The publisher's own summary line **from its feed**, not a sentence taken from the article and never written by us. Shown under a section's lead. |
| `photo` | Photo | Optional. Same object and same checklist as the cover photo. Used when the story is its section's lead: the section then opens with the photo. No photo, or one that fails, gives a type opener. |
| `region` | string | Optional. A label above the headline, used by "Around the world". |
| `sum` | string | Optional. **Written by the editing desk** (`scripts/edition/desk.js`, a Claude call in the build), not by a publisher: one calm sentence saying what happened, from what several outlets reported in their headlines and feed summaries. Only present when two or more outlets' words were available, and only if a plain script found every number and name of it in those words. The publisher's own `dek` is kept beside it. The app prints it in place of `dek`, labelled 'Written by a machine from N outlets', unless the reader turns off 'One-line summaries in The World Edition'; the opened story always shows `dek`. |
| `sumN` | number | With `sum`: how many outlets' words it was written from. |
| `sumP` | string | With `sum`: the one sentence of the story that proves it, copied word for word by the reading pass (`edit.js`, 25 Dec 2026). The app shows it under "From the story". Each `tools.nums` entry carries its own as `p`. |
| `pq` | string | Optional. **Chosen by the editing desk, not written** (`scripts/edition/set.js`): one sentence somebody is quoted saying in the story, word for word, picked from the quoted sentences in the story's own text. The phone prints it as the pull quote only if the story it stored itself has that sentence inside quotation marks; otherwise it pulls the first one it finds, as before. The only sentence from a story's text the file may carry (David, 6 Dec 2026). |
| `lv` | 0, 1 or 2 | Optional. The desk's choice of page shape for the opened story: 0 quotation after the opening, 1 big picture and the quotation mid-story (only with a picture), 2 quotation high on the opening page. Absent: the phone picks by the story's address, as before. |
| `fmt` | string | Optional, from the desk. The kind of piece: `news analysis interview explainer feature profile review obituary opinion pictures live`. Not shown yet. |
| `tags` | string[] | Optional, from the desk. Up to three topic tags of one to three words. Not shown yet. |
| `sofar` | string[] | Optional, from the desk. Up to three lines of what earlier issues printed about a running story, written only from those issues' headlines. `sofarFrom` lists the issue dates used. Not shown yet. |
| `br` | string | Optional, on a section's lead. **Marked by the desk, not written** (`scripts/edition/extras.js`): the headline again with ` | ` where a line may end. With the marks taken out it is `t`, character for character. Not used by the phone yet. |
| `kind` | string | `article`, `clip` (a broadcast segment), `meter` (needs a subscription), `short` (cut short), `lang` (another language). Everything opens in the reader. Only `article` will ever be read aloud by play mode. The app does not use this field yet. |

## Not in the file

No article text, no audio, no copied photos, no per-reader data. The file is the same for
everyone who reads that edition.

## What the phone does by itself (not in the file)

- **Stories made ready.** When the World Edition tab is shown, the phone fetches and stores each
  story of the edition in the background, one at a time, under the same network rules as the
  Daily (Wi-Fi, not Data Saver or Battery Saver, not while offline). A stored story opens at once.
  A story behind a paywall or meter is never stored past the gate. A story that fails to store
  loads when it is opened.
- **Pull quote.** For a section's lead, once its story is stored, the phone shows the first
  complete quoted sentence of 10 to 36 words, word for word - or, when the issue names one (`pq`),
  that one, if the stored story has it. If none qualifies there is no pull quote. Nothing is ever
  written for it; `pq` is the one sentence from a story the file may carry.

## Who decides what (issue 29)

The art director (MJ) picks every photo, crop (`focus`), accent, shape and logo placement and
writes them in this file. The app renders those picks and enforces the checklist; it chooses
nothing itself. On a type day with no `accent`, the app falls back to the house color for the
weekday.

## Pages (issue 28)

The edition is paged, not scrolled: cover, contents, one opener page per section, a second
page for a section's other stories, then the method page. One page shows at a time on a
phone; two side by side from 600 px of width. The order of pages follows the file.

## The desk's finishing choices (`scripts/edition/extras.js`, 6 Dec 2026)

Top level `desk3`: `{ good:[{l,t}], num:[{l,t,n}], filler:[{l,t}] }` - the printed stories the desk chose as the day's good news (best first), the headlines carrying a figure worth setting large (`n` is copied from the headline), and stories that are advertising, deals or lists. The phone's Daily uses them when it holds that story (same address or same headline) and keeps its keyword picks as the fallback; filler stays in All Stories. A section may carry `mood`: `calm`, `urgent`, `celebratory`, `somber` or `plain` (not used by the phone yet). The stories after a section's lead may have been put in the desk's reading order; the lead never moves.

A `photo` may carry `q` (1 to 5, the reviewer's score of how good a picture it is; absent = 3) and `cover:false` (cleared to print, but not as the cover). `scripts/edition/cover.js` reads both: the best-scored picture opens its section and is preferred for the cover; a 1 or 2 is never the cover and never moves a story to the top of its section. The phone does not read them.

A story may carry `also`: up to eight other outlets' headlines for the same story (from the counting and the desk's joins). Not printed; the phone uses it to group a reader's own copies of that story.

Top level `week` (scripts/edition/week.js, 7 Dec 2026): `{ from, to, stories:[{d,pd,t,o,l,th}] }` (`pd`, on every story of an issue too since 25 Dec 2026: the day the publisher put it out, US Eastern; the app prints that day, or none, never the issue's date `d`) - up to ten stories the desk printed in the last seven days that a reader should not have missed, most important first: date, headline and outlet exactly as printed, the story's address, and `th` (a number shared by entries that are the same running story; absent for a story on its own). Chosen, never written. The app may draw it as a "week in review" page; an issue without it draws nothing.

Top level `brief` (scripts/edition/brief.js): `[{l, o, say}]` - four to seven lead stories as a newsreader would say them, each one or two sentences; every figure and name in `say` is in that story's printed headline or summary. The app speaks a welcome, each `say` followed by "From <o>", and a sign-off.

Story `tools` (scripts/edition/tools.js): `{ nums:[{n, what}], terms:[{w, means}] }` - up to three figures and three terms that appear in the story's printed text, each with a short plain explanation. NOT DRAWN by the app yet (a block at the story's end did not fit the fixed pages, 7 Dec 2026).
