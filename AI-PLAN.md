# AI plan for CyPress Reader (agreed with David, 5 Dec 2026)

What to build with the Claude API, in what order, and what was decided against. HANDOFF.md points here.
Read this before starting any AI feature. Do not start anything in it until the step before it is done.

David's goal: **as close to 100% automated and hands-off as possible.** He has a job and a kid.
Budget: $100/month of Claude API credit now. He expects subscribers at about $2.99/month later, so more
credit is available once they exist ("1,000 subscribers ... it won't be an issue to get more API limits").

The two write-ups David read and approved from (his artifacts; open with the Artifact tool if detail is needed):
- Verdict on Gemini's 23 ideas: https://claude.ai/artifact/A14sLp2KBtgNhMrtRdemUJ
- "Night shift", my own ideas: https://claude.ai/artifact/31Uv9cG9iPobuGj3KyRS3Y

## Order of work

### 0. FIRST, before any of this: the full-app review and its fixes
The five-pass review (5 Dec) produces a report; David picks what to fix; those fixes ship. Nothing below starts
until then. David, 5 Dec: "let's wait till the review is done and fixes implemented before we start this."

### 1. NOW (as soon as step 0 is done) - David: "I definitely want to do at least phase 1"
**Phase 1: a smarter World Edition, in the existing twice-daily GitHub Action build (`scripts/edition/*`,
`.github/workflows/edition.yml`). Not a new Cloudflare pipeline.**
1. An editing pass (the "pass 2 editorial judgement" that WORLD-EDITION-PIPELINE.md lists as missing): join
   headlines about the same event that `group()` misses ("FCC says SpaceX can deploy..." vs "SpaceX gets FCC
   approval..."), and write one calm line per story from what several outlets reported.
2. In the same pass: a three-line "so far" for running stories, a format tag per story, three-word topic tags,
   and a choice among the layouts and pull quotes the edition already has.
   (BUILT 6 Dec 2026 as `scripts/edition/set.js`, a second small call after the stories are read. David loosened the
   rule below for it: this one step is shown the QUOTED SENTENCES of each printed story, nothing else from the text.)
3. A nightly check of the built-in site catalog (`CAT`): dead and moved addresses are a plain script; the model
   only refreshes the one-line descriptions.
Inputs are headlines and the snippets publishers put in their own feeds, never full article text.
Rough cost: $2-25/month, fixed whatever the number of readers. MEASURED, first real build, 6 Dec 2026 4 AM Pacific
(claude-opus-5-5, both editions): read 58,080 tokens, wrote 20,941, about $0.65 a build - two builds a day is about
$39/month, above the estimate. The model is one setting (`DESK_MODEL`); a cheaper one would bring it under the estimate. Cannot slow the phone (a few KB more in a file
it already fetches in the background).

### 2. NEXT (after phase 1 works unattended) - David's four picks, in this order
1. **Reading rules that repair themselves.** Nightly: sample catalog stories, spot sites whose pages changed so
   `getFull()` no longer reads them cleanly, write a new per-site rule, test it (before/after; keep the old rule
   on any doubt), publish it as a small data file the app downloads. Keeps the rule, never the story text.
   About $15-20/month. Needs one line in `docs/privacy.html`.
2. **The app checks itself every night.** A small version of the 5 Dec review: awkward screens, settings and
   data, a model looking at the screenshots, findings written in plain English into a weekly page for David.
   Must run with "Smoother scrolling" both on and off (see HANDOFF, the Play Daily tap bug). About $20/month.
   It reports; it does not ship code.
   (BUILT 6 Dec 2026 on a branch: `scripts/selfcheck/`, `.github/workflows/self-check.yml`, page on the `self-check`
   branch. Measured $0.22-0.24 a night on claude-sonnet-5-5. Nightly once it is merged to main.)
3. **A picture desk** for World Edition pictures: where the subject is (crop), baked-in text or logos, a
   description for screen readers, and the main colors so a card shows a color wash while the photo loads.
   $2-25/month. The edition file already carries focal points and photo clearance.
4. **A new theme every month.** A model proposes colors and fonts; a script measures every text/background
   pair and rejects failures; the theme appears in the picker. Cents. Keep a one-tap "retire this theme".

### ORDER OF EVERYTHING BELOW, settled by David 6 Dec 2026 ('Add them in the order you recommend')
1. Fewer background redraws + nothing on screen changes unless asked + Daily scrolling on the Fold (David, 6 Dec: "Slot it in with job 1")  2. All Stories holds still  3. Faster cold start (all 2c, app work)
4. The app checks itself every night (step 2 item 2)  5. Reading rules that repair themselves (step 2 item 1)
6. Desk jobs, in this order: One Good Thing / The Number; sponsored and filler filter; cover suitability check; headline breaks; picture quality scoring; running order; art-directed sections.

### 2b. ADDED BY DAVID, 6 Dec 2026 ('Add 1-4') - after step 2 items 2 then 1, which he ordered first
All four are built ahead with the edition (desk.js / set.js style: choose, never write; a checker drops bad answers; nothing changes on failure).
1. **The desk picks "One Good Thing" and "The Number".** Today the app matches keywords (`GOODRE`, `NUMRE`); the desk chooses from the printed stories, or answers "none today". The phone keeps its keyword pick as the fallback.
2. **A cover suitability check.** Before an issue goes out, the cover picture and headline are looked at together: nothing graphic, no cheerful picture over a grim headline, no unreadable crop. A failing cover falls back to the next-best story.
3. **Running order.** The desk orders stories within a section for rhythm: heavy stories spaced, a section ends lighter. Order only; no story added or removed.
4. **A sponsored and filler filter.** Advertorials, deals posts and "10 best" lists from built-in sites are flagged so they never make the Daily or the World Edition; they stay in All Stories.

### 2c. ALSO ADDED BY DAVID, 6 Dec 2026 ('Add 10-12, 1-3' from a second list)
APP WORK, NO AI (do these first of the six - they finish what he reported on 6 Dec; tracked in FIXES.md too):
- **Fewer background redraws.** The app still rebuilds and compares the list each time a site answers (1.465 only stopped the page changing). Batch arrivals into one update every few seconds.
- **All Stories holds still too.** First fix the bug found on 6 Dec: with the same stories it draws differently twice running (a `.card` one draw, a `.fd-deck` the next). Then give it the Daily's keep-what-has-not-changed redraw (`setBlocks`, `SBSRC`), with `tests/keep_redraw.js` extended to hold it.
- **Faster cold start.** Draw the saved Daily from last time at once and bring the rest of the app up behind it.
EDITING DESK (built ahead, choose-never-write, checker, nothing changes on failure):
- **Picture quality scoring.** Each World Edition picture rated (sharp, well lit, a real photo and not a logo or chart): the best gets the big slot, weak ones run small or not at all. Sits naturally with the picture desk (step 2 item 3).
- **Art-directed sections.** A mood per section per day (calm, urgent, celebratory) from a fixed set; the page takes its accent color and headline weight from that set.
- **Smarter headline breaks.** For cover and section-lead headlines the desk marks where a line may break, so no stranded word and no split name. Marks only; the words are the publisher's.

### 3. LATER (not agreed yet; raise again once step 2 is running, or when there are subscribers)
From the 23-idea verdict, "Phase 2, opt-in helpers" - these make live calls, so cost grows with readers:
- Welcome helper: type your interests, get a starting set of sites from the vetted catalog (about $2.40 per
  1,000 installs; no story text).
- "Story tools": ONE call per story returning key numbers, plain-English terms and, for how-to stories, a
  checklist. Try the phone's built-in Google AI first (the existing "AI summary" path, `CyAI`), Claude second.
  About $0.0005 per story: $75/month at 1,000 daily readers, $225 at 3,000.
From the night shift, marked "good next" or "maybe later": spoken script for Play Daily; World Edition in other
languages; short headlines for tight spots; week in review; speed watchdog on each build; problem reports read
daily; catalog scout for new sites; release chores; seasonal cover touches.
Other "later" items: calm sub-labels on sensational headlines (trial inside the World Edition only, with a
report button); publisher cards; AI-chosen highlighter sentences; chapters for stories without headings.
For subscribers only: "your week in five lines" (headlines only, opt-in), "ask this story" (live).

### 4. NOT DOING (decided against; do not re-propose without a new reason)
- Debate and counterpoint notes: a model inventing the other side of a news story is the likeliest thing to be
  wrong or unfair, and what the Play Store's AI rules target.
- Story-to-diagram; the step-by-step "scrollytelling" card stack: big builds, heavy on the page.
- Predictive loading by AI: the app already preloads and respects data saver.
- Count-up animation for a key number: decoration.
- Facts / Analysis / Opinion labels on outlets: cannot be judged from a headline.
- Already in the app, so nothing to build: chapter jump ("Jump to a section"), quote share cards, slow-zoom
  covers and drifting pictures, "The story so far", "N other sites cover this".
- Card-to-story morph: animation work, not AI; a design idea for another day, Fold-tested first.

## Rules for every job here
1. **Built ahead, never live**, unless the item says otherwise. The job writes a small file; phones fetch it in
   the background. The API key lives in GitHub Secrets (or the Worker), never in the app.
2. **A gate before anything ships.** A plain script checks the output (parses, contrast readable, story still
   opens). Fail, and nothing changes.
3. **Yesterday's version is the fallback.** A bad night means an unchanged app, never a broken one.
4. **One page to David, once a week**: what ran, what changed, what it could not decide.
5. **Data files ship by themselves; code does not.** Rules, themes and editions go out behind the gate. Any
   change to `www/index.html` still waits for David's `build`.
6. **Anything that rewrites a publisher's words** needs a report route (Settings > Report a problem exists) and
   an off switch, and keeps the original one tap away.
7. **Live, per-reader features need limits**: opt-in, about 10 stories per phone per day, a hard daily spending
   ceiling on the server, and one honest line in `docs/privacy.html` plus the Play Store data form.
8. Copyright: the server reads headlines and feed snippets only. The reading doctor reads pages to learn where
   the story sits and keeps only the rule. This lowers risk; it is not a legal guarantee.

## Prices used (checked 5 Dec 2026)
Claude Haiku 5.5: $0.10 per million tokens in, $0.50 out (prompts up to 100K tokens); jobs that can wait a day
cost half. A stronger model is worth it for judgment steps because built-ahead cost stays flat.
All costs above are estimates from counting words and pictures, not measured bills: measure the first week of
each job and correct this file.
