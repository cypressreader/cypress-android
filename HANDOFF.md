# HANDOFF: CyPress Reader ONLY
**This file is for one app: CyPress Reader, the news reader.** Repo `cypressreader/cypress-android`, work branch `claude/zen-brown-hnvyxt`, app file `www/index.html`, Android name `com.cypress.reader`.
**Check before you start:** `git remote get-url origin` must end in `cypress-android`, and David's message must be about CyPress. If it names **Cyren**, **Cyphonic** or the branch `claude/next`, STOP: that is his music app, in repo `cypressreader/cyphonic`, with its own CLAUDE.md and HANDOFF.md. Nothing here applies to it, and nothing about it belongs in this file.
Older notes (everything before 26 Dec 2026, evening) are in `HANDOFF-ARCHIVE.md`: search it with grep, never read it whole. "NEXT", "waiting" and "not built" in the archive are history, not instructions.

## Active state
*(the one place that says what is true now; rewrite it, do not add a diary under it)*

- **1.513 is out** (v1238, web 2026.12.27a, 27 Dec 2026, 10:08 AM PT); every build step green. David has not tried it yet. Nothing is half done.
- **27 Dec: DAVID MARKED ALL 56 PANEL CARDS "BUILD" AND APPROVED 1.514.** 1.514 = the banners and four fixes below + the More/Text sheets in the story's own column (`body.split #rd :is(.rsh,.rshbd)`, `#aapop`) + Back closes the Text sheet first (layer `aa`); guard `tests/sheet_split.js`. Then build the cards in the page's round order (round 1: Look 1, 2, 4-8, Daily 2, Reading 1, 4, 7, Hood 1's safety card, Fold 3); each round ships only on his `build`. Map from card id to finding: `evidence.json` beside the page.
- **The panel page.** His private page: https://claude.ai/artifact/CSFQT6tfQGuEZ8ETs3vzoe (slug `5c9aff19-6eb3-4522-9896-3a27a9c18b3d`). Seven experts and two skeptics, 56 cards, 6.8 of 10 (was 5.8). **Marking a card starts nothing**: read marks with `db_list` collection `decisions` (doc id = card id such as `fold-1`; choice y/c/n, note) and build only on his go. Lines and proof per card: `evidence.json` beside the page (never copy it here). Of 142 deep-review picks rechecked: 87 work, 34 half done, 21 could not be judged - so 'all picks are in' below is NOT true. Worst find, live in 1.513: on the open Fold with list beside story, the story's More sheet is cut off by the `clip-path` on `body.split .sheet`. The bench could not show the World Edition's paintings (it needs a secure address): not an app fault.
- **On the branch, waiting for `build`** (27 Dec, David asked for all three): (1) the no-photo cover story's banner is wine in Sepia Rosewood and charcoal in Newsprint, never the site's purple (`.fd-ft::before`); (2) the Fold magazine cover's dark strip is gone: soft corners behind Contents and Menu, the photo credit carries its own shade (`.we-csf::before`; `tests/we_cover_legible.js` 0 FAILs, also at 130% text); (3) "This morning" and the like: Mark read and the arrow stay on the title's line, a title too long for the column takes a second line (`h3.dsh.wsec[data-wk]`). (4) the magazine cover shown when its picture cannot load: the right-hand page starts below the Menu button, drops a cover line that does not fit, and lost a stray second rule (`.we-cvb`, `weFit`; guard in `tests/we_menu.js`). Before the build: read the self-check page and `review.md`, and add the 1.514 notes.
- **Also on the branch, waiting for `build`: the big picture banners** (27 Dec, David marked "Let the app choose: Build" on https://claude.ai/artifact/RPG1Ewy1D3eGMubUpNi8od). The whole picture stands above its words; a picture whose lowest quarter is dark and calm (average under 65 of 255, spread under 40; `ft` in `analyzePx`) melts into its own color (`.wmom.mlt`, `momFoot()`), every other one, or one that cannot be measured, sits on a slab in the theme's color (`--mob/--moi/--moa`). Both are the same size, so nothing moves. Replaces the outlined white words and the 21:9 crop. Guard: `tests/banner.js`. The other seven looks were not marked: do not build them.
- In 1.513: on a phone the Daily cover's picture reaches down to a short headline (`.dcv-wide .dcv-art` max-height 1.55, was 1.22); a short story's picture on the open Fold keeps its shape (`briefPic`: it grows only if no text or foot moves to another page, so a story that exactly fills one page keeps a low picture). Guard `tests/pic_room.js`.
- In 1.512, also not tried by David yet: the "New" label beside the site's name (`tests/new_tag.js`), search keeps the keyboard (`tests/search_keyboard.js`), grouping the same story in half the time (`group0`/`near`).
- The check-up page of 27 Dec lists `edition_live` and `we_menu` as failed: both were the tests' fault (an issue with an empty first section; a slow machine where every story's text had already arrived) and are fixed in 1.513.
- `CASE=count-vertical|count-page|tall-vertical|tall-page node tests/stats_count.js` runs one of its four parts, so they can run side by side.
- A merge that changes only tests or notes does NOT start a phone build; then `gh api -X POST repos/cypressreader/cypress-android/actions/workflows/build-apk.yml/dispatches -f ref=main`, and check that a run really started.
- A cloud session's copy is shallow: if a merge says "unrelated histories", run `git fetch --shallow-since=<a week ago> origin main <branch>` and merge again.
- Report box read 27 Dec, 10:15 AM PT: 28 reports and 12 errors, all marked fixed; nothing new from David on 1.513.
- **What is true right now, by script:** `git fetch origin self-check && git show FETCH_HEAD:NOW.md` (written every morning), or `NODE_USE_ENV_PROXY=1 node scripts/now.js`.

### Waiting for David (do not start these without him)
- Try 1.513 on the Fold: tap Search, the keyboard must stay. The cause was worked out from his video, not measured on his phone.
- Publish the share worker once (`docs/worker/share-worker.js`, Cloudflare).
- One deliberately broken build, to prove the spare page works.
- The paintings branch (about 5 Jan). A real Instapaper file to test with. The ten lines in `TESTING.md`.
- Tue 29 Dec, 9:12 AM PT: reminder about the store signing key and the Play data-safety answers. Never touch a signing key without his OK.
- `LAUNCH.md` (Google Play): not moving until the app feels relatively bug free. Do not start Parts 2 to 4 without his say-so.
- Undecided, his call: getting past sites that block apps, paywall detours, outside full-text helpers (Jina, Morss), publishers' photos, intros and quotes in the World Edition, downloading every story, real publisher pages in `tests/fixtures/messy/`.
- The Play bundle is kept on GitHub for 30 days only: download the one sent to Google before then.

### Seen, not fixed
- The NASA story repeats its headline.
- World Edition No. 33 (27 Dec) was published with no home-news stories ("Home" and "America" both 0; No. 32 had 3 and 2). The reviewed second build that morning has them again; why the first had none was not looked into. Checks must not assume section 0 has a page.
- A real one-word headline would be dropped from Google News lists (`gnBare`). Agencies Universal Images Group and Bettmann are missing from `AGENCY` in `scripts/edition/cover.js`.

### Next 3 tasks
1. Read David's answer about search and the "New" label, and the two picture fixes, on 1.513; fix what he reports first.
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
