# HANDOFF — live session memory (read first, update silently after every finished task)
Old detail (dated session logs, FIXES 16-26 notes, debugging traces) lives in `HANDOFF-ARCHIVE.md`: don't read it on boot, `grep` it only if needed.
Keep THIS file under ~8 KB: when it grows past that, move finished/dated items to the archive and keep only rules, open items and the next tasks.

Last updated: 2026-12-12 11:24 AM PT (see top of Active state). Do NOT push HANDOFF-only commits to main (every push to main starts an APK build).
- **Expert review page (10:38 AM PT, 12 Dec):** https://claude.ai/artifact/P9aFUkAHE1szUSi3a3gBGD - 25 specialists, 26 recommendations (ids x1-x26, biggest first: x1 unread stories refused, x2 one-box library storage, x3 130% text breaks Daily cover + bottom bar, x4 World Edition tiny print/taps, x5 small tap targets, x6 Undo too short for TalkBack), 8 areas signed off. David's choices: ArtifactData list collection `decisions` (doc `general` = overall notes). Waiting for David to say "review done"; then do accepted ones one at a time.
  DAVID'S PICKS (read 11:02 AM PT): ACCEPT x1-x4,x6,x9-x19,x21-x23,x25,x26. DECLINE x7 (40 eager pictures stays), x20 (moving background stays). WITH CHANGES: x5 "Do we even need a site for color?" (answered: colors are automatic, keep them; drop the picker dot from the menu, move "Change color" to the site's long-press menu); x8 "Themes color" (launch screen should follow the theme - the system splash is one fixed color set at build time, so: splash = Cypress page color, first app frame = the saved theme's color); x24 later, "when planning to go live".
  x1 DONE (11:02 AM PT): gather.js with no --candidates (the reviewer's run) first downloads the build's got.json from the newest `edition-N` run artifact (gh api) and reads here only stories it does not cover (--no-build skips). Tested: 39/39 from the build, sheet has text for all. Edition script -> rides with next build.
  x2 STEP 1 DONE (11:11 AM PT): `LIBK` (saved, hl, read, hist) stored as `folio:<key>`, rewritten only when its text changes (`LIBJ` cache); main `folio` carries `_split:1`; `libJoin()` at load takes a part when `_split` or the key is missing (survives a downgrade); restore + its Undo call `libDrop()`; folio-prev is now full S; LIBBAD copies parts to `folio-bad:<key>`. 1.2 MB library at 4x CPU: small save 47 -> 16 ms. Tests: scratch libsplit 7/7, st13 24/0, deep 280/0, native 48/0, st2 87/0. Step 2 (IndexedDB, lifts the 5 MB ceiling) not started. TESTING.md row added.
  x3 DONE (11:24 AM PT): bottom bar labels carry their droppable word in em.tw; tabFit() (called from screenMode) measures once per VW and sets #tabs.tshort when any full label wraps (note: class name tsh was taken by the page-turn shadow, made the bar full-height). Full words stay where they fit (412 at 100%); World Edition already wrapped at 100% on 360. weDot keeps aria-label 'World Edition'. Newsprint cover ears in span.dcv-ears (display:contents wide; flex-wrap in the <480 container, ears min-width 13.5em) so they stack instead of running off. deep 280/0, deep3 194/0, st2 87/0, reader_bar 23/0, cover_art 88/0, cover_fit 0. TESTING row added.
  x4 DONE (11:54 AM PT, grid still running at commit - check its result before build): 52 magazine font rules with a floor under 11px now max(11px,calc(X*var(--wfs,1))) (sweep script, rules with 'we-' in the selector); story-bar 11px labels grow with --wfs; bar tap areas 44->48 (::after); cover .we-ex gets a 48px ::after; .we-ed padding-block to 48 with equal negative margin (weMelt's words box subtracts it); cover .we-dl may wrap between pieces. we_cover_legible phone half had thrown 'proves nothing' (issue opens on a drawn cover, even at HEAD): now given a framed 1200px stand-in like the Fold half. Guards 18/18 0, deep 280/0, cover_rules 63, reader_bar.
  x4 GRID: 11/11 clean (12:42 PM PT, file unchanged during the run).
  x5 DONE (12:58 PM PT): side-menu color dot (.frc button) removed from feedRow; Color is an <input type=color id=fscol> in the long-press site sheet (#fset, after Folder; value from anyRgb(brand0(f))). Tap areas: one block after the 'R3 V6/L8' rule - centered 48px ::after on #rd .bar .ib/.bs, .wfb, .dsh .dsr, .dcov .cvwhy, .star; .wtrend padding-block 11 (margins cancel) + chip ::after -11; chv -13; qp-l -7; card .why -13; side rows min-height 48 on pointer:coarse (the whole row is the tap target). LEFT AS IS: story bar buttons sit 46px apart (48 tall); the story bar's site name is clipped to 44 by the 44px bar; 'Deep reads' tab measured 31px wide in the probe, cause not found. Probe: scratch taps.js (TOUCH=1). deep 280, deep3 194, menu, st2 87, reader_bar, side_labels, menu_clear, cover_art all 0 FAIL. Grid not needed (no magazine CSS).
  x6 DONE (1:24 PM PT): CyExtrasPlugin.deviceState returns reader (touch exploration) -> DEV.sr; toast: Undo 15 s when DEV.sr (read in try - DEV is declared later in the file), timer re-arms while focus is inside, 2 s after focus leaves; moved into a dialog -> text filled 120 ms later. Scratch toast.js all pass; deep, st2 0.
  x8 DONE (1:26 PM PT): Android 12+ splash = @color/cy_splash (native/extras/res/values/cy_splash.xml #F3ECDC, values-night #0C2619) via prepare_android.py 4b; pre-12 splash PNGs recolored the same; MainActivity (both copies) first-run colour = same by night mode, then saved 'bars' as before; capacitor.config backgroundColor #F3ECDC. native.js 48/0. Unverified until an APK.
  x9 DONE (1:30 PM PT): hcAuto() at the top of applyTheme: prefers-contrast:more first seen (S.pcSeen) -> S.theme eink + S.hc + toast; change listener re-applies; reader's off sticks until the media flips. forced-colors outline on .star/.why/.cvwhy/.wfb/active tab. Scratch hc.js passes; deep, st2 0.
  x10 DONE (1:44 PM PT): 58 non-magazine font rules under 11px raised to 11px (plain px -> 11px; max/clamp floors -> 11px). Left drawn: miniatures cvtm-*, weobj-c, mile-seal, .dwf figcaption, .rk-e, .dlib icon labels, #tdr .tdsn. Phone text size already scales px on Android. deep, deep3, st2, cover_art/fit/rules, masthead_gap, side_labels 0; selfcheck small phone 130% Newsprint 0 found.
  x11 DONE (1:51 PM PT): override before the x9 forced-colors rule: picture-less card ::after (and wire ::before) letter 30px at top 8 / right 14; .tx>.src padding-right 40px. Tile placeholders (::before letter as picture) unchanged. deep, deep3 0.
  x12 DONE (2:03 PM PT): Quiet mode switch (S.hideCount) renamed 'Hide counts' and moved to Look (markup + the settings group map + help key 'L:Hide counts'); it now also hides the Daily player count and every streak (st/ctx/peStreak/milestone sk -> 0). 'N left' -> plu(N,'story','stories'); count lines say 'new' not 'unread' (7543, 8000, 8433, 9315, 10074, 17738, 19638, side-menu fm-n); end-of-list note (8425) left 'unread' (it already says 'N new stories waiting'). tests/settings_ux.js was crashing before today (Aa moved to #aab): fixed, 38/38. deep, deep3, st2, today_since, settings_reach, stats_count 0.
  x13 DONE (2:08 PM PT): on-screen 'feed' -> 'site': Story list text size, Limited or paywalled site, Paste a website address, Site settings, Import or export sites, Test suggested sites, 'Found that site’s stories:', Bing reasons ('own list of stories is out of date', 'blocks reader apps'), 'Couldn’t add that site. Try a different address.'; homepage 'finds its stories'. privacy.html keeps 'feed' (technical, must stay exact). Tests feed_text_row/text_size updated; deep, st2, settings_reach 0.
  x14/x21/x22 DONE (2:17 PM PT): error messages end with the next step (snag, backup, picture, cover, send+elog, updates); one voice for contractions and verbs (Sleep timer stopped, Remove limited sites, Tick at least one site); 13 long toasts and 6 tips cut to one short line. deep/deep3/st2/settings_ux/menu clean.

x15 DONE (2:18 PM PT): clear.js --write keeps each outlet's running photo tally in .github/edition/photo-tally.json ([looked, cleared], halved past 40; --tally for fixtures). pick.js `likelier`: on the same desk, a version from an outlet whose photos clear 25 points more often (4+ looks each, and it has a picture) leads instead. The file starts empty, so nothing changes until a clearing session commits it. ALSO FIXED: pick.js never required `path`, so the slow desks' `seen` list (no essay printed twice) silently read as empty every run.

x26 DONE (2:21 PM PT): web update check. sw.js `pull()` keeps the saved page's version at `__ver`; the page's `checkUpdate()` posts {type:'check'} and the worker answers {type:'ver',v} after a conditional (304) refresh; `update-ready` now carries v too. The page never reads/downloads the 3 MB app; Refresh = reload (the new copy is already saved). No worker (first visit) = no check, the page is fresh anyway. deep3 197/0 (test server now serves sw.js; two new checks).

x25 DONE (2:22 PM PT): native/cy_locales.xml (en-US) copied to res/xml by prepare_android (core, both manifests carry android:localeConfig); channel names now in native/extras/res/values/cy_notify_strings.xml (CyExtras.ensureChannels uses c.getString). Compile proved by the device test run started at the same time.

x19 DONE (2:24 PM PT): `backSync()` (www, beside LAYER) sends CyNative.backState({open}) when LAYER goes empty/non-empty (pushLayer, dropLayer, popstate, start-up). MainActivity.pageBack (both copies) enables the back hook only while something is open, so on the first screen Android handles Back with its own predictive home preview. Capacitor 7 registers no back callback of its own (checked its source). tests/native.js section H (51/0). Compile: next device test run.

x18 DONE (2:26 PM PT): Fold two-page story footer = page number at each outer corner only (data-foliol / data-folio), inset to the columns' edge via --rhp (.cols offsetLeft); the shortened-headline code went with it. folio_dial, st7b clean.

x23 DONE (2:31 PM PT): welcome examples in a phone outline (.ob0 .obex: 1.5px border, 30px radius, speaker slot ::before, rotate(-1.6deg)); "Examples" caption moved above it. Looked at 412 and 360. deep/st2/dek clean.

x17 DONE (2:36 PM PT): tools/perf/limits.json now has `phone` and `fold` ceilings = measured + 25% (phone: slowest of the last 6 runner builds, e.g. first card 3356 -> 4200, was 4800; open 759 -> 950, was 1400). limit.js times both screens; the build's speed step is ENFORCED now (continue-on-error removed). Fold is `report_only` (prints SLOW) because runners never timed it: its numbers are the phone's x 1.5 (first card) / x 1.6 (story open). TODO after 2-3 builds: read the Fold lines in the speed job, `node tools/perf/limit.js --set`, paste, drop report_only.

x16 DONE (emulator PASSED 3:25 PM PT: run 49036164630, first try hit Maven Central 429, re-run green; Android 16, Capacitor 8 build installs and runs first-run/feed/curl/theme-speed with no crashes; x19 + x25 compile. The emulator's WebView is 133, so Capacitor used its pad-the-page fallback: the shots prove the build, NOT the >=140 edge-to-edge look, which needs David's phone; 2:45 PM PT), pending the emulator run: Capacitor 7 -> 8.7.1 (package.json/lock; 9 was skipped on purpose: AGP 9 / Gradle 9 / R8-on / minSdk 26 is a separate job). capacitor.config: adjustMarginsForEdgeToEdge removed (gone in 8), plugins.SystemBars insetsHandling 'css' + initialViewportFitValueHint 'cover'. Both MainActivity copies: own insets padding listener removed (it CONSUMED the insets and would double-pad), EdgeToEdge.enable(this) after super.onCreate; Capacitor's SystemBars now pads for WebView <140 and passes env() through for >=140, and handles the keyboard. prepare_android: suppressUnsupportedCompileSdk no longer written. Page (end of the main <style>): .top / aside .logo / #sheet / #ob take env(safe-area-inset-top) as extra top room; body.narrow::after = page-colored strip behind the status bar (phones only); body.wefull magazine sits over it (cover to the top). env() is 0 in a browser, so tests/grid see no change. Checked with CDP Emulation.setSafeAreaInsetsOverride (top 36, bottom 24) at 412 and 884: all tops clear. deep/st2/native clean.

- **12 Dec 6:20 PM PT (pre-build looks started):** main (World Edition No. 19) merged into the branch, No. 19 files taken from main. Second look (review.md of eeaa3eb): one item, the site page count says "new" while a hidden-line check still matches "N unread." - FALSE ALARM (that line repeats the count, so hiding it is right). Self-check run 49055470004 started on 2f34bef; read `git fetch origin self-check`, README.md when done, then tell David. Main's nightly (1.494) items already known: drop cap gap "O fficials", site name clipped on Fold story bar, Fold All Stories square crop.
- **12 Dec 6:35 PM PT: David said BUILD 1.495.** f3961ab = 1.495 / 2026.12.12g (whats-new, TESTING "1.495 (expert review x1-x26)"). Self-check of 2f34bef: nothing from this branch (drop cap gap + spacing were already in main's 1.494 nightly). review.md of f3961ab: two items, both false alarms (libJoin trusts an unsplit folio on purpose; backState: web + native ship in one APK). deep 280/0, st2 87/0. WAITING on GitHub Layout check 49055869741 + Tests 49055869763, then merge to main (fast-forward; main is merged into the branch).
- **1.495 MERGED to main 6:50 PM PT, APK BUILT 7:09 PM PT (release v1128, run 49058390445, every gate green on the first try).** Next: then his phone checks (TESTING "1.495"). Lesson: a HANDOFF-only push to the branch CANCELS a running Layout check (concurrency group) - wait until checks finish.
**NEXT 3 TASKS (12 Dec 7:15 PM PT, after 1.495 built):** (1) David's phone checks of 1.495 (TESTING "1.495 (expert review x1-x26)": edge to edge, Back preview, launch color, 130% bar, site Color, TalkBack Undo) - fix what he reports. (2) Self-check "looks wrong" carried from 1.494: drop-cap gap "O fficials" + uneven word spacing in narrow justified summaries; Fold story-bar site name clipped; Fold All Stories square crop; watermark letter behind long headline on picture-less card. Ask David before fixing. (3) After 2-3 builds: read the Fold lines of the speed job, `node tools/perf/limit.js --set`, paste into limits.json, drop report_only. LATER (David's call): x2 step 2 (library to IndexedDB); x24 when going live; edition-script changes now on main - watch the next edition build's picks (Home takes US events led by foreign outlets; no agency photos on the sheet).
- **13 Dec 1:41 AM PT: David said 'Fix them all' (the self-check leftovers). On branch, NOT built.** (a) Drop-cap gap 'O fficials': `dcTuck()` (beside prepDrop, called at the top of every layout()) sets the cap's margin-right from the letter's real ink edge (canvas measureText): round O/C/G/Q/D sit .12em of body text from the words, others .3em - was 4-8px of air depending on the font. (b) Watermark letter behind long headline: already fixed by x11 in 1.495 (letter is small, top right) - confirmed in a local self-check. (c) Fold story-bar 'Harb…': the empty time-left label (#pc, page 1) kept 56px -> `#rd .bar #pc:empty{min-width:0}` (site name 92 -> 148px). (d) Fold All Stories square cover picture: the min-aspect-ratio:3/4 rule fixed the height (305px in a 315px column) -> aspect 3/2 with the same max-height. (e) 'storie s' uneven letters: NOT in the app - the GitHub machine snaps letters to whole pixels (also made labels bolder and wider); local run of the same situation is clean. scripts/selfcheck/run.js now launches Chromium with --font-render-hinting=none. Tests: drop_cap, reader_text, flagship 39, reader_bar, deep 280, st2 87 all 0 FAIL. Grid running (1:41 AM, /tmp/claude-0/s/708610264433/scratchpad/grid.log). NEXT: grid result, then offer David a build (1.496).
- **13 Dec 3:08 AM PT: 1.496 (2026.12.13a) MERGED to main** (David: 'Build when the grid passes'). Grid 11/11, review.md clean x2, self-check of b634e36 read (drop cap now a 'small detail'; Fold Newsprint Daily cover circle 'looks wrong' - already in 1.494's nightly, LATER). Also in 1.496: usage counts sent once after each update (useSend, S.ustV, why:update, counts of the old version) + nf (unreachable sites) apart from e; jkPre 'newsletter-plug' + JK.TXT 'NEW: ... newsletter', 'Search N Comments'; privacy.html updated.
- **INSIGHTS / REPORTS (13 Dec, David: 'make sure everything that gets fixed gets marked as fixed'):** worker cypress-share redeployed via Cloudflare API content-only PUT (bindings kept): cleanStats keeps nf/why, ?sum=1 adds nfRate/devs. Marked fixed: 3 Google News 'didn't load', Nature, test email. Marked working: TechRadar 1794947279366, Slashdot 1794933447635 -> MARK FIXED when the 1.496 APK is built. Open: 2 MarketWatch (paywall, can't re-read from cloud), 10 Nov 'page title weird'. Scheduled tasks: daily check trig_01KNpzQ3Cuz1KeDcZ2rZv1YW rewritten (odd stories folded in, step H keeps statuses true, per-device release check); odd-stories task trig_01RwcMtYzgMQGfJvnj6Ky8U5 DISABLED. CLAUDE.md §5 has the 'check reports' rule.
- **1.496 APK BUILT 3:27 AM PT (release v1132, first try).** TechRadar + Slashdot reports marked fixed. Box: 19 fixed, 3 open (2 MarketWatch, 10 Nov page title).
**NEXT 3 TASKS (13 Dec 3:27 AM PT):** (1) Watch the 7:04 AM daily check's first run with the new prompt (step H marks, one notification). (2) David's phone checks of 1.495 + 1.496 (TESTING.md). (3) LATER: Fold Newsprint Daily cover circle behind the date line; after 2-3 builds, Fold speed limits (limit.js --set).
**13 Dec 1.497 (branch e6ff1341, NOT on main):** David on the Fold: buttons under the phone's bars since edge-to-edge (x16; the emulator's WebView 133 never applied insets). Fix in the edge-to-edge block at the end of the main style: `body>aside{padding-bottom:env(safe-area-inset-bottom)}`, `body.sideshow #sidehdr` top inset; World Edition cover-style overrides `.we-cs1 .we-ex`, `.we-cs1 .we-top`, `.we-csp .we-csf figcaption` now add env(safe-area-inset-top). Probe: scratch `safe.js` (CDP `Emulation.setSafeAreaInsetsOverride`, V=W,H,T,B) - 884x1104, 832x750, 412x915 clear (only scroll-list items remain). Version/whats-new/TESTING done. Grid started ~10:20 AM PT; build only when David says, after grid passes.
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

## 4. Active state

- **12 Dec 2026, 10:23 AM Pacific - offline check contrast on painted picture-less cards FIXED on branch (not built).** `#grid .card.noimg:not(.nr) .rdy` and
  mag-view `.nr-row/.nr-late` noimg: color-mix(#2f8a55 25%, currentColor) + drop-shadow; was 2.3-2.9:1, now 5.0-6.4:1 in every theme (measured with a
  selfcheck PROBE). Daily paper cards unchanged (same green). ready_mark 0, st2 87/0, deep 280/0. TESTING row 'Unreleased ... offline check'.

- **12 Dec 2026, 10:07 AM Pacific - DAVID SAID 'Do all your recommendations' for the three edition-rule questions. DONE on branch claude/dreamy-pascal-k1dygt (not main).**
  (a) photos.js drops news-agency pictures (cover.js `agency`) BEFORE measuring, so they never reach the contact sheet and the story asks
  sibling outlets instead; clear.js refuses an agency picture too (old photos.json). (b) pick.js: `ourLead` - Home and America (`us:1`)
  take a group led by a foreign outlet when an American co-outlet told it, printing that outlet's copy; US World (`abroad:1`) refuses a
  headline set in a US city/state (`USPLACE`; no Georgia/Washington/Charlotte/Austin/Orlando); USA regex gained Milwaukee + 23 cities.
  STYLEBOOK 2.3 World row says so. Not run end to end (needs the full feed read) - first real proof is the next edition build.
  (c) edit.js `prune()`: after verdicts (and --drop-section) brief + desk3 entries for unprinted stories come off; a briefing under 4
  lines is deleted (brief.js's floor) and the log says to rerun brief.js --write. Selfcheck +2 cases, all pass.
  Live No. 18 cleaned on branch: desk3 6 dead picks removed; briefing rewritten (6 lines via brief.js --reply, gate passed) - David:
  'Let tonight's issue replace it' - so the No. 18 file fix stays on the branch only; the script changes go to main with the next build.
  **NEXT 3 TASKS:** (1) Edition-script changes ride with David's next `build` (his call, 12 Dec: wait). Until then edition runs use the OLD rules (workflow runs from main), so tonight's issue may still misplace a US story / offer agency photos - review it with that in mind. (2) Watch the next edition build's picks: Home should take
  US events led by foreign feeds; no agency photos on the sheet. (3) His phone checks of 1.489-1.494 (TESTING.md); green check contrast.

- **12 Dec 2026, 4:32 AM Pacific - WORLD EDITION No. 18 (second run, build 2026-12-12T11:39:11Z) REVIEWED AND PUBLISHED on main (09de1b2d).**
  Read 87, kept 44 (29 x 2.1 mostly 'no text', 12 x 2.3, 2 x 2.2); US 30 / Intl 30. 10 desk's lines dropped (each said more than the
  opening). Voice: 8 say + 6 read. Photos 15 of 76 cleared; drawings 23 of 30 kept. Cover: AfD feature (US), Gen Z protests (Intl, framed).
  Page check round 1 failed only on the Serbia blast photo: credit 'Gavrilo Andric/Reuters' -> app's agency rule refuses it; removed the
  photo, both checks then 0. Faults: .github/edition/faults/2026-12-12-18b.md.
  OPEN for David (edition rules, his call): (a) clear.js/photos.js should flag an agency credit on the contact sheet, the eye can't see
  that rule; (b) the build put the Milwaukee mosque shooting (38 outlets) on US *World*, so it was refused and the US edition lacks it -
  pick.js/compose page assignment for US events from foreign outlets (Dawn); (c) the issue's `brief` and `desk3` fields still list
  refused stories - edit.js does not prune them.
  **NEXT 3 TASKS:** (1) Ask David about (a)-(c) above before changing any edition script. (2) His phone checks of 1.489/1.490 (TESTING.md).
  (3) Green check low contrast on dark-green cards (self-check 11 Dec).

- **11 Dec 2026, 12:03 PM Pacific - DESIGN REVIEW: ALL 17 ITEMS BUILT on claude/handoff-continuation-w7ukjv (not on main). 1.486 APK built green
  (re-run of 48855264859 passed 11:45 AM PT).** Commits: 2a00b24f (r1 green check only on downloaded, r2 headline row), 3428f600 (r3
  site-name style, square dots), 47d59df3 (r4 Daily cover: no 'The Daily' motto, no season dots), 77eded86 (r5: body.narrow hides
  #side-list>.nav - phone bar has them, Fold keeps them; My Sites open once via S.mfo=2), c54f6bb8 (r13 WE Aa opens #aapop with class
  aawe - .aanw rows hidden, A-/A+ step WEFS via weFs(); r6 names: 'World Edition', cover 'Friday evening, December 11', digest->catch-up
  in Settings, WE 'Keep this story'->Save, story back '‹ Back' (it returns to the page you came from, so not 'Contents'), Settings
  card 'Cypress theme · 15 sites'; r12 Sections first chip via <!--sec--> in allSeg, tabs in span.bmtl display:contents, date+unread
  one line; r10 tiles name 3 sites, 'More sets ›' (OB.more _p) shows packs 4-10; cover story-box line-height 1.3 - cover_rules type
  cover was failing before today too), f4fbe9cf (r14 story menu: only Save on top, one column, round 48px tags), 1c614d36 (r16 a.wssd
  drops .we-ss when it equals paragraph 1; r17 WE drop cap Literata 600, var(--logo) by day; r9 kicker hides site (span.ksn hidden,
  kSep, .k0), folio '1 of 6'; r7 WE cover: .we-ex static, centered, dots, .we-ed field-sizing, no .we-mid; r15 contents count = WE.cur
  everywhere (weSay), Listen links get a .we-lsm line; r8 search: headline matches first, no 2nd count; r11 Card size Compact/Medium/
  Large (CD_HINT), Page layout 3 choices). Tests updated: deep.js (phone menu rows), menu.js (quick = save), deep3.js (compact).
  Passed: deep 280/0, menu 36/0, cover_rules 0, masthead_gap, st3/st7b/st9, today_since, triage, side_labels, flagship 39, reader_bar,
  reader_asides, folio_dial, story_pos, we_* (7). Grid + deep2/deep3 running at 12:03 PM.
  CHECKS DONE 1:35 PM PT: grid 11/11 clean (after 37f8095d: the WE cover's .we-mid band must stay - it places the drawn issue number
  on photo-less covers; hiding it put cover lines over it), deep2 122/0, deep3 194/0. Two looks done: second look 'nothing that looks
  like a mistake'; Self-check (re-run after the Microsoft 403) - fixed the one of ours (Fold Daily page said 'Evening Edition':
  edLine(), 2e94362b); the rest were in main's nightly too. Release-notes draft is on ai-results notes.md (good; use it).
  BUILT: 1.487 (web 2026.12.11b) merged to main 569f9fc4 at 1:59 PM PT (David said 'build'); TESTING.md '1.487 (design review)'.
  1.487 APK BUILT GREEN 2:30 PM PT (run 48884619171, after re-running a Microsoft 403 gate). David asked: whole magazine to Kindle?
  Answer: not in one tap (Save each, then Saved > pick > Send to Kindle); offered a "Send this edition to Kindle" button on WE contents.
  BUILT (branch, 85f92d57): WE contents "Send this edition to Kindle" (data-wekd: exKindle(WE.cur with acHas, "World Edition, US, No. 17")).
  Tested: 4 ready stories -> 573 KB EPUB, subject "CyPress: World Edition, US, No. 17". Full grid running 2:45 PM PT.
  David: it must WAIT for the whole edition. 7fd13dcb: WE.kdw wait (weKdTick every 3 s, weKdLbl "N of M ready", tap again cancels,
  offline/data saver toast and no wait, stalled 2 min after pass ends -> sends ready + says how many missing). Tested 4/43 -> waited, sent 718 KB when all in.
  David: 'make sure the cover will look good on a black and white Kindle screen'. exCover: B&W masthead 132px with stroke, label = edition
  name (epubMake 4th arg ed; edition keeps magazine order, no Cover/Features regroup), headlines 96/52px stroked on B&W, thin rules
  between, block centered when no photo; photo contrast 1.3 + framed. export_colophon/pdf_export_native/triage 0 FAIL.
  David said YES to build 1.488. b0fdd409 on branch: version 1.488 / 2026.12.11c, whats-new, TESTING rows, selfcheck triggered.
  Merge to main ONLY after: local grid (/tmp/grid.log) clean + review.md (ai-results) + self-check README read.
  David photos (phone+Fold): thin narrow list headlines hard to read, Fold too small -> 7a11f552: Cypress .cu/.nr-row/.dq-c h3 = var(--serif) 600
  clamp(17.5..22); >=700px 20-24px + 16px summaries. Could NOT find the bold SANS headline in his photo 1 (his card 1) - ask if it matters.
  David video: card video now plays on picture tap; docked card video returns into its card on scroll back (short_dock.js guard, fails on old).
  1.488 whats-new + TESTING rows added for both. Remaining before merge: tests in /tmp/tests.out, grid, fresh second look.
  David: photo 1 was All Stories, Cypress: his headline font is Sans (Modern preset) - only nr-late used var(--serif). b27ef0ce: .mid too,
  sizes x var(--csz) (deep3 large>medium). Grid 11/11 clean, deep/deep2/deep3/st3/flagship/cover_rules/masthead_gap/today_since 0 FAIL.
  Second look: weKdTick could restart wePreload every 3 s -> w.rt throttle 15 s (f69d881d). 1.488 MERGED to main 3:31 PM PT (f69d881d).
  1.488 APK built 3:56 PM PT (release v1082; first try failed on Maven 429, rerun green).
  12 Dec: David: Kindle cover 'no life' -> exCover rewritten: nameplate band / picture band (T=430..B=H-400, full width) / cover-story headline band.
  Picture = WE cover img (exKindle reads first '.we-cv' img + data-wepl), else lead story img, else the cypress mark large as art.
  Contents 'smaller, easier to read': nav entries = headline + <small>site · N min</small>, no numbers, edition grouped by wsec runs.
  On branch, NOT in a build yet (next = 1.489: whats-new + TESTING rows on bump). export_colophon/pdf_export_native/triage 0 FAIL.
  1.489 (2026.12.12a) MERGED to main 4:52 PM PT (5a0e50c4), APK building (run 48908904759). Second look: po 'collision' = false alarm (ncx order 1..13).
  Self-check 1.489 'looks wrong' (not from 1.489): Fold Rosewood 115% Daily nr-lead headline clamped 'o...' with a sliced line under it;
  'Next up' header box flat; All Stories card butts 'In brief' box (B&W night); open-story photo dotted (Newsprint night Fold); purple site banner on Cypress night.
  1.489 APK built 5:11 PM PT (release v1085). David said yes to the 5 self-check fixes -> c014fc9d on branch (lead h3 clamp 6 lh 1.12;
  #grid.paper headings no flat bg; .card+.fd-brief/.fd-decks margin 18px; pressd photos no halftone mask; Cypress .fd-ft banner 22% site color).
  Re-shot with selfcheck ONLY=2,3,4,6,7 DAY=20799: all five fixed. deep/deep2/deep3/st3/flagship/cover_rules/masthead_gap/today_since/menu/short_dock 0 FAIL. NOT built: next = 1.490 (run grid before).
  David said BUILD 1.490: 9eeef990 on branch (2026.12.12b, whats-new, TESTING, selfcheck triggered). Local grid running (/tmp/grid2.log).
  Grid 11/11 clean, review: nothing, self-check: only the drop cap (normal). 1.490 MERGED 6:30 PM PT (972cfc84), APK run 48919582845.
  **NEXT 3 TASKS:** (1) Grid on c014fc9d before 1.490. (2) David installs 1.489. (3) 1.490 when he says build (whats-new for the 5 fixes). (2) David's phone checks 1.487/1.488 (TESTING.md).
  (3) Green check low contrast on dark-green cards (self-check 11 Dec); Issue No. 18 captions.
  OLD: **NEXT 3 TASKS:** (1) Grid result; then ask David: build 1.488 with it? (whats-new line + TESTING row on build). (2) His phone checks of 1.486/1.487. (3) Issue No. 18 captions/sentence case.

- **11 Dec 2026, 10:50 AM Pacific - 1.486 phone build BLOCKED by one gate, fix on branch; DESIGN REVIEW artifact out for David.**
  Build 48848016285 (main c734c1e): every layout gate + speed green; `gate (guards)` failed on tests/we_open_fail.js 'connection back'
  - the test let the REAL publisher answer, and No. 17's cover story is NPR, which refuses the robot. Fixed the test (dc56d5a, fake
  story when __bad===0; 8/8 ok). The APK was skipped: it needs dc56d5a on main (asked David; a push to main starts a new build).
  David asked for a multi-role design review: artifact https://claude.ai/artifact/NjdavKozrYHztHfba63Qoo - 12 recommendations with
  before/after phone shots, Accept / Accept with changes / Decline + notes saved to its db collection `decisions` (doc ids r1..r12,
  `general`; read with ArtifactData list). Ids: r2 headline outranks summary; r1 offline mark (.rdy) looks like a button; r3 one
  site-name style + drop letter circles; r5 side menu = your sites (drop Daily/WE/All rows, My Sites open); r6 one name per place
  (World Edition, Daily, 'digest' -> Catch-up?, Settings card); r4 Daily cover drop 'THE DAILY' + dots; r12 All Stories: Sections
  into chip row, date+count one line; r10 onboarding tiles name 3 sites + '7 more sets'; r9 story: site once, foot '1 of 6';
  r7 WE cover masthead centered, Contents own line, dots not dashes; r8 search count once; r11 Compact under Card size.
  Added 11 Dec (David: 'check sub menus ... inside a story or magazine'), now 17: r13 magazine 'Aa' only cycles text size (toast)
  - should open the same sheet as a normal story; r14 story '...' menu: drop Listen/Text (already in bar), one column, round tags;
  r16 WE story summary = first paragraph word for word -> hide summary; r15 WE contents '33 stories' top vs '43 stories' foot;
  r17 WE drop cap brown display face vs green Literata elsewhere. r6 table also: Save vs 'Keep this story'; Contents/Close/Edition.
  DAVID'S ANSWERS (read 11:10 AM PT): ACCEPT r2 r3 r4 r6 r7 r8 r9 r11 r12 r13 r14 r15 r16 r17. WITH CHANGES: r1 - keep a mark
  (only DOWNLOADED stories get .rdy via markReady/acGet; the test sites had all downloaded) but as a small plain green check, no
  filled circle (mock shown: scratch r1b css); r5 - on Fold/tablet there is NO bottom bar, so keep Daily/World Edition/All Stories
  rows in the menu there; drop them only where the bottom bar shows; My Sites open by default everywhere; r10 - the extra-sets
  link short: 'More sets ›', not a sentence. Pushed test fix to main 0ad5550 at 11:08 AM PT (1.486 rebuild).
  Capture harness (scratch, not committed): selfcheck run.js copy with CSS=/JS= injection per shot.
  **NEXT 3 TASKS:** (1) Watch the 1.486 rebuild from 0ad5550. (2) Implement the review (answers above) on this branch,
  one commit per item; layout changes go through the grid.
  (3) Tomorrow's issue No. 18: check captions (draw.js CAP) and sentence case (compose.js sentenceCase).

- **11 Dec 2026, 10:30 AM Pacific - 1.486 (web 2026.12.11a) MERGED to main c734c1e: the whole 22-point type review (entry below).**
  Phone build started at merge (Build CyPress APK + Tests running). **NEXT 3 TASKS:** (1) Confirm the 1.486 phone build and its
  gates went green; if a gate fails, fix on this branch. (2) David's phone checks: TESTING.md '1.486 (type review)' - act on what he
  reports. (3) Read tomorrow's issue (No. 18), the first built with the new caption rule (draw.js CAP) and sentence case
  (compose.js sentenceCase): captions one short line of meaning, names kept capitalized; fix the rule if it slips.

- **11 Dec 2026 - DAVID: 'Do all of them' = the 22-point TYPE & LAYOUT REVIEW (artifact https://claude.ai/artifact/Qx6yynHg2RPpZUHyA24Ezr; numbers as on that page). DONE and built as 1.486.** His specific calls: (1) Daily 'quote' block (`.dpq`) -> the summary as ORDINARY text, not a pull quote. (3) magazine painting captions: shorten to the MEANING of the picture, not a description of what it shows - change the build's caption writer AND rewrite the live issue's captions. (8) drop cap: pick the style that reads best, one style everywhere. (9) Black & White keeps Libre Baskerville at 16px. (18) a dot only SEPARATES two things ('26 min ago · 2-min read'); never a dot at the start or end of a line or of anything. Every other point = my suggestion as written on the page: 2 strip a headline repeated at the start of a summary; 4 sentence-case rule in STYLEBOOK + applied at build; 5 one cover credit spot along the picture edge; 6 story top bar '‹ Edition', dividers, Explain in a fixed place; 7 outlet names in small spaced caps, not the typewriter font; 10 condensed headline face only large, regular serif below ~20px; 11 '1 min ago'; 12 capitals only for site/section names; 13 Contents row shows whole headline; 14 story summary upright not italic; 15 'Turn for more' on the right page only of a Fold spread; 16 balance Fold spread columns; 17 Daily cover '345' smaller/clear of text; 19 masthead edition/date gap; 20 balanced headline breaks in the Daily; 21 12px minimum text; 22 story line spacing ~1.55 on phones. Locked looks (Daily, Halcyon) may change for these points - David approved.
  ALL 22 DONE on the branch (11 Dec). Magazine side (commit d469063 + 'Aa' fix): story bar '< Edition' with dividers, Explain last
  (hidden placeholder keeps the slot); Contents rests on a whole row + 'More stories' button (weTocMore); 'Turn for more' right page
  only; last spread levelled (block moves + weCut, after the odd-page pad); cover credit runs up the photo's right edge; captions =
  meaning only, <=10 words (draw.js CAP; live issue's 23 rewritten by hand; weAc prints an old 'X: Y' caption's Y); sentence case at
  build (compose.js sentenceCase keeps words the article capitalizes mid-sentence / NASA / digits; STYLEBOOK 4b), live issue's 6
  Title Case heads fixed by hand (also br + desk3 copies). Layout check phone+fold PASS 0. world-edition.json change rides with the build.
  Two looks done (11 Dec ~3 AM PT): second-look review's 3 flags all false alarms (q null-checked above; braces balance; ago() has
  no 'ago'). Check-up on this branch: fixed what was ours (px dot rows + color square back, phone card headline gap, Newsprint
  cover stat boxes + wrapped edition line, commit c9da5fd). Not ours: Fold paged story page ends 2 lines in (same before), High
  Contrast read cards dim (same before); balanced Daily headlines leave a ragged right (that IS point 20 - ask David if it bothers).
  Also fixed two tests failing before today: we_cover_hold (held cover re-searched other stories, cvHeld) and we_own_copy (test
  forgot only from memory + let real fetches in; app: noReader sees the open issue, ACDROP, longer own copy replaces a preview).
  Grid (11 Dec ~5 AM PT): 10/11 clean; long-xlarge-night caught the vertical cover credit over a cover line at 320 wide -> credit
  now right-aligned along the picture's top edge under the date line; row re-run clean, cover/phone check clean, we_cover_legible ok.
  App tests (deep3, menu_clear, story_pos, flagship, patterns, daily_real, today_since, shape_burst) 0 FAILs; all we_/fold/cover tests ok.
  BUILT 1.486 (web 2026.12.11a), merged to main 10:30 AM PT 11 Dec (c734c1e). Merged Edition No. 17 first and hand-applied the
  new caption + sentence-case rules to its 16 captions / 9 headlines (No. 16's rewrite was superseded). Layout check on No. 17 clean.
  Tomorrow's issue is the first built with the new draw.js CAP + compose.js sentenceCase: read its captions/headlines.

- **11 Dec 2026, 1:20 AM Pacific - TASK 2 DONE ON BRANCH (not built; main = 1.485): the three open check-up 'looks wrong' items fixed, each reproduced and re-photographed with `DAY=20798 ONLY=n node scripts/selfcheck/run.js`.** (a) 4f7bc5a Search/All Stories on wide screens: a picture-less color card no longer draws the pale letter box (the min-width:700px `::before` block) inside it - one `::before{content:none}` rule on the color-card selector group. (b) 8a80929 Fold split view: while the section name shows under the title (`.top.sec`), the title is one 16px line, not two lines + section line crowding the bar. (c) 690a248 Daily pull quote (`.dpq p`, `.dpq-t`) sized by `cqi` not `vw`: Fold 46 -> 32px, phone 36px both before and after. Tests deep3 menu_clear story_pos flagship patterns daily_real today_since layout (216 screens, bad 0): 0 FAILs.
  **NEXT 3 TASKS:** (1) David's phone checks: TESTING.md 'CURRENT PHONE CHECKLIST for 1.484' - act on what he reports. (2) Offer `build` for these three fixes (two looks first: ai-results review.md + self-check). Smaller check-up items still open: stray dot starting a wrapped card footer line ('· +13 more sites'), masthead 'EDITION' running into the date on the Fold. (3) Open questions for David in the CARRIED FORWARD block (grouped card in All Stories, 'Copy the list of lines removed', the 'N new' pill).

- **11 Dec 2026, 12:45 AM Pacific - HANDOFF (David: 'Let's handoff'). main = 1.485 (b157d90, phone build 48742358037 GREEN). Dynamic stutter SOLVED and confirmed on David's phone. Branch `claude/handoff-continuation-w7ukjv` = main + handoff notes.**
  **NEXT 3 TASKS:** (1) David's phone checks: TESTING.md 'CURRENT PHONE CHECKLIST for 1.484' (37 checks, the short list) - act on what he reports. (2) Check-up findings still open (none new from 1.485): Search's grey 'H' placeholder box on a dark card; the left column's 'All Stories / Last hour' title wrapping and crowding the header on the Fold; the Daily's big italic summary out of scale on the Fold at 115%. Reproduce with `DAY=<n> ONLY=<n> PROBE=... node scripts/selfcheck/run.js`. (3) Open questions for David in the CARRIED FORWARD block at the end of this file (grouped card in All Stories, 'Copy the list of lines removed' control, the 'N new' pill).

- **11 Dec 2026, 12:10 AM Pacific - DAVID 'Yes' (build). 1.485 (web 2026.12.10b) MERGED to main b157d90 - PHONE BUILD 48742358037 GREEN 12:29 AM PT (every gate + build). On phones via update.** (branch Tests + Layout check + Self-check green; self-check: 0 broken, its 3 'looks wrong' all seen on earlier nights, none Dynamic). DAVID ON 1.485: "Dynamic is working great" - the stutter is SOLVED (TESTING.md ticked). NEXT: the 1.484 phone checklist.

- **11 Dec 2026, 11:20 PM Pacific - DYNAMIC STUTTER FIXED ON THE BRANCH (not built; main = 1.484).** Emulator run 15 (48731761388) splits slow frames: WHILE SCROLLING Dynamic 37, Cypress 49, no-fades 44 = parity. While STILL Dynamic 166 vs 35: the page-tint crossfade at rest, which the emulator draws in software (a phone's GPU should not care) - not chased further; David to judge on the phone (TESTING.md 'Dynamic stutter fix'). What changed in the app: (1) `dynBars` writes `--dynb` on the bars + an old-color `.dynfo` layer fades out by opacity (no background-color repaint per frame; 3 CSS transition rules changed); (2) a fade still running when a scroll event comes is finished at once (`dynSet.fe`, `dynSet.hn` counts it) and `.dynfo` removed; (3) `dynIdle` waits 0.9 s of stillness (was 0.2). Learned: adb swipes on the emulator come ~4 s apart, so 'scroll window' counts mixed in the still fades - always read `movingHitches`/`stillHitches`. Review: one worry (layer inside the bars) checked - bars are stacking contexts, layer is absolute, no code counts their children. Gradle cache added to device-test.yml.
  **NEXT 3 TASKS:** (1) David: 'build' -> 1.485 with the Dynamic fix + site-color banner + All Stories date spacing (run the two looks first: self-check started 11:20 PM PT). (2) David's phone checks: TESTING.md 'CURRENT PHONE CHECKLIST for 1.484' + 'Dynamic stutter fix'. (3) If Dynamic's color drift itself looks choppy on his phone: make the at-rest fade cheaper (one layer fading over a solid one, or a shorter fade).

- **11 Dec 2026, 9:20 PM Pacific - DYNAMIC STUTTER: FIXES ON BRANCH (not built), still chasing the rest.** Emulator over-50 ms scroll hitches (noisy: Cypress alone 48-71 across runs). Found: the COLOR FADES running while the page moves (run 7: no fades 60 = Cypress 61, Dynamic 163; run 8: bar fade off 116, page-tint fade off 99, both off 50, Dynamic 139). Fixes: (1) `dynBars` - bars take the new color at once, and an old-color `<i class="dynfo">` behind their buttons fades out by opacity (WAAPI, 1.6 s); the CSS background-color/box-shadow transitions are removed (3 rules); `.dtabs>.dynfo` carries the wide shadow. (2) The scroll listener hurries any running fade (`playbackRate=8`, `dynSet.fe`) when the finger moves. (3) `dynIdle` waits for 0.9 s of stillness (was 0.2). Result: Dynamic 93 (run 9), 119 (run 10) vs Cypress 50/68 = better, not parity. Run 11 (9:17 PM PT, 3 rounds each) isolates the rest: nofade / nolayers / noslide. Tests st10 st18 st21 st28 dynside deep card_truncation today_since we_contrast: 0 FAILs.

- **11 Dec 2026, 7:45 PM Pacific - DAVID: 'fix whatever's causing the Dynamic stutter'. CHASE STATE:** emulator run 4 (48698045370) over 50 ms scroll hitches: cypress 48, dynamic 99, nobg 69, noio 58, nodynx 45. FIX 1 ON BRANCH a3c0469: `dynBars` writes `--dynb` on the three bars (no `<style>` rewrite; new bars snap to the color, `dynBars(v,1)` in dynLive + the MO). Kept because it is less work, BUT run 6 (48703610856, after it) still shows dynamic 155 vs cypress 71 (noio 86, nobg 142) = NOT the cause. Desktop traces show NO Dynamic difference -> the cost is phone-only. Lead: the watcher calls `imgInfo` for every card it crosses = fetch + decode + Android `FaceDetector` (`faceAdjust`) between swipes. Run 7 (started 7:42 PM PT) times noface / noii / nofade / noio. Test harness fixes made on the way: tap a card on screen with adb (`input tap`), cover `a.cvlead` counts, reconnect a lost page, Gradle cache in device-test.yml (Maven Central 429s twice tonight).

- **11 Dec 2026, 5:35 PM Pacific - DYNAMIC STUTTER REPRODUCED ON THE ANDROID EMULATOR (device run 48685166951, 1.484 code).** Real finger swipes on All Stories, twice each: frames over 50 ms while scrolling, Cypress 39+29 = 68, Dynamic 76+80 = 156 (2.3x, both rounds agree; 980-1050 vs 870-880 frames drawn). Story opening 36 vs 60 hitches; page turns 32 vs 39; open time the same (~1.7 s). Run 2 started 5:32 PM PT: takes each suspect away alone (nobg = `#dynbg` tint layers hidden, noio = `dynLive.io` watcher stopped, nodynx = all extras off). Read `report.json` step `theme-speed` -> `verdict`. Also done: TESTING.md ends with a 37-check 'CURRENT PHONE CHECKLIST for 1.484'. HANDOFF entries for 1.474 and older were moved to the archive (621 -> 51 KB), with a 'CARRIED FORWARD' block at the end of this file.

- **11 Dec 2026, 4:55 PM Pacific - 'START ON EVERYTHING YOU CAN DO WITHOUT ME' (after the 3-experts review). ON BRANCH, NOT BUILT (main = 1.484):** (a) the check-up's blank story first page was the check-up's own fake article (no headline, a tall screenshot): run.js now gives it the real headline and magazine paintings - realistic pages show headline + picture on page 1 (FIXES.md RESOLVED). (b) No-picture stories' site banner (`.fd-ft::before`) blends the site color 40% toward the theme accent (`--fx`), darkened gradient: white name 4.06+ contrast (was 2.93) - 4041ddc. (c) All Stories on a phone: 10 px above the date line under the filter chips (`.tmast.tm-day` phone padding 10px 0 4px; gap 5 -> 15 px, Fold unchanged) - 874b668. (d) Privacy page checked against every outside address in the app and the Android code: all covered, no change. (e) Emulator `theme-speed` step (tests/device/run.js; RUN says STEPS=theme-speed) started 4:50 PM PT: Cypress vs Dynamic slow frames, scroll/open/turns, twice each - read `git fetch origin device-results`, report.json `theme-speed`.
  **NEXT 3 TASKS:** (1) Read the theme-speed emulator result; tell David. (2) Phone checklist distilled from TESTING.md (appended at its end) + old HANDOFF entries (<= 1.474) moved to the archive once checked for live items. (3) David's phone checks of 1.484; `build` when he says (branch has (b) and (c)).

- **10 Dec 2026, 11:08 AM Pacific - 1.484 BUILD GREEN (run 48620655038, every gate + build; main 4eef9db). On phones via update.**
  **NEXT 3 TASKS:** (1) David's phone checks: TESTING.md 'Daily tab bar fade + check-up spacing' (fade only when docked, cover untouched; Fold headline; High Contrast cards/Settings). (2) Dynamic stutter: needs a phone - his screen recording, or adapt tests/device/run.js to time Dynamic vs Cypress. (3) FIXES.md: story first page half empty on small phone at larger text (same on 1.483); ideas offered: All Stories header crowding, site colors toned to theme.

- **10 Dec 2026, 10:24 AM Pacific - 1.484 FIRST BUILD (48601198909) STOPPED AT THE GATES, no app. Three causes, none from the Daily changes: (1) 8 grid rows: 'unemployment' split mid-word in the magazine cover's 'Inside this issue' (Fold, large text, today's issue) -> APP FIX in weFit: a headline steps down (min 9px) until its longest word fits (measured per word with overflow-wrap normal on the span). (2) bare row: Long read lone story whose only visual is a NUMBER PLATE; issues.js bare() stripped plates too -> bare now strips pictures only (plates are type, ship inside the issue). (3) guards we_last_route: test picked BBC whose 4 week.stories made 7 stubborn vs cap of 6 -> test counts every 'l' in the issue. Locally: live-xlarge-day, thin-large-day, bare-standard-night 0 problems; cover_tablet/cover_fit/we_cover_legible/we_last_route 0 FAILs. Branch db34aa4: waiting on its checks, then merge + rebuild.**
- **10 Dec 2026, 9:12 AM Pacific - 1.484 MERGED to main b7c7418 (branch Layout check + Tests + Self-check green). Phone build run 48601198909 STARTED. NEXT: confirm green; David's phone checks = TESTING.md 'Daily tab bar fade + check-up spacing'.**
- **10 Dec 2026, 8:43 AM Pacific - DAVID 'Build'. 1.484 (web 2026.12.10a) bumped + whats-new on branch 1f3895c (main merged in). Second look: 3 false alarms (fade query, clip-path, cqi - all measured). Self-check of 1ae41aa: 0 broken; 'story first page half empty' (small phone, 115/130%, night) is the SAME on main -> FIXES.md, not this build. Waiting for the branch Layout check to finish, then merge to main -> phone build.**
- **10 Dec 2026, 8:45 AM Pacific - EDITION No. 16 SECOND RUN (4:39 AM PT, run 48537563202, reviewed ac47dbe on main) CHECKED: READ 53 of 94, DROPPED 41 - none for 'outside reading service' (softened rule works); 40 are 'could not be fetched or read' (runner blocked by sites; CNN/Reuters/AP/Axios no answer), 1 'only 2 paragraphs'. Home 4 of 5 (was 2). 30 US + 31 Intl stories. Idea for later: the drops are the runner being refused, not bad stories.**
  **NEXT 3 TASKS:** (1) Dynamic stutter: needs a phone - David's screen recording, or adapt the emulator test to time Dynamic vs Cypress. (2) `build` when David says (branch: 3 spacing fixes + tab bar fade; Tests/Layout/Self-check green before the fade; fade photographed locally only). (3) Ideas offered: All Stories header crowding; site colors not toned to the theme.

- **10 Dec 2026, 8:32 AM Pacific - DYNAMIC CHASE: second batch did NOT repeat the first (open 738 vs 1197 ms; turns same as default). Bar fades instant and all Dynamic extras off both made no measurable difference. Harness cannot measure GPU work (#dynbg full-screen fading layers) or real-photo tints. Nothing changed in the app. NEXT: needs a real phone - David's screen recording of the stutter, or the emulator test (tests/device/run.js; has a nodynx switch) adapted to time Dynamic vs Cypress scrolling. Asked David which.**
- **10 Dec 2026, 2:48 AM Pacific - DYNAMIC THEME SPEED (David: 'the one that stutters most'): confirmed slower, numbers in tools/perf/baseline-2026-12-10.txt (perf.js now takes THEME=). Consistent: first story open +40-70% (707>1197 ms phone), page turns slower with style work ~doubled, Daily scroll slow frames ~2x+ (noisy). Suspects NOT yet tested: 1.6 s background/box-shadow transitions on .top/.dtabs/#tabs (100vmax shadow repaint), picture tinting (analyzePx) on open. Offered David to chase; waiting.**
- **10 Dec 2026, ~2:00 AM Pacific - ADDED ON BRANCH, NOT BUILT: fade under the docked Today / This week bar (`.bmseg.dtabs::after`, only while docked via `container-type:scroll-state` + `@container scroll-state(stuck:top)`; its 100vmax shadow now paints sideways/up only, clip-path leaves 16px below). Off at the top so the cover is untouched. Speed: 5 paired cmp.sh runs, no consistent cost (Daily scroll is VERY noisy here: same build 15-105 slow frames). Speed baseline saved tools/perf/baseline-2026-12-10.txt; cmp.sh now works from any folder. Branch check-up (Self-check run on 64c930e): 0 broken, none of the 3 fixes recurred; Tests + Layout check green. Second look flagged cqi as risky: false alarm (main is the feed container; tablets/desktop sizes unchanged by arithmetic, Fold only).** Ideas offered David, not started: All Stories header crowding; site colors not toned to the theme (Harbor violet on Rosewood, every night).
- **10 Dec 2026, 12:35 AM Pacific - ON BRANCH 5e40940, NOT BUILT: three fixes from the 9 Dec check-up (reproduced with `DAY=20797 ONLY=n node scripts/selfcheck/run.js`; PROBE= env runs a JS expression at each shot).** (a) High Contrast Daily cards with no picture: right inset 12px like the left (summary ran into the border). (b) High Contrast Settings: groups boxed in (the 14px gap between groups read as stray). (c) Daily lead headline sized by `cqi` of the `main` column, not `vw`: on the Fold it was 38px in a 343px column, hit the 4-line clamp and the next line's letter tops peeked out; now 28px, 3 lines; phones measured identical. settings_ux 38 PASS, settings_reach ok, css-keys/has/pf clean.
  **NEXT 3 TASKS:** (1) After the ~3:39 AM PT edition run: READ/DROPPED counts, no story dropped for 'outside reading service', Home not thin. (2) Offer David `build` for these fixes (two looks first). (3) Waiting on David: Copy support info when a magazine story stops at 'Continue at'; phone checks Social folder + country labels; fold stutter video; main-app Jina limit.

- **9 Dec 2026, 6:15 PM Pacific - HANDOFF (David: 'Fresh session'). main = 1.483 (build 48445585994 GREEN) + softened gather.js swap rule (f5778e6). Branch `claude/handoff-continuation-w7ukjv` = main, nothing unbuilt.**
  Shipped today: 1.482 (captions only in opened story, sideways-tablet cover, magazine retries publisher's own copy, magazine never uses Jina) and 1.483 (magazine trusts 350+ words, always tries own copy when short, Copy support info 'Magazine stories opened' line). Test fixes: grid.js ignores notes, we_cover_legible measures inside borders, check.js BADPIC turns a blocked-photo nofig into a note. The Hill/AP/Reuters verified in the MAIN app; magazine Hill case unverified (story rotated out).
  **NEXT 3 TASKS:** (1) Self-check 'looks wrong' fixes (Daily, Fold 115% night B&W: empty gaps around cover story card; long 'Next up'/lead headline uneven line gaps; 'Now, reported by several sites' crowding the tab underline) - check on the layout grid. (2) After the ~3:39 AM PT 10 Dec edition run: READ/DROPPED counts, no story dropped for 'outside reading service', Home not thin. (3) Waiting on David: Copy support info when any magazine story stops at 'Continue at'; phone checks Social folder + country labels; fold stutter video; main-app Jina limit = his call.

- **9 Dec 2026, 5:30 PM Pacific - 1.483 BUILD GREEN (48445585994, every gate). On phones.** Tonight's edition No. 16 (staged 16ab1d2, US 28 / Intl 31 stories) was the first with the gather.js OUTSIDE rule: it DROPPED 29 of 97 as 'only an outside reading service could read it (reader)', incl. the House shutdown bill (Home only 2). Runner is blocked where phones are not. DAVID 'Merge' 6:01 PM PT: OUTSIDE is now a preference like 'proxy' (swap to a sibling read directly, else keep), on main f5778e6, no APK build. First run with it: ~3:39 AM PT 10 Dec - check the READ/DROPPED counts and that no story is dropped for 'outside reading service'. Hill story rotated out of the magazine before David could test 1.483: WAITING for any magazine story that stops at 'Continue at' -> David sends Copy support info ('Magazine stories opened' line, last 8 opens).
- **9 Dec 2026, 5:06 PM Pacific - 1.483 first build (48440525399) stopped on live-standard-day: Inside Climate News blocked the runner's sea-otter photo (ERR_BLOCKED_BY_ORB), app rightly drew no figure, check called it nofig. FIXED IN THE TEST: check.js `BADPIC` (requestfailed / non-image response) turns such a nofig into a note; SELFTEST every detector fired. Row passed locally on 1.483. Merged 16e73de, dispatched build 48445585994.**
- **9 Dec 2026, 4:32 PM Pacific - DAVID 'Build'. 1.483 (web 2026.12.09b) MERGED to main 9ff10be; phone build run 48440525399 started.** Second look: WEOL TDZ (moved beside WENR, harmless) + 350-word trust clears flags on a long cut preview (accepted: gather verified every story free). Self-check 0 broken. NEXT: build green -> David opens Hill story in magazine, Copy support info, pastes the 'Magazine stories opened' line.
- **9 Dec 2026, ~3:30 PM Pacific - CORRECTION: The Hill 'worked' was the MAIN app. In the MAGAZINE on 1.482 the TikTok story still stops at 2 paragraphs + 'Continue at' (whand=1 -> getFull gave pw/gated_preview, and weOwn either skipped on n.gate/nofree or failed). The Hill blocks the container; the Firecrawl scrape of its page was DENIED by auto mode (don't retry). ON BRANCH, NOT BUILT: (1) magazine trusts 350+ words even if flagged preview (every magazine story was read free+whole by gather.js), not on PAYRE; (2) weOwn runs for any pw/preview/nothing, gate/nofree no longer skip it (PAYRE still does); (3) `WEOL` -> Copy support info line 'Magazine stories opened' (words, route, flags, each own copy ok/no; no site names). we_own_copy now 6 modes/12 checks incl. long-preview and short-behind-a-wall (NOTE: both also pass on 1.482, so they do NOT reproduce David's case - the diagnostics line is how we find out). we_open_fail, we_story_kick/away, we_last_route 0 FAILs.** NEXT: offer build; David opens the Hill story in the magazine, then Settings > Sites & backup > Copy support info, pastes it.
- **9 Dec 2026, afternoon - DAVID ON 1.482: 'The hill worked. AP news works. Reuters works.' Magazine own-copy retry + Reuters/AP person check VERIFIED on device.** Still open from 'After 1.480': Social folder, country labels (not reported). Main-app Jina limit = his call; fold stutter waits on his video; check tonight's edition (first with the gather.js swap rule).
- **9 Dec 2026, 2:33 PM Pacific - 1.482 BUILD GREEN (run 48417912719, every gate + build). On phones via update.** NEXT: David's phone checks (TESTING.md 'Magazine: publisher's own copy' - a Hill story; 'After 1.480'); main-app Jina limit = his call; fold stutter waits on his video. Tonight's edition run is the first with the gather.js swap rule.

- **9 Dec 2026, 2:15 PM Pacific - first 1.482 build (48412698465) STOPPED at the gates, no app made: (a) grid.js counted `- **note**` lines as problems (check.js passes them); issue 15 has 2 pictures the app rightly refuses (Eisenkot, horses) -> 7 rows failed on notes only. (b) we_cover_legible averaged the 2px accent border-bottom of `.we-k` 'Lead story' into the background: 4.49:1 measured, words really 4.8:1. Both TESTS fixed (48ccb61, on main), app unchanged; live-standard-day row ok locally, cover tests 0 FAILs. Tests-only pushes don't start a build -> dispatched build-apk on main: run 48417912719.**

- **9 Dec 2026, 1:45 PM Pacific - DAVID 'Build'. 1.482 (web 2026.12.09a) MERGED to main f896f34; phone build run 48412698465 STARTED.** Second look: 1 point (WENR cleared before weOwn) = false alarm, weOwn uses fromPage/fetchText only, never Jina. Self-check of 93ef31a: 0 broken, Daily/All/Search spacing notes as before. Includes: captions only in opened story, sideways tablet cover, magazine publisher's-own-copy retry + gather.js swap rule (first edition run after merge).
  NEXT: confirm build green; David's phone: TESTING.md 'Magazine: publisher's own copy' (a Hill story) + 'After 1.480'; main app Jina limit = his call; fold stutter waits on his video.

- **9 Dec 2026, ~1:30 PM Pacific - DAVID 'Go' (publisher's own copy only, and swap stories that need outside help). ON BRANCH 7106bdd, NOT BUILT:**
  App: `weOwn()` = AMP (/amp/, ?amp=1) + wp-json + lite, 12 s, runs behind the Continue card when getFull returns nothing or a preview (not gate/nofree/PAYRE); fills the story in if one answers. `noReader()` now true for WENR (being opened) and every link in S.weDl (this + last issue) -> the magazine NEVER uses r.jina.ai on any path (open, read-ahead, weArrive, weDeep). Main app unchanged (still uses Jina; offered David the same limit, his call).
  Build: gather.js `OUTSIDE` tiers (reader/deep/mirror/morss) = verdict fail -> sibling swap or drop; 'proxy' (public relay, runner only) prefers a sibling that reads directly, else keeps. Takes effect at the first edition run after merge. Today: 56 direct, 2 wp-json, 3 proxy, 0 outside.
  Why The Hill failed on the phone is NOT known: build read it via wp-json (827 words); phone got something flagged pw/gated_preview. The Hill answers 403/429 from this container, so untested against it. Tests: we_own_copy (new) 4/4, we_open_fail 8/8 (step now stubs weOwn), we_story_kick/away, we_last_route, privacy_hosts, slow_load 0 FAILs. TESTING.md entry added.
  NEXT: on `build`, two looks (ai-results review.md + self-check), bump label, whats-new (captions only in opened story; sideways tablet cover; magazine retries the publisher's own copy).

- **9 Dec 2026, 12:10 PM Pacific - ON BRANCH, NOT BUILT: painting captions (art.cap) show only inside an OPENED story (weArtFig); removed from cover, section pages, story pictures (David: on the swipe pages it took room and read as part of the story). The harness serves no we-art files, so not photographed; code has one weAc caller left. Branch merged with main (today's issue).**
  READER VIEW (David asked if it exists): main app = yes (default already loads the full story; opt-in teaser preview has 'Reader view' + 'Always for this site', site setting 'Open stories in'). Magazine = NO button: it always tries the full story itself; when the site refuses (The Hill answers 403) or it looks like a subscriber preview it stops at the opening + 'Continue at'. The main reader's 'Try another way' (getFullDeep, up to 30 s) is NOT used by the magazine. Offered: a 'Read it here' on that card that runs it. Waiting on David.

- **9 Dec 2026, 11:20 AM Pacific - TASK 1 DONE early: the scheduled run rebuilt issue No. 15 at ~4:20 AM PT (main 2a6e83e, layout check PASS 0 problems). First issue with everything: cover.tint KEPT (#372624/#7e9fc3), 24/24 paintings have art.cap, st.by on 50/53 stories (the 3 without are wire stories with no named writer), section tints 10/18. The only faults file (2026-12-09-15.md) is last night's old ghost report, cause fixed in 1.481.** Next: David's phone checks; fold stutter waits on his report.

- **9 Dec 2026, 2:20 AM Pacific - HANDOFF. main = 1.481 (build 48248260720 GREEN) + edition/site commits (captions 0eec50e, Tristan Times 79b568c, worker fe54889). Branch `claude/handoff-continuation-w7ukjv` = main + ONE unbuilt app change: tablet-sideways cover picture starts under the masthead (f6a072d).**
  Done this session: build confirmed; captions backfilled into issue 15 (31/31, layout check PASS); Tristan Times live at cypressreader.com/tristan-times/, worker now follows Muse's copy automatically (fallback to docs/tristan-times/). Publisher opt-out and Social folder were already shipped (stale notes fixed).
  **NEXT 3 TASKS:** (1) after today's edition (~5 PM PT): faults file clean, every painting has art.cap, writers' st.by filled, cover.tint kept. (2) David's phone checks: TESTING.md 'After 1.480' + the sideways-tablet cover once he says `build`. (3) Fold fling stutter / page-turn text shift - waiting on his report or video.

- **9 Dec 2026, 11:00 PM Pacific - DAVID: 'Merge then handoff.' 1.481 (web 2026.12.08g) MERGED to main f0774680; phone build run 48248260720 GREEN 11:21 PM PT (every job passed).**
  Issue No. 15 (built 4:39 PM PT, before the merge) went out WITHOUT cover tint: old check.js counted `.we-tn` as ghosts (fixed in 1.481). First issue with tint + `st.by` + `art.cap` = 9 Dec evening's.
  1.480 (shipped ~7 PM, build v1020 green): Social folder, plain loading words, country labels + your region, Reuters/AP person check (native, `putOnScreen` in CyNativePlugin.java), "New" instead of a lone dot, check-up spacing fixes.
  1.481: magazine writer credit 'By NAME · Site · date' (pick.js `by` -> gather.js page ld+json/meta -> compose.js `st.by` -> app `wby`); painting caption line (draw.js `askCap` looks at the JPEG, `art.cap`, backfills; app `weAc`); credit 'CyPress Studio · Made with AI'; 'Summary · Made with AI' / 'Note · Made with AI'; agency photos also by photographer + file name (`WE_AGFILE`/`AGFILE`); check.js no longer counts the tinted cover `.we-tn` as a ghost.
  ON THE BRANCH, NOT BUILT (9 Dec ~midnight PT): tablet-sideways cover picture starts under the masthead (whole painting shows). Cover tests 0 FAILs; layout grid has no wide-short screen so it does not cover this. Publisher opt-out + Social folder turned out to be already shipped.
  CAPTIONS BACKFILLED into live issue No. 15 (David: 'Go', 9 Dec 12:50 AM PT): 31 of 31 paintings, main 0eec50e, layout check PASS 0 problems, site deployed, no APK build. Captions can misname objects (Burnham lamp -> 'crown').
  TRISTAN TIMES (David, 9 Dec): published unlisted at https://cypressreader.com/tristan-times/ = docs/tristan-times/index.html on main 79b568c (16 MB single file copied unchanged from cymail-e026e.web.app/tristan-times.html; worker site() serves docs/ from Pages; no APK build). SINCE 9 DEC ~2:10 AM PT AUTOMATIC: the site worker (cypress-share, `tristan()`) serves Muse's live copy, 5-min cache, falls back to the saved docs/ copy (tested both on a throwaway worker, deleted). Not linked anywhere; page has no noindex.
  **NEXT 3 TASKS:** (1) after 9 Dec's edition run (~5 PM PT): check .github/edition/faults/ is clean and the issue has art.cap + st.by filled and cover.tint kept. (2) David's phone checks: TESTING.md "After 1.480" (Reuters/AP check screen, Cancel, Social folder, country labels). (3) Fold fling stutter / page-turn text shift - waiting on his report / video.


- **8 Dec 2026, 12:45 AM Pacific - DAVID: 'Build.' 1.477 (web 2026.12.08c) bumped + whats-new on `claude/handoff-continuation-w7ukjv`
  (Short opens big, Search starts at top, social front door). All checks green (review: 2 false alarms; screen check 0 broken,
  same spacing details as before). MERGED to main 4311f45; PHONE BUILD GREEN 1:47 AM PT (every gate row, guards, speed), web live.**
  NEXT: David's phone checks (TESTING.md end: Shorts, Search at top, Mastodon/Bluesky/r/news); copyright fixes if he says go.
  COPYRIGHT LOOK (David asked): link back to publisher on every story = done; teaser-only feeds still fetch the full page
  (David's call); wire/agency photos can still be used full-size (proposed: a credit naming Getty/AP/Reuters -> drawing on
  the cover); NO publisher opt-out (proposed: a line on the website + a list the edition skips). Offered, not yet asked for.
  COVER STYLE SAMPLES (8 Dec ~8 AM PT, artifact https://claude.ai/artifact/3emSyKMYuJTYmRcwqQ7PHk): Recraft `recraftv4_1`
  (35 credits ~= $0.035, 1024x1024 ONLY - every portrait size refused) drew the Roman Telescope + troops stories in
  painted / bold / woodcut / riso. My pick: woodcut house style for covers, public-domain photo first (NASA images API
  images-api.nasa.gov works from here; its event search returns PRESS-EVENT photos, use the subject: launch photo
  NHQ20260830_admin_0002, NASA/John Kraus). Tonight's real cover drawing (we-art/xl9xei-c.jpg) is an unreadable abstract.
  Copyright mockups: https://claude.ai/artifact/SuUK1eF2DdbpMGYpS3VXPa (teaser preview + in-app sheet, opt-out footer).
  Waiting on David's pick; nothing in the app changed.
  FOLD/TABLET COVER (David: 'picture only takes the top half, bottom looks plain'): real-app shots (script pattern =
  tests/we_cover_legible.js: route https://cover.test, set weEd(WE.d).cover, render) added to the samples artifact.
  Cause in the cover code (~line 18523): a drawing or a <1600px photo is FRAMED (`fdr`/`fph`, aspect clamped 1-2.2) =
  a band over the top of the spread + plain green text block; full-bleed (`okFull`) darkens the whole picture under
  the text. Proposed: on two-page screens a picture page + text page (left page all picture, masthead on a small top
  shade only; right page solid with lead + teasers). Needs the layout grid. Not started.
  COVER LOWER HALF (David circled the plain green text block: 'boring'): 6 ideas mocked at Fold proportions,
  https://claude.ai/artifact/S9bMoL6EiMHg1xE91SzSVP - (1) picture colors, (2) picture flows down into a matched page
  color [my pick], (3) cream printed page, (4) one big cover line, (5) inside-this-issue thumbnails, (6) round close-up.
  Color match plan: cover.js samples the cover picture at build (darkest strong color -> page, most vivid -> accent,
  lightest -> type), nudged to pass we_cover_legible, saved in the edition; gray pictures fall back to theme green.
  Waiting on David's pick. Nothing in the app changed.
  DAVID PICKED (2) + (5), 'in woodcut, nasa, and painted, new pictures'. BUILT IN THE APP on this branch, NOT built/merged:
  on two-page screens a drawing now flows full height like a photo (`cvFl`), shade + page take `cover.tint {g,a}` via
  `weTint()` (rejected unless cream type >=7:1 and accent >=4.5:1 on g -> falls back to theme green), right page shows
  'Inside this issue' = 3 pictures (`cvIns`, first pictured story per section, not the lead; else the old 3 lines).
  Phone cover unchanged. Tests we_cover_hold/legible/fold_nav 0 FAILs; css checks clean. Shots + new pictures in
  scratchpad covers/shots2 (Audi woodcut, NASA Roman fairing KSC-20260824-PH-SER01_0005 credit NASA/Kim Shiflett,
  radio painting). LESSONS: a square drawing's lower ~40% is under the type, so cover drawings must be prompted
  'main subject in the TOP HALF, bottom third calm and plain' (first painting lost its microphone); tablet sideways
  (1280x800) leaves only a thin band of picture - known weak spot. NOT DONE: `scripts/edition/cover.js` computing
  `cover.tint` at build (palette script = scratchpad covers/tint.py: median-cut, most-common saturated color darkened
  to 7.6:1 vs cream, most vivid lightened to 5:1); top-half rule in draw.js; layout grid run. Waiting on David's look.
  TABLET SIDEWAYS FIXED (David: 'picture left page and words right'): `weCls()` = 1 phone / 2 two pages / 3 wide-short
  (w > h*1.25); 3 gives the spread class `we-csd` (NOT `we-sd` - that name is the story-note element and added a 10px
  margin): left page = picture only + masthead on a tinted top shade + credit bottom-left; right page = lead, dek,
  Inside this issue. weFit's `we-csd` branch: headline 8.6->5.8cqw, then the dek goes, then the pictures go whole
  (Fold too: an Inside row is never left half-full or headless). Book signature uses weCls, so turning a tablet
  rebuilds. Tests we_cover_hold/legible, we_fold_nav, fold_stale, fold_story, unfold_cost: 0 FAILs. Artifact with all
  shots: https://claude.ai/artifact/KrEkeysWffPxEY6f5B6Kwp. Sideways picture now STARTS under the masthead (9 Dec, `.we-cs1.we-csd .we-csf img` top:41cqw, page color above; a landscape/square picture fills the height, so object-position could not move it).
  PHONE MATCHED TOO (David: 'Phone should also match the tablet style of color matching'): the one-page cover gets
  `we-tn` + the tint when it has a picture (ok||cvf); page = --cvg; a photo cover (`we-on`) fades into --cvg from ~26%
  down to solid at 60% and its cover-lines box loses the black gradient. Cover tests 0 FAILs. Artifact v3 shows it.
  PAINTED INSIDE PAGES (David: 'painting is the way to go since we color match'): 6 inside stories painted with the
  SAME prompt in both Recraft models at 1280x832 (`recraftv4_1` DOES accept 1280x832 - only portrait/odd sizes are
  refused; flash 7 credits, full 35). https://claude.ai/artifact/BLgjLXxE5MCGBXnuF8uMeB . Verdict shown: both beat the flat
  plates; flash has mood but gets objects wrong (astrolabe -> wheel, clouds in a PC panel); full gets objects right.
  My pick offered: full model for cover + section leads (~14/night), flash for the rest = ~$16/month vs $7 / $35.
  Prompt used: scratchpad paint/gen.js (gouache style + 'main subject in the upper half; lower third calm'). Moving the
  pipeline means draw.js STYLE swap + housePalette OFF for paintings.
  DAVID: 'Do your recommendation with the mix' -> BUILT on this branch (scripts only, NOT merged; the nightly
  reviewer trig_0144s3HtryH6KGjmAGPQFBRE runs draw.js --cover and cover.js FROM MAIN, so it starts the first night
  after a merge): draw.js STYLE = gouache painting, subject in upper half, lower third fully painted; MODEL_BIG
  `recraftv4_1` for the cover + each section's first story (`job.big`), flash for the rest; housePalette REMOVED
  -> `finish()` only trims to 1200x720 (crop mostly from the bottom); BRIEF rewritten for scenes (place + light, no
  desks unless the story is about one, no abstract shapes/statuettes, 3 worked examples) and each story is handed a
  light from `LIGHT` by its key so the issue varies. cover.js: `readTint()` + `tintAll()` read the cover picture
  (photo url via curl, or docs/app/<draw.url>) in a bare chromium page and save `cover.tint {g,a}` (none for a gray
  picture; the app's weTint still checks contrast). --selfcheck behaves; dry run on live: #133524/#49b780.
  Samples: 3 rounds of --sample into scratchpad paint/sample (the last round on topic, varied light).
  Carried-over stories keep their old flat drawings until redrawn, so the first painted issue may mix the two.
  GRAVE STORIES (David: 'Painted art is about expression. It's ok to have it painted as long as it's respectful'):
  draw.js `GRAVE` regex (killed/death/shooting/war/disaster...) swaps the story's light for `GRAVE_NOTE`: quiet memorial,
  soft light, muted colour, candles/flowers/empty bench; never the event, a weapon, tape, a lock or chain. The mass
  shooting went from a chained padlock to an empty rocking chair on a porch. `finish()` now trims bare white paper
  borders (up to 15% a side) and always writes 1200x720.
  RELEVANCE (David: the rocking chair 'just looks completely out of place'): GRAVE_NOTE now sets the memorial in the
  story's own place (where it happened, or where the news is today: courthouse steps for a trial) and says a reader
  must tell which story it belongs to; no lettering on the building. Shooting -> white lilies at a grocery window.
  INSIDE ACCENTS (David: 'Yes, build the inside accents and fix the bar'; mockup https://claude.ai/artifact/6fd2sa5TSZjt5ceyi6NZzs):
  cover.js `readTint` also returns `in {d,n}` (vivid box at the lightest shade 4.6:1 on cream #f3ecdc / darkest 4.6:1 on
  night story #123524); `tintAll` writes `section.tint` from each section's first story with art (else photo). App:
  `weTc()` -> `.we-tc` + `--wtd/--wtn` on opener/spread/split pages and `wePage` story pages (cur[i].wtc); CSS
  `.we.we.we-day:not(.we-hv) .we-tc{--wa:var(--wtd)}` + night twin; mood bar rules now `:not(.we-tc)` (the 'bar' fix).
  High contrast keeps its gray. Today's live tints are mostly the old gold (flat drawings) until paintings land. 17c35516.
  TEASER PREVIEW (David: 'Design a preview page ... reader mode options and always for this site'): openReader: `tzOn(a,f)`
  (isShortFeed, not f.web/f.rv, not book/audio/video, not TZF) skips stored + fetched full text, `tzShow` = opening lines
  italic large + 'Continue at <site>' card (brand color, opens via openTab = in-app Custom Tab) + Reader view button
  (`[data-tzrv]` -> TZF, this story) + 'Always for this site' checkbox (`[data-tzal]` -> f.rv=1, toast). Site settings
  'Open stories in' gains 'Preview, with a link to the site' (value p, shown only for short feeds). linkPeek skips .tzc.
  DAVID'S ANSWERS (AskUserQuestion): YOUR SITES = full story stays the default; the preview is OPT-IN - Settings switch
  `tzpv` ('Preview summary-only sites', after 'Use reader view on websites') or 'Preview' in one site's settings (f.tz=1;
  f.rv=1 = Reader view; value p shows for every site). WHY: isShortFeed = feed summaries average <45 words, which is MOST
  news sites (NPR...), so the preview as first built replaced full articles almost everywhere (preload_instant / flagship /
  deep caught it; yesterday's app passes them). MAGAZINE = 'held-back only': gather.js ALREADY drops paywall / sign-in /
  preview stories at build and swaps in a sibling outlet's free version, so whole-story sites already win. On the phone,
  `weHand(a,open)` (a.whand) for a story getFull returns pw/gated_preview or a publisher refuses: weFill prints the
  opening the site sent (<=2 paragraphs, else the dek) and an `a.we-cont` 'Continue at <outlet>' card in the section color
  (opens via openTab). The old 'did not come through in full' note (<60 words) is now the same card.
  1.478 BUMPED (web 2026.12.08d) + whats-new, NOT merged - waiting for David's 'build'. Checks: second look 2 false alarms
  (fsweb Site view clears rv; weTint accent-lighter assumption); screen check-up 0 broken (same spacing details);
  reader + magazine tests 0 FAIL after fixing tests/we_open_fail.js (card, not the old wording) and tests/we_inline.js
  (today's Long read is empty); layout grid restarted 10:16 AM PT on the final code (grid2.log in scratchpad).
  DAVID: 'Build it once the checks pass'. Grid: all 11 rows clean. Merged main (edition data only) -> pushed main e49aedd2
  ~11:15 AM PT; PHONE BUILD GREEN 11:33 AM PT (every gate row, speed, guards), web live. NEXT: David installs 1.478;
  tonight's nightly issue is the first painted + tinted one - look at it tomorrow (old flat drawings may mix in).
  OPT-OUT: docs/index.html footer 'For publishers' paragraph (email, gone within a week); scripts/edition/left-out.json
  (sites:[{host,name}]) read by pick.js `leftOut()`: drops the outlet's feeds and any story whose link is on that host
  (lead replaced by the next outlet). Empty list today.
  AFTER 1.478 (NOT built, on this branch): (a) AGENCY PHOTOS -> PAINTINGS: cover.js AGENCY (AP/AFP/EFE/Reuters/Getty/
  Shutterstock/...) - `usable` refuses them, draw.js paints those stories; app `WE_AGENCY` in `wePhotoOk`. (b) screen
  check-up item 9: gold Daily tab bar tucked inside the docked strip (`.bmseg.dtabs .tbi{bottom:0}`); Fold side-by-side
  <1100px: All Stories title gets its own row (`body.split .tm-day:has(.wmeta){display:block}`); the top-bar 2-line title
  there is the old deliberate choice (needs 141px, has 109) - left; Black & White DAY: every picture-less card takes the
  paper (widened `:where(.card.noimg+.card.noimg, html[data-theme=eink] .card.noimg:not(.lead,...))`), lead keeps dark.
  (c) DAVID'S PHONE (1.478): Bluesky/Mastodon posts opened to the logo (butterfly) / blank Site view, and Add warned
  'couldn't load full articles'. `socPost(link)`: no fetch, no og picture, no teaser, Site view -> browser (extOpen),
  preCheck skips all-post feeds. Search tab jumping to top = the 1.477 fix he asked for. New social accounts -> Social folder (built in 1.480, `socFeed`).
  DAVID: 'Build' (2:05 PM PT). 1.479 (web 2026.12.08e) bumped + whats-new. Second look: 1 real (toggleWeb ends the page
  turn first - fixed), rest false alarms. Screen check-up 0 broken. Tests green. LAYOUT GRID 1st run 7/11 FAIL - all 42
  = today's issue still carried the Shutterstock/AFP Harry photos the app now refuses; removed the 4 agency photos from
  world-edition.json (www + docs/app); grid re-run ALL 11 CLEAN 3:31 PM PT. MERGED to main d18f1b59 3:32 PM PT; PHONE BUILD GREEN 3:51 PM PT;
  web live. NEXT: David installs 1.479 and checks Bluesky/Mastodon posts (TESTING.md end).
  9 DEC (after 1.479, NOT built): DAVID: Bluesky/Mastodon load right, B&W good. (a) SOCIAL FOLDER: `socFeed(url)` (bsky
  /profile/x/rss, mastodon @x.rss /users/x.rss /tags/x.rss); the add preview pre-selects a "Social" chip (existing folder or
  made on add; None opts out per url via `SOCNO`); the Add site button files such a feed into Social too. (b) PLAIN LOADING
  WORDS (David: 'this site checks for bots makes it sound like we are doing something shady'): watchdog says 'Still
  loading…'; Site view 'This page isn’t loading right now / is taking a while / can’t be shown inside the app', the Why?
  box never shown; hairline tooltip no longer names routes. tests slow_load + blocked_fetch updated, 0 FAIL.
  (c) COUNTRY OF A SITE (David: 'label or search for US sites'; chose labels + filter): `CCN` (non-US catalog names by
  country, '?' = no label; every other catalog name = US; BBC*/Guardian* = UK), `ccOf(url,title)` = catalog url -> title ->
  catalog host -> `CCH` hosts -> OWNERS -> TLD. Shown: add/browse/search rows ('US · host'), the paste-an-address preview
  card, and a site's details (ownerCard, else 'About this site · Based in'). NOT in Your sites (David: not in the feed bar). Browse > topic: Where chips (Everywhere + top 5 countries with counts, `CCF` kept across
  topics). Search 'us news' / 'american' / 'british' / 'canada' ... -> `ccList` (News, Politics, Business, Money).
  (d) YOUR REGION (David: 'see if it applies to me and my region'): `MYCC` from the phone's language region (en-US ->
  US; no permission). `ccLabel`: no label for your own country; editions `CCED`/`ccEd` (Guardian US, BBC US & Canada,
  Guardian Australia, Daily Mail .com) read 'UK paper · US edition' and count as US for Where/search (`ccFor`). Browse
  topic starts on your country (`CCF=null`), Everywhere one tap. catSearch +2 for your country's NEWS only (a +2 on every
  topic broke feed_search 'home decor'). REUTERS/AP: Google News headline feeds work (100 each, decode OK); the story
  pages sit behind bot walls (AP Cloudflare 'Just a moment', Reuters refused) - offered: open them in Site view by default.
  WATCH: gather/cover do not strip agency INLINE photos - the app refuses them (weInl) so they just vanish; fine, but if
  the grid ever flags one, strip them in the edition build too.

(e) REUTERS / AP PERSON CHECK (9 Dec, committed, not built): the phone's hidden browser now lets DataDome (Reuters) run, spots a "please wait" or captcha page, and - only for the story open on screen - shows that browser full-screen with a line and Cancel; once passed, the page is read into reader view (2-minute limit). Native: `CHECK_HOSTS`+datadome.co, `grab` returns human/wait, `putOnScreen()` in native/CyNativePlugin.java. App: `lg.orig` (getFull00) -> fromPage wrapper `orig` -> fetchText `fg` -> `browserFetch({url,show:fg})`. Phone checks in TESTING.md "After 1.480". Not compiled here (no Android SDK) - the phone build compiles it.
(f) SIDE ITEMS (9 Dec, committed, not built): David's lone dot in the site list = the new-stories mark with counts hidden -> now the word New (`.fr .frn u.nd`). Check-up of 8 Dec: Fold list title gaps (`body.split .top{column-gap:2px}`), Look preview gray in B&W (`#set .spcv`), search count/Follow wrap (`#grid .tm1`), Newsprint cover ears (`.dcv-ear` nowrap+stretch). The rest of that night's list did not reproduce or is the test pictures' crops. Fold fling stutter + page-turn text shift: waiting on David's phone (TESTING "Night theme, All Stories on the Fold"; a video of the shift).
(g) 1.480 BUILD IN PROGRESS (9 Dec, David said `build`, 5:41 PM PT): version + whats-new committed; AI review = 2 false alarms (`{{` balanced; Daily Mail catalog row is dailymail.com = US edition); self-check trial 0 broken, two real finds fixed (Newsprint Front Page flag one box `#grid .dhd[data-sn="1"] h3.dsh>span`; Fold title at 130% `body.split .top>.ib{width:40px}`); layout grid running locally. Next: grid clean -> merge to main -> watch the phone build (first compile of the native Reuters change).
(h) 1.480 SHIPPED: merged to main 71e9231b 6:44 PM PT, phone build v1020 GREEN (native Reuters/AP change compiled). Grid: 10/11 then carried-large-day clean on rerun (Fox photo ORB flake). ON THE BRANCH ONLY, waiting for David's `merge`: b7b491b0 - check.js no longer counts `.we-tn` (tinted cover) as a ghost (the 9 Dec desk dropped the tint to pass; tinted copy of today's issue now PASS 0), and agency photos also caught by photographer line + file name (`WE_AGFILE`/`weAgency` in the app, `AGFILE` in cover.js; today's issue has 0 hits).
(i) MAGAZINE CREDITS + CAPTIONS (9 Dec, on the branch, waiting for David's `merge`): painting credit 'CyPress Studio · Made with AI'; one-line caption per painting (draw.js `askCap`, a model looks at the finished JPEG; `art.cap`, backfills old ones; app `weAc`); AI summary label 'Summary · Made with AI' (was 'Written by a machine', which read as if the story was AI-written); writer credit 'By NAME · Site · date' (pick.js feed `by` -> gather.js page ld+json/meta -> compose.js `st.by` -> app `cur[i].wby`). Layout check PASS with captions on all 31 paintings (3 screens) and with a byline. Merge before ~5 PM PT so the next issue gets all of it.

- **9 Dec 2026, 12:05 AM Pacific - HANDOFF. main = 1.476 (980b69e), phone build green, web live.**
  Branch `claude/handoff-continuation-ysslyl` = main + ONE app change NOT built: a tapped Short opens big in the screen at
  the top, upright, like Up next (David: 'Yes it should'). `[data-cyt]` click handler matches `.vdn` (was
  `.vdn:not(.vdsh)`) and gives the lead `vdsh`; `.vdl.vdsh` sizes it width min(min(72vh,640px)*9/16,100%).
  tests/short_dock.js covers it (Fold 343x610, phone 360x640) + the 1.476 docked-bar fix; yt_inline 0 FAIL.
  ALSO on the branch, not built (8 Dec 12:30 AM PT, session branch `claude/handoff-continuation-w7ukjv` = ysslyl + this): a new
  search starts the list at the top (`srchTop()` in openSearch + #q oninput) - fixes the check-up's 'chips under the header'
  on the Fold. On `build` add whats-new: 'Search results always start at the top'.
  tests/deep3.js 'update: only once' flaked (~1 in 24): the test browser can start a reload with empty storage and the
  seed script re-planted the old version. Seed now skips reloads. deep/deep2/instant_open/preload_instant share the old
  seed line - same fix if one of them ever flakes after a reload.
  SOCIAL FRONT DOOR (David asked, 8 Dec ~1 AM PT; branch, not built): REDDIT SWITCHED ITS FEEDS OFF 13 NOV 2026 (TechCrunch
  30 Sep; tested: every subreddit answers an empty 'Not Found' feed; public API ends March 2027) - do not add Reddit back.
  findFeed refuses reddit.com with 'reddit' (add-site message says why), feedReason names it for subreddits already
  followed, Mastodon /tags/x pages -> /tags/x.rss. Hint under the add box mentions Mastodon and Bluesky. Mastodon
  handles + profile links and Bluesky handles + profile links already worked. X / Threads / Instagram: no feeds exist.
  tests/feed_discovery.js covers it. On `build` whats-new: 'Follow Mastodon and Bluesky accounts and Mastodon hashtags;
  Reddit links now explain that Reddit stopped sharing posts with reader apps'.
  On `build`: 1.477 + whats-new line ("Tap a Short and it opens big at the top, standing upright").
  1.476 itself = 1.475 + docked Shorts bar (`.vd.vdsh>.cyv.cyd{aspect-ratio:auto}`; was a 36px sliver, a stray x).
  **Lesson:** this session began from an old handoff branch while another session had built 1.474/1.475 on main, and
  redid seven fixes already shipped. FIRST thing every session: `git fetch origin main && git log HEAD..origin/main`.
  **NEXT 3 TASKS:** (1) David's phone results on 1.476 (Shorts bar; TESTING.md end) and on this branch's Short-opens-big.
  (2) Page-turn text shift: waiting for David's video (see the 5:54 PM note (d)); Fold fast-scroll stutter after
  1.475's night-filter change - unverified. (3) The screen check-up's open items (FIXES.md '1.475 screen check-up').

- **(1.475 BUILT, see above.) 8 Dec 2026, 6:45 PM Pacific - DAVID: 'Build.' 1.475 (web 2026.12.08a) bumped + whats-new on the branch. Second look found
  two real points, fixed: bare 'leaderboard' dropped from ADPATH (golf pictures), OFF0 starts at launch when opened offline.
  Third (paid-ad link) = false alarm (only drops the picture). Waiting on Self-check / Tests / Layout check for the last
  commit, then merge to main. Page-turn text shift: David will send a video next time it happens.**

- **8 Dec 2026, 5:54 PM Pacific - DAVID's four findings (1.474, Fold). Three fixed on the branch, not built:**
  (a) All Stories cover = Nature color bar: folder lead score now gives a picture +1000 (line ~8187), so a story with a picture always wins.
  (b) Valley News avocado ad in the story: ADPATH knows ad-size names (728x90...) and 'leaderboard'; inAdBox knows AdRotate
  (`gofollow`, `g-single`) and links with utm_medium=paid/cpc/display. Guard: tests/ad_banner.js.
  (c) 'Refreshing a lot': coming back refreshed if the last refresh was 10+ min ago even after a few seconds away -> now also
  needs 3+ min away (AWAY0); the 'online' event (Android sends it on wake) refreshed -> now only after a 30 s+ outage (OFF0).
  (d) NOT done: scroll stutter + story text shifting on page turns (he wants promo video footage). Diagnostics: slow frames
  are quietRender 256-297 ms and loadFlush 314 ms in the first 20 s (redraws as feeds land), a 0.92 jump at 25 s and scroll
  moved by code 5379>6061>5379 at 29 s after a redraw. Asked David for a short video of the page-turn shift.
  VIDEO (18 s fast scroll, All Stories, night, Fold): the screen goes empty green for up to ~2 s during flings = painting
  can't keep up (not a refresh). Change: dropped the night picture filter on list cards and In-brief photos (each filtered
  picture painted on its own); story pages keep theirs. Unverified (needs the phone). Next suspects if it persists: cards
  switched on by cvAhead's observer in bursts mid-fling; full-size feed pictures decoded for small tiles.
  The page-turn text shift is NOT in this video - still need one.

- **8 Dec 2026, 5:45 PM Pacific - new session; branch is now `claude/handoff-continuation-1tuhb8` (= rvakdu + main's 8 Dec edition commits). Nothing changed in the app; waiting for David's bug fixes (task 1 below).**

- **CARRIED FORWARD (11 Dec 2026): entries from 7 Dec 5:44 PM Pacific and older (1.474 and earlier, all shipped) moved verbatim to the END of HANDOFF-ARCHIVE.md (grep it for detail). What in them is still live:**
  - OPEN: Fold fast-scroll stutter / empty screen mid-fling in All Stories - waiting on David's video. DEAD END: drawing cards further ahead (`cvAhead` 2500 to 6000/10000, batch sentinel) made it far worse (1 empty frame became 53, then 109). Tools: `node tools/perf/fling.js` with `SHOTS=dir`, then `node tools/perf/blank.js dir`. perf.js's `swipe` flow never moves the page.
  - RULE (David, 6 Dec): the app never decides by itself that the battery is low. Only the phone's Battery Saver / Data Saver or the app's own switches hold fetching back. `BATLOW` is still computed but unused: don't re-add it to `dpOk`/`pfAllowed`/`issOk`/`ldSlot`/`pfCap`.
  - RULE (David, 6 Dec): what is on screen never changes unless asked. The Daily cover is drawn once (`sbNorm` ignores `h2.wrv`, `dcv-num cnt`, `class="ok" decoding="sync"`). Known limits: a reader sitting at the top keeps the old cover until they scroll away, and a new issue can briefly show the old cover over new sections.
  - RULE (David, 29 Nov): only the Cypress theme wears the magazine's brand colors (cover #123524, brass #c9a24a, paper #f3ecdc). Other themes are not restyled.
  - RULE: never start the edition with `workflow_dispatch` (its `publish` input defaults to TRUE and publishes an unreviewed issue). Never dispatch `build-apk.yml` to prove a test (a dispatch is a build and it ships). Re-running a failed job replays the ORIGINAL commit. A test-only commit never starts a build.
  - RULE: a version bump edits the same file as the fix, so it gets the same proof (never quote tests from before the bump). A grid run counts only if `www/index.html` stood still while it ran.
  - OPEN, David decides: the 'Copy the list of lines removed (50)' control at the foot of every story; pull quote and drop cap landing on the same paragraph in interviews (`we-qa`); the grouped card (Tech cluster of thumbnails) never appears in All Stories, and David asked for it; cover story switching between two stories on resume (traced, the fix is a product choice, don't re-derive); whether an 'N new' pill is wanted at all; AI-PLAN 1.2 (desk chooses layouts), not built.
  - OPEN, smaller: the Fold's look-spread (`WE.go` rounds to even pages); two sources for the screen size (a resize listener uses `innerWidth`, `shapeFull` uses `documentElement`); a 0.53 layout shift in the edition after a fold; a Search results thin line touching card headlines; the Search box on the Fold; a sparse end-of-story page; the Explainer desk pulling DEV Community posts. VERIFY: All Stories coming out the same twice (`fedMods`), fixed on the branch 6 Dec.
  - QUEUED: the end of FIXES.md 'Queued for the build after 1.473' (six check-up items + Coast leftovers); older unverified phone items now folded into TESTING.md's 'CURRENT PHONE CHECKLIST for 1.484'.
  - HOW-TO: cellular is simulated with an `addInitScript` defining `navigator.connection.type`; throttle with CDP `Emulation.setCPUThrottlingRate`; story text made of one repeated paragraph is deduped, so use distinct paragraphs; `git checkout -- d7_*.png sp/` after tests. `weArtPass` needs an absolute HTTPS address (plates are testable only when published).
  - iPhone: David was curious only ('I'll worry about that later'). Don't start unprompted. Notes are in the archive (`ios-test/`, `ios-results` branch; `contentInset:'always'` did NOT fix the top inset).

## 2026-12-12 evening: Google News "automated queries" block (e5b6dcfc, branch only, not on main)
David's phone + Brave got Google's "sorry" page; a Brain Pickings story failed (direct timed out; the reader service refuses news.google.com links). Cause: gnPrefetch looked up 24 links per site x 2 requests each, 5 at once, every refresh, plus og() per picture. Fix: gnBatch queue (1 at a time, 1.2 s apart, opened story first), background cap 30/hour, prefetch newest 6, 429/sorry page -> 2 h rest (`folio-gnb`), gnewsFeed goes to Bing while resting. Guard tests/gn_rate.js. feed_assignment, st13, stand_in_saved 0 FAIL. Ships with the next build.
- 1.490 APK (run 48919582845) FAILED the guards gate: we_contrast 4.28:1 on an edition photo credit ("Psyche", phone day, dynamic theme colors from the live cover). No 1.490 APK; fixed in de043c28 (credit opacity .72 -> .82) and ships as 1.491 (f31731a8 bump + Google News fix). David said "Build when ready" for 1.491: waiting on review.md + self-check, then merge.
- 1.491 looks: review.md flagged unguarded localStorage read for GNB (fixed, try/catch) and the gnewsFeed throw (false alarm: bingFeed/loadFeed catch it and ask Bing). Self-check 1.491: one "looks wrong" = picture-less card pair in All Stories (phone, Cypress night, one site): the big faint watermark "H" sits behind a long headline. Not from this change; LATER.
- 1.491 MERGED 7:00 PM PT (a74d2a40), APK run 48922599680.
- 1.491 APK run 48922599680 FAILED guards again: real culprit was .we-bd .we-inl figcaption opacity .8 (4.28:1 on #fffdf6); removed (7:1), the .72 edit reverted.
- Re-merged 7:20 PM PT (baca0cfc), APK run 48924480374.
- 1.491 APK BUILT 7:47 PM PT (release v1095; one Playwright-install retry). Next: David's phone checks (TESTING 1.488-1.491); LATER: watermark H behind long headline on picture-less card pair.
- 2026-12-12 8 PM: Fold had no Aa (hidden at 760px+ since 55aeef61) so no Pages/scroll switch; Aa now on every width with label 'Text' (reader_bar test updated). On branch, not built.
- Scroll mode: opening (drop-cap) paragraph no longer 1.15em/1.45 (read as a mistake; cap took 3 lines). On branch, not built.
- 1.492 bumped 9:01 PM PT (f26618cf): Text button on wide screens + even opening paragraph. David said Build; waiting on review.md + self-check, then merge.
- 1.492 MERGED 9:10 PM PT, APK run 48934745349. Self-check LATER: gray translucent circles over the Daily cover number (Fold, Newsprint night; maybe a tap ripple), plus earlier watermark-H item.
- 1.492 APK run 48934745349 FAILED guards: keep_redraw 412 'nothing new' kept 7 of 8 pieces. Not reproducible here (7 runs, incl. 6x CPU). Test now names the swapped piece on failure; rebuilt from main. If it fails again, read 'swapped' in the guards log.
- 1.492 APK BUILT 9:54 PM PT (release v1100, dispatch run 48936863760; keep_redraw passed). Cover-blur options artifact: https://claude.ai/artifact/Q5uaTtsFP4bEtC3omaJN3V (picks: phone 2 Bleed and melt, Fold 4 Split melt); waiting on David's choice.
- Cover-blur artifact v2: options with words on the photo (phone 2/4, Fold 2/4) keep the subject clear (slide, zoom up to 2x, start below masthead, else fall back to framed option 1); subject box from the edition build, else Android face finder, else busiest area of a tiny copy. Waiting on David's pick.
- 12 Dec: David picked phone 2 + Fold 4 ('Let's go with your picks'). BUILT on branch (not main): weMelt()/weMeltSoon() before wePics; CSS .we-melt/.we-mb/.we-mh after the .we-cs2 .we-cls.we-ins rule. Canvas 48px blurred backdrop + page color 60%; phone: cloned photo in .we-mh, masked fade; Fold: .we-csf masks (--mx side fade on page 1, --mf/--mz bottom fade), Fold may shrink photo to .7x. Subject box = photo.focus +-.11 wide, -.13/+.2 tall (+.13 when focus low); must sit in the sharp area and under no words, else NO melt (cover stays framed). Tested: phone surf/face melt, Fold face melts clear of summary, Fold low surfer falls back. TESTING rows 'Cover melt (unreleased)'. Needs a version bump + whats-new when David says build.
- Cover melt legibility (white-photo worst case, other sites' pictures cannot be measured): backdrop = blurred photo MULTIPLIED by page color x1.15 (white photo -> page color); bg read from first non-transparent ancestor (the page is see-through); phone: dark band behind masthead (--ms), photo fades out before the story rows, credit on a dark tag; Fold keeps its existing scrim. we_cover_legible 0 (Fold), phone version in scratch legp.js 0 (not a guard yet - the guard only checks the Fold). Guards all 0, deep 280/0. Committed on branch, not built.
- 1.493 = 2026.12.12e: cover melt + review fix (weMeltSoon queues every cover). Merging to main.
- 1.493 MERGED 11:09 PM PT, APK BUILT 11:29 PM PT (release v1103, run 48945338003). David to check the cover melt on phone + Fold (TESTING '1.493 (cover melt)'). Gap: we_cover_legible only checks the Fold; phone version is scratch-only.
- we_cover_legible now checks the phone melt too (white PNG served for every outside picture, focus forced high, weMelt; refuses to pass with no melt). Proven: weakened backdrop -> 12 phone FAILs. On branch; takes effect in the build once merged to main.
- 12 Dec late: melt backdrop now 'color' blend (photo hues on page brightness; page = cover.tint from cover.js) instead of multiply (near black). Faces: verdict 'faces' boxes -> clear.js photo.faces -> data-wef on cover img (weFa) -> weMelt keeps every face whole in sharp area & clear of words, else framed. Issue 18 has no faces yet (Randy Newman half faded on Fold until re-marked). Guards running.
- keep_redraw flake FOUND: Daily back page countdown 'in N min' (nextEdition) ticked between snapshots -> piece rewritten. Test now holds nextEdition still. All guards 0, deep 0 on 2768cf8c.
- Phone cover: lead story moved directly under the photo (before the cover lines) when the cover has a photo (cvf); CSS .we-fr .we-lead+.we-cls. Guards + grid running.
- 1.494 = 2026.12.12f (color wash, every face, lead under photo, keep_redraw + phone legibility guard). Grid 11/11, guards 0, reviews clean. Merging 1:0x AM PT.
- No. 18 re-marked (09:18Z rev): Randy Newman/Taylor Swift photo faces [[12,5,36,58],[62,3,86,58]] (Fold -> framed, phone melts with both whole); surfer focus 55 -> [50,74] (was wrong).
