# HANDOFF: CyPress Reader ONLY
**This file is for one app: CyPress Reader, the news reader.** Repo `cypressreader/cypress-android`, work branch `claude/zen-brown-hnvyxt`, app file `www/index.html`, Android name `com.cypress.reader`.
**Check before you start:** `git remote get-url origin` must end in `cypress-android`, and David's message must be about CyPress. If it names **Cyren**, **Cyphonic** or the branch `claude/next`, STOP: that is his music app, in repo `cypressreader/cyphonic`, with its own CLAUDE.md and HANDOFF.md. Nothing here applies to it, and nothing about it belongs in this file.
Older notes (everything before 26 Dec 2026, evening) are in `HANDOFF-ARCHIVE.md`: search it with grep, never read it whole. "NEXT", "waiting" and "not built" in the archive are history, not instructions.

## Active state
*(the one place that says what is true now; rewrite it, do not add a diary under it)*

- **1.516 is out** (v1255, web 2026.12.27d, 27 Dec 2026, 8:48 PM PT; all checks passed). David has not reported on it yet. Besides the three leftovers below it holds: the New label on side-by-side cards (`.fd-pair .card.fresh .src`), and High Contrast fades no summary.
- **On the branch, waiting for his `build`:** two or three text-only stories side by side (`.fd-decks`, open Fold and tablets) are all plain columns now; the panel's "second one plain" rule left one solid box beside two bare ones (David's screenshot, 28 Dec, Dynamic theme). Stacked on a phone it is unchanged. Guard in `tests/panel3.js`.
- 1.515 before it (v1251, web 2026.12.27c, 27 Dec 2026, 6:24 PM PT; every build check, the tests and the pretend phone passed on it). David has not reported on it yet. **The three small leftovers are fixed in 1.516** (he said "yes, build and release 1.516"): the Daily cover hung 11px over each side of its column on the open Fold in every theme (`#grid.nrp>.dcov{--gp:14px}`), a card footer in two lines starts level and close, and a story in Arabic, Persian, Urdu or Hebrew has its date and reading time in its own language (`rtlLg`, `rdWhen`). Guards in `tests/panel3.js`.
- 1.514 before it (v1244, web 2026.12.27b, 27 Dec 2026, 1:10 PM PT). David has not reported on it yet. It holds the banner fixes, the big picture banners ("Let the app choose"), and the More/Text sheets in the story's own column with Back closing the Text sheet first (`tests/sheet_split.js`, `tests/we_cover_legible.js`).
- **David said "yes, build and release 1.515" (27 Dec, evening PT).** 1.515 (web 2026.12.27c) = all 56 panel cards (rounds 1 to 5, one commit each, `git log --oneline 4dacce24..`; guards `tests/panel1.js`, `panel2.js`, `panel3.js`). Not done as the card said, on purpose: The Daily's group heads were not swapped to other sites (magazine editions find a story by its link); the Home/World floor rule can hold an evening issue back on a very quiet day.
- **The Android parts test themselves now** (hood-3): a push that changes `native/**`, `prepare_android.py` or the spare-page scripts starts `device-test.yml` with `STEPS=android,widgets` (steps `save-from-another-app`, `notices`, `backup`, `widgets-placed`, `spare` in `tests/device/run.js`); the results stand on the morning page under "The Android parts".
- **Checked on 27 Dec, evening PT, all on the branch:** every test (222; five failures found and fixed: two faults in the app, three tests or limits), all 14 rows of the magazine grid, the speed limit against 1.514 (opening a story 693 ms, was 1256; All Stories 223 ms, was 651), and the pretend phone: widgets placed, both notices, Save to CyPress, a backup made and restored, and **a copy broken on purpose handed over to the spare page with the sites in it**. Found there and fixed: The Daily and Headlines widgets sized their text for the sideways screen (`CyWidgets.shaped`). `STEPS=` in `tests/device/RUN` decides what a run does; a leftover line there makes it skip the rest. The tablet image hung for 45 minutes on a full run and is skipped whenever `STEPS` is set.
- **The panel page.** His private page: https://claude.ai/artifact/CSFQT6tfQGuEZ8ETs3vzoe (slug `5c9aff19-6eb3-4522-9896-3a27a9c18b3d`). Seven experts and two skeptics, 56 cards, 6.8 of 10 (was 5.8). **Marking a card starts nothing**: read marks with `db_list` collection `decisions` (doc id = card id such as `fold-1`; choice y/c/n, note) and build only on his go. Lines and proof per card: `evidence.json` beside the page (never copy it here). Of 142 deep-review picks rechecked: 87 work, 34 half done, 21 could not be judged - so 'all picks are in' below is NOT true. Worst find, live in 1.513: on the open Fold with list beside story, the story's More sheet is cut off by the `clip-path` on `body.split .sheet`. The bench could not show the World Edition's paintings (it needs a secure address): not an app fault.
- In 1.513: on a phone the Daily cover's picture reaches down to a short headline (`.dcv-wide .dcv-art` max-height 1.55, was 1.22); a short story's picture on the open Fold keeps its shape (`briefPic`: it grows only if no text or foot moves to another page, so a story that exactly fills one page keeps a low picture). Guard `tests/pic_room.js`.
- In 1.512, also not tried by David yet: the "New" label beside the site's name (`tests/new_tag.js`), search keeps the keyboard (`tests/search_keyboard.js`), grouping the same story in half the time (`group0`/`near`).
- The check-up page of 27 Dec lists `edition_live` and `we_menu` as failed: both were the tests' fault (an issue with an empty first section; a slow machine where every story's text had already arrived) and are fixed in 1.513.
- `CASE=count-vertical|count-page|tall-vertical|tall-page node tests/stats_count.js` runs one of its four parts, so they can run side by side.
- A merge that changes only tests or notes does NOT start a phone build; then `gh api -X POST repos/cypressreader/cypress-android/actions/workflows/build-apk.yml/dispatches -f ref=main`, and check that a run really started.
- A cloud session's copy is shallow: if a merge says "unrelated histories", run `git fetch --shallow-since=<a week ago> origin main <branch>` and merge again.
- Report box read 27 Dec, 10:15 AM PT: 28 reports and 12 errors, all marked fixed; nothing new from David on 1.513.
- **What is true right now, by script:** `git fetch origin self-check && git show FETCH_HEAD:NOW.md` (written every morning), or `NODE_USE_ENV_PROXY=1 node scripts/now.js`.

**Store video (28 Dec):** David asked for a silent promo video for Google Play; draft 1 (30 s) he liked but wanted books, podcasts, video and feed views; draft 2 (40 s) was sent with all of them inside the first 30 s. Everything in it is the real app on invented stories (the widgets scene is redrawn to match the real ones). Remake or change it with `bash tools/promo/make.sh <empty work folder>`: words, order and timing are in `tools/promo/stage.html` (`ORD`). The video never goes in the repo. Draft 4 (43.6 s, 28 Dec): David found draft 3's voices unnatural and only repeating the captions, so there is now a conversational script (`L` in `voice.py`), one unbroken take per voice, scenes timed to it. **David picked Zara** (28 Dec: fun, in tune with the tech generation, still reaches the older crowd); A 15-second vertical cut with Zara (Shorts, Reels, TikTok) was sent the same day: `tall.html`, `tall.sh`, `voice.py --tall`, `mix.py --tall` (`tall.sh` itself has not been run start to finish, its steps were run by hand). Then he asked for voices that sound more real and less meme-like: six lesser-used library voices sent as 8-second previews (Sinclair U56LoJ6pU3UIhx4Dipn5, Lucia EkpXPRVw7LERkOks6f1W, Heather Faith U7QdEsfRT6SXMGfRQbyN, Nate R0NHZSY77YjjG5oXHqmE, Zach oexjG3fB2QnknZEjQd0I, Collin P8dns5xtvcolgwsr50mm; cue `[casual, unhurried, just talking]`, stability .45). He then said ad-like is fine, only not a TikTok voice: five polished commercial voices sent over the music (Sirenia 8hJ5gV7NwkddDSPrYtar, Kathryn F 1V7weZGeWTy8iaT6gn0O, Charlotte (British) 5lh7QJfTUjzApFMaXyGe, Jacob L. 4IqOR5JXomjKX4wVCOTm, Douglas 9dOAtmZTvILoncEvsUKb; cue `[calm, confident, warm, premium television commercial]`). He picked Nate, heard both videos, then said 'scratch that, try Douglas': both redone with **Douglas** (take 1 of each, the television-commercial cue) and sent 28 Dec; waiting for his yes. Next: he uploads it to YouTube and puts the link in the Play listing. `python3 mix.py` cuts only in the pauses. The music file is only in that session and in the videos David was sent. Creator plan covers it (online commercial use, no credit line; not film, TV or radio); YouTube may want its 'made with AI' box ticked. New takes use credits: ask first.
The side-by-side text stories fix passed all 222 tests here and every GitHub check; it waits for David's `build` (1.517).

### Waiting for David (do not start these without him)
- Try 1.516 on the Fold: tap Search, the keyboard must stay. The cause was worked out from his video, not measured on his phone.
- Publish the share worker once (`docs/worker/share-worker.js`, Cloudflare), and at the same time add the second key `INSIGHTS_COUNT_KEY` there and in GitHub (`docs/worker/INSIGHTS.md`, step 5), so the morning page can count the open reports.
- The paintings branch (about 5 Jan). A real Instapaper file to test with. The ten lines in `TESTING.md`.
- Tue 29 Dec, 9:12 AM PT: reminder about the store signing key and the Play data-safety answers. Never touch a signing key without his OK.
- `LAUNCH.md` (Google Play): not moving until the app feels relatively bug free. Do not start Parts 2 to 4 without his say-so.
- Undecided, his call: getting past sites that block apps, paywall detours, outside full-text helpers (Jina, Morss), publishers' photos, intros and quotes in the World Edition, downloading every story, real publisher pages in `tests/fixtures/messy/`.
- The Play bundle is kept on GitHub for 30 days only: download the one sent to Google before then.

### Seen, not fixed
- List view on a phone: the green "In today's edition · Science & Health" label is cut off at the picture when the section name is long (seen 28 Dec while filming).
- The NASA story repeats its headline.
- World Edition No. 33 (27 Dec) was published with no home-news stories ("Home" and "America" both 0; No. 32 had 3 and 2). The reviewed second build that morning has them again; why the first had none was not looked into. Checks must not assume section 0 has a page.
- A real one-word headline would be dropped from Google News lists (`gnBare`). Agencies Universal Images Group and Bettmann are missing from `AGENCY` in `scripts/edition/cover.js`.

### Next 3 tasks
1. On his `build`: version number, release notes, the two looks (`review.md`, the self-check page), merge. Then read what he says about it first.
2. The next build whose commits carry a `Reports:` or `Fixes:` line: read the log of its last step and check that one answer names THAT version with `reports` or `errors` above 0. Checked 27 Dec: `marks.txt` is written correctly (1.507, 1.509, 1.510 are in it) and every report is `fixed`, but in 1.507, 1.509 and 1.510 the build asked while GitHub still served the old file, so it marked 0 itself and they were marked soon after by another call. The step now asks again for about 6 minutes; 1.512 and 1.513 had nothing to mark, so that retry has not had a real run yet.

### Never build or propose again (David skipped these)
Review cards (page https://claude.ai/artifact/MUMXgTN9wLcyTLtjE3YjMy, ids like `mag-9`): color-3, habit-1, habit-4, mag-9, 10, 11, 12, fold-4, 5, 6, first-5, sources-9, library-9, listen-7, outside-7, access-3, safety-4, 5, data-4. Also: an "N new" pill, a pinned section bar, whole-screen story covers, card tilt or glow, new settings.

### Privacy
The repo is public. Readers' reports, security findings and publishers' story text never go into it. No paid service without asking.

## 1. Working & locked (verified; don't change core logic without asking)
- Locked looks for Halcyon, the Daily and Headlines (palette, `--disp` headlines, `sh()`/`DAYDEK`, shared front page): archive grep 'moved-1387d'. Don't change them without asking.
- **Story card size** Compact|Medium|Large drives `--csz`. Cards|Columns (wire) view exists only with Medium/Large + tiles (by design). Daily + Compact sets `data-cards="narrow"` on `#grid` (CSS needs both selectors). Wire "Cards" sets `data-w="mag"`.
- **No location**: no permission/geolocation code. "Near you" = typed place, up to 10 saved (`S.places`), `locLang`. `nUrl` keeps `q=/query=/search=`.
- Excerpts end on whole words (`trimWords`, `sumOf`). Opaque docked tab bar `#mtabs`; pull-to-refresh `#pts`; Search closes after keyboard.
- **Reader**: No spanning title block in paged reader. Justified text uses hyphens. "Aa" = bottom sheet (Theme/Font/Focus/Large print) from ... menu (`data-act="aa"`). "Why it matters" stays (`whyBox`, `COOKIEJ`).
- Site, privacy, demo (generated), tablet page: US spelling, no publisher names. Near you sends typed place to Google News/Bing News.
- Tests: page-turn copies (`.tl,.tl-leaf`) sit in the DOM while reading - a test querying the story must skip them (`!x.closest('.tl,.tl-leaf')`). end_card, trend_strip, continuous flake under -P3/-P4: rerun alone. Long ones need `timeout 900`. Tests rewrite d7_*.png / sp/*.png: `git checkout` them, never commit.

## 2. Rules & tooling
- David prefers testing in the app over the web preview: on a finished change, offer `build` rather than a preview.
- Single file `www/index.html`; hook copies to `docs/app/index.html` and rebuilds `docs/demo.html`. Don't read those copies.
- Fonts: Literata `--serif`, Cormorant `--fd`, `--disp` headlines. Theme vars `--bg --pn --ink --mut --ln --a1 --a2 --logo`. Photo cards white text on dark overlay.
- `#grid.list .card…` rules are strong; add `#grid.list` selectors, don't fight them. CSS-only fixes preferred; `fitPage1`/`fitHero`/`layout` are delicate.
- Preview: commit → push → `scripts/publish-preview.sh <branch>`. Apply briefs in THIS repo/branch.
- Release: on `build`: merge to `main`, label + `whats-new.txt` + workflow `APP_LABEL` in step.
- Shell edits (sed/python) to `www/index.html` BYPASS the copy hook: always `cp www/index.html docs/app/index.html && node scripts/build-demo.js` after them.
- Mistakes to avoid: version bump by sed line number (line moves; use the pattern and check), `pkill -f`; backgrounded `git stash`; test server dies between commands; port 8765 collisions; no `cypress-gemini-audit/`.

## 3. Dead ends (don't repeat)
- **'Flip through pages' magazine view (`mgp`)**: removed 2026-10-22 (commit 5256ada). Don't rebuild without brief.
- Dead ends with full notes in the archive (grep "Dead ends moved"): the perf set (fixOrph in rAF, sticky `nv`, `cutOf` cache key, cheapening `endTurn`, read-ahead timers, preloading Inter, close-from-Daily), forced hero card in list view, feed photos under 1600px, nested `<form>` in Add, ABC News feed, L6 timeline. Cards/Columns "gone" = Compact size/list view.

## Sites that refuse cloud machines (the weekly check skips them)
SamMobile, New Scientist, VentureBeat, Newsweek, Axios Markets, Phys.org, History Today, Food52, DPReview, The Walrus, Politico Europe.
