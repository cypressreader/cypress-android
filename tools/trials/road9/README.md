# Road to 9: what each finding asks for and where it lives

From the third panel on 1.518 (29 Dec 2026). Trials beside this file are sketches from throwaway copies: read them, do not paste them in.
Cards on the page: m1 = set1-1..5, set2-6; m2 = look-1; m3 = look-2, look-4; m4 = look-3, device-1 (whole screen for Stats only); m5 = feel-2, feel-1 (This week only); m6 = feel-3; f1 = read-1, read-2; f2 = skepticB-1, news-1; f3 = set2-2..5, search part of set2-6; f4 = news-2, news-3 (order), news-5; f5 = read-3/device-2, read-4, read-5, device-3, device-4, look-5, feel-5, look-6; w1 = device-5; w2 = news-4; w3 = device-6. Not on a card: feel-4, row removals of set2-1.

## set1-1
- Change: As proposed, but build set1-1, set1-2, set1-3 and set1-4 as one release, using the row names from the wording report. Keep one short note wherever a name alone could mislead.
- Where: www/index.html: SET_PAGES, setBuild(), .line, .lb small, .srow, .segs, .schs, .tx2, .cvpk, .sct, .srst
- Risk: Some explanations carry a real warning. The Settings wording reviewer should say which must stay visible. Shorter names in the trial are mine and need that same check.

## set1-2
- Change: Put every hidden row in the group it belongs to and delete the nine extra pages. Bring moving to a new device and sync together under New phone or tablet. Move licenses and copied support text to About.
- Where: www/index.html: SET_PAGES, .smore, setMore()
- Risk: Search results and links that jump to a row inside More options must be pointed at the new places. Do this together with set1-1; without it the pages would be too long.

## set1-3
- Change: Remove the top card. Start with search, then ten rows in three groups: how it looks and reads, your stories and sites, the app itself. Each row shows one short value, such as Cypress, Size 18 or 24 sites. What stays on this phone becomes a row called Privacy. Drop the circles.
- Where: www/index.html: #sethome, .sgi, setSum(), the status card above #sset
- Risk: The card also shows stories read this week. That number needs a home elsewhere or it goes.

## set1-4
- Change: As proposed, but show that the name can be edited (a small pencil or a faint box), and keep one line under Delete this folder: 'You choose what happens to its sites.'
- Where: www/index.html: #fset, #foset, #ask h3, #prv, #kbh, .sh
- Risk: A name you can type over no longer sits in a box. It should show a clear outline when tapped. The trial has not matched the dialog names to their rows; that is wording still to do.

## set1-5
- Change: Remove the three stray lines and the word PAPER. Use the phone's title typeface on the Fold. Add space above the sync button.
- Where: www/index.html: .sbox last .line border, theme group caption, #setpane page title on wide screens, #sybox button

## set2-1
- Change: Now: move, merge true duplicates and shorten the words, with no choice lost. Separately, when David is ready, show him a short list of rows to retire: Volume, Animated themes, Theme by folder, Copy the lines you hid, Second voice for quotes, Magazine extras, Tinted photos, Use reader view on websites, Double-tap to save, Preview summary-only sites, Keyboard shortcuts on phones without a keyboard.
- Where: www/index.html: SET_PAGES (about line 13260), SET_REN, SET_HIDE, setLeftovers (it drops unplaced rows into the last group of More options, which causes the odd neighbors). Trial: /tmp/claude-0/s/743573651923/scratchpad/work3/set2/trial.html
- Risk: Someone may look for a retired row. Showing it whenever its value is not the normal one, and in search, covers that.

## set2-2
- Change: Always show the switch on the main The Daily page, with its choices (which one, morning or evening, lock screen) directly beneath. Hide only the choices while it is off.
- Where: SET_DEPS: the '#dgwhat' rule hides the whole line it shares with the dgnotif switch when dgnotif is off. The alerts page asks for 'L:Tell me when The Daily is ready' but the row is labeled 'Tell me when it is ready', so it falls through to setLeftovers.
- Risk: Low. Check once on a real phone.

## set2-3
- Change: Make this row the real switch. Turning it on picks Black & White with high contrast; turning it off brings back the previous theme. Remove the second, hidden copy of the switch.
- Where: setHcLine and the '#hcgo' click handler (lines 13369-13370) call setGo on the #hcrow line, which is hidden when S.theme is not 'eink' (line 13213).
- Risk: The previous theme must be remembered.

## set2-4
- Change: Remove the reset button from the pages and keep one reset in About. It must return every look, reading and layout choice to exactly what a new reader gets, with Undo.
- Where: setReset and resetLook delete only p.rst keys plus [data-tg] switches. Missing: nroom/quiet, rlay, spm, sidehs, bfs, txo/dsave, pfn, packh. 'sch' is deleted, giving 'theme', while the first-run default is 'sys' (line 6628).
- Risk: Keep Undo. Never touch sites, saved stories, filters or alerts.

## set2-5
- Change: Show each fact from one source: the real cover style and one way of counting posts. Keep only the styles in the text sheet, correct the learned line, and retire Animated themes.
- Where: setSum uses cvName(S.cvs||'clean') while the page uses 'auto'; the usage counts also send 'clean'. renderMng uses postRate, #fsrc uses feedFacts(f).rate. L:Type preset [data-tp] against the presets in the Aa sheet. cyfx row text.
- Risk: Low

## set2-6
- Change: One row, New phone, near the top of Sites & backup, offering codes or a file. Remove the other two explanations. Let search find sync, and rank rows whose own words fit best above chance matches in help text.
- Where: P:sync has no .lb label, so setSearch skips it; add #sybox to the searched rows. setSearch scores help text as high as synonyms. Texts: #sybox, #bke row, #mvs row, step 4 in the #rl dialog, #mvq.
- Risk: Low

## look-1
- Change: As proposed, with one headline typeface, one summary typeface and one space between stories. Keep the site's color in one small place, such as its name or a short line above the headline, so the reader's color choice still shows. Show David the before and after pictures first.
- Where: www/index.html .fd-deck lines 3648-3650 and 4386-4389 (site-color boxes), .wmom.fd-spl (slab, built at line 18410), .card.mid, .fd-pair .card.noimg.pf1 (green gradient), .rdy, .wed, .cdot; trial CSS in /tmp/claude-0/s/743573651923/scratchpad/work3/look/patch2.css
- Risk: It touches every list in four themes, so it needs the full set of layout checks. The trial was seen by day and night in Cypress and by day in Sepia Rosewood, not in every theme.

## look-2
- Change: Cover, three headlines, the words 'The Front Page', then the first story. Move the World Edition box, the 'Inside' row and any tip below 'You have the essentials', where a reader looks for more. Drop the ornament, volume line and motto from this first heading; the cover has already said all that.
- Where: www/index.html .dmeta, .fbar.tipin, .weobj, .webey, .dsec2 > .dhd (svg, .dfx) and .ddek; order set in renderToday. Trial moves them after .edseal.
- Risk: Fewer people may see the World Edition box; its button in the bottom bar and the dot on it remain.

## look-3
- Change: Make it a real front page: slim masthead, the photo without a box, a large headline, a two-line summary, then the other three headlines as full-width rows with a thin line between them. Remove the tint, the numbers, the motto and the 'Read this story' line. Use the page's own color for the top line.
- Where: www/index.html .spe.spe-ed lines 1226-1248 (.spe-lead box, .spe-lg 3 columns, .spe-li). Trial CSS in /tmp/claude-0/s/743573651923/scratchpad/work3/look/pane.css
- Risk: Low: one page with few parts. Check it at larger text sizes on the short Fold screen. The trial still shows the colored top line.

## look-4
- Change: Show the lead photo wide, as the photographer framed it, with the site name, headline and summary underneath on the paper. Keep words on a photo for the covers, where they are the point.
- Where: www/index.html .card.nr-lead.nr-wide > pf-i (absolute, full card height) with .ov and .tx on top; object-position from cardFocus
- Risk: Tall photos still need a limit so they do not fill the screen.

## look-5
- Change: Take one color from the cover photo and use it, very pale by day, for the whole screen: bars, list and both halves of the Fold. If the photo has no clear color, use the normal paper.
- Where: www/index.html dynSet and nearby, lines 15107-15181. Line 15109 steps the hue to a neighboring family when it equals the previous one, which moves it away from the cover. Line 15181 guards only the case of a story open on the right, not the front page shown there.
- Risk: Low. It changes only this look.

## look-6
- Change: Remove the band, accepting that a line of text is cut straight at the tabs as in other apps. It is a one-line fix to fold into any other release.
- Where: www/index.html line 5460: @container scroll-state(stuck:top){.bmseg.dtabs::after{...height:14px;background:inherit;mask...}}
- Risk: None seen in the trial copy.

## news-1
- Change: Two rules. A story's worldwide count may break a tie, but it may never lift an old, soft story over today's main event. And once the cover is on the screen, it stays. The trial fix alone is not enough.
- Where: www/index.html:10369 dayEvent() needs e.f.size>=3 and 4 stories; dayScore/deskCov then lifts any story with 5+ outlets (Harry Potter d13). The edition file carries editions[0].cover.event.w ('cuba').
- Risk: Low. It acts only when the phone found no event itself. The cover should also hold still once it has been seen.

## news-2
- Change: Build the limit now: at most three places for one event in the first ten, and one in the 10-minute version. Leave the grouped 'More on Cuba' block for later, because David must approve that look.
- Where: www/index.html dayOrder(), the first-ten loop at about line 10385, plus the 10-minute picker. The stories are too differently worded to be grouped as one, so inEvent() is the right test.
- Risk: On a truly historic day a reader may want more; the lines under the lead and All Stories hold the rest.

## news-3
- Change: First mend the order as a fix: rank by event and day, and take the World Edition's list of the week. Do the simpler page afterwards, if it is still needed.
- Where: www/index.html:21479: 'big' sorts by number of sites, then newest first, so every tie goes to today. Day by day (about 21493) uses the same count and asks the World Edition only for days older than yesterday (i>1). sundayPick() feeds the long reads. The edition file's week.stories is not used here.

## news-4
- Change: Fill the stock on purpose once or twice a week. Do not hold an issue back for want of a long read: a missing issue is worse than a thin one.
- Where: scripts/edition/edit.js:153 puts on the shelf only what is left after a page is filled (s.left); :170 deletes an empty shelf; pick.js:688-698 offers extra candidates and reads the shelf; outlets at pick.js:249-252. Built by the scheduled edition session, not the app.
- Risk: None to the app; it changes only what the magazine session prepares.

## news-5
- Change: Leave out headlines that are only a scoreboard: two teams, a date, and 'Live Score' or 'Final Score'. Choose the lead of 'Your pages' with the same care as the Daily's cover: the day's bigger news first, and never a bare headline when a pictured story is there.
- Where: www/index.html:22124 gnDrop() already removes empty Google News entries; add the score-page pattern there.

## read-1
- Change: Use four simple rules. A line such as 'Read more' in the middle never ends a story when finished sentences follow it. The tidy-up at the end never takes a finished sentence. A headline that links somewhere stays when story text stands under it. A last part made of short paragraphs still counts as part of the story.
- Where: www/index.html: tidy() about 11617-11636 (END line cut and the walk back over blocks shorter than 90 characters); junkClean 'teaser-head' at line 9310, plus 'link-line' and 'inline-promo' for anchors with no address; extract0 line 7533, where lp(x)>=2 needs 80-character paragraphs so a short last part is not joined. Trial: /tmp/claude-0/s/743573651923/scratchpad/work3/read/patch.py and trial.html
- Risk: A few sites may show one more 'read more' line at the end. The nightly reading check should be run before and after.

## read-2
- Change: As proposed, but a line goes on the list only when it repeats word for word in several stories of that site and is not a heading with its own text under it. A person or a second check looks at new entries before they go out.
- Where: www/index.html: twinLearn / twinLines about 14900-14906, S.jk.a, junkClean 'learned'; scripts/rules/sample.js for the nightly part. Comparison script: /tmp/claude-0/s/743573651923/scratchpad/work3/read/furn2.js
- Risk: Real headings such as 'Key Points' or 'The bottom line' also repeat, and so do writers' names in lists. A heading should go on the list only when nothing of its own stands under it, or after a second look.

## read-3
- Change: Give the button its light lettering back, and drop card logos the way the price list is already dropped.
- Where: www/index.html:1402, '.gcard .gbtn' is beaten by '.cols .body a, #rd .body a {color:inherit}'. The logos are an image left by lastSweep, line 9327.

## read-4
- Change: When a story opens, color the matching words closest to where you marked them, and never look inside the 'Your highlights' box.
- Where: www/index.html applyHl(), line 14998: T.indexOf(hq, h.off-80) finds the later copy in the recap when the real words now stand more than 80 characters earlier

## read-5
- Change: When the page says sponsored, paid post or partner content, or its web address does, show the word 'Sponsored' above the headline and never remove it. Keep such pieces out of The Daily and off the cover.
- Where: NerdWallet, 'The Wells Fargo Signify Business Cash Card'. The label is a span reading 'Sponsored content from our partners at' above the text. www/index.html ADRE and KINDS treat 'Sponsored' as junk.

## feel-1
- Change: Keep the Today / This week tabs standing still, take away This week's slow rise, and let the World Edition cover arrive with its headline. Change the other tabs only if the new way is not slower.
- Where: www/index.html:22442 (render wrapper, #grid.animate opacity 0 to 1), 9067 tabAnim (380 ms slide), 3786 .gen-sun .dg.wk>* sunIn 1.1s, crise .5s cards, rdfade .4s on .dcov, World Edition open path. Trial: startViewTransition around _rv (old(root) already has animation:none at line 142), sunIn and tabAnim off.
- Risk: Work that runs straight after a redraw must wait for the new page to stand. The trial is a sketch, not a finished build. Keep the present path for battery saver and Reduce motion.

## feel-2
- Change: While a reader is on a story, lay out the next one fully and out of sight, with its real top bar, headline style, picture and first page. Slide that in, and let it simply become the open story. If it is not ready, show only the site name and headline in their final place and style, so nothing moves afterwards.
- Where: www/index.html:23929 advanceNext(at,up): the 'up' layer waits up to 1200 ms for R.ready, then fades 120 ms. The stand-in is built around line 23984 (its own summary, 'min read' and img markup). Reuse the page-copy work already done for .tl / .tl-leaf.
- Risk: Laying out a second story costs memory and work on cheap phones. Do it only when idle, one story ahead, and not in battery saver.

## feel-3
- Change: First, as a fix: after Follow, open the new topic and fetch its stories. Then show a Sites group above the stories in Search. Leave the welcome as it is.
- Where: www/index.html: search results render (#q, .srr), the no-match block that already lists 'These sites write about it' for a few names, Add dialog #dlg (#u, #n, #nf, catalog rows from CATX/CATY/CATW), welcome #obu and 'Search every site'. Seam: the dialog's Go path versus the row's Add path.
- Risk: Sites outside the built-in list need an outside search service. Keep that behind a tap, as Add a site does today.

## feel-4
- Change: Plain line and 'Start reading' yes, but keep the five-minute version in sight. In the trial it disappears into the small arrow, and it is the best offer to a busy person.
- Where: www/index.html .dcov panel (progress ring row, 'Read 5 min', 'Play top N').
- Risk: Readers who already use Play top 10 will find it smaller.

## feel-5
- Change: Let the waiting frame be as wide as its column, and only then choose its height.
- Where: www/index.html:5310 .skc.ld aspect-ratio:16/11 together with :82 min-height:260px. The minimum height forces the width to 378 px in a 292 px column. Setting width:100%, min-width:0 and aspect-ratio:auto in the narrow column should cure it.
- Risk: None seen.

## device-1
- Change: Keep today's edition on the right, as decided on 25 December, but in the new front-page layout of look-3. Give Stats and other pages without stories the whole screen. Hide the leftover progress line.
- Where: www/index.html: splitEmpty() about 21886, speList/speKey 21884-21885, redraw hook 21879; Dynamic color 15107 and 15181 (the look-10 rule only applies once a story is open); #dial 664-673 is not hidden again on close.
- Risk: Medium. The right page must not flicker while the list refreshes, and an open story must never be replaced.

## device-2
- Change: Print the button's words in the page color, as intended, with no underline.
- Where: www/index.html: '.cols .body a, #rd .body a {color:inherit}' beats '.gcard .gbtn{color:var(--bg)}' at 1402; card built in gatePreviewUi, about 12207-12222.
- Risk: Very low.

## device-3
- Change: Switch the menu off while it is closed, as the phone layout already does, and back on when it opens.
- Where: www/index.html 1212: 'body.split>aside' is only moved with translateX(-101%), with no visibility or inert. Check the same state handling near rdInert, 13097.
- Risk: Low. Check that the menu still opens with a swipe and returns focus.

## device-4
- Change: Use the app's own rule for breaking news in widgets and notices. At the very least, only accept the word when the publisher uses it as a label at the start of the headline.
- Where: native/extras/CyBgWorker.java 231-239, and BIG_BRK at 259, used at 381, 560 and 564. The app's own rule is brkOf, www/index.html 8164, and widgetBreaking, 22758.
- Risk: Low. It may miss a few real ones, which is the better mistake.

## device-5
- Change: Clear photo above, words below, headline shrinks before it is cut. Keep the small buttons that people use today (save, listen, next, previous); the drawing leaves them out without saying so.
- Where: native/extras/CyWidgets.java 1091-1101; cy_w_scrim.xml with colors cy_w_scrim_mid #990C2619 and cy_w_scrim_lo #F20C2619; the widget layouts limit headlines to 1 to 3 lines with an ellipsis.
- Risk: Medium. Widgets can only be proven on the emulator and then his phone.

## device-6
- Change: From about 150% text, give the list the whole screen and open stories over it, as on a phone. Let the big Stats numbers shrink to fit their box.
- Where: www/index.html: the rule that turns on body.split looks only at screen width; add the text size to it. Also the Stats number size and the top bar's fixed height.
- Risk: Low for everyone else. It only applies at very large text.

## skepticB-1
- Change: One rule: a cover that has been shown stays for that edition. Before the first cover appears, wait a moment longer (up to about two seconds) for the World Edition's counts already kept on the phone. If better news comes later, put it in the list below, or use it for the next edition.
- Where: www/index.html: dayOrder/dayScore with deskCov (counts arrive after the first draw), S.edn lead, dayCoverHtml. Hold S.edn.ld once .dcov has been painted.
- Risk: On a very first start the wait must have an end, so a slow connection never shows an empty page.

## skepticB-2
- Change: Decide per row: keep it for everyone, or retire it for everyone and move people gently to the normal choice, with one line in the release notes. Keep these for all, because a real reader needs them: captions on videos, reading photo captions aloud, and the volume of the voice when music plays. Keep the word-timing row until a real phone shows that the app corrects itself.
- Where: Row list of set2-1; www/index.html SET_HIDE and SET_DEPS
